"use server";

import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { sendContractEmail } from "@/lib/email";
import { ROLE_LABEL } from "./constants";

function str(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function num(formData: FormData, key: string, fallback = 0) {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : fallback;
}

export async function createTeamMember(formData: FormData) {
  await verifySession();

  const name = str(formData, "name");
  if (!name) return null;

  const rows = await sql<{ id: number }[]>`
    INSERT INTO team_members (name, email, role, availability, workload, rate)
    VALUES (${name}, ${str(formData, "email")}, ${str(formData, "role") || "developer"}, ${str(formData, "availability") || "available"}, ${num(formData, "workload")}, ${num(formData, "rate")})
    RETURNING id
  `;

  revalidatePath("/admin/teams");
  return rows[0].id;
}

export async function updateTeamMember(formData: FormData) {
  await verifySession();

  const id = num(formData, "id");
  const name = str(formData, "name");
  if (!name || !id) return;

  await sql`
    UPDATE team_members SET
      name = ${name},
      email = ${str(formData, "email")},
      role = ${str(formData, "role") || "developer"},
      availability = ${str(formData, "availability") || "available"},
      workload = ${num(formData, "workload")},
      rate = ${num(formData, "rate")},
      updated_at = now()
    WHERE id = ${id}
  `;

  revalidatePath("/admin/teams");
}

export async function deleteTeamMember(formData: FormData) {
  await verifySession();

  const id = num(formData, "id");
  if (!id) return;

  await sql`DELETE FROM team_members WHERE id = ${id}`;
  revalidatePath("/admin/teams");
}

export async function sendMemberContract(formData: FormData) {
  await verifySession();

  const id = num(formData, "id");
  if (!id) return;

  const rows = await sql<{ name: string; role: string; email: string }[]>`
    SELECT name, role, email FROM team_members WHERE id = ${id}
  `;
  const member = rows[0];
  if (!member) return;

  const to = str(formData, "email") || member.email;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rexalab.com";
  const contractUrl = `${site}/contract/${id}`;

  await sendContractEmail({
    to,
    name: member.name,
    role: ROLE_LABEL[member.role] ?? member.role,
    contractUrl,
  });

  revalidatePath("/admin/teams");
}
