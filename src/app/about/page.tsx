import Script from "next/script";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { About } from "@/components/sections/about";
import { WhyChooseUs } from "@/components/sections/why-choose-us";
import { Stats } from "@/components/sections/stats";
import { Cta } from "@/components/sections/cta";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "About Us | Rexalab Technologies",
  description:
    "Meet Rexalab Technologies — an engineering-led, design-obsessed technology company. Learn about our mission, vision and journey from 2019 to a global software partner.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <About />
        <WhyChooseUs />
        <Stats />
        <Cta />
      </main>
      <Footer />
      <Script
        defer
        src="https://app.fastbots.ai/embed.js"
        data-bot-id="cms8p15y20c1op51qa1teszgo"
        strategy="afterInteractive"
      />
    </>
  );
}
