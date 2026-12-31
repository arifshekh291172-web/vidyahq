"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CalendarCheck,
  Clock,
  GraduationCap,
  Percent,
  Plus,
  Share2,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { VidyaHQLogo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { calculateGrade, cn } from "@/lib/utils";

type ToolTab = "percentage" | "attendance" | "cgpa" | "countdown";

interface SubjectRow {
  id: string;
  name: string;
  obtained: number;
  max: number;
}

export function StudentToolsClient({
  instituteName,
  initialTool = "percentage",
}: {
  instituteName: string;
  initialTool?: ToolTab;
}) {
  const [tab, setTab] = React.useState<ToolTab>(initialTool);

  const [subjects, setSubjects] = React.useState<SubjectRow[]>([
    { id: "1", name: "Physics", obtained: 88, max: 100 },
    { id: "2", name: "Mathematics", obtained: 92, max: 100 },
    { id: "3", name: "Chemistry", obtained: 85, max: 100 },
    { id: "4", name: "English", obtained: 90, max: 100 },
  ]);

  const totalObt = subjects.reduce((s, r) => s + Math.max(0, Number(r.obtained) || 0), 0);
  const totalMax = subjects.reduce((s, r) => s + Math.max(1, Number(r.max) || 100), 0);
  const percentage = totalMax > 0 ? Math.min(100, (totalObt / totalMax) * 100) : 0;
  const gradeInfo = calculateGrade(percentage);
  const cgpaEst = Math.min(10, percentage / 9.5);

  const [attTotal, setAttTotal] = React.useState(60);
  const [attPresent, setAttPresent] = React.useState(42);
  const [attTarget, setAttTarget] = React.useState(75);

  const safeTotal = Math.max(1, attTotal);
  const safePresent = Math.min(safeTotal, Math.max(0, attPresent));
  const currentPct = (safePresent / safeTotal) * 100;
  const targetRatio = Math.min(0.99, Math.max(0.1, attTarget / 100));
  const classesNeeded =
    currentPct >= attTarget
      ? 0
      : Math.max(0, Math.ceil((targetRatio * safeTotal - safePresent) / (1 - targetRatio)));
  const canMiss =
    currentPct < attTarget
      ? 0
      : Math.max(0, Math.floor((safePresent - targetRatio * safeTotal) / targetRatio));

  const [cgpaVal, setCgpaVal] = React.useState(8.4);
  const [formula, setFormula] = React.useState<"9.5" | "10" | "minus0.75">("9.5");
  const convertedPct =
    formula === "9.5"
      ? cgpaVal * 9.5
      : formula === "10"
        ? cgpaVal * 10
        : Math.max(0, (cgpaVal - 0.75) * 10);
  const gpa4 = Math.min(4, (cgpaVal / 10) * 4);

  const [examName, setExamName] = React.useState("Final Board / Entrance Exam");
  const [examDate, setExamDate] = React.useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 45);
    return d.toISOString().slice(0, 10);
  });
  const [dailyHours, setDailyHours] = React.useState(4);
  const [nowMs, setNowMs] = React.useState(() => Date.now());

  React.useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  const targetMs = new Date(`${examDate}T09:00:00`).getTime();
  const diffMs = Math.max(0, targetMs - nowMs);
  const daysLeft = Math.floor(diffMs / 86400000);
  const hoursLeft = Math.floor((diffMs % 86400000) / 3600000);
  const totalStudyHours = daysLeft * Math.max(0, dailyHours);

  function shareTools() {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    navigator.clipboard?.writeText(url).then(
      () => toast.success("Link copied! Share with classmates on WhatsApp or Telegram."),
      () => toast.info(url)
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <VidyaHQLogo size="sm" showText={false} />
            <span className="truncate text-sm font-semibold sm:text-base">{instituteName}</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/guides" className="hidden text-xs font-medium text-muted-foreground hover:text-foreground sm:inline">
              Study Guides
            </Link>
            <ThemeToggle />
            <Button size="sm" asChild>
              <Link href="/login">Portal Login</Link>
            </Button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Link href="/" className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </Link>
            <div className="mb-2">
              <Badge variant="teal">100% Free · No Login Needed</Badge>
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Free Student Calculators &amp; Tools
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Instant percentage, 75% attendance target, CGPA conversion, and exam countdown tools built for coaching, school, and college students.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={shareTools} className="shrink-0">
            <Share2 className="h-3.5 w-3.5" /> Share Tools
          </Button>
        </div>

        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
          {[
            { id: "percentage" as const, label: "Percentage & Grade", icon: Percent },
            { id: "attendance" as const, label: "75% Attendance", icon: CalendarCheck },
            { id: "cgpa" as const, label: "CGPA Converter", icon: GraduationCap },
            { id: "countdown" as const, label: "Exam Countdown", icon: Clock },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer",
                tab === item.id
                  ? "border-primary bg-primary text-white shadow-sm"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === "percentage" && (
            <motion.div
              key="percentage"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid gap-6 lg:grid-cols-12"
            >
              <Card className="p-5 sm:p-6 lg:col-span-7">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-base font-semibold">
                    <Calculator className="h-4 w-4 text-primary" /> Enter Subject Marks
                  </h2>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() =>
                      setSubjects((p) => [
                        ...p,
                        { id: String(Date.now()), name: `Subject ${p.length + 1}`, obtained: 80, max: 100 },
                      ])
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Subject
                  </Button>
                </div>
                <div className="space-y-3">
                  {subjects.map((sub) => (
                    <div key={sub.id} className="grid grid-cols-12 items-center gap-2">
                      <Input
                        id={`sub-name-${sub.id}`}
                        name={`sub-name-${sub.id}`}
                        aria-label="Subject name"
                        value={sub.name}
                        onChange={(e) =>
                          setSubjects((p) => p.map((x) => (x.id === sub.id ? { ...x, name: e.target.value } : x)))
                        }
                        className="col-span-5"
                      />
                      <Input
                        id={`sub-obt-${sub.id}`}
                        name={`sub-obt-${sub.id}`}
                        type="number"
                        min={0}
                        max={sub.max}
                        aria-label="Marks obtained"
                        value={sub.obtained}
                        onChange={(e) =>
                          setSubjects((p) =>
                            p.map((x) => (x.id === sub.id ? { ...x, obtained: Number(e.target.value) } : x))
                          )
                        }
                        className="col-span-3 tabular-nums"
                      />
                      <Input
                        id={`sub-max-${sub.id}`}
                        name={`sub-max-${sub.id}`}
                        type="number"
                        min={1}
                        aria-label="Maximum marks"
                        value={sub.max}
                        onChange={(e) =>
                          setSubjects((p) =>
                            p.map((x) => (x.id === sub.id ? { ...x, max: Number(e.target.value) } : x))
                          )
                        }
                        className="col-span-3 tabular-nums"
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Remove ${sub.name}`}
                        disabled={subjects.length <= 1}
                        onClick={() => setSubjects((p) => p.filter((x) => x.id !== sub.id))}
                        className="col-span-1 h-9 w-9 text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="flex flex-col justify-between p-6 lg:col-span-5">
                <div>
                  <Badge variant="primary">Live Result</Badge>
                  <div className="mt-4 text-5xl font-semibold tracking-[-0.04em] tabular-nums text-foreground">
                    {percentage.toFixed(2)}%
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                    {totalObt} out of {totalMax} marks
                  </p>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border bg-background p-4">
                    <div className="text-[11px] text-muted-foreground">Grade</div>
                    <div className="mt-1 text-2xl font-semibold text-primary">{gradeInfo.grade}</div>
                    <div className="text-[10px] text-muted-foreground">{gradeInfo.remark}</div>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-4">
                    <div className="text-[11px] text-muted-foreground">Indicative CGPA</div>
                    <div className="mt-1 text-2xl font-semibold tabular-nums text-[#0F766E] dark:text-[#5EEAD4]">
                      {cgpaEst.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-muted-foreground">CBSE ÷ 9.5 scale</div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {tab === "attendance" && (
            <motion.div
              key="attendance"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid gap-6 lg:grid-cols-12"
            >
              <Card className="space-y-4 p-6 lg:col-span-6">
                <h2 className="text-base font-semibold">Attendance Inputs</h2>
                <Field label="Total classes held so far" htmlFor="att-calc-total">
                  <Input id="att-calc-total" type="number" min={1} value={attTotal} onChange={(e) => setAttTotal(Number(e.target.value))} />
                </Field>
                <Field label="Classes you attended" htmlFor="att-calc-present">
                  <Input id="att-calc-present" type="number" min={0} max={safeTotal} value={attPresent} onChange={(e) => setAttPresent(Number(e.target.value))} />
                </Field>
                <Field label="Target attendance percentage (%)" htmlFor="att-calc-target">
                  <Select id="att-calc-target" value={attTarget} onChange={(e) => setAttTarget(Number(e.target.value))}>
                    <option value={65}>65%</option>
                    <option value={75}>75% (Standard)</option>
                    <option value={80}>80%</option>
                    <option value={85}>85% (Honors)</option>
                    <option value={90}>90%</option>
                  </Select>
                </Field>
              </Card>

              <Card className="flex flex-col justify-between p-6 lg:col-span-6">
                <div>
                  <Badge variant={currentPct >= attTarget ? "success" : "danger"}>
                    {currentPct >= attTarget ? "On Track" : "Below Target"}
                  </Badge>
                  <div className="mt-4 text-5xl font-semibold tracking-[-0.04em] tabular-nums">
                    {currentPct.toFixed(1)}%
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {classesNeeded > 0 ? (
                      <>
                        Attend the next <strong className="text-foreground">{classesNeeded} consecutive class(es)</strong> to hit {attTarget}%.
                      </>
                    ) : (
                      <>
                        You can safely miss up to <strong className="text-foreground">{canMiss} class(es)</strong> and stay at or above {attTarget}%.
                      </>
                    )}
                  </p>
                </div>
                <Link href="/guides/maintain-75-percent-attendance-guide" className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                  Read: How to maintain 75%+ attendance <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            </motion.div>
          )}

          {tab === "cgpa" && (
            <motion.div
              key="cgpa"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid gap-6 lg:grid-cols-12"
            >
              <Card className="space-y-4 p-6 lg:col-span-6">
                <h2 className="text-base font-semibold">CGPA Conversion Settings</h2>
                <Field label="Enter your CGPA (0 – 10)" htmlFor="cgpa-val">
                  <Input
                    id="cgpa-val"
                    type="number"
                    step="0.01"
                    min={0}
                    max={10}
                    value={cgpaVal}
                    onChange={(e) => setCgpaVal(Math.min(10, Math.max(0, Number(e.target.value))))}
                  />
                </Field>
                <Field label="Conversion formula" htmlFor="cgpa-formula">
                  <Select id="cgpa-formula" value={formula} onChange={(e) => setFormula(e.target.value as "9.5" | "10" | "minus0.75")}>
                    <option value="9.5">CBSE Standard (CGPA × 9.5)</option>
                    <option value="10">Direct 10× Scale (CGPA × 10)</option>
                    <option value="minus0.75">(CGPA − 0.75) × 10</option>
                  </Select>
                </Field>
              </Card>

              <Card className="flex flex-col justify-between p-6 lg:col-span-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-border bg-background p-5">
                    <div className="text-xs text-muted-foreground">Equivalent %</div>
                    <div className="mt-2 text-4xl font-semibold tabular-nums text-primary">
                      {convertedPct.toFixed(1)}%
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-5">
                    <div className="text-xs text-muted-foreground">4.0 GPA Est.</div>
                    <div className="mt-2 text-4xl font-semibold tabular-nums text-[#0F766E] dark:text-[#5EEAD4]">
                      {gpa4.toFixed(2)}
                    </div>
                  </div>
                </div>
                <p className="mt-5 text-xs text-muted-foreground">
                  Indicative conversion only — always verify official formulas printed on your board or university transcript.
                </p>
              </Card>
            </motion.div>
          )}

          {tab === "countdown" && (
            <motion.div
              key="countdown"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid gap-6 lg:grid-cols-12"
            >
              <Card className="space-y-4 p-6 lg:col-span-6">
                <h2 className="text-base font-semibold">Exam Planner</h2>
                <Field label="Exam name" htmlFor="cd-name">
                  <Input id="cd-name" value={examName} onChange={(e) => setExamName(e.target.value)} />
                </Field>
                <Field label="Exam date" htmlFor="cd-date">
                  <Input id="cd-date" type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
                </Field>
                <Field label="Planned daily study hours" htmlFor="cd-hrs">
                  <Input id="cd-hrs" type="number" min={1} max={16} value={dailyHours} onChange={(e) => setDailyHours(Number(e.target.value))} />
                </Field>
              </Card>

              <Card className="flex flex-col justify-between p-6 lg:col-span-6">
                <div>
                  <Badge variant="primary">{examName}</Badge>
                  <div className="mt-4 flex items-baseline gap-4">
                    <div>
                      <span className="text-5xl font-semibold tabular-nums">{daysLeft}</span>
                      <span className="ml-1.5 text-sm text-muted-foreground">days</span>
                    </div>
                    <div>
                      <span className="text-3xl font-semibold tabular-nums text-primary">{hoursLeft}</span>
                      <span className="ml-1 text-xs text-muted-foreground">hrs</span>
                    </div>
                  </div>
                </div>
                <div className="mt-6 rounded-xl border border-border bg-background p-4 text-xs text-muted-foreground">
                  At <strong className="text-foreground">{dailyHours} hrs/day</strong>, you have{" "}
                  <strong className="text-foreground tabular-nums">{totalStudyHours} focused study hours</strong> remaining before exam day.
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <section className="mt-14 rounded-3xl border border-border bg-surface p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold">Want better study strategies?</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Explore free exam preparation, revision, and mock-test analysis guides.
              </p>
            </div>
            <Button asChild size="sm">
              <Link href="/guides">
                Read Study Guides <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <span>{instituteName} · Free Student Tools</span>
          <span>
            Dev: <strong className="text-foreground">Arif Shekh</strong> ·{" "}
            <a href="tel:+917900192766" className="hover:text-primary">7900192766</a> ·{" "}
            <a href="mailto:arifshekh291172@gmail.com" className="hover:text-primary">arifshekh291172@gmail.com</a>
          </span>
        </div>
      </footer>
    </div>
  );
}

