import sql from "@/lib/db";

export async function up() {
  await sql`
    ALTER TABLE invoices
    ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'unpaid',
    ADD COLUMN IF NOT EXISTS transaction_id text,
    ADD COLUMN IF NOT EXISTS sender_name text,
    ADD COLUMN IF NOT EXISTS paid_at timestamp
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 001 completed successfully");
  } catch (error) {
    console.error("Migration 001 failed:", error);
    process.exit(1);
  }
}

main();
