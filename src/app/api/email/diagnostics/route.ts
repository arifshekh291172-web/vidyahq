import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth";
import { readDb } from "@/lib/db";
import {
  buildTestEmail,
  getEmailProviderStatus,
  sendEmail,
  verifyEmailConnection,
} from "@/lib/email";

const testSchema = z.object({
  to: z.string().email("Enter a valid test recipient email"),
});

export async function GET(req: Request) {
  const auth = await requireApiAuth({ roles: ["owner"] });
  if ("error" in auth) return auth.error;

  const status = getEmailProviderStatus();
  const { searchParams } = new URL(req.url);
  if (searchParams.get("verify") === "1") {
    const check = await verifyEmailConnection();
    return NextResponse.json({ status, check });
  }
  return NextResponse.json({ status });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth({ roles: ["owner"] });
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = testSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }
    const db = readDb();
    const status = getEmailProviderStatus();
    const tpl = buildTestEmail(db.institute.name, status.provider);
    const result = await sendEmail({ to: parsed.data.to, ...tpl });

    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          provider: result.provider,
          error: result.error ?? "Email test failed.",
        },
        { status: status.configured ? 502 : 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      provider: result.provider,
      messageId: result.messageId,
      accepted: result.accepted,
      message: `Test email delivered to ${parsed.data.to} via ${result.provider}!`,
    });
  } catch {
    return NextResponse.json({ error: "Failed to run email test." }, { status: 500 });
  }
}
