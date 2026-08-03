"use client";

import { useState } from "react";
import { Button } from "@/components/bos/button";
import { Input } from "@/components/bos/input";
import type { ExtraItem } from "@/app/admin/(protected)/projects/constants";

type Row = ExtraItem & { id: string };

export function ExtrasEditor({ initialItems }: { initialItems: ExtraItem[] }) {
  const [rows, setRows] = useState<Row[]>(() =>
    initialItems.map((item) => ({ ...item, id: crypto.randomUUID() }))
  );

  function addRow() {
    setRows((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: "", price: 0, pay_now: true },
    ]);
  }

  function removeRow(id: string) {
    setRows((prev) => prev.filter((row) => row.id !== id));
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm text-[var(--bos-text)]">
        Initial Costs — one-time setup items the client needs to get started
        (e.g. Database, Domain Name, SMS)
      </label>

      {rows.map((row, i) => (
        <div
          key={row.id}
          className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--bos-border)] p-3"
        >
          <Input
            name={`extra_name_${i}`}
            defaultValue={row.name}
            placeholder="Item name (e.g. Domain Name)"
            className="min-w-[180px] flex-1"
          />
          <Input
            name={`extra_price_${i}`}
            type="number"
            defaultValue={row.price || ""}
            placeholder="Price"
            className="w-32"
          />
          <label className="flex items-center gap-2 text-sm text-[var(--bos-text-2)]">
            <input
              type="checkbox"
              name={`extra_paynow_${i}`}
              defaultChecked={row.pay_now}
            />
            Pay now
          </label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => removeRow(row.id)}
          >
            Remove
          </Button>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={addRow}
      >
        + Add item
      </Button>
    </div>
  );
}
