import { NextResponse } from "next/server";
import { z } from "zod";
import { readDb, mutateDb, logActivity } from "@/lib/db";
import {
  buildPasswordResetEmail,
  generateSecureToken,
  getAppBaseUrl,
  getEmailProviderStatus,
  hashAuthToken,
  sendEmail,
} from "@/lib/email";
import { makeId } from "@/lib/utils";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email address" },
        { status: 400 }
      );
    }

    const emailStatus = getEmailProviderStatus();
    if (!emailStatus.configured) {
      return NextResponse.json(
        {
          error:
            "Email provider is not configured on this server. Configure RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS (e.g. Gmail App Password) in environment variables.",
          code: "EMAIL_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);

    if (!user) {
      // Avoid disclosing account existence on unauthenticated endpoint while still reporting real transport readiness
      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, a password reset link has been sent.",
      });
    }

    const rawToken = generateSecureToken();
    const tokenHash = hashAuthToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    mutateDb((draft) => {
      draft.authTokens ??= [];
      // Invalidate any prior unused reset tokens for this user
      draft.authTokens = draft.authTokens.filter(
        (t) => !(t.userId === user.id && t.kind === "password_reset" && !t.usedAt)
      );
      draft.authTokens.push({
        id: makeId("tok"),
        email,
        userId: user.id,
        kind: "password_reset",
        tokenHash,
        attempts: 0,
        expiresAt,
        createdAt: new Date().toISOString(),
      });
    });

    const resetUrl = `${getAppBaseUrl()}/reset-password?token=${rawToken}`;
    const tpl = buildPasswordResetEmail(db.institute.name, user.name, resetUrl);
    const sent = await sendEmail({ to: email, ...tpl });

    if (!sent.ok) {
      // Clean up token so stale token isn't left around when delivery failed
      mutateDb((draft) => {
        draft.authTokens = (draft.authTokens ?? []).filter((t) => t.tokenHash !== tokenHash);
      });
      return NextResponse.json(
        {
          error: sent.error ?? "Email provider rejected the password reset email.",
          provider: sent.provider,
        },
        { status: 502 }
      );
    }

    mutateDb((draft) => {
      logActivity(draft, {
        actorName: user.name,
        actorRole: user.role,
        category: "system",
        title: "Password reset email sent",
        description: `Dispatched real reset link via ${sent.provider}.`,
      });
    });

    return NextResponse.json({
      ok: true,
      provider: sent.provider,
      messageId: sent.messageId,
      message: "Password reset link sent to your inbox. It expires in 30 minutes.",
    });
  } catch {
    return NextResponse.json({ error: "Unable to process password reset request." }, { status: 500 });
  }
}
