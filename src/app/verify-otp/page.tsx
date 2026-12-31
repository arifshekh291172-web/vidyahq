"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle, Mail, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field, Input, Label } from "@/components/ui/input";

export default function VerifyOtpPage() {
  const router = useRouter();
  const [step, setStep] = React.useState<"request" | "verify">("request");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [info, setInfo] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to send OTP email.");
        toast.error(json.error ?? "OTP delivery failed.");
        return;
      }
      setInfo(json.message ?? "6-digit OTP sent to your email.");
      setStep("verify");
      toast.success("OTP sent to your inbox!");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(code)) {
      setError("Enter a valid 6-digit verification code.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", email, code }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Invalid OTP code.");
        return;
      }
      toast.success("OTP verified successfully!");
      router.push("/login");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Email OTP verification"
      subtitle="Enter your registered institute email to receive a 6-digit verification code."
    >
      {step === "request" ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          <Field label="Email address" htmlFor="otp-email" required>
            <Input
              id="otp-email"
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
            {loading ? "Sending OTP..." : "Send 6-Digit OTP"}
          </Button>
          <div className="text-center text-xs text-muted-foreground">
            <Link href="/login" className="hover:text-foreground">
              Back to login
            </Link>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          {info && (
            <div role="status" className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {info}
            </div>
          )}
          <div className="space-y-2.5">
            <Label htmlFor="otp-code">6-digit code sent to {email}</Label>
            <div className="relative">
              <div aria-hidden="true" className="grid grid-cols-6 gap-2.5">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={`flex h-14 items-center justify-center rounded-xl border text-xl font-semibold font-mono transition-colors ${
                      code.length === i
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                        : "border-border bg-surface"
                    }`}
                  >
                    {code[i] ?? ""}
                  </div>
                ))}
              </div>
              <input
                id="otp-code"
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                autoFocus
                aria-label="Enter 6-digit verification code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="absolute inset-0 h-full w-full cursor-text opacity-0"
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Code expires in 10 minutes. Maximum 5 verification attempts.
            </p>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {loading ? "Verifying..." : "Verify Code"}
          </Button>
          <div className="flex justify-between text-xs text-muted-foreground">
            <button
              type="button"
              onClick={() => {
                setStep("request");
                setCode("");
                setError(null);
              }}
              className="hover:text-foreground cursor-pointer"
            >
              Change email / Resend
            </button>
            <Link href="/login" className="hover:text-foreground">
              Back to login
            </Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
