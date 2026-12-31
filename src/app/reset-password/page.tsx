"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const urlToken = searchParams.get("token") ?? "";
  const [token, setToken] = React.useState(urlToken);
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [show, setShow] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const strength =
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!token.trim()) {
      setError("Reset token is missing. Open the link from your email.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim(), password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Reset failed.");
        return;
      }
      setDone(true);
      toast.success("Password updated successfully!");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return done ? (
    <div className="vhq-card space-y-4 p-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-foreground">Password Updated</h2>
      <p className="text-xs text-muted-foreground">
        Your password has been securely changed in the database. Sign in with your new password.
      </p>
      <Button asChild className="w-full">
        <Link href="/login">Return to Login</Link>
      </Button>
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
      {!urlToken && (
        <Field label="Reset token from email" htmlFor="rp-token" required>
          <Input
            id="rp-token"
            name="token"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste reset token"
            className="font-mono text-xs"
          />
        </Field>
      )}
      <Field label="New password" htmlFor="rp-new" hint="8+ chars, 1 uppercase & 1 number" required>
        <div className="relative">
          <Input
            id="rp-new"
            name="newPassword"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pr-10"
          />
          <button
            type="button"
            aria-pressed={show}
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow((v) => !v)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
          {[1, 2, 3, 4].map((lvl) => (
            <div
              key={lvl}
              className={`h-1 flex-1 rounded-full ${
                strength >= lvl ? (lvl <= 2 ? "bg-amber-500" : "bg-emerald-500") : "bg-border"
              }`}
            />
          ))}
        </div>
      </Field>
      <Field label="Confirm new password" htmlFor="rp-confirm" required>
        <Input
          id="rp-confirm"
          name="confirmPassword"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        <KeyRound className="h-4 w-4" aria-hidden="true" />
        {loading ? "Updating..." : "Update Password"}
      </Button>
      <div className="text-center text-xs text-muted-foreground">
        Need a fresh link?{" "}
        <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
          Request reset email
        </Link>
      </div>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Set a new password"
      subtitle="Verify your reset token and choose a strong new password."
    >
      <React.Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-surface" />}>
        <ResetPasswordForm />
      </React.Suspense>
    </AuthShell>
  );
}
