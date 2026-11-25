"use client";

import { Component, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { ArrowRight, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HudCorners } from "./primitives";

const Globe = dynamic(() => import("@/components/three/globe").then((m) => m.Globe), {
  ssr: false,
});

/** WebGL can be unavailable (old GPUs, locked-down browsers); never let the globe take the page down. */
class GlobeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function LaunchCta() {
  const { resolvedTheme } = useTheme();
  const tone = resolvedTheme === "dark" ? "dark" : "light";

  return (
    <section className="relative pb-20 pt-6 sm:pb-28">
      <div className="mx-auto max-w-7xl px-6">
        <div
          data-reveal="scale"
          className="relative isolate overflow-hidden rounded-[2.25rem] border border-primary/25 bg-white/70 px-8 py-16 text-foreground backdrop-blur-xl dark:bg-[#060a14] sm:px-14 sm:py-20"
        >
          <HudCorners className="inset-5" />
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_50%,rgba(15,118,110,0.22),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_80%_50%,rgba(15,118,110,0.45),transparent_60%)]" />
          <div className="grid-floor pointer-events-none absolute inset-0 -z-10 opacity-20 [mask-image:linear-gradient(to_left,black,transparent_70%)]" />

          <GlobeBoundary>
            <Globe tone={tone} className="pointer-events-none absolute -right-32 top-1/2 -z-10 h-[560px] w-[560px] -translate-y-1/2 opacity-70 sm:-right-16 lg:right-6" />
          </GlobeBoundary>

          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-primary dark:text-primary-light">
              T-minus your first sprint
            </p>
            <h2 className="mt-5 text-balance text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[1.02] tracking-tight">
              Have something to build?{" "}
              <span className="font-serif font-normal italic text-primary dark:text-primary-light">
                Let&apos;s put it on a roadmap.
              </span>
            </h2>
            <p className="mt-6 max-w-[50ch] text-lg leading-relaxed text-foreground/65">
              Tell us what you&apos;re planning. We&apos;ll come back with a scoped
              plan: milestones, a timeline and a cost estimate.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Button href="/contact" size="lg" className="glow">
                Start a project
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                href="/contact"
                size="lg"
                variant="outline"
                className="hover:bg-primary/5"
              >
                <MessageSquare className="h-4 w-4" />
                Talk to us
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
