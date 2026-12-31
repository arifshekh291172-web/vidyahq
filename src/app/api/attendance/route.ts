import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, mutateDb, logActivity } from "@/lib/db";
import { attendanceBatchSubmitSchema } from "@/lib/validators";
import { makeId, sanitizeText } from "@/lib/utils";

export async function GET(req: Request) {
  const auth = await requireApiAuth({ permission: "attendance:read" });
  if ("error" in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
  const batchId = searchParams.get("batchId") ?? "all";
  const month = searchParams.get("month") ?? date.slice(0, 7); // YYYY-MM

  const db = readDb();

  if (user.role === "student") {
    const student =
      db.students.find((s) => s.id === user.studentId) ??
      db.students.find((s) => s.email.toLowerCase() === user.email.toLowerCase()) ??
      db.students[0];
    const records = db.attendance
      .filter((a) => a.studentId === student.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const present = records.filter((r) => r.status === "present").length;
    const late = records.filter((r) => r.status === "late").length;
    const absent = records.filter((r) => r.status === "absent").length;
    const leave = records.filter((r) => r.status === "leave").length;
    const pct = records.length ? Math.round(((present + late) / records.length) * 100) : 100;
    return NextResponse.json({
      role: "student",
      studentName: student.name,
      records,
      summary: { total: records.length, present, late, absent, leave, percentage: pct },
    });
  }

  let availableBatches = db.batches;
  if (user.role === "teacher") {
    const teacher =
      db.teachers.find((t) => t.id === user.teacherId) ??
      db.teachers.find((t) => t.email.toLowerCase() === user.email.toLowerCase());
    if (teacher) availableBatches = availableBatches.filter((b) => b.teacherId === teacher.id);
  }

  const targetBatchId = batchId === "all" ? availableBatches[0]?.id ?? "" : batchId;
  const students = db.students
    .filter((s) => (targetBatchId ? s.batchId === targetBatchId : true))
    .map((s) => {
      const existing = db.attendance.find(
        (a) => a.studentId === s.id && a.batchId === s.batchId && a.date === date
      );
      const history = db.attendance.filter((a) => a.studentId === s.id);
      const pct = history.length
        ? Math.round(
            (history.filter((a) => a.status === "present" || a.status === "late").length / history.length) * 100
          )
        : 100;
      return {
        studentId: s.id,
        studentCode: s.studentCode,
        name: s.name,
        avatarColor: s.avatarColor,
        batchId: s.batchId,
        status: existing?.status ?? "present",
        remarks: existing?.remarks ?? "",
        isSaved: Boolean(existing),
        attendanceRate: pct,
      };
    });

  // Monthly calendar summary
  const monthRows = db.attendance.filter(
    (a) => a.date.startsWith(month) && (targetBatchId ? a.batchId === targetBatchId : true)
  );
  const byDate: Record<string, { present: number; absent: number; late: number; leave: number }> = {};
  for (const row of monthRows) {
    byDate[row.date] ??= { present: 0, absent: 0, late: 0, leave: 0 };
    byDate[row.date][row.status]++;
  }

  const history = db.attendance
    .filter((a) => (targetBatchId ? a.batchId === targetBatchId : true))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 60)
    .map((a) => ({
      ...a,
      studentName: db.students.find((s) => s.id === a.studentId)?.name ?? "Student",
      studentCode: db.students.find((s) => s.id === a.studentId)?.studentCode ?? "",
      batchName: db.batches.find((b) => b.id === a.batchId)?.name ?? "Batch",
    }));

  return NextResponse.json({
    date,
    month,
    batchId: targetBatchId,
    batches: availableBatches.map((b) => ({ id: b.id, name: b.name, code: b.code })),
    roster: students,
    alreadyMarked: students.some((s) => s.isSaved),
    monthlySummary: byDate,
    history,
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth({ permission: "attendance:write" });
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = attendanceBatchSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid attendance payload" },
        { status: 400 }
      );
    }

    const { batchId, date, entries, overwrite } = parsed.data;
    const outcome = mutateDb((db) => {
      if (!db.batches.some((b) => b.id === batchId)) {
        return { error: "Selected batch not found", status: 404 as const };
      }

      // Duplicate attendance prevention check for same student + batch + date
      const duplicates = entries.filter((e) =>
        db.attendance.some(
          (a) => a.studentId === e.studentId && a.batchId === batchId && a.date === date
        )
      );
      if (duplicates.length > 0 && !overwrite) {
        return {
          error: `Attendance already exists for ${duplicates.length} student(s) on ${date}. Confirm update to overwrite existing records.`,
          status: 409 as const,
          duplicateCount: duplicates.length,
        };
      }

      const now = new Date().toISOString();
      let savedCount = 0;
      for (const entry of entries) {
        const existingIdx = db.attendance.findIndex(
          (a) => a.studentId === entry.studentId && a.batchId === batchId && a.date === date
        );
        if (existingIdx >= 0) {
          db.attendance[existingIdx] = {
            ...db.attendance[existingIdx],
            status: entry.status,
            remarks: sanitizeText(entry.remarks ?? ""),
            markedBy: user.name,
            updatedAt: now,
          };
        } else {
          db.attendance.push({
            id: makeId("att"),
            instituteId: db.institute.id,
            studentId: entry.studentId,
            batchId,
            date,
            status: entry.status,
            remarks: sanitizeText(entry.remarks ?? ""),
            markedBy: user.name,
            updatedAt: now,
          });
        }
        savedCount++;
      }

      const batch = db.batches.find((b) => b.id === batchId);
      logActivity(db, {
        actorName: user.name,
        actorRole: user.role,
        category: "attendance",
        title: overwrite ? "Attendance updated" : "Attendance recorded",
        description: `Saved ${savedCount} records for ${batch?.name ?? "batch"} (${date}).`,
      });
      return { savedCount, status: 200 as const };
    });

    if ("error" in outcome) {
      return NextResponse.json(
        { error: outcome.error, duplicateCount: outcome.duplicateCount },
        { status: outcome.status }
      );
    }
    return NextResponse.json({ ok: true, savedCount: outcome.savedCount });
  } catch {
    return NextResponse.json({ error: "Unable to save attendance" }, { status: 500 });
  }
}
