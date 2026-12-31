import { NextResponse } from "next/server";

// Public self-registration is disabled for private single-institute usage.
// Owners add manager, teacher, and student accounts from Settings → Administration.
export async function POST() {
  if (process.env.ALLOW_PUBLIC_REGISTRATION !== "true") {
    return NextResponse.json(
      {
        error:
          "Public signup is disabled for this private institute portal. Please ask the Institute Owner to create your account in Settings → Administration.",
      },
      { status: 403 }
    );
  }
  return NextResponse.json(
    { error: "Configure Supabase Auth or use Settings → Administration to add users." },
    { status: 400 }
  );
}
