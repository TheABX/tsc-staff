import { insert } from "./db";

/**
 * Transactional email via Resend's REST API (RESEND_API_KEY, EMAIL_FROM).
 * Without a key, emails are logged but not sent, so bookings never fail because of email.
 */

const KEY = process.env.RESEND_API_KEY;
const FROM = process.env.EMAIL_FROM ?? "Tasmanian Sports Performance <bookings@tasmaniansportsperformance.com.au>";
const REPLY_TO = process.env.EMAIL_REPLY_TO;
export const STAFF_EMAIL = process.env.STAFF_NOTIFY_EMAIL;

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  kind: string;
  bookingId?: string;
  ics?: string;
  headers?: Record<string, string>;
}

export async function sendMail(m: Mail): Promise<boolean> {
  let status = "skipped";
  let detail: string | undefined = KEY ? undefined : "RESEND_API_KEY not set";
  if (KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: FROM,
          to: [m.to],
          subject: m.subject,
          html: m.html,
          text: m.text,
          ...(REPLY_TO ? { reply_to: REPLY_TO } : {}),
          ...(m.headers ? { headers: m.headers } : {}),
          ...(m.ics ? { attachments: [{ filename: "booking.ics", content: Buffer.from(m.ics).toString("base64"), content_type: "text/calendar" }] } : {}),
        }),
      });
      status = res.ok ? "sent" : "failed";
      if (!res.ok) detail = (await res.text()).slice(0, 500);
    } catch (e) {
      status = "failed";
      detail = String(e).slice(0, 500);
    }
  }
  try {
    await insert("email_log", { booking_id: m.bookingId ?? null, kind: m.kind, to_email: m.to, status, detail: detail ?? null });
  } catch {
    // logging must never break the booking
  }
  return status === "sent";
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Simple, readable email layout. Rows are [label, value]. */
export function layout(opts: { heading: string; subject?: string; intro: string; rows?: [string, string][]; button?: { label: string; href: string }; outro?: string[] }) {
  const rows = opts.rows ?? [];
  const html = `<!doctype html><html><body style="margin:0;background:#f4f4f5;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#18181b">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#ea580c;margin:0 0 8px">Tasmanian Sports Performance</p>
<h1 style="font-size:22px;margin:0 0 12px">${esc(opts.heading)}</h1>
<p style="font-size:15px;line-height:1.55;margin:0 0 20px">${esc(opts.intro)}</p>
${rows.length ? `<table style="width:100%;border-collapse:collapse;background:#fff;border-radius:8px;font-size:14px">${rows.map(([k, v]) => `<tr><td style="padding:10px 14px;color:#71717a;border-bottom:1px solid #f4f4f5;width:38%">${esc(k)}</td><td style="padding:10px 14px;border-bottom:1px solid #f4f4f5">${esc(v)}</td></tr>`).join("")}</table>` : ""}
${opts.button ? `<p style="margin:24px 0"><a href="${esc(opts.button.href)}" style="background:#ea580c;color:#fff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:600;font-size:14px;display:inline-block">${esc(opts.button.label)}</a></p>` : ""}
${(opts.outro ?? []).map((p) => `<p style="font-size:14px;line-height:1.55;color:#3f3f46">${esc(p)}</p>`).join("")}
<p style="font-size:14px;margin-top:24px">Deon<br><span style="color:#71717a">Tasmanian Sports Performance</span></p>
</div></body></html>`;
  const text = [opts.heading, "", opts.intro, "", ...rows.map(([k, v]) => `${k}: ${v}`), "", ...(opts.button ? [`${opts.button.label}: ${opts.button.href}`, ""] : []), ...(opts.outro ?? []), "", "Deon", "Tasmanian Sports Performance"].join("\n");
  return { subject: opts.subject ?? opts.heading, html, text };
}
