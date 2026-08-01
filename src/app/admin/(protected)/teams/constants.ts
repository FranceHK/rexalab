export const ROLE_LABEL: Record<string, string> = {
  developer: "Developer",
  designer: "Designer",
  qa: "QA",
  project_manager: "Project Manager",
};

export const AVAILABILITY_LABEL: Record<string, string> = {
  available: "Available",
  busy: "Busy",
  on_leave: "On Leave",
};

export const ROLES = Object.entries(ROLE_LABEL).map(([value, label]) => ({
  value,
  label,
}));

export const AVAILABILITIES = Object.entries(AVAILABILITY_LABEL).map(
  ([value, label]) => ({ value, label })
);

export type TeamMember = {
  id: number;
  name: string;
  email: string;
  role: string;
  availability: string;
  workload: number;
  rate: number;
};
