"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { testimonials } from "@/data/testimonials";
import { cn } from "@/lib/utils";
import { SectionIntro } from "./primitives";

const DURATION = 8000;
const spring = { type: "spring" as const, stiffness: 100, damping: 20 };

export function Voices() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const t = testimonials[active];

  useEffect(() => {
    if (paused || reduce) return;
    const id = window.setTimeout(
      () => setActive((i) => (i + 1) % testimonials.length),
      DURATION
    );
    return () => window.clearTimeout(id);
  }, [active, paused, reduce]);

  return (
    <section
      className="relative py-20 sm:py-28"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionIntro index="05" label="Client voices" title="In their words." />

        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_20rem] lg:gap-20">
          <div className="relative min-h-[16rem]">
            <span
              aria-hidden
              className="pointer-events-none absolute -left-2 -top-12 select-none font-serif text-[9rem] leading-none text-primary/25"
            >
              &ldquo;
            </span>
            <AnimatePresence mode="wait">
              <motion.figure
                key={t.name}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={spring}
              >
                <blockquote className="relative text-balance font-serif text-[clamp(1.75rem,3.4vw,2.9rem)] leading-[1.2] text-foreground/90">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/40 bg-primary/10 font-mono text-sm text-primary">
                    {t.initials}
                  </span>
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-sm text-foreground/50">
                      {t.role}, {t.company}
                    </p>
                  </div>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="flex flex-col border-t border-foreground/10 lg:self-end">
            {testimonials.map((item, i) => (
              <button
                key={item.name}
                onClick={() => setActive(i)}
                aria-pressed={i === active}
                className={cn(
                  "relative flex min-h-[44px] items-center justify-between gap-4 border-b border-foreground/10 py-4 text-left transition-colors",
                  i === active ? "text-foreground" : "text-foreground/45 hover:text-foreground/80"
                )}
              >
                <span>
                  <span className="block text-sm font-semibold">{item.name}</span>
                  <span className="block text-xs text-foreground/45">{item.company}</span>
                </span>
                <span className="font-mono text-[11px] text-foreground/35">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {i === active && (
                  <motion.span
                    key={`${active}-${paused}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: paused || reduce ? 0 : 1 }}
                    transition={{ duration: DURATION / 1000, ease: "linear" }}
                    className="absolute -bottom-px left-0 h-px w-full origin-left bg-primary-light"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
