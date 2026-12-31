import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getAppMode } from "@/lib/config";
import { readDb } from "@/lib/db";
import { SessionProvider } from "@/components/dashboard/session-context";
import { AppShell } from "@/components/dashboard/app-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const db = readDb();
  const appMode = getAppMode();

  return (
    <SessionProvider
      initialUser={user}
      appMode={appMode}
      initialInstituteName={db.institute.name}
    >
      <AppShell>{children}</AppShell>
    </SessionProvider>
  );
}
