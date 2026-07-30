import { MessageCircle, Users, Pause } from "lucide-react";
import { verifySession } from "@/lib/dal";
import sql from "@/lib/db";
import { StatCard } from "@/components/bos/stat-card";
import { ContactsTable, type ContactRow } from "./contacts-table";

export default async function AiAnalysisPage() {
  await verifySession();

  const contacts = await sql<ContactRow[]>`
    SELECT c.id, c.wa_phone_number, c.display_name, c.status,
           m.body AS last_message, m.created_at AS last_message_at
    FROM whatsapp_contacts c
    LEFT JOIN LATERAL (
      SELECT body, created_at FROM whatsapp_messages
      WHERE contact_id = c.id ORDER BY created_at DESC LIMIT 1
    ) m ON true
    ORDER BY m.created_at DESC NULLS LAST
  `;

  const activeCount = contacts.filter((c) => c.status !== "paused").length;
  const pausedCount = contacts.filter((c) => c.status === "paused").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--bos-text)]">
          AI Analysis
        </h1>
        <p className="mt-1 text-sm text-[var(--bos-text-2)]">
          Conversations your WhatsApp AI agent is handling with clients and prospects.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Conversations" value={String(contacts.length)} icon={MessageCircle} />
        <StatCard label="AI Active" value={String(activeCount)} icon={Users} />
        <StatCard label="Paused (manual)" value={String(pausedCount)} icon={Pause} />
      </div>

      <ContactsTable contacts={contacts} />
    </div>
  );
}
