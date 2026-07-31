import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { createClient } from "./actions";
import { ClientsTable, type ClientRow } from "./clients-table";
import { ClientForm } from "./client-form";

export default async function ClientsPage() {
  await verifySession();
  const clients = await sql<ClientRow[]>`
    SELECT c.*, COUNT(p.id)::int AS project_count
    FROM clients c
    LEFT JOIN projects p ON p.client_id = c.id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
            Clients
          </h1>
          <p className="mt-1 text-sm text-[var(--bos-text-2)]">
            Clients Rexalab builds systems for.
          </p>
        </div>
        <ClientForm />
      </div>

      <ClientsTable clients={clients} />
    </div>
  );
}
