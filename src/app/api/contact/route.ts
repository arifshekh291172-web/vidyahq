import { NextResponse } from "next/server";
import { z } from "zod";
import { contactSchema } from "@/lib/validators";
import { mutateDb, readDb } from "@/lib/db";
import { buildBroadcastEmail, getEmailProviderStatus, sendEmail } from "@/lib/email";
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
    let emailSent = false;
    if (getEmailProviderStatus().configured) {
      const dbSnap = readDb();
      const notifyTo = dbSnap.institute.email || "arifshekh291172@gmail.com";
      const tpl = buildBroadcastEmail(
        dbSnap.institute.name,
        `New Inquiry: ${record.name} (${record.instituteName})`,
        `From: ${record.name}\nEmail: ${record.email}\nInstitute: ${record.instituteName}\nSize: ${record.studentCount}\n\n${record.message}`,
        "Contact Form"
      );
      const sent = await sendEmail({ to: notifyTo, replyTo: record.email, ...tpl });
      emailSent = sent.ok;
    }

    return NextResponse.json(
      {
        ok: true,
        id: record.id,
        emailSent,
        message: emailSent
          ? "Thank you! Your inquiry has been emailed to the institute."
          : "Inquiry saved in the portal.",
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not save inquiry" }, { status: 500 });
  }
}
