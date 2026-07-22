import crypto from "node:crypto";
import postgres from "postgres";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = "francehk23@gmail.com";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is not set. Run with: node --env-file=.env.local scripts/create-admin.mjs"
  );
}

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  const password = crypto.randomBytes(18).toString("base64url");
  const passwordHash = await bcrypt.hash(password, 10);

  await sql`
    INSERT INTO admins (email, password_hash)
    VALUES (${ADMIN_EMAIL}, ${passwordHash})
    ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash
  `;

  console.log("Admin account ready.");
  console.log(`  email:    ${ADMIN_EMAIL}`);
  console.log(`  password: ${password}`);
  console.log("Save this password now — it will not be shown again.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => sql.end());
