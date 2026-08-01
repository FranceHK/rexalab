"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, RefreshCw, X, AlertTriangle, Send } from "lucide-react";
import { Card } from "@/components/bos/card";
import { Badge } from "@/components/bos/badge";
import { Button } from "@/components/bos/button";
import { inviteDeveloper, setDeveloperStatus, approveCommit, requestFix, adminReply, sendLoginLink } from "./actions";
import type { DeveloperRow, CommitRow, MessageRow } from "./page";
import { ROLE_LABEL } from "@/app/admin/(protected)/teams/constants";

const STATUS_VARIANT: Record<string, "success" | "warning" | "danger" | "neutral"> = {
  invited: "warning",
  active: "success",
  disabled: "danger",
};

const ROLE_GROUPS = [
  { key: "developer", label: "Developers" },
  { key: "designer", label: "Designers" },
  { key: "qa", label: "QA" },
  { key: "project_manager", label: "Project Managers" },
];

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

const COMMIT_VARIANT: Record<string, "success" | "warning" | "danger" | "neutral"> = {
  pending: "warning",
  approved: "success",
  needs_fix: "danger",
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

function DeveloperCard({
  dev,
  onToggle,
  onResend,
  onSendLink,
  linkState,
}: {
  dev: DeveloperRow;
  onToggle: () => void;
  onResend: () => void;
  onSendLink: () => void;
  linkState: "idle" | "sending" | "sent";
}) {
  return (
    <Card className="flex flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          {dev.photo_data ? (
            <img
              src={dev.photo_data}
              alt={dev.name}
              className="h-10 w-10 shrink-0 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bos-primary)]/10 text-sm font-semibold text-[var(--bos-primary)]">
              {initials(dev.name)}
            </div>
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--bos-text)]">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  dev.status === "active" ? "bg-green-500" : "bg-gray-300"
                }`}
                title={dev.status === "active" ? "Active" : "Not active"}
              />
              <span className="truncate">{dev.name}</span>
            </p>
            <p className="truncate text-xs text-[var(--bos-text-2)]">
              {dev.email}
            </p>
            {dev.username && (
              <p className="truncate text-[11px] text-[var(--bos-text-2)]">
                @{dev.username}
              </p>
            )}
          </div>
        </div>
        <Badge variant={STATUS_VARIANT[dev.status] ?? "neutral"}>
          {dev.status}
        </Badge>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {dev.role && (
          <Badge variant="primary">
            {ROLE_LABEL[dev.role] ?? dev.role}
          </Badge>
        )}
        <p className="text-[11px] text-[var(--bos-text-2)]">
          Registered {formatDate(dev.created_at)}
        </p>
      </div>
      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={onToggle}
        >
          {dev.status === "disabled" ? "Enable" : "Disable"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={onSendLink}
          disabled={linkState !== "idle"}
        >
          {linkState === "sent" ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Sent
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              {linkState === "sending" ? "Sending…" : "Send login link"}
            </>
          )}
        </Button>
        {dev.team_member_id && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={onResend}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Resend invite
          </Button>
        )}
      </div>
    </Card>
  );
}

type Tab = "developers" | "commits" | "messages";

export function DevelopersManager({
  developers,
  commits,
  messages,
}: {
  developers: DeveloperRow[];
  commits: CommitRow[];
  messages: MessageRow[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("commits");
  const [fixFor, setFixFor] = useState<CommitRow | null>(null);
  const [feedback, setFeedback] = useState("");
  const [sendingFix, setSendingFix] = useState(false);
  const [linkStates, setLinkStates] = useState<Record<number, "idle" | "sending" | "sent">>({});

  const refresh = () => router.refresh();

  const run = async (action: (fd: FormData) => Promise<void>, fd: FormData) => {
    await action(fd);
    refresh();
  };

  const handleSendLoginLink = async (developer: DeveloperRow) => {
    setLinkStates((s) => ({ ...s, [developer.id]: "sending" }));
    const fd = new FormData();
    fd.set("id", String(developer.id));
    await sendLoginLink(fd);
    setLinkStates((s) => ({ ...s, [developer.id]: "sent" }));
    setTimeout(() => {
      setLinkStates((s) => ({ ...s, [developer.id]: "idle" }));
    }, 3000);
  };

  const handleResendInvite = async (developer: DeveloperRow) => {
    if (!developer.team_member_id) return;
    const fd = new FormData();
    fd.set("team_member_id", String(developer.team_member_id));
    await inviteDeveloper(fd);
    refresh();
  };

  const handleToggleStatus = async (developer: DeveloperRow) => {
    const fd = new FormData();
    fd.set("id", String(developer.id));
    fd.set("status", developer.status === "disabled" ? "active" : "disabled");
    await setDeveloperStatus(fd);
    refresh();
  };

  const handleFixSubmit = async () => {
    if (!fixFor || !feedback.trim()) return;
    setSendingFix(true);
    const fd = new FormData();
    fd.set("id", String(fixFor.id));
    fd.set("feedback", feedback.trim());
    await requestFix(fd);
    setSendingFix(false);
    setFixFor(null);
    setFeedback("");
    refresh();
  };

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "developers", label: "Developers", count: developers.length },
    { key: "commits", label: "Commits", count: commits.length },
    { key: "messages", label: "Messages", count: messages.length },
  ];

  return (
    <>
      <div className="flex gap-1 rounded-xl border border-[var(--bos-border)] bg-white p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? "bg-[var(--bos-primary)] text-white"
                : "text-[var(--bos-text-2)] hover:text-[var(--bos-text)]"
            }`}
          >
            {t.label}
            <span
              className={`rounded-full px-1.5 text-xs ${
                tab === t.key
                  ? "bg-white/20 text-white"
                  : "bg-[var(--bos-border)]/50 text-[var(--bos-text-2)]"
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {tab === "developers" && (
        <div className="flex flex-col gap-8">
          {ROLE_GROUPS.map((group) => {
            const members = developers.filter((d) => d.role === group.key);
            if (members.length === 0) return null;
            return (
              <section key={group.key}>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--bos-text)]">
                    {group.label}
                  </h3>
                  <span className="rounded-full bg-[var(--bos-border)]/50 px-2 py-0.5 text-xs text-[var(--bos-text-2)]">
                    {members.length}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {members.map((dev) => (
                    <DeveloperCard
                      key={dev.id}
                      dev={dev}
                      onToggle={() => void handleToggleStatus(dev)}
                      onResend={() => void handleResendInvite(dev)}
                      onSendLink={() => void handleSendLoginLink(dev)}
                      linkState={linkStates[dev.id] ?? "idle"}
                    />
                  ))}
                </div>
              </section>
            );
          })}

          {(() => {
            const unassigned = developers.filter((d) => !d.role);
            if (unassigned.length === 0) return null;
            return (
              <section>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--bos-text)]">
                    No team role
                  </h3>
                  <span className="rounded-full bg-[var(--bos-border)]/50 px-2 py-0.5 text-xs text-[var(--bos-text-2)]">
                    {unassigned.length}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {unassigned.map((dev) => (
                    <DeveloperCard
                      key={dev.id}
                      dev={dev}
                      onToggle={() => void handleToggleStatus(dev)}
                      onResend={() => void handleResendInvite(dev)}
                      onSendLink={() => void handleSendLoginLink(dev)}
                      linkState={linkStates[dev.id] ?? "idle"}
                    />
                  ))}
                </div>
              </section>
            );
          })()}
        </div>
      )}

      {tab === "commits" && (
        <div className="flex flex-col gap-2">
          {commits.length === 0 && (
            <Card className="p-6 text-center text-sm text-[var(--bos-text-2)]">
              No commits submitted yet.
            </Card>
          )}
          {commits.map((commit) => (
            <Card key={commit.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[var(--bos-text)]">
                      {commit.title}
                    </p>
                    <Badge variant={COMMIT_VARIANT[commit.status] ?? "neutral"}>
                      {commit.status}
                    </Badge>
                  </div>
                  {commit.message && (
                    <p className="mt-1 text-xs text-[var(--bos-text-2)]">
                      {commit.message}
                    </p>
                  )}
                  <p className="mt-2 text-[11px] text-[var(--bos-text-2)]">
                    {commit.developer_name} · {formatDate(commit.created_at)}
                  </p>
                </div>
                {commit.status === "pending" && (
                  <div className="flex shrink-0 gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        const fd = new FormData();
                        fd.set("id", String(commit.id));
                        void run(approveCommit, fd);
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setFixFor(commit)}
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Request fix
                    </Button>
                  </div>
                )}
              </div>
              {commit.status === "needs_fix" && commit.feedback && (
                <div className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                  {commit.feedback}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === "messages" && (
        <div className="flex flex-col gap-4">
          {messages.length === 0 && (
            <Card className="p-6 text-center text-sm text-[var(--bos-text-2)]">
              No messages yet.
            </Card>
          )}
          {Object.entries(
            messages.reduce<Record<number, MessageRow[]>>((acc, m) => {
              (acc[m.developer_id] ??= []).push(m);
              return acc;
            }, {})
          ).map(([developerId, devMessages]) => {
            const dev = developers.find((d) => d.id === Number(developerId));
            return (
              <Card key={developerId} className="p-4">
                <p className="text-sm font-semibold text-[var(--bos-text)]">
                  {dev?.name ?? `Developer #${developerId}`}
                </p>
                <p className="text-xs text-[var(--bos-text-2)]">{dev?.email}</p>
                <div className="mt-3 flex flex-col gap-2">
                  {devMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                        m.sender === "admin"
                          ? "bg-[var(--bos-primary)]/10 text-[var(--bos-text)]"
                          : "ml-auto bg-gray-100 text-[var(--bos-text)]"
                      }`}
                    >
                      <p className="whitespace-pre-line">{m.body}</p>
                      <p className="mt-1 text-[11px] text-[var(--bos-text-2)]">
                        {m.sender === "admin" ? "Admin" : "Developer"} ·{" "}
                        {formatDate(m.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
                <form
                  className="mt-3 flex gap-2"
                  action={async (fd: FormData) => {
                    fd.set("developer_id", developerId);
                    await adminReply(fd);
                    refresh();
                  }}
                >
                  <textarea
                    name="body"
                    required
                    rows={1}
                    placeholder="Reply to this developer…"
                    className="flex-1 resize-none rounded-xl border border-[var(--bos-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bos-primary)]"
                  />
                  <Button type="submit" size="sm">
                    Reply
                  </Button>
                </form>
              </Card>
            );
          })}
        </div>
      )}

      {fixFor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setFixFor(null)}
        >
          <Card
            className="w-full max-w-md p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--bos-text)]">
                Request a fix
              </h3>
              <button
                type="button"
                onClick={() => setFixFor(null)}
                className="rounded-md text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30 hover:text-[var(--bos-text)]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[var(--bos-text)]">
              <strong>{fixFor.title}</strong>
            </p>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
              placeholder="Explain what needs to be fixed…"
              className="mt-3 w-full rounded-xl border border-[var(--bos-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bos-primary)]"
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setFixFor(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => void handleFixSubmit()}
                disabled={sendingFix || !feedback.trim()}
              >
                {sendingFix ? "Sending…" : "Send feedback"}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
