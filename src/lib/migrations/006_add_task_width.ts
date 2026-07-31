import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    ALTER TABLE tasks
      ADD COLUMN IF NOT EXISTS width double precision NOT NULL DEFAULT 280
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 006 completed successfully");
  } catch (error) {
    console.error("Migration 006 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
