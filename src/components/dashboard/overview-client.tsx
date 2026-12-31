"use client";

import * as React from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Award,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Layers,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { useSession } from "@/components/dashboard/session-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/empty-state";
import { StaggerContainer, StaggerItem } from "@/components/ui/motion";
import { cn, formatCurrency, formatRelativeTime, formatShortDate } from "@/lib/utils";

type RangeKey = "today" | "7d" | "30d" | "month" | "custom";

export function OverviewClient() {
  const { user, instituteName } = useSession();
  const [range, setRange] = React.useState<RangeKey>("30d");
  const [customStart, setCustomStart] = React.useState("2026-12-01");
  const [customEnd, setCustomEnd] = React.useState("2026-12-31");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    fetch(`/api/overview?range=${range}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active) setData(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-9 w-72" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  // ================= STUDENT PORTAL OVERVIEW =================
  if (data.role === "student") {
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <Badge variant="info" className="mb-2">Student Portal</Badge>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
              Hello, {data.student.name}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              {data.student.studentCode} · {data.student.batchName}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/results">View Report Cards</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard/fees">My Fees</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Attendance Rate" value={`${data.kpis.attendancePct}%`} hint="Target ≥ 85%" icon={CalendarCheck} tone="teal" />
          <MetricCard label="Upcoming Exams" value={String(data.kpis.upcomingExamsCount)} hint="In your batch" icon={ClipboardList} tone="primary" />
          <MetricCard label="Pending Fees" value={formatCurrency(data.kpis.pendingFees)} hint={data.kpis.pendingFees === 0 ? "All cleared" : "Due soon"} icon={Wallet} tone={data.kpis.pendingFees > 0 ? "warning" : "teal"} />
          <MetricCard label="Latest Exam Score" value={`${data.kpis.latestScore}%`} hint="Most recent test" icon={Award} tone="secondary" />
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Recent Attendance Trend</CardTitle>
              <CardDescription>Daily presence score across your last 10 sessions.</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.attendanceTrend}>
                  <defs>
                    <linearGradient id="stuAtt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C7A9" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#22C7A9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Area type="monotone" dataKey="value" stroke="#16A38A" strokeWidth={2.5} fill="url(#stuAtt)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Today&apos;s Classes</CardTitle>
              <CardDescription>Your scheduled timetable sessions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {data.todayClasses.length === 0 ? (
                <p className="text-xs text-muted-foreground">No classes scheduled today.</p>
              ) : (
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                data.todayClasses.map((cls: any) => (
                  <div key={cls.id} className="flex items-center justify-between rounded-xl border border-border p-3">
                    <div>
                      <div className="text-xs font-semibold text-foreground">{cls.subject}</div>
                      <div className="text-[11px] text-muted-foreground">{cls.teacherName} · {cls.room}</div>
                    </div>
                    <Badge variant="default" className="font-mono">{cls.startTime}–{cls.endTime}</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {data.recentResults.length === 0 ? (
                <p className="text-xs text-muted-foreground">No published results yet.</p>
              ) : (
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                data.recentResults.map((res: any) => (
                  <div key={res.examId} className="flex items-center justify-between rounded-xl border border-border p-3">
                    <div>
                      <div className="text-xs font-semibold text-foreground">{res.examName}</div>
                      <div className="text-[11px] text-muted-foreground">{formatShortDate(res.examDate)}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold tabular-nums">{res.obtained}/{res.max}</span>
                      <Badge variant="success">{res.grade}</Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Announcements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {data.notices.map((n: any) => (
                <Link key={n.id} href="/dashboard/notices" className="block rounded-xl border border-border p-3 transition-colors hover:bg-[#F7F8FC] dark:hover:bg-[#1B243B]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">{n.title}</span>
                    <Badge variant={n.priority === "urgent" ? "danger" : "default"}>{n.priority}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">{n.content}</p>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ================= TEACHER PORTAL OVERVIEW =================
  if (data.role === "teacher") {
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <Badge variant="teal" className="mb-2">Faculty Cockpit</Badge>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
              Welcome, {data.teacher.name}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              {data.teacher.subjects.join(" · ")} · {data.teacher.qualification}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/exams">Enter Marks</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard/attendance">Mark Attendance</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Assigned Batches" value={String(data.kpis.assignedBatches)} hint="Active cohorts" icon={Layers} tone="primary" />
          <MetricCard label="Today's Classes" value={String(data.kpis.todayClasses)} hint="Scheduled slots" icon={CalendarDays} tone="secondary" />
          <MetricCard label="Total Students" value={String(data.kpis.totalStudents)} hint="Across your batches" icon={Users} tone="teal" />
          <MetricCard label="Pending Attendance" value={String(data.kpis.pendingAttendance)} hint={data.kpis.pendingAttendance ? "Action needed today" : "All submitted"} icon={AlertCircle} tone={data.kpis.pendingAttendance ? "warning" : "teal"} />
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Assigned Batches</CardTitle>
              <CardDescription>Click a cohort to manage students, timetable, or attendance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {data.assignedBatches.map((b: any) => (
                <Link key={b.id} href={`/dashboard/batches/${b.id}`} className="flex items-center justify-between rounded-xl border border-border p-4 transition-all hover:border-primary/40 hover:bg-[#F8F9FD] dark:hover:bg-[#1B243B]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                      <span className="text-sm font-semibold text-foreground">{b.name}</span>
                      <Badge variant="default" className="font-mono">{b.code}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{b.schedule} · {b.room}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold tabular-nums">{b.studentCount}/{b.capacity}</div>
                    <div className="text-[10px] text-muted-foreground">students</div>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Today&apos;s Classes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {data.todayClasses.map((cls: any) => (
                <div key={cls.id} className="flex items-center justify-between rounded-xl border border-border p-3">
                  <div>
                    <div className="text-xs font-semibold text-foreground">{cls.subject}</div>
                    <div className="text-[11px] text-muted-foreground">{cls.batchName} · {cls.room}</div>
                  </div>
                  <Badge variant="primary" className="font-mono">{cls.startTime}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ================= OWNER & MANAGER EXECUTIVE OVERVIEW =================
  const { kpis, charts, upcomingExams, recentActivities } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="mb-1.5 flex items-center gap-2">
            <Badge variant="primary">
              {user.role === "owner" ? "Owner Overview" : "Manager Operations"}
            </Badge>
            <span className="text-[11px] text-muted-foreground">{instituteName}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-[28px]">
            Executive Dashboard
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Real-time snapshot of admissions, attendance, fee collections, and academic outcomes.
          </p>
        </div>

        {/* Date range filters */}
        <div className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          {(
            [
              { id: "today", label: "Today" },
              { id: "7d", label: "Last 7 Days" },
              { id: "30d", label: "Last 30 Days" },
              { id: "month", label: "This Month" },
              { id: "custom", label: "Custom Range" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setRange(f.id)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                range === f.id
                  ? "border-primary bg-primary text-white shadow-sm"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {range === "custom" && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs">
          <span className="font-medium text-foreground">Custom window:</span>
          <input
            type="date"
            aria-label="Start date"
            value={customStart}
            onChange={(e) => setCustomStart(e.target.value)}
            className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs"
          />
          <span className="text-muted-foreground">to</span>
          <input
            type="date"
            aria-label="End date"
            value={customEnd}
            onChange={(e) => setCustomEnd(e.target.value)}
            className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs"
          />
        </div>
      )}

      {/* 8 KPI Cards */}
      <StaggerContainer className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4" stagger={0.04}>
        <StaggerItem><MetricCard label="Total Students" value={String(kpis.totalStudents)} hint={`${kpis.activeStudents} active enrolled`} delta="+8.4%" icon={Users} tone="primary" /></StaggerItem>
        <StaggerItem><MetricCard label="Active Teachers" value={String(kpis.activeTeachers)} hint="Faculty across subjects" icon={GraduationCap} tone="secondary" /></StaggerItem>
        <StaggerItem><MetricCard label="Total Batches" value={String(kpis.totalBatches)} hint="Running cohorts" icon={Layers} tone="info" /></StaggerItem>
        <StaggerItem><MetricCard label="Today's Attendance" value={`${kpis.todayAttendancePct}%`} hint={`Latest sheet: ${data.attendanceDateUsed}`} delta="+1.6%" icon={CalendarCheck} tone="teal" /></StaggerItem>
        <StaggerItem><MetricCard label="Period Fee Collection" value={formatCurrency(kpis.monthlyCollection)} hint={`Total: ${formatCurrency(kpis.totalCollected)}`} delta="+14.2%" icon={Wallet} tone="teal" /></StaggerItem>
        <StaggerItem><MetricCard label="Pending Fees" value={formatCurrency(kpis.pendingFees)} hint={`${kpis.overdueCount} overdue invoice(s)`} icon={AlertCircle} tone={kpis.overdueCount > 0 ? "danger" : "warning"} /></StaggerItem>
        <StaggerItem><MetricCard label="Upcoming Examinations" value={String(kpis.upcomingExamsCount)} hint="Scheduled tests" icon={ClipboardList} tone="primary" /></StaggerItem>
        <StaggerItem><MetricCard label="Recent Activities" value={String(recentActivities.length)} hint="Audit log entries" icon={Activity} tone="secondary" /></StaggerItem>
      </StaggerContainer>

      {/* 4 Analytics Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-start justify-between">
            <div>
              <CardTitle>Student Growth</CardTitle>
              <CardDescription>Cumulative enrollment trend across recent months.</CardDescription>
            </div>
            <Badge variant="success">Growing</Badge>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.studentGrowthChart}>
                <defs>
                  <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#635BFF" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#635BFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.22} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#7A8499" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#7A8499" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E4E8F1", fontSize: 12 }} />
                <Area type="monotone" dataKey="students" name="Students" stroke="#635BFF" strokeWidth={2.5} fill="url(#growthFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between">
            <div>
              <CardTitle>Monthly Fee Collection</CardTitle>
              <CardDescription>Collected revenue vs pending dues.</CardDescription>
            </div>
            <Badge variant="teal">INR (₹)</Badge>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.feeCollectionChart}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.22} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#7A8499" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#7A8499" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E4E8F1", fontSize: 12 }} formatter={(v) => formatCurrency(Number(v))} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                <Bar dataKey="collected" name="Collected" fill="#635BFF" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#22C7A9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Attendance Percentage</CardTitle>
            <CardDescription>Daily institute-wide presence rate from recorded registers.</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.attendanceChart}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.22} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#7A8499" }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: "#7A8499" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E4E8F1", fontSize: 12 }} formatter={(v) => [`${v}%`, "Attendance"]} />
                <Line type="monotone" dataKey="rate" stroke="#22C7A9" strokeWidth={2.5} dot={{ r: 3.5, fill: "#22C7A9" }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Batch Performance Comparison</CardTitle>
            <CardDescription>Average exam score vs attendance rate by cohort.</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.batchPerformanceChart}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.22} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#7A8499" }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#7A8499" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E4E8F1", fontSize: 12 }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                <Bar dataKey="attendance" name="Attendance %" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="avgScore" name="Avg Score %" fill="#22C7A9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row: Upcoming exams + Recent activities */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming Examinations</CardTitle>
              <CardDescription>Next scheduled assessments.</CardDescription>
            </div>
            <Button variant="ghost" size="xs" asChild>
              <Link href="/dashboard/exams">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {upcomingExams.length === 0 ? (
              <p className="text-xs text-muted-foreground">No upcoming examinations scheduled.</p>
            ) : (
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              upcomingExams.map((ex: any) => (
                <Link
                  key={ex.id}
                  href="/dashboard/exams"
                  className="flex items-center justify-between rounded-xl border border-border p-3 transition-colors hover:bg-[#F7F8FC] dark:hover:bg-[#1B243B]"
                >
                  <div>
                    <div className="text-xs font-semibold text-foreground">{ex.name}</div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      {ex.batchName} · {ex.startTime} ({ex.durationMinutes} min)
                    </div>
                  </div>
                  <Badge variant="primary">{formatShortDate(ex.examDate)}</Badge>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>Latest audit events across students, fees, and exams.</CardDescription>
            </div>
            <Button variant="ghost" size="xs" asChild>
              <Link href="/dashboard/reports">
                Reports <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {recentActivities.map((act: any) => (
              <div key={act.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-foreground">{act.title}</span>
                    <Badge variant="default" className="text-[10px] capitalize">{act.category}</Badge>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{act.description}</p>
                </div>
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {formatRelativeTime(act.createdAt)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const TONE_MAP = {
  primary: "bg-[#635BFF]/10 text-[#635BFF] dark:text-[#A5B4FC]",
  secondary: "bg-[#8B5CF6]/10 text-[#7C3AED] dark:text-[#C4B5FD]",
  teal: "bg-[#22C7A9]/12 text-[#0F766E] dark:text-[#5EEAD4]",
  info: "bg-blue-500/10 text-blue-600 dark:text-blue-300",
  warning: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  danger: "bg-red-500/10 text-red-600 dark:text-red-400",
};

function MetricCard({
  label,
  value,
  hint,
  delta,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  hint: string;
  delta?: string;
  icon: typeof Users;
  tone?: keyof typeof TONE_MAP;
}) {
  return (
    <Card interactive className="group overflow-hidden p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-xs ring-1 ring-inset ring-black/5 transition-transform duration-200 group-hover:scale-105 dark:ring-white/10", TONE_MAP[tone])}>
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-2.5 flex items-baseline gap-2">
        <span className="text-2xl font-semibold tracking-[-0.03em] tabular-nums text-foreground">
          {value}
        </span>
        {delta && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
            <TrendingUp className="h-2.5 w-2.5" aria-hidden="true" />
            {delta}
          </span>
        )}
      </div>
      <p className="mt-1 truncate text-[11px] text-muted-foreground">{hint}</p>
    </Card>
  );
}
