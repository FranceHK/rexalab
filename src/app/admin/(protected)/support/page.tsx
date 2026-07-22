import { LifeBuoy } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function SupportPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Support"
      description="Support tickets, bug reports, feature requests and maintenance requests by priority."
      icon={LifeBuoy}
    />
  );
}
