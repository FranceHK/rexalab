import { techStack } from "@/data/techstack";
import { SectionHeading } from "@/components/ui/section-heading";
import { Section } from "@/components/ui/section";
import { Marquee } from "@/components/ui/marquee";

function TechBadge({ name, category }: { name: string; category: string }) {
  return (
    <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-foreground/10 bg-foreground/[0.02] px-5 py-4 transition-colors hover:border-primary/30">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-brand text-sm font-bold text-white">
        {name.slice(0, 1)}
      </span>
      <div>
        <p className="text-sm font-semibold">{name}</p>
        <p className="text-xs text-foreground/45">{category}</p>
      </div>
    </div>
  );
}

export function TechStack() {
  const first = techStack.slice(0, 8);
  const second = techStack.slice(7);

  return (
    <Section className="bg-foreground/[0.015]">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Our Toolbox"
          title="Technology Stack"
          description="We build with mature, production-proven technology — chosen for the job, not for the trend."
        />
      </div>

      <div className="mt-16 flex flex-col gap-4">
        <Marquee>
          {first.map((tech) => (
            <TechBadge key={tech.name} {...tech} />
          ))}
        </Marquee>
        <Marquee reverse>
          {second.map((tech) => (
            <TechBadge key={tech.name} {...tech} />
          ))}
        </Marquee>
      </div>
    </Section>
  );
}
