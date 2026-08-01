"use client";

import { useState, useActionState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Mail, Lock, LifeBuoy } from "lucide-react";
import { Button } from "@/components/bos/button";
import { Input, Label } from "@/components/bos/input";
import { devLogin, contactAdmin, type DevLoginState } from "../actions";

export function DevLoginForm({ disabledNotice }: { disabledNotice: boolean }) {
  const [state, formAction, pending] = useActionState<DevLoginState, FormData>(
    devLogin,
    undefined
  );

  const [showContact, setShowContact] = useState(disabledNotice);
  const [contactState, contactAction, contactPending] = useActionState(
    contactAdmin,
    undefined
  );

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
            <p className="text-xs text-gray-500">Developer Portal</p>
          </div>
        </div>

        {disabledNotice && (
          <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            <p className="font-medium">Your account has been disabled.</p>
            <p className="mt-1 text-red-600">
              Contact the admin below to reactivate it.
            </p>
          </div>
        )}

        <h1 className="mt-8 text-2xl font-semibold text-gray-900">Sign in</h1>
        <p className="mt-1 text-sm text-gray-500">
          Log in to view your work, commit and messages.
        </p>

        <form action={formAction} className="mt-8 flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="username"
                placeholder="you@example.com"
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="pl-9"
              />
            </div>
          </div>

          {state?.error && !state.disabled && (
            <p className="text-sm text-red-600">{state.error}</p>
          )}
          {state?.disabled && (
            <p className="text-sm text-red-600">{state.error}</p>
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

        <div className="mt-6 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={() => setShowContact((v) => !v)}
            className="flex items-center gap-2 text-sm font-medium text-[#0F766E] hover:underline"
          >
            <LifeBuoy className="h-4 w-4" />
            Account issues? Contact the admin
          </button>

          {showContact && (
            <form action={contactAction} className="mt-4 flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="contact-email">Your email</Label>
                <Input id="contact-email" name="email" type="email" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="contact-body">Message</Label>
                <textarea
                  id="contact-body"
                  name="body"
                  required
                  rows={3}
                  placeholder="e.g. My account was disabled, please reactivate it."
                  className="w-full rounded-xl border border-[var(--bos-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--bos-primary)]"
                />
              </div>
              {contactState?.error && (
                <p className="text-sm text-red-600">{contactState.error}</p>
              )}
              {contactState?.ok && (
                <p className="text-sm font-medium text-green-600">
                  Message sent. The admin will get back to you.
                </p>
              )}
              <Button
                type="submit"
                variant="secondary"
                disabled={contactPending}
              >
                {contactPending ? "Sending…" : "Send message"}
              </Button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          <Link href="/" className="hover:text-[#0F766E]">
            rexalab.com
          </Link>
        </p>
      </div>
    </main>
  );
}
