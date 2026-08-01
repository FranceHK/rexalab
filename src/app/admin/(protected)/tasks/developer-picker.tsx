"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

export type DevOption = {
  id: number;
  name: string;
  username: string | null;
};

export function DeveloperPicker({ developers }: { developers: DevOption[] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<DevOption | null>(null);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const q = query.trim().toLowerCase();
  const filtered = developers.filter(
    (d) =>
      d.name.toLowerCase().includes(q) ||
      (d.username ?? "").toLowerCase().includes(q)
  );

  return (
    <div ref={rootRef} className="relative">
      <input type="hidden" name="developer_id" value={selected ? String(selected.id) : ""} />
      {selected ? (
        <button
          type="button"
          onClick={() => {
            setSelected(null);
            setQuery("");
          }}
          className="flex h-10 w-full items-center justify-between rounded-xl border border-[var(--bos-border)] bg-white px-3 text-sm text-[var(--bos-text)]"
          title="Click to change"
        >
          <span>
            {selected.name}
            {selected.username ? (
              <span className="text-xs text-[var(--bos-text-2)]">
                {" "}
                @{selected.username}
              </span>
            ) : null}
          </span>
          <X className="h-4 w-4 text-[var(--bos-text-2)]" />
        </button>
      ) : (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--bos-text-2)]" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="Search developer…"
            className="h-10 w-full rounded-xl border border-[var(--bos-border)] bg-white pl-9 pr-3 text-sm outline-none placeholder:text-[var(--bos-text-2)] focus:border-[var(--bos-primary)]"
          />
          {open && (
            <div className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-[var(--bos-border)] bg-white shadow-lg">
              {filtered.length === 0 && (
                <p className="px-3 py-2 text-xs text-[var(--bos-text-2)]">
                  No developers found.
                </p>
              )}
              {filtered.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setSelected(d);
                    setQuery("");
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-[var(--bos-text)] hover:bg-[var(--bos-primary)]/5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--bos-primary)]/10 text-[10px] font-semibold text-[var(--bos-primary)]">
                    {d.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{d.name}</span>
                  {d.username && (
                    <span className="text-xs text-[var(--bos-text-2)]">
                      @{d.username}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
