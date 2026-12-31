import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { readDb, mutateDb } from "@/lib/db";
import {
  buildOtpEmail,
  generateSixDigitOtp,
  getEmailProviderStatus,
  hashAuthToken,
  sendEmail,
} from "@/lib/email";
import { makeId } from "@/lib/utils";

const sendSchema = z.object({
  action: z.literal("send"),
  email: z.string().email("Enter a valid email address"),
});

const verifySchema = z.object({
  action: z.literal("verify"),
  email: z.string().email("Enter a valid email address"),
  code: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit code"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.action === "send") {
      const parsed = sendSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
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
      const otp = generateSixDigitOtp();
      const tokenHash = hashAuthToken(`${email}:${otp}`);

      mutateDb((draft) => {
        draft.authTokens ??= [];
        draft.authTokens = draft.authTokens.filter(
          (t) => !(t.email === email && t.kind === "otp" && !t.usedAt)
        );
        draft.authTokens.push({
          id: makeId("otp"),
          email,
          userId: user?.id ?? "guest",
          kind: "otp",
          tokenHash,
          attempts: 0,
          expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
        });
      });

      const tpl = buildOtpEmail(db.institute.name, user?.name ?? "there", otp);
      const sent = await sendEmail({ to: email, ...tpl });

      if (!sent.ok) {
        mutateDb((draft) => {
          draft.authTokens = (draft.authTokens ?? []).filter((t) => t.tokenHash !== tokenHash);
        });
        return NextResponse.json({ error: sent.error ?? "Failed to send OTP email." }, { status: 502 });
      }

      return NextResponse.json({
        ok: true,
        provider: sent.provider,
        messageId: sent.messageId,
        message: "6-digit OTP sent to your email. Valid for 10 minutes.",
      });
    }

    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid OTP" }, { status: 400 });
    }
    const email = parsed.data.email.trim().toLowerCase();
    const expectedHash = hashAuthToken(`${email}:${parsed.data.code}`);

    const outcome = mutateDb((db) => {
      db.authTokens ??= [];
      const record = db.authTokens.find(
        (t) => t.email === email && t.kind === "otp" && !t.usedAt
      );
      if (!record) return { error: "No active OTP found for this email. Request a new code.", status: 400 as const };
      if (new Date(record.expiresAt).getTime() < Date.now()) {
        return { error: "OTP has expired. Request a new code.", status: 410 as const };
      }
      if (record.attempts >= 5) {
        record.usedAt = new Date().toISOString();
        return { error: "Too many invalid attempts. Request a new OTP.", status: 429 as const };
      }

      const a = Buffer.from(record.tokenHash);
      const b = Buffer.from(expectedHash);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        record.attempts += 1;
        return {
          error: `Incorrect code. ${Math.max(0, 5 - record.attempts)} attempt(s) remaining.`,
          status: 401 as const,
        };
      }

      record.usedAt = new Date().toISOString();
      const user = db.users.find((u) => u.id === record.userId);
      if (user) user.emailVerified = true;
      return { ok: true, status: 200 as const };
    });

    if ("error" in outcome) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }
    return NextResponse.json({ ok: true, message: "OTP verified successfully!" });
  } catch {
    return NextResponse.json({ error: "OTP verification failed." }, { status: 500 });
  }
}
