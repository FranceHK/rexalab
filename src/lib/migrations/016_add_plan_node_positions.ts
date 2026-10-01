import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    ALTER TABLE plan_nodes
    ADD COLUMN IF NOT EXISTS position_x double precision
  `;
  await sql`
    ALTER TABLE plan_nodes
    ADD COLUMN IF NOT EXISTS position_y double precision
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 016 completed successfully");
  } catch (error) {
    console.error("Migration 016 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
