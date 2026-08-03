import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { decryptDevSession, deleteDevSession, DEV_SESSION_COOKIE } from "@/lib/dev-session";
import sql from "@/lib/db";

export type DevIdentity = {
  id: number;
  name: string;
  email: string;
  status: string;
  username: string | null;
  created_at: string;
};

export const getDevIdentity = cache(async (): Promise<DevIdentity | null> => {
  const cookie = (await cookies()).get(DEV_SESSION_COOKIE)?.value;
  const session = await decryptDevSession(cookie);
  if (!session?.developerId) return null;

  const rows = await sql<DevIdentity[]>`
    SELECT id, name, email, status, username, created_at FROM developers WHERE id = ${session.developerId}
  `;
  return rows[0] ?? null;
});

export const requireDev = cache(async (): Promise<DevIdentity> => {
  const dev = await getDevIdentity();

  if (!dev) {
    redirect("/dev/login");
  }

  if (dev.status === "disabled") {
    await deleteDevSession();
    redirect("/dev/login?disabled=1");
  }

  return dev;
});
