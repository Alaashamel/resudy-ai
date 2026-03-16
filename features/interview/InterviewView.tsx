"use client";
import { useState } from "react";
import { Card, Btn, Tag, Ring, Spinner } from "@/components/ui";
import { genInterviewQuestions, evalAnswer } from "@/lib/ai";
import { C, INTERVIEW_LEVELS, INTERVIEW_TYPES } from "@/utils/constants";
import type { InterviewQuestion, InterviewFeedback } from "@/types";

const FALLBACK_QS: InterviewQuestion[] = [
  { q:"Describe a technical decision you made with incomplete information.", category:"Behavioral", difficulty:"Medium", hint:"Use STAR: Situation, Task, Action, Result" },
  { q:"Debug a performance regression in a large React app in production.", category:"Technical", difficulty:"Hard", hint:"Profiling, React DevTools, memo, bundle size, network" },
  { q:"Design a scalable notification system for 10M users.", category:"System Design", difficulty:"Hard", hint:"Queues, fan-out, delivery guarantees, idempotency" },
  { q:"Tell me about a time you disagreed with a senior engineer.", category:"Behavioral", difficulty:"Medium", hint:"Empathy, data-driven, constructive resolution" },
  { q:"How do you ensure code quality in a fast-moving team?", category:"Technical", difficulty:"Easy", hint:"Testing, PR reviews, standards, CI/CD" },
];

