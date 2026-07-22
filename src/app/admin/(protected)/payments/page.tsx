import { Wallet } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function PaymentsPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Payments"
      description="A full payment ledger — deposits, milestone payments, outstanding balances and methods."
      icon={Wallet}
    />
  );
}
