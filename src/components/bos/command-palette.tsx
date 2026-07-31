"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import { NAV_ITEMS } from "@/components/bos/nav-items";
import {
  searchAdmin,
  type SearchResults,
} from "@/app/admin/(protected)/search-action";

const EMPTY_RESULTS: SearchResults = { clients: [], projects: [], invoices: [] };

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults>(EMPTY_RESULTS);
  const [, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const term = query.trim();
    if (!term) {
      setResults(EMPTY_RESULTS);
      return;
    }
    const timeout = setTimeout(() => {
      startTransition(async () => {
        const res = await searchAdmin(term);
        setResults(res);
      });
    }, 200);
    return () => clearTimeout(timeout);
  }, [query, open]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const navMatches = NAV_ITEMS.filter(
    (item) =>
      item.status === "live" &&
      item.label.toLowerCase().includes(query.trim().toLowerCase())
  ).slice(0, 6);

  const hasAnyResults =
    navMatches.length > 0 ||
    results.clients.length > 0 ||
    results.projects.length > 0 ||
    results.invoices.length > 0;

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex max-w-md flex-1 items-center gap-2 rounded-xl border border-[var(--bos-border)] px-3 py-2 text-left text-sm text-[var(--bos-text-2)] transition-colors hover:border-[var(--bos-primary)]/40"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="flex-1">Search clients, projects, invoices…</span>
        <kbd className="hidden shrink-0 rounded-md border border-[var(--bos-border)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--bos-text-2)] sm:inline-block">
          &#8984;K
        </kbd>
      </button>

      <Command.Dialog
        open={open}
        onOpenChange={setOpen}
        shouldFilter={false}
        label="Global search"
        overlayClassName="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm"
        contentClassName="fixed left-1/2 top-24 z-[101] w-full max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-[var(--bos-border)] bg-[var(--bos-card)] shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-[var(--bos-border)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--bos-text-2)]" />
          <Command.Input
            autoFocus
            value={query}
            onValueChange={setQuery}
            placeholder="Search clients, projects, invoices…"
            className="w-full bg-transparent text-sm text-[var(--bos-text)] outline-none placeholder:text-[var(--bos-text-2)]"
          />
          <kbd className="shrink-0 rounded-md border border-[var(--bos-border)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--bos-text-2)]">
            Esc
          </kbd>
        </div>

        <Command.List className="max-h-96 overflow-y-auto p-2">
          {!hasAnyResults && (
            <p className="px-3 py-8 text-center text-sm text-[var(--bos-text-2)]">
              {query.trim() ? "No results found." : "Type to search…"}
            </p>
          )}

          {navMatches.length > 0 && (
            <Command.Group
              heading="Navigation"
              className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-[var(--bos-text-2)] [&_[cmdk-group-items]]:mt-1"
            >
              {navMatches.map((item) => (
                <Command.Item
                  key={item.label}
                  value={`nav-${item.label}`}
                  onSelect={() => go(item.href)}
                  className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm text-[var(--bos-text)] aria-selected:bg-[var(--bos-primary)]/10 aria-selected:text-[var(--bos-primary)]"
                >
                  <item.icon variant="Broken" color="currentColor" size="16" />
                  {item.label}
                </Command.Item>
              ))}
            </Command.Group>
          )}

          {results.clients.length > 0 && (
            <Command.Group
              heading="Clients"
              className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-[var(--bos-text-2)] [&_[cmdk-group-items]]:mt-1"
            >
              {results.clients.map((item) => (
                <Command.Item
                  key={`client-${item.id}`}
                  value={`client-${item.id}`}
                  onSelect={() => go(item.href)}
                  className="flex cursor-pointer flex-col rounded-xl px-3 py-2 text-sm text-[var(--bos-text)] aria-selected:bg-[var(--bos-primary)]/10 aria-selected:text-[var(--bos-primary)]"
                >
                  <span>{item.title}</span>
                  <span className="text-xs text-[var(--bos-text-2)]">{item.subtitle}</span>
                </Command.Item>
              ))}
            </Command.Group>
          )}

          {results.projects.length > 0 && (
            <Command.Group
              heading="Projects"
              className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-[var(--bos-text-2)] [&_[cmdk-group-items]]:mt-1"
            >
              {results.projects.map((item) => (
                <Command.Item
                  key={`project-${item.id}`}
                  value={`project-${item.id}`}
                  onSelect={() => go(item.href)}
                  className="flex cursor-pointer flex-col rounded-xl px-3 py-2 text-sm text-[var(--bos-text)] aria-selected:bg-[var(--bos-primary)]/10 aria-selected:text-[var(--bos-primary)]"
                >
                  <span>{item.title}</span>
                  <span className="text-xs text-[var(--bos-text-2)]">{item.subtitle}</span>
                </Command.Item>
              ))}
            </Command.Group>
          )}

          {results.invoices.length > 0 && (
            <Command.Group
              heading="Invoices"
              className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-[var(--bos-text-2)] [&_[cmdk-group-items]]:mt-1"
            >
              {results.invoices.map((item) => (
                <Command.Item
                  key={`invoice-${item.id}`}
                  value={`invoice-${item.id}`}
                  onSelect={() => go(item.href)}
                  className="flex cursor-pointer flex-col rounded-xl px-3 py-2 text-sm text-[var(--bos-text)] aria-selected:bg-[var(--bos-primary)]/10 aria-selected:text-[var(--bos-primary)]"
                >
                  <span>{item.title}</span>
                  <span className="text-xs text-[var(--bos-text-2)]">{item.subtitle}</span>
                </Command.Item>
              ))}
            </Command.Group>
          )}
        </Command.List>
      </Command.Dialog>
    </>
  );
}
