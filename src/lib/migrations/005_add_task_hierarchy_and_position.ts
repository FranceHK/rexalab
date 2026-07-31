import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    ALTER TABLE tasks
      ADD COLUMN IF NOT EXISTS parent_task_id integer REFERENCES tasks(id) ON DELETE CASCADE,
      ADD COLUMN IF NOT EXISTS position_x double precision NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS position_y double precision NOT NULL DEFAULT 0
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS tasks_parent_task_id_idx
    ON tasks (parent_task_id)
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 005 completed successfully");
  } catch (error) {
    console.error("Migration 005 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
