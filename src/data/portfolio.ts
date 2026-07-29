export interface PortfolioItem {
  title: string;
  category: string;
  description: string;
  device: "desktop" | "phone" | "tablet";
  bg: string;
}

export const portfolioItems: PortfolioItem[] = [
  {
    title: "Nova Retail Commerce Platform",
    category: "Web Application",
    description: "A headless e-commerce platform handling 10K+ daily transactions.",
    device: "desktop",
    bg: "bg-primary/80",
  },
  {
    title: "Horizon Health Patient App",
    category: "Mobile Application",
    description: "Telemedicine app connecting patients with care providers in real time.",
    device: "phone",
    bg: "bg-primary/70",
  },
  {
    title: "Wayfare Fleet Dashboard",
    category: "Enterprise System",
    description: "Real-time fleet and cargo tracking dashboard for logistics operations.",
    device: "tablet",
    bg: "bg-primary/60",
  },
  {
    title: "GovConnect Citizen Portal",
    category: "Government Platform",
    description: "A unified digital services portal serving over 200,000 citizens.",
    device: "desktop",
    bg: "bg-primary/80",
  },
  {
    title: "AgriTrack Field App",
    category: "Mobile Application",
    description: "Offline-first field data collection app for agricultural cooperatives.",
    device: "phone",
    bg: "bg-primary/70",
  },
  {
    title: "FinFlow Banking Suite",
    category: "Enterprise System",
    description: "Core banking modules with real-time fraud detection and reporting.",
    device: "tablet",
    bg: "bg-primary/60",
  },
];
