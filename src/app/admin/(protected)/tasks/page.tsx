import Link from "next/link";
import { CheckSquare, ListTodo, CircleCheck, FolderKanban } from "lucide-react";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { StatCard } from "@/components/bos/stat-card";
import { TasksGrid, type TaskItem, type ProjectTasks } from "./tasks-grid";
import type { DevOption } from "./developer-picker";
import { AddTaskForm } from "./add-task-form";

type TaskListRow = {
  id: number;
  title: string;
  status: string;
  priority: string;
  parent_task_id: number | null;
  project_id: number | null;
  project_code: string | null;
  business_name: string | null;
  developer_id: number | null;
  developer_name: string | null;
};

export default async function TasksPage() {
  await verifySession();

  const [tasks, projects, developers] = await Promise.all([
    sql<TaskListRow[]>`
      SELECT t.id, t.title, t.priority, t.status, t.parent_task_id,
             t.project_id, p.project_code, p.business_name,
             t.developer_id, d.name AS developer_name
      FROM tasks t
      LEFT JOIN projects p ON p.id = t.project_id
      LEFT JOIN developers d ON d.id = t.developer_id
      ORDER BY p.project_code NULLS LAST, t.parent_task_id NULLS FIRST, t.created_at ASC
    `,
    sql<{ id: number; project_code: string | null }[]>`
      SELECT id, project_code FROM projects ORDER BY updated_at DESC
    `,
    sql<DevOption[]>`
      SELECT id, name, username FROM developers WHERE status = 'active' ORDER BY name ASC
    `,
  ]);

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const open = total - done;

  const grouped = Array.from(
    tasks.reduce((map, t) => {
      const key = t.project_id ? String(t.project_id) : "none";
      const entry = map.get(key) ?? {
        key,
        projectId: t.project_id,
        name: t.project_id ? (t.project_code ?? `#${t.project_id}`) : "No project",
        subtitle: t.business_name,
        tasks: [] as TaskItem[],
      };
      entry.tasks.push({
        id: t.id,
        title: t.title,
        status: t.status,
        priority: t.priority,
        parent_task_id: t.parent_task_id,
        developer_id: t.developer_id,
        developer_name: t.developer_name,
      });
      map.set(key, entry);
      return map;
    }, new Map<string, ProjectTasks>())
  )
    .map(([, value]) => value)
    .sort((a, b) => {
      if (a.key === "none") return 1;
      if (b.key === "none") return -1;
      return a.name.localeCompare(b.name);
    });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
            Tasks
          </h1>
          <p className="mt-1 text-sm text-[var(--bos-text-2)]">
            Assign tasks, set priorities and deadlines across every project.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-[var(--bos-border)] p-1 text-sm">
            <span className="rounded-lg bg-[var(--bos-primary)]/10 px-3 py-1.5 font-medium text-[var(--bos-primary)]">
              List
            </span>
            <Link
              href="/admin/tasks/board"
              className="rounded-lg px-3 py-1.5 text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30"
            >
              Board
            </Link>
          </div>
          <AddTaskForm projects={projects} developers={developers} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Tasks" value={String(total)} icon={CheckSquare} />
        <StatCard label="Open" value={String(open)} icon={ListTodo} />
        <StatCard label="Done" value={String(done)} icon={CircleCheck} />
        <StatCard label="Projects" value={String(grouped.length)} icon={FolderKanban} />
      </div>

      <TasksGrid initialGroups={grouped} developers={developers} />
    </div>
  );
}
