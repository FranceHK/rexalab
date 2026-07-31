"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import sql from "@/lib/db";
import { sendLeadNotification, sendLeadConfirmation } from "@/lib/email";

const LeadSchema = z.object({
  name: z.string().min(1, "Name is required").max(120),
  email: z.email("Enter a valid email"),
  phone: z
    .string()
    .max(40)
    .optional()
    .transform((v) => (v ? v : undefined)),
  company: z
    .string()
    .max(120)
    .optional()
    .transform((v) => (v ? v : undefined)),
  project_type: z
    .string()
    .max(60)
    .optional()
    .transform((v) => (v ? v : undefined)),
  message: z.string().min(10, "Tell us a bit about your project").max(2000),
});

export type LeadState =
  | {
      error?: string;
      fieldErrors?: Record<string, string[] | undefined>;
      success?: boolean;
    }
  | undefined;

export async function submitLead(
  _state: LeadState,
  formData: FormData
): Promise<LeadState> {
  if ((formData.get("company_website") as string)?.length) {
    return { success: true };
  }

  const parsed = LeadSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      error: "Please fix the errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const lead = parsed.data;

  const rows = await sql<{ id: number }[]>`
    INSERT INTO leads (name, email, phone, company, project_type, message)
    VALUES (${lead.name}, ${lead.email}, ${lead.phone ?? null},
            ${lead.company ?? null}, ${lead.project_type ?? null}, ${lead.message})
    RETURNING id
  `;

  if (process.env.RESEND_API_KEY) {
    try {
      await sendLeadNotification(lead);
      await sendLeadConfirmation(lead);
      await sql`UPDATE leads SET notified_at = now() WHERE id = ${rows[0].id}`;
    } catch (err) {
      console.error("Lead email send failed:", err);
    }
  } else {
    console.warn("RESEND_API_KEY not set — skipping lead emails for lead", rows[0].id);
  }

  revalidatePath("/admin/leads");
  return { success: true };
}
