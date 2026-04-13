// app/settings/page.tsx (new feature - user settings)
"use client";
import { useState, useEffect } from "react";
import { Card, Btn, Input, Toast } from "@/components/ui";
import { C } from "@/utils/constants";
import { useUser } from "@/hooks/useUser";

export default function SettingsPage() {
  const { profile, refresh } = useUser();
  const [fullName, setFullName] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    if (profile) setFullName(profile.full_name || "");
  }, [profile]);

  const saveSettings = async () => {
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName }),
      });
      await refresh();
      setToast({ message: "Settings saved!", type: "success" });
    } catch {
      setToast({ message: "Failed to save", type: "error" });
    }
    setSaving(false);
  };

  return (
    <div className="fade-up" style={{ maxWidth: 600, margin: "0 auto" }}>
      <h2 style={{ fontSize: 24, fontWeight: 900, marginBottom: 24 }}>Settings</h2>
      
      <Card>
        <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Profile Information</h3>
        
        <Input
          label="Full Name"
          value={fullName}
          onChange={setFullName}
          placeholder="Your full name"
        />
        
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: "block", fontSize: 12, color: C.muted, fontWeight: 600, marginBottom: 6 }}>Email</label>
          <input
            value={profile?.email || ""}
            disabled
            style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 9, padding: "10px 14px", color: C.muted, fontSize: 13 }}
          />
        </div>
        
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: "block", fontSize: 12, color: C.muted, fontWeight: 600, marginBottom: 6 }}>Plan</label>
          <div style={{ display: "inline-block", padding: "6px 14px", borderRadius: 99, background: `${C.accent}18`, color: C.accent, fontSize: 13, fontWeight: 700 }}>
            {profile?.plan?.toUpperCase() || "FREE"}
          </div>
        </div>
        
        <Btn onClick={saveSettings} disabled={saving} full>
          {saving ? "Saving..." : "Save Changes"}
        </Btn>
      </Card>
      
      <Card style={{ marginTop: 16, borderColor: C.rose }}>
        <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 12, color: C.rose }}>Danger Zone</h3>
        <p style={{ color: C.muted, fontSize: 13, marginBottom: 16 }}>Permanently delete your account and all associated data.</p>
        <Btn variant="outline" color={C.rose}>Delete Account</Btn>
      </Card>
      
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}