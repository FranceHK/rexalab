import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { PlanFlowBoard, type PlanNodeRow } from "./plan-flow-board";

export default async function PlanPage() {
  await verifySession();

  const nodes = await sql<PlanNodeRow[]>`
    SELECT id, parent_id, title, color FROM plan_nodes ORDER BY id ASC
  `;

  return (
    <div className="flex h-full flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">Plan</h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Branch out from a node to sketch how a flow should play out.
        </p>
      </div>

      <div className="min-h-[600px] flex-1 overflow-hidden rounded-2xl border border-[var(--bos-border)]">
        <PlanFlowBoard initialNodes={nodes} />
      </div>
    </div>
  );
}
