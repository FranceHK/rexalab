import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/bos/card";

export function ComingSoon({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">{description}</p>
      </div>

      <Card className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <Icon className="h-8 w-8 text-[var(--bos-text-2)]" />
        <p className="text-sm font-medium text-[var(--bos-text)]">
          Coming soon
        </p>
        <p className="max-w-sm text-sm text-[var(--bos-text-2)]">
          {title}{" "}is on the FutureStack BOS roadmap and isn&apos;t built yet.
        </p>
      </Card>
    </div>
  );
}
