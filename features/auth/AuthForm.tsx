"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { C } from "@/utils/constants";
import { Btn, Spinner } from "@/components/ui";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(""); setSuccess("");
    try {
      if (mode === "signup") {
        const { error: err } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/api/auth/callback` },
        });
        if (err) throw err;
        setSuccess("Check your email to confirm your account!");
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: "google" | "github") => {
    await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/api/auth/callback` },
    });
  };

  return (
    <div className="fade-up">
      {/* Logo */}
      <div style={{ textAlign:"center", marginBottom:32 }}>
        <div style={{ width:52, height:52, borderRadius:14, background:`linear-gradient(135deg,${C.accent},${C.teal})`, display:"inline-flex", alignItems:"center", justifyContent:"center", fontSize:24, fontWeight:900, color:"#fff", boxShadow:`0 0 28px ${C.accent}44`, marginBottom:14 }}>R</div>
        <h1 style={{ fontSize:28, fontWeight:900, letterSpacing:"-.02em" }}>Resu<span style={{ color:C.accent }}>AI</span></h1>
        <p style={{ color:C.muted, fontSize:14, marginTop:4 }}>
          {mode === "login" ? "Sign in to your workspace" : "Create your free account"}
        </p>
      </div>

      {/* Card */}
      <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:20, padding:28, boxShadow:"0 8px 40px #00000060" }}>
        {/* OAuth */}
        <div style={{ display:"flex", gap:10, marginBottom:20 }}>
          {[{ p:"google" as const, icon:"G", label:"Google" }, { p:"github" as const, icon:"⌥", label:"GitHub" }].map(({ p, icon, label }) => (
            <button key={p} onClick={() => handleOAuth(p)} style={{ flex:1, padding:"10px", borderRadius:10, background:C.surface, border:`1px solid ${C.border}`, color:C.text, fontSize:13, fontWeight:600, display:"flex", alignItems:"center", justifyContent:"center", gap:8, cursor:"pointer" }}>
              <span style={{ fontSize:15, fontWeight:800 }}>{icon}</span> {label}
            </button>
          ))}
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
          <div style={{ flex:1, height:1, background:C.border }}/>
          <span style={{ color:C.muted, fontSize:12 }}>or email</span>
          <div style={{ flex:1, height:1, background:C.border }}/>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {mode === "signup" && (
            <div style={{ marginBottom:14 }}>
              <label style={{ display:"block", fontSize:12, color:C.muted, fontWeight:600, marginBottom:6 }}>Full Name</label>
              <input value={name} onChange={e=>setName(e.target.value)} placeholder="Jane Smith" required
                style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:9, padding:"11px 14px", color:C.text, fontSize:14, boxSizing:"border-box" }}/>
            </div>
          )}
          <div style={{ marginBottom:14 }}>
            <label style={{ display:"block", fontSize:12, color:C.muted, fontWeight:600, marginBottom:6 }}>Email</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required
              style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:9, padding:"11px 14px", color:C.text, fontSize:14, boxSizing:"border-box" }}/>
          </div>
          <div style={{ marginBottom:20 }}>
            <label style={{ display:"block", fontSize:12, color:C.muted, fontWeight:600, marginBottom:6 }}>Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" required minLength={6}
              style={{ width:"100%", background:C.surface, border:`1px solid ${C.border}`, borderRadius:9, padding:"11px 14px", color:C.text, fontSize:14, boxSizing:"border-box" }}/>
          </div>

          {error && <div style={{ padding:"10px 14px", borderRadius:9, background:C.roseLo, border:`1px solid ${C.rose}44`, color:C.rose, fontSize:13, marginBottom:14 }}>⚠ {error}</div>}
          {success && <div style={{ padding:"10px 14px", borderRadius:9, background:C.tealLo, border:`1px solid ${C.teal}44`, color:C.teal, fontSize:13, marginBottom:14 }}>✓ {success}</div>}

          <Btn type="submit" full disabled={loading}>
            {loading ? <Spinner size={18} color="#fff" /> : mode === "login" ? "Sign In" : "Create Account"}
          </Btn>
        </form>

        <p style={{ textAlign:"center", marginTop:18, fontSize:13, color:C.muted }}>
          {mode === "login" ? "No account? " : "Already have one? "}
          <Link href={mode === "login" ? "/signup" : "/login"} style={{ color:C.accent, fontWeight:700, textDecoration:"none" }}>
            {mode === "login" ? "Sign up free" : "Sign in"}
          </Link>
        </p>
      </div>
    </div>
  );
}
