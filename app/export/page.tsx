// app/export/page.tsx (new feature - data export)
"use client";
import { useState } from "react";
import { Card, Btn, Spinner, Toast } from "@/components/ui";
import { C } from "@/utils/constants";

export default function ExportPage() {
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const exportData = async (type: "analyses" | "jobs" | "cover-letters" | "all") => {
    setExporting(true);
    try {
      const res = await fetch(`/api/export?type=${type}`);
      const data = await res.json();
      
      // Create download link
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `resuai-${type}-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      
      setToast({ message: "Export complete!", type: "success" });
    } catch {
      setToast({ message: "Export failed", type: "error" });
    }
    setExporting(false);
  };

  return (
    <div className="fade-up" style={{ maxWidth: 600, margin: "0 auto" }}>
      <h2 style={{ fontSize: 24, fontWeight: 900, marginBottom: 8 }}>Data Export</h2>
      <p style={{ color: C.muted, fontSize: 14, marginBottom: 24 }}>Download your data in JSON format for backup or analysis.</p>
      
      <Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            { id: "analyses", label: "All Resume Analyses", icon: "📊" },
            { id: "jobs", label: "Job Applications", icon: "📋" },
            { id: "cover-letters", label: "Cover Letters", icon: "✉️" },
            { id: "all", label: "Complete Export (All Data)", icon: "💾" },
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => exportData(opt.id as any)}
              disabled={exporting}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 18px",
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 12,
                cursor: exporting ? "not-allowed" : "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={e => { if (!exporting) e.currentTarget.style.borderColor = C.accent; }}
              onMouseLeave={e => { if (!exporting) e.currentTarget.style.borderColor = C.border; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 20 }}>{opt.icon}</span>
                <span style={{ fontWeight: 600 }}>{opt.label}</span>
              </div>
              <span style={{ color: C.accent }}>↓</span>
            </button>
          ))}
        </div>
      </Card>
      
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}