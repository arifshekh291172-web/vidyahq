"use client";

import * as React from "react";
import { toast } from "sonner";
import { Mail, Pencil, Phone, Plus, Star, Trash2, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/empty-state";
import { StaggerContainer, StaggerItem } from "@/components/ui/motion";
import { formatCurrency } from "@/lib/utils";
import type { Teacher } from "@/lib/types";

interface TeacherRow extends Teacher {
  batches: Array<{ id: string; name: string; code: string }>;
  studentCount: number;
}

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  subjectsText: "Physics",
  qualification: "",
  experienceYears: 5,
  joiningDate: new Date().toISOString().slice(0, 10),
  monthlySalary: 65000,
  status: "active" as "active" | "on_leave" | "inactive",
  bio: "",
};

export default function TeachersPage() {
  const [teachers, setTeachers] = React.useState<TeacherRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<TeacherRow | null>(null);
  const [form, setForm] = React.useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = React.useState<TeacherRow | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/teachers");
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Access restricted");
        return;
      }
      setTeachers(data.teachers ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    fetch("/api/teachers")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          toast.error(data.error ?? "Access restricted");
          return;
        }
        setTeachers(data.teachers ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(t: TeacherRow) {
    setEditing(t);
    setForm({
      name: t.name,
      email: t.email,
      phone: t.phone,
      subjectsText: t.subjects.join(", "),
      qualification: t.qualification,
      experienceYears: t.experienceYears,
      joiningDate: t.joiningDate,
      monthlySalary: t.monthlySalary,
      status: t.status,
      bio: t.bio,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      subjects: form.subjectsText.split(",").map((s) => s.trim()).filter(Boolean),
      qualification: form.qualification,
      experienceYears: Number(form.experienceYears),
      joiningDate: form.joiningDate,
      monthlySalary: Number(form.monthlySalary),
      status: form.status,
      bio: form.bio,
    };
    const res = await fetch(editing ? `/api/teachers/${editing.id}` : "/api/teachers", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to save teacher");
      return;
    }
    toast.success(editing ? "Faculty profile updated." : "Teacher added successfully.");
    setModalOpen(false);
    load();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await fetch(`/api/teachers/${deleteTarget.id}`, { method: "DELETE" });
    toast.success(`Removed ${deleteTarget.name}.`);
    setDeleteTarget(null);
    load();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">Teachers & Faculty</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage faculty profiles, subject allocations, attendance rates, and monthly compensation.
          </p>
        </div>
        <Button size="sm" onClick={openAdd}>
          <Plus className="h-3.5 w-3.5" /> Add Teacher
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
        </div>
      ) : (
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" stagger={0.05}>
          {teachers.map((t) => (
            <StaggerItem key={t.id}>
              <Card interactive className="flex h-full flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={t.name} color={t.avatarColor} size="lg" />
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">{t.name}</h2>
                    <p className="font-mono text-[11px] text-muted-foreground">{t.employeeCode} · {t.experienceYears} yrs exp</p>
                    <Badge variant={t.status === "active" ? "success" : "warning"} className="mt-1 capitalize">
                      {t.status.replace("_", " ")}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit ${t.name}`} onClick={() => openEdit(t)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600" aria-label={`Delete ${t.name}`} onClick={() => setDeleteTarget(t)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <p className="mt-3 text-xs text-muted-foreground">{t.qualification}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {t.subjects.map((sub) => (
                  <Badge key={sub} variant="primary">{sub}</Badge>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-border bg-background p-3 text-center">
                <div>
                  <div className="text-[10px] text-muted-foreground">Attendance</div>
                  <div className="text-xs font-semibold tabular-nums">{t.attendanceRate}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground">Rating</div>
                  <div className="inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {t.performanceScore}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground">Salary</div>
                  <div className="text-xs font-semibold tabular-nums">{formatCurrency(t.monthlySalary)}</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {t.studentCount} students · {t.batches.length} batch(es)</span>
                <span className="inline-flex items-center gap-2">
                  <Mail className="h-3 w-3" />
                  <Phone className="h-3 w-3" />
                </span>
              </div>
            </Card>
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}

      <Modal open={modalOpen} onOpenChange={setModalOpen} title={editing ? `Edit ${editing.name}` : "Add Faculty Member"} size="lg">
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="t-name" required>
            <Input id="t-name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </Field>
          <Field label="Email" htmlFor="t-email" required>
            <Input id="t-email" type="email" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
          </Field>
          <Field label="Phone" htmlFor="t-phone" required>
            <Input id="t-phone" required value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
          </Field>
          <Field label="Subjects (comma-separated)" htmlFor="t-subj" required>
            <Input id="t-subj" required value={form.subjectsText} onChange={(e) => setForm((p) => ({ ...p, subjectsText: e.target.value }))} placeholder="Physics, Mechanics" />
          </Field>
          <Field label="Qualification" htmlFor="t-qual" required>
            <Input id="t-qual" required value={form.qualification} onChange={(e) => setForm((p) => ({ ...p, qualification: e.target.value }))} />
          </Field>
          <Field label="Experience (years)" htmlFor="t-exp">
            <Input id="t-exp" type="number" min={0} max={50} value={form.experienceYears} onChange={(e) => setForm((p) => ({ ...p, experienceYears: Number(e.target.value) }))} />
          </Field>
          <Field label="Monthly Salary (₹)" htmlFor="t-sal">
            <Input id="t-sal" type="number" min={0} value={form.monthlySalary} onChange={(e) => setForm((p) => ({ ...p, monthlySalary: Number(e.target.value) }))} />
          </Field>
          <Field label="Status" htmlFor="t-status">
            <Select id="t-status" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as "active" | "on_leave" | "inactive" }))}>
              <option value="active">Active</option>
              <option value="on_leave">On Leave</option>
              <option value="inactive">Inactive</option>
            </Select>
          </Field>
          <Field label="Bio" htmlFor="t-bio" className="sm:col-span-2">
            <Textarea id="t-bio" value={form.bio} onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))} />
          </Field>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? "Save Changes" : "Add Teacher"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title="Remove faculty member?"
        description={`Are you sure you want to remove ${deleteTarget?.name ?? ""}?`}
        confirmLabel="Remove"
        onConfirm={handleDelete}
      />
    </div>
  );
}
