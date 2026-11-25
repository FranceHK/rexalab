"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/data/services";
import { cn } from "@/lib/utils";
import { SectionIntro, Spotlight } from "./primitives";

const FEATURED = [
  "Software Development",
  "Artificial Intelligence",
  "Mobile App Development",
  "Cloud Solutions",
];

function CodeVisual() {
  const lines = [
    ["const", "order", "= await", "checkout(cart)"],
    ["if", "(order.paid)", "notify(", "customer)"],
    ["await", "ledger", ".record(", "order)"],
    ["return", "receipt", "", ""],
  ];
  return (
    <div className="rounded-xl border border-foreground/10 bg-background/60 p-4 font-mono text-[11px] leading-6">
      {lines.map((l, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 100, damping: 20, delay: i * 0.12 }}
          className="flex gap-2 whitespace-nowrap"
        >
          <span className="w-4 text-foreground/25">{i + 1}</span>
          <span className="text-primary">{l[0]}</span>
          <span className="text-foreground/80">{l[1]}</span>
          <span className="text-foreground/45">{l[2]}</span>
          <span className="text-foreground/80">{l[3]}</span>
        </motion.div>
      ))}
    </div>
  );
}

function NeuralVisual() {
  const layers = [3, 4, 2];
  return (
    <svg viewBox="0 0 200 110" className="h-28 w-full" aria-hidden>
      {layers.map((count, li) =>
        Array.from({ length: count }).map((_, ni) => {
          const x = 30 + li * 70;
          const y = 55 + (ni - (count - 1) / 2) * 26;
          const next = layers[li + 1];
          return (
            <g key={`${li}-${ni}`}>
              {next &&
                Array.from({ length: next }).map((_, nj) => (
                  <line
                    key={nj}
                    x1={x}
                    y1={y}
                    x2={x + 70}
                    y2={55 + (nj - (next - 1) / 2) * 26}
                    stroke="currentColor"
                    className="text-primary/25"
                    strokeWidth={1}
                  />
                ))}
              <circle cx={x} cy={y} r={5} className="fill-primary/80">
                <animate
                  attributeName="opacity"
                  values="0.35;1;0.35"
                  dur="2.4s"
                  begin={`${(li * 3 + ni) * 0.25}s`}
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          );
        })
      )}
    </svg>
  );
}

function PhoneVisual() {
  return (
    <div className="mx-auto h-40 w-24 rounded-[1.4rem] border-[3px] border-foreground/15 bg-background/60 p-2">
      <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-foreground/15" />
      <div className="h-10 rounded-lg bg-primary/70" />
      <div className="mt-2 space-y-1.5">
        {[90, 70, 80].map((w, i) => (
          <motion.div
            key={i}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.2 + i * 0.1 }}
            className="h-2 origin-left rounded-full bg-foreground/15"
            style={{ width: `${w}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function RegionsVisual() {
  const regions = [
    { name: "af-south-1", load: 64 },
    { name: "eu-west-1", load: 41 },
    { name: "us-east-1", load: 27 },
  ];
  return (
    <div className="space-y-3">
      {regions.map((r, i) => (
        <div key={r.name} className="flex items-center gap-3 font-mono text-[11px]">
          <span className="h-1.5 w-1.5 rounded-full bg-primary-light" />
          <span className="w-20 text-foreground/60">{r.name}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10">
            <div className="h-full" style={{ width: `${r.load}%` }}>
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 100, damping: 20, delay: i * 0.12 }}
                className="h-full w-full origin-left rounded-full bg-primary"
              />
            </div>
          </div>
          <span className="w-8 text-right tabular-nums text-foreground/50">{r.load}%</span>
        </div>
      ))}
    </div>
  );
}

const VISUALS: Record<string, () => React.JSX.Element> = {
  "Software Development": CodeVisual,
  "Artificial Intelligence": NeuralVisual,
  "Mobile App Development": PhoneVisual,
  "Cloud Solutions": RegionsVisual,
};

const SPANS = ["lg:col-span-4", "lg:col-span-2", "lg:col-span-2", "lg:col-span-4"];

export function Capabilities() {
  const featured = FEATURED.map((t) => services.find((s) => s.title === t)!).filter(Boolean);
  const rest = services.filter((s) => !FEATURED.includes(s.title));

  return (
    <section id="services" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionIntro
          index="01"
          label="Capabilities"
          title={
            <>
              One team, from the first sketch to{" "}
              <span className="text-primary">year five in production.</span>
            </>
          }
          description="Fourteen disciplines under one roof, so your product never gets handed between agencies."
          aside={
            <Link
              href="/services"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-foreground/60 transition-colors hover:text-primary"
            >
              All services <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {featured.map((service, i) => {
            const Visual = VISUALS[service.title];
            const wide = SPANS[i] === "lg:col-span-4";
            return (
              <Spotlight
                key={service.title}
                data-reveal="up"
                className={cn("p-7 sm:p-8", SPANS[i])}
              >
                <div
                  className={cn(
                    "relative grid h-full gap-8",
                    wide && "sm:grid-cols-[1fr_1.1fr] sm:items-center"
                  )}
                >
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                        <service.icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[11px] text-foreground/35">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-6 text-xl font-semibold tracking-tight">{service.title}</h3>
                    <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-foreground/60">
                      {service.description}
                    </p>
                  </div>
                  <div className="relative">{Visual && <Visual />}</div>
                </div>
              </Spotlight>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 border-t border-foreground/10 sm:grid-cols-2 lg:grid-cols-5">
          {rest.map((service) => (
            <Link
              key={service.title}
              href="/services"
              data-reveal="up"
              className="group flex min-h-[44px] items-center gap-3 border-b border-foreground/10 px-1 py-5 transition-colors hover:text-primary lg:[&:nth-child(5n+1)]:pl-1"
            >
              <service.icon className="h-4 w-4 shrink-0 text-foreground/40 transition-colors group-hover:text-primary" />
              <span className="text-sm font-medium">{service.title}</span>
              <ArrowUpRight className="ml-auto mr-3 h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
