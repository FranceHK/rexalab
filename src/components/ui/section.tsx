import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

export function Section({
  className,
  id,
  ...props
}: ComponentProps<"section"> & { id?: string }) {
  return (
    <section
      id={id}
      className={cn("relative py-24 sm:py-32", className)}
      {...props}
    />
  );
}
