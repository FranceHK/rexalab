import type { LucideIcon } from "lucide-react";
import {
  Lightbulb,
  Search,
  PenTool,
  Code2,
  FlaskConical,
  Rocket,
  LifeBuoy,
} from "lucide-react";

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const processSteps: ProcessStep[] = [
  {
    step: "01",
    title: "Idea",
    description: "We start by understanding your vision, goals and constraints.",
    icon: Lightbulb,
  },
  {
    step: "02",
    title: "Research",
    description: "Market, user and technical research to validate the right approach.",
    icon: Search,
  },
  {
    step: "03",
    title: "UI/UX Design",
    description: "Wireframes and prototypes crafted into a polished design system.",
    icon: PenTool,
  },
  {
    step: "04",
    title: "Development",
    description: "Clean, scalable code built in focused, transparent sprints.",
    icon: Code2,
  },
  {
    step: "05",
    title: "Testing",
    description: "Rigorous QA across devices, performance and security.",
    icon: FlaskConical,
  },
  {
    step: "06",
    title: "Deployment",
    description: "Smooth, zero-downtime launch into production environments.",
    icon: Rocket,
  },
  {
    step: "07",
    title: "Maintenance",
    description: "Ongoing support, monitoring and scaling after you launch.",
    icon: LifeBuoy,
  },
];
