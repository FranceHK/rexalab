"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  Calendar,
  Cloud,
  Globe,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { stats } from "@/data/stats";
import { HudCorners } from "./primitives";

const spring = { type: "spring" as const, stiffness: 100, damping: 20 };

const NODES: { label: string; icon: LucideIcon; angle: number }[] = [
  { label: "Mobile", icon: Smartphone, angle: -90 },
  { label: "Cloud", icon: Cloud, angle: 0 },
  { label: "AI", icon: BrainCircuit, angle: 90 },
  { label: "Web", icon: Globe, angle: 180 },
];

const LOG_LINES: { text: string; tone?: "ok" | "live" | "cmd" }[] = [
  { text: "$ rexa deploy --env production", tone: "cmd" },
  { text: "✓ build          14.2s", tone: "ok" },
  { text: "✓ tests          312 passed", tone: "ok" },
  { text: "✓ regions        af-south-1 · eu-west-1", tone: "ok" },
  { text: "→ live           agenthub.rexalab.tech", tone: "live" },
];

function DeployTerminal() {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? LOG_LINES.length : 1);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      setShown((n) => (n >= LOG_LINES.length + 3 ? 1 : n + 1));
    }, 750);
    return () => window.clearInterval(id);
  }, [reduce]);

  const visible = Math.min(shown, LOG_LINES.length);

  return (
    <div className="w-[19rem] overflow-hidden rounded-2xl border border-foreground/10 bg-background/85 shadow-2xl shadow-primary/15 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-foreground/10 px-4 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/45">
          pipeline · main
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-primary dark:text-primary-light">
          <span className="h-1.5 w-1.5 rounded-full bg-primary dark:bg-primary-light" />
          running
        </span>
      </div>
      <div className="h-[8.5rem] space-y-1.5 px-4 py-3 font-mono text-[11px] leading-relaxed">
        {LOG_LINES.slice(0, visible).map((line) => (
          <motion.p
            key={line.text}
            initial={reduce ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={spring}
            className={
              line.tone === "cmd"
                ? "text-foreground/85"
                : line.tone === "live"
                  ? "text-primary dark:text-primary-light"
                  : "text-foreground/55"
            }
          >
            {line.text}
          </motion.p>
        ))}
        {visible < LOG_LINES.length && (
          <span className="animate-caret inline-block h-3 w-1.5 translate-y-0.5 bg-primary dark:bg-primary-light" />
        )}
      </div>
    </div>
  );
}

