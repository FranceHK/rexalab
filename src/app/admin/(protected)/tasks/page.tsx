import Link from "next/link";
import { CheckSquare, ListTodo, CircleCheck, AlertTriangle } from "lucide-react";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { StatCard } from "@/components/bos/stat-card";
import { Card } from "@/components/bos/card";
import { Button } from "@/components/bos/button";
import { Input, Label, Select } from "@/components/bos/input";
import { PRIORITY_OPTIONS } from "@/app/admin/(protected)/projects/constants";
import { createTask } from "./actions";
import { TasksTable, type TaskRow } from "./tasks-table";

export default async function TasksPage() {
  await verifySession();

  const [tasks, projects] = await Promise.all([
    sql<TaskRow[]>`
      SELECT t.id, t.title, t.priority, t.status, t.assignee, t.due_date,
             t.project_id, p.project_code, p.current_step AS project_current_step
      FROM tasks t
      LEFT JOIN projects p ON p.id = t.project_id
      ORDER BY (t.status = 'done'), t.due_date NULLS LAST, t.created_at DESC
    `,
    sql<{ id: number; project_code: string | null }[]>`
      SELECT id, project_code FROM projects ORDER BY updated_at DESC
    `,
  ]);

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const open = total - done;
  const overdue = tasks.filter(
    (t) =>
      t.status !== "done" &&
      t.due_date &&
      new Date(t.due_date) < new Date(new Date().toDateString())
  ).length;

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
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Tasks" value={String(total)} icon={CheckSquare} />
        <StatCard label="Open" value={String(open)} icon={ListTodo} />
        <StatCard label="Done" value={String(done)} icon={CircleCheck} />
        <StatCard label="Overdue" value={String(overdue)} icon={AlertTriangle} />
      </div>

      <Card className="p-4">
        <form action={createTask} className="grid grid-cols-1 gap-3 sm:grid-cols-6">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label>Title</Label>
            <Input name="title" required placeholder="e.g. Follow up with client" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Project</Label>
            <Select name="project_id" defaultValue="">
              <option value="">No project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.project_code ?? `#${p.id}`}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Priority</Label>
            <Select name="priority" defaultValue="medium">
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Due date</Label>
            <Input type="date" name="due_date" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Assignee</Label>
            <Input name="assignee" placeholder="Optional" />
          </div>
          <div className="flex items-end sm:col-span-6">
            <Button type="submit">Add task</Button>
          </div>
        </form>
      </Card>

      <TasksTable tasks={tasks} />
    </div>
  );
}
