import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    ALTER TABLE tasks
      ADD COLUMN IF NOT EXISTS developer_id integer REFERENCES developers(id) ON DELETE SET NULL
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS tasks_developer_id_idx
    ON tasks (developer_id)
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 011 completed successfully");
  } catch (error) {
    console.error("Migration 011 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
