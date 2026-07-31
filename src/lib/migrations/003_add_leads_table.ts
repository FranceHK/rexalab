import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    CREATE TABLE IF NOT EXISTS leads (
      id serial PRIMARY KEY,
      name text NOT NULL,
      email text NOT NULL,
      phone text,
      company text,
      project_type text,
      message text NOT NULL,
      status text NOT NULL DEFAULT 'new',
      source text NOT NULL DEFAULT 'website',
      notified_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS leads_status_created_idx
    ON leads (status, created_at DESC)
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 003 completed successfully");
  } catch (error) {
    console.error("Migration 003 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
