import { UsersRound, GitCommit } from "lucide-react";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { StatCard } from "@/components/bos/stat-card";
import { DevelopersManager } from "./developers-manager";

export type DeveloperRow = {
  id: number;
  team_member_id: number | null;
  name: string;
  username: string | null;
  email: string;
  status: string;
  role: string | null;
  photo_data: string | null;
  created_at: string;
};

export type CommitRow = {
  id: number;
  developer_id: number;
  developer_name: string;
  title: string;
  message: string | null;
  status: string;
  feedback: string | null;
  created_at: string;
};

export type MessageRow = {
  id: number;
  developer_id: number;
  developer_name: string;
  sender: string;
  body: string;
  created_at: string;
};

export default async function DevelopersPage() {
  await verifySession();

  const [developers, commits, messages] = await Promise.all([
    sql<DeveloperRow[]>`
      SELECT d.id, d.team_member_id, d.name, d.username, d.email, d.status,
             t.role AS role, s.photo_data, d.created_at
      FROM developers d
      LEFT JOIN team_members t ON t.id = d.team_member_id
      LEFT JOIN contract_signatures s ON s.team_member_id = d.team_member_id
      ORDER BY d.created_at DESC
    `,
    sql<CommitRow[]>`
      SELECT c.id, c.developer_id, d.name AS developer_name,
             c.title, c.message, c.status, c.feedback, c.created_at
      FROM developer_commits c
      JOIN developers d ON d.id = c.developer_id
      ORDER BY c.created_at DESC
    `,
    sql<MessageRow[]>`
      SELECT m.id, m.developer_id, d.name AS developer_name,
             m.sender, m.body, m.created_at
      FROM developer_messages m
      JOIN developers d ON d.id = m.developer_id
      ORDER BY m.created_at ASC
    `,
  ]);

  const pendingCommits = commits.filter((c) => c.status === "pending").length;
  const activeDevelopers = developers.filter((d) => d.status === "active").length;
  const invitedDevelopers = developers.filter((d) => d.status === "invited").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Developers
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Invite developers, review their work commits and exchange messages.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Developers" value={String(developers.length)} icon={UsersRound} />
        <StatCard label="Active" value={String(activeDevelopers)} icon={UsersRound} />
        <StatCard label="Pending invites" value={String(invitedDevelopers)} icon={UsersRound} />
        <StatCard label="Pending commits" value={String(pendingCommits)} icon={GitCommit} />
      </div>

      <DevelopersManager
        developers={developers}
        commits={commits}
        messages={messages}
      />
    </div>
  );
}
