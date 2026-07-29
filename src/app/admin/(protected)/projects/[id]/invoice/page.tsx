import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { PrintButton } from "@/app/admin/(protected)/projects/[id]/invoice/print-button";
import { asArray } from "@/app/admin/(protected)/projects/constants";

type InvoiceRow = {
  invoice_number: string;
  items: { label: string; amount: number }[];
  total_amount: string;
  payment_method: string | null;
  issued_at: string;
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
};

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await verifySession();
  const { id } = await params;
  const projectId = Number(id);

  const invoiceRows = await sql<InvoiceRow[]>`
    SELECT invoice_number, items, total_amount, payment_method, issued_at
    FROM invoices WHERE project_id = ${projectId} AND phase = 1
  `;
  const invoice = invoiceRows[0];
  if (!invoice) {
    redirect(`/admin/projects/${projectId}/step/12`);
  }
  const items = asArray<{ label: string; amount: number }>(invoice.items);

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
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Invoice
        </h1>
        <PrintButton />
      </div>

      <div className="rounded-2xl border border-[var(--bos-border)] bg-[var(--bos-card)] p-8 shadow-sm print:border-black/20 print:bg-white print:shadow-none sm:p-10">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xl font-bold text-[var(--bos-text)]">
              Rexalab Technologies Ltd
            </p>
            <p className="mt-1 text-sm text-[var(--bos-text-2)] print:text-black/60">
              Mbeya, Tanzania
            </p>
            <p className="text-sm text-[var(--bos-text-2)] print:text-black/60">
              francehk23@gmail.com · +255 713 150 407
            </p>
          </div>
          <div className="rounded-xl border border-[var(--bos-border)] bg-[var(--bos-bg)] px-5 py-3 print:border-black/20 print:bg-white">
            <p className="text-xs text-[var(--bos-text-2)] print:text-black/60">
              INVOICE
            </p>
            <p className="text-base font-semibold text-[var(--bos-text)]">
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
        <div className="my-6 border-t border-dashed border-[var(--bos-border)] print:border-black/20" />

        {/* Bill To */}
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--bos-text-2)] print:text-black/60">
              Bill To
            </p>
            <p className="mt-2 text-base font-semibold text-[var(--bos-text)]">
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
            <tr className="border-b-2 border-[var(--bos-border)] print:border-black/30">
              <th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--bos-text-2)] print:text-black/60">
                Description
              </th>
              <th className="pb-3 text-right text-xs font-semibold uppercase tracking-wider text-[var(--bos-text-2)] print:text-black/60">
                Amount (TZS)
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr
                key={i}
                className="border-b border-[var(--bos-border)]/50 print:border-black/10"
              >
                <td className="py-3.5 text-[var(--bos-text)]">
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
              <td className="pt-4 text-right text-sm font-semibold text-[var(--bos-text-2)] print:text-black/60">
                Subtotal
              </td>
              <td className="pt-4 text-right font-semibold text-[var(--bos-text)]">
                {total.toLocaleString()}
              </td>
            </tr>
            <tr>
              <td className="pb-4 text-right text-sm text-[var(--bos-text-2)] print:text-black/60">
                Total Due
              </td>
              <td className="pb-4 text-right text-lg font-bold text-[var(--bos-text)]">
                TZS {total.toLocaleString()}
              </td>
            </tr>
          </tfoot>
        </table>

        {/* Payment Info */}
        <div className="mt-6 rounded-xl border border-[var(--bos-border)] bg-[var(--bos-bg)] p-4 print:border-black/20 print:bg-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--bos-text-2)] print:text-black/60">
            Payment Method
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--bos-text)]">
            {invoice.payment_method
              ? PAYMENT_METHOD_LABEL[invoice.payment_method] ??
                invoice.payment_method
              : "—"}
          </p>
          <p className="mt-1 text-xs text-[var(--bos-text-2)] print:text-black/60">
            Payment is due within 30 days from the invoice date.
          </p>
        </div>

        {/* Divider */}
        <div className="my-6 border-t border-dashed border-[var(--bos-border)] print:border-black/20" />

        {/* Signature */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--bos-text-2)] print:text-black/60">
              Authorized Signature
            </p>
            <Image
              src="/signature.png"
              alt="Signature"
              width={160}
              height={60}
              className="mt-2 h-14 w-auto object-contain opacity-80"
              priority
            />
            <p className="mt-1 text-sm font-medium text-[var(--bos-text)]">
              France H. K.
            </p>
            <p className="text-xs text-[var(--bos-text-2)] print:text-black/60">
              Managing Director, Rexalab Technologies Ltd
            </p>
          </div>
          <div className="text-right text-xs text-[var(--bos-text-2)] print:text-black/60">
            <p>Thank you for your business!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
