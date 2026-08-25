"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";
import {
  MessageSquare,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  Tooltip,
} from "recharts";
import { logout } from "@/app/admin/actions";
import { CommandPalette } from "@/components/bos/command-palette";
import { cn } from "@/lib/utils";

export function Topbar({
  email,
  revenueByMonth,
}: {
  email: string;
  revenueByMonth: { month: string; total: number }[];
}) {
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
      <CommandPalette />

      <div className="flex items-center gap-1">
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
              <div className="absolute right-0 top-full z-20 mt-2 w-72 rounded-xl border border-[var(--bos-border)] bg-[var(--bos-card)] p-1 shadow-lg">
                <div className="border-b border-[var(--bos-border)] px-3 py-2 text-xs text-[var(--bos-text-2)]">
                  {email}
                </div>

                <Link
                  href="/admin/ai-analysis"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--bos-text)] hover:bg-[var(--bos-border)]/30"
                >
                  <MessageSquare className="h-4 w-4" />
                  Messages
                </Link>

                {/* Revenue by month */}
                <div className="border-t border-[var(--bos-border)] px-3 py-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--bos-text)]">
                    <TrendingUp className="h-3.5 w-3.5 text-[var(--bos-primary)]" />
                    Revenue by month
                  </div>
                  {revenueByMonth.length > 0 ? (
                    <div className="mt-2 h-16">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={revenueByMonth}>
                          <XAxis
                            dataKey="month"
                            hide
                            height={0}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              background: "var(--bos-card)",
                              border: "1px solid var(--bos-border)",
                              borderRadius: 10,
                              fontSize: 11,
                              color: "var(--bos-text)",
                            }}
                            formatter={(value) =>
                              Number(value).toLocaleString()
                            }
                            labelFormatter={(label) => String(label)}
                          />
                          <Line
                            type="monotone"
                            dataKey="total"
                            stroke="var(--bos-primary)"
                            strokeWidth={2}
                            dot={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-xs text-[var(--bos-text-2)]">
                      No invoices issued yet.
                    </p>
                  )}
                </div>

                {/* Rendered only after mount — next-themes can't know the real
                    theme during SSR, so reading resolvedTheme earlier would
                    produce a hydration mismatch. */}
                {mounted && (
                  <div className="border-t border-[var(--bos-border)] px-3 py-2">
                    <p className="text-xs text-[var(--bos-text-2)]">Theme</p>
                    <div className="mt-1.5 flex items-center gap-1">
                      {(["light", "dark"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setTheme(mode)}
                          className={cn(
                            "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs capitalize transition-colors",
                            resolvedTheme === mode
                              ? "bg-[var(--bos-primary)]/10 font-medium text-[var(--bos-primary)]"
                              : "text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30"
                          )}
                        >
                          {mode === "light" ? (
                            <Sun className="h-3.5 w-3.5" />
                          ) : (
                            <Moon className="h-3.5 w-3.5" />
                          )}
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <form action={logout} className="border-t border-[var(--bos-border)]">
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
