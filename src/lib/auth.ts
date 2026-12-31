import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { SessionUser, UserRole } from "@/lib/types";
import { getAppMode, isSupabaseConfigured } from "@/lib/config";
import { hasPermission, type Permission } from "@/lib/rbac";

export const SESSION_COOKIE_NAME = "vhq_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) return configured;
  // Deterministic dev/demo fallback derived from workspace hint so server restarts keep local demo sessions working
  return crypto
    .createHash("sha256")
    .update(`vidyahq-local-session:${process.env.NEXT_PUBLIC_APP_URL ?? "localhost"}`)
    .digest("hex");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function signSessionToken(user: SessionUser, remember = true): string {
  const exp = Math.floor(Date.now() / 1000) + (remember ? SESSION_TTL_SECONDS : 60 * 60 * 12);
  const payload = Buffer.from(JSON.stringify({ ...user, exp }), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionUser & {
      exp: number;
    };
    if (!parsed.id || !parsed.role || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      id: parsed.id,
      instituteId: parsed.instituteId,
      name: parsed.name,
      email: parsed.email,
      role: parsed.role,
      avatarColor: parsed.avatarColor,
      studentId: parsed.studentId,
      teacherId: parsed.teacherId,
      isDemo: Boolean(parsed.isDemo),
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const mode = getAppMode();

  if (mode === "supabase" && isSupabaseConfigured()) {
    try {
      const { createSupabaseServerClient } = await import("@/lib/supabase/server");
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("id, institute_id, full_name, email, role, avatar_color")
          .eq("id", user.id)
          .single();
        if (profile) {
          return {
            id: profile.id,
            instituteId: profile.institute_id,
            name: profile.full_name,
            email: profile.email,
            role: profile.role as UserRole,
            avatarColor: profile.avatar_color ?? "#635BFF",
            isDemo: false,
          };
        }
      }
      return null;
    } catch {
      return null;
    }
  }

  // Strictly block demo fallback when NEXT_PUBLIC_APP_MODE=supabase
  if (mode === "supabase") {
    return null;
  }

  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

function shouldUseSecureCookie(req?: Request): boolean {
  if (req) {
    const proto = req.headers.get("x-forwarded-proto");
    if (proto) return proto.split(",")[0].trim() === "https";
    try {
      return new URL(req.url).protocol === "https:";
    } catch {
      // fall through
    }
  }
  return Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"));
}

export function attachSessionCookie(
  res: NextResponse,
  user: SessionUser,
  remember = true,
  req?: Request
): void {
  const token = signSessionToken(user, remember);
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(req),
    path: "/",
    maxAge: remember ? SESSION_TTL_SECONDS : undefined,
  });
}

export function clearSessionCookie(res: NextResponse, req?: Request): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(req),
    path: "/",
    maxAge: 0,
  });
}

export async function requireApiAuth(options?: {
  permission?: Permission;
  roles?: UserRole[];
}): Promise<{ user: SessionUser } | { error: NextResponse }> {
  const user = await getSessionUser();
  if (!user) {
    return {
      error: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  if (options?.roles && !options.roles.includes(user.role)) {
    return {
      error: NextResponse.json(
        { error: "You do not have permission to perform this action" },
        { status: 403 }
      ),
    };
  }
  if (options?.permission && !hasPermission(user.role, options.permission)) {
    return {
      error: NextResponse.json(
        { error: "Forbidden: insufficient role permissions" },
        { status: 403 }
      ),
    };
  }
  return { user };
}
