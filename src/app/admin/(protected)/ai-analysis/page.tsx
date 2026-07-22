import { Sparkles } from "lucide-react";
import { verifySession } from "@/lib/dal";
import { ComingSoon } from "@/components/bos/coming-soon";

export default async function AiAnalysisPage() {
  await verifySession();
  return (
    <ComingSoon
      title="AI Analysis"
      description="Automatic complexity, risk, tech stack and cost recommendations for every submitted project."
      icon={Sparkles}
    />
  );
}
