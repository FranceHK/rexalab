import postgres from "postgres";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is not set. Run with: node --env-file=.env.local scripts/create-projects-tables.mjs"
  );
}

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      project_code TEXT UNIQUE,

      business_name TEXT,
      position TEXT,
      phone TEXT,
      email TEXT,
      address TEXT,
      industry TEXT,

      system_types JSONB NOT NULL DEFAULT '[]',
      system_types_other TEXT,

      problem_statement TEXT,
      main_objectives TEXT,

      connectivity TEXT,
      needs_sync BOOLEAN,

      database_type TEXT,
      record_volume TEXT,

      platforms JSONB NOT NULL DEFAULT '[]',
      platforms_other TEXT,

      features JSONB NOT NULL DEFAULT '[]',
      features_other TEXT,

      expected_users TEXT,
      admin_count INTEGER,

      expected_completion DATE,
      budget_range TEXT,
      priority TEXT,

      additional_requirements TEXT,

      phase1_price NUMERIC(12,2),
      phase2_price NUMERIC(12,2),
      phase3_price NUMERIC(12,2),
      phase1_title TEXT,
      phase2_title TEXT,
      phase3_title TEXT,
      extra_items JSONB NOT NULL DEFAULT '[]',
      payment_method TEXT,

      status TEXT NOT NULL DEFAULT 'draft',
      current_step INTEGER NOT NULL DEFAULT 1,

      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS invoices (
      id SERIAL PRIMARY KEY,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      phase INTEGER NOT NULL DEFAULT 1,
      invoice_number TEXT UNIQUE NOT NULL,
      items JSONB NOT NULL,
      total_amount NUMERIC(12,2) NOT NULL,
      payment_method TEXT,
      payment_link TEXT,
      issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (project_id, phase)
    )
  `;

  console.log("projects + invoices tables ready.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => sql.end());
