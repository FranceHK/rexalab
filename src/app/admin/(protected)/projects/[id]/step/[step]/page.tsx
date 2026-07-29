import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { Button } from "@/components/bos/button";
import { Input, Label, Textarea } from "@/components/bos/input";
import { StepShell } from "@/app/admin/(protected)/projects/step-shell";
import { ExtrasEditor } from "@/app/admin/(protected)/projects/extras-editor";
import { saveStep, generateInvoice } from "@/app/admin/(protected)/projects/actions";
import {
  SYSTEM_TYPES,
  PLATFORMS,
  FEATURE_GROUPS,
  ALL_FEATURES,
  CONNECTIVITY_OPTIONS,
  DATABASE_TYPE_OPTIONS,
  RECORD_VOLUME_OPTIONS,
  EXPECTED_USERS_OPTIONS,
  BUDGET_RANGE_OPTIONS,
  PRIORITY_OPTIONS,
  TOTAL_STEPS,
  labelFor,
  labelsFor,
  asArray,
  type Project,
} from "@/app/admin/(protected)/projects/constants";

function Field({
  label,
  subtitle,
  children,
}: {
  label: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>
        {label}
        {subtitle && (
          <span className="ml-1 text-xs font-normal text-[var(--bos-text-2)]">
            {subtitle}
          </span>
        )}
      </Label>
      {children}
    </div>
  );
}

