import "server-only";
import postgres from "postgres";

declare global {
  var __sql: ReturnType<typeof postgres> | undefined;
}

// Neon's pooler endpoint runs PgBouncer in transaction mode, which doesn't
// support server-side prepared statements — hence prepare: false.
const sql =
  globalThis.__sql ?? postgres(process.env.DATABASE_URL!, { prepare: false });

if (process.env.NODE_ENV !== "production") {
  globalThis.__sql = sql;
}

export default sql;