function OrbitalCore() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[540px]">
      {/* Radar sweep */}
      <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(20,168,157,0.22)_38deg,transparent_62deg)] animate-[spin_9s_linear_infinite] motion-reduce:animate-none" />

      {/* Rings */}
      <div className="absolute inset-0 rounded-full border border-dashed border-foreground/15 animate-[spin_90s_linear_infinite] motion-reduce:animate-none" />
      <div className="absolute inset-[16%] rounded-full border border-primary/25" />
      <div className="absolute inset-[31%] rounded-full border border-foreground/10" />

      {/* Crosshair */}
      <div className="absolute left-1/2 top-[4%] bottom-[4%] w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-foreground/10 to-transparent" />
      <div className="absolute top-1/2 left-[4%] right-[4%] h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-foreground/10 to-transparent" />

      {/* Core */}
      <div className="absolute inset-[38%] flex items-center justify-center rounded-full border border-primary/40 bg-background/60 shadow-[0_0_80px_-10px_rgba(15,118,110,0.6)] backdrop-blur-xl">
        <div className="absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(20,168,157,0.35),transparent_70%)]" />
        <Image
          src="/brand/logo.png"
          alt=""
          width={56}
          height={56}
          className="relative h-1/2 w-1/2 object-contain"
          priority
        />
      </div>

      {/* Orbiting capability nodes */}
      <div className="absolute inset-0 animate-[spin_60s_linear_infinite] motion-reduce:animate-none">
        {NODES.map((node) => {
          const rad = (node.angle * Math.PI) / 180;
          const r = 34; // % of the box, sits on the 16% ring
          return (
            <div
              key={node.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${50 + r * Math.cos(rad)}%`,
                top: `${50 + r * Math.sin(rad)}%`,
              }}
            >
              <div className="animate-[spin_60s_linear_infinite_reverse] motion-reduce:animate-none">
                <div className="glass flex items-center gap-2 rounded-full px-3 py-1.5 shadow-lg shadow-primary/10">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
                    <node.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="pr-1 font-mono text-[11px] uppercase tracking-wider">
                    {node.label}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Satellite on outer ring */}
      <div className="absolute inset-0 animate-[spin_24s_linear_infinite_reverse] motion-reduce:animate-none">
        <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-light shadow-[0_0_16px_4px_rgba(20,168,157,0.6)]" />
      </div>
    </div>
  );
}

export function LandingHero() {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { ...spring, delay },
        };

  const readouts = stats.slice(0, 3);

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[100dvh] items-center overflow-hidden pb-20 pt-32 lg:pt-28"
    >
      {/* Perspective grid floor */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[55%] overflow-hidden [perspective:700px] [mask-image:linear-gradient(to_top,black_10%,transparent)]">
        <div className="absolute -inset-x-1/2 bottom-[-30%] h-[160%] origin-bottom [transform:rotateX(62deg)] overflow-hidden">
          <div className="grid-floor absolute inset-x-0 -top-16 bottom-0" />
        </div>
      </div>
      <div className="pointer-events-none absolute right-[-10%] top-[10%] -z-10 h-[620px] w-[620px] rounded-full bg-primary/20 blur-[150px]" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-16 px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        {/* Copy */}
        <div>
          <motion.p
            {...rise(0)}
            className="inline-flex items-center gap-3 rounded-full border border-primary/25 bg-primary/5 py-1.5 pl-2 pr-4 font-mono text-[11px] uppercase tracking-[0.18em] text-primary"
          >
            <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-primary/15">
              <span className="absolute h-2 w-2 animate-ping rounded-full bg-primary-light/70 motion-reduce:animate-none" />
              <span className="relative h-2 w-2 rounded-full bg-primary-light" />
            </span>
            Systems online · Dar es Salaam → worldwide
          </motion.p>

          <motion.h1
            {...rise(0.08)}
            className="mt-8 text-balance text-[clamp(2.8rem,7vw,5.75rem)] font-semibold leading-[0.98] tracking-[-0.035em]"
          >
            Building the{" "}
            <span className="font-serif text-[1.08em] font-normal italic tracking-normal text-gradient-teal">
              future
            </span>{" "}
            through technology.
          </motion.h1>

          <motion.p
            {...rise(0.16)}
            className="mt-7 max-w-[54ch] text-lg leading-relaxed text-foreground/60 sm:text-xl"
          >
            Rexalab designs, builds and runs mobile, web, cloud and AI
            systems for businesses, organizations and governments, and
            keeps them running after launch.
          </motion.p>

          <motion.div {...rise(0.24)} className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Button href="/contact" size="lg" className="glow">
              Start a project
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button href="/contact" size="lg" variant="secondary">
              <Calendar className="h-4 w-4" />
              Book a consultation
            </Button>
          </motion.div>

          <motion.dl
            {...rise(0.32)}
            className="mt-14 grid max-w-lg grid-cols-3 border-t border-foreground/10"
          >
            {readouts.map((s) => (
              <div key={s.label} className="border-r border-foreground/10 pr-4 pt-5 last:border-r-0 [&:not(:first-child)]:pl-5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/45">
                  {s.label}
                </dt>
                <dd className="mt-2 font-mono text-2xl font-medium tabular-nums">
                  {s.value}
                  <span className="text-primary">{s.suffix}</span>
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Visual */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...spring, delay: 0.2 }}
          className="relative"
        >
          <OrbitalCore />

          <div className="absolute -bottom-16 -left-2 z-10 hidden sm:block lg:-left-10">
            <DeployTerminal />
          </div>

          <div className="glass absolute -right-2 -top-8 z-10 hidden w-40 rounded-2xl p-4 sm:block lg:-right-8">
            <HudCorners className="-inset-px" />
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/45">
              p95 latency
            </p>
            <p className="mt-1 font-mono text-2xl tabular-nums">
              182<span className="text-sm text-foreground/50">ms</span>
            </p>
            <div className="mt-3 flex h-8 items-end gap-1">
              {[38, 52, 44, 61, 47, 35, 58, 42, 49, 33, 40, 28].map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-sm bg-primary/70"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
