import crypto from "node:crypto";
import nodemailer from "nodemailer";

export type EmailProviderName = "resend" | "brevo" | "gmail_relay" | "smtp" | "none";

export interface EmailProviderStatus {
  configured: boolean;
  provider: EmailProviderName;
  from: string;
  host?: string;
  port?: number;
  missingKeys: string[];
}

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export interface SendEmailResult {
  ok: boolean;
  provider: EmailProviderName;
  messageId?: string;
  accepted?: string[];
  error?: string;
}

export function hashAuthToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://vidyahq.onrender.com")
  ).replace(/\/$/, "");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isConsumerMailDomain(addr: string): boolean {
  const emailPart = addr.match(/<([^>]+)>/)?.[1] ?? addr;
  return /@(gmail|googlemail|yahoo|outlook|hotmail|live|icloud)\.com$/i.test(emailPart.trim());
}

function formatFromParts(from: string, fallbackName: string): { name: string; email: string } {
  const match = from.match(/^\s*"?([^"<]+?)"?\s*<([^>]+)>\s*$/);
  if (match) {
    return { name: match[1].trim() || fallbackName, email: match[2].trim() };
  }
  return { name: fallbackName, email: from.trim() };
}

function isSmtpTimeoutError(message: string): boolean {
  return /timeout|timed out|etimedout|esocket|econnrefused|ehostunreach/i.test(message);
}

function smtpHintSuffix(message: string): string {
  if (!isSmtpTimeoutError(message)) return "";
  return " — Render Free Tier blocks outbound SMTP ports (25/465/587). Use a free HTTPS port-443 provider instead: GMAIL_RELAY_URL (Google Apps Script), BREVO_API_KEY (300 emails/day free), or RESEND_API_KEY.";
}

export function getEmailProviderStatus(): EmailProviderStatus {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const resendFrom = process.env.RESEND_FROM?.trim();
  const brevoKey = process.env.BREVO_API_KEY?.trim();
  const gmailRelayUrl = process.env.GMAIL_RELAY_URL?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, "");
  const envFrom = process.env.EMAIL_FROM?.trim();

  // Prioritize HTTPS port-443 transports first so Render Free Tier works with zero SMTP timeouts.
  if (resendKey) {
    const chosenFrom =
      resendFrom ||
      (envFrom && !isConsumerMailDomain(envFrom) ? envFrom : "VidyaHQ <onboarding@resend.dev>");
    return {
      configured: true,
      provider: "resend",
      from: chosenFrom,
      missingKeys: [],
    };
  }

  if (brevoKey) {
    return {
      configured: true,
      provider: "brevo",
      from: envFrom || smtpUser || "arifshekh291172@gmail.com",
      missingKeys: [],
    };
  }

  if (gmailRelayUrl && gmailRelayUrl.startsWith("https://")) {
    return {
      configured: true,
      provider: "gmail_relay",
      from: envFrom || smtpUser || "arifshekh291172@gmail.com",
      missingKeys: [],
    };
  }

  if (smtpHost && smtpUser && smtpPass) {
    return {
      configured: true,
      provider: "smtp",
      from: envFrom || smtpUser,
      host: smtpHost,
      port: Number.isFinite(smtpPort) ? smtpPort : 465,
      missingKeys: [],
    };
  }

  return {
    configured: false,
    provider: "none",
    from: envFrom || "",
    missingKeys: [
      "GMAIL_RELAY_URL (+ optional GMAIL_RELAY_SECRET) — Free HTTPS Gmail relay for Render",
      "OR BREVO_API_KEY + EMAIL_FROM — Free 300 emails/day over HTTPS",
      "OR RESEND_API_KEY — Free HTTPS API (custom domain needed for arbitrary recipients)",
      "OR SMTP_HOST + SMTP_PORT + SMTP_USER + SMTP_PASS — Works locally / Render Paid only",
    ],
  };
}

