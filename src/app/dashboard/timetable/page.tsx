"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useSession } from "@/components/dashboard/session-context";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export default function TimetablePage() {
  const { user } = useSession();
  const canEdit = user.role === "owner" || user.role === "manager";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [slots, setSlots] = React.useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [batches, setBatches] = React.useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [teachers, setTeachers] = React.useState<any[]>([]);
  const [batchFilter, setBatchFilter] = React.useState("all");
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    batchId: "",
    teacherId: "",
    subject: "Physics",
    dayOfWeek: "Mon",
    startTime: "14:30",
    endTime: "15:45",
    room: "Room 301",
    color: "#635BFF",
  });

  const load = React.useCallback(async () => {
    const res = await fetch("/api/workspace?resource=timetable");
    const json = await res.json();
    setSlots(json.slots ?? []);
    setBatches(json.batches ?? []);
    setTeachers(json.teachers ?? []);
    if (json.batches?.[0]?.id && !form.batchId) {
      setForm((p) => ({ ...p, batchId: json.batches[0].id, teacherId: json.teachers?.[0]?.id ?? "" }));
    }
  }, [form.batchId]);

  React.useEffect(() => {
    let active = true;
    fetch("/api/workspace?resource=timetable")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setSlots(json.slots ?? []);
        setBatches(json.batches ?? []);
        setTeachers(json.teachers ?? []);
        if (json.batches?.[0]?.id) {
          setForm((p) =>
            p.batchId
              ? p
              : { ...p, batchId: json.batches[0].id, teacherId: json.teachers?.[0]?.id ?? "" }
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "timetable", ...form }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Schedule conflict or invalid slot");
      return;
    }
    toast.success("Class slot added.");
    setOpen(false);
    load();
  }

  async function handleRemove(id: string) {
    await fetch(`/api/workspace?resource=timetable&id=${id}`, { method: "DELETE" });
    toast.success("Slot removed.");
    load();
  }

  const visible = slots.filter((s) => batchFilter === "all" || s.batchId === batchFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Timetable</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Weekly schedule with automatic room and teacher conflict checks.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Select aria-label="Filter timetable by batch" value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)} className="w-full sm:w-52">
            <option value="all">All Batches</option>
            {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </Select>
          {canEdit && (
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Class
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {DAYS.map((day) => {
          const daySlots = visible
            .filter((s) => s.dayOfWeek === day)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          return (
            <Card key={day} className="p-4">
              <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
                <h2 className="text-sm font-semibold text-foreground">{day}</h2>
                <Badge variant="default">{daySlots.length} class(es)</Badge>
              </div>
              <div className="space-y-2.5">
                {daySlots.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">No classes scheduled</p>
                ) : (
                  daySlots.map((slot) => {
                    const batch = batches.find((b) => b.id === slot.batchId);
                    const teacher = teachers.find((t) => t.id === slot.teacherId);
                    return (
                      <div
                        key={slot.id}
                        className="rounded-xl border border-border bg-background p-3"
                        style={{ borderLeftWidth: 3, borderLeftColor: slot.color }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-semibold text-foreground">{slot.subject}</div>
                            <div className="mt-0.5 text-[11px] text-muted-foreground">
                              {batch?.code} · {teacher?.name ?? "Faculty"}
                            </div>
                          </div>
                          {canEdit && (
                            <button
                              type="button"
                              aria-label="Remove slot"
                              onClick={() => handleRemove(slot.id)}
                              className="text-muted-foreground hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px]">
                          <span className="font-mono font-medium text-foreground">{slot.startTime}–{slot.endTime}</span>
                          <span className="text-muted-foreground">{slot.room}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={open} onOpenChange={setOpen} title="Schedule Timetable Slot" size="md">
        <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
          <Field label="Batch" htmlFor="tt-b" required>
            <Select id="tt-b" value={form.batchId} onChange={(e) => setForm((p) => ({ ...p, batchId: e.target.value }))}>
              {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </Field>
          <Field label="Teacher" htmlFor="tt-t" required>
            <Select id="tt-t" value={form.teacherId} onChange={(e) => setForm((p) => ({ ...p, teacherId: e.target.value }))}>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </Field>
          <Field label="Subject" htmlFor="tt-sub" required>
            <Input id="tt-sub" required value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} />
          </Field>
          <Field label="Day" htmlFor="tt-day">
            <Select id="tt-day" value={form.dayOfWeek} onChange={(e) => setForm((p) => ({ ...p, dayOfWeek: e.target.value }))}>
              {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
          </Field>
          <Field label="Start time" htmlFor="tt-s" required>
            <Input id="tt-s" type="time" required value={form.startTime} onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))} />
          </Field>
          <Field label="End time" htmlFor="tt-e" required>
            <Input id="tt-e" type="time" required value={form.endTime} onChange={(e) => setForm((p) => ({ ...p, endTime: e.target.value }))} />
          </Field>
          <Field label="Room" htmlFor="tt-r" required className="sm:col-span-2">
            <Input id="tt-r" required value={form.room} onChange={(e) => setForm((p) => ({ ...p, room: e.target.value }))} />
          </Field>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Add Slot</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
