import { stats } from "@/data/stats";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { HudCorners } from "./primitives";

export function Telemetry() {
  return (
    <section className="relative py-10">
      <div className="mx-auto max-w-7xl px-6">
        <div className="relative overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/15 via-foreground/[0.02] to-transparent">
          <div className="grid-pattern pointer-events-none absolute inset-0 opacity-50" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-primary-light/10 to-transparent animate-scan" />

          <div className="relative grid grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                data-reveal="up"
                className="relative border-foreground/10 p-8 sm:p-10 [&:nth-child(odd)]:border-r lg:border-r lg:last:border-r-0 [&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0"
              >
                <HudCorners className="inset-4 opacity-60" />
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/45">
                  {`0${i + 1}`} · {stat.label}
                </p>
                <p className="mt-4 font-mono text-[clamp(2.4rem,5vw,3.8rem)] font-medium leading-none tabular-nums">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
