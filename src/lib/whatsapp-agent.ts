import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import sql from "@/lib/db";
import { services } from "@/data/services";
import { processSteps } from "@/data/process";

const MODEL = "claude-sonnet-5";
const HISTORY_LIMIT = 20;

type Contact = {
  id: number;
  display_name: string | null;
  project_id: number | null;
};

type ProjectPricing = {
  phase1_price: string | null;
  phase2_price: string | null;
  phase3_price: string | null;
};

type HistoryMessage = {
  direction: "in" | "out";
  body: string;
};

export type AgreedTerms = {
  phase: number;
  price: number;
  scope_summary: string;
};

export type AgentReply = {
  text: string;
  agreedTerms: AgreedTerms | null;
};

const RECORD_AGREEMENT_TOOL: Anthropic.Tool = {
  name: "record_agreement",
  description:
    "Call this only once the client has clearly agreed to a specific phase, price, and scope for their project. Do not call it for general discussion, questions, or partial agreement.",
  input_schema: {
    type: "object",
    properties: {
      phase: { type: "number", description: "Which phase was agreed (1, 2, or 3)" },
      price: { type: "number", description: "Agreed price in TZS" },
      scope_summary: { type: "string", description: "Short summary of what was agreed" },
    },
    required: ["phase", "price", "scope_summary"],
  },
};

async function buildSystemPrompt(contact: Contact): Promise<string> {
  const maxDiscountPercent = Number(process.env.MAX_DISCOUNT_PERCENT ?? 10);

  const servicesText = services
    .map((s) => `- ${s.title}: ${s.description}`)
    .join("\n");
  const processText = processSteps
    .map((p) => `${p.step}. ${p.title} — ${p.description}`)
    .join("\n");

  let pricingText = "No project is linked to this contact yet.";
  if (contact.project_id) {
    const rows = await sql<ProjectPricing[]>`
      SELECT phase1_price, phase2_price, phase3_price
      FROM projects WHERE id = ${contact.project_id}
    `;
    const project = rows[0];
    if (project) {
      pricingText = [
        project.phase1_price ? `Phase 1 (UI/UX Design): TZS ${project.phase1_price}` : null,
        project.phase2_price ? `Phase 2 (Frontend Development): TZS ${project.phase2_price}` : null,
        project.phase3_price ? `Phase 3 (Backend Development): TZS ${project.phase3_price}` : null,
      ]
        .filter(Boolean)
        .join("\n");
    }
  }

  return `You are the WhatsApp sales assistant for Rexalab Technologies Ltd, a Tanzanian software agency, chatting with ${contact.display_name ?? "a client"} on behalf of the Managing Director.

Services Rexalab offers:
${servicesText}

Rexalab's project process:
${processText}

Pricing already agreed for this contact's project (do not deviate from these unless negotiating within the discount ceiling below):
${pricingText}

Rules:
- You may discuss scope, timeline, and pricing freely using the figures above.
- You may offer a discount of up to ${maxDiscountPercent}% off a listed phase price if the client pushes back. Never discount more than that — if they want more, say you'll need to check with the team.
- Only call record_agreement once the client has clearly and explicitly agreed to a phase, price, and scope. Do not call it speculatively.
- Keep replies short and natural for WhatsApp — a few sentences, no markdown formatting.
- Never invent pricing for phases that have no listed price above; say you'll confirm and get back to them instead.`;
}

export async function generateAgentReply(
  contact: Contact,
  history: HistoryMessage[]
): Promise<AgentReply> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }

  const anthropic = new Anthropic({ apiKey });
  const systemPrompt = await buildSystemPrompt(contact);

  const messages: Anthropic.MessageParam[] = history
    .slice(-HISTORY_LIMIT)
    .map((m) => ({
      role: m.direction === "in" ? "user" : "assistant",
      content: m.body,
    }));

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: systemPrompt,
    tools: [RECORD_AGREEMENT_TOOL],
    messages,
  });

  let text = "";
  let agreedTerms: AgreedTerms | null = null;

  for (const block of response.content) {
    if (block.type === "text") {
      text += block.text;
    } else if (block.type === "tool_use" && block.name === "record_agreement") {
      agreedTerms = block.input as AgreedTerms;
    }
  }

  if (!text) {
    text = "Asante kwa ujumbe wako — nitawasiliana nawe hivi punde.";
  }

  return { text, agreedTerms };
}
