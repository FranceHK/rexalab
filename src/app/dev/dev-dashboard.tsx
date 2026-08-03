"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  AtSign,
  Calendar,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  Circle,
  CircleUser,
  Flame,
  GitCommit,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { submitCommit, sendDevMessage, devLogout, toggleDevTaskDone } from "./actions";
import type { DevCommit, DevMessage, DevTask } from "./page";
import { cn } from "@/lib/utils";

type Tab = "overview" | "tasks" | "commits" | "messages" | "profile";

const STATUS_META: Record<string, { label: string; chip: string; dot: string }> = {
  pending: {
    label: "Pending",
    chip: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  approved: {
    label: "Approved",
    chip: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  needs_fix: {
    label: "Needs fix",
    chip: "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
    dot: "bg-red-500",
  },
};

const PRIORITY_META: Record<string, { label: string; chip: string }> = {
  high: {
    label: "High",
    chip: "border-red-500/20 bg-red-500/10 text-red-500",
  },
  medium: {
    label: "Medium",
    chip: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  low: {
    label: "Low",
    chip: "border-sky-500/20 bg-sky-500/10 text-sky-500",
  },
};

const NAV_ITEMS: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "tasks", label: "Tasks", icon: ListChecks },
  { id: "commits", label: "Commits", icon: GitCommit },
  { id: "messages", label: "Messages", icon: MessageSquare },
  { id: "profile", label: "Profile", icon: CircleUser },
];

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDay(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-white shadow-sm dark:bg-dark-2/40 dark:shadow-none",
        className
      )}
    >
      {children}
    </div>
  );
}

function CardTitle({
  icon,
  children,
  right,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0F766E] to-[#14a89d] text-white shadow-sm">
          {icon}
        </span>
        <h2 className="text-sm font-semibold tracking-tight text-foreground">{children}</h2>
      </div>
      {right}
    </div>
  );
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct / 100);
  return (
    <div className="relative h-32 w-32">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--foreground)" strokeOpacity={0.1} strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="url(#ring-grad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
        <defs>
          <linearGradient id="ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0F766E" />
            <stop offset="100%" stopColor="#14a89d" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold tabular-nums tracking-tight text-foreground">{pct}%</span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-foreground/50">
          complete
        </span>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
  color,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground/60">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight text-foreground">
            {value}
          </p>
          <p className="mt-1 truncate text-[11px] text-foreground/50">{hint}</p>
        </div>
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
            color
          )}
        >
          {icon}
        </span>
      </div>
    </Card>
  );
}

