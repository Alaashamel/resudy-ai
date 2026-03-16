"use client";
import { useState } from "react";
import { Card, Btn, Tag } from "@/components/ui";
import { C } from "@/utils/constants";
import type { Plan } from "@/types";

interface RecItem { title: string; reason: string; tag: string; link?: string; }
interface RecSection { icon: string; title: string; color: string; confidence: number; items: RecItem[]; proOnly?: boolean; }

const RECS: RecSection[] = [
  {
    icon:"🎓", title:"Certifications", color:C.accent, confidence:94,
    items:[
      { title:"AWS Solutions Architect Associate", reason:"DevOps score is 31% — this directly closes the gap. Required in 78% of Staff+ JDs you'll target.", tag:"Critical Gap", link:"https://aws.amazon.com/certification/certified-solutions-architect-associate/" },
      { title:"Google Cloud Professional Developer", reason:"Multi-cloud experience raises compensation bands ~18% at FAANG-adjacent companies.", tag:"Salary Boost" },
      { title:"Certified Kubernetes Administrator (CKA)", reason:"Kubernetes appears in 80% of senior backend roles. 3-month ramp to job-ready.", tag:"High ROI" },
    ],
  },
  {
    icon:"📚", title:"Skills to Learn", color:C.sky, confidence:87, proOnly:true,
    items:[
      { title:"Kubernetes & Container Orchestration", reason:"Absent from your resume — cited in 80% of matched job descriptions this month.", tag:"High Demand" },
      { title:"GraphQL + Apollo Federation", reason:"Your REST expertise is strong. GraphQL is the natural next step most target companies expect.", tag:"Adjacent Skill" },
      { title:"System Design: Distributed Systems", reason:"Required for Staff+ roles. Most candidates fail on this specifically.", tag:"Career Blocker" },
    ],
  },
  {
    icon:"💼", title:"Role Suggestions", color:C.teal, confidence:91,
    items:[
      { title:"Senior Frontend at Series B–D Startups", reason:"82% profile match. Highest callback rate based on your current skills + experience.", tag:"Best Fit" },
      { title:"Frontend Platform Engineer", reason:"Bridges your frontend depth with infra needs. 30% salary premium over pure frontend.", tag:"Stretch Role" },
      { title:"Tech Lead → Engineering Manager Path", reason:"Leadership signals are present. Add 2–3 mentoring examples to unlock EM pipelines.", tag:"Career Growth" },
    ],
  },
  {
    icon:"✍️", title:"Resume Rewrites", color:C.amber, confidence:89,
    items:[
      { title:"Quantify every single bullet", reason:"'Improved performance' → 'Reduced load time 43%, improving conversion 12% in Q2 2024'. Quantified bullets get 2.3× more callbacks.", tag:"Quick Win" },
      { title:"Add a role-tailored summary", reason:"Targeted summaries get 40% more recruiter responses per LinkedIn hiring data.", tag:"ATS Boost" },
      { title:"Add a Projects section with live links", reason:"Portfolio evidence shortens interview cycles by an average of 1.5 rounds.", tag:"Differentiator" },
    ],
  },
];

function RecCard({ rec, locked }: { rec: RecSection; locked: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <Card glow={rec.color}>
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:open?18:0, cursor:"pointer" }} onClick={()=>setOpen(!open)}>
        <span style={{ fontSize:22 }}>{rec.icon}</span>
        <h3 style={{ flex:1, fontWeight:700, fontSize:16 }}>{rec.title}</h3>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <span style={{ color:C.muted, fontSize:12 }}>Match</span>
          <div style={{ width:55, height:5, background:C.border, borderRadius:99 }}><div style={{ width:`${rec.confidence}%`, height:"100%", background:rec.color, borderRadius:99 }}/></div>
          <span style={{ color:rec.color, fontSize:12, fontWeight:700 }}>{rec.confidence}%</span>
        </div>
        <span style={{ color:C.muted, fontSize:16, transform:open?"rotate(90deg)":"rotate(0)", transition:"transform .2s" }}>›</span>
      </div>
      {open && (
        <div style={{ display:"flex", flexDirection:"column", gap:10, position:"relative" }}>
          {locked && (
            <div style={{ position:"absolute", inset:0, background:`${C.surface}cc`, backdropFilter:"blur(4px)", borderRadius:12, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:8, zIndex:2 }}>
              <span style={{ fontSize:26 }}>🔒</span>
              <span style={{ fontWeight:700, fontSize:14 }}>Pro feature</span>
              <span style={{ color:C.muted, fontSize:12 }}>Upgrade for full recommendations</span>
            </div>
          )}
          {rec.items.map((item,j)=>(
            <div key={j} style={{ padding:14, borderRadius:12, background:C.surface, border:`1px solid ${C.border}`, display:"flex", gap:14, alignItems:"flex-start" }}>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5, flexWrap:"wrap" }}>
                  <span style={{ color:C.text, fontWeight:700, fontSize:14 }}>{item.title}</span>
                  <Tag color={rec.color}>{item.tag}</Tag>
                </div>
                <p style={{ color:C.muted, fontSize:13, lineHeight:1.6 }}>{item.reason}</p>
              </div>
              {item.link ? (
                <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ textDecoration:"none" }}><Btn variant="outline" color={rec.color} small>Open →</Btn></a>
              ) : (
                <Btn variant="outline" color={rec.color} small>Explore →</Btn>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function RecommendationsView() {
  return (
    <div className="fade-up" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ padding:"12px 18px", borderRadius:12, background:C.tealLo, border:`1px solid ${C.teal}33` }}>
        <p style={{ color:C.teal, fontSize:13, fontWeight:600 }}>💡 Recommendations are generated based on your latest resume analysis and job market data.</p>
      </div>
      {RECS.map((rec, i) => (
        <RecCard key={rec.title} rec={rec} locked={false} />
      ))}
    </div>
  );
}
