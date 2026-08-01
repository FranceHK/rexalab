import Script from "next/script";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { HeroVideoBackground } from "@/components/hero-video-background";
import { TrustedBy } from "@/components/sections/trusted-by";
import { Services } from "@/components/sections/services";
import { Products } from "@/components/sections/products";
import { Portfolio } from "@/components/sections/portfolio";
import { Stats } from "@/components/sections/stats";
import { Testimonials } from "@/components/sections/testimonials";
import { Faq } from "@/components/sections/faq";
import { Cta } from "@/components/sections/cta";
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
        <Hero background={<HeroVideoBackground />} />
        <TrustedBy />
        <Services />
        <Products />
        <Portfolio />
        <Stats />
        <Testimonials />
        <Faq />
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
