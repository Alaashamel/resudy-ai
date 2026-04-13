// components/ui/index.tsx (complete version)
"use client";
import { useState, useEffect } from "react";
import { C } from "@/utils/constants";

export const Tag = ({ children, color = C.accent }: { children: React.ReactNode; color?: string }) => (
  <span style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"2px 10px", borderRadius:99, background:`${color}18`, color, fontSize:11, fontWeight:700, letterSpacing:".07em", border:`1px solid ${color}33`, whiteSpace:"nowrap" }}>{children}</span>
);

export const Dot = ({ color = C.accent, pulse = false }: { color?: string; pulse?: boolean }) => (
  <span style={{ display:"inline-block", width:7, height:7, borderRadius:"50%", background:color, boxShadow:`0 0 6px ${color}`, animation:pulse?"pulse 2s infinite":"none", flexShrink:0 }} />
);

export const Spinner = ({ size=32, color=C.accent }: { size?: number; color?: string }) => (
  <div style={{ width:size, height:size, borderRadius:"50%", border:`3px solid ${C.border}`, borderTopColor:color, animation:"spin 1s linear infinite", flexShrink:0 }} />
);

export const Card = ({ children, style: sx={}, glow, className="" }: { children: React.ReactNode; style?: React.CSSProperties; glow?: string; className?: string }) => (
  <div className={className} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:16, padding:24, boxShadow:glow?`0 0 40px ${glow}22, 0 8px 32px #00000060`:"0 4px 24px #00000050", ...sx }}>{children}</div>
);

type BtnVariant = "primary"|"outline"|"ghost"|"default";
export const Btn = ({ children, variant="primary", color, onClick, disabled, full, small, style: sx={}, type="button" }: {
  children: React.ReactNode; variant?: BtnVariant; color?: string; onClick?: () => void;
  disabled?: boolean; full?: boolean; small?: boolean; style?: React.CSSProperties; type?: "button"|"submit";
}) => {
  const base: React.CSSProperties = { display:"inline-flex", alignItems:"center", justifyContent:"center", gap:7, padding:small?"7px 16px":"11px 24px", borderRadius:10, border:"none", fontWeight:700, fontSize:small?12:14, transition:"all .2s", fontFamily:"inherit", opacity:disabled?0.5:1, cursor:disabled?"not-allowed":"pointer", width:full?"100%":"auto", ...sx };
  if (variant==="primary") return <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, background:`linear-gradient(135deg,${color||C.accent},${color?color+"bb":C.sky})`, color:"#fff", boxShadow:`0 4px 18px ${(color||C.accent)}44` }}>{children}</button>;
  if (variant==="outline") return <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, background:"transparent", border:`1px solid ${color||C.border}`, color:color||C.muted }}>{children}</button>;
  if (variant==="ghost") return <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, background:"transparent", color:color||C.muted, padding:small?"4px 10px":"8px 14px" }}>{children}</button>;
  return <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, background:C.card2, color:C.text, border:`1px solid ${C.border}` }}>{children}</button>;
};

export const Ring = ({ value, size=110, color=C.accent, label }: { value:number; size?:number; color?:string; label?:string }) => {
  const [v, setV] = useState(0);
  const r = size/2 - 9; const circ = 2*Math.PI*r;
  useEffect(() => { const t = setTimeout(() => { let n=0; const s=()=>{ n+=2; if(n<=value){setV(n);requestAnimationFrame(s);}else setV(value);}; requestAnimationFrame(s);},200); return()=>clearTimeout(t); }, [value]);
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
      <div style={{ position:"relative", width:size, height:size }}>
        <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.border} strokeWidth={7}/>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={7} strokeDasharray={circ} strokeDashoffset={circ-(v/100)*circ} strokeLinecap="round" style={{ transition:"stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)", filter:`drop-shadow(0 0 5px ${color})` }}/>
        </svg>
        <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
          <span style={{ fontSize:size*.22, fontWeight:800, color:C.text }}>{v}</span>
          <span style={{ fontSize:size*.09, color:C.muted }}>/100</span>
        </div>
      </div>
      {label && <span style={{ fontSize:11, color:C.muted, fontWeight:600, letterSpacing:".06em", textTransform:"uppercase" }}>{label}</span>}
    </div>
  );
};

