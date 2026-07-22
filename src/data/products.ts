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
  gradient: string;
}

export const products: Product[] = [
  {
    name: "AgentHub",
    category: "AI Automation",
    description:
      "A unified workspace for deploying and managing AI agents that automate business workflows.",
    icon: Bot,
    gradient: "from-blue-500 to-violet-500",
  },
  {
    name: "HotspotX",
    category: "Connectivity",
    description:
      "Managed hotspot & network billing platform for ISPs and venues — provisioning at scale.",
    icon: Wifi,
    gradient: "from-cyan-500 to-blue-500",
  },
  {
    name: "SafiriCargo",
    category: "Logistics",
    description:
      "End-to-end cargo and fleet management platform with live tracking and route intelligence.",
    icon: Ship,
    gradient: "from-violet-500 to-fuchsia-500",
  },
  {
    name: "FutureStack Cloud",
    category: "Infrastructure",
    description:
      "Managed cloud hosting and DevOps platform purpose-built for fast-scaling products.",
    icon: CloudCog,
    gradient: "from-sky-500 to-cyan-400",
  },
  {
    name: "FutureStack AI",
    category: "Artificial Intelligence",
    description:
      "An AI toolkit for building intelligent, LLM-powered features into any product.",
    icon: Sparkles,
    gradient: "from-indigo-500 to-purple-500",
  },
  {
    name: "FutureStack Analytics",
    category: "Business Intelligence",
    description:
      "Real-time dashboards and analytics that turn raw data into decisions.",
    icon: BarChart3,
    gradient: "from-blue-600 to-cyan-500",
  },
];
