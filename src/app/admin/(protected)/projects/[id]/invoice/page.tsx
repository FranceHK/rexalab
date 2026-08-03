import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import QRCode from "qrcode";
import { Mail, MessageCircle, Link2, Check } from "lucide-react";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { PrintButton } from "@/app/admin/(protected)/projects/[id]/invoice/print-button";
import { asArray } from "@/app/admin/(protected)/projects/constants";
import { sendInvoiceByEmail, sendInvoiceByWhatsapp, updateInvoicePaymentLink } from "@/app/admin/(protected)/invoices/actions";

type InvoiceRow = {
  id: number;
  invoice_number: string;
  items: { label: string; amount: number }[];
  total_amount: string;
  payment_method: string | null;
  payment_status: string | null;
  payment_link: string | null;
  transaction_id: string | null;
  sender_name: string | null;
  paid_at: string | null;
  issued_at: string;
  phase: number;
};

type ProjectRow = {
  project_code: string | null;
  business_name: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  client_name: string;
  client_company: string | null;
};

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  bank: "Bank Account",
  cash: "Cash",
  mobile: "Mobile Money",
};

export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ phase?: string }>;
}) {
  await verifySession();
  const { id } = await params;
  const { phase: phaseParam } = await searchParams;
  const projectId = Number(id);
  const phase = Number(phaseParam ?? 1);

  const invoiceRows = await sql<InvoiceRow[]>`
    SELECT id, invoice_number, items, total_amount, payment_method,
           payment_status, payment_link, transaction_id, sender_name, paid_at,
           issued_at, phase
    FROM invoices WHERE project_id = ${projectId}
  `;
  const invoice = invoiceRows.find((i) => i.phase === phase);
  if (!invoice) {
    if (phase !== 1) notFound();
    redirect(`/admin/projects/${projectId}/step/12`);
  }
  const items = asArray<{ label: string; amount: number }>(invoice.items);
  const availablePhases = invoiceRows
    .map((i) => i.phase)
    .sort((a, b) => a - b);

  const projectRows = await sql<ProjectRow[]>`
    SELECT p.project_code, p.business_name, p.address, p.phone, p.email,
           c.name AS client_name, c.company AS client_company
    FROM projects p
    JOIN clients c ON c.id = p.client_id
    WHERE p.id = ${projectId}
  `;
  const project = projectRows[0];
  if (!project) notFound();

  const total = Number(invoice.total_amount);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 print:text-black">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Invoice
        </h1>
        <PrintButton />
      </div>

      {/* Toolbar: phase tabs, share, payment link */}
      <div className="flex flex-col gap-4 print:hidden">
        {availablePhases.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {availablePhases.map((p) => (
              <Link
                key={p}
                href={`/admin/projects/${projectId}/invoice?phase=${p}`}
                className={
                  "flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm transition-colors " +
                  (p === phase
                    ? "border-[var(--bos-primary)]/40 bg-[var(--bos-primary)]/10 font-medium text-[var(--bos-primary)]"
                    : "border-[var(--bos-border)] text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30")
                }
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--bos-primary)]/10 text-[10px] font-semibold text-[var(--bos-primary)]">
                  {p}
                </span>
                Invoice {p}
              </Link>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--bos-border)] bg-[var(--bos-card)]/40 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-[var(--bos-text)]">
              Share invoice
            </span>
            <form action={sendInvoiceByEmail}>
              <input type="hidden" name="id" value={invoice.id} />
              <input
                type="hidden"
                name="next"
                value={`/admin/projects/${projectId}/invoice?phase=${phase}`}
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bos-border)] px-3 py-1.5 text-xs font-medium text-[var(--bos-text)] hover:bg-[var(--bos-border)]/30"
              >
                <Mail className="h-3.5 w-3.5" />
                Email
              </button>
            </form>
            <form action={sendInvoiceByWhatsapp}>
              <input type="hidden" name="id" value={invoice.id} />
              <input
                type="hidden"
                name="next"
                value={`/admin/projects/${projectId}/invoice?phase=${phase}`}
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bos-border)] px-3 py-1.5 text-xs font-medium text-[var(--bos-text)] hover:bg-[var(--bos-border)]/30"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </button>
            </form>
          </div>

          <form
            action={updateInvoicePaymentLink}
            className="flex flex-wrap items-center gap-2"
          >
            <input type="hidden" name="id" value={invoice.id} />
            <Link2 className="h-4 w-4 text-[var(--bos-text-2)]" />
            <input
              type="url"
              name="payment_link"
              defaultValue={invoice.payment_link ?? ""}
              placeholder="Online payment link (Stripe, etc.)"
              className="h-9 flex-1 rounded-lg border border-[var(--bos-border)] bg-[var(--bos-bg)] px-3 text-xs text-[var(--bos-text)] outline-none placeholder:text-[var(--bos-text-2)] focus:border-[var(--bos-primary)]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bos-primary)] px-3 py-1.5 text-xs font-medium text-[var(--bos-primary-fg)] hover:opacity-90"
            >
              <Check className="h-3.5 w-3.5" />
              Save
            </button>
          </form>
          <p className="text-[11px] text-[var(--bos-text-2)]">
            The pay link appears on the client&apos;s online invoice and in
            email/WhatsApp messages. On a phone, the client taps it to pay
            online.
          </p>
        </div>
      </div>

      <div
        className="overflow-hidden rounded-2xl border border-[var(--bos-border)] bg-[var(--bos-card)] shadow-sm print:border-black/20 print:bg-white print:shadow-none"
        style={
          { "--inv-primary": "#0F766E", "--inv-primary-light": "#0F766E10" } as React.CSSProperties
        }
      >
        {/* Top accent bar */}
        <div className="h-2" style={{ background: "#0F766E" }} />

        <div className="p-8 sm:p-10">
          {/* Header with logo */}
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-3">
              <Image
                src="/brand/logo.png"
                alt="Rexalab"
                width={48}
                height={48}
                className="h-12 w-12"
                priority
              />
              <div>
                <p
                  className="text-xl font-bold"
                  style={{ color: "#0F766E" }}
                >
                  Rexalab Technologies Ltd
                </p>
                <p className="mt-0.5 text-sm text-[var(--bos-text-2)] print:text-black/60">
                  Mbeya, Tanzania
                </p>
              </div>
            </div>
            <div
              className="rounded-xl border px-5 py-3"
              style={{
                borderColor: "#0F766E30",
                background: "#0F766E08",
              }}
            >
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "#0F766E" }}
              >
                Invoice
              </p>
              <p className="mt-1 text-base font-bold text-[var(--bos-text)]">
                {invoice.invoice_number}
              </p>
              <p className="mt-1 text-xs text-[var(--bos-text-2)] print:text-black/60">
                Issued:{" "}
                {new Date(invoice.issued_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <p className="text-xs text-[var(--bos-text-2)] print:text-black/60">
                Project: {project.project_code}
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="my-7 border-t border-dashed" style={{ borderColor: "#0F766E20" }} />

          {/* Bill To + Contact */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "#0F766E" }}
              >
                Bill To
              </p>
              <p className="mt-2 text-base font-bold text-[var(--bos-text)]">
                {project.client_name}
              </p>
              {project.client_company && (
                <p className="text-sm text-[var(--bos-text-2)] print:text-black/60">
                  {project.client_company}
                </p>
              )}
              {project.business_name && (
                <p className="text-sm text-[var(--bos-text)]">
                  {project.business_name}
                </p>
              )}
            </div>
            <div className="text-sm text-[var(--bos-text-2)] print:text-black/60 sm:text-right">
              {project.address && <p>{project.address}</p>}
              {project.phone && <p>{project.phone}</p>}
              {project.email && <p>{project.email}</p>}
            </div>
          </div>

          {/* Items Table */}
          <table className="mt-8 w-full text-sm">
            <thead>
              <tr
                className="border-b-2"
                style={{ borderColor: "#0F766E40" }}
              >
                <th className="pb-3 text-left text-xs font-semibold uppercase tracking-widest text-[var(--bos-text-2)] print:text-black/60">
                  Description
                </th>
                <th className="pb-3 text-right text-xs font-semibold uppercase tracking-widest text-[var(--bos-text-2)] print:text-black/60">
                  Amount (TZS)
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr
                  key={i}
                  className="border-b"
                  style={{ borderColor: "#0F766E10" }}
                >
                  <td
                    className="py-3.5 text-[var(--bos-text)]"
                    style={
                      i === 0
                        ? { fontWeight: 500 }
                        : undefined
                    }
                  >
                    {item.label}
                  </td>
                  <td className="py-3.5 text-right font-medium text-[var(--bos-text)]">
                    {item.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="pt-5 text-right text-sm text-[var(--bos-text-2)] print:text-black/60">
                  Subtotal
                </td>
                <td className="pt-5 text-right font-semibold text-[var(--bos-text)]">
                  {total.toLocaleString()}
                </td>
              </tr>
              <tr>
                <td
                  className="pb-5 text-right text-sm font-semibold uppercase tracking-wider"
                  style={{ color: "#0F766E" }}
                >
                  Total Due
                </td>
                <td
                  className="pb-5 text-right text-xl font-bold"
                  style={{ color: "#0F766E" }}
                >
                  TZS {total.toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Payment Info */}
          <div
            className="mt-6 rounded-xl border p-4"
            style={{
              borderColor: "#0F766E20",
              background: "#0F766E05",
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-widest"
                  style={{ color: "#0F766E" }}
                >
                  Payment Method
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--bos-text)]">
                  {invoice.payment_method
                    ? PAYMENT_METHOD_LABEL[invoice.payment_method] ??
                      invoice.payment_method
                    : "—"}
                </p>
              </div>
              <div className="sm:text-right">
                <p
                  className="text-xs font-semibold uppercase tracking-widest"
                  style={{ color: "#0F766E" }}
                >
                  Due Date
                </p>
                <p className="mt-1 text-sm text-[var(--bos-text)]">
                  {new Date(
                    new Date(invoice.issued_at).getTime() +
                      7 * 24 * 60 * 60 * 1000
                  ).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            <div
              className="mt-3 flex items-center gap-3 border-t pt-3"
              style={{ borderColor: "#0F766E15" }}
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--bos-text-2)] print:text-black/60">
                Status
              </p>
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{
                  background:
                    invoice.payment_status === "paid" ? "#22c55e15" : "#f59e0b15",
                  color:
                    invoice.payment_status === "paid" ? "#22c55e" : "#f59e0b",
                }}
              >
                {invoice.payment_status === "paid" ? "Paid" : "Unpaid"}
              </span>
              {invoice.payment_status === "paid" && (
                <span className="text-xs text-[var(--bos-text-2)] print:text-black/60">
                  {invoice.sender_name && `${invoice.sender_name} · `}
                  {invoice.transaction_id && `${invoice.transaction_id} · `}
                  {invoice.paid_at &&
                    new Date(invoice.paid_at).toLocaleDateString("en-GB")}
                </span>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="my-7 border-t border-dashed" style={{ borderColor: "#0F766E20" }} />

          {/* Signature + QR + Thank you */}
          <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "#0F766E" }}
              >
                Authorized Signature
              </p>
              <Image
                src="/signature.png"
                alt="Signature"
                width={160}
                height={60}
                className="mt-2 h-14 w-auto object-contain opacity-80 print:opacity-100"
                priority
              />
              <p className="mt-1 text-sm font-medium text-[var(--bos-text)]">
                France H. K.
              </p>
              <p className="text-xs text-[var(--bos-text-2)] print:text-black/60">
                Managing Director, Rexalab Technologies Ltd
              </p>
            </div>

            <div className="flex flex-col items-center gap-2">
              <img
                src={await QRCode.toDataURL(
                  `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://rexalab.com"}/invoice/${invoice.invoice_number}`,
                  {
                    width: 100,
                    margin: 1,
                    color: { dark: "#0F766E", light: "#ffffff" },
                  }
                )}
                alt="QR Code"
                className="h-20 w-20 print:h-20 print:w-20"
              />
              <p className="text-[10px] text-[var(--bos-text-2)] print:text-black/60">
                Scan to view invoice
              </p>
            </div>

            <div className="text-right">
              <p
                className="text-lg font-semibold italic"
                style={{ color: "#0F766E" }}
              >
                Thank you for your business!
              </p>
              <p className="mt-1 text-xs text-[var(--bos-text-2)] print:text-black/60">
                Payment is due within 7 days
              </p>
            </div>
          </div>
        </div>

        {/* Bottom accent bar */}
        <div className="h-1.5" style={{ background: "#0F766E" }} />
      </div>
    </div>
  );
}
