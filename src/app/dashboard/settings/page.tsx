"use client";

import * as React from "react";
import * as Tabs from "@radix-ui/react-tabs";
import * as Switch from "@radix-ui/react-switch";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Building2, Lock, Palette, Save, ShieldCheck, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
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

        <Tabs.Content value="system">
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
        </Tabs.Content>

        {isOwner && (
          <Tabs.Content value="admin" className="space-y-4">
            <Card className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">Subscription Plan</h2>
                  <p className="text-xs text-muted-foreground">Illustrative subscription management preview.</p>
                </div>
                <Badge variant="primary">{institute?.subscriptionPlan ?? "Professional"} · Active</Badge>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle>User Management & Roles</CardTitle>
                <CardDescription>Owner-only access control governance.</CardDescription>
              </CardHeader>
              <div className="vhq-table-scroll">
                <table className="w-full text-left text-xs">
                  <thead className="border-y border-border bg-[#F8F9FD] dark:bg-[#111728]">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3 font-medium">{u.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                        <td className="px-4 py-3"><Badge variant="success">{u.status}</Badge></td>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </Tabs.Content>
        )}
      </Tabs.Root>
    </div>
  );
}
