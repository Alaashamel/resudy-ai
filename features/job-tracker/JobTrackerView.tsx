"use client";
import { useEffect, useState } from "react";
import { Card, Btn, Tag, Spinner, EmptyState } from "@/components/ui";
import { getJobNextStep } from "@/lib/ai";
import { C, STAGES, STAGE_COLORS } from "@/utils/constants";
import type { Job, JobStage, Priority } from "@/types";

const STAGE_ICONS: Record<string,string> = { Offer:"🎉", Rejected:"😔", Interview:"🎤", "Phone Screen":"📞", Applied:"📨", Saved:"🔖" };
const PRIORITY_COLORS: Record<string,string> = { High:C.rose, Medium:C.amber, Low:C.muted };

export function JobTrackerView() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [aiLoading, setAiLoading] = useState<string|null>(null);
  const [form, setForm] = useState({ company:"", role:"", stage:"Saved" as JobStage, salary:"", notes:"", priority:"Medium" as Priority });
  const [saving, setSaving] = useState(false);

  const fetchJobs = () => {
    setLoading(true);
    fetch("/api/jobs").then(r=>r.json()).then(d=>{ setJobs(d.data||[]); setLoading(false); }).catch(()=>setLoading(false));
  };
  useEffect(fetchJobs, []);

  const addJob = async () => {
    if (!form.company||!form.role) return;
    setSaving(true);
    const res = await fetch("/api/jobs",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(form) });
    const { data } = await res.json();
    if (data) setJobs(prev=>[data,...prev]);
    setForm({ company:"", role:"", stage:"Saved", salary:"", notes:"", priority:"Medium" });
    setShowAdd(false); setSaving(false);
  };

  const moveStage = async (id: string, dir: 1|-1) => {
    const job = jobs.find(j=>j.id===id); if (!job) return;
    const idx = STAGES.indexOf(job.stage as any);
    const newStage = STAGES[Math.max(0, Math.min(STAGES.length-1, idx+dir))];
    setJobs(prev=>prev.map(j=>j.id===id?{...j,stage:newStage}:j));
    await fetch("/api/jobs",{ method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify({id, stage:newStage}) });
  };

  const deleteJob = async (id: string) => {
    setJobs(prev=>prev.filter(j=>j.id!==id));
    await fetch(`/api/jobs?id=${id}`,{ method:"DELETE" });
  };

  const getAiSuggestion = async (job: Job) => {
    setAiLoading(job.id);
    let suggestion = "Send a follow-up email referencing the company's recent product announcement.";
    try { const raw = await getJobNextStep(job.role, job.company, job.stage); if (raw) suggestion = JSON.parse(raw).suggestion; } catch {}
    setJobs(prev=>prev.map(j=>j.id===job.id?{...j,ai_suggestion:suggestion}:j));
    await fetch("/api/jobs",{ method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify({id:job.id, ai_suggestion:suggestion}) });
    setAiLoading(null);
  };

  const filtered = filter==="All" ? jobs : jobs.filter(j=>j.stage===filter);
  const counts: Record<string,number> = { All:jobs.length };
  STAGES.forEach(s=>{ counts[s]=jobs.filter(j=>j.stage===s).length; });

  return (
    <div className="fade-up" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
        <div>
          <h2 style={{ fontSize:20, fontWeight:900 }}>Job Tracker</h2>
          <p style={{ color:C.muted, fontSize:13, marginTop:2 }}>{jobs.length} applications · {jobs.filter(j=>j.stage==="Interview").length} interviews · {jobs.filter(j=>j.stage==="Offer").length} offers</p>
        </div>
        <Btn onClick={()=>setShowAdd(!showAdd)} variant={showAdd?"outline":"primary"} color={showAdd?C.muted:C.accent}>
          {showAdd?"✕ Cancel":"+ Add Application"}
        </Btn>
      </div>

      {/* Add form */}
      {showAdd && (
        <Card style={{ border:`1px solid ${C.accent}44`, background:`${C.accentLo}` }}>
          <h3 style={{ fontWeight:700, fontSize:14, marginBottom:14, color:C.accent }}>New Application</h3>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:10, marginBottom:10 }}>
            {[{k:"company",l:"Company *",p:"Stripe"},{k:"role",l:"Role *",p:"Frontend Engineer"},{k:"salary",l:"Salary",p:"$150-180k"}].map((f:any)=>(
              <div key={f.k}>
                <label style={{ display:"block", fontSize:11, color:C.muted, fontWeight:600, marginBottom:4 }}>{f.l}</label>
                <input value={form[f.k as keyof typeof form]} onChange={e=>setForm(p=>({...p,[f.k]:e.target.value}))} placeholder={f.p}
                  style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 11px", color:C.text, fontSize:13, boxSizing:"border-box" }}/>
              </div>
            ))}
            <div>
              <label style={{ display:"block", fontSize:11, color:C.muted, fontWeight:600, marginBottom:4 }}>STAGE</label>
              <select value={form.stage} onChange={e=>setForm(p=>({...p,stage:e.target.value as JobStage}))} style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 11px", color:C.text, fontSize:13 }}>
                {STAGES.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display:"block", fontSize:11, color:C.muted, fontWeight:600, marginBottom:4 }}>PRIORITY</label>
              <select value={form.priority} onChange={e=>setForm(p=>({...p,priority:e.target.value as Priority}))} style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 11px", color:C.text, fontSize:13 }}>
                {["High","Medium","Low"].map(p=><option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <textarea value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} placeholder="Notes…"
            style={{ width:"100%", height:56, background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 11px", color:C.text, fontSize:13, resize:"none", fontFamily:"inherit", boxSizing:"border-box", marginBottom:12 }}/>
          <div style={{ display:"flex", gap:10 }}>
            <Btn onClick={addJob} disabled={saving||!form.company||!form.role} small>{saving?"Saving…":"Add Application"}</Btn>
            <Btn variant="ghost" color={C.muted} onClick={()=>setShowAdd(false)} small>Cancel</Btn>
          </div>
        </Card>
      )}

      {/* Stage filter pills */}
      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
        {["All",...STAGES].map(s=>(
          <button key={s} onClick={()=>setFilter(s)} style={{ padding:"7px 14px", borderRadius:99, border:`1px solid ${filter===s?(STAGE_COLORS[s]||C.accent):C.border}`, background:filter===s?`${STAGE_COLORS[s]||C.accent}18`:"transparent", color:filter===s?(STAGE_COLORS[s]||C.accent):C.muted, fontSize:12, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:7, transition:"all .15s" }}>
            {s}
            <span style={{ background:filter===s?(STAGE_COLORS[s]||C.accent):C.dim, color:"#fff", padding:"0 6px", borderRadius:99, fontSize:10, fontWeight:900 }}>{counts[s]||0}</span>
          </button>
        ))}
      </div>

      {/* Jobs list */}
      {loading ? <div style={{ display:"flex", justifyContent:"center", padding:60 }}><Spinner size={44}/></div>
      : filtered.length===0 ? (
        <Card><EmptyState icon="📋" title="No applications" sub={filter==="All"?'Click "+ Add Application" to track your first job.':`No applications in "${filter}" stage.`}/></Card>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {filtered.map(job=>(
            <Card key={job.id} className="card-hover" style={{ padding:18 }}>
              <div style={{ display:"flex", gap:14, alignItems:"flex-start", flexWrap:"wrap" }}>
                <div style={{ width:42, height:42, borderRadius:11, background:`${STAGE_COLORS[job.stage]||C.accent}22`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>
                  {STAGE_ICONS[job.stage]||"📋"}
                </div>
                <div style={{ flex:1, minWidth:180 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:4 }}>
                    <span style={{ fontWeight:800, fontSize:15 }}>{job.company}</span>
                    <span style={{ color:C.muted }}>·</span>
                    <span style={{ color:C.muted, fontSize:13 }}>{job.role}</span>
                    <Tag color={STAGE_COLORS[job.stage]||C.muted}>{job.stage}</Tag>
                    <Tag color={PRIORITY_COLORS[job.priority]}>{job.priority}</Tag>
                  </div>
                  <div style={{ display:"flex", gap:14, marginBottom:job.notes||job.ai_suggestion?6:0 }}>
                    <span style={{ color:C.muted, fontSize:12 }}>📅 {new Date(job.created_at).toLocaleDateString()}</span>
                    {job.salary && <span style={{ color:C.teal, fontSize:12, fontWeight:600 }}>💰 {job.salary}</span>}
                  </div>
                  {job.notes && <p style={{ color:C.muted, fontSize:12, lineHeight:1.5, marginBottom:4 }}>{job.notes}</p>}
                  {job.ai_suggestion && (
                    <div style={{ background:C.accentLo, borderRadius:8, padding:"7px 11px", fontSize:12, color:C.accent, marginTop:4 }}>🤖 {job.ai_suggestion}</div>
                  )}
                </div>
                <div style={{ display:"flex", gap:6, alignItems:"center", flexShrink:0, flexWrap:"wrap" }}>
                  <Btn variant="ghost" color={C.muted} small onClick={()=>moveStage(job.id,-1)}>←</Btn>
                  <Btn variant="ghost" color={C.muted} small onClick={()=>moveStage(job.id,1)}>→</Btn>
                  <Btn variant="outline" color={C.accent} small onClick={()=>getAiSuggestion(job)} disabled={aiLoading===job.id}>{aiLoading===job.id?<Spinner size={12}/>:"🤖 Next Step"}</Btn>
                  <Btn variant="ghost" color={C.rose} small onClick={()=>deleteJob(job.id)}>✕</Btn>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
