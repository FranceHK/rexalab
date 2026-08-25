import { Users, FolderKanban, Receipt, Layers } from "lucide-react";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { StatCard } from "@/components/bos/stat-card";
import { Card, CardHeader, CardContent } from "@/components/bos/card";
import { Badge } from "@/components/bos/badge";
import { RevenueChart, StatusChart } from "@/components/bos/charts";
import { STATUS_LABEL } from "@/app/admin/(protected)/projects/constants";

type ActivityItem = { label: string; at: string; kind: "client" | "project" };

export default async function AdminDashboardPage() {
  await verifySession();

  const [
    clientRows,
    projectRows,
    invoiceRows,
    statusRows,
    revenueRows,
    recentClients,
    recentProjects,
  ] = await Promise.all([
    sql<{ count: number }[]>`SELECT COUNT(*)::int AS count FROM clients`,
    sql<{ count: number }[]>`SELECT COUNT(*)::int AS count FROM projects`,
    sql<{ total: string }[]>`SELECT COALESCE(SUM(total_amount), 0) AS total FROM invoices`,
    sql<{ status: string; count: number }[]>`
      SELECT status, COUNT(*)::int AS count FROM projects GROUP BY status
    `,
    sql<{ month: string; total: string }[]>`
      SELECT to_char(date_trunc('month', issued_at), 'Mon YYYY') AS month,
             SUM(total_amount) AS total
      FROM invoices
      GROUP BY date_trunc('month', issued_at)
      ORDER BY date_trunc('month', issued_at)
    `,
    sql<{ id: number; name: string; company: string | null; created_at: string }[]>`
      SELECT id, name, company, created_at FROM clients ORDER BY created_at DESC LIMIT 5
    `,
    sql<{ id: number; project_code: string | null; status: string; updated_at: string }[]>`
      SELECT id, project_code, status, updated_at FROM projects ORDER BY updated_at DESC LIMIT 5
    `,
  ]);

  const totalClients = clientRows[0].count;
  const totalProjects = projectRows[0].count;
  const totalInvoiced = Number(invoiceRows[0].total);
  const activeProjects = statusRows
    .filter((r) => r.status !== "completed")
    .reduce((sum, r) => sum + r.count, 0);

  const revenueData = revenueRows.map((r) => ({
    month: r.month,
    total: Number(r.total),
  }));
  const statusData = statusRows.map((r) => ({
    status: r.status,
    label: STATUS_LABEL[r.status] ?? r.status,
    count: r.count,
  }));

  const activity: ActivityItem[] = [
    ...recentClients.map((c) => ({
      kind: "client" as const,
      label: `New client — ${c.name}${c.company ? ` (${c.company})` : ""}`,
      at: c.created_at,
    })),
    ...recentProjects.map((p) => ({
      kind: "project" as const,
      label: `${p.project_code ?? `Project #${p.id}`} — ${STATUS_LABEL[p.status] ?? p.status}`,
      at: p.updated_at,
    })),
  ]
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 6);

  const glassCard =
    "border-[#5e6ad2]/10 bg-[#5e6ad2]/[0.04] backdrop-blur-xl";

  return (
    <div className="flex flex-col gap-6">
      <div className="relative overflow-hidden rounded-3xl border border-[#5e6ad2]/10 bg-[#5e6ad2]/[0.04] p-8 backdrop-blur-xl">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#5e6ad2]/25 blur-[100px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-[#5e6ad2]/20 blur-[100px]"
        />
        <div className="relative">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--bos-text)]">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-[var(--bos-text-2)]">
            Overview of Rexalab&apos;s clients, projects and revenue.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Clients"
          value={String(totalClients)}
          icon={Users}
          className={glassCard}
        />
        <StatCard
          label="Active Projects"
          value={String(activeProjects)}
          icon={FolderKanban}
          className={glassCard}
        />
        <StatCard
          label="Total Projects"
          value={String(totalProjects)}
          icon={Layers}
          className={glassCard}
        />
        <StatCard
          label="Total Invoiced"
          value={totalInvoiced.toLocaleString()}
          icon={Receipt}
          className={glassCard}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className={glassCard}>
          <CardHeader className="border-[#5e6ad2]/10">
            <h2 className="text-sm font-medium text-[var(--bos-text)]">
              Revenue by month
            </h2>
          </CardHeader>
          <CardContent>
            {revenueData.length > 0 ? (
              <RevenueChart data={revenueData} />
            ) : (
              <p className="py-16 text-center text-sm text-[var(--bos-text-2)]">
                No invoices issued yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className={glassCard}>
          <CardHeader className="border-[#5e6ad2]/10">
            <h2 className="text-sm font-medium text-[var(--bos-text)]">
              Projects by status
            </h2>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <StatusChart data={statusData} />
            ) : (
              <p className="py-16 text-center text-sm text-[var(--bos-text-2)]">
                No projects yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className={glassCard}>
        <CardHeader className="border-[#5e6ad2]/10">
          <h2 className="text-sm font-medium text-[var(--bos-text)]">
            Recent activity
          </h2>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 p-0">
          {activity.length === 0 && (
            <p className="p-6 text-sm text-[var(--bos-text-2)]">
              Nothing yet — add a client to get started.
            </p>
          )}
          {activity.map((item, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b border-[#5e6ad2]/10 px-6 py-3 text-sm last:border-0"
            >
              <span className="text-[var(--bos-text)]">{item.label}</span>
              <Badge variant={item.kind === "client" ? "info" : "primary"}>
                {item.kind === "client" ? "Client" : "Project"}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
