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

export type DevTask = {
  id: number;
  title: string;
  status: string;
  priority: string;
  due_date: string | null;
  created_at: string;
};

export default async function DevPage() {
  const dev = await requireDev();

  const [commits, messages, tasks] = await Promise.all([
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
    sql<DevTask[]>`
      SELECT id, title, status, priority, due_date, created_at
      FROM tasks
      WHERE developer_id = ${dev.id}
      ORDER BY (status = 'done') ASC, due_date ASC NULLS LAST, created_at DESC
    `,
  ]);

  return (
    <DevDashboard
      name={dev.name}
      email={dev.email}
      username={dev.username}
      joinedAt={dev.created_at}
      commits={commits}
      messages={messages}
      tasks={tasks}
    />
  );
}
