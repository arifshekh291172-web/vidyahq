"use client";

import * as React from "react";
import { toast } from "sonner";
import { Mail, Save, Shield } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { useSession } from "@/components/dashboard/session-context";
import { ROLE_LABELS } from "@/lib/rbac";

export default function ProfilePage() {
  const { user } = useSession();
  const [name, setName] = React.useState(user.name);
  const [phone, setPhone] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/workspace?resource=settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.profile) {
          setName(d.profile.name);
          setPhone(d.profile.phone ?? "");
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resource: "settings-profile", name, phone }),
      });
      if (res.ok) toast.success("Profile updated.");
      else toast.error("Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em]">My Profile</h1>
        <p className="mt-1 text-xs text-muted-foreground">View and update your account details.</p>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-4">
          <Avatar name={name} color={user.avatarColor} size="xl" />
          <div>
            <h2 className="text-lg font-semibold text-foreground">{name}</h2>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Mail className="h-3 w-3" /> {user.email}
            </p>
            <Badge variant="primary" className="mt-2">
              <Shield className="h-3 w-3" /> {ROLE_LABELS[user.role]}
            </Badge>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Changes are saved to your workspace profile.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <Field label="Full name" htmlFor="prof-name" required>
              <Input id="prof-name" required value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Phone number" htmlFor="prof-phone">
              <Input id="prof-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
