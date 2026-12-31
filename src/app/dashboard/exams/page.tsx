"use client";

import * as React from "react";
import { toast } from "sonner";
import { Award, ClipboardList, Plus, Printer, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/empty-state";
import { useSession } from "@/components/dashboard/session-context";
import { calculateGrade, formatShortDate } from "@/lib/utils";

export default function ExamsPage() {
  const { user } = useSession();
  const canCreate = user.role === "owner" || user.role === "manager";
  const canGrade = user.role !== "student";

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [createOpen, setCreateOpen] = React.useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [gradingExam, setGradingExam] = React.useState<any>(null);
  const [scoresMap, setScoresMap] = React.useState<Record<string, Record<string, number>>>({});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [reportCard, setReportCard] = React.useState<{ exam: any; result: any } | null>(null);

  const [form, setForm] = React.useState(() => ({
    name: "",
    code: "",
    batchId: "",
    examDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    startTime: "09:30",
    durationMinutes: 120,
    subjectsText: "Physics:100, Mathematics:100, Chemistry:100",
    instructions: "",
  }));

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/exams");
      const json = await res.json();
      if (res.ok) {
        setData(json);
        if (json.batches?.[0]?.id && !form.batchId) {
          setForm((p) => ({ ...p, batchId: json.batches[0].id }));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [form.batchId]);

  React.useEffect(() => {
    let active = true;
    fetch("/api/exams")
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active || !ok) return;
        setData(json);
        if (json.batches?.[0]?.id) {
          setForm((p) => (p.batchId ? p : { ...p, batchId: json.batches[0].id }));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading && !data) return <Skeleton className="h-96 w-full rounded-2xl" />;
  const { exams = [], batches = [], institute } = data ?? {};

  async function handleCreateExam(e: React.FormEvent) {
    e.preventDefault();
    const subjects = form.subjectsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((item) => {
        const [name, max] = item.split(":");
        const maxMarks = Number(max) || 100;
        return { name: name.trim(), maxMarks, passMarks: Math.round(maxMarks * 0.35) };
      });
    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        code: form.code,
        batchId: form.batchId,
        examDate: form.examDate,
        startTime: form.startTime,
        durationMinutes: Number(form.durationMinutes),
        subjects,
        instructions: form.instructions,
        status: "upcoming",
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Failed to create exam");
      return;
    }
    toast.success("Examination scheduled.");
    setCreateOpen(false);
    load();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function openGrading(exam: any) {
    setGradingExam(exam);
    const map: Record<string, Record<string, number>> = {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const r of exam.roster as any[]) {
      map[r.studentId] = {};
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      for (const s of exam.subjects as any[]) {
        map[r.studentId][s.name] = Number(r.existingScores?.[s.name] ?? 0);
      }
    }
    setScoresMap(map);
  }

  async function saveMarks(publish: boolean) {
    if (!gradingExam) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const entries = (gradingExam.roster as any[]).map((r) => ({
      studentId: r.studentId,
      scores: scoresMap[r.studentId] ?? {},
      remarks: "",
    }));
    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "marks", examId: gradingExam.id, entries, publish }),
    });
    if (!res.ok) {
      toast.error("Failed to save marks.");
      return;
    }
    toast.success(publish ? "Results calculated & published!" : "Marks saved.");
    setGradingExam(null);
    load();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">
            {canGrade ? "Examination Management" : "My Examinations"}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Schedule assessments, record marks inline, calculate rankings, and generate printable report cards.
          </p>
        </div>
        {canCreate && (
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Create Exam
          </Button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {exams.map((exam: any) => (
          <Card key={exam.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default" className="font-mono">{exam.code}</Badge>
                  <Badge variant={exam.status === "published" ? "success" : "info"} className="capitalize">
                    {exam.status}
                  </Badge>
                </div>
                <h2 className="mt-2 text-base font-semibold text-foreground">{exam.name}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {exam.batchName} · {formatShortDate(exam.examDate)} at {exam.startTime} ({exam.durationMinutes} min)
                </p>
              </div>
              {exam.averagePercentage > 0 && (
                <div className="rounded-xl border border-border bg-background px-3 py-1.5 text-right">
                  <div className="text-[10px] text-muted-foreground">Avg</div>
                  <div className="text-sm font-semibold tabular-nums text-primary">{exam.averagePercentage}%</div>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {exam.subjects.map((sub: any) => (
                <span key={sub.name} className="rounded-md bg-[#F1F3FA] px-2 py-0.5 text-[10px] font-medium text-muted-foreground dark:bg-[#1E2740]">
                  {sub.name} ({sub.maxMarks})
                </span>
              ))}
            </div>

            {exam.results.length > 0 && (
              <div className="mt-4 space-y-1.5 rounded-xl border border-border bg-background p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {canGrade ? "Top Performers" : "My Result"}
                </div>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {exam.results.slice(0, 3).map((res: any) => (
                  <div key={res.studentId} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="font-mono text-[10px] text-muted-foreground">#{res.rank}</span>
                      {res.studentName}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums font-semibold">{res.percentage}%</span>
                      <Badge variant="success">{res.grade}</Badge>
                      <button
                        type="button"
                        onClick={() => setReportCard({ exam, result: res })}
                        className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                      >
                        Card
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <ClipboardList className="h-3.5 w-3.5" /> {exam.totalMax} total marks
              </span>
              <div className="flex gap-2">
                {canGrade && (
                  <Button size="xs" onClick={() => openGrading(exam)}>Enter Marks</Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Create Exam Modal */}
      <Modal open={createOpen} onOpenChange={setCreateOpen} title="Schedule Examination" size="md">
        <form onSubmit={handleCreateExam} className="grid gap-4 sm:grid-cols-2">
          <Field label="Exam name" htmlFor="ex-name" required className="sm:col-span-2">
            <Input id="ex-name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Quarterly Physics & Math Test" />
          </Field>
          <Field label="Exam code" htmlFor="ex-code" required>
            <Input id="ex-code" required value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} placeholder="QPM-03" />
          </Field>
          <Field label="Batch" htmlFor="ex-batch" required>
            <Select id="ex-batch" value={form.batchId} onChange={(e) => setForm((p) => ({ ...p, batchId: e.target.value }))}>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {batches.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </Field>
          <Field label="Exam date" htmlFor="ex-date" required>
            <Input id="ex-date" type="date" required value={form.examDate} onChange={(e) => setForm((p) => ({ ...p, examDate: e.target.value }))} />
          </Field>
          <Field label="Start time" htmlFor="ex-time" required>
            <Input id="ex-time" type="time" required value={form.startTime} onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))} />
          </Field>
          <Field label="Subjects (Name:MaxMarks, comma-separated)" htmlFor="ex-sub" required className="sm:col-span-2">
            <Input id="ex-sub" required value={form.subjectsText} onChange={(e) => setForm((p) => ({ ...p, subjectsText: e.target.value }))} />
          </Field>
          <Field label="Instructions" htmlFor="ex-inst" className="sm:col-span-2">
            <Textarea id="ex-inst" value={form.instructions} onChange={(e) => setForm((p) => ({ ...p, instructions: e.target.value }))} />
          </Field>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create Exam</Button>
          </div>
        </form>
      </Modal>

      {/* Marks Entry Modal */}
      <Modal
        open={Boolean(gradingExam)}
        onOpenChange={(v) => !v && setGradingExam(null)}
        title={gradingExam ? `Marks Entry — ${gradingExam.name}` : "Marks Entry"}
        description="Percentages, grades, and batch ranks recalculate automatically on save."
        size="xl"
      >
        {gradingExam && (
          <div className="space-y-4">
            <div className="vhq-table-scroll">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-[#F8F9FD] dark:bg-[#111728]">
                  <tr>
                    <th className="px-3 py-2.5">Student</th>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {gradingExam.subjects.map((sub: any) => (
                      <th key={sub.name} className="px-3 py-2.5">{sub.name} (/{sub.maxMarks})</th>
                    ))}
                    <th className="px-3 py-2.5">Total / Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {gradingExam.roster.map((r: any) => {
                    const sc = scoresMap[r.studentId] ?? {};
                    const tot = Object.values(sc).reduce((a, b) => a + b, 0);
                    const pct = Math.round((tot / Math.max(1, gradingExam.totalMax)) * 100);
                    return (
                      <tr key={r.studentId}>
                        <td className="px-3 py-2.5 font-medium">{r.name}</td>
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {gradingExam.subjects.map((sub: any) => (
                          <td key={sub.name} className="px-3 py-2.5">
                            <Input
                              type="number"
                              min={0}
                              max={sub.maxMarks}
                              aria-label={`${r.name} ${sub.name} marks`}
                              value={sc[sub.name] ?? 0}
                              onChange={(e) =>
                                setScoresMap((prev) => ({
                                  ...prev,
                                  [r.studentId]: {
                                    ...sc,
                                    [sub.name]: Math.min(sub.maxMarks, Math.max(0, Number(e.target.value))),
                                  },
                                }))
                              }
                              className="h-8 min-h-[32px] w-20 text-xs tabular-nums"
                            />
                          </td>
                        ))}
                        <td className="px-3 py-2.5 tabular-nums font-semibold">
                          {tot}/{gradingExam.totalMax} · {calculateGrade(pct).grade}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
              <Button variant="outline" onClick={() => setGradingExam(null)}>Cancel</Button>
              <Button variant="secondary" onClick={() => saveMarks(false)}>
                <Save className="h-3.5 w-3.5" /> Save Draft
              </Button>
              <Button onClick={() => saveMarks(true)}>
                <Award className="h-3.5 w-3.5" /> Save & Publish Results
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Report Card Preview Modal */}
      <Modal open={Boolean(reportCard)} onOpenChange={(v) => !v && setReportCard(null)} title="Official Report Card" size="md">
        {reportCard && (
          <div className="print-surface space-y-5 rounded-xl border border-border p-6">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-semibold">{institute?.name ?? "VidyaHQ Academy"}</h2>
                <p className="text-xs text-muted-foreground">{reportCard.exam.name} ({reportCard.exam.code})</p>
              </div>
              <Badge variant="primary">Rank #{reportCard.result.rank}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><span className="text-muted-foreground">Student:</span> <strong>{reportCard.result.studentName}</strong></div>
              <div><span className="text-muted-foreground">ID:</span> <strong className="font-mono">{reportCard.result.studentCode}</strong></div>
              <div><span className="text-muted-foreground">Batch:</span> <strong>{reportCard.exam.batchName}</strong></div>
              <div><span className="text-muted-foreground">Exam Date:</span> <strong>{formatShortDate(reportCard.exam.examDate)}</strong></div>
            </div>
            <table className="w-full border border-border text-left text-xs">
              <thead className="bg-[#F8F9FD] dark:bg-[#111728]">
                <tr>
                  <th className="px-3 py-2 border-b border-border">Subject</th>
                  <th className="px-3 py-2 border-b border-border">Obtained</th>
                  <th className="px-3 py-2 border-b border-border">Max Marks</th>
                </tr>
              </thead>
              <tbody>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {reportCard.exam.subjects.map((sub: any) => (
                  <tr key={sub.name} className="border-b border-border">
                    <td className="px-3 py-2">{sub.name}</td>
                    <td className="px-3 py-2 font-semibold tabular-nums">{reportCard.result.scores[sub.name] ?? 0}</td>
                    <td className="px-3 py-2 tabular-nums text-muted-foreground">{sub.maxMarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between rounded-xl bg-[#F7F8FC] p-4 dark:bg-[#111728]">
              <div>
                <div className="text-xs text-muted-foreground">Overall Percentage</div>
                <div className="text-2xl font-semibold tabular-nums">{reportCard.result.percentage}%</div>
              </div>
              <Badge variant="success" className="px-3 py-1 text-sm">
                Grade {reportCard.result.grade}
              </Badge>
            </div>
            <p className="text-xs italic text-muted-foreground">Remark: {reportCard.result.remark}</p>
            <div className="no-print flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReportCard(null)}>Close</Button>
              <Button onClick={() => window.print()}><Printer className="h-4 w-4" /> Print Report Card</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
