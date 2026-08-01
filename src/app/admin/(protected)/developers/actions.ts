"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { sendDeveloperInvite, sendDeveloperFixRequest, sendDevLoginLinkEmail } from "@/lib/email";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rexalab.com";

function str(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function num(formData: FormData, key: string) {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : 0;
}

export async function inviteDeveloper(formData: FormData) {
  await verifySession();

  const teamMemberId = num(formData, "team_member_id");
  if (!teamMemberId) return;

  const members = await sql<{ name: string; email: string }[]>`
    SELECT name, email FROM team_members WHERE id = ${teamMemberId} LIMIT 1
  `;
  const member = members[0];
  if (!member) return;

  const existing = await sql<{ id: number }[]>`
    SELECT id FROM developers WHERE email = ${member.email} LIMIT 1
  `;
  const token = randomBytes(24).toString("hex");

  if (existing[0]) {
    await sql`
      UPDATE developers SET
        name = ${member.name},
        team_member_id = ${teamMemberId},
        status = 'invited',
        invite_token = ${token},
        updated_at = now()
      WHERE id = ${existing[0].id}
    `;
  } else {
    await sql`
      INSERT INTO developers (team_member_id, name, email, status, invite_token)
      VALUES (${teamMemberId}, ${member.name}, ${member.email}, 'invited', ${token})
    `;
  }

  await sendDeveloperInvite({
    to: member.email,
    name: member.name,
    inviteUrl: `${SITE}/dev/invite/${token}`,
  });

  revalidatePath("/admin/teams");
  revalidatePath("/admin/developers");
}

export async function sendLoginLink(formData: FormData) {
  await verifySession();

  const id = num(formData, "id");
  if (!id) return;

  const devs = await sql<{ name: string; email: string }[]>`
    SELECT name, email FROM developers WHERE id = ${id} LIMIT 1
  `;
  const dev = devs[0];
  if (!dev) return;

  await sendDevLoginLinkEmail({
    to: dev.email,
    name: dev.name,
    loginUrl: `${SITE}/dev/login`,
  });

  revalidatePath("/admin/developers");
}

export async function setDeveloperStatus(formData: FormData) {
  await verifySession();

  const id = num(formData, "id");
  const status = str(formData, "status");
  if (!id || !["active", "disabled"].includes(status)) return;

  await sql`
    UPDATE developers SET status = ${status}, updated_at = now() WHERE id = ${id}
  `;

  revalidatePath("/admin/teams");
  revalidatePath("/admin/developers");
}

export async function approveCommit(formData: FormData) {
  await verifySession();

  const id = num(formData, "id");
  if (!id) return;

  await sql`
    UPDATE developer_commits SET status = 'approved', responded_at = now()
    WHERE id = ${id}
  `;

  revalidatePath("/admin/developers");
}

export async function requestFix(formData: FormData) {
  await verifySession();

  const id = num(formData, "id");
  const feedback = str(formData, "feedback");
  if (!id || !feedback) return;

  const commits = await sql<
    { id: number; developer_id: number; title: string }[]
  >`
    SELECT id, developer_id, title FROM developer_commits WHERE id = ${id} LIMIT 1
  `;
  const commit = commits[0];
  if (!commit) return;

  await sql`
    UPDATE developer_commits SET status = 'needs_fix', feedback = ${feedback}, responded_at = now()
    WHERE id = ${id}
  `;

  const devs = await sql<{ name: string; email: string }[]>`
    SELECT name, email FROM developers WHERE id = ${commit.developer_id} LIMIT 1
  `;
  const dev = devs[0];
  if (dev) {
    await sendDeveloperFixRequest({
      to: dev.email,
      name: dev.name,
      commitTitle: commit.title,
      feedback,
      portalUrl: `${SITE}/dev`,
    });
  }

  revalidatePath("/admin/developers");
}

export async function adminReply(formData: FormData) {
  await verifySession();

  const developerId = num(formData, "developer_id");
  const body = str(formData, "body");
  if (!developerId || !body) return;

  await sql`
    INSERT INTO developer_messages (developer_id, sender, body)
    VALUES (${developerId}, 'admin', ${body})
  `;

  revalidatePath("/admin/developers");
}
