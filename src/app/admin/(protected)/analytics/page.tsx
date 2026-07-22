import { TrendingUp } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function AnalyticsPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Analytics"
      description="Deeper business, financial, client, project and growth analytics beyond the dashboard."
      icon={TrendingUp}
    />
  );
}
