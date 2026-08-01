import { requireDev } from "@/lib/dev-dal";
import sql from "@/lib/db";
import { DevDashboard } from "./dev-dashboard";

export type DevCommit = {
  id: number;
  title: string;
  message: string | null;
  status: string;
  feedback: string | null;
  created_at: string;
};

export type DevMessage = {
  id: number;
  sender: string;
  body: string;
  created_at: string;
};

export default async function DevPage() {
  const dev = await requireDev();

  const [commits, messages] = await Promise.all([
    sql<DevCommit[]>`
      SELECT id, title, message, status, feedback, created_at
      FROM developer_commits
      WHERE developer_id = ${dev.id}
      ORDER BY created_at DESC
    `,
    sql<DevMessage[]>`
      SELECT id, sender, body, created_at
      FROM developer_messages
      WHERE developer_id = ${dev.id}
      ORDER BY created_at ASC
    `,
  ]);

  return (
    <DevDashboard
      name={dev.name}
      email={dev.email}
      commits={commits}
      messages={messages}
    />
  );
}
