"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { MailCheck, RefreshCw } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";

export default function VerifyEmailPage() {
  const [resending, setResending] = React.useState(false);

  async function handleResend() {
    setResending(true);
    await new Promise((r) => setTimeout(r, 400));
    setResending(false);
    toast.success("Verification link resent (configure Resend/Supabase SMTP for live delivery).");
  }

  return (
    <AuthShell
      title="Verify your email"
      subtitle="We sent a confirmation link to activate your institute workspace."
    >
      <div className="vhq-card space-y-5 p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <MailCheck className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Click the verification link in your email to unlock full workspace access. In Demo Mode, your session is already active so you can continue straight to your dashboard.
        </p>
        <div className="flex flex-col gap-2.5">
          <Button asChild size="lg">
            <Link href="/dashboard">Continue to Dashboard</Link>
          </Button>
          <Button variant="outline" disabled={resending} onClick={handleResend}>
            <RefreshCw className={`h-4 w-4 ${resending ? "animate-spin" : ""}`} aria-hidden="true" />
            {resending ? "Resending..." : "Resend verification email"}
          </Button>
          <Button variant="ghost" asChild size="sm">
            <Link href="/verify-otp">Verify using 6-digit OTP instead</Link>
          </Button>
        </div>
      </div>
    </AuthShell>
  );
}
