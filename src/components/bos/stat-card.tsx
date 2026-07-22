import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/bos/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  className,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  trend?: { value: string; direction: "up" | "down" };
  className?: string;
}) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--bos-text-2)]">{label}</p>
        {Icon && <Icon className="h-4 w-4 text-[var(--bos-text-2)]" />}
      </div>
      <p className="mt-2 text-2xl font-semibold text-[var(--bos-text)]">
        {value}
      </p>
      {trend && (
        <p
          className={cn(
            "mt-1 text-xs",
            trend.direction === "up"
              ? "text-[var(--bos-success)]"
              : "text-[var(--bos-danger)]"
          )}
        >
          {trend.direction === "up" ? "↑" : "↓"} {trend.value}
        </p>
      )}
    </Card>
  );
}
