import Script from "next/script";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LandingHero } from "@/components/landing/hero";
import { SignalStrip } from "@/components/landing/signal-strip";
import { Capabilities } from "@/components/landing/capabilities";
import { ProductConsole } from "@/components/landing/product-console";
import { Pipeline } from "@/components/landing/pipeline";
import { Telemetry } from "@/components/landing/telemetry";
import { Work } from "@/components/landing/work";
import { Voices } from "@/components/landing/voices";
import { FaqSplit } from "@/components/landing/faq-split";
import { LaunchCta } from "@/components/landing/launch-cta";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Rexalab Technologies | Software, Mobile, Cloud & AI Development",
  description:
    "Rexalab designs, develops, deploys and manages digital solutions — mobile, web, desktop, cloud and AI — for businesses, organizations and governments worldwide. Start your project today.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <LandingHero />
        <SignalStrip />
        <Capabilities />
        <ProductConsole />
        <Pipeline />
        <Telemetry />
        <Work />
        <Voices />
        <FaqSplit />
        <LaunchCta />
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
