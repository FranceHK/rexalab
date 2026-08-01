import type { Metadata } from "next";
import { DevLoginForm } from "./dev-login-form";

export const metadata: Metadata = {
  title: "Developer Sign in — Rexalab",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function DevLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ disabled?: string }>;
}) {
  const { disabled } = await searchParams;

  return <DevLoginForm disabledNotice={disabled === "1"} />;
}
