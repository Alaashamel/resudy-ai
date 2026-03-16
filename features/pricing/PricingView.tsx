"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Tag, Btn } from "@/components/ui";
import { C } from "@/utils/constants";

const PLANS = [
  { id:"free", name:"Free", price:0, color:C.muted, features:["3 analyses / month","Basic 4-score report","ATS check","—","—","—","—"], locked:[false,false,false,true,true,true,true] },
  { id:"pro", name:"Pro", price:19, color:C.accent, popular:true, features:["50 analyses / month","Full 6-score AI report","ATS + keyword gap","Cover letter generator","Interview prep studio","Job tracker","—"], locked:[false,false,false,false,false,false,true] },
  { id:"premium", name:"Premium", price:49, color:C.amber, features:["Unlimited analyses","Full 6-score AI report","ATS + keyword gap","Cover letter generator","Interview prep studio","Job tracker + AI suggestions","Resume builder + PDF export"], locked:[false,false,false,false,false,false,false] },
];
const FEAT_LABELS = ["Monthly Analyses","AI Report Depth","ATS Optimization","Cover Letter Gen","Interview Prep","Job Tracker","Resume Builder"];

export function PricingView() {
  const [billing, setBilling] = useState<"monthly"|"annual">("monthly");
  const [hover, setHover] = useState<string|null>(null);
  const router = useRouter();

  return (
    <div className="fade-up" style={{ maxWidth:900, margin:"0 auto", display:"flex", flexDirection:"column", gap:32 }}>
      <div style={{ textAlign:"center" }}>
        <h1 style={{ fontSize:38, fontWeight:900, letterSpacing:"-.03em", marginBottom:10 }}>
          Simple, <span style={{ color:C.accent }}>transparent</span> pricing
        </h1>
        <p style={{ color:C.muted, fontSize:16, marginBottom:24 }}>Everything you need to land your next role faster</p>
        <div style={{ display:"inline-flex", background:C.card, borderRadius:12, padding:4, border:`1px solid ${C.border}` }}>
          {(["monthly","annual"] as const).map(b=>(
            <button key={b} onClick={()=>setBilling(b)} style={{ padding:"8px 22px", borderRadius:9, border:"none", fontSize:13, fontWeight:700, background:billing===b?C.accent:"transparent", color:billing===b?"#fff":C.muted, transition:"all .2s", cursor:"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", gap:6 }}>
              {b.charAt(0).toUpperCase()+b.slice(1)}
              {b==="annual" && <span style={{ fontSize:10, background:C.teal, color:C.bg, padding:"1px 6px", borderRadius:99 }}>-20%</span>}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:20 }}>
        {PLANS.map(p=>{
          const price = billing==="annual" ? Math.round(p.price*.8) : p.price;
          const isHovered = hover===p.id;
          return (
            <div key={p.id} onMouseEnter={()=>setHover(p.id)} onMouseLeave={()=>setHover(null)}
              style={{ borderRadius:20, padding:28, border:`2px solid ${isHovered?p.color:C.border}`, background:p.popular?C.card2:C.card, transition:"all .25s", position:"relative", boxShadow:isHovered?`0 0 40px ${p.color}33`:"none", transform:isHovered?"translateY(-4px)":"none" }}>
              {p.popular && <div style={{ position:"absolute", top:-13, left:"50%", transform:"translateX(-50%)", background:`linear-gradient(135deg,${C.accent},${C.sky})`, color:"#fff", padding:"3px 16px", borderRadius:99, fontSize:11, fontWeight:800, letterSpacing:".07em", whiteSpace:"nowrap" }}>MOST POPULAR</div>}
              <div style={{ marginBottom:22 }}>
                <div style={{ color:p.color, fontSize:13, fontWeight:800, letterSpacing:".1em", textTransform:"uppercase", marginBottom:8 }}>{p.name}</div>
                <div style={{ display:"flex", alignItems:"baseline", gap:4 }}>
                  <span style={{ fontSize:44, fontWeight:900, letterSpacing:"-.03em" }}>${price}</span>
                  {p.price>0 && <span style={{ color:C.muted, fontSize:14 }}>/mo</span>}
                </div>
                {billing==="annual" && p.price>0 && <div style={{ color:C.muted, fontSize:12, marginTop:3 }}><span style={{ textDecoration:"line-through" }}>${p.price}</span> · save ${(p.price-price)*12}/yr</div>}
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:24 }}>
                {FEAT_LABELS.map((feat,i)=>(
                  <div key={i} style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <span style={{ color:p.locked[i]?C.dim:p.color, fontSize:14, fontWeight:700, flexShrink:0 }}>{p.locked[i]?"✗":"✓"}</span>
                    <span style={{ fontSize:13, color:p.locked[i]?C.dim:C.text }}>{p.features[i]}</span>
                  </div>
                ))}
              </div>
              <button onClick={()=>router.push("/dashboard")} style={{ width:"100%", padding:"12px", borderRadius:12, border:`1px solid ${p.color}`, background:"transparent", color:p.color, fontSize:14, fontWeight:800, transition:"all .2s", cursor:"pointer", fontFamily:"inherit" }}
                onMouseEnter={e=>(e.currentTarget.style.background=p.color, e.currentTarget.style.color="#fff")}
                onMouseLeave={e=>(e.currentTarget.style.background="transparent", e.currentTarget.style.color=p.color)}>
                {p.price===0?"Get Started Free":`Upgrade to ${p.name}`}
              </button>
            </div>
          );
        })}
      </div>

      <Card>
        <h3 style={{ fontWeight:700, fontSize:15, marginBottom:18 }}>Full Feature Comparison</h3>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign:"left", padding:"8px 12px", color:C.muted, fontSize:11, fontWeight:700, textTransform:"uppercase", borderBottom:`1px solid ${C.border}` }}>Feature</th>
              {PLANS.map(p=><th key={p.id} style={{ textAlign:"center", padding:"8px 12px", color:p.color, fontSize:11, fontWeight:800, textTransform:"uppercase", borderBottom:`1px solid ${C.border}` }}>{p.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {FEAT_LABELS.map((feat,i)=>(
              <tr key={i} style={{ borderBottom:i<FEAT_LABELS.length-1?`1px solid ${C.border}`:"none" }}>
                <td style={{ padding:"11px 12px", color:C.text, fontSize:13 }}>{feat}</td>
                {PLANS.map(p=><td key={p.id} style={{ textAlign:"center", padding:"11px 12px" }}>{p.locked[i]?<span style={{ color:C.dim }}>—</span>:<span style={{ color:p.color, fontWeight:700 }}>✓</span>}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
