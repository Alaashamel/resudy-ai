"use client";
import { useState } from "react";
import { Card, Btn, Spinner } from "@/components/ui";
import { improveSummary } from "@/lib/ai";
import { C } from "@/utils/constants";
import type { ResumeData } from "@/types";

const INIT: ResumeData = {
  name:"Jane Smith", title:"Senior Frontend Engineer", email:"jane@example.com",
  phone:"+1 (555) 123-4567", location:"San Francisco, CA", linkedin:"linkedin.com/in/janesmith",
  summary:"Experienced frontend engineer with 6 years building scalable React applications. Led cross-functional teams delivering products used by 500k+ users.",
  experience:[
    { company:"Acme Corp", role:"Senior Frontend Engineer", period:"2022–Present", bullets:["Led redesign of checkout flow, increasing conversion by 23%","Built company-wide design system used by 12 teams","Mentored 4 junior engineers; 2 promoted within 12 months"] },
    { company:"StartupXYZ", role:"Frontend Engineer", period:"2020–2022", bullets:["Shipped 4 major product features serving 100k+ users","Reduced bundle size 45% through code splitting and lazy loading"] },
  ],
  skills:["React","TypeScript","Next.js","Node.js","GraphQL","Tailwind CSS","AWS","PostgreSQL"],
  education:[{ school:"UC Berkeley", degree:"B.S. Computer Science", year:"2020" }],
};

const SECS = ["personal","summary","experience","skills","education"];
const ICONS: Record<string,string> = { personal:"👤", summary:"📝", experience:"💼", skills:"⚡", education:"🎓" };

