import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { Sidebar } from "@/components/bos/sidebar";
import { Topbar } from "@/components/bos/topbar";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await verifySession();

  const revenueRows = await sql<{ month: string; total: string }[]>`
    SELECT to_char(date_trunc('month', issued_at), 'Mon YYYY') AS month,
           SUM(total_amount) AS total
    FROM invoices
    GROUP BY date_trunc('month', issued_at)
    ORDER BY date_trunc('month', issued_at)
  `;
  const revenueByMonth = revenueRows.map((r) => ({
    month: r.month,
    total: Number(r.total),
  }));

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar email={session.email} revenueByMonth={revenueByMonth} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
