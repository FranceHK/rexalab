"use client";

import Image from "next/image";
import Link from "next/link";
import { GitCommit, MessageSquare, LogOut, CheckCircle2, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/bos/badge";
import { submitCommit, sendDevMessage, devLogout } from "./actions";
import type { DevCommit, DevMessage } from "./page";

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

export function DevDashboard({
  name,
  email,
  commits,
  messages,
}: {
  name: string;
  email: string;
  commits: DevCommit[];
  messages: DevMessage[];
}) {
  return (
    <main className="min-h-screen bg-[#f4f4f5] pb-16">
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
              <h1 className="text-lg font-semibold text-gray-900">
                {name}
              </h1>
              <p className="text-xs text-gray-500">{email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="text-xs text-gray-400 hover:text-[#0F766E]"
            >
              rexalab.com
            </Link>
            <button
              type="button"
              onClick={() => void devLogout()}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </header>

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <GitCommit className="h-4 w-4 text-[#0F766E]" />
            <h2 className="text-sm font-semibold text-gray-900">
              Commit your work
            </h2>
          </div>
          <form action={submitCommit} className="mt-4 flex flex-col gap-3">
            <input
              name="title"
              required
              placeholder="What did you do? e.g. Finished the login page"
              className="h-11 w-full rounded-xl border border-[var(--bos-border)] bg-white px-3 text-sm outline-none focus:border-[#0F766E]"
            />
            <textarea
              name="message"
              rows={2}
              placeholder="Details (optional)"
              className="w-full rounded-xl border border-[var(--bos-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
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
        </section>

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900">
            Your commits ({commits.length})
          </h2>
          <div className="mt-3 flex flex-col gap-2">
            {commits.length === 0 && (
              <p className="text-sm text-gray-400">No commits yet.</p>
            )}
            {commits.map((commit) => (
              <div
                key={commit.id}
                className="rounded-xl border border-gray-100 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800">
                      {commit.title}
                    </p>
                    {commit.message && (
                      <p className="mt-0.5 text-xs text-gray-500">
                        {commit.message}
                      </p>
                    )}
                  </div>
                  <Badge variant={STATUS_VARIANT[commit.status] ?? "neutral"}>
                    {STATUS_LABEL[commit.status] ?? commit.status}
                  </Badge>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-[11px] text-gray-400">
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
        </section>

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#0F766E]" />
            <h2 className="text-sm font-semibold text-gray-900">Messages</h2>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {messages.length === 0 && (
              <p className="text-sm text-gray-400">No messages yet.</p>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                  message.sender === "admin"
                    ? "bg-[#0F766E] text-white"
                    : "ml-auto bg-gray-100 text-gray-700"
                }`}
              >
                <p className="whitespace-pre-line">{message.body}</p>
                <p
                  className={`mt-1 text-[11px] ${
                    message.sender === "admin"
                      ? "text-white/70"
                      : "text-gray-400"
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
              className="w-full rounded-xl border border-[var(--bos-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="h-9 rounded-xl border border-[var(--bos-border)] px-4 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Send
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
