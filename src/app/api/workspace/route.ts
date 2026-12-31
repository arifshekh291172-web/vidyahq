import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, mutateDb, logActivity, resetDemoDatabase } from "@/lib/db";
import {
  materialSchema,
  timetableSlotSchema,
  noticeSchema,
  messageSchema,
} from "@/lib/validators";
import { getAppMode, getCommunicationProviderStatus } from "@/lib/config";
import { buildBroadcastEmail, sendEmail } from "@/lib/email";
import { hashPassword } from "@/lib/auth";
import { makeId, sanitizeText } from "@/lib/utils";

// Consolidated secondary resource routes live cleanly in dedicated files below too.
export async function GET(req: Request) {
  const auth = await requireApiAuth({ permission: "materials:read" });
  if ("error" in auth) return auth.error;
  const { searchParams } = new URL(req.url);
  const resource = searchParams.get("resource") ?? "materials";
  const db = readDb();

  if (resource === "timetable") {
    return NextResponse.json({
      slots: db.timetable,
      batches: db.batches.map((b) => ({ id: b.id, name: b.name, code: b.code, color: b.color })),
      teachers: db.teachers.map((t) => ({ id: t.id, name: t.name })),
    });
  }
  if (resource === "notices") {
    const audienceFilter =
      auth.user.role === "student"
        ? new Set(["all", "students", "parents"])
        : auth.user.role === "teacher"
          ? new Set(["all", "teachers"])
          : null;
    const notices = db.notices.filter((n) => !audienceFilter || audienceFilter.has(n.audience));
    return NextResponse.json({ notices });
  }
  if (resource === "messages") {
    if (auth.user.role === "student") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({
      messages: db.messages,
      providers: getCommunicationProviderStatus(),
    });
  }
  if (resource === "staff") {
    if (auth.user.role !== "owner" && auth.user.role !== "manager") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({
      staff: db.staff,
      teachers: db.teachers.map((t) => ({
        id: t.id,
        name: t.name,
        monthlySalary: t.monthlySalary,
        employeeCode: t.employeeCode,
      })),
    });
  }
  if (resource === "settings") {
    const safeUser = <T extends { passwordHash?: string }>(u: T) => {
      const clone = { ...u };
      delete clone.passwordHash;
      return clone;
    };
    return NextResponse.json({
      institute: db.institute,
      users: auth.user.role === "owner" ? db.users.map(safeUser) : [],
      profile: db.users.filter((u) => u.id === auth.user.id).map(safeUser)[0],
    });
  }

  return NextResponse.json({
    materials: db.materials,
    batches: db.batches.map((b) => ({ id: b.id, name: b.name, code: b.code })),
  });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const resource = body.resource as string;

    if (resource === "materials") {
      if (user.role === "student") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      const parsed = materialSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      const created = mutateDb((db) => {
        const item = {
          id: makeId("mat"),
          instituteId: db.institute.id,
          ...parsed.data,
          title: sanitizeText(parsed.data.title),
          description: sanitizeText(parsed.data.description ?? ""),
          uploadedBy: user.name,
          createdAt: new Date().toISOString(),
        };
        db.materials.unshift(item);
        return item;
      });
      return NextResponse.json({ item: created }, { status: 201 });
    }

    if (resource === "timetable") {
      if (user.role !== "owner" && user.role !== "manager") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const parsed = timetableSlotSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      const outcome = mutateDb((db) => {
        const conflict = db.timetable.find(
          (t) =>
            t.dayOfWeek === parsed.data.dayOfWeek &&
            t.startTime < parsed.data.endTime &&
            t.endTime > parsed.data.startTime &&
            (t.teacherId === parsed.data.teacherId || t.room.toLowerCase() === parsed.data.room.toLowerCase())
        );
        const slot = {
          id: makeId("tt"),
          instituteId: db.institute.id,
          ...parsed.data,
          subject: sanitizeText(parsed.data.subject),
          room: sanitizeText(parsed.data.room),
        };
        if (conflict && !body.allowConflict) {
          return {
            error: `Schedule conflict with ${conflict.subject} (${conflict.startTime}–${conflict.endTime}, ${conflict.room}).`,
            status: 409 as const,
          };
        }
        db.timetable.push(slot);
        return { slot, status: 201 as const };
      });
      if ("error" in outcome) return NextResponse.json({ error: outcome.error }, { status: outcome.status });
      return NextResponse.json({ slot: outcome.slot }, { status: 201 });
    }

    if (resource === "notices") {
      if (user.role === "student") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      const parsed = noticeSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      const created = mutateDb((db) => {
        const n = {
          id: makeId("not"),
          instituteId: db.institute.id,
          title: sanitizeText(parsed.data.title),
          content: sanitizeText(parsed.data.content),
          audience: parsed.data.audience,
          priority: parsed.data.priority,
          pinned: parsed.data.pinned,
          authorName: user.name,
          readBy: [user.id],
          createdAt: new Date().toISOString(),
        };
        db.notices.unshift(n);
        logActivity(db, {
          actorName: user.name,
          actorRole: user.role,
          category: "notice",
          title: "Notice published",
          description: `Posted "${n.title}" for ${n.audience}.`,
        });
        return n;
      });
      return NextResponse.json({ notice: created }, { status: 201 });
    }

    if (resource === "messages") {
      if (user.role === "student") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      const parsed = messageSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

      let deliveryStatus: "delivered" | "failed" | "partial" = "delivered";
      let deliveryError: string | undefined;
      let sentCount = 0;
      let messageId: string | undefined;

      if (parsed.data.channels.includes("email")) {
        const snapshot = readDb();
        let recipientEmails: string[] = [];
        if (parsed.data.audience === "students") {
          recipientEmails = snapshot.students.map((s) => s.email);
        } else if (parsed.data.audience === "parents") {
          recipientEmails = snapshot.students.map((s) => s.parentEmail).filter(Boolean);
        } else if (parsed.data.audience === "teachers") {
          recipientEmails = snapshot.teachers.map((t) => t.email);
        } else {
          recipientEmails = [
            ...snapshot.students.map((s) => s.email),
            ...snapshot.teachers.map((t) => t.email),
          ];
        }
        const uniqueRecipients = [...new Set(recipientEmails.map((e) => e.trim().toLowerCase()).filter((e) => e.includes("@")))];
        if (uniqueRecipients.length === 0) {
          deliveryStatus = "failed";
          deliveryError = "No valid recipient email addresses found for this audience.";
        } else {
          const tpl = buildBroadcastEmail(
            snapshot.institute.name,
            sanitizeText(parsed.data.subject),
            sanitizeText(parsed.data.body),
            user.name
          );
          const sent = await sendEmail({ to: uniqueRecipients, ...tpl });
          if (sent.ok) {
            deliveryStatus = "delivered";
            sentCount = sent.accepted?.length ?? uniqueRecipients.length;
            messageId = sent.messageId;
          } else {
            deliveryStatus = "failed";
            deliveryError = sent.error ?? "Email provider rejected the broadcast.";
          }
        }
      }

      const created = mutateDb((db) => {
        const msg = {
          id: makeId("msg"),
          instituteId: db.institute.id,
          ...parsed.data,
          subject: sanitizeText(parsed.data.subject),
          body: sanitizeText(parsed.data.body),
          recipientLabel: sanitizeText(parsed.data.recipientLabel),
          deliveryStatus,
          deliveryError,
          sentCount,
          messageId,
          read: false,
          sentBy: user.name,
          sentAt: new Date().toISOString(),
        };
        db.messages.unshift(msg);
        return msg;
      });
      if (deliveryStatus === "failed") {
        return NextResponse.json(
          { error: deliveryError ?? "Email delivery failed.", message: created },
          { status: 502 }
        );
      }
      return NextResponse.json({ message: created }, { status: 201 });
    }

    if (resource === "user-create") {
      if (user.role !== "owner") {
        return NextResponse.json({ error: "Only the Institute Owner can create accounts." }, { status: 403 });
      }
      const name = sanitizeText(String(body.name ?? ""));
      const email = String(body.email ?? "").trim().toLowerCase();
      const phone = sanitizeText(String(body.phone ?? ""));
      const password = String(body.password ?? "");
      const role = String(body.role ?? "teacher");
      if (name.length < 2 || !email.includes("@") || password.length < 8) {
        return NextResponse.json(
          { error: "Provide a valid name, email, and password (8+ characters)." },
          { status: 400 }
        );
      }
      if (!["owner", "manager", "teacher", "student"].includes(role)) {
        return NextResponse.json({ error: "Invalid role." }, { status: 400 });
      }
      const outcome = mutateDb((db) => {
        if (db.users.some((u) => u.email.toLowerCase() === email)) {
          return { error: "An account with this email already exists." as const };
        }
        const colors: Record<string, string> = {
          owner: "#635BFF",
          manager: "#8B5CF6",
          teacher: "#22C7A9",
          student: "#3B82F6",
        };
        const created = {
          id: makeId("usr"),
          instituteId: db.institute.id,
          name,
          email,
          phone,
          passwordHash: hashPassword(password),
          role: role as "owner" | "manager" | "teacher" | "student",
          avatarColor: colors[role] ?? "#635BFF",
          status: "active" as const,
          emailVerified: true,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
        };
        db.users.push(created);
        logActivity(db, {
          actorName: user.name,
          actorRole: user.role,
          category: "system",
          title: "Account created",
          description: `Added ${name} (${role}) to the institute portal.`,
        });
        const safe = { ...created } as Partial<typeof created>;
        delete safe.passwordHash;
        return { user: safe };
      });
      if ("error" in outcome) {
        return NextResponse.json({ error: outcome.error }, { status: 409 });
      }
      return NextResponse.json({ user: outcome.user }, { status: 201 });
    }

    if (resource === "reset-seed") {
      if (user.role !== "owner") {
        return NextResponse.json({ error: "Owner permission required" }, { status: 403 });
      }
      if (getAppMode() === "supabase") {
        return NextResponse.json(
          { error: "Demo seed reset is disabled in production Supabase mode." },
          { status: 403 }
        );
      }
      const fresh = resetDemoDatabase();
      return NextResponse.json({
        ok: true,
        counts: {
          students: fresh.students.length,
          teachers: fresh.teachers.length,
          batches: fresh.batches.length,
          invoices: fresh.feeInvoices.length,
          exams: fresh.exams.length,
        },
      });
    }

    return NextResponse.json({ error: "Unsupported resource" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Operation failed" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const resource = body.resource as string;

    if (resource === "notice-read" && body.id) {
      mutateDb((db) => {
        const n = db.notices.find((x) => x.id === body.id);
        if (n && !n.readBy.includes(user.id)) n.readBy.push(user.id);
      });
      return NextResponse.json({ ok: true });
    }

    if (resource === "message-read" && body.id) {
      mutateDb((db) => {
        const m = db.messages.find((x) => x.id === body.id);
        if (m) m.read = Boolean(body.read ?? true);
      });
      return NextResponse.json({ ok: true });
    }

    if (resource === "payroll-pay" && body.id) {
      if (user.role !== "owner") {
        return NextResponse.json({ error: "Only institute owners can disburse payroll" }, { status: 403 });
      }
      const updated = mutateDb((db) => {
        const s = db.staff.find((x) => x.id === body.id);
        if (!s) return null;
        s.lastPaidStatus = "paid";
        s.lastPaidMonth = "December 2026";
        s.lastPaidAt = new Date().toISOString();
        logActivity(db, {
          actorName: user.name,
          actorRole: user.role,
          category: "staff",
          title: "Salary disbursed",
          description: `Marked December 2026 salary paid for ${s.name}.`,
        });
        return s;
      });
      if (!updated) return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
      return NextResponse.json({ staff: updated });
    }

    if (resource === "settings-institute") {
      if (user.role !== "owner") {
        return NextResponse.json({ error: "Only institute owners can edit institute settings" }, { status: 403 });
      }
      const updated = mutateDb((db) => {
        Object.assign(db.institute, {
          ...(body.name ? { name: sanitizeText(String(body.name)) } : {}),
          ...(body.tagline ? { tagline: sanitizeText(String(body.tagline)) } : {}),
          ...(body.email ? { email: sanitizeText(String(body.email)) } : {}),
          ...(body.phone ? { phone: sanitizeText(String(body.phone)) } : {}),
          ...(body.logoText ? { logoText: sanitizeText(String(body.logoText)).slice(0, 4).toUpperCase() } : {}),
          ...(body.gstNumber !== undefined ? { gstNumber: sanitizeText(String(body.gstNumber)) } : {}),
          ...(body.address ? { address: sanitizeText(String(body.address)) } : {}),
          ...(body.city ? { city: sanitizeText(String(body.city)) } : {}),
          ...(body.state ? { state: sanitizeText(String(body.state)) } : {}),
          ...(body.academicYear ? { academicYear: sanitizeText(String(body.academicYear)) } : {}),
          ...(body.defaultLanguage ? { defaultLanguage: sanitizeText(String(body.defaultLanguage)) } : {}),
          ...(body.notificationPrefs ? { notificationPrefs: { ...db.institute.notificationPrefs, ...body.notificationPrefs } } : {}),
          ...(body.subscriptionPlan ? { subscriptionPlan: body.subscriptionPlan } : {}),
        });
        return db.institute;
      });
      return NextResponse.json({ institute: updated });
    }

    if (resource === "settings-profile") {
      const updated = mutateDb((db) => {
        const acc = db.users.find((u) => u.id === user.id);
        if (!acc) return null;
        if (body.name) acc.name = sanitizeText(String(body.name));
        if (body.phone) acc.phone = sanitizeText(String(body.phone));
        const safe = { ...acc } as Partial<typeof acc>;
        delete safe.passwordHash;
        return safe;
      });
      return NextResponse.json({ profile: updated });
    }

    if (resource === "user-role" && body.id && body.role) {
      if (user.role !== "owner") {
        return NextResponse.json({ error: "Owner permission required" }, { status: 403 });
      }
      mutateDb((db) => {
        const acc = db.users.find((u) => u.id === body.id);
        if (acc && ["owner", "manager", "teacher", "student"].includes(body.role)) {
          acc.role = body.role;
        }
      });
      return NextResponse.json({ ok: true });
    }

    if (resource === "user-status" && body.id && body.status) {
      if (user.role !== "owner") {
        return NextResponse.json({ error: "Owner permission required" }, { status: 403 });
      }
      if (body.id === user.id) {
        return NextResponse.json({ error: "You cannot deactivate your own account." }, { status: 400 });
      }
      mutateDb((db) => {
        const acc = db.users.find((u) => u.id === body.id);
        if (acc && ["active", "inactive"].includes(body.status)) {
          acc.status = body.status;
        }
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unsupported update" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { searchParams } = new URL(req.url);
  const resource = searchParams.get("resource");
  const id = searchParams.get("id");
  if (!resource || !id) return NextResponse.json({ error: "Missing resource or id" }, { status: 400 });
  if (auth.user.role === "student") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (resource === "user") {
    if (auth.user.role !== "owner") return NextResponse.json({ error: "Owner permission required" }, { status: 403 });
    if (id === auth.user.id) return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
    mutateDb((db) => {
      db.users = db.users.filter((u) => u.id !== id);
    });
    return NextResponse.json({ ok: true });
  }
  mutateDb((db) => {
    if (resource === "materials") db.materials = db.materials.filter((m) => m.id !== id);
    if (resource === "timetable") db.timetable = db.timetable.filter((t) => t.id !== id);
    if (resource === "notices") db.notices = db.notices.filter((n) => n.id !== id);
  });
  return NextResponse.json({ ok: true });
}
