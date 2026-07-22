"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  Search,
  Bell,
  MessageSquare,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
} from "lucide-react";
import { logout } from "@/app/admin/actions";

export function Topbar({ email }: { email: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);
  // next-themes only knows the real theme after the client mounts (it reads
  // localStorage/system preference); rendering based on resolvedTheme before
  // that causes a hydration mismatch, so gate this button on mount instead.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- required to avoid hydration mismatch, see comment above
  useEffect(() => setMounted(true), []);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--bos-border)] bg-[var(--bos-bg)] px-6">
      <div className="flex max-w-md flex-1 items-center gap-2 rounded-xl border border-[var(--bos-border)] px-3 py-2 text-sm text-[var(--bos-text-2)]">
        <Search className="h-4 w-4" />
        <span>Search clients, projects, invoices…</span>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30"
          aria-label="Messages"
        >
          <MessageSquare className="h-4 w-4" />
        </button>

        {mounted && (
          <button
            type="button"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30"
            aria-label="Toggle theme"
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        )}

        <div className="relative ml-1">
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm text-[var(--bos-text)] hover:bg-[var(--bos-border)]/30"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bos-primary)] text-xs font-semibold text-white">
              {email.charAt(0).toUpperCase()}
            </div>
            <ChevronDown className="h-3 w-3 text-[var(--bos-text-2)]" />
          </button>

          {profileOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setProfileOpen(false)}
              />
              <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-xl border border-[var(--bos-border)] bg-[var(--bos-card)] p-1 shadow-lg">
                <div className="border-b border-[var(--bos-border)] px-3 py-2 text-xs text-[var(--bos-text-2)]">
                  {email}
                </div>
                <form action={logout}>
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--bos-text)] hover:bg-[var(--bos-border)]/30"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
