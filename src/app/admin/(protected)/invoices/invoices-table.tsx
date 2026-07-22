"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/bos/button";
import { Badge } from "@/components/bos/badge";
import { DataTable } from "@/components/bos/data-table";

export type InvoiceRow = {
  id: number;
  invoice_number: string;
  total_amount: string;
  payment_method: string | null;
  issued_at: string;
  project_id: number;
  project_code: string | null;
  client_name: string;
  client_company: string | null;
};

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  bank: "Bank Account",
  cash: "Cash",
};

const columns: ColumnDef<InvoiceRow, unknown>[] = [
  { accessorKey: "invoice_number", header: "Invoice #" },
  {
    accessorKey: "client_name",
    header: "Client",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-[var(--bos-text)]">
          {row.original.client_name}
        </p>
        <p className="text-xs text-[var(--bos-text-2)]">
          {row.original.project_code}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "total_amount",
    header: "Total",
    cell: ({ row }) => Number(row.original.total_amount).toLocaleString(),
  },
  {
    accessorKey: "payment_method",
    header: "Payment",
    cell: ({ row }) => (
      <Badge variant="info">
        {(row.original.payment_method &&
          PAYMENT_METHOD_LABEL[row.original.payment_method]) ??
          "—"}
      </Badge>
    ),
  },
  {
    accessorKey: "issued_at",
    header: "Issued",
    cell: ({ row }) => new Date(row.original.issued_at).toLocaleDateString(),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <Button
        href={`/admin/projects/${row.original.project_id}/invoice`}
        variant="outline"
        size="sm"
      >
        View
      </Button>
    ),
  },
];

export function InvoicesTable({ invoices }: { invoices: InvoiceRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={invoices}
      emptyMessage="No invoices generated yet."
    />
  );
}
