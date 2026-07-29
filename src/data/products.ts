import type { LucideIcon } from "lucide-react";
import {
  Bot,
  Wifi,
  Ship,
  CloudCog,
  Sparkles,
  BarChart3,
} from "lucide-react";

export interface Product {
  name: string;
  category: string;
  description: string;
  icon: LucideIcon;
  bg: string;
  status?: "Live" | "Beta" | "Coming Soon";
  featured?: boolean;
}

export const products: Product[] = [
  {
    name: "AgentHub",
    category: "AI Automation",
    description:
      "A unified workspace for deploying and managing AI agents that automate business workflows.",
    icon: Bot,
    bg: "bg-primary/80",
    status: "Live",
    featured: true,
  },
  {
    name: "HotspotX",
    category: "Connectivity",
    description:
      "Managed hotspot & network billing platform for ISPs and venues — provisioning at scale.",
    icon: Wifi,
    bg: "bg-primary/70",
    status: "Live",
  },
  {
    name: "SafiriCargo",
    category: "Logistics",
    description:
      "End-to-end cargo and fleet management platform with live tracking and route intelligence.",
    icon: Ship,
    bg: "bg-primary/60",
    status: "Beta",
  },
  {
    name: "Rexalab Cloud",
    category: "Infrastructure",
    description:
      "Managed cloud hosting and DevOps platform purpose-built for fast-scaling products.",
    icon: CloudCog,
    bg: "bg-primary/80",
    status: "Live",
  },
  {
    name: "Rexalab AI",
    category: "Artificial Intelligence",
    description:
      "An AI toolkit for building intelligent, LLM-powered features into any product.",
    icon: Sparkles,
    bg: "bg-primary/50",
    status: "Coming Soon",
  },
  {
    name: "Rexalab Analytics",
    category: "Business Intelligence",
    description:
      "Real-time dashboards and analytics that turn raw data into decisions.",
    icon: BarChart3,
    bg: "bg-primary/70",
    status: "Beta",
  },
];
