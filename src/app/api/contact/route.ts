import { NextResponse } from "next/server";
import { z } from "zod";
import { contactSchema } from "@/lib/validators";
import { mutateDb } from "@/lib/db";
import { makeId, sanitizeText } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid inquiry" },
        { status: 400 }
      );
    }
    const record = mutateDb((db) => {
      const inquiry = {
        id: makeId("inq"),
        name: sanitizeText(parsed.data.name),
        email: parsed.data.email.trim().toLowerCase(),
        instituteName: sanitizeText(parsed.data.instituteName),
        studentCount: sanitizeText(parsed.data.studentCount),
        message: sanitizeText(parsed.data.message),
        createdAt: new Date().toISOString(),
      };
      db.inquiries.unshift(inquiry);
      return inquiry;
    });
    return NextResponse.json(
      { ok: true, id: record.id, message: "Thank you! Our team will respond within 1 business day." },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not save inquiry" }, { status: 500 });
  }
}