function CheckboxGroup({
  name,
  options,
  selected,
}: {
  name: string;
  options: readonly { key: string; label: string }[];
  selected: string[];
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {options.map((opt) => {
        const checked = selected.includes(opt.key);
        return (
          <label
            key={opt.key}
            className={
              "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm transition-all " +
              (checked
                ? "border-[var(--bos-primary)]/40 bg-[var(--bos-primary)]/5 text-[var(--bos-primary)]"
                : "border-[var(--bos-border)] text-[var(--bos-text)] hover:border-[var(--bos-primary)]/30 hover:bg-[var(--bos-border)]/20")
            }
          >
            <input
              type="checkbox"
              name={name}
              value={opt.key}
              defaultChecked={checked}
              className="h-4 w-4 accent-[var(--bos-primary)]"
            />
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}

function RadioGroup({
  name,
  options,
  selected,
}: {
  name: string;
  options: readonly { value: string; label: string }[];
  selected: string | null;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const checked = selected === opt.value;
        return (
          <label
            key={opt.value}
            className={
              "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm transition-all " +
              (checked
                ? "border-[var(--bos-primary)]/40 bg-[var(--bos-primary)]/5 text-[var(--bos-primary)] font-medium"
                : "border-[var(--bos-border)] text-[var(--bos-text)] hover:border-[var(--bos-primary)]/30 hover:bg-[var(--bos-border)]/20")
            }
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              defaultChecked={checked}
              className="h-4 w-4 accent-[var(--bos-primary)]"
            />
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}

export default async function ProjectStepPage({
  params,
}: {
  params: Promise<{ id: string; step: string }>;
}) {
  await verifySession();
  const { id, step: stepParam } = await params;
  const projectId = Number(id);
  const step = Number(stepParam);

  if (!Number.isInteger(step) || step < 1 || step > TOTAL_STEPS) {
    notFound();
  }

  const rows = await sql<
    (Project & { client_name: string; client_company: string | null })[]
  >`
    SELECT p.*, c.name AS client_name, c.company AS client_company
    FROM projects p
    JOIN clients c ON c.id = p.client_id
    WHERE p.id = ${projectId}
  `;
  const project = rows[0];
  if (!project) notFound();

  project.system_types = asArray<string>(project.system_types);
  project.platforms = asArray<string>(project.platforms);
  project.features = asArray<string>(project.features);
  project.extra_items = asArray(project.extra_items);

  if (step > project.current_step) {
    redirect(`/admin/projects/${projectId}/step/${project.current_step}`);
  }

  const action = saveStep.bind(null, projectId, step);

  let hasInvoice = false;
  if (step === 12) {
    const invoiceRows = await sql<
      { id: number }[]
    >`SELECT id FROM invoices WHERE project_id = ${projectId} AND phase = 1`;
    hasInvoice = invoiceRows.length > 0;
  }

  return (
    <StepShell
      projectId={projectId}
      step={step}
      maxStep={project.current_step}
      action={step < 12 ? action : undefined}
    >
      <p className="-mt-2 text-sm text-[var(--bos-text-2)]">
        Project {project.project_code} — {project.client_name}
        {project.client_company ? ` (${project.client_company})` : ""}
      </p>

      {step === 1 && (
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-medium text-[var(--bos-text-2)] uppercase tracking-wider">
              Contact Person
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Position / Title">
                <Input name="position" defaultValue={project.position ?? ""} />
              </Field>
              <Field label="Phone number" subtitle="with country code">
                <Input name="phone" defaultValue={project.phone ?? ""} />
              </Field>
              <Field label="Email address" subtitle="for invoices & updates">
                <Input
                  name="email"
                  type="email"
                  defaultValue={project.email ?? ""}
                />
              </Field>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-medium text-[var(--bos-text-2)] uppercase tracking-wider">
              Business Details
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Business name" subtitle="if different">
                <Input
                  name="business_name"
                  defaultValue={project.business_name ?? ""}
                />
              </Field>
              <Field label="Industry / Sector">
                <Input name="industry" defaultValue={project.industry ?? ""} />
              </Field>
              <Field label="Business address" subtitle="physical or postal">
                <Input name="address" defaultValue={project.address ?? ""} />
              </Field>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <CheckboxGroup
            name="system_types"
            options={SYSTEM_TYPES}
            selected={project.system_types}
          />
          <Field label="Other">
            <Input
              name="system_types_other"
              defaultValue={project.system_types_other ?? ""}
            />
          </Field>
        </div>
      )}

      {step === 3 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="What problem should the system solve?">
            <Textarea
              name="problem_statement"
              rows={4}
              defaultValue={project.problem_statement ?? ""}
            />
          </Field>
          <Field label="Main objectives">
            <Textarea
              name="main_objectives"
              rows={4}
              defaultValue={project.main_objectives ?? ""}
            />
          </Field>
        </div>
      )}

      {step === 4 && (
        <div className="flex flex-col gap-6">
          <Field label="Should the system work:">
            <RadioGroup
              name="connectivity"
              options={CONNECTIVITY_OPTIONS}
              selected={project.connectivity}
            />
          </Field>
          <Field label="Does it require synchronization between devices?">
            <RadioGroup
              name="needs_sync"
              options={[
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
              ]}
              selected={
                project.needs_sync === null
                  ? null
                  : project.needs_sync
                    ? "yes"
                    : "no"
              }
            />
          </Field>
        </div>
      )}

      {step === 5 && (
        <div className="flex flex-col gap-6">
          <Field label="Which database do you need?">
            <RadioGroup
              name="database_type"
              options={DATABASE_TYPE_OPTIONS}
              selected={project.database_type}
            />
          </Field>
          <Field label="Estimated number of records">
            <RadioGroup
              name="record_volume"
              options={RECORD_VOLUME_OPTIONS}
              selected={project.record_volume}
            />
          </Field>
        </div>
      )}

      {step === 6 && (
        <div className="flex flex-col gap-4">
          <CheckboxGroup
            name="platforms"
            options={PLATFORMS}
            selected={project.platforms}
          />
          <Field label="Other">
            <Input
              name="platforms_other"
              defaultValue={project.platforms_other ?? ""}
            />
          </Field>
        </div>
      )}

      {step === 7 && (
        <div className="flex flex-col gap-6">
          {FEATURE_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-3">
              <h3 className="text-sm font-medium text-[var(--bos-text-2)]">
                {group.title}
              </h3>
              <CheckboxGroup
                name="features"
                options={group.items}
                selected={project.features}
              />
            </div>
          ))}
          <Field label="Other">
            <Input
              name="features_other"
              defaultValue={project.features_other ?? ""}
            />
          </Field>
        </div>
      )}

      {step === 8 && (
        <div className="flex flex-col gap-6">
          <Field label="Expected number of users">
            <RadioGroup
              name="expected_users"
              options={EXPECTED_USERS_OPTIONS}
              selected={project.expected_users}
            />
          </Field>
          <Field label="How many administrators?">
            <Input
              name="admin_count"
              type="number"
              defaultValue={project.admin_count ?? ""}
              className="w-32"
            />
          </Field>
        </div>
      )}

      {step === 9 && (
        <div className="flex flex-col gap-6">
          <Field label="Expected completion date">
            <Input
              name="expected_completion"
              type="date"
              defaultValue={project.expected_completion ?? ""}
              className="w-56"
            />
          </Field>
          <Field label="Budget range">
            <RadioGroup
              name="budget_range"
              options={BUDGET_RANGE_OPTIONS}
              selected={project.budget_range}
            />
          </Field>
          <Field label="Priority">
            <RadioGroup
              name="priority"
              options={PRIORITY_OPTIONS}
              selected={project.priority}
            />
          </Field>
        </div>
      )}

      {step === 10 && (
        <Field label="Anything else we should know">
          <Textarea
            name="additional_requirements"
            rows={5}
            defaultValue={project.additional_requirements ?? ""}
          />
        </Field>
      )}

      {step === 11 && (
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Phase 1 — UI/UX Design">
              <Input
                name="phase1_price"
                type="number"
                defaultValue={project.phase1_price ?? ""}
              />
            </Field>
            <Field label="Phase 2 — Frontend">
              <Input
                name="phase2_price"
                type="number"
                defaultValue={project.phase2_price ?? ""}
              />
            </Field>
            <Field label="Phase 3 — Backend">
              <Input
                name="phase3_price"
                type="number"
                defaultValue={project.phase3_price ?? ""}
              />
            </Field>
          </div>

          <ExtrasEditor initialItems={project.extra_items} />

          <Field label="Payment will be made via">
            <RadioGroup
              name="payment_method"
              options={[
                { value: "bank", label: "Bank Account" },
                { value: "cash", label: "Cash" },
              ]}
              selected={project.payment_method}
            />
          </Field>
        </div>
      )}

      {step === 12 && (
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <p>
              <span className="text-[var(--bos-text-2)]">System type: </span>
              {labelsFor(SYSTEM_TYPES, project.system_types).join(", ") || "—"}
            </p>
            <p>
              <span className="text-[var(--bos-text-2)]">Platforms: </span>
              {labelsFor(PLATFORMS, project.platforms).join(", ") || "—"}
            </p>
            <p>
              <span className="text-[var(--bos-text-2)]">Connectivity: </span>
              {labelFor(CONNECTIVITY_OPTIONS, project.connectivity)}
            </p>
            <p>
              <span className="text-[var(--bos-text-2)]">Database: </span>
              {labelFor(DATABASE_TYPE_OPTIONS, project.database_type)} ·{" "}
              {labelFor(RECORD_VOLUME_OPTIONS, project.record_volume)}
            </p>
            <p className="sm:col-span-2">
              <span className="text-[var(--bos-text-2)]">Features: </span>
              {labelsFor(ALL_FEATURES, project.features).join(", ") || "—"}
            </p>
            <p>
              <span className="text-[var(--bos-text-2)]">Users: </span>
              {labelFor(EXPECTED_USERS_OPTIONS, project.expected_users)}
            </p>
            <p>
              <span className="text-[var(--bos-text-2)]">Budget: </span>
              {labelFor(BUDGET_RANGE_OPTIONS, project.budget_range)} ·{" "}
              {labelFor(PRIORITY_OPTIONS, project.priority)}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--bos-border)] p-4 text-sm">
            <p className="font-medium text-[var(--bos-text)]">Pricing</p>
            <p className="text-[var(--bos-text-2)]">
              Phase 1 (UI/UX): {project.phase1_price ?? "—"}
            </p>
            <p className="text-[var(--bos-text-2)]">
              Phase 2 (Frontend): {project.phase2_price ?? "—"}
            </p>
            <p className="text-[var(--bos-text-2)]">
              Phase 3 (Backend): {project.phase3_price ?? "—"}
            </p>
            {project.extra_items.length > 0 && (
              <p className="mt-2 text-[var(--bos-text-2)]">
                Extras:{" "}
                {project.extra_items
                  .map((item) => `${item.name} (${item.price})`)
                  .join(", ")}
              </p>
            )}
          </div>

          {hasInvoice ? (
            <Button href={`/admin/projects/${projectId}/invoice`} className="w-fit">
              View Invoice
            </Button>
          ) : (
            <form action={generateInvoice.bind(null, projectId)}>
              <Button type="submit" className="w-fit">
                Generate Phase 1 Invoice
              </Button>
            </form>
          )}

          <Link
            href={`/admin/projects/${projectId}/step/11`}
            className="w-fit text-sm text-[var(--bos-primary)] hover:underline"
          >
            Back
          </Link>
        </div>
      )}
    </StepShell>
  );
}
