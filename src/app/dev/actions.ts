"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import * as z from "zod";
import sql from "@/lib/db";
import { createDevSession, deleteDevSession } from "@/lib/dev-session";
import { getDevIdentity } from "@/lib/dev-dal";
import { sendDevLoginEmail } from "@/lib/email";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rexalab.com";

const LoginSchema = z.object({
  login: z.string().min(1),
  password: z.string().min(1),
});

export type DevLoginState = { error?: string; disabled?: boolean } | undefined;

export async function devLogin(
  _state: DevLoginState,
  formData: FormData
): Promise<DevLoginState> {
  const parsed = LoginSchema.safeParse({
    login: formData.get("login"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Invalid email or password." };
  }

  const { login, password } = parsed.data;

  const rows = await sql<{ id: number; name: string; email: string; password_hash: string | null; status: string }[]>`
    SELECT id, name, email, password_hash, status FROM developers
    WHERE email = ${login} OR username = ${login}
    LIMIT 1
  `;
  const dev = rows[0];

  if (!dev || !dev.password_hash || !(await bcrypt.compare(password, dev.password_hash))) {
    return { error: "Invalid email or password." };
  }

  if (dev.status === "disabled") {
    return {
      disabled: true,
      error: "Your account has been disabled. Contact the admin to reactivate it.",
    };
  }

  if (dev.status !== "active") {
    return { error: "Your account has not been activated yet." };
  }

  await createDevSession(dev.id, dev.email);

  await sendDevLoginEmail({
    to: dev.email,
    name: dev.name,
    dashboardUrl: `${SITE}/dev`,
  });

  redirect("/dev");
}

const RegisterSchema = z.object({
  token: z.string().min(1),
  name: z.string().trim().min(2),
  password: z.string().min(6),
});

export async function registerDeveloper(
  _state: { error?: string } | undefined,
  formData: FormData
): Promise<{ error?: string } | undefined> {
  const parsed = RegisterSchema.safeParse({
    token: formData.get("token"),
    name: formData.get("name"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Please fill in all fields (password at least 6 characters)." };
  }

  const { token, name, password } = parsed.data;

  const rows = await sql<{ id: number; status: string }[]>`
    SELECT id, status FROM developers WHERE invite_token = ${token} LIMIT 1
  `;
  const dev = rows[0];

  if (!dev) {
    return { error: "This invitation is not valid." };
  }
  if (dev.status !== "invited") {
    return { error: "This invitation has already been used." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await sql`
    UPDATE developers SET
      name = ${name},
      password_hash = ${passwordHash},
      status = 'active',
      invite_token = NULL,
      updated_at = now()
    WHERE id = ${dev.id}
  `;

  await createDevSession(dev.id, name);
  redirect("/dev");
}

export async function devLogout() {
  await deleteDevSession();
  redirect("/dev/login");
}

export async function submitCommit(formData: FormData) {
  const dev = await getDevIdentity();
  if (!dev) redirect("/dev/login");

  const title = formData.get("title");
  const message = formData.get("message");
  const titleText = typeof title === "string" ? title.trim() : "";
  const messageText = typeof message === "string" ? message.trim() : "";

  if (!titleText) return;

  await sql`
    INSERT INTO developer_commits (developer_id, title, message, status)
    VALUES (${dev.id}, ${titleText}, ${messageText || null}, 'pending')
  `;

  redirect("/dev");
}

export async function sendDevMessage(formData: FormData) {
  const dev = await getDevIdentity();
  if (!dev) redirect("/dev/login");

  const body = formData.get("body");
  const bodyText = typeof body === "string" ? body.trim() : "";
  if (!bodyText) return;

  await sql`
    INSERT INTO developer_messages (developer_id, sender, body)
    VALUES (${dev.id}, 'developer', ${bodyText})
  `;

  redirect("/dev");
}

export async function toggleDevTaskDone(formData: FormData) {
  const dev = await getDevIdentity();
  if (!dev) redirect("/dev/login");

  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  await sql`
    UPDATE tasks SET
      status = CASE WHEN status = 'done' THEN 'not_started' ELSE 'done' END,
      completed_at = CASE WHEN status = 'done' THEN NULL ELSE now() END
    WHERE id = ${id} AND developer_id = ${dev.id}
  `;

  redirect("/dev");
}

// Public contact form for account issues — works even when the account is
// disabled, so a developer can always reach the admin.
export async function contactAdmin(
  _state: { error?: string; ok?: boolean } | undefined,
  formData: FormData
): Promise<{ error?: string; ok?: boolean } | undefined> {
  const email = formData.get("email");
  const body = formData.get("body");
  const emailText = typeof email === "string" ? email.trim() : "";
  const bodyText = typeof body === "string" ? body.trim() : "";

  if (!emailText || !bodyText) {
    return { error: "Please enter your email and a message." };
  }

  const rows = await sql<{ id: number }[]>`
    SELECT id FROM developers WHERE email = ${emailText} LIMIT 1
  `;
  const dev = rows[0];

  if (!dev) {
    return { error: "No developer account found for that email." };
  }

  await sql`
    INSERT INTO developer_messages (developer_id, sender, body)
    VALUES (${dev.id}, 'developer', ${bodyText})
  `;

  return { ok: true };
}
