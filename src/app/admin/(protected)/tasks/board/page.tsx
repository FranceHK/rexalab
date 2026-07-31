import Link from "next/link";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { TaskFlowBoard, type BoardTask } from "./task-flow-board";

export default async function TasksBoardPage() {
  await verifySession();

  const tasks = await sql<BoardTask[]>`
    SELECT id, title, priority,
           CASE WHEN status = 'todo' THEN 'not_started' ELSE status END AS status,
           parent_task_id, position_x, position_y, width
    FROM tasks
    ORDER BY parent_task_id NULLS FIRST, created_at ASC
  `;

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
            Tasks
          </h1>
          <p className="mt-1 text-sm text-[var(--bos-text-2)]">
            Drag tickets anywhere on the board — sub-tasks live inside.
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-[var(--bos-border)] p-1 text-sm">
          <Link
            href="/admin/tasks"
            className="rounded-lg px-3 py-1.5 text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30"
          >
            List
          </Link>
          <span className="rounded-lg bg-[var(--bos-primary)]/10 px-3 py-1.5 font-medium text-[var(--bos-primary)]">
            Board
          </span>
        </div>
      </div>

      <div className="min-h-[600px] flex-1 overflow-hidden rounded-2xl border border-[var(--bos-border)]">
        <TaskFlowBoard initialTasks={tasks} />
      </div>
    </div>
  );
}
