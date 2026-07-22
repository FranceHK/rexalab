"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { motion } from "framer-motion";
import type { ComponentProps } from "react";

const MotionLink = motion.create(Link);

const buttonVariants = cva(
  "group relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-brand text-white shadow-[0_1px_0_0_rgba(255,255,255,0.25)_inset] hover:shadow-lg hover:shadow-primary/30",
        secondary: "glass text-foreground hover:border-primary/40",
        ghost: "text-foreground/80 hover:text-foreground hover:bg-foreground/5",
        outline: "border border-foreground/15 text-foreground hover:border-primary/50",
      },
      size: {
        default: "h-12 px-6",
        sm: "h-10 px-5 text-sm",
        lg: "h-14 px-8 text-base",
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

const hoverLift = { scale: 1.04, y: -3 };
const tapPress = { scale: 0.97, y: 0 };
const springTransition = { type: "spring" as const, stiffness: 400, damping: 22 };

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
      <MotionLink
        href={href}
        className={classes}
        whileHover={hoverLift}
        whileTap={tapPress}
        transition={springTransition}
      >
        {children}
      </MotionLink>
    );
  }

  return (
    <motion.button
      className={classes}
      whileHover={hoverLift}
      whileTap={tapPress}
      transition={springTransition}
      {...(props as ComponentProps<typeof motion.button>)}
    >
      {children}
    </motion.button>
  );
}
