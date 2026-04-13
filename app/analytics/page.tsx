// app/analytics/page.tsx (new feature - detailed analytics)
"use client";
import { useEffect, useState } from "react";
import { Card, Spinner } from "@/components/ui";
import { C } from "@/utils/constants";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface AnalyticsData {
  totalAnalyses: number;
  avgScore: number;
  scoreTrend: Array<{ date: string; score: number }>;
  topSkills: Array<{ skill: string; count: number }>;
  jobStages: Array<{ stage: string; count: number }>;
  mostAnalyzedRoles: Array<{ role: string; count: number }>;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then(r => r.json())
      .then(d => { setData(d.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: 80 }}><Spinner size={48} /></div>;

  return (
    <div className="fade-up">
      <h2 style={{ fontSize: 24, fontWeight: 900, marginBottom: 24 }}>Analytics</h2>
      
      {/* Stats Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Total Analyses", value: data?.totalAnalyses || 0, icon: "📊" },
          { label: "Average Score", value: `${data?.avgScore || 0}%`, icon: "🎯" },
          { label: "Jobs Tracked", value: data?.jobStages.reduce((a, b) => a + b.count, 0) || 0, icon: "📋" },
        ].map((stat, i) => (
          <Card key={i} style={{ textAlign: "center", padding: 20 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>{stat.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: C.accent }}>{stat.value}</div>
            <div style={{ fontSize: 12, color: C.muted }}>{stat.label}</div>
          </Card>
        ))}
      </div>
      
      {/* Score Trend */}
      {data?.scoreTrend.length > 0 && (
        <Card style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Score Trend Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.scoreTrend}>
              <CartesianGrid stroke={C.border} strokeDasharray="4 4" />
              <XAxis dataKey="date" tick={{ fill: C.muted, fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: C.muted, fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke={C.accent} strokeWidth={2} dot={{ fill: C.accent }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}
      
      {/* Two column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Top Skills */}
        {data?.topSkills.length > 0 && (
          <Card>
            <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Top Skills Detected</h3>
            {data.topSkills.slice(0, 8).map((skill, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 13 }}>{skill.skill}</span>
                  <span style={{ fontSize: 13, color: C.accent, fontWeight: 700 }}>{skill.count}</span>
                </div>
                <div style={{ height: 4, background: C.border, borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ width: `${(skill.count / Math.max(...data.topSkills.map(s => s.count))) * 100}%`, height: "100%", background: C.accent, borderRadius: 2 }} />
                </div>
              </div>
            ))}
          </Card>
        )}
        
        {/* Job Stages Pie */}
        {data?.jobStages.length > 0 && (
          <Card>
            <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Application Pipeline</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={data.jobStages} cx="50%" cy="50%" outerRadius={70} dataKey="count" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {data.jobStages.map((entry, index) => (
                    <Cell key={index} fill={[C.accent, C.teal, C.sky, C.amber, C.rose][index % 5]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>
    </div>
  );
}