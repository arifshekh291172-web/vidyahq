"use client";

import * as React from "react";
import { toast } from "sonner";
import { Mail, MessageSquare, Send, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatRelativeTime } from "@/lib/utils";

export default function CommunicationPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [messages, setMessages] = React.useState<any[]>([]);
  const [providers, setProviders] = React.useState({ email: false, sms: false, whatsapp: false });
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    subject: "",
    body: "",
    audience: "parents",
    recipientLabel: "All Parents",
    channels: ["in_app"] as string[],
  });

  const load = React.useCallback(async () => {
    const res = await fetch("/api/workspace?resource=messages");
    if (!res.ok) return;
    const json = await res.json();
    setMessages(json.messages ?? []);
    if (json.providers) setProviders(json.providers);
  }, []);

  React.useEffect(() => {
    let active = true;
    fetch("/api/workspace?resource=messages")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json) return;
        setMessages(json.messages ?? []);
        if (json.providers) setProviders(json.providers);
      });
    return () => {
      active = false;
    };
  }, []);

  function toggleChannel(ch: string) {
    setForm((p) => ({
      ...p,
      channels: p.channels.includes(ch) ? p.channels.filter((x) => x !== ch) : [...p.channels, ch],
    }));
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!form.channels.length) {
      toast.error("Select at least one delivery channel.");
      return;
    }
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "messages", ...form }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Failed to send message");
      return;
    }
    toast.success("Notification logged and dispatched.");
    setOpen(false);
    setForm({ ...form, subject: "", body: "" });
    load();
  }

  async function toggleRead(id: string, read: boolean) {
    await fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "message-read", id, read }),
    });
    load();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em]">Communication Center</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage parent notifications, student alerts, and delivery channel readiness.
          </p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Send className="h-3.5 w-3.5" /> Compose Notification
        </Button>
      </div>

      {/* Integration readiness cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Email (Resend / SMTP)", ready: providers.email, icon: Mail, missing: "Not Configured" },
          { label: "SMS (Twilio)", ready: providers.sms, icon: Smartphone, missing: "Not Configured" },
          { label: "WhatsApp Business API", ready: providers.whatsapp, icon: MessageSquare, missing: "Not Configured" },
        ].map((ch) => (
          <Card key={ch.label} className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <ch.icon className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium text-foreground">{ch.label}</span>
            </div>
            <Badge variant={ch.ready ? "success" : "danger"}>
              {ch.ready ? "Connected" : ch.missing}
            </Badge>
          </Card>
        ))}
      </div>

      <Card className="divide-y divide-border overflow-hidden">
        {messages.map((m) => (
          <div key={m.id} className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {!m.read && <span className="h-2 w-2 rounded-full bg-primary" aria-label="Unread" />}
                <h2 className="text-sm font-semibold text-foreground">{m.subject}</h2>
                <Badge variant="default" className="capitalize">{m.audience}</Badge>
                <Badge variant={m.deliveryStatus === "delivered" ? "success" : m.deliveryStatus === "failed" ? "danger" : "warning"} className="capitalize">
                  {String(m.deliveryStatus).replace("_", " ")}
                </Badge>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{m.body}</p>
              {m.deliveryError && (
                <p className="mt-1 rounded-lg bg-red-500/8 px-2.5 py-1 text-[11px] font-medium text-red-700 dark:text-red-300">
                  Error: {m.deliveryError}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
                <span>To: {m.recipientLabel}</span>
                <span>Channels: {m.channels.join(", ").toUpperCase()}</span>
                <span>{formatRelativeTime(m.sentAt)}</span>
              </div>
            </div>
            <Button variant="ghost" size="xs" onClick={() => toggleRead(m.id, !m.read)}>
              {m.read ? "Mark unread" : "Mark read"}
            </Button>
          </div>
        ))}
      </Card>

      <Modal open={open} onOpenChange={setOpen} title="Compose Notification" size="md">
        <form onSubmit={handleSend} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Audience" htmlFor="c-aud">
              <Select id="c-aud" value={form.audience} onChange={(e) => setForm((p) => ({ ...p, audience: e.target.value }))}>
                <option value="parents">Parents</option>
                <option value="students">Students</option>
                <option value="teachers">Teachers</option>
                <option value="all">Everyone</option>
              </Select>
            </Field>
            <Field label="Recipient label" htmlFor="c-rec" required>
              <Input id="c-rec" required value={form.recipientLabel} onChange={(e) => setForm((p) => ({ ...p, recipientLabel: e.target.value }))} />
            </Field>
          </div>
          <Field label="Subject" htmlFor="c-subj" required>
            <Input id="c-subj" required value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} />
          </Field>
          <Field label="Message" htmlFor="c-body" required>
            <Textarea id="c-body" required value={form.body} onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))} />
          </Field>
          <div>
            <span className="mb-1.5 block text-xs font-medium">Channels</span>
            <div className="flex flex-wrap gap-2">
              {["in_app", "email", "sms", "whatsapp"].map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => toggleChannel(ch)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium uppercase cursor-pointer ${
                    form.channels.includes(ch)
                      ? "border-primary bg-primary text-white"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {ch.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Send Notification</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
