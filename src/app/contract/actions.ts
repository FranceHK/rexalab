"use server";

import bcrypt from "bcryptjs";
import * as z from "zod";
import sql from "@/lib/db";
import { sendDevRegistrationEmail } from "@/lib/email";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rexalab.com";

function str(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function num(formData: FormData, key: string) {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : 0;
}

export type SignState = { error?: string; ok?: boolean } | undefined;

export async function signContract(
  _state: SignState,
  formData: FormData
): Promise<SignState> {
  const teamMemberId = num(formData, "team_member_id");
  const photoData = str(formData, "photo_data");

  if (!teamMemberId) return { error: "Missing contract." };
  if (!photoData) return { error: "Please upload your photo." };

  const members = await sql<{ id: number }[]>`
    SELECT id FROM team_members WHERE id = ${teamMemberId} LIMIT 1
  `;
  if (!members[0]) return { error: "Contract not found." };

  const existing = await sql<{ id: number }[]>`
    SELECT id FROM contract_signatures WHERE team_member_id = ${teamMemberId} LIMIT 1
  `;

  if (existing[0]) {
    await sql`
      UPDATE contract_signatures SET
        photo_data = ${photoData},
        signed_at = now()
      WHERE id = ${existing[0].id}
    `;
  } else {
    await sql`
      INSERT INTO contract_signatures (team_member_id, photo_data)
      VALUES (${teamMemberId}, ${photoData})
    `;
  }

  return { ok: true };
}

const RegisterSchema = z.object({
  team_member_id: z.coerce.number().int().positive(),
  username: z.string().trim().min(3).max(40).regex(
    /^[a-zA-Z0-9._-]+$/,
    "Username can only contain letters, numbers, dots, dashes and underscores."
  ),
  email: z.email(),
  password: z.string().min(6),
  confirm: z.string().min(1),
});

export type RegisterState = { error?: string; ok?: boolean } | undefined;

export async function registerAfterContract(
  _state: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const parsed = RegisterSchema.safeParse({
    team_member_id: formData.get("team_member_id"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });

  if (!parsed.success) {
    return { error: "Please check your details (username 3+ chars, password at least 6 chars)." };
  }

  const { team_member_id, username, email, password, confirm } = parsed.data;

  if (password !== confirm) {
    return { error: "Passwords do not match." };
  }

  const existing = await sql<{ id: number }[]>`
    SELECT id FROM developers WHERE email = ${email} OR username = ${username} LIMIT 1
  `;

  const passwordHash = await bcrypt.hash(password, 10);

  if (existing[0]) {
    await sql`
      UPDATE developers SET
        name = ${username},
        username = ${username},
        email = ${email},
        password_hash = ${passwordHash},
        status = 'active',
        invite_token = NULL,
        team_member_id = ${team_member_id},
        updated_at = now()
      WHERE id = ${existing[0].id}
    `;
  } else {
    await sql`
      INSERT INTO developers (team_member_id, name, username, email, password_hash, status)
      VALUES (${team_member_id}, ${username}, ${username}, ${email}, ${passwordHash}, 'active')
    `;
  }

  await sendDevRegistrationEmail({
    to: email,
    name: username,
    loginUrl: `${SITE}/dev/login`,
  });

  return { ok: true };
}
