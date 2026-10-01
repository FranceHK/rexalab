"use server";

import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";
import type { PlanEdgeRow, PlanNodeRow } from "./constants";

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

type EdgeEnds = {
  source: number;
  target: number;
  sourceHandle: string | null;
  targetHandle: string | null;
};

// Placement and links are handled by the board, which adds a new box first and
// then links it with createPlanEdge.
export async function createPlanNode(x: number, y: number) {
  await verifySession();

  const [node] = await sql<PlanNodeRow[]>`
    INSERT INTO plan_nodes (title, position_x, position_y)
    VALUES ('', ${x}, ${y})
    RETURNING id, title, position_x, position_y
  `;
  return node;
}

export async function updatePlanNodeTitle(id: number, title: string) {
  await verifySession();

  await sql`UPDATE plan_nodes SET title = ${title.trim()} WHERE id = ${id}`;
}

export async function movePlanNodes(
  moves: { id: number; x: number; y: number }[],
) {
  await verifySession();

  for (const { id, x, y } of moves) {
    await sql`UPDATE plan_nodes SET position_x = ${x}, position_y = ${y} WHERE id = ${id}`;
  }
}

export async function deletePlanNodes(ids: number[]) {
  await verifySession();

  if (ids.length > 0) await sql`DELETE FROM plan_nodes WHERE id IN ${sql(ids)}`;
}

export async function createPlanEdge(ends: EdgeEnds, color: string) {
  await verifySession();

  if (!HEX_COLOR.test(color)) throw new Error("Invalid color");
  // (source_id, target_id) is unique — linking the same two boxes again is a no-op.
  const [edge] = await sql<PlanEdgeRow[]>`
    INSERT INTO plan_edges (source_id, target_id, source_handle, target_handle, color)
    VALUES (${ends.source}, ${ends.target}, ${ends.sourceHandle}, ${ends.targetHandle}, ${color})
    ON CONFLICT (source_id, target_id) DO NOTHING
    RETURNING id, source_id, target_id, source_handle, target_handle, color
  `;
  return edge ?? null;
}

export async function reconnectPlanEdge(id: number, ends: EdgeEnds) {
  await verifySession();

  // Moving a line onto a pair that's already linked just drops the moved line.
  const [clash] = await sql<{ id: number }[]>`
    SELECT id FROM plan_edges
    WHERE source_id = ${ends.source} AND target_id = ${ends.target} AND id <> ${id}
  `;
  if (clash) {
    await sql`DELETE FROM plan_edges WHERE id = ${id}`;
  } else {
    await sql`
      UPDATE plan_edges
      SET source_id = ${ends.source}, target_id = ${ends.target},
          source_handle = ${ends.sourceHandle}, target_handle = ${ends.targetHandle}
      WHERE id = ${id}
    `;
  }
}

export async function updatePlanEdgeColor(id: number, color: string) {
  await verifySession();

  if (!HEX_COLOR.test(color)) throw new Error("Invalid color");
  await sql`UPDATE plan_edges SET color = ${color} WHERE id = ${id}`;
}

export async function deletePlanEdges(ids: number[]) {
  await verifySession();

  if (ids.length > 0) await sql`DELETE FROM plan_edges WHERE id IN ${sql(ids)}`;
}
