"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
} from "recharts";
import {
  CheckCircle2,
  Clock,
  TrendingUp,
  Users,
  Wallet,
  CalendarCheck,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const revenueSeries = [
  { month: "Jul", value: 240 },
  { month: "Aug", value: 285 },
  { month: "Sep", value: 310 },
  { month: "Oct", value: 342 },
  { month: "Nov", value: 398 },
  { month: "Dec", value: 465 },
];

const attendanceSeries = [
  { month: "Mon", value: 94 },
  { month: "Tue", value: 96 },
  { month: "Wed", value: 92 },
  { month: "Thu", value: 97 },
  { month: "Fri", value: 95 },
  { month: "Sat", value: 91 },
];

export function HeroDashboardPreview() {
  const [tab, setTab] = React.useState<"overview" | "attendance" | "fees">("overview");

  return (
    <div className="relative">
      {/* Subtle aura behind dashboard mock */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[32px] bg-gradient-to-tr from-[#635BFF]/20 via-[#8B5CF6]/14 to-[#22C7A9]/18 blur-2xl"
      />
      <div className="overflow-hidden rounded-2xl border border-white/70 bg-surface/95 shadow-[0_28px_80px_-24px_rgba(23,32,51,0.22)] backdrop-blur-xl dark:border-[#2B3759] dark:shadow-[0_28px_80px_-24px_rgba(0,0,0,0.65)]">
        {/* Mock window bar */}
        <div className="flex items-center justify-between gap-2 border-b border-border bg-[#F8F9FD] px-3.5 py-2.5 sm:px-4 dark:bg-[#111728]">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400/80" />
            <span className="ml-1.5 truncate text-[11px] font-medium text-muted-foreground">
              app.vidyahq.com/dashboard
            </span>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-[#22C7A9]/12 px-2 py-0.5 text-[10px] font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
            Illustrative preview
          </span>
        </div>

        {/* Mini tabs */}
        <div className="flex items-center gap-1 border-b border-border px-4 py-2">
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "attendance", label: "Attendance" },
              { id: "fees", label: "Fee Ledger" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                tab === item.id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="overflow-hidden p-4 sm:p-5">
          <AnimatePresence mode="wait">
          {tab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: "Students", value: "1,248", delta: "+8.4%", icon: Users, color: "text-[#635BFF]" },
                  { label: "Attendance", value: "95.2%", delta: "+1.8%", icon: CalendarCheck, color: "text-[#16A38A]" },
                  { label: "Collected", value: "₹4.65L", delta: "+16%", icon: Wallet, color: "text-[#8B5CF6]" },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-border bg-[#FAFBFD] p-3 dark:bg-[#111728]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium text-muted-foreground">
                        {kpi.label}
                      </span>
                      <kpi.icon className={cn("h-3.5 w-3.5", kpi.color)} aria-hidden="true" />
                    </div>
                    <div className="mt-1.5 text-base font-semibold tracking-tight tabular-nums text-foreground sm:text-lg">
                      {kpi.value}
                    </div>
                    <div className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                      <TrendingUp className="h-2.5 w-2.5" aria-hidden="true" />
                      {kpi.delta}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-border bg-surface p-3.5 dark:bg-[#111728]">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      Monthly Fee Collection
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      ₹ in thousands · Illustrative trend
                    </div>
                  </div>
                  <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    +16.8% MoM
                  </span>
                </div>
                <div className="h-[150px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueSeries}>
                      <defs>
                        <linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#635BFF" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#635BFF" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                        padding={{ left: 10, right: 10 }}
                        tick={{ fontSize: 10, fill: "#7A8499" }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 10,
                          border: "1px solid #E4E8F1",
                          fontSize: 11,
                        }}
                        formatter={(v) => [`₹${v}K`, "Collected"]}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#635BFF"
                        strokeWidth={2.2}
                        fill="url(#heroGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-border bg-[#FAFBFD] px-3.5 py-2.5 dark:bg-[#111728]">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#22C7A9]/15 text-[#0F766E] dark:text-[#5EEAD4]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-xs font-medium text-foreground">
                      JEE Pinnacle Mid-Term Results
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      40 scorecards published · Report cards ready
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-medium text-muted-foreground">2m ago</span>
              </div>
            </motion.div>
          )}

          {tab === "attendance" && (
            <motion.div
              key="attendance"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-3"
            >
              <div className="h-[140px] w-full rounded-xl border border-border bg-[#FAFBFD] p-3 dark:bg-[#111728]">
                <div className="mb-1 text-[11px] font-semibold text-foreground">
                  Weekly Attendance Rate (%)
                </div>
                <ResponsiveContainer width="100%" height="85%">
                  <AreaChart data={attendanceSeries}>
                    <defs>
                      <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22C7A9" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#22C7A9" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#7A8499" }} />
                    <Tooltip contentStyle={{ borderRadius: 10, fontSize: 11 }} />
                    <Area type="monotone" dataKey="value" stroke="#16A38A" strokeWidth={2.2} fill="url(#attGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {[
                  { name: "Ananya Iyer", code: "VHQ-26-102", status: "Present", badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", icon: CheckCircle2 },
                  { name: "Vihaan Mehta", code: "VHQ-26-103", status: "Late", badge: "bg-amber-500/10 text-amber-800 dark:text-amber-300", icon: Clock },
                  { name: "Kabir Malhotra", code: "VHQ-26-105", status: "Absent", badge: "bg-red-500/10 text-red-700 dark:text-red-300", icon: AlertCircle },
                ].map((row) => (
                  <div
                    key={row.code}
                    className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-medium text-foreground">{row.name}</div>
                      <div className="font-mono text-[10px] text-muted-foreground">{row.code}</div>
                    </div>
                    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", row.badge)}>
                      <row.icon className="h-3 w-3" aria-hidden="true" />
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {tab === "fees" && (
            <motion.div
              key="fees"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-2.5"
            >
              {[
                { inv: "INV-26-Q4-201", name: "Aarav Sharma", amt: "₹22,950", status: "Paid", cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
                { inv: "INV-26-Q4-202", name: "Ananya Iyer", amt: "₹12,750", status: "Partial", cls: "bg-amber-500/10 text-amber-800 dark:text-amber-300" },
                { inv: "INV-26-Q4-203", name: "Vihaan Mehta", amt: "₹25,500", status: "Pending", cls: "bg-blue-500/10 text-blue-700 dark:text-blue-300" },
                { inv: "INV-26-Q4-204", name: "Diya Kapoor", amt: "₹25,500", status: "Overdue", cls: "bg-red-500/10 text-red-700 dark:text-red-300" },
              ].map((row) => (
                <div
                  key={row.inv}
                  className="flex items-center justify-between rounded-xl border border-border bg-[#FAFBFD] px-3.5 py-2.5 text-xs dark:bg-[#111728]"
                >
                  <div>
                    <div className="font-medium text-foreground">{row.name}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">{row.inv}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold tabular-nums text-foreground">{row.amt}</span>
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", row.cls)}>
                      {row.status}
                    </span>
                  </div>
                </div>
              ))}
              <div className="pt-1 text-center text-[11px] text-muted-foreground">
                Automatic receipt numbers · Partial payments · Refund audit trail
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>

      {/* Floating micro badge positioned cleanly below preview card without overlapping content */}
      <div className="mt-3 flex justify-end sm:justify-start">
        <div className="inline-flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-2 shadow-md">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#635BFF]/10 text-[#635BFF]">
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-foreground">42% Faster Collection</div>
            <div className="text-[10px] text-muted-foreground">Illustrative benchmark</div>
          </div>
        </div>
      </div>
    </div>
  );
}