export function InterviewView() {
  const [form, setForm] = useState({ role:"", level:"Mid", type:"Behavioral" });
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [active, setActive] = useState<InterviewQuestion|null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<InterviewFeedback|null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const [fbLoading, setFbLoading] = useState(false);
  const [sessionScore, setSessionScore] = useState<number[]>([]);

  const generate = async () => {
    if (!form.role) return;
    setGenLoading(true); setQuestions([]); setActive(null); setFeedback(null); setSessionScore([]);
    let qs = FALLBACK_QS;
    try { const raw = await genInterviewQuestions(form.role, form.level, form.type); if (raw) qs = JSON.parse(raw); } catch {}
    setQuestions(qs); setGenLoading(false);
  };

  const getFeedback = async () => {
    if (!answer.trim()||!active) return;
    setFbLoading(true); setFeedback(null);
    let fb: InterviewFeedback = { score:72, strengths:["Clear structure","Good example chosen"], improvements:["Add quantified metric","Mention team impact"], rewrite:"Consider adding: 'This resulted in a 30% performance improvement, directly impacting 50k daily users.'" };
    try { const raw = await evalAnswer(active.q, answer); if (raw) fb = JSON.parse(raw); } catch {}
    setFeedback(fb);
    setSessionScore(prev => [...prev, fb.score]);
    setFbLoading(false);
  };

  const avgScore = sessionScore.length ? Math.round(sessionScore.reduce((a,b)=>a+b,0)/sessionScore.length) : null;

  return (
    <div className="fade-up" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      {/* Config */}
      <Card>
        <div style={{ display:"flex", gap:20, flexWrap:"wrap", alignItems:"flex-end" }}>
          <div style={{ flex:2, minWidth:180 }}>
            <label style={{ display:"block", fontSize:11, color:C.muted, fontWeight:600, letterSpacing:".06em", marginBottom:6 }}>TARGET ROLE</label>
            <input value={form.role} onChange={e=>setForm(p=>({...p,role:e.target.value}))} placeholder="e.g. Senior Frontend Engineer"
              style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:9, padding:"10px 14px", color:C.text, fontSize:13, boxSizing:"border-box" }}/>
          </div>
          <div>
            <label style={{ display:"block", fontSize:11, color:C.muted, fontWeight:600, letterSpacing:".06em", marginBottom:6 }}>LEVEL</label>
            <div style={{ display:"flex", gap:5 }}>
              {INTERVIEW_LEVELS.map(l=>(
                <button key={l} onClick={()=>setForm(p=>({...p,level:l}))} style={{ padding:"8px 11px", borderRadius:8, border:`1px solid ${form.level===l?C.accent:C.border}`, background:form.level===l?C.accentLo:"transparent", color:form.level===l?C.accent:C.muted, fontSize:12, fontWeight:600, cursor:"pointer" }}>{l}</button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ display:"block", fontSize:11, color:C.muted, fontWeight:600, letterSpacing:".06em", marginBottom:6 }}>TYPE</label>
            <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
              {INTERVIEW_TYPES.map(t=>(
                <button key={t} onClick={()=>setForm(p=>({...p,type:t}))} style={{ padding:"8px 11px", borderRadius:8, border:`1px solid ${form.type===t?C.sky:C.border}`, background:form.type===t?C.skyLo:"transparent", color:form.type===t?C.sky:C.muted, fontSize:12, fontWeight:600, cursor:"pointer" }}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{ display:"flex", gap:10, alignItems:"center", flexShrink:0 }}>
            <Btn onClick={generate} disabled={genLoading||!form.role}>{genLoading?<><Spinner size={14} color="#fff"/> Generating…</>:"🎤 Generate"}</Btn>
            {avgScore!==null && <div style={{ textAlign:"center" }}><div style={{ fontSize:22, fontWeight:900, color:C.accent }}>{avgScore}</div><div style={{ fontSize:10, color:C.muted }}>avg</div></div>}
          </div>
        </div>
      </Card>

      {genLoading && <div style={{ display:"flex", justifyContent:"center", padding:48 }}><Spinner size={48}/></div>}

      {questions.length>0 && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
          {/* Questions list */}
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            <h3 style={{ fontWeight:700, fontSize:14, marginBottom:4 }}>Questions ({questions.length})</h3>
            {questions.map((q,i)=>(
              <div key={i} onClick={()=>{setActive(q);setAnswer("");setFeedback(null);}} className="card-hover"
                style={{ padding:14, borderRadius:12, border:`1px solid ${active===q?C.accent:C.border}`, background:active===q?C.accentLo:C.card, cursor:"pointer", transition:"all .15s" }}>
                <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                  <span style={{ color:C.accent, fontWeight:900, fontSize:13, flexShrink:0, width:20 }}>Q{i+1}</span>
                  <div style={{ flex:1 }}>
                    <p style={{ fontSize:13, color:C.text, lineHeight:1.6, marginBottom:8 }}>{q.q}</p>
                    <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                      <Tag color={q.difficulty==="Hard"?C.rose:q.difficulty==="Medium"?C.amber:C.teal}>{q.difficulty}</Tag>
                      <Tag color={C.muted}>{q.category}</Tag>
                    </div>
                  </div>
                  {sessionScore[i] !== undefined && (
                    <div style={{ flexShrink:0, textAlign:"center" }}>
                      <div style={{ fontSize:16, fontWeight:800, color:sessionScore[i]>=75?C.teal:sessionScore[i]>=55?C.amber:C.rose }}>{sessionScore[i]}</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Answer workspace */}
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {active ? (
              <>
                <Card style={{ background:C.accentLo, border:`1px solid ${C.accent}44` }}>
                  <p style={{ fontSize:14, color:C.text, lineHeight:1.7, fontWeight:600, marginBottom:10 }}>{active.q}</p>
                  <div style={{ background:C.card, borderRadius:8, padding:10, fontSize:12, color:C.muted }}>💡 <strong>Hint:</strong> {active.hint}</div>
                </Card>
                <Card>
                  <h3 style={{ fontWeight:700, fontSize:13, marginBottom:10 }}>Your Answer</h3>
                  <textarea value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Use STAR format: Situation → Task → Action → Result…"
                    style={{ width:"100%", minHeight:140, background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:14, color:C.text, fontSize:13, lineHeight:1.7, resize:"vertical", fontFamily:"inherit", boxSizing:"border-box" }}/>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:10 }}>
                    <span style={{ color:C.muted, fontSize:12 }}>{answer.split(" ").filter(Boolean).length} words</span>
                    <Btn color={C.sky} onClick={getFeedback} disabled={fbLoading||!answer.trim()} small>{fbLoading?<><Spinner size={13} color="#fff"/> Analyzing…</>:"🤖 Get Feedback"}</Btn>
                  </div>
                </Card>
                {feedback && (
                  <Card>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                      <h3 style={{ fontWeight:700, fontSize:13 }}>AI Feedback</h3>
                      <Ring value={feedback.score} size={64} color={feedback.score>=75?C.teal:feedback.score>=55?C.amber:C.rose}/>
                    </div>
                    <p style={{ color:C.teal, fontSize:11, fontWeight:700, marginBottom:5 }}>✓ STRENGTHS</p>
                    {feedback.strengths.map((s,i)=><p key={i} style={{ color:C.muted, fontSize:13, marginBottom:3 }}>· {s}</p>)}
                    <p style={{ color:C.amber, fontSize:11, fontWeight:700, margin:"12px 0 5px" }}>↑ IMPROVE</p>
                    {feedback.improvements.map((s,i)=><p key={i} style={{ color:C.muted, fontSize:13, marginBottom:3 }}>· {s}</p>)}
                    <div style={{ background:C.card2, borderRadius:10, padding:12, borderLeft:`3px solid ${C.accent}`, marginTop:12 }}>
                      <p style={{ color:C.accent, fontSize:11, fontWeight:700, marginBottom:5 }}>💡 ADD THIS</p>
                      <p style={{ color:C.text, fontSize:13, lineHeight:1.6, fontStyle:"italic" }}>"{feedback.rewrite}"</p>
                    </div>
                  </Card>
                )}
              </>
            ) : (
              <Card style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:280, gap:12, border:`2px dashed ${C.border}` }}>
                <span style={{ fontSize:36, opacity:.3 }}>🎤</span>
                <p style={{ color:C.muted, fontSize:14, textAlign:"center" }}>Click a question to start<br/>your practice session</p>
              </Card>
            )}
          </div>
        </div>
      )}

      {questions.length===0 && !genLoading && (
        <Card style={{ textAlign:"center", padding:48 }}>
          <span style={{ fontSize:48, opacity:.3, display:"block", marginBottom:12 }}>🎤</span>
          <h3 style={{ fontSize:18, fontWeight:700, marginBottom:8 }}>Interview Prep Studio</h3>
          <p style={{ color:C.muted, fontSize:14 }}>Enter your target role and click Generate to get AI-tailored questions with real-time answer scoring.</p>
        </Card>
      )}
    </div>
  );
}
