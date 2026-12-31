import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, mutateDb, logActivity } from "@/lib/db";
import {
  materialSchema,
  timetableSlotSchema,
  noticeSchema,
  messageSchema,
} from "@/lib/validators";
import { getCommunicationProviderStatus } from "@/lib/config";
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
      const providers = getCommunicationProviderStatus();
      const usesExternal = parsed.data.channels.some((c) => c !== "in_app");
      const externalReady =
        (!parsed.data.channels.includes("email") || providers.email) &&
        (!parsed.data.channels.includes("sms") || providers.sms) &&
        (!parsed.data.channels.includes("whatsapp") || providers.whatsapp);

      const created = mutateDb((db) => {
        const msg = {
          id: makeId("msg"),
          instituteId: db.institute.id,
          ...parsed.data,
          subject: sanitizeText(parsed.data.subject),
          body: sanitizeText(parsed.data.body),
          recipientLabel: sanitizeText(parsed.data.recipientLabel),
          deliveryStatus: (usesExternal && !externalReady ? "preview_only" : "delivered") as
            | "delivered"
            | "preview_only",
          read: false,
          sentBy: user.name,
          sentAt: new Date().toISOString(),
        };
        db.messages.unshift(msg);
        return msg;
      });
      return NextResponse.json({ message: created }, { status: 201 });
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

  mutateDb((db) => {
    if (resource === "materials") db.materials = db.materials.filter((m) => m.id !== id);
    if (resource === "timetable") db.timetable = db.timetable.filter((t) => t.id !== id);
    if (resource === "notices") db.notices = db.notices.filter((n) => n.id !== id);
  });
  return NextResponse.json({ ok: true });
}
