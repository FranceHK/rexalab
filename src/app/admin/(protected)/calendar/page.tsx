import { Calendar as CalendarIcon } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function CalendarPage() {
  await verifySession();
  return (
    <ComingSoon
      title="Calendar"
      description="Project milestones, deadlines and meetings in one shared calendar."
      icon={CalendarIcon}
    />
  );
}
