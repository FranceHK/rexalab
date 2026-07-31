import {
  Category2,
  Buildings,
  Profile2User,
  UserTag,
  DocumentText,
  MagicStar,
  Kanban,
  TaskSquare,
  People,
  Calendar,
  Receipt,
  DocumentText1,
  PenTool,
  Wallet,
  Box,
  Headphone,
  Chart2,
  TrendUp,
  Setting2,
  type Icon,
} from "iconsax-react";

export type NavItem = {
  label: string;
  href: string;
  icon: Icon;
  status: "live" | "soon";
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: Category2, status: "live" },
  { label: "CRM", href: "/admin/crm", icon: Buildings, status: "live" },
  { label: "Clients", href: "/admin/clients", icon: Profile2User, status: "live" },
  { label: "Leads", href: "/admin/leads", icon: UserTag, status: "soon" },
  {
    label: "Requirements Forms",
    href: "/admin/projects",
    icon: DocumentText,
    status: "live",
  },
  {
    label: "AI Analysis",
    href: "/admin/ai-analysis",
    icon: MagicStar,
    status: "soon",
  },
  {
    label: "Projects",
    href: "/admin/projects",
    icon: Kanban,
    status: "live",
  },
  { label: "Tasks", href: "/admin/tasks", icon: TaskSquare, status: "soon" },
  { label: "Teams", href: "/admin/teams", icon: People, status: "soon" },
  { label: "Calendar", href: "/admin/calendar", icon: Calendar, status: "soon" },
  { label: "Invoices", href: "/admin/invoices", icon: Receipt, status: "live" },
  {
    label: "Quotations",
    href: "/admin/quotations",
    icon: DocumentText1,
    status: "soon",
  },
  {
    label: "Contracts",
    href: "/admin/contracts",
    icon: PenTool,
    status: "soon",
  },
  { label: "Payments", href: "/admin/payments", icon: Wallet, status: "soon" },
  { label: "Products", href: "/admin/products", icon: Box, status: "live" },
  { label: "Support", href: "/admin/support", icon: Headphone, status: "soon" },
  { label: "Reports", href: "/admin/reports", icon: Chart2, status: "soon" },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: TrendUp,
    status: "soon",
  },
  { label: "Settings", href: "/admin/settings", icon: Setting2, status: "soon" },
];
