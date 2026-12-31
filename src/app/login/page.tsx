import { readDb } from "@/lib/db";
import { getAppMode } from "@/lib/config";
import { LoginClient } from "@/components/auth/login-client";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const db = readDb();
  const showQuickAccess = getAppMode() !== "supabase";
  return (
    <LoginClient
      instituteName={db.institute.name}
      showQuickAccess={showQuickAccess}
    />
  );
}
