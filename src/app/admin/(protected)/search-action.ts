"use server";

import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";

export type SearchResultItem = {
  id: number;
  title: string;
  subtitle: string;
  href: string;
};

export type SearchResults = {
  clients: SearchResultItem[];
  projects: SearchResultItem[];
  invoices: SearchResultItem[];
};

const EMPTY_RESULTS: SearchResults = { clients: [], projects: [], invoices: [] };

export async function searchAdmin(query: string): Promise<SearchResults> {
  await verifySession();

  const term = query.trim();
  if (!term) return EMPTY_RESULTS;

  const like = `%${term}%`;

  const [clients, projects, invoices] = await Promise.all([
    sql<{ id: number; name: string; company: string | null }[]>`
      SELECT id, name, company FROM clients
      WHERE name ILIKE ${like} OR company ILIKE ${like}
         OR project ILIKE ${like} OR contact ILIKE ${like}
      ORDER BY created_at DESC
      LIMIT 5
    `,
    sql<
      {
        id: number;
        project_code: string | null;
        current_step: number;
        client_name: string;
        client_company: string | null;
      }[]
    >`
      SELECT p.id, p.project_code, p.current_step,
             c.name AS client_name, c.company AS client_company
      FROM projects p
      JOIN clients c ON c.id = p.client_id
      WHERE p.project_code ILIKE ${like} OR c.name ILIKE ${like} OR c.company ILIKE ${like}
      ORDER BY p.updated_at DESC
      LIMIT 5
    `,
    sql<
      {
        id: number;
        invoice_number: string;
        phase: number;
        project_id: number;
        client_name: string;
      }[]
    >`
      SELECT i.id, i.invoice_number, i.phase, i.project_id, c.name AS client_name
      FROM invoices i
      JOIN projects p ON p.id = i.project_id
      JOIN clients c ON c.id = p.client_id
      WHERE i.invoice_number ILIKE ${like} OR c.name ILIKE ${like}
         OR p.project_code ILIKE ${like} OR i.transaction_id ILIKE ${like}
         OR i.sender_name ILIKE ${like}
      ORDER BY i.issued_at DESC
      LIMIT 5
    `,
  ]);

  return {
    clients: clients.map((c) => ({
      id: c.id,
      title: c.name,
      subtitle: c.company ?? "Client",
      href: `/admin/clients/${c.id}/edit`,
    })),
    projects: projects.map((p) => ({
      id: p.id,
      title: p.project_code ?? `Project #${p.id}`,
      subtitle: p.client_company ? `${p.client_name} · ${p.client_company}` : p.client_name,
      href: `/admin/projects/${p.id}/step/${p.current_step}`,
    })),
    invoices: invoices.map((i) => ({
      id: i.id,
      title: i.invoice_number,
      subtitle: i.client_name,
      href: `/admin/projects/${i.project_id}/invoice?phase=${i.phase}`,
    })),
  };
}
