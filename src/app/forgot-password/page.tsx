"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CheckCircle2, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [sent, setSent] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    setLoading(false);
    setSent(true);
    toast.success("Password reset instructions prepared.");
  }

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your registered email and we'll send reset instructions."
    >
      {sent ? (
        <div className="vhq-card space-y-4 p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-foreground">Check your inbox</h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            If an account exists for <strong className="text-foreground">{email}</strong>, a password reset link has been queued. In Demo Mode, email delivery is simulated.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Button asChild>
              <Link href="/reset-password">Continue to Reset Password</Link>
            </Button>
            <Button variant="ghost" onClick={() => setSent(false)}>
              Use a different email
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Registered email" htmlFor="fp-email" required>
            <Input
              id="fp-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@institute.edu"
            />
          </Field>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            <Mail className="h-4 w-4" aria-hidden="true" />
            {loading ? "Sending link..." : "Send Reset Link"}
          </Button>
          <div className="text-center text-xs text-muted-foreground">
            Remembered your password?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Back to login
            </Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
