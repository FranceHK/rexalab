import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    CREATE TABLE IF NOT EXISTS plan_edges (
      id serial PRIMARY KEY,
      source_id integer NOT NULL REFERENCES plan_nodes(id) ON DELETE CASCADE,
      target_id integer NOT NULL REFERENCES plan_nodes(id) ON DELETE CASCADE,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS plan_edges_source_id_idx ON plan_edges (source_id)
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS plan_edges_target_id_idx ON plan_edges (target_id)
  `;
  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS plan_edges_source_target_idx
    ON plan_edges (source_id, target_id)
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 015 completed successfully");
  } catch (error) {
    console.error("Migration 015 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
