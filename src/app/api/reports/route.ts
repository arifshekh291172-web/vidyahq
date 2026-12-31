import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, recomputeInvoiceStatus } from "@/lib/db";

export async function GET(req: Request) {
  const auth = await requireApiAuth({ permission: "reports:read" });
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") ?? "admissions";
  const db = readDb();

  if (type === "attendance") {
    const dates = [...new Set(db.attendance.map((a) => a.date))].sort();
    const rows = dates.map((dt) => {
      const day = db.attendance.filter((a) => a.date === dt);
      const present = day.filter((r) => r.status === "present").length;
      const late = day.filter((r) => r.status === "late").length;
      const absent = day.filter((r) => r.status === "absent").length;
      const leave = day.filter((r) => r.status === "leave").length;
      return {
        date: dt,
        present,
        late,
        absent,
        leave,
        rate: day.length ? Math.round(((present + late) / day.length) * 100) : 0,
      };
    });
    return NextResponse.json({ type, rows });
  }

  if (type === "fees") {
    const rows = db.payments
      .filter((p) => p.type === "payment")
      .slice(0, 40)
      .map((p) => ({
        receipt: p.receiptNumber,
        student: db.students.find((s) => s.id === p.studentId)?.name ?? "Student",
        amount: p.amount,
        method: p.method,
        date: p.paidAt.slice(0, 10),
        collectedBy: p.collectedBy,
      }));
    return NextResponse.json({ type, rows });
  }

  if (type === "pending") {
    const rows = db.feeInvoices
      .map((inv) => ({
        ...inv,
        status: recomputeInvoiceStatus(inv),
        balance: Math.max(0, inv.amount - inv.discount - inv.paidAmount),
      }))
      .filter((inv) => inv.balance > 0)
      .map((inv) => ({
        invoice: inv.invoiceNumber,
        student: db.students.find((s) => s.id === inv.studentId)?.name ?? "Student",
        batch: db.batches.find((b) => b.id === inv.batchId)?.code ?? "—",
        dueDate: inv.dueDate,
        balance: inv.balance,
        status: inv.status,
      }));
    return NextResponse.json({ type, rows });
  }

  if (type === "teachers") {
    const rows = db.teachers.map((t) => ({
      code: t.employeeCode,
      name: t.name,
      subjects: t.subjects.join(", "),
      batches: db.batches.filter((b) => b.teacherId === t.id).length,
      attendance: t.attendanceRate,
      rating: t.performanceScore,
      salary: t.monthlySalary,
    }));
    return NextResponse.json({ type, rows });
  }

  if (type === "exams") {
    const rows = db.exams.map((ex) => {
      const max = ex.subjects.reduce((s, x) => s + x.maxMarks, 0) || 1;
      const marks = db.examMarks.filter((m) => m.examId === ex.id);
      const avg = marks.length
        ? Math.round(
            marks.reduce((s, m) => s + (Object.values(m.scores).reduce((a, b) => a + b, 0) / max) * 100, 0) /
              marks.length
          )
        : 0;
      return {
        code: ex.code,
        exam: ex.name,
        batch: db.batches.find((b) => b.id === ex.batchId)?.name ?? "—",
        date: ex.examDate,
        graded: marks.length,
        avgScore: avg,
        status: ex.status,
      };
    });
    return NextResponse.json({ type, rows });
  }

  if (type === "batches") {
    const rows = db.batches.map((b) => {
      const enrolled = db.students.filter((s) => s.batchId === b.id).length;
      const att = db.attendance.filter((a) => a.batchId === b.id);
      const rate = att.length
        ? Math.round((att.filter((a) => a.status === "present" || a.status === "late").length / att.length) * 100)
        : 0;
      return {
        code: b.code,
        batch: b.name,
        enrolled,
        capacity: b.capacity,
        utilization: Math.round((enrolled / Math.max(1, b.capacity)) * 100),
        attendanceRate: rate,
        monthlyFee: b.monthlyFee,
      };
    });
    return NextResponse.json({ type, rows });
  }

  // Default: Student Admissions
  const rows = db.students.map((s) => ({
    code: s.studentCode,
    student: s.name,
    batch: db.batches.find((b) => b.id === s.batchId)?.name ?? "—",
    admissionDate: s.admissionDate,
    parent: s.parentName,
    status: s.status,
  }));
  return NextResponse.json({ type: "admissions", rows });
}
