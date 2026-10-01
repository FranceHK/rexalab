import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import type { PlanEdgeRow, PlanNodeRow } from "./constants";
import { PlanFlowBoard } from "./plan-flow-board";

export default async function PlanPage() {
  await verifySession();

  const [nodes, edges] = await Promise.all([
    sql<PlanNodeRow[]>`
      SELECT id, title, COALESCE(position_x, 0) AS position_x, COALESCE(position_y, 0) AS position_y
      FROM plan_nodes ORDER BY id ASC
    `,
    sql<PlanEdgeRow[]>`
      SELECT id, source_id, target_id, source_handle, target_handle, color
      FROM plan_edges ORDER BY id ASC
    `,
  ]);

  return (
    <div className="flex h-full flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">Plan</h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Click a box to write in it — it saves as you type. Drag a dot out to a
          blank spot to make a new box, or onto another box to link them. Click
          a line to recolor or cut it, and right-click anywhere for more
          options.
        </p>
      </div>

      <div className="min-h-[600px] flex-1 overflow-hidden rounded-2xl border border-[var(--bos-border)]">
        <PlanFlowBoard initialNodes={[...nodes]} initialEdges={[...edges]} />
      </div>
    </div>
  );
}
