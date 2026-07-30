import sql from "@/lib/db";

export async function up() {
  await sql`
    CREATE TABLE IF NOT EXISTS whatsapp_contacts (
      id serial PRIMARY KEY,
      wa_phone_number text NOT NULL UNIQUE,
      display_name text,
      client_id integer REFERENCES clients(id) ON DELETE SET NULL,
      project_id integer REFERENCES projects(id) ON DELETE SET NULL,
      status text NOT NULL DEFAULT 'active',
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS whatsapp_messages (
      id serial PRIMARY KEY,
      contact_id integer NOT NULL REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
      direction text NOT NULL,
      body text NOT NULL,
      wa_message_id text,
      ai_generated boolean NOT NULL DEFAULT false,
      agreed_terms jsonb,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS whatsapp_messages_contact_id_idx
    ON whatsapp_messages (contact_id, created_at)
  `;
}

async function main() {
  try {
    await up();
    console.log("Migration 002 completed successfully");
  } catch (error) {
    console.error("Migration 002 failed:", error);
    process.exit(1);
  }
}

main();
