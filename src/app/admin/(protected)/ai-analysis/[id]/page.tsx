import { notFound } from "next/navigation";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { Card } from "@/components/bos/card";
import { Badge } from "@/components/bos/badge";
import { Button } from "@/components/bos/button";
import { cn } from "@/lib/utils";
import { toggleContactStatus, linkContactToProject } from "../actions";
import { generateInvoiceForPhase } from "@/app/admin/(protected)/projects/actions";

type Contact = {
  id: number;
  wa_phone_number: string;
  display_name: string | null;
  status: string;
  project_id: number | null;
};

type Message = {
  id: number;
  direction: "in" | "out";
  body: string;
  ai_generated: boolean;
  agreed_terms: { phase?: number; price?: number; scope_summary?: string } | null;
  created_at: string;
};

export default async function ContactThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await verifySession();
  const { id } = await params;
  const contactId = Number(id);

  const contactRows = await sql<Contact[]>`
    SELECT id, wa_phone_number, display_name, status, project_id
    FROM whatsapp_contacts WHERE id = ${contactId}
  `;
  const contact = contactRows[0];
  if (!contact) notFound();

  const messages = await sql<Message[]>`
    SELECT id, direction, body, ai_generated, agreed_terms, created_at
    FROM whatsapp_messages WHERE contact_id = ${contactId}
    ORDER BY created_at ASC
  `;

  const latestAgreement = [...messages].reverse().find((m) => m.agreed_terms);
  const isPaused = contact.status === "paused";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
            {contact.display_name ?? contact.wa_phone_number}
          </h1>
          <p className="mt-1 text-sm text-[var(--bos-text-2)]">
            {contact.wa_phone_number}
          </p>
        </div>
        <form action={toggleContactStatus}>
          <input type="hidden" name="contact_id" value={contact.id} />
          <input type="hidden" name="next_status" value={isPaused ? "active" : "paused"} />
          <Button type="submit" variant={isPaused ? "primary" : "outline"} size="sm">
            {isPaused ? "Resume AI" : "Pause AI (take over manually)"}
          </Button>
        </form>
      </div>

      {!contact.project_id && (
        <Card className="p-4">
          <p className="text-sm font-medium text-[var(--bos-text)]">
            Not linked to a project yet
          </p>
          <p className="mt-1 text-xs text-[var(--bos-text-2)]">
            Link this contact to an existing project so the AI can quote real phase pricing.
          </p>
          <form action={linkContactToProject} className="mt-3 flex items-center gap-2">
            <input type="hidden" name="contact_id" value={contact.id} />
            <input
              type="number"
              name="project_id"
              placeholder="Project ID"
              required
              className="h-9 w-32 rounded-lg border border-[var(--bos-border)] bg-[var(--bos-card)] px-3 text-sm text-[var(--bos-text)]"
            />
            <Button type="submit" variant="outline" size="sm">
              Link
            </Button>
          </form>
        </Card>
      )}

      {latestAgreement?.agreed_terms && (
        <Card className="flex items-center justify-between p-4">
          <div>
            <p className="text-sm font-medium text-[var(--bos-text)]">
              Agreement recorded — Phase {latestAgreement.agreed_terms.phase}
            </p>
            <p className="mt-1 text-xs text-[var(--bos-text-2)]">
              TZS {latestAgreement.agreed_terms.price?.toLocaleString()} ·{" "}
              {latestAgreement.agreed_terms.scope_summary}
            </p>
          </div>
          {contact.project_id && latestAgreement.agreed_terms.phase && (
            <form
              action={generateInvoiceForPhase.bind(
                null,
                contact.project_id,
                latestAgreement.agreed_terms.phase
              )}
            >
              <Button type="submit" size="sm">
                Generate Invoice
              </Button>
            </form>
          )}
        </Card>
      )}

      <Card className="flex flex-col gap-3 p-4">
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-[var(--bos-text-2)]">
            No messages yet.
          </p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              "flex flex-col gap-1 rounded-2xl px-4 py-2.5 text-sm",
              m.direction === "out"
                ? "ml-auto max-w-md bg-[var(--bos-primary)]/10 text-[var(--bos-text)]"
                : "mr-auto max-w-md bg-[var(--bos-border)]/40 text-[var(--bos-text)]"
            )}
          >
            <p>{m.body}</p>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-[var(--bos-text-2)]">
                {new Date(m.created_at).toLocaleString("en-GB", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              {m.ai_generated && (
                <Badge variant="info" className="px-1.5 py-0 text-[10px]">
                  AI
                </Badge>
              )}
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