function OverviewTab({
  name,
  email,
  tasks,
  commits,
  messages,
  onNavigate,
}: {
  name: string;
  email: string;
  tasks: DevTask[];
  commits: DevCommit[];
  messages: DevMessage[];
  onNavigate: (tab: Tab) => void;
}) {
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length;
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  const approvedCount = commits.filter((c) => c.status === "approved").length;
  const needsFixCount = commits.filter((c) => c.status === "needs_fix").length;

  const weekData = useMemo(() => {
    const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const counts = Array(7).fill(0);
    commits.forEach((c) => {
      const day = (new Date(c.created_at).getDay() + 6) % 7;
      counts[day] += 1;
    });
    return labels.map((day, i) => ({ day, commits: counts[i] }));
  }, [commits]);

  const events = useMemo(() => {
    const list: {
      id: string;
      kind: "commit" | "message";
      title: string;
      date: string;
      fromAdmin?: boolean;
      status?: string;
    }[] = [
      ...commits.map((c) => ({
        id: `c${c.id}`,
        kind: "commit" as const,
        title: c.title,
        date: c.created_at,
        status: c.status,
      })),
      ...messages.map((m) => ({
        id: `m${m.id}`,
        kind: "message" as const,
        title: m.body,
        date: m.created_at,
        fromAdmin: m.sender === "admin",
      })),
    ];
    return list
      .sort((a, b) => +new Date(b.date) - +new Date(a.date))
      .slice(0, 6);
  }, [commits, messages]);

  const achievements = [
    { label: "First commit", unlocked: commits.length >= 1, icon: Rocket },
    { label: "Commit machine", unlocked: commits.length >= 5, icon: Flame },
    { label: "All tasks done", unlocked: total > 0 && doneCount === total, icon: Trophy },
    { label: "Fully approved", unlocked: approvedCount > 0 && needsFixCount === 0, icon: CheckCheck },
    { label: "In touch", unlocked: messages.length >= 1, icon: Star },
    { label: "Team player", unlocked: doneCount >= 3, icon: Sparkles },
  ];

  return (
    <div className="flex flex-col gap-5">
      <Card className="relative overflow-hidden p-6">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0F766E]/15 via-transparent to-transparent" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">
            Developer portal
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-foreground/60">{email}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate("commits")}
              className="flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#14a89d] px-4 text-xs font-semibold text-white shadow-lg shadow-[#0F766E]/25 transition-all hover:opacity-90 active:scale-[0.98]"
            >
              <GitCommit className="h-3.5 w-3.5" />
              Submit a commit
            </button>
            <button
              type="button"
              onClick={() => onNavigate("messages")}
              className="flex h-9 items-center gap-2 rounded-xl border border-border bg-background/60 px-4 text-xs font-semibold text-foreground/80 transition-colors hover:border-primary/30 hover:text-primary"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Message admin
            </button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Tasks done"
          value={`${doneCount}/${total}`}
          hint={total === 0 ? "No tasks yet" : `${pct}% complete`}
          icon={<ListChecks className="h-4.5 w-4.5 text-[#0F766E]" />}
          color="bg-[#0F766E]/10"
        />
        <StatCard
          label="Commits"
          value={String(commits.length)}
          hint="Submitted by you"
          icon={<GitCommit className="h-4.5 w-4.5 text-sky-500" />}
          color="bg-sky-500/10"
        />
        <StatCard
          label="Approved"
          value={String(approvedCount)}
          hint={approvedCount > 0 ? "Ready to ship" : "Awaiting review"}
          icon={<CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />}
          color="bg-emerald-500/10"
        />
        <StatCard
          label="Needs fix"
          value={String(needsFixCount)}
          hint={needsFixCount === 0 ? "All clear" : "Check feedback"}
          icon={<AlertTriangle className="h-4.5 w-4.5 text-red-500" />}
          color="bg-red-500/10"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <CardTitle
            icon={<Flame className="h-4 w-4" />}
            right={
              <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-[10px] font-semibold text-foreground/60">
                Last 7 days
              </span>
            }
          >
            Weekly activity
          </CardTitle>
          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData} barSize={22}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--foreground)"
                  strokeOpacity={0.08}
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  stroke="var(--foreground)"
                  strokeOpacity={0.4}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="var(--foreground)"
                  strokeOpacity={0.4}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--foreground)", opacity: 0.05 }}
                  contentStyle={{
                    background: "var(--glass-bg)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: 12,
                    fontSize: 12,
                    color: "var(--foreground)",
                    backdropFilter: "blur(12px)",
                  }}
                />
                <Bar dataKey="commits" fill="#0F766E" radius={6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col items-center justify-center p-5 text-center lg:col-span-2">
          <CardTitle icon={<ListChecks className="h-4 w-4" />}>Task completion</CardTitle>
          <div className="mt-5">
            <ProgressRing pct={pct} />
          </div>
          <p className="mt-4 text-xs text-foreground/60">
            {doneCount} of {total} tasks finished
          </p>
          <button
            type="button"
            onClick={() => onNavigate("tasks")}
            className="mt-4 text-xs font-semibold text-primary transition-colors hover:text-primary-light"
          >
            View all tasks →
          </button>
        </Card>
      </div>

      <Card className="p-5">
        <CardTitle icon={<Trophy className="h-4 w-4" />}>Achievements</CardTitle>
        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {achievements.map((a) => {
            const Icon = a.icon;
            return (
              <div
                key={a.label}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-colors",
                  a.unlocked
                    ? "border-[#0F766E]/25 bg-[#0F766E]/5"
                    : "border-border bg-background/40 opacity-50"
                )}
              >
                {a.unlocked ? (
                  <Icon className="h-4.5 w-4.5 text-[#0F766E]" />
                ) : (
                  <Lock className="h-4 w-4 text-foreground/40" />
                )}
                <span className="text-[10px] font-semibold leading-tight text-foreground/80">
                  {a.label}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-5">
        <CardTitle
          icon={<Sparkles className="h-4 w-4" />}
          right={
            <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-[10px] font-semibold text-foreground/60">
              Latest
            </span>
          }
        >
          Recent activity
        </CardTitle>
        <div className="mt-4 flex flex-col">
          {events.length === 0 && (
            <p className="py-4 text-center text-xs text-foreground/50">
              No activity yet — your commits and messages will show up here.
            </p>
          )}
          {events.map((event, i) => (
            <div key={event.id} className="relative flex gap-3 pb-5 last:pb-0">
              {i < events.length - 1 && (
                <span className="absolute left-[11px] top-7 h-[calc(100%-1.5rem)] w-px bg-foreground/10" />
              )}
              <span
                className={cn(
                  "z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                  event.kind === "commit"
                    ? "border-[#0F766E]/30 bg-[#0F766E]/10 text-[#0F766E]"
                    : "border-sky-500/30 bg-sky-500/10 text-sky-500"
                )}
              >
                {event.kind === "commit" ? (
                  <GitCommit className="h-3 w-3" />
                ) : (
                  <MessageSquare className="h-3 w-3" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-medium text-foreground">{event.title}</p>
                <p className="mt-0.5 text-[11px] text-foreground/50">
                  {event.kind === "commit"
                    ? `Commit · ${STATUS_META[event.status ?? "pending"]?.label ?? "Pending"}`
                    : event.fromAdmin
                      ? "Message from admin"
                      : "Message from you"}
                  {" · "}
                  {formatDay(event.date)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function TasksTab({
  tasks,
  onToggle,
}: {
  tasks: DevTask[];
  onToggle: (taskId: number) => void;
}) {
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length;
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  return (
    <div className="flex flex-col gap-5">
      <Card className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <CardTitle icon={<ListChecks className="h-4 w-4" />}>Your tasks</CardTitle>
          {total > 0 && (
            <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs font-medium text-foreground/60">
              {doneCount}/{total} done
            </span>
          )}
        </div>

        {total > 0 && (
          <div className="mt-4 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-foreground/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#14a89d] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs font-semibold tabular-nums text-primary">{pct}%</span>
          </div>
        )}
      </Card>

      {total === 0 ? (
        <Card className="p-10 text-center">
          <ListChecks className="mx-auto h-9 w-9 text-foreground/30" />
          <p className="mt-3 text-sm font-medium text-foreground">No tasks assigned yet</p>
          <p className="mt-1 text-xs text-foreground/60">
            When your admin assigns work, it will appear here.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {tasks.map((task) => {
            const done = task.status === "done";
            const priority = PRIORITY_META[task.priority] ?? PRIORITY_META.medium;
            return (
              <Card
                key={task.id}
                className={cn(
                  "flex flex-col p-5 transition-all hover:shadow-md dark:hover:bg-dark-2/60",
                  done && "opacity-75"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggle(task.id)}
                    title={done ? "Mark as not done" : "Mark as done"}
                    className="mt-0.5 shrink-0 text-foreground/40 transition-all hover:scale-110 hover:text-primary"
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 fill-primary text-white" />
                    ) : (
                      <Circle className="h-5 w-5" strokeWidth={1.5} />
                    )}
                  </button>
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        priority.chip
                      )}
                    >
                      {priority.label}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        done
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                          : "border-[#0F766E]/20 bg-[#0F766E]/10 text-primary"
                      )}
                    >
                      {done ? "Done" : "Open"}
                    </span>
                  </div>
                </div>

                <p
                  className={cn(
                    "mt-3 flex-1 text-sm leading-snug transition-colors",
                    done ? "text-foreground/60 line-through" : "font-medium text-foreground"
                  )}
                >
                  {task.title}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                  <p className="text-[11px] text-foreground/50">
                    Created {formatDay(task.created_at)}
                  </p>
                  {task.due_date && (
                    <span
                      className={cn(
                        "flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                        done
                          ? "border-border text-foreground/60"
                          : "border-[#0F766E]/20 bg-[#0F766E]/10 text-primary"
                      )}
                    >
                      <CalendarDays className="h-3 w-3" />
                      Due {formatDay(task.due_date)}
                    </span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CommitsTab({ commits }: { commits: DevCommit[] }) {
  return (
    <div className="flex flex-col gap-5">
      <Card className="p-5 sm:p-6">
        <CardTitle icon={<GitCommit className="h-4 w-4" />}>Commit your work</CardTitle>
        <form action={submitCommit} className="mt-4 flex flex-col gap-3">
          <input
            name="title"
            required
            placeholder="What did you do? e.g. Finished the login page"
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition-shadow placeholder:text-foreground/40 focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
          />
          <textarea
            name="message"
            rows={2}
            placeholder="Details (optional)"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-shadow placeholder:text-foreground/40 focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#14a89d] px-5 text-sm font-medium text-white shadow-lg shadow-[#0F766E]/25 transition-all hover:opacity-90 hover:shadow-[#0F766E]/40 active:scale-[0.98]"
            >
              Submit commit
            </button>
          </div>
        </form>
      </Card>

      <Card className="p-5 sm:p-6">
        <CardTitle icon={<GitCommit className="h-4 w-4" />}>
          Your commits ({commits.length})
        </CardTitle>
        <div className="mt-4 flex flex-col gap-2.5">
          {commits.length === 0 && (
            <div className="rounded-xl border border-dashed border-border bg-background/40 px-4 py-10 text-center">
              <GitCommit className="mx-auto h-8 w-8 text-foreground/30" />
              <p className="mt-3 text-sm font-medium text-foreground">No commits yet</p>
              <p className="mt-1 text-xs text-foreground/60">
                Your first submission will show up here.
              </p>
            </div>
          )}
          {commits.map((commit) => {
            const meta = STATUS_META[commit.status] ?? STATUS_META.pending;
            return (
              <div
                key={commit.id}
                className="rounded-xl border border-border bg-background/40 p-4 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{commit.title}</p>
                    {commit.message && (
                      <p className="mt-0.5 text-xs text-foreground/60">{commit.message}</p>
                    )}
                  </div>
                  <span
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      meta.chip
                    )}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
                    {meta.label}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                  <p className="text-[11px] text-foreground/60">{formatDate(commit.created_at)}</p>
                  {commit.status === "approved" && (
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approved
                    </p>
                  )}
                </div>
                {commit.status === "needs_fix" && commit.feedback && (
                  <div className="mt-3 flex gap-2.5 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    <div>
                      <p className="text-xs font-semibold text-red-500">Admin feedback</p>
                      <p className="mt-1 whitespace-pre-line text-xs text-foreground/80">
                        {commit.feedback}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function MessagesTab({ messages }: { messages: DevMessage[] }) {
  return (
    <div className="flex flex-col gap-5">
      <Card className="flex min-h-[420px] flex-col p-5 sm:p-6">
        <CardTitle icon={<MessageSquare className="h-4 w-4" />}>Messages</CardTitle>

        <div className="mt-4 flex flex-1 flex-col gap-2.5 overflow-y-auto pr-1">
          {messages.length === 0 && (
            <div className="m-auto rounded-xl border border-dashed border-border bg-background/40 px-4 py-8 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-foreground/30" />
              <p className="mt-3 text-sm font-medium text-foreground">No messages yet</p>
              <p className="mt-1 text-xs text-foreground/60">Say hello to your admin below.</p>
            </div>
          )}
          {messages.map((message) => {
            const fromAdmin = message.sender === "admin";
            return (
              <div
                key={message.id}
                className={cn("flex flex-col", fromAdmin ? "items-start" : "items-end")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                    fromAdmin
                      ? "rounded-tl-md border border-[#0F766E]/30 bg-gradient-to-br from-[#0F766E] to-[#14a89d] text-white shadow-lg shadow-[#0F766E]/20"
                      : "rounded-tr-md border border-border bg-foreground/[0.05] text-foreground"
                  )}
                >
                  <p className="whitespace-pre-line">{message.body}</p>
                  <p
                    className={cn(
                      "mt-1.5 text-[10px] font-medium",
                      fromAdmin ? "text-white/70" : "text-foreground/60"
                    )}
                  >
                    {formatDate(message.created_at)}
                    {fromAdmin ? " · Admin" : " · You"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <form action={sendDevMessage} className="mt-5 flex items-end gap-2 border-t border-border/60 pt-4">
          <textarea
            name="body"
            required
            rows={2}
            placeholder="Message the admin…"
            className="flex-1 rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-shadow placeholder:text-foreground/40 focus:border-primary/40 focus:ring-2 focus:ring-primary/20"
          />
          <button
            type="submit"
            title="Send"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#0F766E] to-[#14a89d] text-white shadow-lg shadow-[#0F766E]/25 transition-all hover:opacity-90 active:scale-95"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </Card>
    </div>
  );
}

function ProfileTab({
  name,
  email,
  username,
  joinedAt,
  tasks,
  commits,
}: {
  name: string;
  email: string;
  username: string | null;
  joinedAt: string;
  tasks: DevTask[];
  commits: DevCommit[];
}) {
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length;
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  const approvedCount = commits.filter((c) => c.status === "approved").length;

  return (
    <div className="flex flex-col gap-5">
      <Card className="relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0F766E]/15 via-transparent to-transparent" />
        <div className="relative flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left">
          <div className="rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#14a89d] p-[3px] shadow-xl shadow-[#0F766E]/25">
            <div className="flex h-20 w-20 items-center justify-center rounded-[14px] bg-background text-3xl font-bold text-primary">
              {name.charAt(0).toUpperCase()}
            </div>
          </div>
          <div className="mt-4 sm:ml-5 sm:mt-0">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">{name}</h1>
              <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Active
              </span>
              <span className="flex items-center gap-1 rounded-full border border-border bg-background/60 px-2 py-0.5 text-[10px] font-semibold text-foreground/60">
                <ShieldCheck className="h-3 w-3 text-primary" />
                View only
              </span>
            </div>
            {username && (
              <p className="mt-1 flex items-center justify-center gap-1 text-sm font-medium text-primary sm:justify-start">
                <AtSign className="h-3.5 w-3.5" />
                {username}
              </p>
            )}
            <p className="mt-0.5 text-xs text-foreground/60">{email}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Tasks done"
          value={`${doneCount}/${total}`}
          hint={total === 0 ? "No tasks yet" : `${pct}% complete`}
          icon={<ListChecks className="h-4.5 w-4.5 text-[#0F766E]" />}
          color="bg-[#0F766E]/10"
        />
        <StatCard
          label="Commits"
          value={String(commits.length)}
          hint="Submitted"
          icon={<GitCommit className="h-4.5 w-4.5 text-sky-500" />}
          color="bg-sky-500/10"
        />
        <StatCard
          label="Approved"
          value={String(approvedCount)}
          hint="Ready to ship"
          icon={<CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />}
          color="bg-emerald-500/10"
        />
        <StatCard
          label="Member since"
          value={formatDay(joinedAt)}
          hint="Rexalab developer"
          icon={<Calendar className="h-4.5 w-4.5 text-primary" />}
          color="bg-[#0F766E]/10"
        />
      </div>

      <Card className="p-5 sm:p-6">
        <CardTitle icon={<CircleUser className="h-4 w-4" />}>Profile details</CardTitle>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-background/40 p-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F766E]/10 text-primary">
              <Mail className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-foreground/50">Email</p>
              <p className="truncate text-sm font-medium text-foreground">{email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-background/40 p-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F766E]/10 text-primary">
              <AtSign className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-foreground/50">Username</p>
              <p className="truncate text-sm font-medium text-foreground">
                {username ?? "—"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-background/40 p-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F766E]/10 text-primary">
              <Calendar className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-foreground/50">Joined</p>
              <p className="truncate text-sm font-medium text-foreground">
                {new Date(joinedAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-background/40 p-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-foreground/50">Account status</p>
              <p className="truncate text-sm font-medium capitalize text-foreground">Active</p>
            </div>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-foreground/50">
          <Lock className="h-3 w-3" />
          Profile is read-only — contact your admin to update your details.
        </p>
      </Card>
    </div>
  );
}

export function DevDashboard({
  name,
  email,
  username,
  joinedAt,
  commits,
  messages,
  tasks,
}: {
  name: string;
  email: string;
  username: string | null;
  joinedAt: string;
  commits: DevCommit[];
  messages: DevMessage[];
  tasks: DevTask[];
}) {
  const [tab, setTab] = useState<Tab>("overview");
  const [tasksState, setTasksState] = useState<DevTask[]>(tasks);

  const handleToggle = (taskId: number) => {
    const fd = new FormData();
    fd.set("id", String(taskId));
    void toggleDevTaskDone(fd);
    setTasksState((current) =>
      current.map((t) =>
        t.id === taskId
          ? { ...t, status: t.status === "done" ? "not_started" : "done" }
          : t
      )
    );
  };

  const counts: Record<Tab, number> = {
    overview: 0,
    tasks: tasks.length,
    commits: commits.length,
    messages: messages.length,
    profile: 0,
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-background">
      <div className="pointer-events-none fixed inset-0 grid-pattern opacity-50 [mask-image:radial-gradient(ellipse_70%_50%_at_50%_0%,black,transparent)]" />

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-background/80 backdrop-blur-xl lg:flex">
        <div className="flex items-center gap-2.5 px-5 pb-4 pt-6">
          <div className="rounded-xl bg-gradient-to-br from-[#0F766E] to-[#14a89d] p-[2px]">
            <Image
              src="/brand/logo.png"
              alt="Rexalab"
              width={32}
              height={32}
              className="h-8 w-8 rounded-[9px] bg-white object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-foreground">Rexalab</p>
            <p className="text-[10px] font-medium uppercase tracking-widest text-primary">
              Developer
            </p>
          </div>
        </div>

        <nav className="mt-2 flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#0F766E]/10 text-[#0F766E]"
                    : "text-foreground/60 hover:bg-foreground/5 hover:text-foreground"
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                {item.label}
                {counts[item.id] > 0 && (
                  <span
                    className={cn(
                      "ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums",
                      active ? "bg-[#0F766E]/15 text-[#0F766E]" : "bg-foreground/10 text-foreground/60"
                    )}
                  >
                    {counts[item.id]}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-border p-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-foreground/60 transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            rexalab.com
          </Link>
          <button
            type="button"
            onClick={() => void devLogout()}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-foreground/60 transition-colors hover:bg-red-500/10 hover:text-red-500"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2.5 lg:hidden">
              <div className="rounded-lg bg-gradient-to-br from-[#0F766E] to-[#14a89d] p-[1.5px]">
                <Image
                  src="/brand/logo.png"
                  alt="Rexalab"
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded-[7px] bg-white object-contain"
                />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight tracking-tight text-foreground">
                  Rexalab
                </p>
                <p className="text-[10px] leading-tight text-foreground/50">{name.split(" ")[0]}</p>
              </div>
            </div>
            <p className="hidden text-sm text-foreground/60 lg:block">
              <span className="font-semibold text-foreground">{name}</span>
              <span className="mx-2">·</span>
              {email}
            </p>
            <button
              type="button"
              onClick={() => void devLogout()}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-background/60 px-3 py-1.5 text-xs font-medium text-foreground/70 transition-colors hover:border-primary/30 hover:text-primary lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>

          <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? "bg-[#0F766E] text-white shadow-lg shadow-[#0F766E]/30"
                      : "bg-foreground/5 text-foreground/60"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                  {counts[item.id] > 0 && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px] font-bold",
                        active ? "bg-white/20" : "bg-foreground/10"
                      )}
                    >
                      {counts[item.id]}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </header>

        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              {tab === "overview" && (
                <OverviewTab
                  name={name}
                  email={email}
                  tasks={tasksState}
                  commits={commits}
                  messages={messages}
                  onNavigate={setTab}
                />
              )}
              {tab === "tasks" && <TasksTab tasks={tasksState} onToggle={handleToggle} />}
              {tab === "commits" && <CommitsTab commits={commits} />}
              {tab === "messages" && <MessagesTab messages={messages} />}
              {tab === "profile" && (
                <ProfileTab
                  name={name}
                  email={email}
                  username={username}
                  joinedAt={joinedAt}
                  tasks={tasksState}
                  commits={commits}
                />
              )}
            </motion.div>
          </AnimatePresence>

          <p className="mt-10 flex items-center justify-center gap-1.5 text-center text-[11px] text-foreground/50">
            <Sparkles className="h-3 w-3 text-primary" />
            Built by Rexalab Technologies
          </p>
        </div>
      </div>
    </main>
  );
}
