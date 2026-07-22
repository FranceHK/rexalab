import Link from "next/link";
import { Card } from "@/components/bos/card";
import { Button } from "@/components/bos/button";
import { STEP_TITLES, TOTAL_STEPS } from "@/app/admin/(protected)/projects/constants";

export function StepShell({
  projectId,
  step,
  maxStep,
  action,
  submitLabel = "Continue",
  children,
}: {
  projectId: number;
  step: number;
  maxStep: number;
  action?: (formData: FormData) => void | Promise<void>;
  submitLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <ol className="flex flex-wrap gap-2 text-xs">
        {STEP_TITLES.map((title, i) => {
          const n = i + 1;
          const reachable = n <= maxStep;
          const isCurrent = n === step;
          const pill = (
            <span
              className={
                "block rounded-full border px-3 py-1 " +
                (isCurrent
                  ? "border-[var(--bos-primary)] bg-[var(--bos-primary)]/10 text-[var(--bos-primary)]"
                  : reachable
                    ? "border-[var(--bos-border)] text-[var(--bos-text-2)] hover:border-[var(--bos-primary)]/40"
                    : "border-[var(--bos-border)] text-[var(--bos-text-2)]/40")
              }
            >
              {n}. {title}
            </span>
          );
          return (
            <li key={n}>
              {reachable ? (
                <Link href={`/admin/projects/${projectId}/step/${n}`}>
                  {pill}
                </Link>
              ) : (
                pill
              )}
            </li>
          );
        })}
      </ol>

      <Card className="p-6">
        <h1 className="text-lg font-semibold text-[var(--bos-text)]">
          Step {step} of {TOTAL_STEPS}: {STEP_TITLES[step - 1]}
        </h1>

        {action ? (
          <form action={action} className="mt-6 flex flex-col gap-6">
            {children}
            <div className="flex items-center gap-3">
              {step > 1 && (
                <Button
                  href={`/admin/projects/${projectId}/step/${step - 1}`}
                  variant="outline"
                >
                  Back
                </Button>
              )}
              <Button type="submit">{submitLabel}</Button>
            </div>
          </form>
        ) : (
          <div className="mt-6">{children}</div>
        )}
      </Card>
    </div>
  );
}
