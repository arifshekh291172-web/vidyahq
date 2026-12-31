import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validators";
import { mutateDb, logActivity } from "@/lib/db";
import { attachSessionCookie, hashPassword } from "@/lib/auth";
import { getAppMode, isSupabaseConfigured } from "@/lib/config";
import { makeId, sanitizeText } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration details" },
        { status: 400 }
      );
    }

    const { instituteName, name, email, phone, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();
    const mode = getAppMode();

    if (mode === "supabase" && isSupabaseConfigured()) {
      const { createSupabaseServerClient } = await import("@/lib/supabase/server");
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: { full_name: sanitizeText(name), institute_name: sanitizeText(instituteName), phone: sanitizeText(phone), role: "owner" },
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/verify-email`,
        },
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({
        ok: true,
        needsEmailVerification: !data.session,
        redirectTo: data.session ? "/dashboard" : "/verify-email",
      });
    }

    if (mode === "supabase") {
      return NextResponse.json({ error: "Supabase credentials are not configured." }, { status: 503 });
    }

    const result = mutateDb((db) => {
      if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { error: "An account with this email already exists." as const };
      }
      const userId = makeId("usr");
      const cleanName = sanitizeText(name);
      const cleanInst = sanitizeText(instituteName);
      const user = {
        id: userId,
        instituteId: db.institute.id,
        name: cleanName,
        email: normalizedEmail,
        phone: sanitizeText(phone),
        passwordHash: hashPassword(password),
        role: "owner" as const,
        avatarColor: "#635BFF",
        status: "active" as const,
        emailVerified: true,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      db.users.push(user);
      db.institute.name = cleanInst;
      logActivity(db, {
        actorName: cleanName,
        actorRole: "owner",
        category: "system",
        title: "Institute account created",
        description: `${cleanName} registered ${cleanInst} (Demo workspace).`,
      });
      return { user };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    const sessionUser = {
      id: result.user.id,
      instituteId: result.user.instituteId,
      name: result.user.name,
      email: result.user.email,
      role: result.user.role,
      avatarColor: result.user.avatarColor,
      isDemo: true,
    };
    const res = NextResponse.json({ user: sessionUser, redirectTo: "/verify-email?demo=1" }, { status: 201 });
    attachSessionCookie(res, sessionUser, true, req);
    return res;
  } catch {
    return NextResponse.json({ error: "Unable to complete registration" }, { status: 500 });
  }
}
