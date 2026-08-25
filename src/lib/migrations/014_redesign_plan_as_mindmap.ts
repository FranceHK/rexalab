import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`DROP TABLE IF EXISTS plan_edges`;
  await sql`DROP TABLE IF EXISTS plan_nodes`;

  await sql`
    CREATE TABLE plan_nodes (
      id serial PRIMARY KEY,
      parent_id integer REFERENCES plan_nodes(id) ON DELETE CASCADE,
      title text NOT NULL DEFAULT '',
      color text,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS plan_nodes_parent_id_idx ON plan_nodes (parent_id)
  `;

  await sql`
    INSERT INTO plan_nodes (parent_id, title, color) VALUES (NULL, 'Start', NULL)
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 014 completed successfully");
  } catch (error) {
    console.error("Migration 014 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
