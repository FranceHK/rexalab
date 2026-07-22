"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/bos/nav-items";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-[var(--bos-border)] bg-[var(--bos-sidebar)] lg:flex lg:flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-[var(--bos-border)] px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bos-primary)] text-sm font-bold text-white">
          F
        </div>
        <span className="text-sm font-semibold text-[var(--bos-text)]">
          FutureStack
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-[var(--bos-primary)]/10 font-medium text-[var(--bos-primary)]"
                      : "text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30 hover:text-[var(--bos-text)]"
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {item.status === "soon" && (
                    <span className="rounded-full bg-[var(--bos-border)]/60 px-1.5 py-0.5 text-[10px] text-[var(--bos-text-2)]">
                      Soon
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
