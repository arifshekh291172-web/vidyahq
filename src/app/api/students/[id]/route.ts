import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, mutateDb, logActivity, recomputeInvoiceStatus } from "@/lib/db";
import { studentSchema } from "@/lib/validators";
import { calculateGrade, makeId, sanitizeText } from "@/lib/utils";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const { id } = await context.params;

  const db = readDb();
  const student = db.students.find((s) => s.id === id);
  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  // Enforce student-self isolation strictly server-side
  if (user.role === "student" && user.studentId !== student.id && user.email !== student.email) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const batch = db.batches.find((b) => b.id === student.batchId);
  const teacher = batch ? db.teachers.find((t) => t.id === batch.teacherId) : undefined;
  const attendance = db.attendance
    .filter((a) => a.studentId === student.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const presentLike = attendance.filter((a) => a.status === "present" || a.status === "late").length;
  const attendanceRate = attendance.length ? Math.round((presentLike / attendance.length) * 100) : 100;

  const invoices = db.feeInvoices
    .filter((i) => i.studentId === student.id)
    .map((inv) => ({ ...inv, status: recomputeInvoiceStatus(inv) }));
  const payments = db.payments
    .filter((p) => p.studentId === student.id)
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt));

  const exams = db.examMarks
    .filter((m) => m.studentId === student.id)
    .map((m) => {
      const exam = db.exams.find((e) => e.id === m.examId);
      if (!exam) return null;
      const max = exam.subjects.reduce((s, x) => s + x.maxMarks, 0) || 1;
      const obtained = Object.values(m.scores).reduce((s, x) => s + x, 0);
      const percentage = Math.round((obtained / max) * 100);
      return {
        examId: exam.id,
        examName: exam.name,
        code: exam.code,
        examDate: exam.examDate,
        subjects: exam.subjects,
        scores: m.scores,
        obtained,
        max,
        percentage,
        grade: calculateGrade(percentage).grade,
        remark: m.remarks || calculateGrade(percentage).remark,
      };
    })
    .filter(Boolean);

  return NextResponse.json({
    student,
    batch,
    teacherName: teacher?.name ?? "Unassigned",
    attendanceRate,
    attendance,
    invoices,
    payments,
    exams,
  });
}

export async function PATCH(req: Request, context: RouteContext) {
  const auth = await requireApiAuth({ permission: "students:write" });
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  try {
    const body = await req.json();
    // Allow adding document metadata cleanly
    if (body.addDocument) {
      const updated = mutateDb((db) => {
        const s = db.students.find((x) => x.id === id);
        if (!s) return null;
        const doc = {
          id: makeId("doc"),
          name: sanitizeText(String(body.addDocument.name ?? "Document.pdf")),
          category: (body.addDocument.category ?? "other") as
            | "id_proof"
            | "marksheet"
            | "admission"
            | "certificate"
            | "other",
          sizeLabel: sanitizeText(String(body.addDocument.sizeLabel ?? "350 KB")),
          uploadedAt: new Date().toISOString(),
          url: "#document-preview",
        };
        s.documents.unshift(doc);
        return s;
      });
      if (!updated) return NextResponse.json({ error: "Student not found" }, { status: 404 });
      return NextResponse.json({ student: updated });
    }

    const parsed = studentSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid student update" },
        { status: 400 }
      );
    }

    const updated = mutateDb((db) => {
      const s = db.students.find((x) => x.id === id);
      if (!s) return null;
      Object.assign(s, {
        ...parsed.data,
        ...(parsed.data.name ? { name: sanitizeText(parsed.data.name) } : {}),
        ...(parsed.data.email ? { email: parsed.data.email.trim().toLowerCase() } : {}),
        ...(parsed.data.notes !== undefined ? { notes: sanitizeText(parsed.data.notes) } : {}),
      });
      logActivity(db, {
        actorName: auth.user.name,
        actorRole: auth.user.role,
        category: "student",
        title: "Student profile updated",
        description: `Updated details for ${s.name} (${s.studentCode}).`,
      });
      return s;
    });

    if (!updated) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    return NextResponse.json({ student: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update student" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const auth = await requireApiAuth({ permission: "students:delete" });
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  const removed = mutateDb((db) => {
    const idx = db.students.findIndex((x) => x.id === id);
    if (idx === -1) return null;
    const [target] = db.students.splice(idx, 1);
    db.attendance = db.attendance.filter((a) => a.studentId !== id);
    db.feeInvoices = db.feeInvoices.filter((i) => i.studentId !== id);
    db.payments = db.payments.filter((p) => p.studentId !== id);
    db.examMarks = db.examMarks.filter((m) => m.studentId !== id);
    logActivity(db, {
      actorName: auth.user.name,
      actorRole: auth.user.role,
      category: "student",
      title: "Student removed",
      description: `Deleted record for ${target.name} (${target.studentCode}).`,
    });
    return target;
  });

  if (!removed) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, id: removed.id });
}
