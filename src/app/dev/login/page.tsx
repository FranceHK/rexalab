import { DevLoginForm } from "./dev-login-form";

export default async function DevLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ disabled?: string }>;
}) {
  const { disabled } = await searchParams;

  return <DevLoginForm disabledNotice={disabled === "1"} />;
}
