"use client";

import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type RevealKind = "up" | "left" | "right" | "scale";

const FROM_VARS: Record<RevealKind, gsap.TweenVars> = {
  up: { y: 32 },
  left: { x: -48 },
  right: { x: 48 },
  scale: { scale: 0.92, y: 16 },
};

export function ScrollRevealProvider() {
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      const els = gsap.utils.toArray<HTMLElement>("[data-reveal]");

      if (reduceMotion) {
        gsap.set(els, { opacity: 1, clearProps: "transform" });
        return;
      }

      els.forEach((el, i) => {
        const kind = (el.dataset.reveal as RevealKind) || "up";
        gsap.fromTo(
          el,
          { opacity: 0, ...FROM_VARS[kind] },
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.7,
            delay: (i % 4) * 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          }
        );
      });

      ScrollTrigger.refresh();
    });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("load", onLoad);
      ctx.revert();
    };
  }, []);

  return null;
}
