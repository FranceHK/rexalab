"use client";

import { Star } from "lucide-react";
import { testimonials } from "@/data/testimonials";
import { SectionHeading } from "@/components/ui/section-heading";
import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";

export function Testimonials() {
  return (
    <Section>
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Client Voices"
          title="What Our Clients Say"
          description="Real feedback from the teams and organizations we've built with."
        />

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2">
          {testimonials.map((t, index) => (
            <Card
              key={t.name}
              data-reveal={index % 2 === 0 ? "left" : "right"}
              className="flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="mt-4 text-lg leading-relaxed text-foreground/80">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-brand text-sm font-semibold text-white">
                  {t.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-foreground/50">
                    {t.role}, {t.company}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Section>
  );
}
