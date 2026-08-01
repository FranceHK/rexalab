import Script from "next/script";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Products } from "@/components/sections/products";
import { Portfolio } from "@/components/sections/portfolio";
import { Cta } from "@/components/sections/cta";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Our Products | Rexalab Technologies",
  description:
    "Explore Rexalab's in-house products — AgentHub AI automation, HotspotX managed connectivity, SafiriCargo logistics and more — built on the same platform we build for our clients.",
  path: "/products",
});

export default function ProductsPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Products />
        <Portfolio />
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
