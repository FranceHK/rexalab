import { faqs } from "@/data/faq";
import { SectionHeading } from "@/components/ui/section-heading";
import { Section } from "@/components/ui/section";
import { Accordion } from "@/components/ui/accordion";

export function Faq() {
  return (
    <Section className="bg-foreground/[0.015]">
      <div className="mx-auto max-w-3xl px-6">
        <SectionHeading
          eyebrow="Got Questions?"
          title="Frequently Asked Questions"
          description="Everything you need to know before starting a project with us."
        />

        <div className="mt-14">
          <Accordion items={faqs} />
        </div>
      </div>
    </Section>
  );
}
