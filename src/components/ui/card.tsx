"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

type CardProps = ComponentProps<typeof motion.div>;

export function Card({ className, ...props }: CardProps) {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-foreground/10 bg-foreground/[0.035] p-6 backdrop-blur-xl transition-colors duration-300 hover:border-primary/30 hover:bg-foreground/[0.06] hover:shadow-xl hover:shadow-primary/5",
        className
      )}
      {...props}
    />
  );
}
