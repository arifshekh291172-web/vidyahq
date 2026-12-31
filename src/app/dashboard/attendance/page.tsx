"use client";

import * as React from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { toast } from "sonner";
import {
  CalendarCheck,
  CalendarOff,
  CheckCircle2,
  Clock,
  Download,
  Save,
  XCircle,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/empty-state";
import { useSession } from "@/components/dashboard/session-context";
import { cn, exportToCsv } from "@/lib/utils";
import type { AttendanceStatus } from "@/lib/types";

const STATUS_META: Record<
  AttendanceStatus,
  { label: string; icon: typeof CheckCircle2; activeClass: string; badgeVariant: "success" | "danger" | "warning" | "info" }
> = {
  present: {
    label: "Present",
    icon: CheckCircle2,
    activeClass: "bg-emerald-600 text-white border-emerald-600 shadow-xs",
    badgeVariant: "success",
  },
  absent: {
    label: "Absent",
    icon: XCircle,
    activeClass: "bg-red-600 text-white border-red-600 shadow-xs",
    badgeVariant: "danger",
  },
  late: {
    label: "Late",
    icon: Clock,
    activeClass: "bg-orange-500 text-white border-orange-500 shadow-xs",
    badgeVariant: "warning",
  },
  leave: {
    label: "Leave",
    icon: CalendarOff,
    activeClass: "bg-blue-600 text-white border-blue-600 shadow-xs",
    badgeVariant: "info",
  },
};

export default function AttendancePage() {
  const { user } = useSession();
  const [date, setDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [batchId, setBatchId] = React.useState("all");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [entries, setEntries] = React.useState<Record<string, { status: AttendanceStatus; remarks: string }>>({});
  const [saving, setSaving] = React.useState(false);
  const [overwritePrompt, setOverwritePrompt] = React.useState(false);
  const [duplicateMsg, setDuplicateMsg] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ date, batchId, month: date.slice(0, 7) });
      const res = await fetch(`/api/attendance?${qs}`);
      const json = await res.json();
      setData(json);
      if (json.roster) {
        const map: Record<string, { status: AttendanceStatus; remarks: string }> = {};
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        for (const r of json.roster as any[]) {
          map[r.studentId] = { status: r.status, remarks: r.remarks ?? "" };
        }
        setEntries(map);
        if (batchId === "all" && json.batchId) setBatchId(json.batchId);
      }
    } finally {
      setLoading(false);
    }
  }, [date, batchId]);

  React.useEffect(() => {
    let active = true;
    const qs = new URLSearchParams({ date, batchId, month: date.slice(0, 7) });
    fetch(`/api/attendance?${qs}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setData(json);
        if (json.roster) {
          const map: Record<string, { status: AttendanceStatus; remarks: string }> = {};
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          for (const r of json.roster as any[]) {
            map[r.studentId] = { status: r.status, remarks: r.remarks ?? "" };
          }
          setEntries(map);
          if (batchId === "all" && json.batchId) setBatchId(json.batchId);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [date, batchId]);

  if (loading && !data) return <Skeleton className="h-96 w-full rounded-2xl" />;

  // ========== STUDENT PERSONAL ATTENDANCE VIEW ==========
  if (data?.role === "student") {
    const { summary, records } = data;
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">My Attendance</h1>
          <p className="mt-1 text-xs text-muted-foreground">Personal daily attendance record & summary.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { k: "Overall Rate", v: `${summary.percentage}%` },
            { k: "Present", v: String(summary.present) },
            { k: "Late", v: String(summary.late) },
            { k: "Absent", v: String(summary.absent) },
            { k: "Leave", v: String(summary.leave) },
          ].map((c) => (
            <Card key={c.k} className="p-4">
              <div className="text-[11px] text-muted-foreground">{c.k}</div>
              <div className="mt-1 text-2xl font-semibold tabular-nums">{c.v}</div>
            </Card>
          ))}
        </div>
        <Card className="overflow-hidden">
          <div className="vhq-table-scroll">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-[#F8F9FD] dark:bg-[#111728]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Remarks</th>
                  <th className="px-4 py-3">Marked By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {records.map((r: any) => {
                  const meta = STATUS_META[r.status as AttendanceStatus];
                  const Icon = meta.icon;
                  return (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-mono">{r.date}</td>
                      <td className="px-4 py-3">
                        <Badge variant={meta.badgeVariant}>
                          <Icon className="h-3 w-3" /> {meta.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{r.remarks || "—"}</td>
                      <td className="px-4 py-3">{r.markedBy}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  // ========== STAFF ATTENDANCE WORKSPACE ==========
  const roster = data?.roster ?? [];
  const batches = data?.batches ?? [];
  const history = data?.history ?? [];
  const monthlySummary = data?.monthlySummary ?? {};

  const counts = roster.reduce(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (acc: Record<AttendanceStatus, number>, r: any) => {
      const s = entries[r.studentId]?.status ?? "present";
      acc[s]++;
      return acc;
    },
    { present: 0, absent: 0, late: 0, leave: 0 }
  );

  function markAllPresent() {
    const next = { ...entries };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const r of roster as any[]) {
      next[r.studentId] = { ...(next[r.studentId] ?? { remarks: "" }), status: "present" };
    }
    setEntries(next);
    toast.info("All students set to Present. Click Save Attendance to persist.");
  }

  async function submitAttendance(overwrite = false) {
    if (!batchId || batchId === "all") return;
    setSaving(true);
    try {
      const payload = {
        batchId,
        date,
        overwrite,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        entries: (roster as any[]).map((r) => ({
          studentId: r.studentId,
          status: entries[r.studentId]?.status ?? "present",
          remarks: entries[r.studentId]?.remarks ?? "",
        })),
      };
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.status === 409) {
        setDuplicateMsg(json.error);
        setOverwritePrompt(true);
        return;
      }
      if (!res.ok) {
        toast.error(json.error ?? "Failed to save attendance.");
        return;
      }
      setOverwritePrompt(false);
      toast.success(`Saved attendance for ${json.savedCount} student(s).`);
      load();
    } finally {
      setSaving(false);
    }
  }

  function handleExport() {
    exportToCsv(
      `vidyahq-attendance-${date}.csv`,
      ["Date", "Student", "Student ID", "Batch", "Status", "Remarks", "Marked By"],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      history.map((h: any) => [h.date, h.studentName, h.studentCode, h.batchName, h.status, h.remarks, h.markedBy])
    );
    toast.success("Attendance report exported.");
  }

  // Monthly calendar days
  const [yr, mo] = date.slice(0, 7).split("-").map(Number);
  const daysInMonth = new Date(yr, mo, 0).getDate();
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
    const dayStr = `${date.slice(0, 7)}-${String(i + 1).padStart(2, "0")}`;
    return { day: i + 1, dateStr: dayStr, summary: monthlySummary[dayStr] };
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Attendance Management</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Mark daily registers with duplicate protection, review monthly calendars, and export history.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
          {user.role !== "student" && (
            <Button size="sm" disabled={saving} onClick={() => submitAttendance(false)}>
              <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save Attendance"}
            </Button>
          )}
        </div>
      </div>

      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap">
            <div>
              <label htmlFor="att-date" className="mb-1 block text-[11px] font-medium text-muted-foreground">Date</label>
              <Input id="att-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full sm:w-44" />
            </div>
            <div>
              <label htmlFor="att-batch" className="mb-1 block text-[11px] font-medium text-muted-foreground">Batch</label>
              <Select id="att-batch" value={batchId} onChange={(e) => setBatchId(e.target.value)} className="w-full sm:w-72">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {batches.map((b: any) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
              </Select>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {data?.alreadyMarked && <Badge variant="warning">Already recorded for this date</Badge>}
            <Button variant="secondary" size="sm" onClick={markAllPresent}>
              <CalendarCheck className="h-3.5 w-3.5" /> Mark All Present
            </Button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {(["present", "absent", "late", "leave"] as AttendanceStatus[]).map((st) => {
            const meta = STATUS_META[st];
            const Icon = meta.icon;
            return (
              <div key={st} className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
                  <Icon className="h-3.5 w-3.5" /> {meta.label}
                </span>
                <span className="text-sm font-semibold tabular-nums text-foreground">{counts[st]}</span>
              </div>
            );
          })}
        </div>
      </Card>

      <Tabs.Root defaultValue="daily" className="space-y-4">
        <Tabs.List className="no-scrollbar flex max-w-full overflow-x-auto rounded-xl border border-border bg-surface p-1 sm:inline-flex">
          {[
            { id: "daily", label: "Daily Sheet" },
            { id: "calendar", label: "Monthly Calendar" },
            { id: "history", label: "Attendance History" },
          ].map((t) => (
            <Tabs.Trigger
              key={t.id}
              value={t.id}
              className="rounded-lg px-4 py-1.5 text-xs font-medium text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-white cursor-pointer"
            >
              {t.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="daily">
          <Card className="overflow-hidden">
            <div tabIndex={0} role="region" aria-label="Daily attendance sheet" className="vhq-table-scroll">
              <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                <thead className="border-b border-border bg-[#F8F9FD] text-[11px] uppercase tracking-wider text-muted-foreground dark:bg-[#111728]">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Overall %</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {roster.map((r: any) => {
                    const current = entries[r.studentId] ?? { status: "present" as AttendanceStatus, remarks: "" };
                    return (
                      <tr key={r.studentId} className="hover:bg-[#F8F9FD] dark:hover:bg-[#1B243B]/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={r.name} color={r.avatarColor} size="sm" />
                            <span className="font-semibold text-foreground">{r.name}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-muted-foreground">{r.studentCode}</td>
                        <td className="px-4 py-3 tabular-nums font-medium">{r.attendanceRate}%</td>
                        <td className="px-4 py-3">
                          <div className="inline-flex flex-wrap gap-1">
                            {(["present", "absent", "late", "leave"] as AttendanceStatus[]).map((st) => {
                              const meta = STATUS_META[st];
                              const Icon = meta.icon;
                              const active = current.status === st;
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() =>
                                    setEntries((prev) => ({
                                      ...prev,
                                      [r.studentId]: { ...current, status: st },
                                    }))
                                  }
                                  className={cn(
                                    "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer",
                                    active
                                      ? meta.activeClass
                                      : "border-border bg-surface text-muted-foreground hover:text-foreground"
                                  )}
                                >
                                  <Icon className="h-3 w-3" aria-hidden="true" />
                                  {meta.label}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Input
                            id={`att-remark-${r.studentId}`}
                            name={`remark-${r.studentId}`}
                            aria-label={`Remarks for ${r.name}`}
                            value={current.remarks}
                            onChange={(e) =>
                              setEntries((prev) => ({
                                ...prev,
                                [r.studentId]: { ...current, remarks: e.target.value },
                              }))
                            }
                            placeholder="Optional note..."
                            className="h-8 min-h-[32px] text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </Tabs.Content>

        <Tabs.Content value="calendar">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Attendance Calendar ({date.slice(0, 7)})</CardTitle>
              <CardDescription>Click any date tile to open that day&apos;s attendance register.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {calendarDays.map((d) => {
                  const s = d.summary;
                  const total = s ? s.present + s.absent + s.late + s.leave : 0;
                  const pct = total ? Math.round(((s.present + s.late) / total) * 100) : null;
                  return (
                    <button
                      key={d.dateStr}
                      type="button"
                      onClick={() => setDate(d.dateStr)}
                      className={cn(
                        "flex flex-col rounded-xl border p-2.5 text-left transition-all hover:border-primary cursor-pointer",
                        date === d.dateStr ? "border-primary bg-primary/10" : "border-border bg-background",
                        pct !== null && pct >= 90 && "bg-emerald-500/8",
                        pct !== null && pct < 80 && "bg-red-500/8"
                      )}
                    >
                      <span className="text-xs font-semibold tabular-nums">{d.day}</span>
                      {pct !== null ? (
                        <>
                          <span className="mt-1 text-xs font-bold tabular-nums text-foreground">{pct}%</span>
                          <span className="text-[10px] text-muted-foreground">{s.present + s.late}/{total}</span>
                        </>
                      ) : (
                        <span className="mt-1 text-[10px] text-muted-foreground">—</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </Tabs.Content>

        <Tabs.Content value="history">
          <Card className="overflow-hidden">
            <div className="vhq-table-scroll">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-[#F8F9FD] dark:bg-[#111728]">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Batch</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Marked By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {history.map((h: any) => {
                    const meta = STATUS_META[h.status as AttendanceStatus];
                    return (
                      <tr key={h.id}>
                        <td className="px-4 py-2.5 font-mono">{h.date}</td>
                        <td className="px-4 py-2.5 font-medium">{h.studentName}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">{h.batchName}</td>
                        <td className="px-4 py-2.5">
                          <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
                        </td>
                        <td className="px-4 py-2.5">{h.markedBy}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </Tabs.Content>
      </Tabs.Root>

      <ConfirmDialog
        open={overwritePrompt}
        onOpenChange={setOverwritePrompt}
        title="Overwrite existing attendance?"
        description={duplicateMsg}
        confirmLabel="Update Existing Records"
        variant="primary"
        loading={saving}
        onConfirm={() => submitAttendance(true)}
      />
    </div>
  );
}
