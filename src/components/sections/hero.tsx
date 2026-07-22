"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, Sparkles, TrendingUp, Users, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export function Hero({ background }: { background?: ReactNode }) {
  const introRef = useRef<HTMLDivElement>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-badge", { opacity: 0, y: 16, duration: 0.6 })
        .from(".hero-title", { opacity: 0, y: 28, duration: 0.7 }, "-=0.35")
        .from(".hero-sub", { opacity: 0, y: 22, duration: 0.6 }, "-=0.4")
        .from(".hero-cta", { opacity: 0, y: 18, duration: 0.5, stagger: 0.1 }, "-=0.35");

      if (dashboardRef.current) {
        gsap.from(dashboardRef.current, {
          opacity: 0,
          y: 60,
          scale: 0.9,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: dashboardRef.current,
            start: "top 88%",
            once: true,
          },
        });
      }

      ScrollTrigger.refresh();
    }, introRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="home" className="relative overflow-hidden pb-32 pt-40 sm:pt-48">
      {background}

      <motion.div
        aria-hidden
        animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        className="absolute -top-40 left-1/2 -z-10 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-r from-primary via-secondary to-accent opacity-10 blur-[140px]"
        style={{ backgroundSize: "200% 200%" }}
      />

      <div className="mx-auto max-w-7xl px-6">
        <div ref={introRef} className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="hero-badge inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
            <span className="relative flex h-2 w-2">
              <motion.span
                animate={{ scale: [1, 2.2], opacity: [0.7, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                className="absolute inline-flex h-full w-full rounded-full bg-primary"
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            Trusted technology partner since day one
          </div>

          <h1 className="hero-title mt-8 text-balance text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
            Building the{" "}
            <span className="text-gradient bg-[length:200%_auto] animate-gradient">
              Future
            </span>{" "}
            Through Technology
          </h1>

          <p className="hero-sub mt-6 max-w-2xl text-balance text-lg text-foreground/60 sm:text-xl">
            FutureStack designs, develops, deploys and manages digital
            solutions — mobile, web, cloud and AI — that turn ambitious ideas
            into powerful products for businesses and governments worldwide.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
            <span className="hero-cta">
              <Button href="#contact" size="lg">
                Get Started
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </span>
            <span className="hero-cta">
              <Button href="#contact" size="lg" variant="secondary">
                <Calendar className="h-4 w-4" />
                Book Consultation
              </Button>
            </span>
          </div>
        </div>

        {/* Product visual */}
        <div ref={dashboardRef} className="relative mx-auto mt-24 max-w-5xl">
          <div className="glass relative overflow-hidden rounded-3xl shadow-2xl shadow-primary/10">
            <div className="flex items-center gap-2 border-b border-foreground/10 px-5 py-4">
              <span className="h-3 w-3 rounded-full bg-red-400/70" />
              <span className="h-3 w-3 rounded-full bg-yellow-400/70" />
              <span className="h-3 w-3 rounded-full bg-green-400/70" />
              <span className="ml-4 text-xs text-foreground/40">app.futurestack.tech/dashboard</span>
            </div>
            <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">
              {[
                { label: "Active Projects", value: "24", icon: TrendingUp },
                { label: "Uptime", value: "99.98%", icon: Zap },
                { label: "Team Members", value: "68", icon: Users },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-foreground/10 bg-foreground/[0.03] p-5"
                >
                  <stat.icon className="h-5 w-5 text-primary" />
                  <p className="mt-3 text-2xl font-semibold">{stat.value}</p>
                  <p className="text-sm text-foreground/50">{stat.label}</p>
                </div>
              ))}
              <div className="col-span-full rounded-2xl border border-foreground/10 bg-foreground/[0.03] p-5">
                <div className="flex items-end gap-2.5 h-32">
                  {[40, 65, 45, 80, 60, 95, 70, 55, 85, 100, 75, 90].map((h, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      whileInView={{ height: `${h}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: i * 0.04 }}
                      className="flex-1 rounded-t-md bg-gradient-brand opacity-80"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Floating mobile app card */}
          <motion.div
            animate={{ y: [0, -16, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="glass absolute -right-6 -top-10 hidden w-40 rounded-2xl p-3 shadow-xl sm:block lg:-right-16"
          >
            <div className="rounded-lg bg-gradient-brand p-3">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <p className="mt-2 text-xs font-semibold">AI Insights</p>
            <p className="text-[11px] text-foreground/50">Ready in real time</p>
          </motion.div>

          <motion.div
            animate={{ y: [0, 14, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="glass absolute -bottom-8 -left-6 hidden w-44 rounded-2xl p-4 shadow-xl sm:block lg:-left-14"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold">Deployment</p>
              <span className="relative flex h-2 w-2">
                <motion.span
                  animate={{ scale: [1, 2.4], opacity: [0.7, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", delay: 0.3 }}
                  className="absolute inline-flex h-full w-full rounded-full bg-emerald-400"
                />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
            </div>
            <p className="mt-1 text-[11px] text-foreground/50">Shipped to production</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
              <motion.div
                initial={{ width: "0%" }}
                whileInView={{ width: "100%" }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.4 }}
                className="h-full bg-gradient-brand"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
