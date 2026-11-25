import Link from "next/link";
import { ArrowUpRight, Monitor, Smartphone, Tablet } from "lucide-react";
import { portfolioItems } from "@/data/portfolio";
import { SectionIntro } from "./primitives";

const DEVICE_ICON = { desktop: Monitor, phone: Smartphone, tablet: Tablet };

export function Work() {
  return (
    <section id="portfolio" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionIntro
          index="04"
          label="Selected work"
          title="Systems we've shipped, and still operate."
          aside={
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-foreground/60 transition-colors hover:text-primary"
            >
              Request case studies <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <ul className="mt-16 border-t border-foreground/10">
          {portfolioItems.map((item, i) => {
            const Icon = DEVICE_ICON[item.device];
            return (
              <li key={item.title} data-reveal="up">
                <Link
                  href="/contact"
                  className="group relative grid items-center gap-3 border-b border-foreground/10 px-2 py-7 transition-colors hover:bg-primary/[0.05] md:grid-cols-[4rem_1.3fr_1fr_12rem_2.5rem] md:gap-6 md:px-4"
                >
                  <span className="absolute inset-y-0 left-0 w-px origin-top scale-y-0 bg-primary-light transition-transform duration-300 group-hover:scale-y-100" />
                  <span className="font-mono text-xs text-foreground/35">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-xl font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">
                    {item.title}
                  </span>
                  <span className="text-sm leading-relaxed text-foreground/55">
                    {item.description}
                  </span>
                  <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                    <Icon className="h-3.5 w-3.5" />
                    {item.category}
                  </span>
                  <span className="hidden h-10 w-10 items-center justify-center rounded-full border border-foreground/15 transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white md:flex">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
