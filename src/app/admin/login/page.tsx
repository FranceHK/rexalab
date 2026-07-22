"use client";

import { useActionState } from "react";
import { Card } from "@/components/bos/card";
import { Button } from "@/components/bos/button";
import { Input, Label } from "@/components/bos/input";
import { login, type LoginState } from "@/app/admin/actions";

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    undefined
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bos-bg)] px-4">
      <Card className="w-full max-w-sm p-8">
        <div className="mb-6 flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bos-primary)] text-sm font-bold text-white">
          F
        </div>
        <h1 className="text-xl font-semibold text-[var(--bos-text)]">
          Sign in to FutureStack
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Business Operating System
        </p>

        <form action={formAction} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
            />
          </div>

          {state?.error && (
            <p className="text-sm text-[var(--bos-danger)]">{state.error}</p>
          )}

          <Button type="submit" disabled={pending} className="mt-2 w-full">
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
