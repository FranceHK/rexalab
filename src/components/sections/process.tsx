import { processSteps } from "@/data/process";
import { SectionHeading } from "@/components/ui/section-heading";
import { Section } from "@/components/ui/section";

export function Process() {
  return (
    <Section id="process">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="How We Work"
          title="Development Process"
          description="A proven, transparent process that takes your product from idea to a system we maintain long-term."
        />

        <div className="relative mt-20">
          <div className="absolute left-6 top-6 bottom-6 w-px bg-foreground/10 lg:left-0 lg:right-0 lg:top-6 lg:h-px lg:w-auto" />

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-7 lg:gap-4">
            {processSteps.map((item) => (
              <div
                key={item.step}
                data-reveal="up"
                className="relative flex gap-5 pl-0 lg:flex-col lg:gap-0 lg:pl-0"
              >
                <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-white shadow-lg shadow-primary/20">
                  <item.icon className="h-5 w-5" />
                </div>
                <div className="lg:mt-5">
                  <span className="text-xs font-semibold text-primary">{item.step}</span>
                  <h3 className="mt-1 text-base font-semibold">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/55">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
