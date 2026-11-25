"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { processSteps } from "@/data/process";
import { SectionIntro } from "./primitives";

export function Pipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 55%"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 20 });

  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionIntro
          index="03"
          label="Pipeline"
          title="How an idea becomes a running system."
          description="Seven stages, with a milestone and a demo at each one. You always know what has shipped and what comes next."
        />

        <div ref={ref} className="relative mt-20">
          {/* Track: horizontal on desktop, vertical on mobile */}
          <div className="absolute left-[19px] top-0 h-full w-px bg-foreground/10 lg:left-0 lg:top-[19px] lg:h-px lg:w-full" />
          <motion.div
            style={{ scaleY: progress }}
            className="absolute left-[19px] top-0 h-full w-px origin-top bg-gradient-to-b from-primary-light to-primary lg:hidden"
          />
          <motion.div
            style={{ scaleX: progress }}
            className="absolute left-0 top-[19px] hidden h-px w-full origin-left bg-gradient-to-r from-primary to-primary-light shadow-[0_0_12px_rgba(20,168,157,0.8)] lg:block"
          />

          <ol className="relative grid gap-10 lg:grid-cols-7 lg:gap-6">
            {processSteps.map((step) => (
              <li key={step.step} data-reveal="up" className="flex gap-5 lg:flex-col lg:gap-0">
                <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-background text-primary">
                  <step.icon className="h-4 w-4" />
                </span>
                <div className="lg:mt-7">
                  <p className="font-mono text-[11px] tracking-[0.18em] text-foreground/40">
                    STAGE {step.step}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/55">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
