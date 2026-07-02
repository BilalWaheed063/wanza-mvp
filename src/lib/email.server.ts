export interface SendEmailInput {
  from?: string;
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string | null;
  headers?: Record<string, string>;
}

type ResendConfig = {
  apiKey: string;
  fromEmail: string;
  fromName: string;
  replyTo: string;
};

function readResendConfig(): ResendConfig {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || "hello@midas.online";
  const fromName = process.env.RESEND_FROM_NAME || "Midas Online";
  const replyTo = process.env.RESEND_REPLY_TO || fromEmail;

  if (!apiKey) throw new Error("RESEND_API_KEY missing");
  if (!fromEmail) throw new Error("RESEND_FROM_EMAIL missing");

  return { apiKey, fromEmail, fromName, replyTo };
}

function formatAddress(name: string | null | undefined, email: string) {
  const safeName = (name || "").replace(/[<>]/g, "").trim();
  return safeName ? `${safeName} <${email}>` : email;
}

export function getCompanyFromAddress(senderName?: string | null) {
  const config = readResendConfig();
  return formatAddress(senderName || config.fromName, config.fromEmail);
}

export function getCompanyReplyTo(_replyTo?: string | null) {
  const config = readResendConfig();
  return config.replyTo;
}

export async function sendEmailViaResend(input: SendEmailInput): Promise<{ id: string }> {
  const config = readResendConfig();

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: input.from || formatAddress(config.fromName, config.fromEmail),
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
      reply_to: input.replyTo || config.replyTo,
      headers: input.headers,
    }),
  });

  const json = (await res.json().catch(() => null)) as any;

  if (!res.ok) {
    const message = json?.message || json?.error || `Resend API error ${res.status}`;
    throw new Error(message);
  }

  return { id: json?.id ?? "" };
}

// Backwards-compatible aliases so older imports do not break.
export const sendEmailViaSmtp = sendEmailViaResend;
export const sendEmailViaGmail = sendEmailViaResend;

export function buildEmailHtml(
  bodyHtml: string,
  unsubUrl: string,
  signature?: string | null,
  extras?: { screenshotUrl?: string | null; reportUrl?: string | null; verifyUrl?: string | null },
) {
  const screenshot = extras?.screenshotUrl
    ? `<div style="margin:0 0 20px;border:1px solid #eee;border-radius:8px;overflow:hidden;background:#fafafa;">
         <a href="${extras.reportUrl || extras.verifyUrl || "#"}" target="_blank" style="text-decoration:none;">
           <img src="${extras.screenshotUrl}" alt="Website audit preview" style="display:block;width:100%;max-width:620px;height:auto;" />
         </a>
         ${
           extras.reportUrl || extras.verifyUrl
             ? `<div style="padding:10px 14px;font-size:12px;color:#555;">
           ${extras.reportUrl ? `<a href="${extras.reportUrl}" style="color:#2563eb;text-decoration:none;margin-right:14px;">View full audit report</a>` : ""}
           ${extras.verifyUrl ? `<a href="${extras.verifyUrl}" style="color:#888;text-decoration:none;">Verify on Google PageSpeed</a>` : ""}
         </div>`
             : ""
         }
       </div>`
    : "";

  return `<!doctype html><html><body style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.55;color:#222;max-width:620px;margin:0 auto;padding:24px;">
${screenshot}
${bodyHtml}
${signature ? `<div style="margin-top:24px;color:#555;white-space:pre-wrap;">${escapeHtml(signature)}</div>` : ""}
<hr style="margin-top:32px;border:none;border-top:1px solid #eee;">
<p style="font-size:12px;color:#888;">If you'd prefer not to hear from me, <a href="${unsubUrl}" style="color:#888;">unsubscribe here</a>.</p>
</body></html>`;
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
