"use client";
import { useEffect, useState } from "react";
import { Card, Btn, Tag, Spinner, EmptyState } from "@/components/ui";
import { genCoverLetter } from "@/lib/ai";
import { C, TONES } from "@/utils/constants";
import type { CoverLetter } from "@/types";

const FALLBACK_LETTER = { subject:"Application for the Role", letter:"Dear Hiring Manager,\n\nI am excited to apply for this position and believe my experience makes me a strong candidate.\n\nI look forward to discussing how I can contribute to your team.\n\nSincerely,\nYour Name", tips:["Research the company's recent news","Customize each letter for the specific role","Quantify your achievements with numbers"] };

export function CoverLetterView() {
  const [letters, setLetters] = useState<CoverLetter[]>([]);
  const [form, setForm] = useState({ name:"", role:"", company:"", tone:"Professional", highlights:"", jd:"" });
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [active, setActive] = useState<CoverLetter|null>(null);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState<string|null>(null);

  const fetchLetters = () => {
    setLoadingHistory(true);
    fetch("/api/cover-letters").then(r=>r.json()).then(d=>{ setLetters(d.data||[]); setLoadingHistory(false); }).catch(()=>setLoadingHistory(false));
  };
  useEffect(fetchLetters, []);

  const generate = async () => {
    if (!form.role||!form.company) return;
    setLoading(true); setActive(null);
    let result = FALLBACK_LETTER;
    try {
      const raw = await genCoverLetter(form);
      if (raw) result = JSON.parse(raw);
    } catch {}

    const payload = { role:form.role, company:form.company, tone:form.tone, subject:result.subject, letter:result.letter, tips:result.tips };
    try {
      const res = await fetch("/api/cover-letters",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
      const saved = await res.json();
      if (saved.data) { setLetters(prev=>[saved.data,...prev]); setActive(saved.data); }
      else setActive({ ...payload, id:"tmp", user_id:"", created_at:new Date().toISOString() });
    } catch {
      setActive({ ...payload, id:"tmp", user_id:"", created_at:new Date().toISOString() });
    }
    setLoading(false);
  };

  const deleteLetter = async (id: string) => {
    setDeleting(id);
    await fetch(`/api/cover-letters?id=${id}`,{ method:"DELETE" });
    setLetters(prev=>prev.filter(l=>l.id!==id));
    if (active?.id===id) setActive(null);
    setDeleting(null);
  };

  const copy = () => { navigator.clipboard.writeText(active?.letter||""); setCopied(true); setTimeout(()=>setCopied(false),2000); };

  return (
    <div className="fade-up" style={{ display:"grid", gridTemplateColumns:"340px 1fr", gap:20, alignItems:"start" }}>
      {/* Left: form + history */}
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        <Card>
          <h3 style={{ fontWeight:800, fontSize:15, marginBottom:16 }}>Generate Cover Letter</h3>
          {[{k:"name",l:"Your Name",p:"Jane Smith"},{k:"role",l:"Role *",p:"Senior Engineer"},{k:"company",l:"Company *",p:"Stripe"}].map((f:any)=>(
            <div key={f.k} style={{ marginBottom:12 }}>
              <label style={{ display:"block", fontSize:11, color:C.muted, fontWeight:600, marginBottom:5 }}>{f.l}</label>
              <input value={form[f.k as keyof typeof form]} onChange={e=>setForm(p=>({...p,[f.k]:e.target.value}))} placeholder={f.p}
                style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"9px 12px", color:C.text, fontSize:13, boxSizing:"border-box" }}/>
            </div>
          ))}
          <div style={{ marginBottom:12 }}>
            <label style={{ display:"block", fontSize:11, color:C.muted, fontWeight:600, marginBottom:5 }}>TONE</label>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {TONES.map(t=>(
                <button key={t} onClick={()=>setForm(p=>({...p,tone:t}))} style={{ padding:"5px 12px", borderRadius:99, border:`1px solid ${form.tone===t?C.accent:C.border}`, background:form.tone===t?C.accentLo:"transparent", color:form.tone===t?C.accent:C.muted, fontSize:11, fontWeight:600, cursor:"pointer" }}>{t}</button>
              ))}
            </div>
          </div>
          {[{k:"highlights",l:"Key Highlights",p:"Led team of 8, shipped payments…",h:68},{k:"jd",l:"JD Snippet",p:"Paste requirements…",h:68}].map((f:any)=>(
            <div key={f.k} style={{ marginBottom:12 }}>
              <label style={{ display:"block", fontSize:11, color:C.muted, fontWeight:600, marginBottom:5 }}>{f.l}</label>
              <textarea value={form[f.k as keyof typeof form]} onChange={e=>setForm(p=>({...p,[f.k]:e.target.value}))} placeholder={f.p}
                style={{ width:"100%", height:f.h, background:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"9px 12px", color:C.text, fontSize:13, resize:"none", fontFamily:"inherit", boxSizing:"border-box" }}/>
            </div>
          ))}
          <Btn full onClick={generate} disabled={loading||!form.role||!form.company}>{loading?<><Spinner size={14} color="#fff"/> Generating…</>:"✉️ Generate"}</Btn>
        </Card>

        {/* History */}
        <Card style={{ padding:16 }}>
          <h3 style={{ fontWeight:700, fontSize:13, marginBottom:10, color:C.muted }}>SAVED LETTERS ({letters.length})</h3>
          {loadingHistory ? <div style={{ display:"flex", justifyContent:"center", padding:20 }}><Spinner size={24}/></div>
          : letters.length===0 ? <p style={{ color:C.muted, fontSize:13, textAlign:"center", padding:"12px 0" }}>No letters yet</p>
          : letters.map(l=>(
            <div key={l.id} className="card-hover" style={{ display:"flex", alignItems:"center", gap:8, padding:"9px 10px", borderRadius:8, border:`1px solid ${active?.id===l.id?C.accent:C.border}`, background:active?.id===l.id?C.accentLo:C.surface, marginBottom:6, cursor:"pointer" }} onClick={()=>setActive(l)}>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:600, fontSize:12, color:C.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{l.role} @ {l.company}</div>
                <div style={{ color:C.muted, fontSize:11, marginTop:2 }}>{l.tone} · {new Date(l.created_at).toLocaleDateString()}</div>
              </div>
              <button onClick={e=>{e.stopPropagation();deleteLetter(l.id);}} style={{ background:"none", border:"none", color:deleting===l.id?C.muted:C.rose, fontSize:14, cursor:"pointer", flexShrink:0 }}>{deleting===l.id?"…":"✕"}</button>
            </div>
          ))}
        </Card>
      </div>

      {/* Right: preview */}
      {loading ? (
        <Card style={{ minHeight:500, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:16 }}>
          <Spinner size={40}/><p style={{ color:C.muted, fontSize:14 }}>Crafting your letter…</p>
        </Card>
      ) : active ? (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Card>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
              <div>
                <h3 style={{ fontWeight:700, fontSize:15 }}>{active.role} @ {active.company}</h3>
                <p style={{ color:C.muted, fontSize:12, marginTop:3 }}>Subject: {active.subject}</p>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <Btn variant="outline" color={copied?C.teal:C.muted} onClick={copy} small>{copied?"✓ Copied":"Copy"}</Btn>
              </div>
            </div>
            <div style={{ background:C.surface, borderRadius:12, padding:20, border:`1px solid ${C.border}`, fontSize:14, lineHeight:1.8, color:C.text, whiteSpace:"pre-line", maxHeight:420, overflowY:"auto" }}>
              {active.letter}
            </div>
          </Card>
          {(active.tips?.length > 0) && (
            <Card style={{ padding:18 }}>
              <h3 style={{ fontWeight:700, fontSize:13, marginBottom:10, color:C.amber }}>💡 TIPS</h3>
              {active.tips.map((t,i)=>(
                <div key={i} style={{ display:"flex", gap:8, padding:"7px 0", borderBottom:i<active.tips.length-1?`1px solid ${C.border}`:"none" }}>
                  <span style={{ color:C.amber, fontSize:12 }}>→</span>
                  <span style={{ fontSize:13, color:C.muted, lineHeight:1.6 }}>{t}</span>
                </div>
              ))}
            </Card>
          )}
        </div>
      ) : (
        <Card style={{ minHeight:400, display:"flex", alignItems:"center", justifyContent:"center", border:`2px dashed ${C.border}` }}>
          <EmptyState icon="✉️" title="No letter selected" sub='Fill in the form and click "Generate" to create an AI cover letter saved to your account.'/>
        </Card>
      )}
    </div>
  );
}
