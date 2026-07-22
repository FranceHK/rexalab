export interface PortfolioItem {
  title: string;
  category: string;
  description: string;
  device: "desktop" | "phone" | "tablet";
  gradient: string;
}

export const portfolioItems: PortfolioItem[] = [
  {
    title: "Nova Retail Commerce Platform",
    category: "Web Application",
    description: "A headless e-commerce platform handling 10K+ daily transactions.",
    device: "desktop",
    gradient: "from-blue-500 to-cyan-400",
  },
  {
    title: "Horizon Health Patient App",
    category: "Mobile Application",
    description: "Telemedicine app connecting patients with care providers in real time.",
    device: "phone",
    gradient: "from-violet-500 to-fuchsia-400",
  },
  {
    title: "Wayfare Fleet Dashboard",
    category: "Enterprise System",
    description: "Real-time fleet and cargo tracking dashboard for logistics operations.",
    device: "tablet",
    gradient: "from-cyan-500 to-blue-500",
  },
  {
    title: "GovConnect Citizen Portal",
    category: "Government Platform",
    description: "A unified digital services portal serving over 200,000 citizens.",
    device: "desktop",
    gradient: "from-indigo-500 to-purple-500",
  },
  {
    title: "AgriTrack Field App",
    category: "Mobile Application",
    description: "Offline-first field data collection app for agricultural cooperatives.",
    device: "phone",
    gradient: "from-emerald-500 to-cyan-400",
  },
  {
    title: "FinFlow Banking Suite",
    category: "Enterprise System",
    description: "Core banking modules with real-time fraud detection and reporting.",
    device: "tablet",
    gradient: "from-blue-600 to-violet-500",
  },
];
