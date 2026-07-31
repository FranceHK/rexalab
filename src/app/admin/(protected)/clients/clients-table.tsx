"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/bos/button";
import { Badge } from "@/components/bos/badge";
import { DataTable } from "@/components/bos/data-table";
import { deleteClient } from "./actions";
import { createProject } from "@/app/admin/(protected)/projects/actions";

type ClientStatus = "in_progress" | "completed" | "on_hold";

export type ClientRow = {
  id: number;
  name: string;
  company: string | null;
  project: string;
  status: ClientStatus;
  contact: string | null;
  notes: string | null;
  created_at: string;
  project_count: number;
};

const STATUS_LABEL: Record<ClientStatus, string> = {
  in_progress: "In Progress",
  completed: "Completed",
  on_hold: "On Hold",
};

const STATUS_VARIANT: Record<ClientStatus, "info" | "success" | "warning"> = {
  in_progress: "info",
  completed: "success",
  on_hold: "warning",
};

const columns: ColumnDef<ClientRow, unknown>[] = [
  {
    accessorKey: "name",
    header: "Client",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-[var(--bos-text)]">{row.original.name}</p>
        {row.original.company && (
          <p className="text-xs text-[var(--bos-text-2)]">
            {row.original.company}
          </p>
        )}
      </div>
    ),
  },
  { accessorKey: "project", header: "System / Project" },
  {
    accessorKey: "project_count",
    header: "Projects",
    cell: ({ row }) => (
      <Link
        href={`/admin/projects?client_id=${row.original.id}`}
        className="text-sm font-medium text-[var(--bos-primary)] hover:underline"
      >
        {row.original.project_count}
      </Link>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={STATUS_VARIANT[row.original.status]}>
        {STATUS_LABEL[row.original.status]}
      </Badge>
    ),
  },
  {
    accessorKey: "contact",
    header: "Contact",
    cell: ({ row }) => row.original.contact ?? "—",
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Link
          href={`/admin/clients/${row.original.id}/edit`}
          className="text-sm text-[var(--bos-primary)] hover:underline"
        >
          Edit
        </Link>
        <form action={deleteClient}>
          <input type="hidden" name="id" value={row.original.id} />
          <Button type="submit" variant="ghost" size="sm">
            Delete
          </Button>
        </form>
        <form action={createProject.bind(null, row.original.id)}>
          <Button type="submit" variant="outline" size="sm">
            New Project
          </Button>
        </form>
      </div>
    ),
  },
];

export function ClientsTable({ clients }: { clients: ClientRow[] }) {
  return (
    <DataTable columns={columns} data={clients} emptyMessage="No clients yet." />
  );
}
