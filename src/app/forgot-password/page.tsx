"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [sentMessage, setSentMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to send password reset email.");
        toast.error(json.error ?? "Email delivery failed.");
        return;
      }
      setSentMessage(json.message ?? "Password reset link sent to your inbox.");
      toast.success("Password reset email sent!");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your registered email to receive a real password reset link."
    >
      {sentMessage ? (
        <div className="vhq-card space-y-4 p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-foreground">Email Dispatched</h2>
          <p className="text-xs leading-relaxed text-muted-foreground">{sentMessage}</p>
          <div className="flex flex-col gap-2 pt-2">
            <Button asChild>
              <Link href="/login">Back to Login</Link>
            </Button>
            <Button variant="ghost" onClick={() => setSentMessage(null)}>
              Try another email
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          <Field label="Registered email" htmlFor="fp-email" required>
            <Input
              id="fp-email"
              name="email"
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
            {loading ? "Sending email..." : "Send Reset Link"}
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
