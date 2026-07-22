import { FileSpreadsheet } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function QuotationsPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Quotations"
      description="Generate, send and track formal quotations separate from the pricing captured on a project."
      icon={FileSpreadsheet}
    />
  );
}
