"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { GitCommit, MessageSquare, LogOut, CheckCircle2, AlertTriangle, Circle, ListChecks } from "lucide-react";
import { Badge } from "@/components/bos/badge";
import { submitCommit, sendDevMessage, devLogout, toggleDevTaskDone } from "./actions";
import type { DevCommit, DevMessage, DevTask } from "./page";

const STATUS_VARIANT: Record<string, "neutral" | "success" | "warning" | "danger"> = {
  pending: "warning",
  approved: "success",
  needs_fix: "danger",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  needs_fix: "Needs fix",
};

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

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
      {children}
    </section>
  );
}

function SectionTitle({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F766E]/10">
        {icon}
      </span>
      <h2 className="text-sm font-semibold text-zinc-900">{children}</h2>
    </div>
  );
}

function TasksSection({ initialTasks }: { initialTasks: DevTask[] }) {
  const [tasks, setTasks] = useState(initialTasks);

  const doneCount = tasks.filter((t) => t.status === "done").length;
  const total = tasks.length;
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  const handleToggle = (taskId: number) => {
    const fd = new FormData();
    fd.set("id", String(taskId));
    void toggleDevTaskDone(fd);
    setTasks((current) =>
      current.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: t.status === "done" ? "not_started" : "done",
            }
          : t
      )
    );
  };

  return (
    <SectionCard>
      <div className="flex items-center justify-between gap-3">
        <SectionTitle icon={<ListChecks className="h-4 w-4 text-[#0F766E]" />}>
          Your tasks
        </SectionTitle>
        {total > 0 && (
          <span className="text-xs font-medium text-zinc-500">
            {doneCount}/{total} done
          </span>
        )}
      </div>

      {total > 0 && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full rounded-full bg-[#0F766E] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      <div className="mt-4 flex flex-col gap-1">
        {total === 0 && (
          <p className="text-sm text-zinc-400">
            You have no tasks assigned yet. Check back soon.
          </p>
        )}
        {tasks.map((task) => {
          const done = task.status === "done";
          return (
            <div
              key={task.id}
              className="flex items-center gap-3 rounded-xl px-1 py-2"
            >
              <button
                type="button"
                onClick={() => handleToggle(task.id)}
                title={done ? "Mark as not done" : "Mark as done"}
                className="shrink-0 transition-opacity hover:opacity-70"
              >
                {done ? (
                  <Circle className="h-5 w-5 text-[#0F766E]" strokeWidth={1.5} fill="#0F766E" />
                ) : (
                  <Circle className="h-5 w-5 text-zinc-300" strokeWidth={1.5} />
                )}
              </button>
              <p
                className={`min-w-0 flex-1 text-sm ${
                  done
                    ? "text-zinc-400 line-through"
                    : "font-medium text-zinc-800"
                }`}
              >
                {task.title}
              </p>
              {task.due_date && (
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${
                    done
                      ? "bg-zinc-100 text-zinc-400"
                      : "bg-[#0F766E]/10 text-[#0F766E]"
                  }`}
                >
                  Due {formatDay(task.due_date)}
                </span>
              )}
              {done && (
                <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#0F766E]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Done
                </span>
              )}
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

export function DevDashboard({
  name,
  email,
  commits,
  messages,
  tasks,
}: {
  name: string;
  email: string;
  commits: DevCommit[];
  messages: DevMessage[];
  tasks: DevTask[];
}) {
  return (
    <main className="min-h-screen bg-zinc-100 pb-16">
      <div className="h-1.5 bg-[#0F766E]" />

      <div className="mx-auto max-w-3xl px-4 pt-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/logo.png"
              alt="Rexalab"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg"
            />
            <div>
              <h1 className="text-lg font-semibold text-zinc-900">{name}</h1>
              <p className="text-xs text-zinc-500">{email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="text-xs text-zinc-400 hover:text-[#0F766E]"
            >
              rexalab.com
            </Link>
            <button
              type="button"
              onClick={() => void devLogout()}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </header>

        <div className="mt-8 flex flex-col gap-5">
          <TasksSection initialTasks={tasks} />

          <SectionCard>
            <SectionTitle icon={<GitCommit className="h-4 w-4 text-[#0F766E]" />}>
              Commit your work
            </SectionTitle>
            <form action={submitCommit} className="mt-4 flex flex-col gap-3">
              <input
                name="title"
                required
                placeholder="What did you do? e.g. Finished the login page"
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none placeholder:text-zinc-400 focus:border-[#0F766E]"
              />
              <textarea
                name="message"
                rows={2}
                placeholder="Details (optional)"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-[#0F766E]"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="h-10 rounded-xl bg-[#0F766E] px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  Submit commit
                </button>
              </div>
            </form>
          </SectionCard>

          <SectionCard>
            <div className="flex items-center justify-between">
              <SectionTitle icon={<GitCommit className="h-4 w-4 text-[#0F766E]" />}>
                Your commits ({commits.length})
              </SectionTitle>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              {commits.length === 0 && (
                <p className="text-sm text-zinc-400">No commits yet.</p>
              )}
              {commits.map((commit) => (
                <div
                  key={commit.id}
                  className="rounded-xl border border-zinc-100 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-800">
                        {commit.title}
                      </p>
                      {commit.message && (
                        <p className="mt-0.5 text-xs text-zinc-500">
                          {commit.message}
                        </p>
                      )}
                    </div>
                    <Badge variant={STATUS_VARIANT[commit.status] ?? "neutral"}>
                      {STATUS_LABEL[commit.status] ?? commit.status}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="text-[11px] text-zinc-400">
                      {formatDate(commit.created_at)}
                    </p>
                    {commit.status === "approved" && (
                      <p className="flex items-center gap-1 text-[11px] font-medium text-green-600">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approved
                      </p>
                    )}
                  </div>
                  {commit.status === "needs_fix" && commit.feedback && (
                    <div className="mt-2 rounded-lg bg-red-50 p-3">
                      <p className="flex items-center gap-1 text-xs font-semibold text-red-700">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Admin feedback
                      </p>
                      <p className="mt-1 whitespace-pre-line text-xs text-red-600">
                        {commit.feedback}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard>
            <SectionTitle icon={<MessageSquare className="h-4 w-4 text-[#0F766E]" />}>
              Messages
            </SectionTitle>

            <div className="mt-4 flex flex-col gap-2">
              {messages.length === 0 && (
                <p className="text-sm text-zinc-400">No messages yet.</p>
              )}
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    message.sender === "admin"
                      ? "bg-[#0F766E] text-white"
                      : "ml-auto bg-zinc-100 text-zinc-700"
                  }`}
                >
                  <p className="whitespace-pre-line">{message.body}</p>
                  <p
                    className={`mt-1 text-[11px] ${
                      message.sender === "admin"
                        ? "text-white/70"
                        : "text-zinc-400"
                    }`}
                  >
                    {formatDate(message.created_at)}
                    {message.sender === "admin" ? " · Admin" : " · You"}
                  </p>
                </div>
              ))}
            </div>

            <form action={sendDevMessage} className="mt-4 flex flex-col gap-3">
              <textarea
                name="body"
                required
                rows={2}
                placeholder="Message the admin…"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-[#0F766E]"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="h-9 rounded-xl border border-zinc-200 px-4 text-sm font-medium text-zinc-700 hover:bg-white"
                >
                  Send
                </button>
              </div>
            </form>
          </SectionCard>
        </div>
      </div>
    </main>
  );
}
