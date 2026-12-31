"use client";

import * as React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { toast } from "sonner";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/empty-state";
import { cn, exportToCsv } from "@/lib/utils";

const REPORT_TYPES = [
  { id: "admissions", label: "Student Admissions" },
  { id: "attendance", label: "Attendance" },
  { id: "fees", label: "Fee Collection" },
  { id: "pending", label: "Pending Payments" },
  { id: "teachers", label: "Teacher Performance" },
  { id: "exams", label: "Exam Performance" },
  { id: "batches", label: "Batch Performance" },
];

export default function ReportsPage() {
  const [type, setType] = React.useState("attendance");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [rows, setRows] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    fetch(`/api/reports?type=${type}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setRows(d.rows ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [type]);

  const headers = rows[0] ? Object.keys(rows[0]) : [];
  const chartKey =
    type === "attendance"
      ? { x: "date", y: "rate" }
      : type === "fees"
        ? { x: "student", y: "amount" }
        : type === "pending"
          ? { x: "student", y: "balance" }
          : type === "teachers"
            ? { x: "name", y: "attendance" }
            : type === "exams"
              ? { x: "code", y: "avgScore" }
              : type === "batches"
                ? { x: "code", y: "utilization" }
                : null;

  function handleExport() {
    if (!rows.length) return;
    exportToCsv(
      `vidyahq-report-${type}.csv`,
      headers,
      rows.map((r) => headers.map((h) => r[h]))
    );
    toast.success(`Exported ${type} report.`);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Reports & Analytics</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Export CSV datasets or print clean PDF reports across every operational domain.
          </p>
        </div>
        <div className="no-print flex gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </Button>
          <Button size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="no-print no-scrollbar flex max-w-full gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        {REPORT_TYPES.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setType(r.id)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              type === r.id
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-muted-foreground hover:text-foreground"
            )}
          >
            {r.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Skeleton className="h-80 w-full rounded-2xl" />
      ) : (
        <div className="space-y-5">
          {chartKey && rows.length > 0 && (
            <Card className="print-surface">
              <CardHeader>
                <CardTitle>{REPORT_TYPES.find((r) => r.id === type)?.label} Visualization</CardTitle>
                <CardDescription>Auto-generated from live institute records.</CardDescription>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rows.slice(0, 12)}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.22} />
                    <XAxis dataKey={chartKey.x} tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey={chartKey.y} fill="#635BFF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          <Card className="print-surface overflow-hidden">
            <div tabIndex={0} role="region" aria-label="Report data table" className="vhq-table-scroll">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-border bg-[#F8F9FD] uppercase tracking-wider text-muted-foreground dark:bg-[#111728]">
                  <tr>
                    {headers.map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r, idx) => (
                    <tr key={idx}>
                      {headers.map((h) => (
                        <td key={h} className="px-4 py-2.5 tabular-nums">{String(r[h] ?? "—")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
