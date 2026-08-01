import Script from "next/script";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Services } from "@/components/sections/services";
import { Industries } from "@/components/sections/industries";
import { Process } from "@/components/sections/process";
import { TechStack } from "@/components/sections/tech-stack";
import { WhyChooseUs } from "@/components/sections/why-choose-us";
import { Cta } from "@/components/sections/cta";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Our Services | Rexalab Technologies",
  description:
    "Full-cycle technology services from Rexalab — software development, mobile & web apps, desktop applications, cloud solutions, AI and enterprise systems — from first prototype to long-term operation.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Services />
        <Industries />
        <Process />
        <TechStack />
        <WhyChooseUs />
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
