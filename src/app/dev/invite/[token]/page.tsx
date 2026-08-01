import sql from "@/lib/db";
import { DevRegisterForm } from "./dev-register-form";

export default async function DevInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const rows = await sql<{ id: number; name: string; email: string; status: string }[]>`
    SELECT id, name, email, status FROM developers WHERE invite_token = ${token} LIMIT 1
  `;
  const dev = rows[0];

  if (!dev) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f4f5] px-4">
        <div className="w-full max-w-md rounded-3xl border border-[var(--bos-border)] bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-gray-900">
            Invitation not found
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            This invitation link is invalid or has already been used.
          </p>
        </div>
      </main>
    );
  }

  if (dev.status !== "invited") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f4f5] px-4">
        <div className="w-full max-w-md rounded-3xl border border-[var(--bos-border)] bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-gray-900">
            Invitation already used
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            This invite has already been accepted. You can sign in directly.
          </p>
        </div>
      </main>
    );
  }

  return <DevRegisterForm token={token} name={dev.name} email={dev.email} />;
}