export const PBar = ({ value, color=C.accent, label, note }: { value:number; color?:string; label?:string; note?:string }) => {
  const [w, setW] = useState(0);
  useEffect(()=>{ const t=setTimeout(()=>setW(value),150); return()=>clearTimeout(t); },[value]);
  return (
    <div style={{ marginBottom:10 }}>
      {label && <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}><span style={{ fontSize:13, color:C.text, fontWeight:500 }}>{label}</span><span style={{ fontSize:13, color, fontWeight:700 }}>{note||`${value}%`}</span></div>}
      <div style={{ height:5, background:C.border, borderRadius:99, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${w}%`, background:`linear-gradient(90deg,${color}88,${color})`, borderRadius:99, transition:"width 1s cubic-bezier(.4,0,.2,1)", boxShadow:`0 0 8px ${color}66` }}/>
      </div>
    </div>
  );
};

export const Modal = ({ open, onClose, title, children }: { open:boolean; onClose:()=>void; title:string; children:React.ReactNode }) => {
  if (!open) return null;
  return (
    <div style={{ position:"fixed", inset:0, zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div onClick={onClose} style={{ position:"absolute", inset:0, background:"#000000aa", backdropFilter:"blur(8px)" }}/>
      <div className="fade-up" style={{ position:"relative", background:C.card, border:`1px solid ${C.border}`, borderRadius:20, padding:28, width:"100%", maxWidth:560, maxHeight:"90vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <h2 style={{ fontSize:20, fontWeight:800 }}>{title}</h2>
          <button onClick={onClose} style={{ background:"none", border:"none", color:C.muted, fontSize:20, cursor:"pointer", lineHeight:1 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const Input = ({ label, value, onChange, placeholder, type="text", required }: {
  label:string; value:string; onChange:(v:string)=>void; placeholder?:string; type?:string; required?:boolean;
}) => (
  <div style={{ marginBottom:14 }}>
    <label style={{ display:"block", fontSize:12, color:C.muted, fontWeight:600, letterSpacing:".05em", marginBottom:6 }}>{label}{required && <span style={{ color:C.rose }}> *</span>}</label>
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:9, padding:"10px 14px", color:C.text, fontSize:13 }}/>
  </div>
);

export const Select = ({ label, value, onChange, options }: { label:string; value:string; onChange:(v:string)=>void; options:string[] }) => (
  <div style={{ marginBottom:14 }}>
    <label style={{ display:"block", fontSize:12, color:C.muted, fontWeight:600, letterSpacing:".05em", marginBottom:6 }}>{label}</label>
    <select value={value} onChange={e=>onChange(e.target.value)}
      style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:9, padding:"10px 14px", color:C.text, fontSize:13 }}>
      {options.map(o=><option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

export const EmptyState = ({ icon, title, sub }: { icon:string; title:string; sub:string }) => (
  <div style={{ textAlign:"center", padding:"60px 24px", display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
    <span style={{ fontSize:48, opacity:.3 }}>{icon}</span>
    <h3 style={{ fontSize:18, fontWeight:700, color:C.text }}>{title}</h3>
    <p style={{ color:C.muted, fontSize:14, maxWidth:320 }}>{sub}</p>
  </div>
);

export const Toast = ({ message, type = "success", onClose }: { message: string; type?: "success" | "error"; onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div style={{ position:"fixed", bottom:24, right:24, zIndex:1000, padding:"12px 20px", borderRadius:12, background:type === "success" ? C.teal : C.rose, color:"#fff", fontSize:13, fontWeight:600, boxShadow:"0 4px 12px rgba(0,0,0,0.3)", animation:"fadeUp 0.3s ease" }}>
      {type === "success" ? "✓ " : "⚠ "}{message}
    </div>
  );
};