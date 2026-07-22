import { UsersRound } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function TeamsPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Teams"
      description="Manage developers, designers, QA and project managers — roles, availability and workload."
      icon={UsersRound}
    />
  );
}
