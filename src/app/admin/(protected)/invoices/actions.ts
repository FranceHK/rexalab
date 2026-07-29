"use server";

import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";

export async function markAsPaid(formData: FormData) {
  await verifySession();

  const id = Number(formData.get("id"));
  const paymentMethod = formData.get("payment_method") as string;
  const transactionId = formData.get("transaction_id") as string | null;
  const senderName = formData.get("sender_name") as string | null;

  await sql`
    UPDATE invoices SET
      payment_status = 'paid',
      transaction_id = ${transactionId || null},
      sender_name = ${senderName || null},
      paid_at = now()
    WHERE id = ${id}
  `;

  revalidatePath("/admin/invoices");
  revalidatePath(`/admin/projects/*/invoice`);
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
