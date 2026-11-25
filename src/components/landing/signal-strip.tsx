import { Marquee } from "@/components/ui/marquee";

const partners = [
  "Nova Retail",
  "Horizon Health",
  "Wayfare Logistics",
  "GovConnect",
  "AgriTrack",
  "FinFlow",
  "Skyline NGO",
  "Metro Transit",
];

export function SignalStrip() {
  return (
    <section className="relative border-y border-foreground/10 bg-foreground/[0.015] py-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 md:flex-row md:items-center">
        <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-foreground/45 md:w-56">
          In production for
          <br className="hidden md:block" /> teams across sectors
        </p>
        <Marquee className="flex-1">
          {partners.map((partner) => (
            <span
              key={partner}
              className="flex items-center gap-12 whitespace-nowrap text-xl font-semibold tracking-tight text-foreground/30 transition-colors hover:text-foreground/70"
            >
              {partner}
              <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-primary/60" />
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
