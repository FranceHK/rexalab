import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    CREATE TABLE IF NOT EXISTS team_members (
      id serial PRIMARY KEY,
      name text NOT NULL,
      email text UNIQUE NOT NULL,
      role text NOT NULL DEFAULT 'developer',
      availability text NOT NULL DEFAULT 'available',
      workload integer NOT NULL DEFAULT 0,
      rate numeric(12,2) NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 007 completed successfully");
  } catch (error) {
    console.error("Migration 007 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
