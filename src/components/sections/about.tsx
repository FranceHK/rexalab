import { Compass, Target } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { Section } from "@/components/ui/section";

const timeline = [
  { year: "2019", title: "Founded", description: "FutureStack begins building software for local businesses." },
  { year: "2021", title: "First Enterprise Client", description: "Delivered our first large-scale government platform." },
  { year: "2023", title: "Product Suite Launched", description: "Shipped AgentHub, HotspotX and SafiriCargo." },
  { year: "2026", title: "Global Reach", description: "Serving clients across multiple continents and industries." },
];

export function About() {
  return (
    <Section id="about">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="About FutureStack"
          title="Engineering-led. Design-obsessed. Outcome-driven."
          description="We're a technology company built by engineers and designers who believe great software is judged by the difference it makes — not just the code behind it."
        />

        <div className="mt-20 grid grid-cols-1 gap-16 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <div
              data-reveal="left"
              className="rounded-2xl border border-foreground/10 bg-foreground/[0.035] p-6 backdrop-blur-xl"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Target className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-semibold">Our Mission</h3>
              <p className="mt-2 text-foreground/60">
                To transform ideas into powerful digital products that improve
                lives and businesses — through thoughtful design, resilient
                engineering, and long-term partnership.
              </p>
            </div>

            <div
              data-reveal="left"
              className="rounded-2xl border border-foreground/10 bg-foreground/[0.035] p-6 backdrop-blur-xl"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-semibold">Our Vision</h3>
              <p className="mt-2 text-foreground/60">
                To be the technology partner of choice across Africa and
                beyond — known for building systems that are fast, secure,
                and built to last.
              </p>
            </div>
          </div>

          <div className="relative pl-8">
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-foreground/10" />
            <div className="flex flex-col gap-10">
              {timeline.map((item) => (
                <div key={item.year} data-reveal="right" className="relative">
                  <span className="absolute -left-8 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-brand ring-4 ring-background" />
                  <span className="text-sm font-semibold text-primary">{item.year}</span>
                  <h4 className="mt-1 text-lg font-semibold">{item.title}</h4>
                  <p className="mt-1 text-sm text-foreground/60">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
