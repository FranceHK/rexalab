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
    <main className="relative flex min-h-screen items-center justify-start overflow-hidden bg-[#020617] px-6 py-12 sm:px-12 lg:px-24">
      <Image
        src="/developers-brainstorming-ideas-looking-code-computer-screens-asking-feedback-from-senior-developer-while-intern-joins-discussion-junior-programmers-collaborating-group-project.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-[#0F766E]/45 via-[#0F766E]/20 to-[#020617]/55"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-noise opacity-[0.05] mix-blend-overlay" />

      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-10 shadow-[0_0_100px_-20px_rgba(15,118,110,0.55)] backdrop-blur-2xl">
        <div className="flex items-center gap-3">
          <Image
            src="/brand/logo.png"
            alt="Rexalab"
            width={44}
            height={44}
            className="h-11 w-11 rounded-lg"
          />
          <span className="text-xl font-bold text-white">Rexalab</span>
        </div>

        <h1 className="mt-8 text-2xl font-semibold text-white">Sign in</h1>
        <p className="mt-1 text-sm text-white/60">Business Operating System</p>

        <form action={formAction} className="mt-8 flex flex-col gap-5">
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
              className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40"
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
              className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/40"
            />
          </div>

          {state?.error && (
            <p className="text-sm text-red-400">{state.error}</p>
          )}

          <Button
            type="submit"
            disabled={pending}
            size="lg"
            className="mt-2 w-full bg-[#0F766E] hover:bg-[#0F766E]/90"
          >
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </div>
    </main>
  );
}
