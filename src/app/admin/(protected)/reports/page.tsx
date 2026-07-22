import { BarChart3 } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function ReportsPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Reports"
      description="Exportable reports on revenue, invoices, projects, clients and developer output."
      icon={BarChart3}
    />
  );
}
