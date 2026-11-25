import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { AmbientBackground } from "@/components/layout/ambient-background";
import { ScrollRevealProvider } from "@/components/scroll-reveal-provider";
import { SITE_URL, SITE_NAME } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Rexalab Technologies | Software, Mobile, Cloud & AI Development",
  description:
    "Rexalab Technologies designs, develops, deploys and manages digital solutions — mobile, web, desktop, cloud, AI and enterprise systems — for businesses, organizations and governments worldwide.",
  keywords: [
    "Rexalab",
    "software development",
    "mobile app development",
    "web development",
    "cloud solutions",
    "artificial intelligence",
    "enterprise systems",
  ],
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Rexalab Technologies Ltd",
    description: "Building the Future Through Technology.",
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-hidden bg-background text-foreground">
        <noscript>
          <style>{`[data-reveal]{opacity:1 !important}`}</style>
        </noscript>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AmbientBackground />
          {children}
          <ScrollRevealProvider />
        </ThemeProvider>
      </body>
    </html>
  );
}
