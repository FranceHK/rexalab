import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import Link from "next/link";
import type { ComponentProps } from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bos-primary)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-[var(--bos-primary)] text-[var(--bos-primary-fg)] hover:opacity-90",
        secondary:
          "border border-[var(--bos-border)] bg-[var(--bos-card)] text-[var(--bos-text)] hover:bg-[var(--bos-border)]/30",
        ghost:
          "text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30 hover:text-[var(--bos-text)]",
        danger: "bg-[var(--bos-danger)] text-white hover:opacity-90",
        outline:
          "border border-[var(--bos-border)] text-[var(--bos-text)] hover:bg-[var(--bos-border)]/30",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 px-3 text-xs",
        lg: "h-11 px-5",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  href?: string;
}

export function Button({
  className,
  variant,
  size,
  href,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
