"use client";

import dynamic from "next/dynamic";
import { ArrowRight, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";

const Globe = dynamic(() => import("@/components/three/globe").then((m) => m.Globe), {
  ssr: false,
});

export function Cta() {
  return (
    <Section>
      <div className="mx-auto max-w-7xl px-6">
        <div
          data-reveal="scale"
          className="relative overflow-hidden rounded-3xl bg-gradient-brand px-8 py-20 text-center sm:px-16"
        >
          <Globe className="pointer-events-none absolute -right-24 top-1/2 h-[520px] w-[520px] -translate-y-1/2 opacity-70 sm:-right-10 lg:right-0" />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to left, transparent 0%, var(--color-secondary) 92%)",
              opacity: 0.55,
            }}
          />

          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Ready to Build Your Next Digital Product?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-balance text-white/80">
              Let&apos;s transform your idea into reality — talk to our team
              and get a clear plan for your project.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                href="#contact"
                size="lg"
                className="bg-white text-dark hover:shadow-xl hover:shadow-black/20"
              >
                Start a Project
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                href="#contact"
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:border-white/60 hover:bg-white/10"
              >
                <MessageSquare className="h-4 w-4" />
                Contact Us
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
