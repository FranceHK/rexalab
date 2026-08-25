"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  NAV_GROUPS,
  SETTINGS_NAV_ITEM,
  type NavItem,
} from "@/components/bos/nav-items";
import { cn } from "@/lib/utils";

function SidebarLink({
  item,
  pathname,
}: {
  item: NavItem;
  pathname: string;
}) {
  const isActive =
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(item.href);
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
        isActive
          ? "bg-[var(--bos-primary)]/15 font-medium text-[var(--bos-primary)]"
          : "text-[var(--bos-text-2)] hover:bg-[#5e6ad2]/10 hover:text-[var(--bos-text)]"
      )}
    >
      <item.icon
        variant="Broken"
        color="currentColor"
        size="16"
        className="h-4 w-4 shrink-0"
      />
      <span className="flex-1">{item.label}</span>
      {item.status === "soon" && (
        <span className="rounded-full bg-[var(--bos-border)]/60 px-1.5 py-0.5 text-[10px] text-[var(--bos-text-2)]">
          Soon
        </span>
      )}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 m-2.5 lg:flex lg:flex-col rounded-2xl border border-[#5e6ad2]/10 bg-[#0a0a0c]/70 shadow-[0_8px_40px_-12px_rgba(94,106,210,0.35)] backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2 border-b border-[#5e6ad2]/10 px-6">
        <Image
          src="/brand/logo.png"
          alt="Rexalab"
          width={32}
          height={32}
          className="h-8 w-8 rounded-lg"
        />
        <span className="text-sm font-semibold text-[var(--bos-text)]">
          Rexalab
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-0.5">
          {NAV_GROUPS.map((group) => (
            <li key={group.title} className="mb-3">
              <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-[var(--bos-text-2)]/60">
                {group.title}
              </p>
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => (
                  <li key={item.label}>
                    <SidebarLink item={item} pathname={pathname} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-[#5e6ad2]/10 px-3 py-3">
        <SidebarLink item={SETTINGS_NAV_ITEM} pathname={pathname} />
      </div>
    </aside>
  );
}
