"use client";

import { useActionState } from "react";
import Image from "next/image";
import { Button } from "@/components/bos/button";
import { Input, Label } from "@/components/bos/input";
import { login, type LoginState } from "@/app/admin/actions";

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    undefined
  );

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#020617] px-4">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute -left-24 -top-32 h-[420px] w-[420px] rounded-full bg-blue-600/40 blur-[120px]" />
        <div className="animate-float absolute -right-20 top-10 h-[380px] w-[380px] rounded-full bg-cyan-400/30 blur-[120px]" />
        <div className="animate-float-slow absolute bottom-[-15%] left-1/4 h-[460px] w-[460px] rounded-full bg-indigo-600/30 blur-[130px]" />
        <div className="animate-float absolute -bottom-24 -right-10 h-[360px] w-[360px] rounded-full bg-sky-500/25 blur-[110px]" />
        <div className="bg-noise absolute inset-0 opacity-[0.05] mix-blend-overlay" />
      </div>

      <div className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-white/[0.06] p-8 shadow-[0_0_80px_-20px_rgba(37,99,235,0.45)] backdrop-blur-2xl">
        <div className="flex items-center gap-2.5">
          <Image
            src="/brand/logo.png"
            alt="Rexalab"
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg"
          />
          <span className="text-lg font-bold text-white">Rexalab</span>
        </div>

        <h1 className="mt-6 text-xl font-semibold text-white">Sign in</h1>
        <p className="mt-1 text-sm text-white/60">Business Operating System</p>

        <form action={formAction} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email" className="text-white/80">
              Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
              className="border-white/15 bg-white/5 text-white placeholder:text-white/40"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password" className="text-white/80">
              Password
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="border-white/15 bg-white/5 text-white placeholder:text-white/40"
            />
          </div>

          {state?.error && (
            <p className="text-sm text-red-400">{state.error}</p>
          )}

          <Button type="submit" disabled={pending} className="mt-2 w-full">
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </div>
    </main>
  );
}
