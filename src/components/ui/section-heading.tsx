import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className
      )}
    >
      {eyebrow && (
        <span
          data-reveal="up"
          className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary"
        >
          {eyebrow}
        </span>
      )}
      <h2
        data-reveal="up"
        className="max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        {title}
      </h2>
      {description && (
        <p
          data-reveal="up"
          className="max-w-2xl text-balance text-lg text-foreground/60"
        >
          {description}
        </p>
      )}
    </div>
  );
}
