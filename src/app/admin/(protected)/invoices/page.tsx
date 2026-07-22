import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { StatCard } from "@/components/bos/stat-card";
import { Receipt } from "lucide-react";
import { InvoicesTable, type InvoiceRow } from "./invoices-table";

export default async function InvoicesPage() {
  await verifySession();

  const invoices = await sql<InvoiceRow[]>`
    SELECT i.id, i.invoice_number, i.total_amount, i.payment_method, i.issued_at,
           p.id AS project_id, p.project_code,
           c.name AS client_name, c.company AS client_company
    FROM invoices i
    JOIN projects p ON p.id = i.project_id
    JOIN clients c ON c.id = p.client_id
    ORDER BY i.issued_at DESC
  `;

  const totalInvoiced = invoices.reduce(
    (sum, i) => sum + Number(i.total_amount),
    0
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Invoices
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Every invoice generated from a project&apos;s pricing step.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Total Invoices" value={String(invoices.length)} icon={Receipt} />
        <StatCard label="Total Invoiced" value={totalInvoiced.toLocaleString()} icon={Receipt} />
      </div>

      <InvoicesTable invoices={invoices} />
    </div>
  );
}
