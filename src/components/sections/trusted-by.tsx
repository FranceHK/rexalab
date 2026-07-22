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

export function TrustedBy() {
  return (
    <section className="border-y border-foreground/10 py-12">
      <div className="mx-auto max-w-7xl px-6">
        <p className="text-center text-sm font-medium uppercase tracking-wider text-foreground/40">
          Trusted by startups, businesses, NGOs and organizations
        </p>
        <div className="mt-8">
          <Marquee>
            {partners.map((partner) => (
              <span
                key={partner}
                className="whitespace-nowrap text-2xl font-semibold text-foreground/25 transition-colors hover:text-foreground/50"
              >
                {partner}
              </span>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}
