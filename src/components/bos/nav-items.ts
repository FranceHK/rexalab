import {
  LayoutDashboard,
  Building2,
  Users,
  Target,
  FileText,
  Sparkles,
  FolderKanban,
  CheckSquare,
  UsersRound,
  Calendar,
  Receipt,
  FileSpreadsheet,
  FileSignature,
  Wallet,
  Package,
  LifeBuoy,
  BarChart3,
  TrendingUp,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  status: "live" | "soon";
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, status: "live" },
  { label: "CRM", href: "/admin/crm", icon: Building2, status: "live" },
  { label: "Clients", href: "/admin/clients", icon: Users, status: "live" },
  { label: "Leads", href: "/admin/leads", icon: Target, status: "soon" },
  {
    label: "Requirements Forms",
    href: "/admin/projects",
    icon: FileText,
    status: "live",
  },
  {
    label: "AI Analysis",
    href: "/admin/ai-analysis",
    icon: Sparkles,
    status: "soon",
  },
  {
    label: "Projects",
    href: "/admin/projects",
    icon: FolderKanban,
    status: "live",
  },
  { label: "Tasks", href: "/admin/tasks", icon: CheckSquare, status: "soon" },
  { label: "Teams", href: "/admin/teams", icon: UsersRound, status: "soon" },
  { label: "Calendar", href: "/admin/calendar", icon: Calendar, status: "soon" },
  { label: "Invoices", href: "/admin/invoices", icon: Receipt, status: "live" },
  {
    label: "Quotations",
    href: "/admin/quotations",
    icon: FileSpreadsheet,
    status: "soon",
  },
  {
    label: "Contracts",
    href: "/admin/contracts",
    icon: FileSignature,
    status: "soon",
  },
  { label: "Payments", href: "/admin/payments", icon: Wallet, status: "soon" },
  { label: "Products", href: "/admin/products", icon: Package, status: "live" },
  { label: "Support", href: "/admin/support", icon: LifeBuoy, status: "soon" },
  { label: "Reports", href: "/admin/reports", icon: BarChart3, status: "soon" },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: TrendingUp,
    status: "soon",
  },
  { label: "Settings", href: "/admin/settings", icon: Settings, status: "soon" },
];
