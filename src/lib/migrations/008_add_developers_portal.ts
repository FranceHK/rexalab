import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    CREATE TABLE IF NOT EXISTS developers (
      id serial PRIMARY KEY,
      team_member_id integer REFERENCES team_members(id) ON DELETE SET NULL,
      name text NOT NULL,
      email text UNIQUE NOT NULL,
      password_hash text,
      status text NOT NULL DEFAULT 'invited',
      invite_token text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS developer_commits (
      id serial PRIMARY KEY,
      developer_id integer NOT NULL REFERENCES developers(id) ON DELETE CASCADE,
      title text NOT NULL,
      message text,
      status text NOT NULL DEFAULT 'pending',
      feedback text,
      created_at timestamptz NOT NULL DEFAULT now(),
      responded_at timestamptz
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS developer_messages (
      id serial PRIMARY KEY,
      developer_id integer NOT NULL REFERENCES developers(id) ON DELETE CASCADE,
      sender text NOT NULL DEFAULT 'developer',
      body text NOT NULL,
      read_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 008 completed successfully");
  } catch (error) {
    console.error("Migration 008 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
