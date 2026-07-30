"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/bos/badge";
import { Button } from "@/components/bos/button";
import { DataTable } from "@/components/bos/data-table";

export type ContactRow = {
  id: number;
  wa_phone_number: string;
  display_name: string | null;
  status: string;
  last_message: string | null;
  last_message_at: string | null;
};

const columns: ColumnDef<ContactRow, unknown>[] = [
  {
    accessorKey: "display_name",
    header: "Contact",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-[var(--bos-text)]">
          {row.original.display_name ?? row.original.wa_phone_number}
        </p>
        <p className="text-xs text-[var(--bos-text-2)]">
          {row.original.wa_phone_number}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "last_message",
    header: "Last message",
    cell: ({ row }) => (
      <p className="max-w-xs truncate text-[var(--bos-text-2)]">
        {row.original.last_message ?? "—"}
      </p>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.original.status === "paused" ? "warning" : "success"}>
        {row.original.status === "paused" ? "Paused" : "Active"}
      </Badge>
    ),
  },
  {
    accessorKey: "last_message_at",
    header: "Updated",
    cell: ({ row }) =>
      row.original.last_message_at
        ? new Date(row.original.last_message_at).toLocaleString("en-GB", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "—",
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <Button href={`/admin/ai-analysis/${row.original.id}`} variant="outline" size="sm">
        Open
      </Button>
    ),
  },
];

export function ContactsTable({ contacts }: { contacts: ContactRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={contacts}
      emptyMessage="No WhatsApp conversations yet."
    />
  );
}
