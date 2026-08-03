import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });

export async function up() {
  await sql`
    ALTER TABLE projects
      ADD COLUMN IF NOT EXISTS phase1_title text,
      ADD COLUMN IF NOT EXISTS phase2_title text,
      ADD COLUMN IF NOT EXISTS phase3_title text
  `;

  await sql`
    ALTER TABLE invoices
      ADD COLUMN IF NOT EXISTS payment_link text
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 012 completed successfully");
  } catch (error) {
    console.error("Migration 012 failed:", error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

main();
