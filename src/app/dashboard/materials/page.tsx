"use client";

import * as React from "react";
import { toast } from "sonner";
import { BookOpen, ExternalLink, FileText, Plus, Trash2, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useSession } from "@/components/dashboard/session-context";
import { formatShortDate } from "@/lib/utils";

export default function MaterialsPage() {
  const { user } = useSession();
  const canWrite = user.role !== "student";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = React.useState<any[]>([]);
  const [batches, setBatches] = React.useState<Array<{ id: string; name: string; code: string }>>([]);
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    title: "",
    description: "",
    subject: "Physics",
    batchId: "all",
    type: "pdf",
    fileUrl: "https://example.org/resource.pdf",
    fileSize: "2.4 MB",
  });

  const load = React.useCallback(async () => {
    const res = await fetch("/api/workspace?resource=materials");
    const json = await res.json();
    setItems(json.materials ?? []);
    setBatches(json.batches ?? []);
  }, []);

  React.useEffect(() => {
    let active = true;
    fetch("/api/workspace?resource=materials")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        setItems(json.materials ?? []);
        setBatches(json.batches ?? []);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "materials", ...form }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Failed to upload material");
      return;
    }
    toast.success("Study material added.");
    setOpen(false);
    setForm({ ...form, title: "", description: "" });
    load();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/workspace?resource=materials&id=${id}`, { method: "DELETE" });
    toast.success("Material removed.");
    load();
  }

  const filtered = items.filter((i) => typeFilter === "all" || i.type === typeFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Study Materials</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Workbooks, revision decks, recorded lectures, and assignments shared by faculty.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Select aria-label="Filter material type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="w-full sm:w-36">
            <option value="all">All Types</option>
            <option value="pdf">PDF</option>
            <option value="notes">Notes</option>
            <option value="video">Video</option>
            <option value="assignment">Assignment</option>
          </Select>
          {canWrite && (
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Material
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => (
          <Card key={m.id} interactive className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                {m.type === "video" ? <Video className="h-5 w-5" /> : m.type === "notes" ? <BookOpen className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
              </div>
              <div className="flex items-center gap-1">
                <Badge variant="primary" className="uppercase">{m.type}</Badge>
                {canWrite && (
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" aria-label={`Delete ${m.title}`} onClick={() => handleDelete(m.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
            <h2 className="mt-3 text-sm font-semibold text-foreground">{m.title}</h2>
            <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">{m.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
              <Badge variant="default">{m.subject}</Badge>
              <Badge variant="teal">{m.fileSize}</Badge>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted-foreground">
              <span>{m.uploadedBy} · {formatShortDate(m.createdAt)}</span>
              <a
                href={m.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                Open <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={open} onOpenChange={setOpen} title="Add Study Material" size="md">
        <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" htmlFor="m-title" required className="sm:col-span-2">
            <Input id="m-title" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          </Field>
          <Field label="Subject" htmlFor="m-sub" required>
            <Input id="m-sub" required value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} />
          </Field>
          <Field label="Type" htmlFor="m-type">
            <Select id="m-type" value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}>
              <option value="pdf">PDF</option>
              <option value="notes">Notes</option>
              <option value="video">Video Link</option>
              <option value="assignment">Assignment</option>
            </Select>
          </Field>
          <Field label="Target batch" htmlFor="m-batch">
            <Select id="m-batch" value={form.batchId} onChange={(e) => setForm((p) => ({ ...p, batchId: e.target.value }))}>
              <option value="all">All Batches</option>
              {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
          </Field>
          <Field label="File size / duration" htmlFor="m-size">
            <Input id="m-size" value={form.fileSize} onChange={(e) => setForm((p) => ({ ...p, fileSize: e.target.value }))} />
          </Field>
          <Field label="Resource URL" htmlFor="m-url" required className="sm:col-span-2">
            <Input id="m-url" type="url" required value={form.fileUrl} onChange={(e) => setForm((p) => ({ ...p, fileUrl: e.target.value }))} />
          </Field>
          <Field label="Description" htmlFor="m-desc" className="sm:col-span-2">
            <Textarea id="m-desc" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          </Field>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Publish Resource</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
