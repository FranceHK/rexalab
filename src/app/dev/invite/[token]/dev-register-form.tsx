"use client";

import { useActionState } from "react";
import Image from "next/image";
import { registerDeveloper } from "../../actions";

export function DevRegisterForm({
  token,
  name,
  email,
}: {
  token: string;
  name: string;
  email: string;
}) {
  const [state, formAction, pending] = useActionState(registerDeveloper, undefined);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f4f5] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[var(--bos-border)] bg-white p-8 shadow-sm sm:p-10">
        <div className="flex items-center gap-3">
          <Image
            src="/brand/logo.png"
            alt="Rexalab"
            width={40}
            height={40}
            className="h-10 w-10 rounded-lg"
          />
          <div>
            <span className="text-lg font-bold text-gray-900">Rexalab</span>
            <p className="text-xs text-gray-500">Developer Onboarding</p>
          </div>
        </div>

        <h1 className="mt-8 text-2xl font-semibold text-gray-900">
          Set up your account
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          You have been invited to join the Rexalab team. Create your password
          to get started.
        </p>

        <form action={formAction} className="mt-8 flex flex-col gap-5">
          <input type="hidden" name="token" value={token} />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Full name
            </label>
            <input
              name="name"
              defaultValue={name}
              required
              className="h-11 w-full rounded-xl border border-[var(--bos-border)] bg-white px-3 text-sm outline-none focus:border-[var(--bos-primary)]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input
              value={email}
              readOnly
              className="h-11 w-full cursor-not-allowed rounded-xl border border-[var(--bos-border)] bg-gray-50 px-3 text-sm text-gray-500 outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              className="h-11 w-full rounded-xl border border-[var(--bos-border)] bg-white px-3 text-sm outline-none focus:border-[var(--bos-primary)]"
            />
          </div>

          {state?.error && (
            <p className="text-sm text-red-600">{state.error}</p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 h-11 w-full rounded-xl bg-[#0F766E] text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {pending ? "Creating account…" : "Create account & sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
