// app/api/analytics/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminDb } from "@/lib/firebase/server";

export async function GET() {
  const cookieStore = cookies();
  const token = cookieStore.get('auth-token')?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let decodedToken;
  try {
    decodedToken = await adminAuth.verifyIdToken(token);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const uid = decodedToken.uid;

  // Get all analyses
  const analysesSnap = await adminDb.collection('analyses').where('user_id', '==', uid).orderBy('created_at', 'asc').get();
  const analyses = analysesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  // Get all jobs
  const jobsSnap = await adminDb.collection('jobs').where('user_id', '==', uid).get();
  const jobs = jobsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  // Calculate analytics
  const totalAnalyses = analyses.length || 0;
  const avgScore = totalAnalyses
    ? Math.round(analyses.reduce((s: number, a: any) => s + a.overall_score, 0) / totalAnalyses)
    : 0;

  // Score trend (last 10)
  const scoreTrend = analyses.slice(-10).map((a: any) => ({
    date: new Date(a.created_at).toLocaleDateString(),
    score: a.overall_score,
  }));

  // Top skills from analyses
  const skillMap = new Map<string, number>();
  analyses.forEach((a: any) => {
    if (a.result?.skills) {
      a.result.skills.forEach((s: any) => {
        skillMap.set(s.skill, (skillMap.get(s.skill) || 0) + 1);
      });
    }
  });
  const topSkills = Array.from(skillMap.entries())
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Job stages
  const stageMap = new Map<string, number>();
  jobs.forEach((j: any) => {
    stageMap.set(j.stage, (stageMap.get(j.stage) || 0) + 1);
  });
  const jobStages = Array.from(stageMap.entries()).map(([stage, count]) => ({ stage, count }));

  // Most analyzed roles
  const roleMap = new Map<string, number>();
  analyses.forEach((a: any) => {
    if (a.job_title) {
      const role = a.job_title.split(" ").slice(0, 3).join(" ");
      roleMap.set(role, (roleMap.get(role) || 0) + 1);
    }
  });
  const mostAnalyzedRoles = Array.from(roleMap.entries())
    .map(([role, count]) => ({ role, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return NextResponse.json({
    data: {
      totalAnalyses,
      avgScore,
      scoreTrend,
      topSkills,
      jobStages,
      mostAnalyzedRoles,
    },
  });
}
