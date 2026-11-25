"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { products } from "@/data/products";
import { cn } from "@/lib/utils";
import { HudCorners, SectionIntro } from "./primitives";

const spring = { type: "spring" as const, stiffness: 100, damping: 20 };

const STATUS_DOT: Record<string, string> = {
  Live: "bg-primary-light",
  Beta: "bg-amber-400",
  "Coming Soon": "bg-foreground/30",
};

/** Deterministic pseudo-metrics per product so the panel looks alive but stable. */
function seriesFor(name: string) {
  let seed = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  return Array.from({ length: 18 }, () => {
    seed = (seed * 9301 + 49297) % 233280;
    return 22 + Math.round((seed / 233280) * 70);
  });
}

export function ProductConsole() {
  const [active, setActive] = useState(0);
  const product = products[active];
  const series = seriesFor(product.name);

  return (
    <section id="products" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionIntro
          index="02"
          label="Products"
          title={
            <>
              We run our own products{" "}
              <span className="text-foreground/40">on the same stack we build for clients.</span>
            </>
          }
        />

        <div
          data-reveal="up"
          className="mt-16 grid overflow-hidden rounded-[2rem] border border-foreground/10 bg-foreground/[0.025] backdrop-blur-xl lg:grid-cols-[22rem_1fr]"
        >
          {/* Product list */}
          <div
            role="tablist"
            aria-label="Rexalab products"
            className="flex gap-2 overflow-x-auto border-b border-foreground/10 p-3 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r"
          >
            {products.map((p, i) => (
              <button
                key={p.name}
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={cn(
                  "relative flex min-h-[44px] shrink-0 items-center gap-4 rounded-2xl px-4 py-3.5 text-left transition-colors",
                  i === active ? "text-foreground" : "text-foreground/55 hover:text-foreground"
                )}
              >
                {i === active && (
                  <motion.span
                    layoutId="product-active"
                    transition={spring}
                    className="absolute inset-0 rounded-2xl border border-primary/30 bg-primary/10"
                  />
                )}
                <span className="relative font-mono text-[11px] text-foreground/35">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="relative flex-1">
                  <span className="block text-sm font-semibold">{p.name}</span>
                  <span className="hidden text-xs text-foreground/45 lg:block">{p.category}</span>
                </span>
                <span
                  className={cn("relative h-2 w-2 rounded-full", STATUS_DOT[p.status ?? "Live"])}
                  aria-label={p.status}
                />
              </button>
            ))}
          </div>

          {/* Active product panel */}
          <div className="relative min-h-[460px] p-6 sm:p-10">
            <div className="grid-pattern pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
            <AnimatePresence mode="wait">
              <motion.div
                key={product.name}
                role="tabpanel"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={spring}
                className="relative grid h-full gap-10 xl:grid-cols-[1fr_1.15fr]"
              >
                <div className="flex flex-col">
                  <div className="flex items-center gap-3">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-[0_0_40px_-8px_rgba(15,118,110,0.7)]">
                      <product.icon className="h-7 w-7" strokeWidth={1.6} />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
                        {product.category}
                      </p>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-foreground/45">
                        status · {product.status}
                      </p>
                    </div>
                  </div>
                  <h3 className="mt-8 text-[clamp(2rem,4vw,3rem)] font-semibold leading-none tracking-tight">
                    {product.name}
                  </h3>
                  <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-foreground/60">
                    {product.description}
                  </p>
                  <Link
                    href="/products"
                    className="mt-8 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full border border-primary/40 px-5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
                  >
                    Explore {product.name}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>

                {/* Mock telemetry */}
                <div className="relative self-center rounded-2xl border border-foreground/10 bg-background/70 p-5">
                  <HudCorners className="-inset-px" />
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/45">
                    <span>{product.name.toLowerCase().replace(/\s+/g, "-")} · activity</span>
                    <span>last 18h</span>
                  </div>
                  <div className="mt-5 flex h-36 items-end gap-1.5">
                    {series.map((h, i) => (
                      <motion.span
                        key={i}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ ...spring, delay: i * 0.025 }}
                        className={cn(
                          "flex-1 origin-bottom rounded-t-sm",
                          i === series.length - 1 ? "bg-primary-light" : "bg-primary/55"
                        )}
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                  <div className="mt-5 grid grid-cols-3 gap-3 border-t border-foreground/10 pt-4 font-mono">
                    {[
                      ["events", `${(series[3] * 137).toLocaleString("en-US")}`],
                      ["p95", `${series[7] + 96}ms`],
                      ["errors", `0.${String(series[11]).padStart(2, "0")}%`],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-foreground/40">{k}</p>
                        <p className="mt-1 text-lg tabular-nums">{v}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
