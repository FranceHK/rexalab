import Script from "next/script";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Contact } from "@/components/sections/contact";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Contact Us | Rexalab Technologies",
  description:
    "Ready to build your next digital product? Contact Rexalab Technologies — email, phone or WhatsApp — and get a response within one business day.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Contact />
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
