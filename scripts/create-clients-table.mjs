import postgres from "postgres";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is not set. Run with: node --env-file=.env.local scripts/create-clients-table.mjs"
  );
}

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS clients (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      company TEXT,
      project TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'in_progress',
      contact TEXT,
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  console.log("clients table ready.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => sql.end());
