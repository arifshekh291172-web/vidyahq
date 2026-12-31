"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as Tabs from "@radix-ui/react-tabs";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarCheck,
  FileText,
  Mail,
  MapPin,
  Phone,
  Plus,
  Printer,
  User,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/empty-state";
import { formatCurrency, formatShortDate } from "@/lib/utils";

export default function StudentDetailPage() {
  const params = useParams<{ id: string }>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [docModal, setDocModal] = React.useState(false);
  const [docName, setDocName] = React.useState("");
  const [docCat, setDocCat] = React.useState("certificate");

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/students/${params.id}`);
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Unable to load profile");
        return;
      }
      setData(json);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  React.useEffect(() => {
    let active = true;
    fetch(`/api/students/${params.id}`)
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok) {
          toast.error(json.error ?? "Unable to load profile");
          return;
        }
        setData(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.id]);

  async function handleAddDoc(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/students/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        addDocument: { name: docName, category: docCat, sizeLabel: "320 KB" },
      }),
    });
    if (!res.ok) {
      toast.error("Could not attach document.");
      return;
    }
    toast.success("Document metadata added.");
    setDocModal(false);
    setDocName("");
    load();
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-medium">Student profile not found or access restricted.</p>
        <Button asChild className="mt-4" size="sm">
          <Link href="/dashboard/students">Back to Students</Link>
        </Button>
      </Card>
    );
  }

  const { student, batch, teacherName, attendanceRate, attendance, invoices, payments, exams } = data;
  const totalDue = invoices.reduce(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (s: number, i: any) => s + Math.max(0, i.amount - i.discount - i.paidAmount),
    0
  );

  return (
    <div className="space-y-5">
      <div className="no-print flex items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/students">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Students
          </Link>
        </Button>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-3.5 w-3.5" /> Print Profile
        </Button>
      </div>

      {/* Hero header */}
      <Card className="print-surface p-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <Avatar name={student.name} color={student.avatarColor} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-[-0.025em] text-foreground">
                  {student.name}
                </h1>
                <Badge variant={student.status === "active" ? "success" : "warning"} className="capitalize">
                  {student.status}
                </Badge>
              </div>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {student.studentCode} · {batch?.name ?? "Unassigned"}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" /> {student.email}</span>
                <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" /> {student.phone}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-5">
            <div className="rounded-xl border border-border bg-background px-4 py-2.5 text-center">
              <div className="text-[10px] font-medium uppercase text-muted-foreground">Attendance</div>
              <div className="mt-0.5 text-lg font-semibold tabular-nums text-[#0F766E] dark:text-[#5EEAD4]">
                {attendanceRate}%
              </div>
            </div>
            <div className="rounded-xl border border-border bg-background px-4 py-2.5 text-center">
              <div className="text-[10px] font-medium uppercase text-muted-foreground">Pending Fee</div>
              <div className="mt-0.5 text-lg font-semibold tabular-nums text-foreground">
                {formatCurrency(totalDue)}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-background px-4 py-2.5 text-center">
              <div className="text-[10px] font-medium uppercase text-muted-foreground">Exams</div>
              <div className="mt-0.5 text-lg font-semibold tabular-nums text-primary">
                {exams.length}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Profile Tabs */}
      <Tabs.Root defaultValue="overview" className="space-y-4">
        <Tabs.List className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-xl border border-border bg-surface p-1 sm:flex-wrap sm:overflow-visible">
          {["overview", "attendance", "fees", "exams", "documents"].map((tab) => (
            <Tabs.Trigger
              key={tab}
              value={tab}
              className="rounded-lg px-4 py-2 text-xs font-medium capitalize text-muted-foreground transition-colors data-[state=active]:bg-primary data-[state=active]:text-white cursor-pointer"
            >
              {tab}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="overview" className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4 text-primary" /> Personal & Admission Info
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-xs">
              <InfoItem label="Date of Birth" value={formatShortDate(student.dateOfBirth)} />
              <InfoItem label="Gender" value={student.gender} />
              <InfoItem label="Admission Date" value={formatShortDate(student.admissionDate)} />
              <InfoItem label="Lead Mentor" value={teacherName} />
              <div className="col-span-2">
                <InfoItem label="Residential Address" value={student.address || "—"} icon={<MapPin className="h-3 w-3" />} />
              </div>
              <div className="col-span-2">
                <InfoItem label="Academic Notes" value={student.notes || "—"} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Parent / Guardian Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-xs">
              <InfoItem label="Guardian Name" value={student.parentName} />
              <InfoItem label="Guardian Phone" value={student.parentPhone} />
              <div className="col-span-2">
                <InfoItem label="Guardian Email" value={student.parentEmail || "—"} />
              </div>
              <div className="col-span-2 rounded-xl border border-border bg-background p-3">
                <div className="text-[11px] font-semibold text-foreground">Assigned Batch</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {batch?.name} ({batch?.code}) · {batch?.schedule}
                </div>
              </div>
            </CardContent>
          </Card>
        </Tabs.Content>

        <Tabs.Content value="attendance">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-[#16A38A]" /> Attendance History
              </CardTitle>
            </CardHeader>
            <div className="vhq-table-scroll">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-border bg-[#F8F9FD] dark:bg-[#111728]">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Remarks</th>
                    <th className="px-4 py-2.5">Marked By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {attendance.map((a: any) => (
                    <tr key={a.id}>
                      <td className="px-4 py-2.5 font-mono">{a.date}</td>
                      <td className="px-4 py-2.5">
                        <Badge
                          variant={
                            a.status === "present"
                              ? "success"
                              : a.status === "absent"
                                ? "danger"
                                : a.status === "late"
                                  ? "warning"
                                  : "info"
                          }
                          className="capitalize"
                        >
                          {a.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">{a.remarks || "—"}</td>
                      <td className="px-4 py-2.5">{a.markedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </Tabs.Content>

        <Tabs.Content value="fees" className="space-y-4">
          <Card className="overflow-hidden">
            <CardHeader><CardTitle>Invoices</CardTitle></CardHeader>
            <div className="vhq-table-scroll">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-border bg-[#F8F9FD] dark:bg-[#111728]">
                  <tr>
                    <th className="px-4 py-2.5">Invoice #</th>
                    <th className="px-4 py-2.5">Title</th>
                    <th className="px-4 py-2.5">Net Amount</th>
                    <th className="px-4 py-2.5">Paid</th>
                    <th className="px-4 py-2.5">Due Date</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {invoices.map((inv: any) => (
                    <tr key={inv.id}>
                      <td className="px-4 py-2.5 font-mono">{inv.invoiceNumber}</td>
                      <td className="px-4 py-2.5 font-medium">{inv.title}</td>
                      <td className="px-4 py-2.5 tabular-nums">{formatCurrency(inv.amount - inv.discount)}</td>
                      <td className="px-4 py-2.5 tabular-nums">{formatCurrency(inv.paidAmount)}</td>
                      <td className="px-4 py-2.5">{inv.dueDate}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant={inv.status === "paid" ? "success" : inv.status === "overdue" ? "danger" : "warning"} className="capitalize">
                          {inv.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Card className="overflow-hidden">
            <CardHeader><CardTitle>Payment Receipts</CardTitle></CardHeader>
            <div className="vhq-table-scroll">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-border bg-[#F8F9FD] dark:bg-[#111728]">
                  <tr>
                    <th className="px-4 py-2.5">Receipt #</th>
                    <th className="px-4 py-2.5">Amount</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {payments.map((p: any) => (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 font-mono">{p.receiptNumber}</td>
                      <td className="px-4 py-2.5 font-semibold tabular-nums">{formatCurrency(p.amount)}</td>
                      <td className="px-4 py-2.5 uppercase">{p.method}</td>
                      <td className="px-4 py-2.5">{formatShortDate(p.paidAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </Tabs.Content>

        <Tabs.Content value="exams" className="grid gap-4 md:grid-cols-2">
          {exams.length === 0 ? (
            <Card className="p-6 text-xs text-muted-foreground">No exam marks recorded yet.</Card>
          ) : (
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            exams.map((ex: any) => (
              <Card key={ex.examId} className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">{ex.examName}</h3>
                    <p className="text-[11px] text-muted-foreground">{ex.code} · {formatShortDate(ex.examDate)}</p>
                  </div>
                  <Badge variant="success">{ex.grade} ({ex.percentage}%)</Badge>
                </div>
                <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {ex.subjects.map((sub: any) => (
                    <div key={sub.name} className="flex items-center justify-between">
                      <span className="text-muted-foreground">{sub.name}</span>
                      <span className="font-semibold tabular-nums">{ex.scores[sub.name] ?? 0} / {sub.maxMarks}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[11px] italic text-muted-foreground">{ex.remark}</p>
              </Card>
            ))
          )}
        </Tabs.Content>

        <Tabs.Content value="documents">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Student Documents Vault</h3>
              <Button size="xs" onClick={() => setDocModal(true)}>
                <Plus className="h-3.5 w-3.5" /> Add Document
              </Button>
            </div>
            <div className="space-y-2">
              {student.documents.length === 0 ? (
                <p className="text-xs text-muted-foreground">No documents uploaded yet.</p>
              ) : (
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                student.documents.map((doc: any) => (
                  <div key={doc.id} className="flex items-center justify-between rounded-xl border border-border p-3 text-xs">
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-primary" />
                      <div>
                        <div className="font-medium text-foreground">{doc.name}</div>
                        <div className="text-[11px] capitalize text-muted-foreground">
                          {doc.category.replace("_", " ")} · {doc.sizeLabel} · {formatShortDate(doc.uploadedAt)}
                        </div>
                      </div>
                    </div>
                    <Badge variant="default">Verified</Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </Tabs.Content>
      </Tabs.Root>

      <Modal open={docModal} onOpenChange={setDocModal} title="Attach Document Record" size="sm">
        <form onSubmit={handleAddDoc} className="space-y-4">
          <Field label="Document name" htmlFor="doc-name" required>
            <Input id="doc-name" required value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Transfer_Certificate.pdf" />
          </Field>
          <Field label="Category" htmlFor="doc-cat">
            <Select id="doc-cat" value={docCat} onChange={(e) => setDocCat(e.target.value)}>
              <option value="id_proof">ID Proof</option>
              <option value="marksheet">Marksheet</option>
              <option value="admission">Admission Form</option>
              <option value="certificate">Certificate</option>
              <option value="other">Other</option>
            </Select>
          </Field>
          <p className="text-[11px] text-muted-foreground">
            Connect Supabase Storage bucket <code className="font-mono">student-documents</code> for direct binary uploads.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDocModal(false)}>Cancel</Button>
            <Button type="submit">Attach</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function InfoItem({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="mt-0.5 flex items-center gap-1 font-medium text-foreground">
        {icon}
        {value}
      </div>
    </div>
  );
}
