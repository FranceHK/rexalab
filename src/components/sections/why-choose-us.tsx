"use client";

import { whyChooseUs } from "@/data/why-choose-us";
import { SectionHeading } from "@/components/ui/section-heading";
import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";

export function WhyChooseUs() {
  return (
    <Section>
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Why FutureStack"
          title="Why Choose Us"
          description="What makes our partnership different from a typical software vendor."
        />

        <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyChooseUs.map((item) => (
            <Card key={item.title} data-reveal="up" className="!p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-gradient-brand group-hover:text-white">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/55">
                {item.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </Section>
  );
}
