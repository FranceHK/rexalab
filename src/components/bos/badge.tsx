import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        neutral: "bg-[var(--bos-border)]/60 text-[var(--bos-text-2)]",
        primary: "bg-[var(--bos-primary)]/10 text-[var(--bos-primary)]",
        success: "bg-[var(--bos-success)]/10 text-[var(--bos-success)]",
        warning: "bg-[var(--bos-warning)]/10 text-[var(--bos-warning)]",
        danger: "bg-[var(--bos-danger)]/10 text-[var(--bos-danger)]",
        info: "bg-[var(--bos-info)]/10 text-[var(--bos-info)]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
