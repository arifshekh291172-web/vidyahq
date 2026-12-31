import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, mutateDb, logActivity, recomputeInvoiceStatus } from "@/lib/db";
import { studentSchema } from "@/lib/validators";
import { makeId, sanitizeText } from "@/lib/utils";

const COLORS = ["#635BFF", "#8B5CF6", "#22C7A9", "#3B82F6", "#F59E0B", "#EC4899"];

export async function GET(req: Request) {
  const auth = await requireApiAuth({ permission: "students:read" });
  if ("error" in auth) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").toLowerCase().trim();
  const batchId = searchParams.get("batchId") ?? "all";
  const status = searchParams.get("status") ?? "all";
  const feeFilter = searchParams.get("feeStatus") ?? "all";

  const db = readDb();
  let list = db.students;

  // Teacher only views students in assigned batches
  if (user.role === "teacher") {
    const teacher =
      db.teachers.find((t) => t.id === user.teacherId) ??
      db.teachers.find((t) => t.email.toLowerCase() === user.email.toLowerCase());
    if (teacher) {
      const assignedIds = new Set(
        db.batches.filter((b) => b.teacherId === teacher.id).map((b) => b.id)
      );
      list = list.filter((s) => assignedIds.has(s.batchId));
    }
  }

  const enriched = list.map((s) => {
    const batch = db.batches.find((b) => b.id === s.batchId);
    const attRows = db.attendance.filter((a) => a.studentId === s.id);
    const presentLike = attRows.filter((a) => a.status === "present" || a.status === "late").length;
    const attendanceRate = attRows.length ? Math.round((presentLike / attRows.length) * 100) : 100;

    const invoices = db.feeInvoices
      .filter((i) => i.studentId === s.id)
      .map((inv) => ({ ...inv, status: recomputeInvoiceStatus(inv) }));
    const pendingAmount = invoices.reduce(
      (sum, inv) => sum + Math.max(0, inv.amount - inv.discount - inv.paidAmount),
      0
    );
    const feeStatus = invoices.some((i) => i.status === "overdue")
      ? "overdue"
      : invoices.some((i) => i.status === "partial")
        ? "partial"
        : invoices.some((i) => i.status === "pending")
          ? "pending"
          : "paid";

    return {
      ...s,
      batchName: batch?.name ?? "Unassigned",
      batchCode: batch?.code ?? "—",
      attendanceRate,
      feeStatus,
      pendingAmount,
    };
  });

  const filtered = enriched.filter((s) => {
    if (batchId !== "all" && s.batchId !== batchId) return false;
    if (status !== "all" && s.status !== status) return false;
    if (feeFilter !== "all" && s.feeStatus !== feeFilter) return false;
    if (q) {
      const hay = `${s.name} ${s.studentCode} ${s.email} ${s.phone} ${s.parentName} ${s.batchName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({
    students: filtered,
    batches: db.batches.map((b) => ({ id: b.id, name: b.name, code: b.code })),
    total: filtered.length,
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth({ permission: "students:write" });
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = studentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid student fields" },
        { status: 400 }
      );
    }

    const created = mutateDb((db) => {
      const batch = db.batches.find((b) => b.id === parsed.data.batchId);
      const nextNum = 101 + db.students.length;
      const student = {
        id: makeId("stu"),
        instituteId: db.institute.id,
        studentCode: `VHQ-26-${nextNum}`,
        name: sanitizeText(parsed.data.name),
        email: parsed.data.email.trim().toLowerCase(),
        phone: sanitizeText(parsed.data.phone),
        dateOfBirth: parsed.data.dateOfBirth,
        gender: parsed.data.gender,
        address: sanitizeText(parsed.data.address ?? ""),
        parentName: sanitizeText(parsed.data.parentName),
        parentPhone: sanitizeText(parsed.data.parentPhone),
        parentEmail: (parsed.data.parentEmail ?? "").trim().toLowerCase(),
        batchId: parsed.data.batchId,
        admissionDate: parsed.data.admissionDate,
        status: parsed.data.status,
        avatarColor: COLORS[db.students.length % COLORS.length],
        notes: sanitizeText(parsed.data.notes ?? ""),
        documents: [],
      };
      db.students.unshift(student);

      // Auto-create initial term invoice if matching fee plan exists
      const plan = db.feePlans.find((p) => p.batchId === student.batchId && p.active);
      if (plan) {
        const due = new Date();
        due.setDate(due.getDate() + 14);
        db.feeInvoices.unshift({
          id: makeId("inv"),
          instituteId: db.institute.id,
          invoiceNumber: `INV-26-${String(300 + db.feeInvoices.length)}`,
          studentId: student.id,
          batchId: student.batchId,
          feePlanId: plan.id,
          title: `${plan.name} (Admission)`,
          amount: plan.amount,
          discount: 0,
          paidAmount: 0,
          dueDate: due.toISOString().slice(0, 10),
          status: "pending",
          createdAt: new Date().toISOString(),
        });
      }

      logActivity(db, {
        actorName: user.name,
        actorRole: user.role,
        category: "student",
        title: "New student added",
        description: `${student.name} (${student.studentCode}) enrolled in ${batch?.name ?? "batch"}.`,
      });
      return student;
    });

    return NextResponse.json({ student: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create student" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  // Bulk action endpoint (assign batch or update status)
  const auth = await requireApiAuth({ permission: "students:write" });
  if ("error" in auth) return auth.error;
  try {
    const body = (await req.json()) as {
      ids?: string[];
      action?: "status" | "batch";
      value?: string;
    };
    if (!Array.isArray(body.ids) || body.ids.length === 0 || !body.action || !body.value) {
      return NextResponse.json({ error: "Invalid bulk update payload" }, { status: 400 });
    }
    const updated = mutateDb((db) => {
      let count = 0;
      for (const s of db.students) {
        if (!body.ids!.includes(s.id)) continue;
        if (body.action === "status" && ["active", "inactive", "graduated"].includes(body.value!)) {
          s.status = body.value as "active" | "inactive" | "graduated";
          count++;
        } else if (body.action === "batch" && db.batches.some((b) => b.id === body.value)) {
          s.batchId = body.value!;
          count++;
        }
      }
      logActivity(db, {
        actorName: auth.user.name,
        actorRole: auth.user.role,
        category: "student",
        title: "Bulk student update",
        description: `Updated ${count} student record(s) (${body.action}).`,
      });
      return count;
    });
    return NextResponse.json({ updated });
  } catch {
    return NextResponse.json({ error: "Bulk update failed" }, { status: 500 });
  }
}
