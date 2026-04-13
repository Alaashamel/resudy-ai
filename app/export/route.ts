// app/api/export/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "all";

  const exportData: any = { user: { id: user.id, email: user.email }, exported_at: new Date().toISOString() };

  if (type === "analyses" || type === "all") {
    const { data } = await supabase.from("analyses").select("*").eq("user_id", user.id);
    exportData.analyses = data;
  }

  if (type === "jobs" || type === "all") {
    const { data } = await supabase.from("jobs").select("*").eq("user_id", user.id);
    exportData.jobs = data;
  }

  if (type === "cover-letters" || type === "all") {
    const { data } = await supabase.from("cover_letters").select("*").eq("user_id", user.id);
    exportData.cover_letters = data;
  }

  if (type === "all") {
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    exportData.profile = profile;
  }

  return NextResponse.json(exportData);
}