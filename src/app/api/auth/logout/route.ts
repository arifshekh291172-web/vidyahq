import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { getAppMode, isSupabaseConfigured } from "@/lib/config";

export async function POST(req: Request) {
  const mode = getAppMode();
  if (mode === "supabase" && isSupabaseConfigured()) {
    try {
      const { createSupabaseServerClient } = await import("@/lib/supabase/server");
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // ignore signOut errors cleanly
    }
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res, req);
  return res;
}
