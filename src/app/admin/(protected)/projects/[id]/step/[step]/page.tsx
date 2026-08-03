import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { User, Cpu, Users, FileText, ReceiptText } from "lucide-react";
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
  DEFAULT_PHASE_TITLES,
  phaseTitle,
  labelFor,
  labelsFor,
  asArray,
  type Project,
} from "@/app/admin/(protected)/projects/constants";

const PHASE_ROWS = [
  { n: 1, titleKey: "phase1_title", priceKey: "phase1_price" },
  { n: 2, titleKey: "phase2_title", priceKey: "phase2_price" },
  { n: 3, titleKey: "phase3_title", priceKey: "phase3_price" },
] as const;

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

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
      <span className="text-xs text-[var(--bos-text-2)]">{label}</span>
      <span className="text-sm text-[var(--bos-text)]">{value || "—"}</span>
    </div>
  );
}

function SummaryCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[var(--bos-border)] bg-[var(--bos-card)]/60 p-5">
      <div className="flex items-center gap-2.5 border-b border-[var(--bos-border)] pb-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bos-primary)]/10 text-[var(--bos-primary)]">
          {icon}
        </span>
        <h3 className="text-sm font-semibold text-[var(--bos-text)]">{title}</h3>
      </div>
      <div className="mt-3 divide-y divide-[var(--bos-border)]/60">{children}</div>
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

  const phasePrices = [project.phase1_price, project.phase2_price, project.phase3_price]
    .filter(Boolean)
    .map(Number);
  const grandTotal =
    phasePrices.reduce((sum, price) => sum + price, 0) +
    project.extra_items.reduce((sum, item) => sum + item.price, 0);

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
          <div>
            <h3 className="text-sm font-medium text-[var(--bos-text-2)] uppercase tracking-wider">
              Phases
            </h3>
            <p className="mt-1 text-sm text-[var(--bos-text-2)]">
              Choose a phase type (1, 2 or 3), name each phase, and set its
              price. Leave the price empty to skip that phase.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {PHASE_ROWS.map(({ n, titleKey, priceKey }) => {
              const title =
                project[titleKey] ?? DEFAULT_PHASE_TITLES[n];
              return (
                <div
                  key={n}
                  className="flex flex-col gap-4 rounded-xl border border-[var(--bos-border)] p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3 sm:w-44 sm:shrink-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bos-primary)]/10 text-sm font-semibold text-[var(--bos-primary)]">
                      {n}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[var(--bos-text)]">
                        Phase {n}
                      </p>
                      <p className="text-xs text-[var(--bos-text-2)]">
                        {DEFAULT_PHASE_TITLES[n]}
                      </p>
                    </div>
                  </div>

                  <Field label="Phase title" subtitle="editable">
                    <Input
                      name={titleKey}
                      defaultValue={title}
                      placeholder={DEFAULT_PHASE_TITLES[n]}
                    />
                  </Field>

                  <Field label="Price (TZS)">
                    <Input
                      name={priceKey}
                      type="number"
                      defaultValue={project[priceKey] ?? ""}
                      className="sm:w-40"
                    />
                  </Field>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium text-[var(--bos-text-2)] uppercase tracking-wider">
              Initial Costs
            </h3>
            <ExtrasEditor initialItems={project.extra_items} />
          </div>
        </div>
      )}

      {step === 12 && (
        <div className="flex flex-col gap-6">
          <div className="rounded-2xl border border-[var(--bos-border)] bg-[var(--bos-bg)]/50 p-5">
            <p className="text-xs text-[var(--bos-text-2)]">
              Project {project.project_code} — {project.client_name}
              {project.client_company ? ` (${project.client_company})` : ""}
            </p>
            <p className="mt-1 text-lg font-semibold text-[var(--bos-text)]">
              Summary & Invoice
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SummaryCard title="Client Information" icon={<User className="h-4 w-4" />}>
              <SummaryRow label="Contact person" value={project.client_name} />
              <SummaryRow label="Position / Title" value={project.position ?? ""} />
              <SummaryRow
                label="Business name"
                value={project.business_name ?? ""}
              />
              <SummaryRow label="Industry / Sector" value={project.industry ?? ""} />
              <SummaryRow label="Address" value={project.address ?? ""} />
              <SummaryRow label="Phone" value={project.phone ?? ""} />
              <SummaryRow label="Email" value={project.email ?? ""} />
            </SummaryCard>

            <SummaryCard title="System & Purpose" icon={<Cpu className="h-4 w-4" />}>
              <SummaryRow
                label="System type"
                value={labelsFor(SYSTEM_TYPES, project.system_types).join(", ")}
              />
              <SummaryRow
                label="Purpose — problem"
                value={project.problem_statement ?? ""}
              />
              <SummaryRow
                label="Purpose — objectives"
                value={project.main_objectives ?? ""}
              />
              <SummaryRow
                label="Connectivity"
                value={
                  labelFor(CONNECTIVITY_OPTIONS, project.connectivity) +
                  (project.needs_sync ? " · Syncs between devices" : "")
                }
              />
              <SummaryRow
                label="Database"
                value={`${labelFor(DATABASE_TYPE_OPTIONS, project.database_type)} · ${labelFor(RECORD_VOLUME_OPTIONS, project.record_volume)}`}
              />
              <SummaryRow
                label="Platforms"
                value={labelsFor(PLATFORMS, project.platforms).join(", ")}
              />
            </SummaryCard>

            <SummaryCard title="Features & Users" icon={<Users className="h-4 w-4" />}>
              <SummaryRow
                label="Features"
                value={labelsFor(ALL_FEATURES, project.features).join(", ")}
              />
              <SummaryRow
                label="Expected users"
                value={labelFor(EXPECTED_USERS_OPTIONS, project.expected_users)}
              />
              <SummaryRow
                label="Administrators"
                value={project.admin_count ? String(project.admin_count) : ""}
              />
              <SummaryRow
                label="Expected completion"
                value={
                  project.expected_completion
                    ? new Date(project.expected_completion).toLocaleDateString(
                        "en-GB",
                        { day: "numeric", month: "short", year: "numeric" }
                      )
                    : ""
                }
              />
              <SummaryRow
                label="Budget range"
                value={labelFor(BUDGET_RANGE_OPTIONS, project.budget_range)}
              />
              <SummaryRow
                label="Priority"
                value={labelFor(PRIORITY_OPTIONS, project.priority)}
              />
            </SummaryCard>

            <SummaryCard
              title="Additional Requirements"
              icon={<FileText className="h-4 w-4" />}
            >
              <SummaryRow
                label="Anything else we should know"
                value={project.additional_requirements ?? ""}
              />
            </SummaryCard>
          </div>

          <div className="rounded-2xl border border-[var(--bos-border)] bg-[var(--bos-card)]/60 p-5">
            <div className="flex items-center gap-2.5 border-b border-[var(--bos-border)] pb-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bos-primary)]/10 text-[var(--bos-primary)]">
                <ReceiptText className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-semibold text-[var(--bos-text)]">
                Pricing
              </h3>
            </div>

            <div className="mt-3 flex flex-col gap-2">
              {[1, 2, 3].map((phase) => {
                const price =
                  project[
                    (phase === 1 ? "phase1_price"
                    : phase === 2 ? "phase2_price"
                    : "phase3_price") as "phase1_price" | "phase2_price" | "phase3_price"
                  ];
                if (!price) return null;
                return (
                  <div
                    key={phase}
                    className="flex items-center justify-between rounded-xl border border-[var(--bos-border)] bg-[var(--bos-bg)]/50 px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bos-primary)]/10 text-xs font-semibold text-[var(--bos-primary)]">
                        {phase}
                      </span>
                      <span className="text-[var(--bos-text)]">
                        {phaseTitle(phase, project)}
                      </span>
                    </div>
                    <span className="font-medium text-[var(--bos-text)]">
                      {Number(price).toLocaleString()}
                    </span>
                  </div>
                );
              })}

              {project.extra_items.length > 0 && (
                <div className="mt-1">
                  <p className="text-xs font-medium text-[var(--bos-text-2)] uppercase tracking-wider">
                    Initial Costs
                  </p>
                  <div className="mt-2 flex flex-col gap-2">
                    {project.extra_items.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-xl border border-[var(--bos-border)] bg-[var(--bos-bg)]/50 px-4 py-2.5 text-sm"
                      >
                        <span className="text-[var(--bos-text)]">{item.name}</span>
                        <span className="font-medium text-[var(--bos-text)]">
                          {item.price.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-2 flex items-center justify-between rounded-xl bg-[var(--bos-primary)]/10 px-4 py-3.5">
                <span className="text-sm font-semibold text-[var(--bos-primary)]">
                  Total
                </span>
                <span className="text-lg font-bold text-[var(--bos-primary)]">
                  TZS {grandTotal.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {hasInvoice ? (
              <>
                <Button
                  href={`/admin/projects/${projectId}/invoice`}
                  className="w-fit"
                >
                  View Invoice
                </Button>
                <Button
                  href="/admin/projects"
                  variant="secondary"
                  className="w-fit"
                >
                  Finish
                </Button>
              </>
            ) : (
              <form action={generateInvoice.bind(null, projectId)}>
                <Button type="submit" className="w-fit">
                  Generate Invoice
                </Button>
              </form>
            )}
          </div>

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
