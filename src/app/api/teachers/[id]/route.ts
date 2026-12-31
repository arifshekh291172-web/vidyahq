import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { mutateDb, logActivity } from "@/lib/db";
import { teacherSchema } from "@/lib/validators";
import { sanitizeText } from "@/lib/utils";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, context: RouteContext) {
  const auth = await requireApiAuth({ permission: "teachers:write" });
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = teacherSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid teacher update" },
        { status: 400 }
      );
    }

    const updated = mutateDb((db) => {
      const t = db.teachers.find((x) => x.id === id);
      if (!t) return null;
      Object.assign(t, {
        ...parsed.data,
        ...(parsed.data.name ? { name: sanitizeText(parsed.data.name) } : {}),
        ...(parsed.data.subjects ? { subjects: parsed.data.subjects.map(sanitizeText) } : {}),
      });
      if (typeof body.attendanceRate === "number") {
        t.attendanceRate = Math.min(100, Math.max(0, body.attendanceRate));
      }
      logActivity(db, {
        actorName: auth.user.name,
        actorRole: auth.user.role,
        category: "teacher",
        title: "Teacher updated",
        description: `Updated faculty record for ${t.name}.`,
      });
      return t;
    });

    if (!updated) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    return NextResponse.json({ teacher: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update teacher" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const auth = await requireApiAuth({ permission: "teachers:write" });
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  const removed = mutateDb((db) => {
    const idx = db.teachers.findIndex((x) => x.id === id);
    if (idx === -1) return null;
    const [target] = db.teachers.splice(idx, 1);
    logActivity(db, {
      actorName: auth.user.name,
      actorRole: auth.user.role,
      category: "teacher",
      title: "Teacher removed",
      description: `Removed faculty record for ${target.name}.`,
    });
    return target;
  });

  if (!removed) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
