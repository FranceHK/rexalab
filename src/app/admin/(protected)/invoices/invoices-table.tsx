"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/bos/button";
import { Input, Label, Select } from "@/components/bos/input";
import { Badge } from "@/components/bos/badge";
import { DataTable } from "@/components/bos/data-table";
import { CheckCircle, XCircle } from "lucide-react";
import { markAsPaid, markAsUnpaid } from "./actions";

export type InvoiceRow = {
  id: number;
  invoice_number: string;
  total_amount: string;
  payment_method: string | null;
  payment_status: string | null;
  transaction_id: string | null;
  sender_name: string | null;
  paid_at: string | null;
  issued_at: string;
  project_id: number;
  phase: number;
  project_code: string | null;
  client_name: string;
  client_company: string | null;
};

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  bank: "Bank Account",
  cash: "Cash",
  mobile: "Mobile Money",
};

const PAYMENT_STATUS_VARIANT: Record<
  string,
  "success" | "warning" | "info"
> = {
  paid: "success",
  unpaid: "warning",
  partial: "info",
};

const PAYMENT_STATUS_LABEL: Record<string, string> = {
  paid: "Paid",
  unpaid: "Unpaid",
  partial: "Partial",
};

function MarkAsPaidForm({ invoice }: { invoice: InvoiceRow }) {
  const [method, setMethod] = useState(invoice.payment_method ?? "cash");
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        <CheckCircle className="h-3.5 w-3.5" />
        Mark Paid
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
      <div className="mr-4 w-full max-w-sm rounded-2xl border border-[var(--bos-border)] bg-[var(--bos-card)] p-6 shadow-2xl">
        <h3 className="text-sm font-semibold text-[var(--bos-text)]">
          Mark Invoice as Paid
        </h3>
        <p className="mt-1 text-xs text-[var(--bos-text-2)]">
          {invoice.invoice_number}
        </p>

        <form action={markAsPaid} className="mt-4 flex flex-col gap-4">
          <input type="hidden" name="id" value={invoice.id} />
          <input type="hidden" name="payment_method" value={method} />

          <div className="flex flex-col gap-1.5">
            <Label>Payment method</Label>
            <Select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              <option value="cash">Cash</option>
              <option value="mobile">Mobile Money</option>
              <option value="bank">Bank Account</option>
            </Select>
          </div>

          {method !== "cash" && (
            <>
              <div className="flex flex-col gap-1.5">
                <Label>Transaction ID</Label>
                <Input name="transaction_id" required placeholder="e.g. TRX123456" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Sender name</Label>
                <Input name="sender_name" required placeholder="e.g. John Doe" />
              </div>
            </>
          )}

          {method === "cash" && (
            <p className="text-xs text-[var(--bos-text-2)]">
              No transaction details needed for cash payments.
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Confirm Payment
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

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
    header: "Amount",
    cell: ({ row }) =>
      Number(row.original.total_amount).toLocaleString(),
  },
  {
    accessorKey: "payment_status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.payment_status ?? "unpaid";
      return (
        <Badge variant={PAYMENT_STATUS_VARIANT[status] ?? "warning"}>
          {PAYMENT_STATUS_LABEL[status] ?? "Unpaid"}
        </Badge>
      );
    },
  },
  {
    id: "payment_info",
    header: "Payment Info",
    cell: ({ row }) => {
      if (row.original.payment_status !== "paid") return <span className="text-xs text-[var(--bos-text-2)]">—</span>;
      return (
        <div className="text-xs text-[var(--bos-text-2)]">
          {row.original.sender_name && <p>{row.original.sender_name}</p>}
          {row.original.transaction_id && (
            <p className="font-mono text-[var(--bos-text)]">
              {row.original.transaction_id}
            </p>
          )}
          {row.original.paid_at && (
            <p>
              {new Date(row.original.paid_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
              })}
            </p>
          )}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const isPaid = row.original.payment_status === "paid";
      return (
        <div className="flex items-center gap-2">
          <Button
            href={`/admin/projects/${row.original.project_id}/invoice?phase=${row.original.phase}`}
            variant="outline"
            size="sm"
          >
            View
          </Button>
          {isPaid ? (
            <form action={markAsUnpaid}>
              <input type="hidden" name="id" value={row.original.id} />
              <Button type="submit" variant="ghost" size="sm">
                <XCircle className="h-3.5 w-3.5" />
              </Button>
            </form>
          ) : (
            <MarkAsPaidForm invoice={row.original} />
          )}
        </div>
      );
    },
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
