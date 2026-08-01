import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    ALTER TABLE developers ADD COLUMN IF NOT EXISTS username text
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS contract_signatures (
      id serial PRIMARY KEY,
      team_member_id integer NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
      photo_data text,
      fingerprint_data text,
      fingerprint_hash text,
      signed_at timestamptz NOT NULL DEFAULT now(),
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 009 completed successfully");
  } catch (error) {
    console.error("Migration 009 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
