"use client";

import { ArrowUpRight } from "lucide-react";
import { portfolioItems, type PortfolioItem } from "@/data/portfolio";
import { SectionHeading } from "@/components/ui/section-heading";
import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/utils";

function DeviceMockup({ device, gradient }: { device: PortfolioItem["device"]; gradient: string }) {
  if (device === "phone") {
    return (
      <div className="flex h-44 items-center justify-center bg-foreground/[0.03]">
        <div className="h-36 w-20 rounded-2xl border-4 border-foreground/10 bg-background p-1">
          <div className={cn("h-full w-full rounded-xl bg-gradient-to-br", gradient)} />
        </div>
      </div>
    );
  }
  if (device === "tablet") {
    return (
      <div className="flex h-44 items-center justify-center bg-foreground/[0.03]">
        <div className="h-32 w-40 rounded-2xl border-4 border-foreground/10 bg-background p-1.5">
          <div className={cn("h-full w-full rounded-lg bg-gradient-to-br", gradient)} />
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-44 items-center justify-center bg-foreground/[0.03]">
      <div className="w-52 overflow-hidden rounded-lg border border-foreground/10 bg-background shadow-lg">
        <div className="flex items-center gap-1 border-b border-foreground/10 px-2 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-foreground/20" />
          <span className="h-1.5 w-1.5 rounded-full bg-foreground/20" />
          <span className="h-1.5 w-1.5 rounded-full bg-foreground/20" />
        </div>
        <div className={cn("h-24 bg-gradient-to-br", gradient)} />
      </div>
    </div>
  );
}

export function Portfolio() {
  return (
    <Section id="portfolio" className="bg-foreground/[0.015]">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Case Studies"
          title="Portfolio"
          description="A selection of products we've designed, built and continue to operate."
        />

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {portfolioItems.map((item) => (
            <Card key={item.title} data-reveal="scale" className="!p-0">
              <DeviceMockup device={item.device} gradient={item.gradient} />
              <div className="p-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  {item.category}
                </span>
                <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                  {item.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  View case study
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Section>
  );
}
