import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, mutateDb, logActivity } from "@/lib/db";
import { examSchema, examMarksSubmitSchema } from "@/lib/validators";
import { calculateGrade, makeId, sanitizeText } from "@/lib/utils";

export async function GET() {
  const auth = await requireApiAuth({ permission: "exams:read" });
  if ("error" in auth) return auth.error;
  const { user } = auth;

  const db = readDb();
  const studentSelf =
    user.role === "student"
      ? db.students.find((s) => s.id === user.studentId) ??
        db.students.find((s) => s.email.toLowerCase() === user.email.toLowerCase()) ??
        db.students[0]
      : null;

  const exams = db.exams
    .filter((e) => (!studentSelf || e.batchId === studentSelf.batchId))
    .map((exam) => {
      const batch = db.batches.find((b) => b.id === exam.batchId);
      const batchStudents = db.students.filter((s) => s.batchId === exam.batchId);
      const totalMax = exam.subjects.reduce((s, x) => s + x.maxMarks, 0) || 1;
      const marksRaw = db.examMarks.filter((m) => m.examId === exam.id);

      const ranked = marksRaw
        .map((m) => {
          const stu = db.students.find((s) => s.id === m.studentId);
          const obtained = Object.values(m.scores).reduce((s, v) => s + v, 0);
          const percentage = Math.round((obtained / totalMax) * 100);
          const { grade, remark } = calculateGrade(percentage);
          return {
            studentId: m.studentId,
            studentName: stu?.name ?? "Student",
            studentCode: stu?.studentCode ?? "",
            scores: m.scores,
            obtained,
            max: totalMax,
            percentage,
            grade,
            remark: m.remarks || remark,
          };
        })
        .sort((a, b) => b.percentage - a.percentage)
        .map((row, idx) => ({ ...row, rank: idx + 1 }));

      const visibleResults = studentSelf
        ? ranked.filter((r) => r.studentId === studentSelf.id)
        : ranked;

      const avgPct = ranked.length
        ? Math.round(ranked.reduce((s, r) => s + r.percentage, 0) / ranked.length)
        : 0;

      return {
        ...exam,
        batchName: batch?.name ?? "Batch",
        totalStudents: batchStudents.length,
        totalMax,
        averagePercentage: avgPct,
        results: visibleResults,
        roster: studentSelf
          ? []
          : batchStudents.map((s) => ({
              studentId: s.id,
              name: s.name,
              studentCode: s.studentCode,
              existingScores: marksRaw.find((m) => m.studentId === s.id)?.scores ?? {},
              existingRemarks: marksRaw.find((m) => m.studentId === s.id)?.remarks ?? "",
            })),
      };
    });

  return NextResponse.json({
    exams,
    batches: db.batches.map((b) => ({ id: b.id, name: b.name, code: b.code, subjects: b.subjects })),
    institute: db.institute,
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    if (body.kind === "marks") {
      if (user.role === "student") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const parsed = examMarksSubmitSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid marks" }, { status: 400 });
      }
      const saved = mutateDb((db) => {
        const exam = db.exams.find((e) => e.id === parsed.data.examId);
        if (!exam) return null;
        for (const entry of parsed.data.entries) {
          const clampedScores: Record<string, number> = {};
          for (const subj of exam.subjects) {
            const val = Number(entry.scores[subj.name] ?? 0);
            clampedScores[subj.name] = Math.max(0, Math.min(subj.maxMarks, Number.isFinite(val) ? val : 0));
          }
          const idx = db.examMarks.findIndex(
            (m) => m.examId === exam.id && m.studentId === entry.studentId
          );
          if (idx >= 0) {
            db.examMarks[idx].scores = clampedScores;
            db.examMarks[idx].remarks = sanitizeText(entry.remarks ?? "");
            db.examMarks[idx].updatedAt = new Date().toISOString();
          } else {
            db.examMarks.push({
              id: makeId("mk"),
              instituteId: db.institute.id,
              examId: exam.id,
              studentId: entry.studentId,
              scores: clampedScores,
              remarks: sanitizeText(entry.remarks ?? ""),
              updatedAt: new Date().toISOString(),
            });
          }
        }
        if (body.publish) {
          exam.status = "published";
        }
        logActivity(db, {
          actorName: user.name,
          actorRole: user.role,
          category: "exam",
          title: body.publish ? "Exam results published" : "Exam marks updated",
          description: `Saved ${parsed.data.entries.length} student scorecards for ${exam.name}.`,
        });
        return exam;
      });
      if (!saved) return NextResponse.json({ error: "Exam not found" }, { status: 404 });
      return NextResponse.json({ ok: true, exam: saved });
    }

    if (user.role !== "owner" && user.role !== "manager") {
      return NextResponse.json({ error: "Only owners and managers can create examinations" }, { status: 403 });
    }
    const parsed = examSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid exam details" }, { status: 400 });
    }
    const created = mutateDb((db) => {
      const ex = {
        id: makeId("exm"),
        instituteId: db.institute.id,
        name: sanitizeText(parsed.data.name),
        code: sanitizeText(parsed.data.code.toUpperCase()),
        batchId: parsed.data.batchId,
        examDate: parsed.data.examDate,
        startTime: parsed.data.startTime,
        durationMinutes: parsed.data.durationMinutes,
        subjects: parsed.data.subjects.map((s) => ({
          name: sanitizeText(s.name),
          maxMarks: s.maxMarks,
          passMarks: s.passMarks,
        })),
        status: parsed.data.status,
        instructions: sanitizeText(parsed.data.instructions ?? ""),
        createdAt: new Date().toISOString(),
      };
      db.exams.unshift(ex);
      logActivity(db, {
        actorName: user.name,
        actorRole: user.role,
        category: "exam",
        title: "Examination scheduled",
        description: `Created ${ex.name} (${ex.code}) for ${ex.examDate}.`,
      });
      return ex;
    });
    return NextResponse.json({ exam: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to process examination request" }, { status: 500 });
  }
}
