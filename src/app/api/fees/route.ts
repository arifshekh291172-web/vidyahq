import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, mutateDb, logActivity, recomputeInvoiceStatus } from "@/lib/db";
import { feeInvoiceSchema, feePlanSchema, paymentSchema } from "@/lib/validators";
import { isPaymentGatewayConfigured } from "@/lib/config";
import { makeId, sanitizeText } from "@/lib/utils";

export async function GET() {
  const auth = await requireApiAuth({ permission: "fees:read" });
  if ("error" in auth) return auth.error;
  const { user } = auth;

  const db = readDb();
  const isStudent = user.role === "student";
  const studentRecord = isStudent
    ? db.students.find((s) => s.id === user.studentId) ??
      db.students.find((s) => s.email.toLowerCase() === user.email.toLowerCase()) ??
      db.students[0]
    : null;

  const invoices = db.feeInvoices
    .filter((i) => (!isStudent || i.studentId === studentRecord?.id))
    .map((inv) => {
      const status = recomputeInvoiceStatus(inv);
      const stu = db.students.find((s) => s.id === inv.studentId);
      const batch = db.batches.find((b) => b.id === inv.batchId);
      const balance = Math.max(0, inv.amount - inv.discount - inv.paidAmount);
      return {
        ...inv,
        status,
        balance,
        studentName: stu?.name ?? "Student",
        studentCode: stu?.studentCode ?? "",
        parentName: stu?.parentName ?? "",
        batchName: batch?.name ?? "—",
      };
    });

  const payments = db.payments
    .filter((p) => (!isStudent || p.studentId === studentRecord?.id))
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt))
    .map((p) => ({
      ...p,
      studentName: db.students.find((s) => s.id === p.studentId)?.name ?? "Student",
      invoiceNumber: db.feeInvoices.find((i) => i.id === p.invoiceId)?.invoiceNumber ?? "—",
    }));

  const totalCollected = payments.reduce(
    (sum, p) => sum + (p.type === "payment" ? p.amount : -p.amount),
    0
  );
  const pendingAmount = invoices.reduce((sum, i) => sum + i.balance, 0);
  const overdueAmount = invoices
    .filter((i) => i.status === "overdue")
    .reduce((sum, i) => sum + i.balance, 0);
  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthlyRevenue = payments
    .filter((p) => p.type === "payment" && p.paidAt.slice(0, 7) === thisMonth)
    .reduce((sum, p) => sum + p.amount, 0);

  return NextResponse.json({
    summary: {
      totalCollected,
      pendingAmount,
      overdueAmount,
      monthlyRevenue,
    },
    invoices,
    payments,
    feePlans: isStudent ? [] : db.feePlans,
    students: isStudent
      ? []
      : db.students.map((s) => ({ id: s.id, name: s.name, studentCode: s.studentCode, batchId: s.batchId })),
    batches: db.batches.map((b) => ({ id: b.id, name: b.name, code: b.code })),
    institute: db.institute,
    onlineGatewayConfigured: isPaymentGatewayConfigured(),
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth({ permission: "fees:write" });
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const kind = body.kind ?? "payment";

    if (kind === "plan") {
      const parsed = feePlanSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid fee plan" }, { status: 400 });
      }
      const plan = mutateDb((db) => {
        const created = {
          id: makeId("plan"),
          instituteId: db.institute.id,
          name: sanitizeText(parsed.data.name),
          batchId: parsed.data.batchId,
          amount: parsed.data.amount,
          frequency: parsed.data.frequency,
          description: sanitizeText(parsed.data.description ?? ""),
          dueDayOfMonth: parsed.data.dueDayOfMonth,
          active: parsed.data.active,
        };
        db.feePlans.unshift(created);
        logActivity(db, {
          actorName: user.name,
          actorRole: user.role,
          category: "fee",
          title: "Fee plan created",
          description: `Added plan "${created.name}" (${created.amount}).`,
        });
        return created;
      });
      return NextResponse.json({ plan }, { status: 201 });
    }

    if (kind === "invoice") {
      const parsed = feeInvoiceSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid invoice" }, { status: 400 });
      }
      const outcome = mutateDb((db) => {
        const student = db.students.find((s) => s.id === parsed.data.studentId);
        if (!student) return { error: "Student not found" as const };
        const inv = {
          id: makeId("inv"),
          instituteId: db.institute.id,
          invoiceNumber: `INV-26-${String(400 + db.feeInvoices.length)}`,
          studentId: student.id,
          batchId: student.batchId,
          feePlanId: parsed.data.feePlanId,
          title: sanitizeText(parsed.data.title),
          amount: parsed.data.amount,
          discount: Math.min(parsed.data.discount, parsed.data.amount),
          paidAmount: 0,
          dueDate: parsed.data.dueDate,
          status: "pending" as const,
          createdAt: new Date().toISOString(),
        };
        inv.status = recomputeInvoiceStatus(inv) as "pending";
        db.feeInvoices.unshift(inv);
        logActivity(db, {
          actorName: user.name,
          actorRole: user.role,
          category: "fee",
          title: "Invoice issued",
          description: `Created ${inv.invoiceNumber} for ${student.name}.`,
        });
        return { invoice: inv };
      });
      if ("error" in outcome) return NextResponse.json({ error: outcome.error }, { status: 404 });
      return NextResponse.json({ invoice: outcome.invoice }, { status: 201 });
    }

    // Record payment or refund
    const parsed = paymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payment" }, { status: 400 });
    }
    if (parsed.data.method === "online" && !isPaymentGatewayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Online payment gateway credentials are not configured. Configure Razorpay or Stripe keys in environment variables, or record as Cash / UPI / Bank Transfer.",
        },
        { status: 422 }
      );
    }

    const outcome = mutateDb((db) => {
      const invoice = db.feeInvoices.find((i) => i.id === parsed.data.invoiceId);
      if (!invoice) return { error: "Invoice not found", status: 404 as const };
      const net = Math.max(0, invoice.amount - invoice.discount);
      if (parsed.data.type === "payment") {
        const balance = Math.max(0, net - invoice.paidAmount);
        if (parsed.data.amount > balance + 0.01) {
          return { error: `Amount exceeds remaining balance (${balance}).`, status: 400 as const };
        }
        invoice.paidAmount += parsed.data.amount;
      } else {
        if (parsed.data.amount > invoice.paidAmount) {
          return { error: "Refund exceeds paid amount on this invoice.", status: 400 as const };
        }
        invoice.paidAmount -= parsed.data.amount;
        if (invoice.paidAmount === 0) invoice.status = "refunded";
      }
      invoice.status = recomputeInvoiceStatus(invoice);

      const receipt = {
        id: makeId("pay"),
        instituteId: db.institute.id,
        receiptNumber:
          parsed.data.type === "refund"
            ? `REF-2026-${String(100 + db.payments.length)}`
            : `RCP-2026-${String(500 + db.payments.length)}`,
        invoiceId: invoice.id,
        studentId: invoice.studentId,
        amount: parsed.data.amount,
        method: parsed.data.method,
        reference: sanitizeText(parsed.data.reference || `${parsed.data.method.toUpperCase()}-${Date.now().toString().slice(-5)}`),
        type: parsed.data.type,
        notes: sanitizeText(parsed.data.notes ?? ""),
        collectedBy: user.name,
        paidAt: new Date().toISOString(),
      };
      db.payments.unshift(receipt);
      const stu = db.students.find((s) => s.id === invoice.studentId);
      logActivity(db, {
        actorName: user.name,
        actorRole: user.role,
        category: "fee",
        title: parsed.data.type === "refund" ? "Refund recorded" : "Payment collected",
        description: `${receipt.receiptNumber}: ₹${receipt.amount.toLocaleString("en-IN")} (${receipt.method}) for ${stu?.name ?? "student"}.`,
      });
      return { receipt, invoice, status: 201 as const };
    });

    if ("error" in outcome) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }
    return NextResponse.json({ receipt: outcome.receipt, invoice: outcome.invoice }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to process fee operation" }, { status: 500 });
  }
}
