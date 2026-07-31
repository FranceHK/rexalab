"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/bos/badge";
import { Button } from "@/components/bos/button";
import { DataTable } from "@/components/bos/data-table";
import { toggleTaskStatus, deleteTask } from "./actions";

export type TaskRow = {
  id: number;
  title: string;
  priority: string;
  status: string;
  assignee: string | null;
  due_date: string | null;
  project_id: number | null;
  project_code: string | null;
  project_current_step: number | null;
};

const PRIORITY_VARIANT: Record<string, "neutral" | "info" | "warning" | "danger"> = {
  low: "neutral",
  medium: "info",
  high: "warning",
  urgent: "danger",
};

const PRIORITY_LABEL: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

function isOverdue(task: TaskRow) {
  if (task.status === "done" || !task.due_date) return false;
  return new Date(task.due_date) < new Date(new Date().toDateString());
}

function CompleteToggle({ task }: { task: TaskRow }) {
  const nextStatus = task.status === "done" ? "todo" : "done";
  return (
    <form action={toggleTaskStatus}>
      <input type="hidden" name="id" value={task.id} />
      <input type="hidden" name="next_status" value={nextStatus} />
      <button
        type="submit"
        aria-label={task.status === "done" ? "Mark as not done" : "Mark as done"}
        className={
          task.status === "done"
            ? "flex h-5 w-5 items-center justify-center rounded-md bg-[var(--bos-primary)] text-white"
            : "flex h-5 w-5 items-center justify-center rounded-md border border-[var(--bos-border)] hover:border-[var(--bos-primary)]"
        }
      >
        {task.status === "done" && (
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
    </form>
  );
}

const columns: ColumnDef<TaskRow, unknown>[] = [
  {
    id: "done",
    header: "",
    cell: ({ row }) => <CompleteToggle task={row.original} />,
  },
  {
    accessorKey: "title",
    header: "Task",
    cell: ({ row }) => (
      <span
        className={
          row.original.status === "done"
            ? "text-[var(--bos-text-2)] line-through"
            : "text-[var(--bos-text)]"
        }
      >
        {row.original.title}
      </span>
    ),
  },
  {
    accessorKey: "project_code",
    header: "Project",
    cell: ({ row }) =>
      row.original.project_id ? (
        <Link
          href={`/admin/projects/${row.original.project_id}/step/${row.original.project_current_step ?? 1}`}
          className="text-sm text-[var(--bos-primary)] hover:underline"
        >
          {row.original.project_code ?? `#${row.original.project_id}`}
        </Link>
      ) : (
        <span className="text-[var(--bos-text-2)]">—</span>
      ),
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => (
      <Badge variant={PRIORITY_VARIANT[row.original.priority] ?? "neutral"}>
        {PRIORITY_LABEL[row.original.priority] ?? row.original.priority}
      </Badge>
    ),
  },
  {
    accessorKey: "due_date",
    header: "Due",
    cell: ({ row }) =>
      row.original.due_date ? (
        <span className={isOverdue(row.original) ? "font-medium text-[var(--bos-danger)]" : "text-[var(--bos-text)]"}>
          {new Date(row.original.due_date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
          })}
        </span>
      ) : (
        <span className="text-[var(--bos-text-2)]">—</span>
      ),
  },
  {
    accessorKey: "assignee",
    header: "Assignee",
    cell: ({ row }) => row.original.assignee ?? "—",
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <form action={deleteTask}>
        <input type="hidden" name="id" value={row.original.id} />
        <Button type="submit" variant="ghost" size="sm">
          Delete
        </Button>
      </form>
    ),
  },
];

export function TasksTable({ tasks }: { tasks: TaskRow[] }) {
  return (
    <DataTable columns={columns} data={tasks} emptyMessage="No tasks yet." />
  );
}
