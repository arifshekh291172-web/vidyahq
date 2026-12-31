"use client";

import * as React from "react";
import { toast } from "sonner";
import { CheckCircle2, Wallet } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSession } from "@/components/dashboard/session-context";
import { formatCurrency } from "@/lib/utils";

export default function StaffPayrollPage() {
  const { user } = useSession();
  const isOwner = user.role === "owner";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [staff, setStaff] = React.useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [teachers, setTeachers] = React.useState<any[]>([]);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/workspace?resource=staff");
    if (!res.ok) return;
    const json = await res.json();
    setStaff(json.staff ?? []);
    setTeachers(json.teachers ?? []);
  }, []);

  React.useEffect(() => {
    let active = true;
    fetch("/api/workspace?resource=staff")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json) return;
        setStaff(json.staff ?? []);
        setTeachers(json.teachers ?? []);
      });
    return () => {
      active = false;
    };
  }, []);

  async function markPaid(id: string) {
    const res = await fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "payroll-pay", id }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Permission denied");
      return;
    }
    toast.success("Salary marked as disbursed.");
    load();
  }

  const totalStaffPayroll = staff.reduce((s, x) => s + x.monthlySalary, 0);
  const totalFacultyPayroll = teachers.reduce((s, x) => s + x.monthlySalary, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em]">Staff & Payroll</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          {isOwner
            ? "Review monthly obligations and disburse staff payroll."
            : "Read-only payroll ledger (disbursement restricted to Institute Owner)."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="text-xs text-muted-foreground">Monthly Faculty Payroll</div>
          <div className="mt-1.5 text-2xl font-semibold tabular-nums">{formatCurrency(totalFacultyPayroll)}</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-muted-foreground">Monthly Staff Payroll</div>
          <div className="mt-1.5 text-2xl font-semibold tabular-nums">{formatCurrency(totalStaffPayroll)}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            Total Monthly Commitment <Wallet className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-1.5 text-2xl font-semibold tabular-nums">{formatCurrency(totalFacultyPayroll + totalStaffPayroll)}</div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="vhq-table-scroll">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-border bg-[#F8F9FD] uppercase tracking-wider text-muted-foreground dark:bg-[#111728]">
              <tr>
                <th className="px-4 py-3">Staff Member</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Salary</th>
                <th className="px-4 py-3">Cycle</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {staff.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={s.name} color={s.avatarColor} size="sm" />
                      <div>
                        <div className="font-semibold text-foreground">{s.name}</div>
                        <div className="text-[11px] text-muted-foreground">{s.roleTitle}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{s.department}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatCurrency(s.monthlySalary)}</td>
                  <td className="px-4 py-3">{s.lastPaidMonth}</td>
                  <td className="px-4 py-3">
                    <Badge variant={s.lastPaidStatus === "paid" ? "success" : "warning"} className="capitalize">
                      {s.lastPaidStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {s.lastPaidStatus === "paid" ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Settled
                      </span>
                    ) : isOwner ? (
                      <Button size="xs" onClick={() => markPaid(s.id)}>Mark Paid</Button>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">Owner only</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
