import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { faqs } from "@/data/faq";
import { Accordion } from "@/components/ui/accordion";

export function FaqSplit() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p
            data-reveal="up"
            className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-primary"
          >
            <span>06</span>
            <span className="h-px w-8 bg-primary/50" />
            <span>Questions</span>
          </p>
          <h2
            data-reveal="up"
            className="mt-5 text-balance text-[clamp(2.1rem,4.6vw,3.6rem)] font-semibold leading-[1.05] tracking-tight"
          >
            Before you start a project.
          </h2>
          <p data-reveal="up" className="mt-5 max-w-[42ch] text-lg leading-relaxed text-foreground/60">
            The things teams usually ask us in the first call. Have a question
            that isn&apos;t here? Ask us directly.
          </p>
          <Link
            data-reveal="up"
            href="/contact"
            className="mt-8 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-primary hover:underline"
          >
            Talk to an engineer <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div data-reveal="up" className="border-t border-foreground/10">
          <Accordion items={faqs} />
        </div>
      </div>
    </section>
  );
}
