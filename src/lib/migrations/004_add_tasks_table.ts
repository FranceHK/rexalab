import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    CREATE TABLE IF NOT EXISTS tasks (
      id serial PRIMARY KEY,
      project_id integer REFERENCES projects(id) ON DELETE CASCADE,
      title text NOT NULL,
      priority text NOT NULL DEFAULT 'medium',
      status text NOT NULL DEFAULT 'todo',
      assignee text,
      due_date date,
      completed_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS tasks_status_due_date_idx
    ON tasks (status, due_date)
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 004 completed successfully");
  } catch (error) {
    console.error("Migration 004 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
