import type { LucideIcon } from "lucide-react";
import {
  Code2,
  Smartphone,
  Globe,
  Monitor,
  Palette,
  Cloud,
  BrainCircuit,
  Workflow,
  Plug,
  Network,
  Wifi,
  ShieldCheck,
  Wrench,
  Lightbulb,
} from "lucide-react";

export interface Service {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const services: Service[] = [
  {
    title: "Software Development",
    description:
      "Custom software engineered end-to-end — from architecture to launch — built to scale with your business.",
    icon: Code2,
  },
  {
    title: "Mobile App Development",
    description:
      "Native and cross-platform Android & iOS apps with fluid UX, built for performance and reach.",
    icon: Smartphone,
  },
  {
    title: "Web Development",
    description:
      "Fast, accessible, SEO-optimized web applications and platforms built on modern frameworks.",
    icon: Globe,
  },
  {
    title: "Desktop Applications",
    description:
      "Robust cross-platform desktop software for Windows, macOS and Linux enterprise environments.",
    icon: Monitor,
  },
  {
    title: "UI/UX Design",
    description:
      "Human-centered interface design — research, prototyping and design systems that feel effortless.",
    icon: Palette,
  },
  {
    title: "Cloud Solutions",
    description:
      "Cloud-native architecture, migration and infrastructure management across AWS, Azure and GCP.",
    icon: Cloud,
  },
  {
    title: "Artificial Intelligence",
    description:
      "AI-powered products — from LLM integrations to predictive models that create real business value.",
    icon: BrainCircuit,
  },
  {
    title: "Business Automation",
    description:
      "Workflow automation that eliminates manual work and connects your tools into one system.",
    icon: Workflow,
  },
  {
    title: "API Development",
    description:
      "Secure, well-documented REST & GraphQL APIs designed for reliability and easy integration.",
    icon: Plug,
  },
  {
    title: "System Integration",
    description:
      "Connecting disparate systems, databases and third-party services into one seamless platform.",
    icon: Network,
  },
  {
    title: "Network Solutions",
    description:
      "Enterprise networking, hotspot and connectivity infrastructure designed for scale and uptime.",
    icon: Wifi,
  },
  {
    title: "Cyber Security",
    description:
      "Security audits, penetration testing and hardened architecture to protect what matters most.",
    icon: ShieldCheck,
  },
  {
    title: "System Maintenance",
    description:
      "Ongoing monitoring, updates and performance tuning that keep your systems healthy after launch.",
    icon: Wrench,
  },
  {
    title: "IT Consultancy",
    description:
      "Strategic technology guidance to help you make the right decisions before writing a single line of code.",
    icon: Lightbulb,
  },
];
