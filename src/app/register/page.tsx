import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";
import { readDb } from "@/lib/db";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  const db = readDb();
  return (
    <AuthShell
      instituteName={db.institute.name}
      title="Private Institute Portal"
      subtitle="Public registration is turned off for this personal workspace."
    >
      <div className="vhq-card space-y-4 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-foreground">Invite-Only Access</h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          This portal is exclusively used by <strong className="text-foreground">{db.institute.name}</strong>.
          To create a new manager, teacher, or student account, sign in as the Institute Owner and open{" "}
          <strong className="text-foreground">Settings → Administration</strong>.
        </p>
        <Button asChild className="w-full">
          <Link href="/login">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Go to Portal Login
          </Link>
        </Button>
      </div>
    </AuthShell>
  );
}
