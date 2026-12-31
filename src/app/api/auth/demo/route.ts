import { NextResponse } from "next/server";
import { z } from "zod";
import { getAppMode } from "@/lib/config";
import { readDb } from "@/lib/db";
import { attachSessionCookie } from "@/lib/auth";

const demoSchema = z.object({
  role: z.enum(["owner", "manager", "teacher", "student"]),
});

// Explicitly restricted to Demo Mode only; disabled when NEXT_PUBLIC_APP_MODE=supabase
export async function POST(req: Request) {
  if (getAppMode() === "supabase") {
    return NextResponse.json(
      { error: "Demo mode is disabled in production Supabase mode." },
      { status: 403 }
    );
  }
  try {
    const body = await req.json();
    const parsed = demoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid demo role" }, { status: 400 });
    }
    const db = readDb();
    const account = db.users.find((u) => u.role === parsed.data.role);
    if (!account) {
      return NextResponse.json({ error: "Demo account not found" }, { status: 404 });
    }
    const sessionUser = {
      id: account.id,
      instituteId: account.instituteId,
      name: account.name,
      email: account.email,
      role: account.role,
      avatarColor: account.avatarColor,
      studentId: account.studentId,
      teacherId: account.teacherId,
      isDemo: true,
    };
    const res = NextResponse.json({ user: sessionUser, redirectTo: "/dashboard" });
    attachSessionCookie(res, sessionUser, true, req);
    return res;
  } catch {
    return NextResponse.json({ error: "Unable to switch demo role" }, { status: 500 });
  }
}
