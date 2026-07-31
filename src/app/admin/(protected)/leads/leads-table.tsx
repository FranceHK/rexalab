"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/bos/badge";
import { Select } from "@/components/bos/input";
import { DataTable } from "@/components/bos/data-table";
import { updateLeadStatus } from "./actions";

export type LeadRow = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  project_type: string | null;
  message: string;
  status: string;
  created_at: string;
};

const STATUS_VARIANT: Record<
  string,
  "info" | "warning" | "success" | "danger" | "neutral"
> = {
  new: "info",
  contacted: "warning",
  won: "success",
  lost: "neutral",
};

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  won: "Won",
  lost: "Lost",
};

function StatusSelect({ lead }: { lead: LeadRow }) {
  return (
    <form
      action={updateLeadStatus}
      onChange={(e) => (e.currentTarget as HTMLFormElement).requestSubmit()}
    >
      <input type="hidden" name="id" value={lead.id} />
      <Select name="status" defaultValue={lead.status} className="h-8 text-xs">
        <option value="new">New</option>
        <option value="contacted">Contacted</option>
        <option value="won">Won</option>
        <option value="lost">Lost</option>
      </Select>
    </form>
  );
}

const columns: ColumnDef<LeadRow, unknown>[] = [
  {
    accessorKey: "created_at",
    header: "Received",
    cell: ({ row }) =>
      new Date(row.original.created_at).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
  },
  {
    accessorKey: "name",
    header: "Contact",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-[var(--bos-text)]">{row.original.name}</p>
        <p className="text-xs text-[var(--bos-text-2)]">
          {row.original.email}
          {row.original.phone ? ` · ${row.original.phone}` : ""}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "company",
    header: "Company",
    cell: ({ row }) => row.original.company ?? "—",
  },
  {
    accessorKey: "project_type",
    header: "Project type",
    cell: ({ row }) => row.original.project_type ?? "—",
  },
  {
    accessorKey: "message",
    header: "Message",
    cell: ({ row }) => (
      <p className="max-w-xs truncate text-[var(--bos-text-2)]">
        {row.original.message}
      </p>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={STATUS_VARIANT[row.original.status] ?? "info"}>
        {STATUS_LABEL[row.original.status] ?? row.original.status}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <StatusSelect lead={row.original} />,
  },
];

export function LeadsTable({ leads }: { leads: LeadRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={leads}
      emptyMessage="No leads submitted yet."
    />
  );
}
