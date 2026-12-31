import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validators";
import { readDb, mutateDb } from "@/lib/db";
import { attachSessionCookie, verifyPassword } from "@/lib/auth";
import { getAppMode, isSupabaseConfigured } from "@/lib/config";
import type { UserRole } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login details" },
        { status: 400 }
      );
    }

    const { email, password, remember } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();
    const mode = getAppMode();

    if (mode === "supabase" && isSupabaseConfigured()) {
      const { createSupabaseServerClient } = await import("@/lib/supabase/server");
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message ?? "Invalid email or password" },
          { status: 401 }
        );
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, institute_id, full_name, email, role, avatar_color")
        .eq("id", data.user.id)
        .single();
      return NextResponse.json({
        user: {
          id: data.user.id,
          instituteId: profile?.institute_id ?? "",
          name: profile?.full_name ?? data.user.email,
          email: data.user.email,
          role: (profile?.role ?? "student") as UserRole,
          avatarColor: profile?.avatar_color ?? "#635BFF",
          isDemo: false,
        },
        redirectTo: "/dashboard",
      });
    }

    if (mode === "supabase") {
      return NextResponse.json(
        { error: "Supabase credentials are missing while NEXT_PUBLIC_APP_MODE=supabase." },
        { status: 503 }
      );
    }

    const db = readDb();
    const account = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!account || !verifyPassword(password, account.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    if (account.status === "inactive") {
      return NextResponse.json({ error: "This account is deactivated. Contact your admin." }, { status: 403 });
    }

    mutateDb((draft) => {
      const target = draft.users.find((u) => u.id === account.id);
      if (target) target.lastLoginAt = new Date().toISOString();
    });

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
    attachSessionCookie(res, sessionUser, Boolean(remember), req);
    return res;
  } catch {
    return NextResponse.json({ error: "Unable to process login request" }, { status: 500 });
  }
}
