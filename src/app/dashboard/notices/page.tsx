"use client";

import * as React from "react";
import { toast } from "sonner";
import { Check, Megaphone, Pin, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useSession } from "@/components/dashboard/session-context";
import { formatRelativeTime } from "@/lib/utils";

export default function NoticesPage() {
  const { user } = useSession();
  const canPost = user.role !== "student";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [notices, setNotices] = React.useState<any[]>([]);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    title: "",
    content: "",
    audience: "all",
    priority: "normal",
    pinned: false,
  });

  const load = React.useCallback(async () => {
    const res = await fetch("/api/workspace?resource=notices");
    const json = await res.json();
    setNotices(json.notices ?? []);
  }, []);

  React.useEffect(() => {
    let active = true;
    fetch("/api/workspace?resource=notices")
      .then((res) => res.json())
      .then((json) => {
        if (active) setNotices(json.notices ?? []);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "notices", ...form }),
    });
    if (!res.ok) {
      toast.error("Failed to publish notice.");
      return;
    }
    toast.success("Notice published.");
    setOpen(false);
    setForm({ title: "", content: "", audience: "all", priority: "normal", pinned: false });
    load();
  }

  async function markRead(id: string) {
    await fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "notice-read", id }),
    });
    load();
  }

  async function removeNotice(id: string) {
    await fetch(`/api/workspace?resource=notices&id=${id}`, { method: "DELETE" });
    toast.success("Notice deleted.");
    load();
  }

  const sorted = [...notices].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Notice Board</h1>
          <p className="mt-1 text-xs text-muted-foreground">Official institute announcements targeted by audience.</p>
        </div>
        {canPost && (
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Post Notice
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {sorted.map((n) => {
          const isRead = n.readBy?.includes(user.id);
          return (
            <Card key={n.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Megaphone className="h-4 w-4 text-primary" aria-hidden="true" />
                  {n.pinned && (
                    <Badge variant="primary">
                      <Pin className="h-3 w-3" /> Pinned
                    </Badge>
                  )}
                  <Badge variant={n.priority === "urgent" ? "danger" : n.priority === "important" ? "warning" : "default"} className="capitalize">
                    {n.priority}
                  </Badge>
                  <Badge variant="teal" className="capitalize">{n.audience}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  {!isRead && (
                    <Button variant="outline" size="xs" onClick={() => markRead(n.id)}>
                      <Check className="h-3 w-3" /> Mark Read
                    </Button>
                  )}
                  {canPost && (
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" aria-label="Delete notice" onClick={() => removeNotice(n.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
              <h2 className="mt-3 text-base font-semibold text-foreground">{n.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{n.content}</p>
              <div className="mt-3 text-[11px] text-muted-foreground">
                Posted by {n.authorName} · {formatRelativeTime(n.createdAt)}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={open} onOpenChange={setOpen} title="Post New Notice" size="md">
        <form onSubmit={handlePublish} className="space-y-4">
          <Field label="Title" htmlFor="n-title" required>
            <Input id="n-title" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Audience" htmlFor="n-aud">
              <Select id="n-aud" value={form.audience} onChange={(e) => setForm((p) => ({ ...p, audience: e.target.value }))}>
                <option value="all">Everyone</option>
                <option value="students">Students</option>
                <option value="teachers">Teachers</option>
                <option value="parents">Parents</option>
              </Select>
            </Field>
            <Field label="Priority" htmlFor="n-pri">
              <Select id="n-pri" value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}>
                <option value="normal">Normal</option>
                <option value="important">Important</option>
                <option value="urgent">Urgent</option>
              </Select>
            </Field>
          </div>
          <Field label="Announcement body" htmlFor="n-body" required>
            <Textarea id="n-body" required value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} />
          </Field>
          <label className="inline-flex items-center gap-2 text-xs">
            <input type="checkbox" checked={form.pinned} onChange={(e) => setForm((p) => ({ ...p, pinned: e.target.checked }))} />
            Pin notice to top
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Publish Notice</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
