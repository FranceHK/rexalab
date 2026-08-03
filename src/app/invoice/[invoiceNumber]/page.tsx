import { notFound } from "next/navigation";
import Image from "next/image";
import sql from "@/lib/db";
import { asArray } from "@/app/admin/(protected)/projects/constants";

type InvoiceData = {
  invoice_number: string;
  items: { label: string; amount: number }[];
  total_amount: string;
  payment_method: string | null;
  payment_status: string | null;
  payment_link: string | null;
  paid_at: string | null;
  issued_at: string;
  project_code: string | null;
  client_name: string;
  client_company: string | null;
  business_name: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
};

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  bank: "Bank Account",
  cash: "Cash",
  mobile: "Mobile Money",
};

const PAYMENT_STATUS_LABEL: Record<string, { label: string; color: string }> = {
  unpaid: { label: "Unpaid", color: "#f59e0b" },
  paid: { label: "Paid", color: "#22c55e" },
  partial: { label: "Partial", color: "#3b82f6" },
};

export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ invoiceNumber: string }>;
}) {
  const { invoiceNumber } = await params;

  const rows = await sql<InvoiceData[]>`
    SELECT i.invoice_number, i.items, i.total_amount, i.payment_method,
           i.payment_status, i.payment_link, i.paid_at, i.issued_at,
           p.project_code, p.business_name, p.address, p.phone, p.email,
           c.name AS client_name, c.company AS client_company
    FROM invoices i
    JOIN projects p ON p.id = i.project_id
    JOIN clients c ON c.id = p.client_id
    WHERE i.invoice_number = ${invoiceNumber}
  `;
  const invoice = rows[0];
  if (!invoice) notFound();

  const items = asArray<{ label: string; amount: number }>(invoice.items);
  const total = Number(invoice.total_amount);
  const status = invoice.payment_status ?? "unpaid";
  const statusInfo = PAYMENT_STATUS_LABEL[status] ?? PAYMENT_STATUS_LABEL.unpaid;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-lg"
        style={{ "--inv-primary": "#0F766E" } as React.CSSProperties}
      >
        <div className="h-2" style={{ background: "#0F766E" }} />

        <div className="p-6 sm:p-8">
          {/* Status badge */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image
                src="/brand/logo.png"
                alt="Rexalab"
                width={32}
                height={32}
                className="h-8 w-8"
              />
              <span className="text-sm font-bold" style={{ color: "#0F766E" }}>
                Rexalab
              </span>
            </div>
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                background: `${statusInfo.color}15`,
                color: statusInfo.color,
              }}
            >
              {statusInfo.label}
            </span>
          </div>

          <div className="my-5 border-t border-dashed" style={{ borderColor: "#0F766E20" }} />

          <div className="text-center">
            <p className="text-xs text-gray-500">Invoice</p>
            <p className="text-lg font-bold text-gray-900">
              {invoice.invoice_number}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {invoice.project_code} ·{" "}
              {new Date(invoice.issued_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>

          {/* Client */}
          <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Client
            </p>
            <p className="mt-1 font-medium text-gray-900">
              {invoice.client_name}
              {invoice.client_company ? ` — ${invoice.client_company}` : ""}
            </p>
            {invoice.business_name && (
              <p className="text-gray-600">{invoice.business_name}</p>
            )}
            {invoice.address && <p className="text-gray-600">{invoice.address}</p>}
            <p className="text-gray-600">
              {[invoice.phone, invoice.email].filter(Boolean).join(" · ")}
            </p>
          </div>

          {/* Items */}
          <div className="mt-5 space-y-2">
            {items.map((item, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-3.5 py-2.5 text-sm"
              >
                <span className="text-gray-700">{item.label}</span>
                <span className="font-medium text-gray-900">
                  TZS {item.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="mt-4 flex items-center justify-between rounded-xl px-4 py-3" style={{ background: "#0F766E08" }}>
            <span className="text-sm font-semibold text-gray-700">Total</span>
            <span className="text-lg font-bold" style={{ color: "#0F766E" }}>
              TZS {total.toLocaleString()}
            </span>
          </div>

          {/* Payment */}
          <div className="mt-4 space-y-1 text-center text-xs text-gray-500">
            {invoice.payment_method && (
              <p>
                Payment:{" "}
                {PAYMENT_METHOD_LABEL[invoice.payment_method] ??
                  invoice.payment_method}
              </p>
            )}
            {invoice.payment_status === "paid" && (
              <p className="font-medium" style={{ color: "#22c55e" }}>
                Paid
                {invoice.paid_at &&
                  ` on ${new Date(invoice.paid_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`}
              </p>
            )}
          </div>

          {/* Pay online */}
          {invoice.payment_link && invoice.payment_status !== "paid" && (
            <div
              className="mt-5 rounded-xl border p-4 text-center"
              style={{
                borderColor: "#22c55e40",
                background: "#f0fdf4",
              }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-green-700">
                Pay Online
              </p>
              <p className="mt-1 text-sm text-gray-700">
                Pay this invoice securely online with your card or mobile money.
              </p>
              <a
                href={invoice.payment_link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ background: "#16a34a" }}
              >
                Pay now — TZS {total.toLocaleString()}
              </a>
            </div>
          )}

          <div className="mt-6 text-center text-xs text-gray-400">
            Rexalab Technologies Ltd · Mbeya, Tanzania
          </div>
        </div>
      </div>
    </div>
  );
}
