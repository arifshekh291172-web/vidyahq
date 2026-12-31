"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import { toast } from "sonner";
import { ArrowLeft, Plus } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/empty-state";
import { useSession } from "@/components/dashboard/session-context";

export default function BatchDetailPage() {
  const { user } = useSession();
  const canWrite = user.role === "owner" || user.role === "manager";
  const params = useParams<{ id: string }>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [selectedAdd, setSelectedAdd] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/batches/${params.id}`);
      const json = await res.json();
      if (res.ok) setData(json);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  React.useEffect(() => {
    let active = true;
    fetch(`/api/batches/${params.id}`)
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (active && ok) setData(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  async function enrollExisting() {
    if (!selectedAdd) return;
    const res = await fetch(`/api/batches/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addStudentId: selectedAdd }),
    });
    if (res.ok) {
      toast.success("Student assigned to batch.");
      setSelectedAdd("");
      load();
    }
  }

  if (loading || !data) return <Skeleton className="h-80 w-full rounded-2xl" />;
  const { batch, teacher, students, availableStudents, timetable, attendanceTrend } = data;

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" asChild>
        <Link href="/dashboard/batches"><ArrowLeft className="h-3.5 w-3.5" /> Back to Batches</Link>
      </Button>

      <Card className="p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="primary" className="font-mono">{batch.code}</Badge>
              <Badge variant="teal">{batch.program}</Badge>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">{batch.name}</h1>
            <p className="mt-1 text-xs text-muted-foreground">
              {batch.schedule} · {batch.room} · Lead: {teacher?.name ?? "Unassigned"}
            </p>
          </div>
          <Button asChild size="sm">
            <Link href="/dashboard/attendance">Mark Attendance</Link>
          </Button>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader><CardTitle>Batch Attendance Trend</CardTitle></CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceTrend}>
                <defs>
                  <linearGradient id="batAtt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={batch.color} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={batch.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="rate" stroke={batch.color} strokeWidth={2.5} fill="url(#batAtt)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader><CardTitle>Weekly Timetable</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {timetable.map((slot: any) => (
              <div key={slot.id} className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs">
                <div>
                  <span className="font-semibold text-foreground">{slot.subject}</span>
                  <span className="ml-2 text-muted-foreground">{slot.room}</span>
                </div>
                <Badge variant="default" className="font-mono">{slot.dayOfWeek} {slot.startTime}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-sm font-semibold">Enrolled Students ({students.length}/{batch.capacity})</h2>
          {canWrite && availableStudents.length > 0 && (
            <div className="flex gap-2">
              <Select aria-label="Assign existing student" value={selectedAdd} onChange={(e) => setSelectedAdd(e.target.value)} className="w-56">
                <option value="">Assign student...</option>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {availableStudents.map((s: any) => <option key={s.id} value={s.id}>{s.name} ({s.studentCode})</option>)}
              </Select>
              <Button size="sm" onClick={enrollExisting}><Plus className="h-3.5 w-3.5" /> Assign</Button>
            </div>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {students.map((s: any) => (
            <Link key={s.id} href={`/dashboard/students/${s.id}`} className="flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-[#F7F8FC] dark:hover:bg-[#1B243B]">
              <Avatar name={s.name} color={s.avatarColor} size="sm" />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-foreground">{s.name}</div>
                <div className="font-mono text-[10px] text-muted-foreground">{s.studentCode}</div>
              </div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
