export type ExtraItem = { name: string; price: number; pay_now: boolean };

export type Project = {
  id: number;
  client_id: number;
  project_code: string | null;
  business_name: string | null;
  position: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  industry: string | null;
  system_types: string[];
  system_types_other: string | null;
  problem_statement: string | null;
  main_objectives: string | null;
  connectivity: string | null;
  needs_sync: boolean | null;
  database_type: string | null;
  record_volume: string | null;
  platforms: string[];
  platforms_other: string | null;
  features: string[];
  features_other: string | null;
  expected_users: string | null;
  admin_count: number | null;
  expected_completion: string | null;
  budget_range: string | null;
  priority: string | null;
  additional_requirements: string | null;
  phase1_price: string | null;
  phase2_price: string | null;
  phase3_price: string | null;
  phase1_title: string | null;
  phase2_title: string | null;
  phase3_title: string | null;
  extra_items: ExtraItem[];
  payment_method: string | null;
  status: string;
  current_step: number;
  created_at: string;
  updated_at: string;
};

export type ClientRef = {
  id: number;
  name: string;
  company: string | null;
};

export const STEP_TITLES = [
  "Client Information",
  "System Type",
  "Purpose",
  "Connectivity",
  "Database",
  "Platforms",
  "Features",
  "Users",
  "Project Details",
  "Additional Requirements",
  "Pricing",
  "Summary & Invoice",
] as const;

export const TOTAL_STEPS = STEP_TITLES.length;

export const SYSTEM_TYPES = [
  { key: "mobile_app", label: "Mobile App" },
  { key: "website", label: "Website" },
  { key: "web_app", label: "Web Application" },
  { key: "desktop", label: "Desktop Software" },
  { key: "pos", label: "POS System" },
  { key: "erp", label: "ERP" },
  { key: "crm", label: "CRM" },
  { key: "inventory", label: "Inventory System" },
  { key: "school", label: "School System" },
  { key: "hospital", label: "Hospital System" },
  { key: "hotel", label: "Hotel System" },
  { key: "hr", label: "HR System" },
  { key: "accounting", label: "Accounting System" },
  { key: "custom", label: "Custom Software" },
] as const;

export const PLATFORMS = [
  { key: "android", label: "Android" },
  { key: "ios", label: "iPhone (iOS)" },
  { key: "windows", label: "Windows" },
  { key: "macos", label: "macOS" },
  { key: "linux", label: "Linux" },
  { key: "website", label: "Website" },
  { key: "tablet", label: "Tablet" },
  { key: "smart_tv", label: "Smart TV" },
  { key: "server", label: "Server" },
] as const;

export const FEATURE_GROUPS: {
  title: string;
  items: { key: string; label: string }[];
}[] = [
  {
    title: "Core & Access",
    items: [
      { key: "login", label: "Login" },
      { key: "user_accounts", label: "User Accounts" },
      { key: "multiple_roles", label: "Multiple Roles" },
      { key: "reports", label: "Reports" },
      { key: "dashboard", label: "Dashboard" },
      { key: "notifications", label: "Notifications" },
    ],
  },
  {
    title: "Communication & Identification",
    items: [
      { key: "sms", label: "SMS" },
      { key: "email", label: "Email" },
      { key: "qr_code", label: "QR Code" },
      { key: "barcode", label: "Barcode" },
      { key: "gps", label: "GPS" },
      { key: "camera", label: "Camera" },
    ],
  },
  {
    title: "Payments",
    items: [
      { key: "payment_integration", label: "Payment Integration" },
      { key: "mpesa", label: "M-Pesa" },
      { key: "airtel_money", label: "Airtel Money" },
      { key: "tigo_pesa", label: "Tigo Pesa" },
      { key: "visa", label: "Visa" },
      { key: "mastercard", label: "MasterCard" },
    ],
  },
  {
    title: "Technical & Other",
    items: [
      { key: "api_integration", label: "API Integration" },
      { key: "offline_mode", label: "Offline Mode" },
      { key: "cloud_backup", label: "Cloud Backup" },
      { key: "ai_features", label: "AI Features" },
      { key: "analytics", label: "Analytics" },
      { key: "multi_language", label: "Multi-language" },
      { key: "dark_mode", label: "Dark Mode" },
      { key: "file_upload", label: "File Upload" },
      { key: "printing", label: "Printing" },
    ],
  },
];

export const ALL_FEATURES = FEATURE_GROUPS.flatMap((g) => g.items);

export const CONNECTIVITY_OPTIONS = [
  { value: "online_only", label: "Online Only" },
  { value: "offline_only", label: "Offline Only" },
  { value: "both", label: "Online & Offline" },
] as const;

export const DATABASE_TYPE_OPTIONS = [
  { value: "cloud", label: "Cloud Database" },
  { value: "local", label: "Local Database" },
  { value: "both", label: "Both" },
  { value: "unsure", label: "Unsure" },
] as const;

export const RECORD_VOLUME_OPTIONS = [
  { value: "small", label: "Small (under 10,000)" },
  { value: "medium", label: "Medium (10,000–100,000)" },
  { value: "large", label: "Large (100,000+)" },
] as const;

export const EXPECTED_USERS_OPTIONS = [
  { value: "1-10", label: "1–10" },
  { value: "10-50", label: "10–50" },
  { value: "50-100", label: "50–100" },
  { value: "100-500", label: "100–500" },
  { value: "500+", label: "500+" },
] as const;

export const BUDGET_RANGE_OPTIONS = [
  { value: "under_1000", label: "Under $1,000" },
  { value: "1000_5000", label: "$1,000 – $5,000" },
  { value: "5000_10000", label: "$5,000 – $10,000" },
  { value: "10000_50000", label: "$10,000 – $50,000" },
  { value: "over_50000", label: "Over $50,000" },
] as const;

export const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
] as const;

export const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  under_review: "Under Review",
  quoted: "Quoted",
  approved: "Approved",
  in_development: "In Development",
  completed: "Completed",
  on_hold: "On Hold",
};

export const DEFAULT_PHASE_TITLES: Record<number, string> = {
  1: "Phase 1 — UI/UX Design",
  2: "Phase 2 — Frontend Development",
  3: "Phase 3 — Backend Development",
};

export function phaseTitle(
  phase: number,
  project: Pick<Project, "phase1_title" | "phase2_title" | "phase3_title">
) {
  const custom =
    phase === 1 ? project.phase1_title
    : phase === 2 ? project.phase2_title
    : phase === 3 ? project.phase3_title
    : null;
  return custom?.trim() || DEFAULT_PHASE_TITLES[phase] || `Phase ${phase}`;
}

export function labelFor(
  options: readonly { value: string; label: string }[],
  value: string | null | undefined
) {
  return options.find((o) => o.value === value)?.label ?? value ?? "—";
}

export function labelsFor(
  items: readonly { key: string; label: string }[],
  keys: string[]
) {
  return keys.map((k) => items.find((i) => i.key === k)?.label ?? k);
}

/** Postgres.js returns jsonb columns as parsed values, but defends against
 * the rare case a column comes back as a raw JSON string. */
export function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}
