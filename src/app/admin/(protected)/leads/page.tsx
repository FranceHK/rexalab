import { Target } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function LeadsPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Leads"
      description="Track and qualify inbound leads before they become clients."
      icon={Target}
    />
  );
}
