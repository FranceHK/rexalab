import { FileSignature } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function ContractsPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Contracts"
      description="Generate contracts, collect digital signatures, and track expiry and renewal."
      icon={FileSignature}
    />
  );
}
