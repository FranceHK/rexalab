"use server";

import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { TRUNK_COLOR } from "./constants";

const BRANCH_PALETTE = [
  "#f97316",
  "#0ea5e9",
  "#22c55e",
  "#ec4899",
  "#eab308",
  "#14b8a6",
  "#ef4444",
  "#6366f1",
];

async function nextBranchColor() {
  const [{ count }] = await sql<{ count: string }[]>`
    SELECT COUNT(DISTINCT color) AS count FROM plan_nodes WHERE color IS NOT NULL
  `;
  return BRANCH_PALETTE[Number(count) % BRANCH_PALETTE.length];
}

// A node's color is decided the moment it gets a sibling: the parent's
// existing colorless children "fork" — they and the new node all take on one
// freshly picked branch color, which every descendant then just inherits.
export async function addPlanChild(parentId: number) {
  await verifySession();

  const siblings = await sql<{ id: number; color: string | null }[]>`
    SELECT id, color FROM plan_nodes WHERE parent_id = ${parentId}
  `;

  let color: string | null;
  if (siblings.length === 0) {
    const [parent] = await sql<{ color: string | null }[]>`
      SELECT color FROM plan_nodes WHERE id = ${parentId}
    `;
    color = parent?.color ?? null;
  } else {
    const existing = siblings.find((s) => s.color)?.color;
    if (existing) {
      color = existing;
    } else {
      color = await nextBranchColor();
      await sql`
        UPDATE plan_nodes SET color = ${color}
        WHERE parent_id = ${parentId} AND color IS NULL
      `;
    }
  }

  const rows = await sql<{ id: number }[]>`
    INSERT INTO plan_nodes (parent_id, title, color)
    VALUES (${parentId}, '', ${color})
    RETURNING id
  `;

  revalidatePath("/admin/plan");
  return { id: rows[0].id, color };
}

export async function updatePlanNodeTitle(id: number, title: string) {
  await verifySession();

  await sql`UPDATE plan_nodes SET title = ${title.trim()} WHERE id = ${id}`;
  revalidatePath("/admin/plan");
}

export async function deletePlanNode(id: number) {
  await verifySession();

  await sql`DELETE FROM plan_nodes WHERE id = ${id} AND parent_id IS NOT NULL`;
  revalidatePath("/admin/plan");
}
