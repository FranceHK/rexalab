import "server-only";
import { Resend } from "resend";

const FROM = process.env.RESEND_FROM_EMAIL || "Rexalab <onboarding@resend.dev>";
const NOTIFY_TO = process.env.LEAD_NOTIFICATION_EMAIL || "francehk23@gmail.com";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rexalab.com";
const LOGO_URL = `${SITE_URL}/brand/logo.png`;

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

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function emailLayout(bodyHtml: string) {
  return `
    <div style="background:#f4f4f5;padding:32px 16px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e4e7;">
        <tr>
          <td style="height:4px;background:#0F766E;line-height:0;font-size:0;">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:28px 32px 0;">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="vertical-align:middle;padding-right:10px;">
                  <img src="${LOGO_URL}" alt="Rexalab" width="32" height="32" style="display:block;border-radius:6px;" />
                </td>
                <td style="vertical-align:middle;font-size:16px;font-weight:700;color:#0f172a;">
                  Rexalab
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 32px 32px;color:#27272a;font-size:14px;line-height:1.6;">
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:20px 32px;background:#fafafa;border-top:1px solid #e4e4e7;color:#71717a;font-size:12px;line-height:1.6;">
            Rexalab Technologies Ltd &middot; Mbeya, Tanzania<br />
            <a href="tel:+255713150407" style="color:#0F766E;text-decoration:none;">+255 713 150 407</a>
            &middot;
            <a href="${SITE_URL}" style="color:#0F766E;text-decoration:none;">rexalab.com</a>
          </td>
        </tr>
      </table>
    </div>
  `;
}

function detailRow(label: string, value: string) {
  return `
    <tr>
      <td style="padding:6px 0;color:#71717a;font-size:12px;text-transform:uppercase;letter-spacing:0.04em;width:120px;vertical-align:top;">${label}</td>
      <td style="padding:6px 0;color:#18181b;font-size:14px;vertical-align:top;">${value}</td>
    </tr>
  `;
}

export async function sendLeadNotification(lead: Lead) {
  const resend = getResendClient();
  if (!resend) {
    console.warn("RESEND_API_KEY not set — skipping lead notification email");
    return;
  }

  const rows = [
    detailRow("Name", escapeHtml(lead.name)),
    detailRow("Email", escapeHtml(lead.email)),
    lead.phone ? detailRow("Phone", escapeHtml(lead.phone)) : "",
    lead.company ? detailRow("Company", escapeHtml(lead.company)) : "",
    lead.project_type ? detailRow("Project type", escapeHtml(lead.project_type)) : "",
  ].join("");

  const body = `
    <h2 style="margin:0 0 4px;font-size:18px;color:#0f172a;">New project inquiry</h2>
    <p style="margin:0 0 20px;color:#71717a;">Someone just submitted the contact form on rexalab.com.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
      ${rows}
    </table>
    <div style="background:#f4f4f5;border-radius:10px;padding:14px 16px;">
      <p style="margin:0 0 6px;color:#71717a;font-size:12px;text-transform:uppercase;letter-spacing:0.04em;">Message</p>
      <p style="margin:0;color:#18181b;white-space:pre-line;">${escapeHtml(lead.message)}</p>
    </div>
    <p style="margin:20px 0 0;color:#71717a;font-size:13px;">Reply directly to this email to respond to ${escapeHtml(lead.name)}.</p>
  `;

  return resend.emails.send({
    from: FROM,
    to: NOTIFY_TO,
    replyTo: lead.email,
    subject: `New lead from rexalab.com — ${lead.name}`,
    html: emailLayout(body),
  });
}

export async function sendLeadConfirmation(lead: Lead) {
  const resend = getResendClient();
  if (!resend) {
    console.warn("RESEND_API_KEY not set — skipping lead confirmation email");
    return;
  }

  const body = `
    <h2 style="margin:0 0 12px;font-size:18px;color:#0f172a;">Thanks for reaching out, ${escapeHtml(lead.name)}!</h2>
    <p style="margin:0 0 12px;">We've received your message and a member of our team will get back to you within one business day.</p>
    <p style="margin:0 0 20px;">In the meantime, feel free to reach us directly:</p>
    <p style="margin:0;">
      <a href="https://wa.me/255713150407" style="color:#0F766E;text-decoration:none;font-weight:600;">Chat on WhatsApp</a>
      &nbsp;&middot;&nbsp;
      <a href="tel:+255713150407" style="color:#0F766E;text-decoration:none;font-weight:600;">Call us</a>
    </p>
  `;

  return resend.emails.send({
    from: FROM,
    to: lead.email,
    subject: "We received your message — Rexalab Technologies",
    html: emailLayout(body),
  });
}
