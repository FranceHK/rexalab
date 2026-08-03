"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { sendInvoiceEmail } from "@/lib/email";
import { sendWhatsappMessage } from "@/lib/whatsapp";
import { generateNextPhaseInvoice } from "@/app/admin/(protected)/projects/actions";

function invoiceUrl(invoiceNumber: string) {
  return `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://rexalab.com"}/invoice/${invoiceNumber}`;
}

function nextPath(formData: FormData, fallback: string) {
  const next = formData.get("next");
  return typeof next === "string" && next.startsWith("/") ? next : fallback;
}

export async function sendInvoiceByEmail(formData: FormData) {
  await verifySession();
  const id = Number(formData.get("id"));

  const rows = await sql<
    {
      invoice_number: string;
      total_amount: string;
      payment_link: string | null;
      issued_at: string;
      project_code: string | null;
      client_email: string | null;
      client_name: string;
    }[]
  >`
    SELECT i.invoice_number, i.total_amount, i.payment_link, i.issued_at,
           p.project_code, p.email AS client_email, c.name AS client_name
    FROM invoices i
    JOIN projects p ON p.id = i.project_id
    JOIN clients c ON c.id = p.client_id
    WHERE i.id = ${id}
  `;
  const invoice = rows[0];
  if (!invoice) return;

  if (invoice.client_email) {
    const dueDate = new Date(
      new Date(invoice.issued_at).getTime() + 7 * 24 * 60 * 60 * 1000
    ).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    await sendInvoiceEmail({
      to: invoice.client_email,
      clientName: invoice.client_name,
      invoiceNumber: invoice.invoice_number,
      projectCode: invoice.project_code,
      amount: Number(invoice.total_amount),
      dueDate,
      paymentLink: invoice.payment_link,
      invoiceUrl: invoiceUrl(invoice.invoice_number),
    });
  }

  revalidatePath("/admin/invoices");
  redirect(nextPath(formData, "/admin/invoices"));
}

export async function sendInvoiceByWhatsapp(formData: FormData) {
  await verifySession();
  const id = Number(formData.get("id"));
  const rows = await sql<
    {
      invoice_number: string;
      total_amount: string;
      payment_link: string | null;
      payment_status: string | null;
      project_code: string | null;
      client_phone: string | null;
      client_name: string;
    }[]
  >`
    SELECT i.invoice_number, i.total_amount, i.payment_link, i.payment_status,
           p.project_code, p.phone AS client_phone, c.name AS client_name
    FROM invoices i
    JOIN projects p ON p.id = i.project_id
    JOIN clients c ON c.id = p.client_id
    WHERE i.id = ${id}
  `;
  const invoice = rows[0];
  if (!invoice) return;

  if (invoice.client_phone) {
    const message = [
      `*INVOICE ${invoice.invoice_number}* — Rexalab Technologies`,
      `Project: ${invoice.project_code ?? "—"}`,
      `Client: ${invoice.client_name}`,
      `Amount: TZS ${Number(invoice.total_amount).toLocaleString()}`,
      `Status: ${invoice.payment_status === "paid" ? "Paid" : "Unpaid"}`,
      ``,
      `View invoice: ${invoiceUrl(invoice.invoice_number)}`,
      invoice.payment_link ? `Pay online: ${invoice.payment_link}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    await sendWhatsappMessage(invoice.client_phone, message);
  }

  revalidatePath("/admin/invoices");
  redirect(nextPath(formData, "/admin/invoices"));
}

export async function markAsPaid(formData: FormData) {
  await verifySession();

  const id = Number(formData.get("id"));
  const transactionId = formData.get("transaction_id") as string | null;
  const senderName = formData.get("sender_name") as string | null;

  const rows = await sql<{ project_id: number; phase: number }[]>`
    UPDATE invoices SET
      payment_status = 'paid',
      transaction_id = ${transactionId || null},
      sender_name = ${senderName || null},
      paid_at = now()
    WHERE id = ${id}
    RETURNING project_id, phase
  `;

  revalidatePath("/admin/invoices");
  revalidatePath(`/admin/projects/*/invoice`);

  const invoice = rows[0];
  if (invoice) {
    await generateNextPhaseInvoice(invoice.project_id, invoice.phase);
  }
}

export async function markAsUnpaid(formData: FormData) {
  await verifySession();

  const id = Number(formData.get("id"));

  await sql`
    UPDATE invoices SET
      payment_status = 'unpaid',
      transaction_id = NULL,
      sender_name = NULL,
      paid_at = NULL
    WHERE id = ${id}
  `;

  revalidatePath("/admin/invoices");
}

export async function updateInvoicePaymentLink(formData: FormData) {
  await verifySession();

  const id = Number(formData.get("id"));
  const raw = formData.get("payment_link");
  const paymentLink =
    typeof raw === "string" && /^https?:\/\/.+/.test(raw.trim())
      ? raw.trim()
      : null;

  await sql`
    UPDATE invoices SET payment_link = ${paymentLink}
    WHERE id = ${id}
  `;

  const rows = await sql<{ project_id: number; invoice_number: string }[]>`
    SELECT project_id, invoice_number FROM invoices WHERE id = ${id}
  `;

  revalidatePath("/admin/invoices");
  if (rows[0]) {
    revalidatePath(`/admin/projects/${rows[0].project_id}/invoice`);
    revalidatePath(`/invoice/${rows[0].invoice_number}`);
  }
}
