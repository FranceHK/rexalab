"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/bos/button";
import { Badge } from "@/components/bos/badge";
import { DataTable } from "@/components/bos/data-table";
import { STATUS_LABEL, TOTAL_STEPS } from "@/app/admin/(protected)/projects/constants";
import { deleteProject } from "@/app/admin/(protected)/projects/actions";

export type ProjectRow = {
  id: number;
  project_code: string | null;
  status: string;
  current_step: number;
  updated_at: string;
  client_name: string;
  client_company: string | null;
};

const STATUS_VARIANT: Record<
  string,
  "neutral" | "info" | "warning" | "primary" | "success" | "danger"
> = {
  draft: "neutral",
  under_review: "info",
  quoted: "warning",
  approved: "primary",
  in_development: "primary",
  completed: "success",
  on_hold: "danger",
};

const columns: ColumnDef<ProjectRow, unknown>[] = [
  {
    accessorKey: "client_name",
    header: "Client",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-[var(--bos-text)]">
          {row.original.client_name}
          {row.original.client_company ? ` — ${row.original.client_company}` : ""}
        </p>
        <p className="text-xs text-[var(--bos-text-2)]">
          {row.original.project_code} · Step {row.original.current_step} of{" "}
          {TOTAL_STEPS}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={STATUS_VARIANT[row.original.status] ?? "neutral"}>
        {STATUS_LABEL[row.original.status] ?? row.original.status}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Button
          href={`/admin/projects/${row.original.id}/step/${row.original.current_step}`}
          variant="outline"
          size="sm"
        >
          Continue
        </Button>
        <form action={deleteProject}>
          <input type="hidden" name="id" value={row.original.id} />
          <Button type="submit" variant="ghost" size="sm">
            Delete
          </Button>
        </form>
      </div>
    ),
  },
];

export function ProjectsTable({ projects }: { projects: ProjectRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={projects}
      emptyMessage="No projects yet — start one from a client's page."
    />
  );
}
