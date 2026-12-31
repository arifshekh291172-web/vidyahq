"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2, MailCheck, RefreshCw } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "verifying" | "verified" | "error">(
    token ? "verifying" : "idle"
  );
  const [message, setMessage] = React.useState<string | null>(null);
  const [sending, setSending] = React.useState(false);

  React.useEffect(() => {
    if (!token) return;
    let active = true;
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "confirm", token }),
    })
      .then((r) => r.json().then((j) => ({ ok: r.ok, j })))
      .then(({ ok, j }) => {
        if (!active) return;
        if (ok) {
          setStatus("verified");
          setMessage(j.message ?? "Your email has been verified.");
          toast.success("Email verified!");
        } else {
          setStatus("error");
          setMessage(j.error ?? "Invalid or expired verification link.");
        }
      })
      .catch(() => {
        if (!active) return;
        setStatus("error");
        setMessage("Network error while verifying email token.");
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setSending(true);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(json.error ?? "Could not send verification email.");
        toast.error(json.error ?? "Delivery failed.");
        return;
      }
      setStatus("idle");
      setMessage(json.message ?? "Verification link sent!");
      toast.success("Verification email sent!");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="vhq-card space-y-5 p-6">
      <div
        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
          status === "verified"
            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : status === "error"
              ? "bg-red-500/10 text-red-600 dark:text-red-400"
              : "bg-primary/10 text-primary"
        }`}
      >
        {status === "verified" ? (
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        ) : status === "error" ? (
          <AlertCircle className="h-7 w-7" aria-hidden="true" />
        ) : (
          <MailCheck className="h-7 w-7" aria-hidden="true" />
        )}
      </div>

      {status === "verifying" && (
        <p className="text-center text-sm text-muted-foreground">
          Validating verification token with server...
        </p>
      )}

      {message && (
        <div
          role={status === "error" ? "alert" : "status"}
          className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            status === "error"
              ? "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-300"
              : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          {message}
        </div>
      )}

      {status !== "verified" ? (
        <form onSubmit={handleSend} className="space-y-4">
          <Field label="Account email address" htmlFor="ve-email" required>
            <Input
              id="ve-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@yourinstitute.edu"
            />
          </Field>
          <Button type="submit" className="w-full" disabled={sending}>
            <RefreshCw className={`h-4 w-4 ${sending ? "animate-spin" : ""}`} aria-hidden="true" />
            {sending ? "Sending..." : "Send Verification Email"}
          </Button>
          <div className="flex justify-between text-xs text-muted-foreground">
            <Link href="/verify-otp" className="hover:text-foreground">
              Use 6-digit OTP →
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Back to login
            </Link>
          </div>
        </form>
      ) : (
        <Button asChild size="lg" className="w-full">
          <Link href="/login">Continue to Login</Link>
        </Button>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Verify your email"
      subtitle="Confirm your email address using a real verification link."
    >
      <React.Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-surface" />}>
        <VerifyEmailInner />
      </React.Suspense>
    </AuthShell>
  );
}
