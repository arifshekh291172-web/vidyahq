import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, mutateDb, logActivity } from "@/lib/db";
import { batchSchema } from "@/lib/validators";
import { makeId, sanitizeText } from "@/lib/utils";

export async function GET() {
  const auth = await requireApiAuth({ permission: "batches:read" });
  if ("error" in auth) return auth.error;
  const { user } = auth;

  const db = readDb();
  let list = db.batches;
  if (user.role === "teacher") {
    const teacher =
      db.teachers.find((t) => t.id === user.teacherId) ??
      db.teachers.find((t) => t.email.toLowerCase() === user.email.toLowerCase());
    if (teacher) list = list.filter((b) => b.teacherId === teacher.id);
  }

  const batches = list.map((b) => {
    const teacher = db.teachers.find((t) => t.id === b.teacherId);
    const enrolled = db.students.filter((s) => s.batchId === b.id);
    const attRows = db.attendance.filter((a) => a.batchId === b.id);
    const attRate = attRows.length
      ? Math.round(
          (attRows.filter((a) => a.status === "present" || a.status === "late").length / attRows.length) * 100
        )
      : 95;
    return {
      ...b,
      teacherName: teacher?.name ?? "Unassigned",
      enrolledCount: enrolled.length,
      attendanceRate: attRate,
    };
  });

  return NextResponse.json({
    batches,
    teachers: db.teachers.map((t) => ({ id: t.id, name: t.name })),
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth({ permission: "batches:write" });
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = batchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid batch details" },
        { status: 400 }
      );
    }

    const batch = mutateDb((db) => {
      const created = {
        id: makeId("bat"),
        instituteId: db.institute.id,
        name: sanitizeText(parsed.data.name),
        code: sanitizeText(parsed.data.code.toUpperCase()),
        program: sanitizeText(parsed.data.program),
        subjects: parsed.data.subjects.map(sanitizeText),
        teacherId: parsed.data.teacherId,
        schedule: sanitizeText(parsed.data.schedule),
        room: sanitizeText(parsed.data.room),
        capacity: parsed.data.capacity,
        status: parsed.data.status,
        startDate: parsed.data.startDate,
        color: parsed.data.color,
        monthlyFee: parsed.data.monthlyFee,
      };
      db.batches.unshift(created);
      logActivity(db, {
        actorName: auth.user.name,
        actorRole: auth.user.role,
        category: "system",
        title: "Batch created",
        description: `Launched batch ${created.name} (${created.code}).`,
      });
      return created;
    });

    return NextResponse.json({ batch }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create batch" }, { status: 500 });
  }
}