function createSmtpTransport() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "");

  if (!host || !user || !pass) {
    throw new Error("SMTP_HOST, SMTP_USER, and SMTP_PASS must all be set.");
  }

  return nodemailer.createTransport({
    host,
    port: Number.isFinite(port) ? port : 465,
    secure,
    auth: { user, pass },
    connectionTimeout: 12000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export async function verifyEmailConnection(): Promise<{
  ok: boolean;
  provider: EmailProviderName;
  detail: string;
}> {
  const status = getEmailProviderStatus();
  if (!status.configured) {
    return {
      ok: false,
      provider: "none",
      detail:
        "No email provider configured. For Render Free Tier (HTTPS port 443), set GMAIL_RELAY_URL, BREVO_API_KEY, or RESEND_API_KEY. SMTP only works locally or on paid tiers.",
    };
  }

  if (status.provider === "gmail_relay") {
    const relayUrl = process.env.GMAIL_RELAY_URL?.trim() ?? "";
    const relaySecret = process.env.GMAIL_RELAY_SECRET?.trim() ?? "";
    try {
      const res = await fetch(relayUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "follow",
        body: JSON.stringify({ action: "ping", secret: relaySecret }),
        signal: AbortSignal.timeout(15000),
      });
      const text = await res.text();
      let json: { ok?: boolean; email?: string; error?: string } = {};
      try {
        json = JSON.parse(text);
      } catch {
        return {
          ok: false,
          provider: "gmail_relay",
          detail: `Gmail relay returned non-JSON (HTTP ${res.status}). Ensure Apps Script is deployed as Web App with access set to "Anyone".`,
        };
      }
      if (!res.ok || !json.ok) {
        return {
          ok: false,
          provider: "gmail_relay",
          detail: json.error || `Gmail relay rejected ping (HTTP ${res.status}).`,
        };
      }
      return {
        ok: true,
        provider: "gmail_relay",
        detail: `Gmail Apps Script HTTPS relay verified${json.email ? ` (${json.email})` : ""}.`,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "gmail_relay",
        detail: err instanceof Error ? err.message : "Gmail relay verification failed.",
      };
    }
  }

  if (status.provider === "brevo") {
    try {
      const res = await fetch("https://api.brevo.com/v3/account", {
        headers: { "api-key": process.env.BREVO_API_KEY?.trim() ?? "" },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        const text = await res.text();
        return {
          ok: false,
          provider: "brevo",
          detail: `Brevo rejected API key (HTTP ${res.status}): ${text.slice(0, 180)}`,
        };
      }
      const data = (await res.json().catch(() => ({}))) as { email?: string };
      return {
        ok: true,
        provider: "brevo",
        detail: `Brevo HTTPS API verified${data.email ? ` (${data.email})` : ""}.`,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "brevo",
        detail: err instanceof Error ? err.message : "Brevo verification failed.",
      };
    }
  }

  if (status.provider === "smtp") {
    try {
      const transporter = createSmtpTransport();
      await transporter.verify();
      return {
        ok: true,
        provider: "smtp",
        detail: `SMTP handshake succeeded (${status.host}:${status.port}).`,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "SMTP verification failed.";
      return {
        ok: false,
        provider: "smtp",
        detail: `${msg}${smtpHintSuffix(msg)}`,
      };
    }
  }

  // Resend API key reachability check via GET /domains (read-only)
  try {
    const res = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}` },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      const text = await res.text();
      return {
        ok: false,
        provider: "resend",
        detail: `Resend rejected API key (HTTP ${res.status}): ${text.slice(0, 180)}`,
      };
    }
    return {
      ok: true,
      provider: "resend",
      detail: `Resend API key verified (sender: ${status.from}).`,
    };
  } catch (err) {
    return {
      ok: false,
      provider: "resend",
      detail: err instanceof Error ? err.message : "Resend verification failed.",
    };
  }
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const status = getEmailProviderStatus();
  const recipients = Array.isArray(input.to) ? input.to : [input.to];
  const cleanRecipients = recipients.map((r) => r.trim().toLowerCase()).filter((r) => r.includes("@"));

  if (cleanRecipients.length === 0) {
    return { ok: false, provider: status.provider, error: "No valid recipient email address provided." };
  }

  if (!status.configured) {
    return {
      ok: false,
      provider: "none",
      error:
        "Email service is not configured yet. On Render Free Tier, configure GMAIL_RELAY_URL, BREVO_API_KEY, or RESEND_API_KEY (HTTPS port 443).",
    };
  }

  if (status.provider === "gmail_relay") {
    const relayUrl = process.env.GMAIL_RELAY_URL?.trim() ?? "";
    const relaySecret = process.env.GMAIL_RELAY_SECRET?.trim() ?? "";
    try {
      const res = await fetch(relayUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "follow",
        body: JSON.stringify({
          action: "send",
          secret: relaySecret,
          to: cleanRecipients.length === 1 ? cleanRecipients[0] : status.from,
          bcc: cleanRecipients.length > 1 ? cleanRecipients : undefined,
          subject: input.subject,
          html: input.html,
          text: input.text,
          replyTo: input.replyTo,
          senderName: "VidyaHQ",
        }),
        signal: AbortSignal.timeout(20000),
      });
      const text = await res.text();
      let json: { ok?: boolean; messageId?: string; error?: string } = {};
      try {
        json = JSON.parse(text);
      } catch {
        return {
          ok: false,
          provider: "gmail_relay",
          error: `Gmail relay returned non-JSON (HTTP ${res.status}). Check Apps Script Web App access is set to "Anyone".`,
        };
      }
      if (!res.ok || !json.ok) {
        return {
          ok: false,
          provider: "gmail_relay",
          error: json.error || `Gmail relay failed (HTTP ${res.status}).`,
        };
      }
      return {
        ok: true,
        provider: "gmail_relay",
        messageId: json.messageId ?? "apps-script",
        accepted: cleanRecipients,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "gmail_relay",
        error: err instanceof Error ? err.message : "Failed to call Gmail Apps Script relay.",
      };
    }
  }

  if (status.provider === "brevo") {
    try {
      const sender = formatFromParts(status.from, "VidyaHQ");
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": process.env.BREVO_API_KEY?.trim() ?? "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender,
          to:
            cleanRecipients.length === 1
              ? [{ email: cleanRecipients[0] }]
              : [{ email: sender.email }],
          ...(cleanRecipients.length > 1
            ? { bcc: cleanRecipients.map((email) => ({ email })) }
            : {}),
          subject: input.subject,
          htmlContent: input.html,
          textContent: input.text,
          ...(input.replyTo ? { replyTo: { email: input.replyTo } } : {}),
        }),
        signal: AbortSignal.timeout(15000),
      });
      const json = (await res.json().catch(() => ({}))) as { messageId?: string; message?: string };
      if (!res.ok) {
        return {
          ok: false,
          provider: "brevo",
          error: json.message || `Brevo returned HTTP ${res.status}`,
        };
      }
      return {
        ok: true,
        provider: "brevo",
        messageId: json.messageId,
        accepted: cleanRecipients,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "brevo",
        error: err instanceof Error ? err.message : "Failed to call Brevo API.",
      };
    }
  }

  if (status.provider === "resend") {
    const envFrom = process.env.EMAIL_FROM?.trim();
    const effectiveReplyTo =
      input.replyTo || (envFrom && isConsumerMailDomain(envFrom) ? formatFromParts(envFrom, "VidyaHQ").email : undefined);
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: status.from,
          to: cleanRecipients,
          subject: input.subject,
          html: input.html,
          text: input.text,
          ...(effectiveReplyTo ? { reply_to: effectiveReplyTo } : {}),
        }),
        signal: AbortSignal.timeout(15000),
      });
      const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string; error?: { message?: string } };
      if (!res.ok) {
        return {
          ok: false,
          provider: "resend",
          error: json.message || json.error?.message || `Resend returned HTTP ${res.status}`,
        };
      }
      return {
        ok: true,
        provider: "resend",
        messageId: json.id,
        accepted: cleanRecipients,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "resend",
        error: err instanceof Error ? err.message : "Failed to call Resend API.",
      };
    }
  }

  try {
    const transporter = createSmtpTransport();
    const info = await transporter.sendMail({
      from: status.from,
      to: cleanRecipients.length === 1 ? cleanRecipients[0] : undefined,
      bcc: cleanRecipients.length > 1 ? cleanRecipients : undefined,
      subject: input.subject,
      text: input.text,
      html: input.html,
      ...(input.replyTo ? { replyTo: input.replyTo } : {}),
    });
    return {
      ok: true,
      provider: "smtp",
      messageId: info.messageId,
      accepted: info.accepted.map(String),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "SMTP send failed.";
    return {
      ok: false,
      provider: "smtp",
      error: `${msg}${smtpHintSuffix(msg)}`,
    };
  }
}

function wrapLayout(instituteName: string, title: string, bodyHtml: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#F7F8FC;font-family:Inter,system-ui,-apple-system,sans-serif;color:#172033;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E4E8F1;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:20px 28px;background:linear-gradient(135deg,#635BFF,#8B5CF6);color:#FFFFFF;">
          <strong style="font-size:16px;letter-spacing:-0.02em;">${escapeHtml(instituteName)}</strong>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <h1 style="margin:0 0 12px;font-size:20px;color:#172033;">${escapeHtml(title)}</h1>
          ${bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:14px 28px;background:#F8F9FD;border-top:1px solid #E4E8F1;font-size:11px;color:#58637A;">
          Sent securely by ${escapeHtml(instituteName)} · Support: 7900192766 · arifshekh291172@gmail.com
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildPasswordResetEmail(instituteName: string, name: string, resetUrl: string) {
  const safeUrl = escapeHtml(resetUrl);
  const html = wrapLayout(
    instituteName,
    "Reset your password",
    `<p style="font-size:14px;line-height:1.6;color:#475569;">Hi ${escapeHtml(name)}, we received a request to reset your password. This link expires in <strong>30 minutes</strong> and can only be used once.</p>
     <p style="margin:24px 0;"><a href="${safeUrl}" style="display:inline-block;padding:12px 22px;background:#635BFF;color:#FFFFFF;text-decoration:none;border-radius:10px;font-weight:600;font-size:14px;">Reset Password</a></p>
     <p style="font-size:12px;color:#64748B;word-break:break-all;">Or copy this link: ${safeUrl}</p>
     <p style="font-size:12px;color:#64748B;">If you did not request this, you can safely ignore this email.</p>`
  );
  return {
    subject: `Reset your ${instituteName} password`,
    html,
    text: `Hi ${name},\n\nReset your ${instituteName} password (expires in 30 minutes):\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
  };
}

export function buildVerifyEmail(instituteName: string, name: string, verifyUrl: string) {
  const safeUrl = escapeHtml(verifyUrl);
  const html = wrapLayout(
    instituteName,
    "Verify your email address",
    `<p style="font-size:14px;line-height:1.6;color:#475569;">Hi ${escapeHtml(name)}, please confirm your email address to verify your institute account.</p>
     <p style="margin:24px 0;"><a href="${safeUrl}" style="display:inline-block;padding:12px 22px;background:#16A38A;color:#FFFFFF;text-decoration:none;border-radius:10px;font-weight:600;font-size:14px;">Verify Email</a></p>
     <p style="font-size:12px;color:#64748B;word-break:break-all;">Or copy this link: ${safeUrl}</p>`
  );
  return {
    subject: `Verify your email for ${instituteName}`,
    html,
    text: `Hi ${name},\n\nVerify your email address for ${instituteName}:\n${verifyUrl}`,
  };
}

export function buildOtpEmail(instituteName: string, name: string, otp: string) {
  const html = wrapLayout(
    instituteName,
    "Your verification code",
    `<p style="font-size:14px;line-height:1.6;color:#475569;">Hi ${escapeHtml(name)}, use the 6-digit code below to complete verification. It expires in <strong>10 minutes</strong>.</p>
     <div style="margin:24px 0;padding:16px;text-align:center;background:#F1F3FA;border-radius:12px;font-family:monospace;font-size:32px;font-weight:700;letter-spacing:0.3em;color:#172033;">${escapeHtml(otp)}</div>
     <p style="font-size:12px;color:#64748B;">Never share this code with anyone.</p>`
  );
  return {
    subject: `${otp} is your ${instituteName} verification code`,
    html,
    text: `Hi ${name},\n\nYour ${instituteName} verification code is: ${otp}\nIt expires in 10 minutes. Never share this code.`,
  };
}

export function buildBroadcastEmail(instituteName: string, subject: string, body: string, senderName: string) {
  const html = wrapLayout(
    instituteName,
    subject,
    `<p style="font-size:14px;line-height:1.7;color:#334155;white-space:pre-line;">${escapeHtml(body)}</p>
     <p style="margin-top:20px;font-size:12px;color:#64748B;">— ${escapeHtml(senderName)}, ${escapeHtml(instituteName)}</p>`
  );
  return {
    subject: `[${instituteName}] ${subject}`,
    html,
    text: `${subject}\n\n${body}\n\n— ${senderName}, ${instituteName}`,
  };
}

export function buildTestEmail(instituteName: string, provider: EmailProviderName) {
  const html = wrapLayout(
    instituteName,
    "Email delivery is working!",
    `<p style="font-size:14px;line-height:1.6;color:#334155;">This is a live test email sent from <strong>${escapeHtml(instituteName)}</strong> using provider <code>${escapeHtml(provider)}</code>.</p>
     <p style="font-size:12px;color:#64748B;">Password resets, email verification, OTPs, and parent notifications will use this exact transport.</p>`
  );
  return {
    subject: `[Test] Live email check — ${instituteName}`,
    html,
    text: `Live email test succeeded from ${instituteName} via ${provider}.`,
  };
}
