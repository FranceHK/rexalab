"use client";

import { industries } from "@/data/industries";
import { SectionHeading } from "@/components/ui/section-heading";
import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";

export function Industries() {
  return (
    <Section id="solutions">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Solutions By Industry"
          title="Industries We Serve"
          description="Domain-aware solutions built with the nuance each sector demands."
        />

        <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {industries.map((industry) => (
            <Card
              key={industry.title}
              data-reveal="up"
              className="items-center text-center flex flex-col !p-5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-gradient-brand group-hover:text-white">
                <industry.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-semibold">{industry.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-foreground/50">
                {industry.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </Section>
  );
}
