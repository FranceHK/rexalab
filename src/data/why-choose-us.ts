import type { LucideIcon } from "lucide-react";
import {
  Zap,
  Layers,
  Sparkles,
  Users,
  ShieldCheck,
  CloudCog,
  Headset,
  TrendingUp,
} from "lucide-react";

export interface WhyItem {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const whyChooseUs: WhyItem[] = [
  {
    title: "Fast Delivery",
    description: "Agile sprints and clear milestones keep every project on schedule.",
    icon: Zap,
  },
  {
    title: "Scalable Architecture",
    description: "Systems built to handle growth from first user to millions.",
    icon: Layers,
  },
  {
    title: "Modern Technologies",
    description: "We build with the tools that will still be relevant in five years.",
    icon: Sparkles,
  },
  {
    title: "Expert Team",
    description: "Senior engineers and designers who've shipped production systems.",
    icon: Users,
  },
  {
    title: "Secure Systems",
    description: "Security is designed in from day one, not bolted on after.",
    icon: ShieldCheck,
  },
  {
    title: "Cloud Ready",
    description: "Every product is built to deploy and scale on modern cloud infra.",
    icon: CloudCog,
  },
  {
    title: "24/7 Support",
    description: "Round-the-clock monitoring and support once you're live.",
    icon: Headset,
  },
  {
    title: "Innovation Driven",
    description: "We bring emerging technology into practical, real-world products.",
    icon: TrendingUp,
  },
];
