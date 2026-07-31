import "server-only";
import { Resend } from "resend";

const FROM = process.env.RESEND_FROM_EMAIL || "Rexalab <onboarding@resend.dev>";
const NOTIFY_TO = process.env.LEAD_NOTIFICATION_EMAIL || "francehk23@gmail.com";

type Lead = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  project_type?: string;
  message: string;
};

// Constructed lazily — `new Resend("")` throws synchronously, and we don't
// want a missing key (before the owner sets one up) to break the module.
function getResendClient() {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendLeadNotification(lead: Lead) {
  const resend = getResendClient();
  if (!resend) {
    console.warn("RESEND_API_KEY not set — skipping lead notification email");
    return;
  }
  return resend.emails.send({
    from: FROM,
    to: NOTIFY_TO,
    replyTo: lead.email,
    subject: `New lead from rexalab.com — ${lead.name}`,
    html: `
      <h2>New project inquiry</h2>
      <p><strong>Name:</strong> ${lead.name}</p>
      <p><strong>Email:</strong> ${lead.email}</p>
      ${lead.phone ? `<p><strong>Phone:</strong> ${lead.phone}</p>` : ""}
      ${lead.company ? `<p><strong>Company:</strong> ${lead.company}</p>` : ""}
      ${lead.project_type ? `<p><strong>Project type:</strong> ${lead.project_type}</p>` : ""}
      <p><strong>Message:</strong></p>
      <p>${lead.message.replace(/\n/g, "<br />")}</p>
    `,
  });
}

export async function sendLeadConfirmation(lead: Lead) {
  const resend = getResendClient();
  if (!resend) {
    console.warn("RESEND_API_KEY not set — skipping lead confirmation email");
    return;
  }
  return resend.emails.send({
    from: FROM,
    to: lead.email,
    subject: "We received your message — Rexalab Technologies",
    html: `
      <p>Hi ${lead.name},</p>
      <p>Thanks for reaching out to Rexalab — we've received your message and will get back to you within 1 business day.</p>
      <p>— Rexalab Technologies Ltd</p>
    `,
  });
}
