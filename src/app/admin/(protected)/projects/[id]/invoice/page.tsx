import { notFound, redirect } from "next/navigation";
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

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 print:text-black">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Invoice
        </h1>
        <PrintButton />
      </div>

      <div className="rounded-xl border border-[var(--bos-border)] bg-[var(--bos-card)] p-8 print:border-black/20 print:bg-white">
        <div className="flex items-start justify-between border-b border-[var(--bos-border)] pb-6 print:border-black/20">
          <div>
            <p className="text-lg font-semibold text-[var(--bos-text)]">
              FutureStack Technologies Ltd
            </p>
            <p className="text-sm text-[var(--bos-text-2)] print:text-black/60">
              Mbeya, Tanzania · www.futurestack.co.tz
            </p>
          </div>
          <div className="text-right text-sm">
            <p className="font-medium text-[var(--bos-text)]">
              Invoice #{invoice.invoice_number}
            </p>
            <p className="text-[var(--bos-text-2)] print:text-black/60">
              {new Date(invoice.issued_at).toLocaleDateString()}
            </p>
            <p className="text-[var(--bos-text-2)] print:text-black/60">
              Project: {project.project_code}
            </p>
          </div>
        </div>

        <div className="mt-6 text-sm">
          <p className="text-[var(--bos-text-2)] print:text-black/60">
            Client
          </p>
          <p className="font-medium text-[var(--bos-text)]">
            {project.client_name}
            {project.client_company ? ` — ${project.client_company}` : ""}
          </p>
          {project.business_name && (
            <p className="text-[var(--bos-text)]">{project.business_name}</p>
          )}
          {project.address && (
            <p className="text-[var(--bos-text)]">{project.address}</p>
          )}
          {(project.phone || project.email) && (
            <p className="text-[var(--bos-text)]">
              {[project.phone, project.email].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>

        <table className="mt-8 w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--bos-border)] text-left text-[var(--bos-text-2)] print:border-black/20 print:text-black/60">
              <th className="pb-2">Item</th>
              <th className="pb-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr
                key={i}
                className="border-b border-[var(--bos-border)]/50 print:border-black/10"
              >
                <td className="py-2 text-[var(--bos-text)]">{item.label}</td>
                <td className="py-2 text-right text-[var(--bos-text)]">
                  {item.amount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="pt-4 font-medium text-[var(--bos-text)]">
                Total
              </td>
              <td className="pt-4 text-right font-medium text-[var(--bos-text)]">
                {Number(invoice.total_amount).toLocaleString()}
              </td>
            </tr>
          </tfoot>
        </table>

        <p className="mt-6 text-sm text-[var(--bos-text-2)] print:text-black/60">
          Payment via:{" "}
          {(invoice.payment_method &&
            PAYMENT_METHOD_LABEL[invoice.payment_method]) ??
            "—"}
        </p>
      </div>
    </div>
  );
}
