"use client";

import * as React from "react";
import * as Tabs from "@radix-ui/react-tabs";
import * as Switch from "@radix-ui/react-switch";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Building2, Lock, Palette, Plus, Save, ShieldCheck, Trash2, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useSession } from "@/components/dashboard/session-context";
import { ROLE_LABELS } from "@/lib/rbac";
import type { UserRole } from "@/lib/types";

export default function SettingsPage() {
  const { user, setInstituteName } = useSession();
  const { theme, setTheme } = useTheme();
  const isOwner = user.role === "owner";

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [institute, setInstitute] = React.useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [users, setUsers] = React.useState<any[]>([]);
  const [profile, setProfile] = React.useState({ name: user.name, phone: "" });
  const [prefs, setPrefs] = React.useState({
    feeReminders: true,
    attendanceAlerts: true,
    examPublishedAlerts: true,
    emailEnabled: true,
  });
  const [addUserOpen, setAddUserOpen] = React.useState(false);
  const [newUser, setNewUser] = React.useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "teacher" as UserRole,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [emailDiag, setEmailDiag] = React.useState<any>(null);
  const [diagTo, setDiagTo] = React.useState("arifshekh291172@gmail.com");
  const [diagBusy, setDiagBusy] = React.useState(false);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/workspace?resource=settings");
    const json = await res.json();
    if (json.institute) {
      setInstitute(json.institute);
      if (json.institute.notificationPrefs) setPrefs(json.institute.notificationPrefs);
    }
    if (json.users) setUsers(json.users);
    if (json.profile) setProfile({ name: json.profile.name, phone: json.profile.phone ?? "" });
  }, []);

  React.useEffect(() => {
    let active = true;
    fetch("/api/workspace?resource=settings")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json.institute) {
          setInstitute(json.institute);
          if (json.institute.notificationPrefs) setPrefs(json.institute.notificationPrefs);
        }
        if (json.users) setUsers(json.users);
        if (json.profile) setProfile({ name: json.profile.name, phone: json.profile.phone ?? "" });
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveInstitute(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "settings-institute", ...institute, notificationPrefs: prefs }),
    });
    if (!res.ok) {
      toast.error("Only Institute Owners can update institute settings.");
      return;
    }
    setInstituteName(institute.name);
    toast.success("Institute settings saved.");
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "settings-profile", ...profile }),
    });
    if (res.ok) toast.success("Account profile updated.");
  }

  async function updateUserRole(id: string, role: UserRole) {
    const res = await fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "user-role", id, role }),
    });
    if (res.ok) {
      toast.success("User role updated.");
      load();
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "user-create", ...newUser }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Failed to create account");
      return;
    }
    toast.success(`Account created for ${json.user.name}.`);
    setAddUserOpen(false);
    setNewUser({ name: "", email: "", phone: "", password: "", role: "teacher" });
    load();
  }

  async function handleToggleUserStatus(id: string, current: string) {
    const next = current === "active" ? "inactive" : "active";
    const res = await fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "user-status", id, status: next }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Could not change status");
      return;
    }
    toast.success(`Account marked ${next}.`);
    load();
  }

  async function runEmailVerify() {
    setDiagBusy(true);
    try {
      const res = await fetch("/api/email/diagnostics?verify=1");
      const json = await res.json();
      setEmailDiag(json);
      if (json.check?.ok) toast.success(json.check.detail);
      else toast.error(json.check?.detail ?? json.error ?? "Email check failed");
    } finally {
      setDiagBusy(false);
    }
  }

  async function runEmailTest(e: React.FormEvent) {
    e.preventDefault();
    setDiagBusy(true);
    try {
      const res = await fetch("/api/email/diagnostics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: diagTo }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Test email failed");
        setEmailDiag({ check: { ok: false, provider: json.provider ?? "none", detail: json.error } });
        return;
      }
      toast.success(json.message);
      setEmailDiag({ check: { ok: true, provider: json.provider, detail: `Delivered (id: ${json.messageId ?? "ok"})` } });
    } finally {
      setDiagBusy(false);
    }
  }

  async function handleResetDemoSeed() {
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource: "reset-seed" }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Reset failed");
      return;
    }
    setInstituteName("Apex Scholars Academy");
    toast.success(
      `Demo data re-seeded (${json.counts.students} students, ${json.counts.teachers} teachers, ${json.counts.batches} batches).`
    );
    load();
  }

  async function handleDeleteUser(id: string) {
    const res = await fetch(`/api/workspace?resource=user&id=${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Could not delete user");
      return;
    }
    toast.success("Account removed.");
    load();
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em]">Settings</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Configure preferences, account security{isOwner ? ", institute identity, and role governance" : ""}.
        </p>
      </div>

      <Tabs.Root defaultValue={isOwner ? "institute" : "account"} className="space-y-4">
        <Tabs.List className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-xl border border-border bg-surface p-1 sm:flex-wrap sm:overflow-visible">
          {isOwner && (
            <Tabs.Trigger value="institute" className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-white cursor-pointer">
              <Building2 className="h-3.5 w-3.5" /> Institute
            </Tabs.Trigger>
          )}
          <Tabs.Trigger value="account" className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-white cursor-pointer">
            <User className="h-3.5 w-3.5" /> Account & Security
          </Tabs.Trigger>
          <Tabs.Trigger value="system" className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-white cursor-pointer">
            <Palette className="h-3.5 w-3.5" /> System & Alerts
          </Tabs.Trigger>
          {isOwner && (
            <Tabs.Trigger value="admin" className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-white cursor-pointer">
              <ShieldCheck className="h-3.5 w-3.5" /> Administration
            </Tabs.Trigger>
          )}
        </Tabs.List>

        {isOwner && institute && (
          <Tabs.Content value="institute">
            <Card>
              <CardHeader>
                <CardTitle>Institute Profile</CardTitle>
                <CardDescription>Displayed on receipts, report cards, and workspace sidebar.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={saveInstitute} className="grid gap-4 sm:grid-cols-2">
                  <Field label="Institute name" htmlFor="si-name" required>
                    <Input id="si-name" required value={institute.name} onChange={(e) => setInstitute({ ...institute, name: e.target.value })} />
                  </Field>
                  <Field label="Academic year" htmlFor="si-yr" required>
                    <Input id="si-yr" required value={institute.academicYear} onChange={(e) => setInstitute({ ...institute, academicYear: e.target.value })} />
                  </Field>
                  <Field label="Contact email" htmlFor="si-email">
                    <Input id="si-email" type="email" value={institute.email} onChange={(e) => setInstitute({ ...institute, email: e.target.value })} />
                  </Field>
                  <Field label="Contact phone" htmlFor="si-phone">
                    <Input id="si-phone" value={institute.phone} onChange={(e) => setInstitute({ ...institute, phone: e.target.value })} />
                  </Field>
                  <Field label="Address" htmlFor="si-addr" className="sm:col-span-2">
                    <Input id="si-addr" value={institute.address} onChange={(e) => setInstitute({ ...institute, address: e.target.value })} />
                  </Field>
                  <Field label="City" htmlFor="si-city">
                    <Input id="si-city" value={institute.city} onChange={(e) => setInstitute({ ...institute, city: e.target.value })} />
                  </Field>
                  <Field label="State" htmlFor="si-state">
                    <Input id="si-state" value={institute.state} onChange={(e) => setInstitute({ ...institute, state: e.target.value })} />
                  </Field>
                  <Field label="GST / Registration No." htmlFor="si-gst">
                    <Input id="si-gst" value={institute.gstNumber ?? ""} onChange={(e) => setInstitute({ ...institute, gstNumber: e.target.value })} placeholder="Optional" />
                  </Field>
                  <Field label="Short Initials (2–4 letters)" htmlFor="si-logo">
                    <Input id="si-logo" maxLength={4} value={institute.logoText ?? ""} onChange={(e) => setInstitute({ ...institute, logoText: e.target.value })} placeholder="AS" />
                  </Field>
                  <div className="sm:col-span-2">
                    <Button type="submit"><Save className="h-4 w-4" /> Save Institute Settings</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </Tabs.Content>
        )}

        <Tabs.Content value="account" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Account Details</CardTitle>
              <CardDescription>Signed in as {user.email} ({ROLE_LABELS[user.role]}).</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={saveProfile} className="max-w-md space-y-4">
                <Field label="Display name" htmlFor="ac-name" required>
                  <Input id="ac-name" required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                </Field>
                <Field label="Phone" htmlFor="ac-phone">
                  <Input id="ac-phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                </Field>
                <Button type="submit"><Save className="h-4 w-4" /> Update Profile</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Lock className="h-4 w-4 text-primary" /> Security</CardTitle>
              <CardDescription>Manage passwords and session hygiene.</CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Sessions are stored in HTTP-only signed cookies with <code className="font-mono">SameSite=Lax</code> protection. Password updates sync directly with Supabase Auth when production keys are configured.
            </CardContent>
          </Card>
        </Tabs.Content>

        <Tabs.Content value="system" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Appearance & Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="max-w-xs">
                <Field label="Theme mode" htmlFor="sys-theme">
                  <Select id="sys-theme" value={theme ?? "light"} onChange={(e) => setTheme(e.target.value)}>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="system">System default</option>
                  </Select>
                </Field>
              </div>
              <div className="space-y-3 border-t border-border pt-4">
                {[
                  { key: "feeReminders" as const, label: "Automated fee due reminders" },
                  { key: "attendanceAlerts" as const, label: "Daily absent/late alerts to parents" },
                  { key: "examPublishedAlerts" as const, label: "Notify students when results publish" },
                  { key: "emailEnabled" as const, label: "Email notification channel" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between max-w-md">
                    <span className="text-xs font-medium text-foreground">{item.label}</span>
                    <Switch.Root
                      checked={Boolean(prefs[item.key])}
                      onCheckedChange={(checked) => {
                        setPrefs((p) => ({ ...p, [item.key]: checked }));
                        toast.success("Preference updated.");
                      }}
                      className="relative h-6 w-11 rounded-full bg-border transition-colors data-[state=checked]:bg-primary cursor-pointer"
                    >
                      <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5" />
                    </Switch.Root>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {isOwner && (
            <Card>
              <CardHeader>
                <CardTitle>Live Email Delivery & Diagnostics</CardTitle>
                <CardDescription>
                  No simulated emails. Uses HTTPS port-443 providers first (Gmail Apps Script relay, Brevo, or Resend) so Render Free Tier never hits SMTP timeouts, with SMTP fallback locally.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-border bg-background/60 p-3 text-[11px] leading-relaxed text-muted-foreground">
                  <strong className="text-foreground">Render Free Tier note:</strong> Outbound SMTP ports (25/465/587) are blocked on Render Free Web Services. Set{" "}
                  <code className="font-mono">GMAIL_RELAY_URL</code> (+ <code className="font-mono">GMAIL_RELAY_SECRET</code>),{" "}
                  <code className="font-mono">BREVO_API_KEY</code> (300/day free), or <code className="font-mono">RESEND_API_KEY</code> for instant HTTPS delivery.
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" size="sm" variant="outline" disabled={diagBusy} onClick={runEmailVerify}>
                    {diagBusy ? "Checking..." : "Verify Connection"}
                  </Button>
                  {emailDiag?.check && (
                    <Badge variant={emailDiag.check.ok ? "success" : "danger"}>
                      {emailDiag.check.ok ? `Connected (${emailDiag.check.provider})` : `Failed (${emailDiag.check.provider})`}
                    </Badge>
                  )}
                </div>
                {emailDiag?.check?.detail && (
                  <p className="rounded-xl border border-border bg-background p-3 font-mono text-[11px] text-muted-foreground break-all">
                    {emailDiag.check.detail}
                  </p>
                )}
                <form onSubmit={runEmailTest} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <Field label="Send live test email to" htmlFor="diag-email" className="flex-1">
                    <Input id="diag-email" name="diagEmail" type="email" required value={diagTo} onChange={(e) => setDiagTo(e.target.value)} />
                  </Field>
                  <Button type="submit" size="md" disabled={diagBusy}>
                    {diagBusy ? "Sending..." : "Send Test Email"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </Tabs.Content>

        {isOwner && (
          <Tabs.Content value="admin" className="space-y-4">
            <Card className="p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-sm font-semibold">Private Single-Institute Portal</h2>
                  <p className="text-xs text-muted-foreground">
                    Public signup is disabled. Create and manage logins for your own staff, teachers, and students below.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={handleResetDemoSeed}>
                    Reset Sample Data
                  </Button>
                  <Button size="sm" onClick={() => setAddUserOpen(true)}>
                    <Plus className="h-3.5 w-3.5" /> Add User Account
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle>User Management & Roles</CardTitle>
                <CardDescription>Owner-only access control for your institute.</CardDescription>
              </CardHeader>
              <div className="vhq-table-scroll">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="border-y border-border bg-[#F8F9FD] dark:bg-[#111728]">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3 font-medium">{u.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                        <td className="px-4 py-3">
                          <Badge variant={u.status === "active" ? "success" : "danger"} className="capitalize">
                            {u.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Select
                            aria-label={`Role for ${u.name}`}
                            value={u.role}
                            onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
                            className="h-8 min-h-[32px] w-36 text-xs"
                          >
                            <option value="owner">Owner</option>
                            <option value="manager">Manager</option>
                            <option value="teacher">Teacher</option>
                            <option value="student">Student</option>
                          </Select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {u.id !== user.id && (
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => handleToggleUserStatus(u.id, u.status)}
                              >
                                {u.status === "active" ? "Disable" : "Enable"}
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 text-red-600"
                                aria-label={`Delete ${u.name}`}
                                onClick={() => handleDeleteUser(u.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Modal open={addUserOpen} onOpenChange={setAddUserOpen} title="Add Institute User" size="sm">
              <form onSubmit={handleCreateUser} className="space-y-4">
                <Field label="Full name" htmlFor="nu-name" required>
                  <Input id="nu-name" required value={newUser.name} onChange={(e) => setNewUser((p) => ({ ...p, name: e.target.value }))} />
                </Field>
                <Field label="Email address" htmlFor="nu-email" required>
                  <Input id="nu-email" type="email" required value={newUser.email} onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))} />
                </Field>
                <Field label="Phone" htmlFor="nu-phone">
                  <Input id="nu-phone" type="tel" value={newUser.phone} onChange={(e) => setNewUser((p) => ({ ...p, phone: e.target.value }))} />
                </Field>
                <Field label="Role" htmlFor="nu-role">
                  <Select id="nu-role" value={newUser.role} onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value as UserRole }))}>
                    <option value="manager">Manager</option>
                    <option value="teacher">Teacher</option>
                    <option value="student">Student</option>
                    <option value="owner">Co-Owner</option>
                  </Select>
                </Field>
                <Field label="Initial password (8+ chars)" htmlFor="nu-pwd" required>
                  <Input id="nu-pwd" type="password" minLength={8} required value={newUser.password} onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))} />
                </Field>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setAddUserOpen(false)}>Cancel</Button>
                  <Button type="submit">Create Account</Button>
                </div>
              </form>
            </Modal>
          </Tabs.Content>
        )}
      </Tabs.Root>
    </div>
  );
}
