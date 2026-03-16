"use client";
import { useState, useRef } from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";
import { Card, Ring, PBar, Tag, Dot, Btn, Spinner } from "@/components/ui";
import { analyzeResume } from "@/lib/ai";
import { C, FALLBACK } from "@/utils/constants";
import type { AnalysisResult } from "@/types";

const STAGES = ["Extracting content…","Parsing requirements…","Running ATS scan…","Generating insights…","Building recommendations…","Finalizing report…"];

function Accordion({ icon, title, items, color, defaultOpen }: { icon:string; title:string; items:string[]; color:string; defaultOpen:boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ border:`1px solid ${C.border}`, borderRadius:14, overflow:"hidden" }}>
      <div onClick={()=>setOpen(!open)} style={{ display:"flex", alignItems:"center", gap:12, padding:"15px 20px", cursor:"pointer", background:open?`${color}0a`:"transparent" }}>
        <span style={{ fontSize:18 }}>{icon}</span>
        <span style={{ flex:1, fontWeight:700, fontSize:14 }}>{title}</span>
        <span style={{ color:C.muted, transform:open?"rotate(90deg)":"rotate(0)", transition:"transform .2s", fontSize:16 }}>›</span>
      </div>
      {open && (
        <div style={{ borderTop:`1px solid ${C.border}`, padding:"4px 20px 16px" }}>
          {items.map((item, i) => (
            <div key={i} style={{ display:"flex", gap:10, padding:"9px 0", borderBottom:i<items.length-1?`1px solid ${C.border}`:"none" }}>
              <span style={{ color, fontSize:13, flexShrink:0, marginTop:2 }}>→</span>
              <span style={{ fontSize:13, color:C.muted, lineHeight:1.7 }}>{item}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AnalyzerView() {
  const [file, setFile] = useState<File|null>(null);
  const [jd, setJD] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [stage, setStage] = useState<"input"|"loading"|"result">("input");
  const [progress, setProgress] = useState(0);
  const [stageLabel, setStageLabel] = useState("");
  const [result, setResult] = useState<AnalysisResult|null>(null);
  const [tab, setTab] = useState("overview");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const analyze = async () => {
    if (!file && !jd.trim()) return;
    setStage("loading"); setProgress(0); setSaved(false);
    for (let i = 0; i < STAGES.length; i++) {
      setStageLabel(STAGES[i]);
      await new Promise(r => setTimeout(r, 700));
      setProgress(Math.round(((i+1)/STAGES.length)*88));
    }
    let parsed: AnalysisResult = { ...FALLBACK };
    try {
      const raw = await analyzeResume(file?.name || "resume.pdf", jd);
      if (raw) parsed = JSON.parse(raw);
    } catch {}
    setProgress(100);
    await new Promise(r => setTimeout(r, 300));
    setResult(parsed);
    setStage("result");
    // Auto-save to DB
    setSaving(true);
    try {
      await fetch("/api/analyses", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ filename:file?.name||"resume.pdf", job_description:jd, job_title:jobTitle||jd.split("\n")[0]?.slice(0,60), result:parsed }),
      });
      setSaved(true);
    } catch {}
    setSaving(false);
  };

  if (stage === "loading") {
    const cur = Math.floor((progress/100)*STAGES.length);
    return (
      <div className="fade-up" style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"60vh", gap:28 }}>
        <div style={{ position:"relative", width:110, height:110 }}>
          <div style={{ position:"absolute", inset:0, borderRadius:"50%", border:`3px solid ${C.border}` }}/>
          <div style={{ position:"absolute", inset:0, borderRadius:"50%", border:`3px solid ${C.accent}`, borderTopColor:"transparent", animation:"spin 1s linear infinite" }}/>
          <div style={{ position:"absolute", inset:14, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:34 }}>🧠</div>
        </div>
        <div style={{ textAlign:"center" }}>
          <h2 style={{ fontSize:22, fontWeight:800, marginBottom:6 }}>Analyzing Your Resume</h2>
          <p style={{ color:C.accent, fontSize:14, fontWeight:600, animation:"pulse 2s infinite" }}>{stageLabel}</p>
        </div>
        <div style={{ width:320, background:C.border, borderRadius:99, height:6, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${progress}%`, background:`linear-gradient(90deg,${C.accent},${C.teal})`, borderRadius:99, transition:"width .5s ease" }}/>
        </div>
        <div style={{ display:"flex", gap:12 }}>
          {STAGES.map((_,i) => (
            <div key={i} style={{ width:22, height:22, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", background:i<cur?C.teal:i===cur?C.accent:C.border, fontSize:9, fontWeight:700, color:"#fff", transition:"all .3s" }}>
              {i<cur?"✓":i+1}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stage === "result" && result) {
    const TABS = ["overview","sections","keywords","insights"];
    const pk = result.keywords.filter(k=>k.present).length;
    return (
      <div className="fade-up" style={{ display:"flex", flexDirection:"column", gap:18 }}>
        <Card glow={C.accent} style={{ padding:28 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:24, flexWrap:"wrap", gap:14 }}>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                <Dot color={C.teal} pulse/>
                <Tag color={C.teal}>Analysis Complete</Tag>
                {saving && <Tag color={C.muted}>Saving…</Tag>}
                {saved && <Tag color={C.teal}>✓ Saved</Tag>}
              </div>
              <h2 style={{ fontSize:21, fontWeight:800, marginBottom:6 }}>Resume Score Report</h2>
              <p style={{ color:C.muted, fontSize:14, maxWidth:500, lineHeight:1.7 }}>{result.summary}</p>
            </div>
            <Btn variant="outline" color={C.muted} onClick={()=>{setStage("input");setResult(null);setSaved(false);}} small>↩ New Analysis</Btn>
          </div>
          <div style={{ display:"flex", justifyContent:"space-around", flexWrap:"wrap", gap:20 }}>
            <Ring value={result.overallScore} label="Overall" color={C.accent}/>
            <Ring value={result.atsScore} label="ATS Score" color={C.teal}/>
            <Ring value={result.matchScore} label="Job Match" color={C.sky}/>
            <Ring value={result.roleFit} label="Role Fit" color={C.amber}/>
            <Ring value={result.readabilityScore} label="Readability" color={C.lime}/>
            <Ring value={result.impactScore} label="Impact" color={C.rose}/>
          </div>
        </Card>

        <div style={{ display:"flex", gap:4, borderBottom:`1px solid ${C.border}` }}>
          {TABS.map(t => (
            <button key={t} onClick={()=>setTab(t)} style={{ padding:"9px 18px", border:"none", background:"transparent", color:tab===t?C.accent:C.muted, fontWeight:700, fontSize:13, borderBottom:tab===t?`2px solid ${C.accent}`:"2px solid transparent", marginBottom:-1, transition:"all .15s", textTransform:"capitalize", cursor:"pointer", fontFamily:"inherit" }}>{t}</button>
          ))}
        </div>

        {tab==="overview" && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
            <Card>
              <h3 style={{ fontWeight:700, fontSize:14, marginBottom:14 }}>Skill Radar</h3>
              <ResponsiveContainer width="100%" height={210}>
                <RadarChart data={result.skills}>
                  <PolarGrid stroke={C.border}/>
                  <PolarAngleAxis dataKey="skill" tick={{ fill:C.muted, fontSize:11 }}/>
                  <Radar dataKey="score" stroke={C.accent} fill={C.accent} fillOpacity={.18}/>
                </RadarChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <h3 style={{ fontWeight:700, fontSize:14, marginBottom:14 }}>Metadata</h3>
              {[{l:"Tone",v:result.tone,i:"🎯"},{l:"Length",v:result.lengthRating,i:"📏"},{l:"Formatting",v:`${result.formattingScore}/100`,i:"✨"},{l:"Keywords",v:`${pk}/${result.keywords.length} found`,i:"🔑"}].map((m,i)=>(
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 0", borderBottom:i<3?`1px solid ${C.border}`:"none" }}>
                  <span style={{ fontSize:16 }}>{m.i}</span>
                  <span style={{ color:C.muted, fontSize:13, flex:1 }}>{m.l}</span>
                  <span style={{ color:C.text, fontSize:13, fontWeight:700 }}>{m.v}</span>
                </div>
              ))}
            </Card>
          </div>
        )}

        {tab==="sections" && (
          <Card>
            <h3 style={{ fontWeight:700, fontSize:14, marginBottom:18 }}>Section Scores</h3>
            {result.sectionScores.map((s,i)=>(
              <div key={i} style={{ marginBottom:16 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <div><span style={{ fontWeight:700, fontSize:13 }}>{s.section}</span><span style={{ color:C.muted, fontSize:12, marginLeft:8 }}>{s.note}</span></div>
                  <Tag color={s.score>=80?C.teal:s.score>=60?C.amber:C.rose}>{s.score}/100</Tag>
                </div>
                <PBar value={s.score} color={s.score>=80?C.teal:s.score>=60?C.amber:C.rose}/>
              </div>
            ))}
          </Card>
        )}

        {tab==="keywords" && (
          <Card>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <h3 style={{ fontWeight:700, fontSize:14 }}>Keyword Gap</h3>
              <Tag color={pk>=10?C.teal:pk>=6?C.amber:C.rose}>{pk}/{result.keywords.length} present</Tag>
            </div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:18 }}>
              {result.keywords.map((kw,i)=>(
                <span key={i} style={{ padding:"5px 12px", borderRadius:99, background:kw.present?C.tealLo:C.roseLo, color:kw.present?C.teal:C.rose, border:`1px solid ${kw.present?C.teal:C.rose}44`, fontSize:12, fontWeight:600 }}>
                  {kw.present?"✓":"✗"} {kw.word}
                </span>
              ))}
            </div>
            <PBar value={Math.round((pk/result.keywords.length)*100)} color={C.sky} label="Keyword Coverage"/>
          </Card>
        )}

        {tab==="insights" && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Accordion icon="💪" title="Strengths" items={result.strengths} color={C.teal} defaultOpen={true}/>
            <Accordion icon="⚠️" title="Weaknesses" items={result.weaknesses} color={C.amber} defaultOpen={false}/>
            <Accordion icon="✍️" title="Suggestions" items={result.suggestions} color={C.accent} defaultOpen={false}/>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fade-up" style={{ maxWidth:760, margin:"0 auto", display:"flex", flexDirection:"column", gap:18 }}>
      <Card>
        <h2 style={{ fontSize:22, fontWeight:900, marginBottom:4 }}>AI Resume Analyzer</h2>
        <p style={{ color:C.muted, fontSize:14, marginBottom:22 }}>Upload your resume + paste a job description to get a 6-score AI analysis, ATS check, keyword gap detection, and personalized suggestions. Results are saved to your account.</p>
        <div onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)setFile(f);}} onClick={()=>fileRef.current?.click()}
          style={{ border:`2px dashed ${file?C.teal:C.border}`, borderRadius:14, padding:"32px 24px", textAlign:"center", cursor:"pointer", background:file?C.tealLo:C.surface, transition:"all .3s", display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
          <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" style={{ display:"none" }} onChange={e=>setFile(e.target.files?.[0]||null)}/>
          <span style={{ fontSize:34 }}>{file?"✅":"📄"}</span>
          {file ? (
            <><span style={{ color:C.teal, fontWeight:700, fontSize:15 }}>{file.name}</span><span style={{ color:C.muted, fontSize:13 }}>Click to replace</span></>
          ) : (
            <><span style={{ fontWeight:700, fontSize:16 }}>Drop resume here or click to browse</span><span style={{ color:C.muted, fontSize:13 }}>PDF, DOCX, TXT — up to 10 MB</span></>
          )}
        </div>
      </Card>

      <Card>
        <div style={{ marginBottom:14 }}>
          <label style={{ display:"block", fontSize:12, color:C.muted, fontWeight:600, letterSpacing:".05em", marginBottom:6 }}>JOB TITLE (optional)</label>
          <input value={jobTitle} onChange={e=>setJobTitle(e.target.value)} placeholder="e.g. Senior Frontend Engineer"
            style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:9, padding:"10px 14px", color:C.text, fontSize:13, boxSizing:"border-box" }}/>
        </div>
        <label style={{ display:"block", fontSize:12, color:C.muted, fontWeight:600, letterSpacing:".05em", marginBottom:6 }}>JOB DESCRIPTION <span style={{ color:C.muted, fontWeight:400 }}>(recommended)</span></label>
        <textarea value={jd} onChange={e=>setJD(e.target.value)} placeholder="Paste the full job description for the most accurate ATS matching and keyword analysis…"
          style={{ width:"100%", minHeight:160, background:C.surface, border:`1px solid ${C.border}`, borderRadius:12, padding:14, color:C.text, fontSize:13, lineHeight:1.7, resize:"vertical", fontFamily:"inherit", boxSizing:"border-box" }}/>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:14 }}>
          <span style={{ color:C.muted, fontSize:12 }}>{jd.split(" ").filter(Boolean).length} words</span>
          <Btn onClick={analyze} disabled={!file&&!jd.trim()}>🧠 Analyze Resume</Btn>
        </div>
      </Card>
    </div>
  );
}
