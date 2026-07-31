"use server";

import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";

export async function updateLeadStatus(formData: FormData) {
  await verifySession();

  const id = Number(formData.get("id"));
  const status = formData.get("status") as string;

  await sql`UPDATE leads SET status = ${status} WHERE id = ${id}`;

  revalidatePath("/admin/leads");
}
