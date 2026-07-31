import Link from "next/link";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { ProjectsTable, type ProjectRow } from "./projects-table";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ client_id?: string }>;
}) {
  await verifySession();
  const { client_id } = await searchParams;
  const clientId = client_id ? Number(client_id) : undefined;

  const [projects, filterClient] = await Promise.all([
    sql<ProjectRow[]>`
      SELECT p.id, p.project_code, p.status, p.current_step, p.updated_at,
             c.name AS client_name, c.company AS client_company
      FROM projects p
      JOIN clients c ON c.id = p.client_id
      ${clientId ? sql`WHERE p.client_id = ${clientId}` : sql``}
      ORDER BY p.updated_at DESC
    `,
    clientId
      ? sql<{ name: string }[]>`SELECT name FROM clients WHERE id = ${clientId}`
      : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Projects
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Project discovery forms, pricing and quotes per client.
        </p>
      </div>

      {clientId && (
        <div className="flex items-center gap-2 text-sm text-[var(--bos-text-2)]">
          <span>
            Filtered by{" "}
            <span className="font-medium text-[var(--bos-text)]">
              {filterClient[0]?.name ?? `client #${clientId}`}
            </span>
          </span>
          <Link href="/admin/projects" className="text-[var(--bos-primary)] hover:underline">
            Clear
          </Link>
        </div>
      )}

      <ProjectsTable projects={projects} />
    </div>
  );
}
