import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth";
import { mutateDb, logActivity } from "@/lib/db";
import { hashAuthToken } from "@/lib/email";

const schema = z.object({
  token: z.string().min(20, "Reset token is missing or invalid"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[0-9]/, "Include at least one number"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid reset payload" },
        { status: 400 }
      );
    }

    const incomingHash = hashAuthToken(parsed.data.token.trim());
    const outcome = mutateDb((db) => {
      db.authTokens ??= [];
      const record = db.authTokens.find((t) => {
        if (t.kind !== "password_reset" || t.usedAt) return false;
        const a = Buffer.from(t.tokenHash);
        const b = Buffer.from(incomingHash);
        return a.length === b.length && crypto.timingSafeEqual(a, b);
      });

      if (!record) {
        return { error: "This reset link is invalid or has already been used.", status: 400 as const };
      }
      if (new Date(record.expiresAt).getTime() < Date.now()) {
        return { error: "This reset link has expired. Request a new link.", status: 410 as const };
      }

      const user = db.users.find((u) => u.id === record.userId);
      if (!user) {
        return { error: "Account not found.", status: 404 as const };
      }

      user.passwordHash = hashPassword(parsed.data.password);
      record.usedAt = new Date().toISOString();

      logActivity(db, {
        actorName: user.name,
        actorRole: user.role,
        category: "system",
        title: "Password updated via reset link",
        description: `Password securely changed for ${user.email}.`,
      });
      return { ok: true, email: user.email, status: 200 as const };
    });

    if ("error" in outcome) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }
    return NextResponse.json({
      ok: true,
      message: "Password updated successfully. You can now sign in with your new password.",
    });
  } catch {
    return NextResponse.json({ error: "Unable to reset password." }, { status: 500 });
  }
}
