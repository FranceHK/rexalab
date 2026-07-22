import { Users, Building2 } from "lucide-react";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { StatCard } from "@/components/bos/stat-card";
import { Card, CardContent } from "@/components/bos/card";
import { Button } from "@/components/bos/button";

export default async function CrmOverviewPage() {
  await verifySession();

  const [clientRows, companyRows] = await Promise.all([
    sql<{ count: number }[]>`SELECT COUNT(*)::int AS count FROM clients`,
    sql<{ count: number }[]>`
      SELECT COUNT(DISTINCT company)::int AS count FROM clients WHERE company IS NOT NULL
    `,
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">CRM</h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Customer relationship overview.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Total Clients" value={String(clientRows[0].count)} icon={Users} />
        <StatCard
          label="Companies"
          value={String(companyRows[0].count)}
          icon={Building2}
        />
      </div>

      <Card>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--bos-text)]">
              Client list, profiles, projects and history
            </p>
            <p className="mt-1 text-sm text-[var(--bos-text-2)]">
              Manage every client relationship from one place.
            </p>
          </div>
          <Button href="/admin/clients">Open Clients</Button>
        </CardContent>
      </Card>
    </div>
  );
}
