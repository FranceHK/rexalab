import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import sql from "@/lib/db";
import { sendWhatsappMessage } from "@/lib/whatsapp";
import { generateAgentReply } from "@/lib/whatsapp-agent";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(challenge ?? "", { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

function isValidSignature(rawBody: string, signatureHeader: string | null): boolean {
  const appSecret = process.env.WHATSAPP_APP_SECRET;
  if (!appSecret || !signatureHeader) return false;

  const expected = createHmac("sha256", appSecret).update(rawBody).digest("hex");
  const provided = signatureHeader.replace("sha256=", "");

  const expectedBuf = Buffer.from(expected, "hex");
  const providedBuf = Buffer.from(provided, "hex");
  if (expectedBuf.length !== providedBuf.length) return false;

  return timingSafeEqual(expectedBuf, providedBuf);
}

type WhatsappWebhookPayload = {
  entry?: {
    changes?: {
      value?: {
        contacts?: { profile?: { name?: string }; wa_id?: string }[];
        messages?: {
          from?: string;
          id?: string;
          text?: { body?: string };
          type?: string;
        }[];
      };
    }[];
  }[];
};

export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  if (!isValidSignature(rawBody, req.headers.get("x-hub-signature-256"))) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  const payload: WhatsappWebhookPayload = JSON.parse(rawBody);

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value;
      const message = value?.messages?.[0];
      if (!message || message.type !== "text" || !message.text?.body) continue;

      const waId = message.from!;
      const displayName = value?.contacts?.[0]?.profile?.name ?? null;

      const [contact] = await sql<
        { id: number; display_name: string | null; project_id: number | null; status: string }[]
      >`
        INSERT INTO whatsapp_contacts (wa_phone_number, display_name)
        VALUES (${waId}, ${displayName})
        ON CONFLICT (wa_phone_number) DO UPDATE SET
          display_name = COALESCE(whatsapp_contacts.display_name, EXCLUDED.display_name)
        RETURNING id, display_name, project_id, status
      `;

      await sql`
        INSERT INTO whatsapp_messages (contact_id, direction, body, wa_message_id, ai_generated)
        VALUES (${contact.id}, 'in', ${message.text.body}, ${message.id ?? null}, false)
      `;

      if (contact.status === "paused") continue;

      const history = await sql<{ direction: "in" | "out"; body: string }[]>`
        SELECT direction, body FROM whatsapp_messages
        WHERE contact_id = ${contact.id}
        ORDER BY created_at ASC
      `;

      const reply = await generateAgentReply(contact, history);

      await sql`
        INSERT INTO whatsapp_messages (contact_id, direction, body, ai_generated, agreed_terms)
        VALUES (${contact.id}, 'out', ${reply.text}, true, ${reply.agreedTerms ? sql.json(reply.agreedTerms) : null})
      `;

      await sendWhatsappMessage(waId, reply.text);
    }
  }

  return NextResponse.json({ received: true });
}
