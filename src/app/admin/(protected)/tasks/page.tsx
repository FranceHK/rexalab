import { CheckSquare } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function TasksPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Tasks"
      description="Assign tasks, set priorities and deadlines, and track time across every project."
      icon={CheckSquare}
    />
  );
}
