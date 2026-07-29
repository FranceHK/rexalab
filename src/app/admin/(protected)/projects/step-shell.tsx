import Link from "next/link";
import { Card } from "@/components/bos/card";
import { Button } from "@/components/bos/button";
import { Check } from "lucide-react";
import { STEP_TITLES, TOTAL_STEPS } from "@/app/admin/(protected)/projects/constants";

function StepPill({
  n,
  title,
  state,
}: {
  n: number;
  title: string;
  state: "completed" | "current" | "upcoming";
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold " +
          (state === "completed"
            ? "bg-[var(--bos-primary)] text-[var(--bos-primary-fg)]"
            : state === "current"
              ? "border-2 border-[var(--bos-primary)] bg-[var(--bos-primary)]/10 text-[var(--bos-primary)]"
              : "border border-[var(--bos-border)] text-[var(--bos-text-2)]/50")
        }
      >
        {state === "completed" ? (
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        ) : (
          n
        )}
      </span>
      <span
        className={
          "hidden text-xs sm:inline " +
          (state === "current"
            ? "font-medium text-[var(--bos-primary)]"
            : state === "completed"
              ? "text-[var(--bos-text)]"
              : "text-[var(--bos-text-2)]/50")
        }
      >
        {title}
      </span>
    </div>
  );
}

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
      <div className="overflow-x-auto pb-2">
        <div className="flex items-center gap-1.5 min-w-max">
          {STEP_TITLES.map((title, i) => {
            const n = i + 1;
            const state =
              n < step ? "completed" : n === step ? "current" : "upcoming";
            const reachable = n <= maxStep;

            return (
              <div key={n} className="flex items-center gap-1.5">
                {i > 0 && (
                  <div
                    className={
                      "h-px w-4 sm:w-6 " +
                      (n <= step
                        ? "bg-[var(--bos-primary)]"
                        : "bg-[var(--bos-border)]")
                    }
                  />
                )}
                {reachable ? (
                  <Link
                    href={`/admin/projects/${projectId}/step/${n}`}
                    className="flex items-center gap-2"
                  >
                    <StepPill n={n} title={title} state={state} />
                  </Link>
                ) : (
                  <StepPill n={n} title={title} state={state} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-[var(--bos-border)] bg-[var(--bos-bg)]/50 px-6 py-4">
          <h1 className="text-lg font-semibold text-[var(--bos-text)]">
            Step {step} of {TOTAL_STEPS}: {STEP_TITLES[step - 1]}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--bos-text-2)]">
            Fill in the details below to continue.
          </p>
        </div>

        <div className="px-6 py-6">
          {action ? (
            <form action={action} className="flex flex-col gap-6">
              {children}
              <div className="flex items-center gap-3 pt-2">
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
            <div>{children}</div>
          )}
        </div>
      </Card>
    </div>
  );
}
