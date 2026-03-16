"use client";
import { useEffect, useState } from "react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, Tag, PBar, Spinner, EmptyState } from "@/components/ui";
import { C, STAGE_COLORS } from "@/utils/constants";
import type { Analysis, Job } from "@/types";

const TT = ({ active, payload, label }: any) =>
  active && payload?.length ? (
    <div style={{ background:C.card2, border:`1px solid ${C.border}`, borderRadius:10, padding:"8px 14px", fontSize:12 }}>
      <div style={{ color:C.muted, fontSize:11, marginBottom:4 }}>{label}</div>
      {payload.map((p: any, i: number) => <div key={i} style={{ color:p.color, fontWeight:700 }}>{p.name}: {p.value}</div>)}
    </div>
  ) : null;

export function DashboardView() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/analyses").then(r => r.json()),
      fetch("/api/jobs").then(r => r.json()),
    ]).then(([a, j]) => {
      setAnalyses(a.data || []);
      setJobs(j.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display:"flex", justifyContent:"center", padding:80 }}><Spinner size={48} /></div>;

  const totalAnalyses = analyses.length;
  const avgScore = totalAnalyses ? Math.round(analyses.reduce((s, a) => s + a.overall_score, 0) / totalAnalyses) : 0;
  const bestATS = totalAnalyses ? Math.max(...analyses.map(a => a.ats_score)) : 0;
  const activeJobs = jobs.filter(j => !["Offer","Rejected"].includes(j.stage)).length;
  const interviews = jobs.filter(j => j.stage === "Interview").length;

  const chartData = [...analyses].reverse().slice(-10).map((a, i) => ({
    name: `#${i+1}`,
    overall: a.overall_score,
    ats: a.ats_score,
    match: a.match_score,
  }));

  const stagePie = (["Applied","Phone Screen","Interview","Offer","Rejected"] as const).map(s => ({
    name: s, value: jobs.filter(j => j.stage === s).length, color: STAGE_COLORS[s],
  })).filter(d => d.value > 0);

  const skillsData = totalAnalyses ? (() => {
    const last = analyses[0]?.result?.skills || [];
    return last.map((s: any) => ({ skill: s.skill, score: s.score, market: 75 }));
  })() : [];

  return (
    <div className="fade-up" style={{ display:"flex", flexDirection:"column", gap:20 }}>
      {/* Stats row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(180px, 1fr))", gap:14 }}>
        {[
          { label:"Analyses Run", value:totalAnalyses, icon:"📊", color:C.accent },
          { label:"Avg Score", value:avgScore||"—", icon:"🎯", color:C.teal },
          { label:"Best ATS Score", value:bestATS||"—", icon:"🏆", color:C.amber },
          { label:"Active Jobs", value:activeJobs, icon:"📋", color:C.sky },
          { label:"Interviews", value:interviews, icon:"🎤", color:C.lime },
        ].map((s, i) => (
          <Card key={i} style={{ padding:18 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div>
                <div style={{ fontSize:32, fontWeight:900, color:s.color, letterSpacing:"-.03em", lineHeight:1 }}>{s.value}</div>
                <div style={{ fontSize:12, color:C.muted, marginTop:6 }}>{s.label}</div>
              </div>
              <span style={{ fontSize:22 }}>{s.icon}</span>
            </div>
          </Card>
        ))}
      </div>

      {totalAnalyses === 0 ? (
        <Card>
          <EmptyState icon="🧠" title="No analyses yet" sub="Run your first AI resume analysis to see your scores and trends here." />
        </Card>
      ) : (
        <>
          {/* Score trend */}
          <Card>
            <h3 style={{ fontWeight:700, fontSize:15, marginBottom:16 }}>Score Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gO" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.accent} stopOpacity={.35}/>
                    <stop offset="95%" stopColor={C.accent} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={C.border} strokeDasharray="4 4"/>
                <XAxis dataKey="name" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false}/>
                <YAxis domain={[0,100]} tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false}/>
                <Tooltip content={<TT/>}/>
                <Legend wrapperStyle={{ color:C.muted, fontSize:12 }}/>
                <Area dataKey="overall" stroke={C.accent} fill="url(#gO)" strokeWidth={2.5} name="Overall"/>
                <Area dataKey="ats" stroke={C.teal} fill="none" strokeWidth={2} strokeDasharray="5 3" name="ATS"/>
                <Area dataKey="match" stroke={C.sky} fill="none" strokeWidth={2} strokeDasharray="5 3" name="Match"/>
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Skills + pipeline */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
            {skillsData.length > 0 && (
              <Card>
                <h3 style={{ fontWeight:700, fontSize:15, marginBottom:16 }}>Skills vs Market</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={skillsData} barGap={3}>
                    <CartesianGrid stroke={C.border} strokeDasharray="4 4"/>
                    <XAxis dataKey="skill" tick={{ fill:C.muted, fontSize:10 }} axisLine={false} tickLine={false}/>
                    <YAxis domain={[0,100]} tick={{ fill:C.muted, fontSize:10 }} axisLine={false} tickLine={false}/>
                    <Tooltip content={<TT/>}/>
                    <Bar dataKey="score" name="You" fill={C.accent} radius={[4,4,0,0]}/>
                    <Bar dataKey="market" name="Market Avg" fill={C.border} radius={[4,4,0,0]}/>
                    <Legend wrapperStyle={{ color:C.muted, fontSize:11 }}/>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            )}
            {stagePie.length > 0 && (
              <Card>
                <h3 style={{ fontWeight:700, fontSize:15, marginBottom:8 }}>Job Pipeline</h3>
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={stagePie} cx="50%" cy="50%" outerRadius={60} dataKey="value" strokeWidth={0}>
                      {stagePie.map((e, i) => <Cell key={i} fill={e.color}/>)}
                    </Pie>
                    <Tooltip formatter={(v: any, n: any) => [v, n]}/>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginTop:8 }}>
                  {stagePie.map((d,i) => (
                    <div key={i} style={{ display:"flex", alignItems:"center", gap:5, fontSize:11 }}>
                      <div style={{ width:6, height:6, borderRadius:2, background:d.color, flexShrink:0 }}/>
                      <span style={{ color:C.muted }}>{d.name}</span>
                      <span style={{ color:C.text, fontWeight:700 }}>{d.value}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </>
      )}

      {/* Recent analyses */}
      {analyses.length > 0 && (
        <Card>
          <h3 style={{ fontWeight:700, fontSize:15, marginBottom:16 }}>Recent Analyses</h3>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr>{["File","Role","Overall","ATS","Match","Date"].map(h => (
                <th key={h} style={{ textAlign:"left", padding:"8px 12px", color:C.muted, fontSize:11, fontWeight:700, letterSpacing:".06em", textTransform:"uppercase", borderBottom:`1px solid ${C.border}` }}>{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {analyses.slice(0,8).map((a, i) => (
                <tr key={a.id} style={{ borderBottom: i < 7 ? `1px solid ${C.border}` : "none" }}>
                  <td style={{ padding:"11px 12px", fontFamily:"'DM Mono',monospace", fontSize:11, color:C.muted }}>{a.filename?.slice(0,20)}</td>
                  <td style={{ padding:"11px 12px", fontSize:13, fontWeight:600 }}>{a.job_title?.slice(0,28) || "—"}</td>
                  <td style={{ padding:"11px 12px" }}><Tag color={a.overall_score>=80?C.teal:a.overall_score>=60?C.amber:C.rose}>{a.overall_score}</Tag></td>
                  <td style={{ padding:"11px 12px", fontSize:13, color:C.text }}>{a.ats_score}</td>
                  <td style={{ padding:"11px 12px", fontSize:13, color:C.text }}>{a.match_score}%</td>
                  <td style={{ padding:"11px 12px", fontSize:12, color:C.muted }}>{new Date(a.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
