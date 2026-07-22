import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border border-[var(--bos-border)] bg-[var(--bos-bg)] px-3 text-sm text-[var(--bos-text)] outline-none placeholder:text-[var(--bos-text-2)] focus:border-[var(--bos-primary)]",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "w-full rounded-xl border border-[var(--bos-border)] bg-[var(--bos-bg)] px-3 py-2 text-sm text-[var(--bos-text)] outline-none placeholder:text-[var(--bos-text-2)] focus:border-[var(--bos-primary)]",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-xl border border-[var(--bos-border)] bg-[var(--bos-bg)] px-3 text-sm text-[var(--bos-text)] outline-none focus:border-[var(--bos-primary)]",
        className
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("text-sm font-medium text-[var(--bos-text)]", className)}
      {...props}
    />
  );
}
