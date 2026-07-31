"use server";

import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";

function str(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

export async function createTask(formData: FormData) {
  await verifySession();

  const title = str(formData, "title");
  if (!title) return;

  const projectId = str(formData, "project_id");
  const priority = str(formData, "priority") ?? "medium";
  const assignee = str(formData, "assignee");
  const dueDate = str(formData, "due_date");

  await sql`
    INSERT INTO tasks (project_id, title, priority, assignee, due_date)
    VALUES (${projectId ? Number(projectId) : null}, ${title}, ${priority}, ${assignee}, ${dueDate})
  `;

  revalidatePath("/admin/tasks");
}

// Board-only actions below — called directly from the canvas (not via <form>),
// since drags and node clicks need to pass typed arguments, not FormData.

export async function createBoardTask(input: {
  title: string;
  parentTaskId?: number | null;
  positionX?: number;
  positionY?: number;
}) {
  await verifySession();

  const rows = await sql<{ id: number }[]>`
    INSERT INTO tasks (title, parent_task_id, position_x, position_y, status)
    VALUES (${input.title}, ${input.parentTaskId ?? null}, ${input.positionX ?? 0}, ${input.positionY ?? 0}, 'not_started')
    RETURNING id
  `;

  revalidatePath("/admin/tasks/board");
  return rows[0].id;
}

export async function updateTaskPosition(id: number, x: number, y: number) {
  await verifySession();

  await sql`UPDATE tasks SET position_x = ${x}, position_y = ${y} WHERE id = ${id}`;
  revalidatePath("/admin/tasks/board");
}

export async function updateTaskWidth(id: number, width: number) {
  await verifySession();

  await sql`UPDATE tasks SET width = ${width} WHERE id = ${id}`;
  revalidatePath("/admin/tasks/board");
}

// 3-state cycle for the board (not_started -> in_progress -> done). The list
// view keeps its own simpler todo/done toggle (toggleTaskStatus) unchanged.
export async function updateTaskStatus(id: number, status: string) {
  await verifySession();

  const completedAt = status === "done" ? new Date() : null;
  await sql`UPDATE tasks SET status = ${status}, completed_at = ${completedAt} WHERE id = ${id}`;
  revalidatePath("/admin/tasks/board");
}

export async function toggleTaskStatus(formData: FormData) {
  await verifySession();

  const id = Number(formData.get("id"));
  const nextStatus = formData.get("next_status") as string;
  const completedAt = nextStatus === "done" ? new Date() : null;

  await sql`
    UPDATE tasks SET status = ${nextStatus}, completed_at = ${completedAt}
    WHERE id = ${id}
  `;

  revalidatePath("/admin/tasks");
}

export async function deleteTask(formData: FormData) {
  await verifySession();

  const id = Number(formData.get("id"));
  await sql`DELETE FROM tasks WHERE id = ${id}`;

  revalidatePath("/admin/tasks");
}
