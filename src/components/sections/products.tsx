"use client";

import { ArrowUpRight } from "lucide-react";
import { products } from "@/data/products";
import { SectionHeading } from "@/components/ui/section-heading";
import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  Live: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  Beta: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  "Coming Soon": "border-foreground/20 bg-foreground/[0.05] text-foreground/50",
};

export function Products() {
  const [first, ...rest] = products;

  return (
    <Section id="products" className="bg-foreground/[0.015]">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Our Products"
          title="Featured Products"
          description="In-house products built on the same platform we build for our clients."
        />

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {first && (
            <div data-reveal="up" className="sm:col-span-2 lg:col-span-2">
              <Card className="!p-0 h-full">
                <div
                  className={cn(
                    "relative flex h-48 items-center justify-center overflow-hidden",
                    first.bg
                  )}
                >
                  <first.icon className="h-16 w-16 text-white/90" strokeWidth={1.5} />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      {first.category}
                    </span>
                    {first.status && (
                      <span className={cn("rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", statusStyles[first.status])}>
                        {first.status}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-xl font-semibold">{first.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                    {first.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary transition-all duration-300 group-hover:gap-1.5">
                    Explore product
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Card>
            </div>
          )}

          {rest.map((product) => (
            <div key={product.name} data-reveal="scale">
              <Card className="!p-0 h-full">
                <div
                  className={cn(
                    "relative flex h-36 items-center justify-center overflow-hidden",
                    product.bg
                  )}
                >
                  <product.icon className="h-12 w-12 text-white/90" strokeWidth={1.5} />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      {product.category}
                    </span>
                    {product.status && (
                      <span className={cn("rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", statusStyles[product.status])}>
                        {product.status}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-lg font-semibold">{product.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                    {product.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary transition-all duration-300 group-hover:gap-1.5">
                    Explore product
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
