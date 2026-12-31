"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, ArrowRight, Shield, GraduationCap, UserCog, User } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Field, Input } from "@/components/ui/input";
import type { UserRole } from "@/lib/types";

const DEMO_ROLES: Array<{
  role: UserRole;
  label: string;
  email: string;
  icon: typeof Shield;
}> = [
  { role: "owner", label: "Owner / Admin", email: "owner@vidyahq.demo", icon: Shield },
  { role: "manager", label: "Manager", email: "manager@vidyahq.demo", icon: UserCog },
  { role: "teacher", label: "Teacher", email: "teacher@vidyahq.demo", icon: GraduationCap },
  { role: "student", label: "Student", email: "student@vidyahq.demo", icon: User },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [demoLoading, setDemoLoading] = React.useState<UserRole | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Invalid email or password");
        return;
      }
      toast.success(`Welcome back, ${data.user?.name ?? ""}!`);
      router.push(data.redirectTo ?? "/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(role: UserRole) {
    setError(null);
    setDemoLoading(role);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Demo mode is disabled in this environment.");
        return;
      }
      toast.success(`Entered Preview Demo Mode as ${data.user.name}`);
      router.push(data.redirectTo ?? "/dashboard");
      router.refresh();
    } catch {
      setError("Could not launch demo session.");
    } finally {
      setDemoLoading(null);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your VidyaHQ workspace to continue."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <Field label="Email address" htmlFor="login-email" required>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@institute.edu"
          />
        </Field>

        <Field label="Password" htmlFor="login-password" required>
          <div className="relative">
            <Input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="pr-10"
            />
            <button
              type="button"
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <div className="flex items-center justify-between pt-0.5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-border"
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
        <span>Don&apos;t have an institute account?</span>
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Start free trial
        </Link>
      </div>

      {/* Clearly labeled Preview Demo Mode switcher */}
      <div className="mt-8 rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">
            Preview Demo Mode
          </span>
          <Badge variant="warning">Illustrative data</Badge>
        </div>
        <p className="mb-3 text-[11px] leading-relaxed text-muted-foreground">
          Explore role-based dashboards instantly (disabled when Supabase production mode is enforced). Password for demo emails:{" "}
          <code className="rounded bg-[#F1F3FA] px-1.5 py-0.5 font-mono text-[10px] dark:bg-[#1E2740]">
            VidyaHQ@2026
          </code>
        </p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_ROLES.map((item) => (
            <button
              key={item.role}
              type="button"
              disabled={demoLoading !== null}
              onClick={() => handleDemoLogin(item.role)}
              className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-left text-xs transition-all hover:border-primary/50 hover:bg-primary/5 cursor-pointer disabled:opacity-50"
            >
              <item.icon className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span className="truncate font-medium text-foreground">
                {demoLoading === item.role ? "Opening..." : item.label}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground">
          <Link href="/verify-otp" className="hover:text-foreground">
            OTP verification screen →
          </Link>
          <Link href="/verify-email" className="hover:text-foreground">
            Email verification →
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
