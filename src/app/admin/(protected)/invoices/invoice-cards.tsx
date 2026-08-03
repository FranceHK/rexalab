"use client";

import { useState } from "react";
import { Button } from "@/components/bos/button";
import { Input, Label, Select } from "@/components/bos/input";
import { Badge } from "@/components/bos/badge";
import { CheckCircle, XCircle, Mail, MessageCircle, Eye, Link2 } from "lucide-react";
import { markAsPaid, markAsUnpaid, sendInvoiceByEmail, sendInvoiceByWhatsapp } from "./actions";
import { cn } from "@/lib/utils";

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
  phase: number;
  payment_link: string | null;
  project_id: number;
  project_code: string | null;
  client_name: string;
  client_company: string | null;
  client_phone: string | null;
  client_email: string | null;
};

function MarkAsPaidButton({ invoice }: { invoice: InvoiceRow }) {
  const [method, setMethod] = useState(invoice.payment_method ?? "cash");
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Mark paid"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30 hover:text-[var(--bos-success)]"
      >
        <CheckCircle className="h-4 w-4" />
      </button>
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

export function InvoiceCards({ invoices }: { invoices: InvoiceRow[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {invoices.map((invoice) => {
        const isPaid = invoice.payment_status === "paid";
        const issued = new Date(invoice.issued_at).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
        });
        return (
          <div
            key={invoice.id}
            className={cn(
              "flex flex-col gap-3 rounded-2xl border p-4",
              isPaid
                ? "border-[var(--bos-success)]/25 bg-[var(--bos-success)]/[0.05]"
                : "border-[var(--bos-border)] bg-[var(--bos-card)]/40"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[var(--bos-text)]">
                  {invoice.invoice_number}
                </p>
                <p className="text-[11px] text-[var(--bos-text-2)]">
                  Phase {invoice.phase}
                </p>
              </div>
              <Badge variant={isPaid ? "success" : "neutral"}>
                {isPaid ? "Paid" : "Unpaid"}
              </Badge>
            </div>

            <div className="border-t border-[var(--bos-border)] pt-3">
              <p className="truncate text-sm font-medium text-[var(--bos-text)]">
                {invoice.client_name}
              </p>
              <p className="truncate text-xs text-[var(--bos-text-2)]">
                {invoice.project_code}
              </p>
            </div>

            <div>
              <p
                className={cn(
                  "text-xl font-bold",
                  isPaid ? "text-[var(--bos-success)]" : "text-[var(--bos-text)]"
                )}
              >
                {Number(invoice.total_amount).toLocaleString()}
              </p>
              <p className="text-[11px] text-[var(--bos-text-2)]">{issued}</p>
            </div>

            {invoice.payment_link && (
              <p className="flex items-center gap-1 text-[11px] text-[var(--bos-text-2)]">
                <Link2 className="h-3 w-3" />
                Online payment enabled
              </p>
            )}

            {isPaid && (
              <p className="truncate text-[11px] text-[var(--bos-text-2)]">
                {invoice.sender_name && `${invoice.sender_name} · `}
                {invoice.transaction_id && `${invoice.transaction_id} · `}
                {invoice.paid_at &&
                  new Date(invoice.paid_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                  })}
              </p>
            )}

            <div className="mt-auto flex items-center gap-1 border-t border-[var(--bos-border)] pt-3">
              <Button
                href={`/admin/projects/${invoice.project_id}/invoice?phase=${invoice.phase}`}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <Eye className="h-3.5 w-3.5" />
                View
              </Button>
              <form action={sendInvoiceByEmail}>
                <input type="hidden" name="id" value={invoice.id} />
                <input type="hidden" name="next" value="/admin/invoices" />
                <button
                  type="submit"
                  title="Send by email"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30 hover:text-[var(--bos-primary)]"
                >
                  <Mail className="h-4 w-4" />
                </button>
              </form>
              <form action={sendInvoiceByWhatsapp}>
                <input type="hidden" name="id" value={invoice.id} />
                <input type="hidden" name="next" value="/admin/invoices" />
                <button
                  type="submit"
                  title="Send by WhatsApp"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30 hover:text-[#25D366]"
                >
                  <MessageCircle className="h-4 w-4" />
                </button>
              </form>
              {isPaid ? (
                <form action={markAsUnpaid}>
                  <input type="hidden" name="id" value={invoice.id} />
                  <button
                    type="submit"
                    title="Mark unpaid"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30 hover:text-[var(--bos-danger)]"
                  >
                    <XCircle className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <MarkAsPaidButton invoice={invoice} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
