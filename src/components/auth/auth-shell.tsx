"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { VidyaHQLogo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function AuthShell({
  title,
  subtitle,
  instituteName = "VidyaHQ",
  children,
}: {
  title: string;
  subtitle: string;
  instituteName?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left branding panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0B1020] p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,91,255,0.38),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(34,199,169,0.22),transparent_55%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] [background-size:36px_36px]"
        />

        <div className="relative z-10 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <VidyaHQLogo inverted showText={false} />
            <span className="text-lg font-semibold tracking-[-0.025em] text-white">
              {instituteName}
            </span>
          </Link>
        </div>

        <div className="relative z-10 my-auto max-w-md py-12">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-[#C7D2FE] backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-[#22C7A9]" aria-hidden="true" />
            Private Institute Workspace
          </div>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] leading-tight">
            One Private Portal for{" "}
            <span className="text-[#A5B4FC]">Your Institute Operations.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Authorized access only for the institute owner, operations manager, faculty members, and enrolled students.
          </p>

          <ul className="mt-8 space-y-3.5 text-xs text-slate-200">
            <li className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#635BFF]/25 text-[#A5B4FC]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              Strict role-based access control on every screen & API
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#22C7A9]/20 text-[#5EEAD4]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </span>
              Attendance registers, fee receipts, exams & timetables
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#8B5CF6]/25 text-[#DDD6FE]">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </span>
              Public registration disabled — owner manages all accounts
            </li>
          </ul>
        </div>

        <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
          <p className="text-xs font-medium text-slate-200">
            Need login credentials?
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Contact your Institute Owner to create or reset your account from Settings → Administration.
          </p>
        </div>
      </aside>

      {/* Right form panel */}
      <main
        id="main-content"
        className="flex flex-col bg-background px-4 py-6 sm:px-8 lg:col-span-7 lg:px-12"
      >
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to portal home
          </Link>
          <div className="flex items-center gap-2">
            <div className="lg:hidden">
              <VidyaHQLogo size="sm" showText={false} />
            </div>
            <ThemeToggle />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto my-auto w-full max-w-md py-8 sm:py-10"
        >
          <div className="mb-7">
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[28px]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </motion.div>
      </main>
    </div>
  );
}
