"use client";

import { useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Card whose border area lights up under the pointer. */
export function Spotlight({ className, children, ...props }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={cn(
        "spotlight group relative overflow-hidden rounded-[1.75rem] border border-foreground/10 bg-foreground/[0.03] backdrop-blur-xl transition-colors duration-300 hover:border-primary/30",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** Four HUD-style corner brackets framing a box. */
export function HudCorners({ className }: { className?: string }) {
  const base = "absolute h-3 w-3 border-primary/60";
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <span className={cn(base, "left-0 top-0 border-l border-t")} />
      <span className={cn(base, "right-0 top-0 border-r border-t")} />
      <span className={cn(base, "bottom-0 left-0 border-b border-l")} />
      <span className={cn(base, "bottom-0 right-0 border-b border-r")} />
    </span>
  );
}

/** Left-aligned section header with a mono index label. */
export function SectionIntro({
  index,
  label,
  title,
  description,
  aside,
  className,
}: {
  index: string;
  label: string;
  title: ReactNode;
  description?: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-8 md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className="max-w-3xl">
        <p
          data-reveal="up"
          className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-primary"
        >
          <span>{index}</span>
          <span className="h-px w-8 bg-primary/50" />
          <span>{label}</span>
        </p>
        <h2
          data-reveal="up"
          className="mt-5 text-balance text-[clamp(2.1rem,4.6vw,3.6rem)] font-semibold leading-[1.05] tracking-tight"
        >
          {title}
        </h2>
        {description && (
          <p
            data-reveal="up"
            className="mt-5 max-w-[60ch] text-lg leading-relaxed text-foreground/60"
          >
            {description}
          </p>
        )}
      </div>
      {aside && <div data-reveal="up">{aside}</div>}
    </div>
  );
}
