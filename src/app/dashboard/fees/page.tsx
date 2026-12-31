"use client";

import * as React from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { toast } from "sonner";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FilePlus2,
  Plus,
  Printer,
  Receipt,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/empty-state";
import { useSession } from "@/components/dashboard/session-context";
import { exportToCsv, formatCurrency, formatShortDate } from "@/lib/utils";
import type { PaymentMethod } from "@/lib/types";

export default function FeesPage() {
  const { user } = useSession();
  const canManage = user.role === "owner" || user.role === "manager";

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState("all");

  // Modals
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [payInvoice, setPayInvoice] = React.useState<any>(null);
  const [payForm, setPayForm] = React.useState<{
    amount: number;
    method: PaymentMethod;
    reference: string;
    type: "payment" | "refund";
    notes: string;
  }>({ amount: 0, method: "upi", reference: "", type: "payment", notes: "" });

  const [invModal, setInvModal] = React.useState(false);
  const [invForm, setInvForm] = React.useState(() => ({
    studentId: "",
    title: "Term Tuition Fee",
    amount: 15000,
    discount: 0,
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  }));

  const [planModal, setPlanModal] = React.useState(false);
  const [planForm, setPlanForm] = React.useState({
    name: "",
    batchId: "all",
    amount: 18000,
    frequency: "quarterly",
    dueDayOfMonth: 10,
    description: "",
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [receiptPreview, setReceiptPreview] = React.useState<any>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/fees");
      const json = await res.json();
      if (res.ok) {
        setData(json);
        if (json.students?.[0]?.id && !invForm.studentId) {
          setInvForm((p) => ({ ...p, studentId: json.students[0].id }));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [invForm.studentId]);

  React.useEffect(() => {
    let active = true;
    fetch("/api/fees")
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active || !ok) return;
        setData(json);
        if (json.students?.[0]?.id) {
          setInvForm((p) => (p.studentId ? p : { ...p, studentId: json.students[0].id }));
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
  const { summary, invoices = [], payments = [], feePlans = [], students = [], batches = [], institute, onlineGatewayConfigured } = data ?? {};

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filteredInvoices = invoices.filter((i: any) => statusFilter === "all" || i.status === statusFilter);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function openPaymentModal(inv: any, type: "payment" | "refund" = "payment") {
    setPayInvoice(inv);
    setPayForm({
      amount: type === "payment" ? inv.balance : inv.paidAmount,
      method: "upi",
      reference: "",
      type,
      notes: "",
    });
  }

  async function handleRecordPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!payInvoice) return;
    const res = await fetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "payment",
        invoiceId: payInvoice.id,
        amount: Number(payForm.amount),
        method: payForm.method,
        reference: payForm.reference,
        type: payForm.type,
        notes: payForm.notes,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Transaction could not be recorded.");
      return;
    }
    toast.success(
      payForm.type === "refund"
        ? `Refund recorded (${json.receipt.receiptNumber}).`
        : `Payment verified & receipt issued (${json.receipt.receiptNumber}).`
    );
    setPayInvoice(null);
    setReceiptPreview({
      ...json.receipt,
      studentName: payInvoice.studentName,
      invoiceNumber: payInvoice.invoiceNumber,
      title: payInvoice.title,
    });
    load();
  }

  async function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "invoice", ...invForm, amount: Number(invForm.amount), discount: Number(invForm.discount) }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Failed to issue invoice");
      return;
    }
    toast.success(`Issued ${json.invoice.invoiceNumber}.`);
    setInvModal(false);
    load();
  }

  async function handleCreatePlan(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "plan", ...planForm, amount: Number(planForm.amount), dueDayOfMonth: Number(planForm.dueDayOfMonth), active: true }),
    });
    if (!res.ok) {
      toast.error("Failed to create fee plan.");
      return;
    }
    toast.success("Fee plan created.");
    setPlanModal(false);
    load();
  }

  function exportInvoices() {
    exportToCsv(
      "vidyahq-fee-invoices.csv",
      ["Invoice #", "Student", "Batch", "Title", "Amount", "Discount", "Paid", "Balance", "Due Date", "Status"],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      filteredInvoices.map((i: any) => [i.invoiceNumber, i.studentName, i.batchName, i.title, i.amount, i.discount, i.paidAmount, i.balance, i.dueDate, i.status])
    );
    toast.success("Invoices exported to CSV.");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">
            {canManage ? "Fees & Payment Management" : "My Fees & Receipts"}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Track invoices, partial payments, discounts, refunds, and printable receipts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={exportInvoices}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
          {canManage && (
            <>
              <Button variant="outline" size="sm" onClick={() => setPlanModal(true)}>
                <Plus className="h-3.5 w-3.5" /> Fee Plan
              </Button>
              <Button size="sm" onClick={() => setInvModal(true)}>
                <FilePlus2 className="h-3.5 w-3.5" /> Issue Invoice
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Finance KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Collected", val: formatCurrency(summary?.totalCollected ?? 0), icon: CheckCircle2, cls: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300" },
          { label: "Pending Amount", val: formatCurrency(summary?.pendingAmount ?? 0), icon: Wallet, cls: "bg-amber-500/10 text-amber-700 dark:text-amber-300" },
          { label: "Overdue Fees", val: formatCurrency(summary?.overdueAmount ?? 0), icon: AlertCircle, cls: "bg-red-500/10 text-red-600 dark:text-red-400" },
          { label: "Monthly Revenue", val: formatCurrency(summary?.monthlyRevenue ?? 0), icon: TrendingUp, cls: "bg-primary/10 text-primary" },
        ].map((k) => (
          <Card key={k.label} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{k.label}</span>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${k.cls}`}>
                <k.icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-semibold tracking-[-0.03em] tabular-nums">{k.val}</div>
          </Card>
        ))}
      </div>

      {!onlineGatewayConfigured && (
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/8 px-4 py-2.5 text-xs text-blue-800 dark:text-blue-200">
          <strong>Payment Gateway Status:</strong> Online Payment gateway keys (Razorpay / Stripe) are not configured. Record verified Cash, UPI, or Bank Transfer collections cleanly — online checkout remains blocked until credentials are supplied.
        </div>
      )}

      <Tabs.Root defaultValue="invoices" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs.List className="no-scrollbar flex max-w-full overflow-x-auto rounded-xl border border-border bg-surface p-1 sm:inline-flex">
            <Tabs.Trigger value="invoices" className="rounded-lg px-4 py-1.5 text-xs font-medium text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-white cursor-pointer">
              Invoices ({invoices.length})
            </Tabs.Trigger>
            <Tabs.Trigger value="payments" className="rounded-lg px-4 py-1.5 text-xs font-medium text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-white cursor-pointer">
              Payments & Refunds ({payments.length})
            </Tabs.Trigger>
            {canManage && (
              <Tabs.Trigger value="plans" className="rounded-lg px-4 py-1.5 text-xs font-medium text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-white cursor-pointer">
                Fee Plans ({feePlans.length})
              </Tabs.Trigger>
            )}
          </Tabs.List>

          <Select id="fees-status-filter" name="statusFilter" aria-label="Filter invoices by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full sm:w-44">
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
            <option value="refunded">Refunded</option>
          </Select>
        </div>

        <Tabs.Content value="invoices">
          <Card className="overflow-hidden">
            <div tabIndex={0} role="region" aria-label="Fee invoices table" className="vhq-table-scroll">
              <table className="w-full min-w-[840px] border-collapse text-left text-xs">
                <thead className="border-b border-border bg-[#F8F9FD] text-[11px] uppercase tracking-wider text-muted-foreground dark:bg-[#111728]">
                  <tr>
                    <th className="px-4 py-3">Invoice</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Net / Discount</th>
                    <th className="px-4 py-3">Paid</th>
                    <th className="px-4 py-3">Balance</th>
                    <th className="px-4 py-3">Due</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {filteredInvoices.map((inv: any) => (
                    <tr key={inv.id} className="hover:bg-[#F8F9FD] dark:hover:bg-[#1B243B]/60">
                      <td className="px-4 py-3">
                        <div className="font-mono font-medium">{inv.invoiceNumber}</div>
                        <div className="max-w-[180px] truncate text-[11px] text-muted-foreground">{inv.title}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground">{inv.studentName}</div>
                        <div className="text-[11px] text-muted-foreground">{inv.batchName}</div>
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        <div className="font-medium">{formatCurrency(inv.amount - inv.discount)}</div>
                        {inv.discount > 0 && <div className="text-[10px] text-emerald-600">-{formatCurrency(inv.discount)} disc</div>}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{formatCurrency(inv.paidAmount)}</td>
                      <td className="px-4 py-3 font-semibold tabular-nums">{formatCurrency(inv.balance)}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{inv.dueDate}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            inv.status === "paid" ? "success" : inv.status === "overdue" ? "danger" : inv.status === "partial" ? "warning" : "info"
                          }
                          className="capitalize"
                        >
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          {canManage && inv.balance > 0 && (
                            <Button size="xs" onClick={() => openPaymentModal(inv, "payment")}>Collect</Button>
                          )}
                          {canManage && inv.paidAmount > 0 && (
                            <Button size="xs" variant="outline" onClick={() => openPaymentModal(inv, "refund")}>Refund</Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </Tabs.Content>

        <Tabs.Content value="payments">
          <Card className="overflow-hidden">
            <div className="vhq-table-scroll">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className="border-b border-border bg-[#F8F9FD] dark:bg-[#111728]">
                  <tr>
                    <th className="px-4 py-3">Receipt #</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {payments.map((p: any) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-mono font-medium">{p.receiptNumber}</td>
                      <td className="px-4 py-3">{p.studentName}</td>
                      <td className="px-4 py-3">
                        <Badge variant={p.type === "refund" ? "danger" : "success"} className="capitalize">{p.type}</Badge>
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums">
                        {p.type === "refund" ? "-" : ""}{formatCurrency(p.amount)}
                      </td>
                      <td className="px-4 py-3 uppercase text-muted-foreground">{p.method.replace("_", " ")}</td>
                      <td className="px-4 py-3">{formatShortDate(p.paidAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="xs" onClick={() => setReceiptPreview(p)}>
                          <Receipt className="h-3.5 w-3.5" /> View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </Tabs.Content>

        {canManage && (
          <Tabs.Content value="plans" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {feePlans.map((p: any) => (
              <Card key={p.id} className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold">{p.name}</h3>
                  <Badge variant="teal" className="capitalize">{p.frequency.replace("_", " ")}</Badge>
                </div>
                <div className="mt-2 text-2xl font-semibold tabular-nums">{formatCurrency(p.amount)}</div>
                <p className="mt-2 text-xs text-muted-foreground">{p.description}</p>
                <div className="mt-3 text-[11px] text-muted-foreground">Due day: {p.dueDayOfMonth}th of cycle</div>
              </Card>
            ))}
          </Tabs.Content>
        )}
      </Tabs.Root>

      {/* Collect Payment / Refund Modal */}
      <Modal
        open={Boolean(payInvoice)}
        onOpenChange={(v) => !v && setPayInvoice(null)}
        title={payForm.type === "refund" ? "Record Refund" : "Record Fee Payment"}
        description={payInvoice ? `${payInvoice.invoiceNumber} · ${payInvoice.studentName}` : undefined}
        size="sm"
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <Field label="Amount (₹)" htmlFor="pay-amt" required>
            <Input
              id="pay-amt"
              type="number"
              min={1}
              max={payForm.type === "payment" ? payInvoice?.balance : payInvoice?.paidAmount}
              required
              value={payForm.amount}
              onChange={(e) => setPayForm((p) => ({ ...p, amount: Number(e.target.value) }))}
            />
          </Field>
          <Field label="Payment method" htmlFor="pay-method" required>
            <Select id="pay-method" value={payForm.method} onChange={(e) => setPayForm((p) => ({ ...p, method: e.target.value as PaymentMethod }))}>
              <option value="upi">UPI</option>
              <option value="cash">Cash</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="online">Online Payment (Requires Gateway)</option>
            </Select>
          </Field>
          <Field label="Reference / UTR / Transaction ID" htmlFor="pay-ref">
            <Input id="pay-ref" value={payForm.reference} onChange={(e) => setPayForm((p) => ({ ...p, reference: e.target.value }))} placeholder="Optional reference" />
          </Field>
          <Field label="Notes" htmlFor="pay-notes">
            <Textarea id="pay-notes" value={payForm.notes} onChange={(e) => setPayForm((p) => ({ ...p, notes: e.target.value }))} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPayInvoice(null)}>Cancel</Button>
            <Button type="submit">{payForm.type === "refund" ? "Confirm Refund" : `Record ${formatCurrency(payForm.amount)}`}</Button>
          </div>
        </form>
      </Modal>

      {/* Issue Invoice Modal */}
      <Modal open={invModal} onOpenChange={setInvModal} title="Issue Student Invoice" size="md">
        <form onSubmit={handleCreateInvoice} className="grid gap-4 sm:grid-cols-2">
          <Field label="Student" htmlFor="inv-stu" required className="sm:col-span-2">
            <Select id="inv-stu" value={invForm.studentId} onChange={(e) => setInvForm((p) => ({ ...p, studentId: e.target.value }))}>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {students.map((s: any) => <option key={s.id} value={s.id}>{s.name} ({s.studentCode})</option>)}
            </Select>
          </Field>
          <Field label="Invoice title" htmlFor="inv-title" required className="sm:col-span-2">
            <Input id="inv-title" required value={invForm.title} onChange={(e) => setInvForm((p) => ({ ...p, title: e.target.value }))} />
          </Field>
          <Field label="Amount (₹)" htmlFor="inv-amt" required>
            <Input id="inv-amt" type="number" min={1} required value={invForm.amount} onChange={(e) => setInvForm((p) => ({ ...p, amount: Number(e.target.value) }))} />
          </Field>
          <Field label="Discount (₹)" htmlFor="inv-disc">
            <Input id="inv-disc" type="number" min={0} value={invForm.discount} onChange={(e) => setInvForm((p) => ({ ...p, discount: Number(e.target.value) }))} />
          </Field>
          <Field label="Due date" htmlFor="inv-due" required className="sm:col-span-2">
            <Input id="inv-due" type="date" required value={invForm.dueDate} onChange={(e) => setInvForm((p) => ({ ...p, dueDate: e.target.value }))} />
          </Field>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => setInvModal(false)}>Cancel</Button>
            <Button type="submit">Issue Invoice</Button>
          </div>
        </form>
      </Modal>

      {/* Create Fee Plan Modal */}
      <Modal open={planModal} onOpenChange={setPlanModal} title="Create Fee Plan" size="md">
        <form onSubmit={handleCreatePlan} className="grid gap-4 sm:grid-cols-2">
          <Field label="Plan name" htmlFor="pl-name" required className="sm:col-span-2">
            <Input id="pl-name" required value={planForm.name} onChange={(e) => setPlanForm((p) => ({ ...p, name: e.target.value }))} />
          </Field>
          <Field label="Batch" htmlFor="pl-batch">
            <Select id="pl-batch" value={planForm.batchId} onChange={(e) => setPlanForm((p) => ({ ...p, batchId: e.target.value }))}>
              <option value="all">All Batches</option>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {batches.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </Field>
          <Field label="Amount (₹)" htmlFor="pl-amt" required>
            <Input id="pl-amt" type="number" min={1} required value={planForm.amount} onChange={(e) => setPlanForm((p) => ({ ...p, amount: Number(e.target.value) }))} />
          </Field>
          <Field label="Frequency" htmlFor="pl-freq">
            <Select id="pl-freq" value={planForm.frequency} onChange={(e) => setPlanForm((p) => ({ ...p, frequency: e.target.value }))}>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="annual">Annual</option>
              <option value="one_time">One Time</option>
            </Select>
          </Field>
          <Field label="Due day of month" htmlFor="pl-day">
            <Input id="pl-day" type="number" min={1} max={28} value={planForm.dueDayOfMonth} onChange={(e) => setPlanForm((p) => ({ ...p, dueDayOfMonth: Number(e.target.value) }))} />
          </Field>
          <Field label="Description" htmlFor="pl-desc" className="sm:col-span-2">
            <Textarea id="pl-desc" value={planForm.description} onChange={(e) => setPlanForm((p) => ({ ...p, description: e.target.value }))} />
          </Field>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => setPlanModal(false)}>Cancel</Button>
            <Button type="submit">Create Plan</Button>
          </div>
        </form>
      </Modal>

      {/* Printable Receipt Modal */}
      <Modal open={Boolean(receiptPreview)} onOpenChange={(v) => !v && setReceiptPreview(null)} title="Official Payment Receipt" size="md">
        {receiptPreview && (
          <div className="print-surface space-y-5 rounded-xl border border-border p-6">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">{institute?.name ?? "VidyaHQ Institute"}</h2>
                <p className="text-xs text-muted-foreground">{institute?.address}, {institute?.city}</p>
                <p className="text-[11px] text-muted-foreground">GSTIN: {institute?.gstNumber}</p>
              </div>
              <Badge variant={receiptPreview.type === "refund" ? "danger" : "success"} className="uppercase">
                {receiptPreview.type === "refund" ? "Refund Note" : "Paid Receipt"}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><span className="text-muted-foreground">Receipt #:</span> <strong className="font-mono">{receiptPreview.receiptNumber}</strong></div>
              <div><span className="text-muted-foreground">Invoice #:</span> <strong className="font-mono">{receiptPreview.invoiceNumber}</strong></div>
              <div><span className="text-muted-foreground">Student:</span> <strong>{receiptPreview.studentName}</strong></div>
              <div><span className="text-muted-foreground">Date:</span> <strong>{formatShortDate(receiptPreview.paidAt)}</strong></div>
              <div><span className="text-muted-foreground">Method:</span> <strong className="uppercase">{String(receiptPreview.method).replace("_", " ")}</strong></div>
              <div><span className="text-muted-foreground">Reference:</span> <strong className="font-mono">{receiptPreview.reference}</strong></div>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#F7F8FC] p-4 dark:bg-[#111728]">
              <span className="text-xs font-medium text-muted-foreground">Total Amount</span>
              <span className="text-2xl font-semibold tabular-nums">{formatCurrency(receiptPreview.amount)}</span>
            </div>
            <div className="no-print flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReceiptPreview(null)}>Close</Button>
              <Button onClick={() => window.print()}>
                <Printer className="h-4 w-4" /> Print / Save PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
