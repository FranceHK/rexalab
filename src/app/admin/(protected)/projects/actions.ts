"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { verifySession } from "@/lib/dal";
import { asArray, DEFAULT_PHASE_TITLES, type ExtraItem } from "@/app/admin/(protected)/projects/constants";

function str(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

function num(formData: FormData, key: string) {
  const value = str(formData, key);
  return value === null ? null : Number(value);
}

function extraItemsFromForm(formData: FormData): ExtraItem[] {
  const items: ExtraItem[] = [];
  for (let i = 0; formData.has(`extra_name_${i}`); i++) {
    const name = str(formData, `extra_name_${i}`);
    if (!name) continue;
    items.push({
      name,
      price: num(formData, `extra_price_${i}`) ?? 0,
      pay_now: formData.get(`extra_paynow_${i}`) === "on",
    });
  }
  return items;
}

export async function createProject(clientId: number) {
  await verifySession();

  const rows = await sql<
    { id: number }[]
  >`INSERT INTO projects (client_id) VALUES (${clientId}) RETURNING id`;
  const id = rows[0].id;

  const code = `FS-${String(id).padStart(4, "0")}`;
  await sql`UPDATE projects SET project_code = ${code} WHERE id = ${id}`;

  revalidatePath("/admin/projects");
  redirect(`/admin/projects/${id}/step/1`);
}

export async function saveStep(
  projectId: number,
  step: number,
  formData: FormData
) {
  await verifySession();
  const nextStep = Math.min(step + 1, 12);

  switch (step) {
    case 1: {
      await sql`
        UPDATE projects SET
          business_name = ${str(formData, "business_name")},
          position = ${str(formData, "position")},
          phone = ${str(formData, "phone")},
          email = ${str(formData, "email")},
          address = ${str(formData, "address")},
          industry = ${str(formData, "industry")},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
    case 2: {
      const systemTypes = formData.getAll("system_types") as string[];
      await sql`
        UPDATE projects SET
          system_types = ${sql.json(systemTypes)},
          system_types_other = ${str(formData, "system_types_other")},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
    case 3: {
      await sql`
        UPDATE projects SET
          problem_statement = ${str(formData, "problem_statement")},
          main_objectives = ${str(formData, "main_objectives")},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
    case 4: {
      await sql`
        UPDATE projects SET
          connectivity = ${str(formData, "connectivity")},
          needs_sync = ${formData.get("needs_sync") === "yes"},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
    case 5: {
      await sql`
        UPDATE projects SET
          database_type = ${str(formData, "database_type")},
          record_volume = ${str(formData, "record_volume")},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
    case 6: {
      const platforms = formData.getAll("platforms") as string[];
      await sql`
        UPDATE projects SET
          platforms = ${sql.json(platforms)},
          platforms_other = ${str(formData, "platforms_other")},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
    case 7: {
      const features = formData.getAll("features") as string[];
      await sql`
        UPDATE projects SET
          features = ${sql.json(features)},
          features_other = ${str(formData, "features_other")},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
    case 8: {
      await sql`
        UPDATE projects SET
          expected_users = ${str(formData, "expected_users")},
          admin_count = ${num(formData, "admin_count")},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
    case 9: {
      await sql`
        UPDATE projects SET
          expected_completion = ${str(formData, "expected_completion")},
          budget_range = ${str(formData, "budget_range")},
          priority = ${str(formData, "priority")},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
    case 10: {
      await sql`
        UPDATE projects SET
          additional_requirements = ${str(formData, "additional_requirements")},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
    case 11: {
      const extraItems = extraItemsFromForm(formData);
      await sql`
        UPDATE projects SET
          phase1_price = ${num(formData, "phase1_price")},
          phase2_price = ${num(formData, "phase2_price")},
          phase3_price = ${num(formData, "phase3_price")},
          phase1_title = ${str(formData, "phase1_title")},
          phase2_title = ${str(formData, "phase2_title")},
          phase3_title = ${str(formData, "phase3_title")},
          extra_items = ${sql.json(extraItems)},
          updated_at = now(),
          current_step = GREATEST(current_step, ${nextStep})
        WHERE id = ${projectId}
      `;
      break;
    }
  }

  revalidatePath(`/admin/projects/${projectId}`);
  redirect(`/admin/projects/${projectId}/step/${nextStep}`);
}

// Creates (or refreshes) the invoice for a single phase. Phase 1 also bills any
// extra items marked pay_now, since those are agreed at signing, not per-phase.
async function createPhaseInvoice(projectId: number, phase: 1 | 2 | 3) {
  const rows = await sql<
    {
      project_code: string;
      phase1_price: string | null;
      phase2_price: string | null;
      phase3_price: string | null;
      phase1_title: string | null;
      phase2_title: string | null;
      phase3_title: string | null;
      extra_items: ExtraItem[];
      payment_method: string | null;
    }[]
  >`SELECT project_code, phase1_price, phase2_price, phase3_price, phase1_title, phase2_title, phase3_title, extra_items, payment_method FROM projects WHERE id = ${projectId}`;
  const project = rows[0];
  if (!project) return null;

  const phasePrice = {
    1: project.phase1_price,
    2: project.phase2_price,
    3: project.phase3_price,
  }[phase];
  if (!phasePrice || Number(phasePrice) <= 0) return null;

  const phaseTitle =
    {
      1: project.phase1_title,
      2: project.phase2_title,
      3: project.phase3_title,
    }[phase]?.trim() || DEFAULT_PHASE_TITLES[phase];

  const items = [
    { label: phaseTitle, amount: Number(phasePrice) },
    ...(phase === 1
      ? asArray<ExtraItem>(project.extra_items)
          .filter((item) => item.pay_now)
          .map((item) => ({ label: item.name, amount: item.price }))
      : []),
  ];
  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
  const invoiceNumber = `${project.project_code}-INV${phase}`;

  await sql`
    INSERT INTO invoices (project_id, phase, invoice_number, items, total_amount, payment_method)
    VALUES (${projectId}, ${phase}, ${invoiceNumber}, ${sql.json(items)}, ${totalAmount}, ${project.payment_method})
    ON CONFLICT (project_id, phase) DO UPDATE SET
      items = EXCLUDED.items,
      total_amount = EXCLUDED.total_amount,
      payment_method = EXCLUDED.payment_method,
      issued_at = now()
  `;

  return invoiceNumber;
}

// Used by the WhatsApp inbox once a conversation reaches a recorded agreement —
// deliberately a separate admin-triggered action rather than something the AI calls directly.
export async function generateInvoiceForPhase(projectId: number, phase: number) {
  await verifySession();
  if (phase !== 1 && phase !== 2 && phase !== 3) return;

  await createPhaseInvoice(projectId, phase);
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/admin/invoices");
  redirect(`/admin/projects/${projectId}/invoice?phase=${phase}`);
}

export async function generateInvoice(projectId: number) {
  await verifySession();

  await createPhaseInvoice(projectId, 1);
  await sql`UPDATE projects SET status = 'quoted' WHERE id = ${projectId}`;

  revalidatePath(`/admin/projects/${projectId}`);
  redirect(`/admin/projects/${projectId}/invoice`);
}

// Called after an invoice is marked paid. Bills the next phase automatically
// so the client doesn't have to be chased for each phase manually.
export async function generateNextPhaseInvoice(projectId: number, paidPhase: number) {
  if (paidPhase !== 1 && paidPhase !== 2) return;
  await createPhaseInvoice(projectId, (paidPhase + 1) as 2 | 3);
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/admin/invoices");
}

export async function deleteProject(formData: FormData) {
  await verifySession();
  const id = Number(formData.get("id"));

  await sql`DELETE FROM projects WHERE id = ${id}`;

  revalidatePath("/admin/projects");
  redirect("/admin/projects");
}
