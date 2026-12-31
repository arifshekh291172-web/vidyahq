import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, mutateDb, logActivity } from "@/lib/db";
import { batchSchema } from "@/lib/validators";
import { sanitizeText } from "@/lib/utils";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  const auth = await requireApiAuth({ permission: "batches:read" });
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  const db = readDb();
  const batch = db.batches.find((b) => b.id === id);
  if (!batch) return NextResponse.json({ error: "Batch not found" }, { status: 404 });

  const teacher = db.teachers.find((t) => t.id === batch.teacherId);
  const students = db.students.filter((s) => s.batchId === batch.id);
  const availableStudents = db.students.filter((s) => s.batchId !== batch.id);
  const timetable = db.timetable.filter((t) => t.batchId === batch.id);
  const exams = db.exams.filter((e) => e.batchId === batch.id);

  const attDates = [...new Set(db.attendance.filter((a) => a.batchId === batch.id).map((a) => a.date))]
    .sort()
    .slice(-10);
  const attendanceTrend = attDates.map((dt) => {
    const rows = db.attendance.filter((a) => a.batchId === batch.id && a.date === dt);
    const p = rows.filter((r) => r.status === "present" || r.status === "late").length;
    return { date: dt.slice(5), rate: rows.length ? Math.round((p / rows.length) * 100) : 0 };
  });

  return NextResponse.json({
    batch,
    teacher,
    teachers: db.teachers.map((t) => ({ id: t.id, name: t.name })),
    students,
    availableStudents,
    timetable,
    exams,
    attendanceTrend,
  });
}

export async function PATCH(req: Request, context: RouteContext) {
  const auth = await requireApiAuth({ permission: "batches:write" });
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  try {
    const body = await req.json();
    // Quick enroll / remove student helpers
    if (body.addStudentId) {
      mutateDb((db) => {
        const s = db.students.find((x) => x.id === body.addStudentId);
        if (s) s.batchId = id;
      });
      return NextResponse.json({ ok: true });
    }
    const parsed = batchSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid batch update" }, { status: 400 });
    }
    const updated = mutateDb((db) => {
      const b = db.batches.find((x) => x.id === id);
      if (!b) return null;
      Object.assign(b, {
        ...parsed.data,
        ...(parsed.data.name ? { name: sanitizeText(parsed.data.name) } : {}),
        ...(parsed.data.code ? { code: sanitizeText(parsed.data.code.toUpperCase()) } : {}),
      });
      logActivity(db, {
        actorName: auth.user.name,
        actorRole: auth.user.role,
        category: "system",
        title: "Batch updated",
        description: `Updated batch ${b.name}.`,
      });
      return b;
    });
    if (!updated) return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    return NextResponse.json({ batch: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update batch" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const auth = await requireApiAuth({ permission: "batches:write" });
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  const removed = mutateDb((db) => {
    const idx = db.batches.findIndex((x) => x.id === id);
    if (idx === -1) return null;
    const [target] = db.batches.splice(idx, 1);
    return target;
  });
  if (!removed) return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
