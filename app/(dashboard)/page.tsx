"use client";
import { useUser } from "@/hooks/useUser";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DashboardView } from "@/features/dashboard/DashboardView";

export default function DashboardPage() {
  const { profile, loading } = useUser();
  
  if (loading) return <div>Loading...</div>; // TODO: better spinner
  
  return (
    <DashboardShell profile={profile || null}>
      <DashboardView />
    </DashboardShell>
  );
}
