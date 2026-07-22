"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import * as z from "zod";
import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";

const ClientSchema = z.object({
  name: z.string().min(1),
  company: z.string().optional(),
  project: z.string().min(1),
  status: z.enum(["in_progress", "completed", "on_hold"]),
  contact: z.string().optional(),
  notes: z.string().optional(),
});

function parseClientForm(formData: FormData) {
  return ClientSchema.parse({
    name: formData.get("name"),
    company: formData.get("company") || undefined,
    project: formData.get("project"),
    status: formData.get("status"),
    contact: formData.get("contact") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createClient(formData: FormData) {
  await verifySession();
  const data = parseClientForm(formData);

  await sql`
    INSERT INTO clients (name, company, project, status, contact, notes)
    VALUES (${data.name}, ${data.company ?? null}, ${data.project}, ${data.status}, ${data.contact ?? null}, ${data.notes ?? null})
  `;

  revalidatePath("/admin/clients");
  redirect("/admin/clients");
}

export async function updateClient(id: number, formData: FormData) {
  await verifySession();
  const data = parseClientForm(formData);

  await sql`
    UPDATE clients
    SET name = ${data.name},
        company = ${data.company ?? null},
        project = ${data.project},
        status = ${data.status},
        contact = ${data.contact ?? null},
        notes = ${data.notes ?? null}
    WHERE id = ${id}
  `;

  revalidatePath("/admin/clients");
  redirect("/admin/clients");
}

export async function deleteClient(formData: FormData) {
  await verifySession();
  const id = Number(formData.get("id"));

  await sql`DELETE FROM clients WHERE id = ${id}`;

  revalidatePath("/admin/clients");
  redirect("/admin/clients");
}
