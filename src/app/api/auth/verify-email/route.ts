import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { readDb, mutateDb } from "@/lib/db";
import {
  buildVerifyEmail,
  generateSecureToken,
  getAppBaseUrl,
  getEmailProviderStatus,
  hashAuthToken,
  sendEmail,
} from "@/lib/email";
import { makeId } from "@/lib/utils";

const sendSchema = z.object({
  action: z.literal("send"),
  email: z.string().email("Enter a valid email address"),
});

const confirmSchema = z.object({
  action: z.literal("confirm"),
  token: z.string().min(20, "Verification token is missing or invalid"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.action === "confirm") {
      const parsed = confirmSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      }
      const incomingHash = hashAuthToken(parsed.data.token.trim());
      const outcome = mutateDb((db) => {
        db.authTokens ??= [];
        const record = db.authTokens.find((t) => {
          if (t.kind !== "email_verify" || t.usedAt) return false;
          const a = Buffer.from(t.tokenHash);
          const b = Buffer.from(incomingHash);
          return a.length === b.length && crypto.timingSafeEqual(a, b);
        });
        if (!record) return { error: "Invalid or already used verification link.", status: 400 as const };
        if (new Date(record.expiresAt).getTime() < Date.now()) {
          return { error: "Verification link expired. Request a new link.", status: 410 as const };
        }
        const user = db.users.find((u) => u.id === record.userId);
        if (!user) return { error: "User not found.", status: 404 as const };
        user.emailVerified = true;
        record.usedAt = new Date().toISOString();
        return { ok: true, email: user.email, status: 200 as const };
      });
      if ("error" in outcome) {
        return NextResponse.json({ error: outcome.error }, { status: outcome.status });
      }
      return NextResponse.json({ ok: true, email: outcome.email, message: "Email verified successfully!" });
    }

    const parsed = sendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid email" }, { status: 400 });
    }
    const emailStatus = getEmailProviderStatus();
    if (!emailStatus.configured) {
      return NextResponse.json(
        {
          error:
            "Email provider is not configured. Add RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS in environment variables.",
        },
        { status: 503 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, a verification link has been sent.",
      });
    }

    const rawToken = generateSecureToken();
    const tokenHash = hashAuthToken(rawToken);
    mutateDb((draft) => {
      draft.authTokens ??= [];
      draft.authTokens.push({
        id: makeId("tok"),
        email,
        userId: user.id,
        kind: "email_verify",
        tokenHash,
        attempts: 0,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      });
    });

    const verifyUrl = `${getAppBaseUrl()}/verify-email?token=${rawToken}`;
    const tpl = buildVerifyEmail(db.institute.name, user.name, verifyUrl);
    const sent = await sendEmail({ to: email, ...tpl });

    if (!sent.ok) {
      mutateDb((draft) => {
        draft.authTokens = (draft.authTokens ?? []).filter((t) => t.tokenHash !== tokenHash);
      });
      return NextResponse.json({ error: sent.error ?? "Email delivery failed." }, { status: 502 });
    }
    return NextResponse.json({
      ok: true,
      provider: sent.provider,
      messageId: sent.messageId,
      message: "Verification email sent! Check your inbox.",
    });
  } catch {
    return NextResponse.json({ error: "Unable to process email verification." }, { status: 500 });
  }
}
