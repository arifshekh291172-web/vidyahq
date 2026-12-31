"use client";

import * as React from "react";
import Link from "next/link";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { toast } from "sonner";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { EmptyState, Skeleton } from "@/components/ui/empty-state";
import { useSession } from "@/components/dashboard/session-context";
import { exportToCsv, formatCurrency } from "@/lib/utils";
import type { Student } from "@/lib/types";

interface StudentRow extends Student {
  batchName: string;
  batchCode: string;
  attendanceRate: number;
  feeStatus: "paid" | "partial" | "pending" | "overdue";
  pendingAmount: number;
}

const FEE_BADGE: Record<StudentRow["feeStatus"], "success" | "warning" | "info" | "danger"> = {
  paid: "success",
  partial: "warning",
  pending: "info",
  overdue: "danger",
};

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  dateOfBirth: "2009-05-12",
  gender: "Male" as "Male" | "Female" | "Other",
  address: "",
  parentName: "",
  parentPhone: "",
  parentEmail: "",
  batchId: "",
  admissionDate: new Date().toISOString().slice(0, 10),
  status: "active" as "active" | "inactive" | "graduated",
  notes: "",
};

export default function StudentsPage() {
  const { user } = useSession();
  const canWrite = user.role === "owner" || user.role === "manager";

  const [rows, setRows] = React.useState<StudentRow[]>([]);
  const [batches, setBatches] = React.useState<Array<{ id: string; name: string; code: string }>>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [batchFilter, setBatchFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [feeFilter, setFeeFilter] = React.useState("all");
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<StudentRow | null>(null);
  const [form, setForm] = React.useState(EMPTY_FORM);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<StudentRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const loadStudents = React.useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        q: search,
        batchId: batchFilter,
        status: statusFilter,
        feeStatus: feeFilter,
      });
      const res = await fetch(`/api/students?${qs}`);
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to load students");
        return;
      }
      setRows(data.students ?? []);
      setBatches(data.batches ?? []);
    } catch {
      toast.error("Network error while loading students.");
    } finally {
      setLoading(false);
    }
  }, [search, batchFilter, statusFilter, feeFilter]);

  React.useEffect(() => {
    const t = setTimeout(loadStudents, 180);
    return () => clearTimeout(t);
  }, [loadStudents]);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, batchId: batches[0]?.id ?? "" });
    setModalOpen(true);
  }

  function openEdit(row: StudentRow) {
    setEditing(row);
    setForm({
      name: row.name,
      email: row.email,
      phone: row.phone,
      dateOfBirth: row.dateOfBirth,
      gender: row.gender,
      address: row.address,
      parentName: row.parentName,
      parentPhone: row.parentPhone,
      parentEmail: row.parentEmail,
      batchId: row.batchId,
      admissionDate: row.admissionDate,
      status: row.status,
      notes: row.notes,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(editing ? `/api/students/${editing.id}` : "/api/students", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to save student");
        return;
      }
      toast.success(editing ? "Student updated successfully." : "Student enrolled & invoice generated.");
      setModalOpen(false);
      await loadStudents();
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/students/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Failed to delete student.");
        return;
      }
      toast.success(`Removed ${deleteTarget.name}.`);
      setDeleteTarget(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget.id);
        return next;
      });
      await loadStudents();
    } finally {
      setDeleting(false);
    }
  }

  async function handleBulkAction(action: "status" | "batch", value: string) {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    const res = await fetch("/api/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, action, value }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Bulk action failed");
      return;
    }
    toast.success(`Updated ${data.updated} student(s).`);
    setSelectedIds(new Set());
    loadStudents();
  }

  function handleExport(subset?: StudentRow[]) {
    const list = subset ?? rows;
    exportToCsv(
      "vidyahq-students.csv",
      ["Student ID", "Name", "Email", "Phone", "Batch", "Parent", "Attendance %", "Fee Status", "Pending Amount", "Status"],
      list.map((s) => [
        s.studentCode,
        s.name,
        s.email,
        s.phone,
        s.batchName,
        s.parentName,
        s.attendanceRate,
        s.feeStatus,
        s.pendingAmount,
        s.status,
      ])
    );
    toast.success(`Exported ${list.length} student(s) to CSV.`);
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const columns = React.useMemo<ColumnDef<StudentRow>[]>(
    () => [
      {
        id: "select",
        header: () => (
          <input
            id="stu-select-all"
            name="selectAllStudents"
            type="checkbox"
            aria-label="Select all visible students"
            checked={rows.length > 0 && selectedIds.size === rows.length}
            onChange={(e) => {
              if (e.target.checked) setSelectedIds(new Set(rows.map((r) => r.id)));
              else setSelectedIds(new Set());
            }}
            className="h-4 w-4 rounded border-border"
          />
        ),
        cell: ({ row }) => (
          <input
            id={`stu-select-${row.original.id}`}
            name={`select-${row.original.id}`}
            type="checkbox"
            aria-label={`Select ${row.original.name}`}
            checked={selectedIds.has(row.original.id)}
            onChange={() => toggleOne(row.original.id)}
            className="h-4 w-4 rounded border-border"
          />
        ),
        enableSorting: false,
      },
      {
        accessorKey: "name",
        header: ({ column }) => (
          <button
            type="button"
            onClick={() => column.toggleSorting()}
            className="inline-flex items-center gap-1 font-semibold hover:text-foreground cursor-pointer"
          >
            Student <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => (
          <Link href={`/dashboard/students/${row.original.id}`} className="flex items-center gap-3 group">
            <Avatar name={row.original.name} color={row.original.avatarColor} size="sm" />
            <div className="min-w-0">
              <div className="truncate font-semibold text-foreground group-hover:text-primary">
                {row.original.name}
              </div>
              <div className="truncate text-[11px] text-muted-foreground">{row.original.email}</div>
            </div>
          </Link>
        ),
      },
      {
        accessorKey: "studentCode",
        header: "Student ID",
        cell: ({ row }) => <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{row.original.studentCode}</span>,
      },
      {
        accessorKey: "batchName",
        header: "Batch",
        cell: ({ row }) => <Badge variant="default">{row.original.batchCode}</Badge>,
      },
      {
        accessorKey: "phone",
        header: "Contact",
        cell: ({ row }) => (
          <div className="text-xs">
            <div className="text-foreground">{row.original.phone}</div>
            <div className="text-[11px] text-muted-foreground">Parent: {row.original.parentName}</div>
          </div>
        ),
      },
      {
        accessorKey: "attendanceRate",
        header: ({ column }) => (
          <button
            type="button"
            onClick={() => column.toggleSorting()}
            className="inline-flex items-center gap-1 font-semibold hover:text-foreground cursor-pointer"
          >
            Attendance <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => {
          const pct = row.original.attendanceRate;
          return (
            <div className="w-24">
              <div className="flex justify-between text-[11px] font-medium tabular-nums">
                <span>{pct}%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border">
                <div
                  className={`h-full rounded-full ${pct >= 85 ? "bg-[#22C7A9]" : pct >= 70 ? "bg-amber-500" : "bg-red-500"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "feeStatus",
        header: "Fee Status",
        cell: ({ row }) => (
          <div className="flex flex-col items-start gap-0.5">
            <Badge variant={FEE_BADGE[row.original.feeStatus]} className="capitalize">
              {row.original.feeStatus}
            </Badge>
            {row.original.pendingAmount > 0 && (
              <span className="text-[10px] tabular-nums text-muted-foreground">
                Due {formatCurrency(row.original.pendingAmount)}
              </span>
            )}
          </div>
        ),
      },
      {
        id: "actions",
        header: () => <span className="block text-right">Actions</span>,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" asChild aria-label={`View ${row.original.name}`}>
              <Link href={`/dashboard/students/${row.original.id}`}>
                <Eye className="h-3.5 w-3.5" />
              </Link>
            </Button>
            {canWrite && (
              <>
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit ${row.original.name}`} onClick={() => openEdit(row.original)}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-600 hover:bg-red-500/10 hover:text-red-700"
                  aria-label={`Delete ${row.original.name}`}
                  onClick={() => setDeleteTarget(row.original)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        ),
      },
    ],
    [rows, selectedIds, canWrite]
  );

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">Students</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage admissions, parent details, attendance profiles, and fee statuses.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => handleExport()}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
          {canWrite && (
            <Button size="sm" onClick={openAdd}>
              <Plus className="h-3.5 w-3.5" /> Add Student
            </Button>
          )}
        </div>
      </div>

      {/* Filters toolbar */}
      <Card className="p-4">
        <search>
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="students-search"
                name="studentsSearch"
                type="search"
                aria-label="Search students"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, ID, email, parent..."
                className="pl-9"
              />
            </div>
            <div className="md:col-span-3">
              <Select id="students-batch-filter" name="batchFilter" aria-label="Filter by batch" value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}>
                <option value="all">All Batches</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-2">
              <Select id="students-fee-filter" name="feeFilter" aria-label="Filter by fee status" value={feeFilter} onChange={(e) => setFeeFilter(e.target.value)}>
                <option value="all">All Fee Status</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Select id="students-status-filter" name="statusFilter" aria-label="Filter by student status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="graduated">Graduated</option>
              </Select>
            </div>
          </div>
        </search>

        {/* Bulk action bar */}
        {selectedIds.size > 0 && canWrite && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/8 px-3.5 py-2 text-xs">
            <span className="font-semibold text-primary">
              {selectedIds.size} student(s) selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="xs"
                onClick={() => handleExport(rows.filter((r) => selectedIds.has(r.id)))}
              >
                Export Selected
              </Button>
              <Button variant="outline" size="xs" onClick={() => handleBulkAction("status", "inactive")}>
                Mark Inactive
              </Button>
              <Button variant="outline" size="xs" onClick={() => handleBulkAction("status", "active")}>
                Mark Active
              </Button>
              <Select
                aria-label="Move selected students to batch"
                className="h-7 min-h-[28px] w-40 py-0 text-xs"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) handleBulkAction("batch", e.target.value);
                  e.target.value = "";
                }}
              >
                <option value="">Move to batch...</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>{b.code}</option>
                ))}
              </Select>
            </div>
          </div>
        )}
      </Card>

      {/* Data Table */}
      <Card className="w-full min-w-0 overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="No students match your filters"
              description="Try clearing search keywords or enroll your first student."
              action={canWrite ? <Button size="sm" onClick={openAdd}><Plus className="h-3.5 w-3.5" /> Add Student</Button> : undefined}
            />
          </div>
        ) : (
          <>
            <div tabIndex={0} role="region" aria-label="Students directory table" className="vhq-table-scroll">
              <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                <thead className="border-b border-border bg-[#F8F9FD] text-[11px] uppercase tracking-wider text-muted-foreground dark:bg-[#111728]">
                  {table.getHeaderGroups().map((hg) => (
                    <tr key={hg.id}>
                      {hg.headers.map((header) => (
                        <th key={header.id} scope="col" className="px-4 py-3 font-semibold">
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody className="divide-y divide-border">
                  {table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-[#F8F9FD] dark:hover:bg-[#1B243B]/60">
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-3">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row">
              <span>
                Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}–
                {Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, rows.length)} of {rows.length} students
              </span>
              <div className="flex items-center gap-1.5">
                <Button variant="outline" size="xs" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </Button>
                <span className="px-2 tabular-nums">
                  Page {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
                </span>
                <Button variant="outline" size="xs" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? `Edit ${editing.name}` : "Enroll New Student"}
        description={editing ? "Update student record and guardian contact information." : "A student ID and initial term invoice will be created automatically if a fee plan matches the batch."}
        size="lg"
      >
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="stu-name" required>
            <Input id="stu-name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </Field>
          <Field label="Email address" htmlFor="stu-email" required>
            <Input id="stu-email" type="email" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
          </Field>
          <Field label="Phone" htmlFor="stu-phone" required>
            <Input id="stu-phone" type="tel" required value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
          </Field>
          <Field label="Assigned batch" htmlFor="stu-batch" required>
            <Select id="stu-batch" required value={form.batchId} onChange={(e) => setForm((p) => ({ ...p, batchId: e.target.value }))}>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
              ))}
            </Select>
          </Field>
          <Field label="Date of birth" htmlFor="stu-dob" required>
            <Input id="stu-dob" type="date" required value={form.dateOfBirth} onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))} />
          </Field>
          <Field label="Gender" htmlFor="stu-gender">
            <Select id="stu-gender" value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value as "Male" | "Female" | "Other" }))}>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </Select>
          </Field>
          <Field label="Parent / Guardian name" htmlFor="stu-pname" required>
            <Input id="stu-pname" required value={form.parentName} onChange={(e) => setForm((p) => ({ ...p, parentName: e.target.value }))} />
          </Field>
          <Field label="Parent phone" htmlFor="stu-pphone" required>
            <Input id="stu-pphone" type="tel" required value={form.parentPhone} onChange={(e) => setForm((p) => ({ ...p, parentPhone: e.target.value }))} />
          </Field>
          <Field label="Admission date" htmlFor="stu-adm" required>
            <Input id="stu-adm" type="date" required value={form.admissionDate} onChange={(e) => setForm((p) => ({ ...p, admissionDate: e.target.value }))} />
          </Field>
          <Field label="Status" htmlFor="stu-status">
            <Select id="stu-status" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as "active" | "inactive" | "graduated" }))}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="graduated">Graduated</option>
            </Select>
          </Field>
          <Field label="Address" htmlFor="stu-address" className="sm:col-span-2">
            <Input id="stu-address" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
          </Field>
          <Field label="Notes" htmlFor="stu-notes" className="sm:col-span-2">
            <Textarea id="stu-notes" value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
          </Field>
          <div className="flex justify-end gap-2 border-t border-border pt-4 sm:col-span-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save Changes" : "Enroll Student"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title="Delete student record?"
        description={`This permanently removes ${deleteTarget?.name ?? ""} along with their attendance, invoice, payment, and mark records.`}
        confirmLabel="Delete Student"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
