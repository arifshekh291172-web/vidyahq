"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, CalendarDays, MapPin, Plus, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/empty-state";
import { StaggerContainer, StaggerItem } from "@/components/ui/motion";
import { useSession } from "@/components/dashboard/session-context";
import { formatCurrency } from "@/lib/utils";
import type { Batch } from "@/lib/types";

interface BatchRow extends Batch {
  teacherName: string;
  enrolledCount: number;
  attendanceRate: number;
}

export default function BatchesPage() {
  const { user } = useSession();
  const canWrite = user.role === "owner" || user.role === "manager";
  const [batches, setBatches] = React.useState<BatchRow[]>([]);
  const [teachers, setTeachers] = React.useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    name: "",
    code: "",
    program: "Engineering Entrance",
    subjectsText: "Physics, Mathematics, Chemistry",
    teacherId: "",
    schedule: "Mon–Fri · 08:00 AM – 10:30 AM",
    room: "Room 201",
    capacity: 35,
    monthlyFee: 7000,
    startDate: new Date().toISOString().slice(0, 10),
    color: "#635BFF",
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/batches");
      const data = await res.json();
      setBatches(data.batches ?? []);
      setTeachers(data.teachers ?? []);
      if (data.teachers?.[0]?.id && !form.teacherId) {
        setForm((p) => ({ ...p, teacherId: data.teachers[0].id }));
      }
    } finally {
      setLoading(false);
    }
  }, [form.teacherId]);

  React.useEffect(() => {
    let active = true;
    fetch("/api/batches")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setBatches(data.batches ?? []);
        setTeachers(data.teachers ?? []);
        if (data.teachers?.[0]?.id) {
          setForm((p) => (p.teacherId ? p : { ...p, teacherId: data.teachers[0].id }));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        code: form.code,
        program: form.program,
        subjects: form.subjectsText.split(",").map((s) => s.trim()).filter(Boolean),
        teacherId: form.teacherId,
        schedule: form.schedule,
        room: form.room,
        capacity: Number(form.capacity),
        monthlyFee: Number(form.monthlyFee),
        startDate: form.startDate,
        color: form.color,
        status: "active",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to create batch");
      return;
    }
    toast.success("Batch created!");
    setModalOpen(false);
    load();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">Batches</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage cohorts, capacity utilization, lead faculty, and subject allocations.
          </p>
        </div>
        {canWrite && (
          <Button size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Create Batch
          </Button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-60 rounded-2xl" />)}
        </div>
      ) : (
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" stagger={0.05}>
          {batches.map((b) => {
            const pct = Math.min(100, Math.round((b.enrolledCount / Math.max(1, b.capacity)) * 100));
            return (
              <StaggerItem key={b.id}>
                <Card interactive className="flex h-full flex-col overflow-hidden">
                <div className="h-1.5 w-full" style={{ backgroundColor: b.color }} />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="default" className="font-mono">{b.code}</Badge>
                      <h2 className="mt-2 text-base font-semibold text-foreground">{b.name}</h2>
                      <p className="text-xs text-muted-foreground">{b.program}</p>
                    </div>
                    <Badge variant="success">{b.attendanceRate}% att.</Badge>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {b.subjects.map((sub) => (
                      <span key={sub} className="rounded-md bg-[#F1F3FA] px-2 py-0.5 text-[10px] font-medium text-muted-foreground dark:bg-[#1E2740]">
                        {sub}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5" /> {b.schedule}</div>
                    <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {b.room} · Lead: <span className="font-medium text-foreground">{b.teacherName}</span></div>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Users className="h-3 w-3" /> Capacity
                      </span>
                      <span className="font-semibold tabular-nums">{b.enrolledCount} / {b.capacity} ({pct}%)</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: b.color }} />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-border pt-3">
                    <span className="text-xs font-semibold tabular-nums text-foreground">
                      {formatCurrency(b.monthlyFee)}<span className="font-normal text-muted-foreground">/mo</span>
                    </span>
                    <Button variant="ghost" size="xs" asChild>
                      <Link href={`/dashboard/batches/${b.id}`}>
                        Open Batch <ArrowRight className="h-3 w-3" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </Card>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      <Modal open={modalOpen} onOpenChange={setModalOpen} title="Create New Batch" size="lg">
        <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
          <Field label="Batch name" htmlFor="b-name" required>
            <Input id="b-name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="JEE FastTrack 2027" />
          </Field>
          <Field label="Batch code" htmlFor="b-code" required>
            <Input id="b-code" required value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} placeholder="JEE-FT27" />
          </Field>
          <Field label="Program" htmlFor="b-prog" required>
            <Input id="b-prog" required value={form.program} onChange={(e) => setForm((p) => ({ ...p, program: e.target.value }))} />
          </Field>
          <Field label="Lead teacher" htmlFor="b-tch" required>
            <Select id="b-tch" value={form.teacherId} onChange={(e) => setForm((p) => ({ ...p, teacherId: e.target.value }))}>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </Field>
          <Field label="Subjects (comma-separated)" htmlFor="b-sub" required className="sm:col-span-2">
            <Input id="b-sub" required value={form.subjectsText} onChange={(e) => setForm((p) => ({ ...p, subjectsText: e.target.value }))} />
          </Field>
          <Field label="Schedule" htmlFor="b-sch" required>
            <Input id="b-sch" required value={form.schedule} onChange={(e) => setForm((p) => ({ ...p, schedule: e.target.value }))} />
          </Field>
          <Field label="Classroom" htmlFor="b-rm" required>
            <Input id="b-rm" required value={form.room} onChange={(e) => setForm((p) => ({ ...p, room: e.target.value }))} />
          </Field>
          <Field label="Capacity" htmlFor="b-cap">
            <Input id="b-cap" type="number" min={1} max={500} value={form.capacity} onChange={(e) => setForm((p) => ({ ...p, capacity: Number(e.target.value) }))} />
          </Field>
          <Field label="Monthly fee (₹)" htmlFor="b-fee">
            <Input id="b-fee" type="number" min={0} value={form.monthlyFee} onChange={(e) => setForm((p) => ({ ...p, monthlyFee: Number(e.target.value) }))} />
          </Field>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Batch</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
