"use client";

import { ArrowUpRight } from "lucide-react";
import { products } from "@/data/products";
import { SectionHeading } from "@/components/ui/section-heading";
import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/utils";

export function Products() {
  return (
    <Section id="products" className="bg-foreground/[0.015]">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Our Products"
          title="Featured Products"
          description="In-house products built on the same platform we build for our clients."
        />

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product.name} data-reveal="scale" className="!p-0">
              <div
                className={cn(
                  "flex h-36 items-center justify-center bg-gradient-to-br",
                  product.gradient
                )}
              >
                <product.icon className="h-12 w-12 text-white/90" strokeWidth={1.5} />
              </div>
              <div className="p-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  {product.category}
                </span>
                <h3 className="mt-2 text-xl font-semibold">{product.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/60">
                  {product.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  Explore product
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
