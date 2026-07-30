"use server";

import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";

export async function toggleContactStatus(formData: FormData) {
  await verifySession();
  const contactId = Number(formData.get("contact_id"));
  const nextStatus = formData.get("next_status") as string;

  await sql`UPDATE whatsapp_contacts SET status = ${nextStatus} WHERE id = ${contactId}`;

  revalidatePath("/admin/ai-analysis");
  revalidatePath(`/admin/ai-analysis/${contactId}`);
}

export async function linkContactToProject(formData: FormData) {
  await verifySession();
  const contactId = Number(formData.get("contact_id"));
  const projectId = Number(formData.get("project_id"));

  await sql`UPDATE whatsapp_contacts SET project_id = ${projectId} WHERE id = ${contactId}`;

  revalidatePath(`/admin/ai-analysis/${contactId}`);
}
