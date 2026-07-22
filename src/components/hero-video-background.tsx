"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "@/lib/gsap";

const VIDEO_SRC = "/videos/hero-bg.mp4";

export function HeroVideoBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      video.loop = true;
      video.play().catch(() => {});
      return;
    }

    let scrollTrigger: ScrollTrigger | undefined;

    const bindScrub = () => {
      if (!video.duration) return;
      video.pause();

      scrollTrigger = ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom top",
        scrub: 0.5,
        onUpdate: (self) => {
          video.currentTime = self.progress * video.duration;
        },
      });

      ScrollTrigger.refresh();
    };

    if (video.readyState >= 1) {
      bindScrub();
    } else {
      video.addEventListener("loadedmetadata", bindScrub, { once: true });
      video.load();
    }

    return () => {
      video.removeEventListener("loadedmetadata", bindScrub);
      scrollTrigger?.kill();
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 -z-10 overflow-hidden">
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        muted
        playsInline
        preload="auto"
        className="h-full w-full object-cover opacity-80"
      />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-b from-transparent via-background/60 to-background" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
    </div>
  );
}
