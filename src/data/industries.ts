import type { LucideIcon } from "lucide-react";
import {
  HeartPulse,
  GraduationCap,
  Landmark,
  Sprout,
  Banknote,
  Hotel,
  ShoppingBag,
  Truck,
  HandHeart,
  HardHat,
} from "lucide-react";

export interface Industry {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const industries: Industry[] = [
  {
    title: "Healthcare",
    description: "Patient management, telemedicine and clinical systems.",
    icon: HeartPulse,
  },
  {
    title: "Education",
    description: "Learning platforms, school management and e-learning.",
    icon: GraduationCap,
  },
  {
    title: "Government",
    description: "Digital public services and secure citizen platforms.",
    icon: Landmark,
  },
  {
    title: "Agriculture",
    description: "Smart farming, supply chain and agri-data platforms.",
    icon: Sprout,
  },
  {
    title: "Finance",
    description: "Fintech, payments infrastructure and secure banking apps.",
    icon: Banknote,
  },
  {
    title: "Hospitality",
    description: "Booking engines, guest experience and property systems.",
    icon: Hotel,
  },
  {
    title: "Retail",
    description: "E-commerce, POS systems and inventory automation.",
    icon: ShoppingBag,
  },
  {
    title: "Transport",
    description: "Fleet tracking, logistics and cargo management platforms.",
    icon: Truck,
  },
  {
    title: "NGOs",
    description: "Program management, donor and impact-reporting tools.",
    icon: HandHeart,
  },
  {
    title: "Construction",
    description: "Project management and resource planning systems.",
    icon: HardHat,
  },
];
