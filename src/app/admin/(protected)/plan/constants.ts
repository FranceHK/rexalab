// Default line color for a flow that hasn't forked yet.
export const TRUNK_COLOR = "#8b5cf6";

// Colors a fork cycles through, and the swatches offered when recoloring a line.
export const BRANCH_PALETTE = [
  "#f97316",
  "#0ea5e9",
  "#22c55e",
  "#ec4899",
  "#eab308",
  "#14b8a6",
  "#ef4444",
  "#6366f1",
];

export type PlanNodeRow = {
  id: number;
  title: string;
  position_x: number;
  position_y: number;
};

export type PlanEdgeRow = {
  id: number;
  source_id: number;
  target_id: number;
  source_handle: string | null;
  target_handle: string | null;
  color: string;
};
