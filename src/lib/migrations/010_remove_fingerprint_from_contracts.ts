import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`ALTER TABLE contract_signatures DROP COLUMN IF EXISTS fingerprint_data`;
  await sql`ALTER TABLE contract_signatures DROP COLUMN IF EXISTS fingerprint_hash`;
}

async function main() {
  try {
    await up();
    console.log("Migration 010 completed successfully");
  } catch (error) {
    console.error("Migration 010 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
