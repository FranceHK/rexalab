"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const STATUS_COLORS: Record<string, string> = {
  draft: "#6B7280",
  under_review: "#3B82F6",
  quoted: "#F59E0B",
  approved: "#2563EB",
  in_development: "#2563EB",
  completed: "#22C55E",
  on_hold: "#EF4444",
};

const tooltipStyle = {
  background: "var(--bos-card)",
  border: "1px solid var(--bos-border)",
  borderRadius: 12,
  fontSize: 12,
  color: "var(--bos-text)",
};

export function RevenueChart({
  data,
}: {
  data: { month: string; total: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="var(--bos-border)"
          vertical={false}
        />
        <XAxis
          dataKey="month"
          stroke="var(--bos-text-2)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="var(--bos-text-2)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="total" fill="#2563EB" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusChart({
  data,
}: {
  data: { status: string; label: string; count: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="label"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={2}
          isAnimationActive={false}
        >
          {data.map((entry) => (
            <Cell
              key={entry.status}
              fill={STATUS_COLORS[entry.status] ?? "#6B7280"}
            />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
      </PieChart>
    </ResponsiveContainer>
  );
}