export function ResumeBuilderView() {
  const [data, setData] = useState<ResumeData>(INIT);
  const [sec, setSec] = useState("personal");
  const [improving, setImproving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const inp: React.CSSProperties = { width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"9px 12px", color:C.text, fontSize:13, boxSizing:"border-box" as const, fontFamily:"inherit" };

  const aiImprove = async () => {
    setImproving(true);
    try {
      const raw = await improveSummary(data.summary||data.title);
      if (raw) { const p = JSON.parse(raw); setData(d=>({...d,summary:p.improved})); }
    } catch {}
    setImproving(false);
  };

  const saveResume = async () => {
    setSaving(true);
    try {
      const title = `${data.name} — ${data.title}`;
      await fetch("/api/profile", { method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ resume_data: data }) });
      setSavedMsg("Saved!"); setTimeout(()=>setSavedMsg(""),2000);
    } catch {}
    setSaving(false);
  };

  return (
    <div className="fade-up" style={{ display:"grid", gridTemplateColumns:"180px 1fr 1fr", gap:18, alignItems:"start" }}>
      {/* Sidebar */}
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        <Card style={{ padding:14 }}>
          <p style={{ fontSize:11, color:C.muted, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:10 }}>Sections</p>
          {SECS.map(s=>(
            <button key={s} onClick={()=>setSec(s)} style={{ display:"flex", alignItems:"center", gap:9, width:"100%", padding:"9px 11px", borderRadius:9, border:"none", background:sec===s?C.accentLo:"transparent", color:sec===s?C.accent:C.muted, fontWeight:sec===s?700:500, fontSize:13, textTransform:"capitalize", marginBottom:2, textAlign:"left", cursor:"pointer", fontFamily:"inherit" }}>
              <span style={{ fontSize:16 }}>{ICONS[s]}</span>{s}
            </button>
          ))}
        </Card>
        <Card style={{ padding:14, background:C.amberLo, border:`1px solid ${C.amber}33` }}>
          <p style={{ fontSize:11, color:C.amber, fontWeight:700, marginBottom:10 }}>✨ AI TOOLS</p>
          <Btn variant="outline" color={C.amber} full small onClick={aiImprove} disabled={improving}>{improving?<Spinner size={12} color={C.amber}/>:"Improve Summary"}</Btn>
        </Card>
        <Btn full onClick={saveResume} disabled={saving} color={C.teal} small style={{ marginTop:4 }}>
          {saving?"Saving…":savedMsg||"💾 Save Resume"}
        </Btn>
      </div>

      {/* Editor */}
      <Card style={{ minHeight:560 }}>
        <h3 style={{ fontWeight:700, fontSize:15, marginBottom:18, textTransform:"capitalize" }}>Edit: {sec}</h3>

        {sec==="personal" && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {(["name","title","email","phone","location","linkedin"] as const).map(k=>(
              <div key={k}>
                <label style={{ display:"block", fontSize:11, color:C.muted, fontWeight:600, marginBottom:5, textTransform:"capitalize" }}>{k}</label>
                <input value={data[k]} onChange={e=>setData(d=>({...d,[k]:e.target.value}))} style={inp}/>
              </div>
            ))}
          </div>
        )}

        {sec==="summary" && (
          <div>
            <textarea value={data.summary} onChange={e=>setData(d=>({...d,summary:e.target.value}))} placeholder="Write a compelling 2–3 sentence summary…"
              style={{ ...inp, minHeight:140, lineHeight:1.7, resize:"vertical" }}/>
            <Btn onClick={aiImprove} disabled={improving} small style={{ marginTop:10 }}>{improving?"✨ Improving…":"✨ AI Improve"}</Btn>
          </div>
        )}

        {sec==="experience" && (
          <div>
            {data.experience.map((exp,i)=>(
              <div key={i} style={{ marginBottom:18, padding:14, background:C.surface, borderRadius:12, border:`1px solid ${C.border}` }}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:10 }}>
                  {(["company","role","period"] as const).map(k=>(
                    <div key={k}>
                      <label style={{ display:"block", fontSize:10, color:C.muted, fontWeight:600, marginBottom:4, textTransform:"capitalize" }}>{k}</label>
                      <input value={exp[k]} onChange={e=>{ const u=[...data.experience]; u[i]={...u[i],[k]:e.target.value}; setData(d=>({...d,experience:u})); }} style={{ ...inp, background:C.card, fontSize:12 }}/>
                    </div>
                  ))}
                </div>
                {exp.bullets.map((b,bi)=>(
                  <div key={bi} style={{ display:"flex", gap:7, marginBottom:5 }}>
                    <span style={{ color:C.muted, fontSize:12, paddingTop:10, flexShrink:0 }}>•</span>
                    <input value={b} onChange={e=>{ const u=[...data.experience]; u[i]={...u[i],bullets:u[i].bullets.map((x,xi)=>xi===bi?e.target.value:x)}; setData(d=>({...d,experience:u})); }} style={{ ...inp, flex:1, background:C.card, fontSize:12 }}/>
                    <Btn variant="ghost" color={C.rose} small onClick={()=>{ const u=[...data.experience]; u[i]={...u[i],bullets:u[i].bullets.filter((_,x)=>x!==bi)}; setData(d=>({...d,experience:u})); }}>✕</Btn>
                  </div>
                ))}
                <Btn variant="ghost" color={C.accent} small onClick={()=>{ const u=[...data.experience]; u[i]={...u[i],bullets:[...u[i].bullets,""]}; setData(d=>({...d,experience:u})); }}>+ bullet</Btn>
              </div>
            ))}
            <Btn variant="outline" color={C.accent} small onClick={()=>setData(d=>({...d,experience:[...d.experience,{company:"",role:"",period:"",bullets:[""]}]}))}>+ Add Role</Btn>
          </div>
        )}

        {sec==="skills" && (
          <div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:7, marginBottom:14 }}>
              {data.skills.map((s,i)=>(
                <div key={i} style={{ display:"flex", alignItems:"center", gap:5, padding:"5px 11px", borderRadius:99, background:C.accentLo, border:`1px solid ${C.accent}33` }}>
                  <span style={{ color:C.accent, fontSize:12, fontWeight:600 }}>{s}</span>
                  <button onClick={()=>setData(d=>({...d,skills:d.skills.filter((_,x)=>x!==i)}))} style={{ background:"none", border:"none", color:C.muted, cursor:"pointer", fontSize:11, lineHeight:1, padding:0 }}>✕</button>
                </div>
              ))}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <input id="skillInput" placeholder="Add skill…" onKeyDown={e=>{ if (e.key==="Enter"){ const v=(e.target as HTMLInputElement).value.trim(); if(v){setData(d=>({...d,skills:[...d.skills,v]}));(e.target as HTMLInputElement).value="";} } }} style={{ ...inp, flex:1 }}/>
              <Btn variant="outline" color={C.accent} small onClick={()=>{ const el=document.getElementById("skillInput") as HTMLInputElement; if(el?.value.trim()){setData(d=>({...d,skills:[...d.skills,el.value.trim()]}));el.value="";} }}>+ Add</Btn>
            </div>
          </div>
        )}

        {sec==="education" && data.education.map((edu,i)=>(
          <div key={i} style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:14, padding:14, background:C.surface, borderRadius:12, border:`1px solid ${C.border}` }}>
            {(["school","degree","year"] as const).map(k=>(
              <div key={k}>
                <label style={{ display:"block", fontSize:10, color:C.muted, fontWeight:600, marginBottom:4, textTransform:"capitalize" }}>{k}</label>
                <input value={edu[k]} onChange={e=>{ const u=[...data.education]; u[i]={...u[i],[k]:e.target.value}; setData(d=>({...d,education:u})); }} style={{ ...inp, background:C.card, fontSize:12 }}/>
              </div>
            ))}
          </div>
        ))}
      </Card>

      {/* Live Preview */}
      <div style={{ background:"#fff", borderRadius:16, padding:28, boxShadow:"0 4px 24px #00000030", minHeight:560, fontFamily:"Georgia, serif", color:"#111" }}>
        <h1 style={{ fontSize:20, fontWeight:700, color:"#0a0a0f", marginBottom:2 }}>{data.name}</h1>
        <p style={{ fontSize:13, color:"#444", marginBottom:3 }}>{data.title}</p>
        <p style={{ fontSize:10, color:"#777", borderBottom:"2px solid #0a0a0f", paddingBottom:8, marginBottom:12 }}>
          {[data.email,data.phone,data.location,data.linkedin].filter(Boolean).join(" · ")}
        </p>
        {data.summary && (<>
          <h2 style={{ fontSize:10, fontWeight:800, color:"#0a0a0f", letterSpacing:".1em", textTransform:"uppercase", marginBottom:5 }}>Summary</h2>
          <p style={{ fontSize:11, lineHeight:1.7, color:"#333", marginBottom:12 }}>{data.summary}</p>
        </>)}
        <h2 style={{ fontSize:10, fontWeight:800, color:"#0a0a0f", letterSpacing:".1em", textTransform:"uppercase", marginBottom:8 }}>Experience</h2>
        {data.experience.map((exp,i)=>(
          <div key={i} style={{ marginBottom:10 }}>
            <div style={{ display:"flex", justifyContent:"space-between" }}><strong style={{ fontSize:12 }}>{exp.role}</strong><span style={{ fontSize:10, color:"#777" }}>{exp.period}</span></div>
            <div style={{ fontSize:11, color:"#555", marginBottom:3 }}>{exp.company}</div>
            {exp.bullets.filter(Boolean).map((b,bi)=><div key={bi} style={{ fontSize:10, color:"#444", paddingLeft:10, marginBottom:2 }}>• {b}</div>)}
          </div>
        ))}
        <h2 style={{ fontSize:10, fontWeight:800, color:"#0a0a0f", letterSpacing:".1em", textTransform:"uppercase", margin:"12px 0 5px" }}>Skills</h2>
        <p style={{ fontSize:10, color:"#444", lineHeight:1.7 }}>{data.skills.join(" · ")}</p>
        <h2 style={{ fontSize:10, fontWeight:800, color:"#0a0a0f", letterSpacing:".1em", textTransform:"uppercase", margin:"12px 0 5px" }}>Education</h2>
        {data.education.map((e,i)=><div key={i} style={{ fontSize:11, color:"#333" }}><strong>{e.degree}</strong> · {e.school} · {e.year}</div>)}
      </div>
    </div>
  );
}
