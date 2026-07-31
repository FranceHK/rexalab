import { Users, UserPlus, CheckCircle } from "lucide-react";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { StatCard } from "@/components/bos/stat-card";
import { LeadsTable, type LeadRow } from "./leads-table";

export default async function LeadsPage() {
  await verifySession();

  const leads = await sql<LeadRow[]>`
    SELECT id, name, email, phone, company, project_type, message, status, created_at
    FROM leads
    ORDER BY created_at DESC
  `;

  const newCount = leads.filter((l) => l.status === "new").length;
  const contactedCount = leads.filter((l) => l.status === "contacted").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Leads
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Inbound inquiries submitted through the website contact form.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Leads" value={String(leads.length)} icon={Users} />
        <StatCard label="New" value={String(newCount)} icon={UserPlus} />
        <StatCard label="Contacted" value={String(contactedCount)} icon={CheckCircle} />
      </div>

      <LeadsTable leads={leads} />
    </div>
  );
}
