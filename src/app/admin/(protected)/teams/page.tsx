import { UsersRound, UserCheck, Loader, UserX } from "lucide-react";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { StatCard } from "@/components/bos/stat-card";
import { TeamsGrid } from "./teams-grid";
import type { TeamMember } from "./constants";

export default async function TeamsPage() {
  await verifySession();

  const members = await sql<TeamMember[]>`
    SELECT id, name, email, role, availability, workload, rate
    FROM team_members
    ORDER BY created_at ASC
  `;

  const developers = await sql<
    { id: number; team_member_id: number; status: string }[]
  >`
    SELECT id, team_member_id, status
    FROM developers
    WHERE team_member_id IS NOT NULL
  `;
  const developerByMember: Record<number, { id: number; status: string }> = {};
  for (const dev of developers) {
    developerByMember[dev.team_member_id] = { id: dev.id, status: dev.status };
  }

  const available = members.filter((m) => m.availability === "available").length;
  const busy = members.filter((m) => m.availability === "busy").length;
  const onLeave = members.filter((m) => m.availability === "on_leave").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Teams
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Manage developers, designers, QA and project managers — roles,
          availability and workload.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Members" value={String(members.length)} icon={UsersRound} />
        <StatCard label="Available" value={String(available)} icon={UserCheck} />
        <StatCard label="Busy" value={String(busy)} icon={Loader} />
        <StatCard label="On Leave" value={String(onLeave)} icon={UserX} />
      </div>

      <TeamsGrid initialMembers={members} developerByMember={developerByMember} />
    </div>
  );
}
