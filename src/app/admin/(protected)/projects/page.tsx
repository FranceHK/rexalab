import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { ProjectsTable, type ProjectRow } from "./projects-table";

export default async function ProjectsPage() {
  await verifySession();

  const projects = await sql<ProjectRow[]>`
    SELECT p.id, p.project_code, p.status, p.current_step, p.updated_at,
           c.name AS client_name, c.company AS client_company
    FROM projects p
    JOIN clients c ON c.id = p.client_id
    ORDER BY p.updated_at DESC
  `;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          Requirements Forms / Projects
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Project discovery forms, pricing and quotes per client.
        </p>
      </div>

      <ProjectsTable projects={projects} />
    </div>
  );
}
