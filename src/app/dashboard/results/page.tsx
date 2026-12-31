"use client";

import * as React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { Award, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/empty-state";
import { formatShortDate } from "@/lib/utils";

export default function ResultsPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [exams, setExams] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch("/api/exams")
      .then((r) => r.json())
      .then((d) => setExams((d.exams ?? []).filter((e: { results: unknown[] }) => e.results.length > 0)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-80 w-full rounded-2xl" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Results & Rankings</h1>
          <p className="mt-1 text-xs text-muted-foreground">Published scorecards, grades, and performance analytics.</p>
        </div>
        <Button variant="outline" size="sm" className="no-print" onClick={() => window.print()}>
          <Printer className="h-3.5 w-3.5" /> Print Results
        </Button>
      </div>

      {exams.length === 0 ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">
          No published exam results available yet.
        </Card>
      ) : (
        exams.map((exam) => (
          <Card key={exam.id} className="print-surface overflow-hidden">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" /> {exam.name}
                </CardTitle>
                <CardDescription>
                  {exam.batchName} · {formatShortDate(exam.examDate)} · Average {exam.averagePercentage}%
                </CardDescription>
              </div>
              <Badge variant="success">Published</Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={exam.results}>
                    <XAxis dataKey="studentName" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => [`${v}%`, "Score"]} />
                    <Bar dataKey="percentage" fill="#635BFF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="vhq-table-scroll">
                <table className="w-full text-left text-xs">
                  <thead className="border-y border-border bg-[#F8F9FD] dark:bg-[#111728]">
                    <tr>
                      <th className="px-4 py-2.5">Rank</th>
                      <th className="px-4 py-2.5">Student</th>
                      <th className="px-4 py-2.5">Score</th>
                      <th className="px-4 py-2.5">Percentage</th>
                      <th className="px-4 py-2.5">Grade</th>
                      <th className="px-4 py-2.5">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {exam.results.map((r: any) => (
                      <tr key={r.studentId}>
                        <td className="px-4 py-2.5 font-mono font-semibold">#{r.rank}</td>
                        <td className="px-4 py-2.5 font-medium">{r.studentName}</td>
                        <td className="px-4 py-2.5 tabular-nums">{r.obtained} / {r.max}</td>
                        <td className="px-4 py-2.5 font-semibold tabular-nums">{r.percentage}%</td>
                        <td className="px-4 py-2.5"><Badge variant="success">{r.grade}</Badge></td>
                        <td className="px-4 py-2.5 text-muted-foreground">{r.remark}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
