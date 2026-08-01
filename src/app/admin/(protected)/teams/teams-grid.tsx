"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Pencil, Plus, Send, Trash2, X, UserPlus } from "lucide-react";
import { Card } from "@/components/bos/card";
import { Badge } from "@/components/bos/badge";
import { Input, Select, Label } from "@/components/bos/input";
import { Button } from "@/components/bos/button";
import {
  ROLE_LABEL,
  AVAILABILITY_LABEL,
  ROLES,
  AVAILABILITIES,
  type TeamMember,
} from "./constants";
import {
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  sendMemberContract,
} from "./actions";
import {
  inviteDeveloper,
  setDeveloperStatus,
} from "../developers/actions";

type DeveloperInfo = { id: number; status: string };

const DEVELOPER_STATUS_VARIANT: Record<
  string,
  "success" | "warning" | "danger" | "neutral"
> = {
  invited: "warning",
  active: "success",
  disabled: "danger",
};

const AVAILABILITY_VARIANT: Record<string, "success" | "warning" | "danger" | "neutral"> = {
  available: "success",
  busy: "warning",
  on_leave: "neutral",
};

function workloadColor(workload: number) {
  if (workload < 40) return "#22c55e";
  if (workload < 70) return "#f59e0b";
  return "#ef4444";
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

const emptyMember = {
  name: "",
  email: "",
  role: "developer",
  availability: "available",
  workload: 0,
  rate: 0,
};

type FormState = {
  name: string;
  email: string;
  role: string;
  availability: string;
  workload: number;
  rate: number;
};

function MemberForm({
  member,
  onClose,
  onSaved,
}: {
  member: TeamMember | null;
  onClose: () => void;
  onSaved: (member: TeamMember) => void;
}) {
  const [form, setForm] = useState<FormState>(
    member
      ? {
          name: member.name,
          email: member.email,
          role: member.role,
          availability: member.availability,
          workload: member.workload,
          rate: member.rate,
        }
      : emptyMember
  );
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    const fd = new FormData();
    fd.set("name", form.name);
    fd.set("email", form.email);
    fd.set("role", form.role);
    fd.set("availability", form.availability);
    fd.set("workload", String(form.workload));
    fd.set("rate", String(form.rate));

    try {
      if (member) {
        fd.set("id", String(member.id));
        await updateTeamMember(fd);
        onSaved({ ...member, ...form });
      } else {
        const newId = await createTeamMember(fd);
        if (newId !== null) onSaved({ id: newId, ...form });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <Card
        className="w-full max-w-md p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--bos-text)]">
            {member ? "Edit member" : "Add member"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30 hover:text-[var(--bos-text)]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label>Name</Label>
            <Input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. Amina Hassan"
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="e.g. amina@rexalab.com"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Role</Label>
            <Select
              value={form.role}
              onChange={(e) => set("role", e.target.value)}
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Availability</Label>
            <Select
              value={form.availability}
              onChange={(e) => set("availability", e.target.value)}
            >
              {AVAILABILITIES.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Workload (%)</Label>
            <Input
              type="number"
              min={0}
              max={100}
              value={String(form.workload)}
              onChange={(e) => set("workload", Number(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Rate ($/month)</Label>
            <Input
              type="number"
              min={0}
              step="0.01"
              value={String(form.rate)}
              onChange={(e) => set("rate", Number(e.target.value))}
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={submit} disabled={saving}>
            {member ? "Save changes" : "Add member"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function ContractModal({
  member,
  onClose,
}: {
  member: TeamMember;
  onClose: () => void;
}) {
  const [email, setEmail] = useState(member.email);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const send = async () => {
    setSending(true);
    const fd = new FormData();
    fd.set("id", String(member.id));
    fd.set("email", email);
    await sendMemberContract(fd);
    setSending(false);
    setSent(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <Card
        className="w-full max-w-md p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--bos-text)]">
            Send contract link
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md text-[var(--bos-text-2)] hover:bg-[var(--bos-border)]/30 hover:text-[var(--bos-text)]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <div>
            <p className="text-xs text-[var(--bos-text-2)]">Recipient</p>
            <p className="text-sm font-medium text-[var(--bos-text)]">
              {member.name} · {ROLE_LABEL[member.role] ?? member.role}
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {sent && (
            <p className="text-sm font-medium text-[var(--bos-success)]">
              Contract link sent to {email}.
            </p>
          )}
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            onClick={send}
            disabled={sending || sent || !email.trim()}
          >
            <Send className="h-4 w-4" />
            {sent ? "Sent" : sending ? "Sending…" : "Send"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function MemberCard({
  member,
  developer,
  onEdit,
  onDelete,
  onContract,
  onInvite,
  onToggleStatus,
}: {
  member: TeamMember;
  developer?: DeveloperInfo;
  onEdit: () => void;
  onDelete: () => void;
  onContract: () => void;
  onInvite: () => void;
  onToggleStatus: () => void;
}) {
  return (
    <Card className="flex flex-col p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bos-primary)]/10 text-sm font-semibold text-[var(--bos-primary)]">
            {initials(member.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--bos-text)]">
              {member.name}
            </p>
            <p className="truncate text-xs text-[var(--bos-text-2)]">
              {member.email}
            </p>
          </div>
        </div>
        <Badge
          variant={
            AVAILABILITY_VARIANT[member.availability] ?? "neutral"
          }
        >
          {AVAILABILITY_LABEL[member.availability] ?? member.availability}
        </Badge>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge variant="primary">
          {ROLE_LABEL[member.role] ?? member.role}
        </Badge>
        <span className="text-xs text-[var(--bos-text-2)]">
          ${Number(member.rate).toLocaleString()}/mo
        </span>
        {developer && (
          <Badge variant={DEVELOPER_STATUS_VARIANT[developer.status] ?? "neutral"}>
            {developer.status}
          </Badge>
        )}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--bos-text-2)]">Workload</span>
          <span className="font-medium" style={{ color: workloadColor(member.workload) }}>
            {member.workload}%
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--bos-border)]/60">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${Math.min(100, Math.max(0, member.workload))}%`,
              background: workloadColor(member.workload),
            }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {member.role === "developer" && !developer && (
          <Button type="button" size="sm" onClick={onInvite}>
            <UserPlus className="h-3.5 w-3.5" />
            Invite
          </Button>
        )}
        {member.role === "developer" && developer && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={onToggleStatus}
          >
            {developer.status === "disabled" ? "Enable" : "Disable"}
          </Button>
        )}
        <Button type="button" size="sm" variant="secondary" onClick={onEdit}>
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={onContract}>
          <Mail className="h-3.5 w-3.5" />
          Contract
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onDelete}
          className="ml-auto text-[var(--bos-danger)] hover:text-[var(--bos-danger)]"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </Card>
  );
}

export function TeamsGrid({
  initialMembers,
  developerByMember = {},
}: {
  initialMembers: TeamMember[];
  developerByMember?: Record<number, DeveloperInfo>;
}) {
  const router = useRouter();
  const [members, setMembers] = useState(initialMembers);
  const [editing, setEditing] = useState<TeamMember | null | "new">(null);
  const [contractFor, setContractFor] = useState<TeamMember | null>(null);

  const handleDelete = useCallback((member: TeamMember) => {
    const fd = new FormData();
    fd.set("id", String(member.id));
    void deleteTeamMember(fd);
    setMembers((current) => current.filter((m) => m.id !== member.id));
  }, []);

  const handleInvite = useCallback(
    async (member: TeamMember) => {
      const fd = new FormData();
      fd.set("team_member_id", String(member.id));
      await inviteDeveloper(fd);
      router.refresh();
    },
    [router]
  );

  const handleToggleStatus = useCallback(
    async (member: TeamMember, developer: DeveloperInfo) => {
      const fd = new FormData();
      fd.set("id", String(developer.id));
      fd.set("status", developer.status === "disabled" ? "active" : "disabled");
      await setDeveloperStatus(fd);
      router.refresh();
    },
    [router]
  );

  const handleSaved = useCallback((member: TeamMember) => {
    setMembers((current) =>
      current.some((m) => m.id === member.id)
        ? current.map((m) => (m.id === member.id ? member : m))
        : [...current, member]
    );
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--bos-text-2)]">
          {members.length} member{members.length === 1 ? "" : "s"}
        </p>
        <Button type="button" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" />
          Add member
        </Button>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {members.map((member) => (
          <MemberCard
            key={member.id}
            member={member}
            developer={developerByMember[member.id]}
            onEdit={() => setEditing(member)}
            onDelete={() => handleDelete(member)}
            onContract={() => setContractFor(member)}
            onInvite={() => void handleInvite(member)}
            onToggleStatus={() => {
              const dev = developerByMember[member.id];
              if (dev) void handleToggleStatus(member, dev);
            }}
          />
        ))}
      </div>

      {editing !== null && (
        <MemberForm
          member={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
      {contractFor && (
        <ContractModal member={contractFor} onClose={() => setContractFor(null)} />
      )}
    </div>
  );
}
