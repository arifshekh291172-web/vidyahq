import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { readDb, mutateDb, logActivity } from "@/lib/db";
import { teacherSchema } from "@/lib/validators";
import { makeId, sanitizeText } from "@/lib/utils";

const COLORS = ["#635BFF", "#8B5CF6", "#22C7A9", "#3B82F6", "#EC4899", "#F59E0B"];

export async function GET() {
  const auth = await requireApiAuth({ permission: "teachers:read" });
  if ("error" in auth) return auth.error;

  const db = readDb();
  const teachers = db.teachers.map((t) => {
    const assignedBatches = db.batches.filter((b) => b.teacherId === t.id);
    const batchIds = new Set(assignedBatches.map((b) => b.id));
    const studentCount = db.students.filter((s) => batchIds.has(s.batchId)).length;
    return {
      ...t,
      batches: assignedBatches.map((b) => ({ id: b.id, name: b.name, code: b.code })),
      studentCount,
    };
  });
  return NextResponse.json({ teachers, batches: db.batches });
}

export async function POST(req: Request) {
  const auth = await requireApiAuth({ permission: "teachers:write" });
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = teacherSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid teacher data" },
        { status: 400 }
      );
    }

    const teacher = mutateDb((db) => {
      const created = {
        id: makeId("tch"),
        instituteId: db.institute.id,
        employeeCode: `FAC-${101 + db.teachers.length}`,
        name: sanitizeText(parsed.data.name),
        email: parsed.data.email.trim().toLowerCase(),
        phone: sanitizeText(parsed.data.phone),
        subjects: parsed.data.subjects.map(sanitizeText),
        qualification: sanitizeText(parsed.data.qualification),
        experienceYears: parsed.data.experienceYears,
        joiningDate: parsed.data.joiningDate,
        monthlySalary: parsed.data.monthlySalary,
        status: parsed.data.status,
        attendanceRate: 100,
        performanceScore: 4.5,
        avatarColor: COLORS[db.teachers.length % COLORS.length],
        bio: sanitizeText(parsed.data.bio ?? ""),
      };
      db.teachers.unshift(created);
      logActivity(db, {
        actorName: auth.user.name,
        actorRole: auth.user.role,
        category: "teacher",
        title: "Teacher added",
        description: `${created.name} joined faculty (${created.subjects.join(", ")}).`,
      });
      return created;
    });

    return NextResponse.json({ teacher }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create teacher" }, { status: 500 });
  }
}
