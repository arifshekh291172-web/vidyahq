"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/input";

export default function VerifyOtpPage() {
  const router = useRouter();
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(code)) {
      setError("Enter a valid 6-digit verification code.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    setLoading(false);
    toast.success("OTP format verified (wire Supabase OTP / SMS provider for live tokens).");
    router.push("/dashboard");
  }

  // Single accessible input styled as 6 digit slots (Modern Web Guidance)
  return (
    <AuthShell
      title="Two-step OTP verification"
      subtitle="Enter the 6-digit code sent to your email or phone."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="space-y-2.5">
          <Label htmlFor="otp-code">6-digit verification code</Label>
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
            Supports pasting a full 6-digit code and SMS autofill. Demo example:{" "}
            <code className="font-mono">482910</code>
          </p>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {loading ? "Verifying..." : "Verify & Continue"}
        </Button>
      </form>
    </AuthShell>
  );
}
