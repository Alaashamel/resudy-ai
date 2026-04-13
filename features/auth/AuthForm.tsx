"use client";
import { useState } from \"react\";
import { useRouter } from \"next/navigation\";
import Link from \"next/link\";
import { auth, db } from \"@/lib/firebase/client\";
import { C } from \"@/utils/constants\";
import { Btn, Spinner } from \"@/components/ui\";

import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, getIdToken, UserCredential } from \"firebase/auth\";
import { doc, setDoc } from \"firebase/firestore\";

export function AuthForm({ mode }: { mode: \"login\" | \"signup\" }) {
  const router = useRouter();

  const [email, setEmail] = useState(\"\");
  const [password, setPassword] = useState(\"\");
  const [name, setName] = useState(\"\");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(\"\");
  const [success, setSuccess] = useState(\"\");
 
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(\"\"); setSuccess(\"\");
    try {
      if (mode === \"signup\") {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await updateProfile(user, { displayName: name });
        await setDoc(doc(db, 'profiles', user.uid), {
          full_name: name,
          plan: 'free' as const,
          analyses_used: 0,
          resume_data: null,
          updated_at: new Date().toISOString(),
        });
        const idToken = await getIdToken(user, true);
        document.cookie = `auth-token=${idToken}; path=/; HttpOnly=false; Secure=${window.location.protocol === 'https:'}; SameSite=lax`;
        setSuccess(\"Account created successfully!\");
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const idToken = await getIdToken(userCredential.user, true);
        document.cookie = `auth-token=${idToken}; path=/; HttpOnly=false; Secure=${window.location.protocol === 'https:'}; SameSite=lax`;
        router.push(\"/dashboard\");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || \"Something went wrong\");
    } finally {
      setLoading(false);
    }
  };

  // OAuth with Firebase signInWithPopup later
  const handleOAuth = async () => {}; 

  return (
    <div className=\"fade-up\">
      {/* Logo */}
      <div style={{ textAlign:\"center\", marginBottom:32 }}>
        <div style={{ width:52, height:52, borderRadius:14, background:`linear-gradient(135deg,${C.accent},${C.teal})`, display:\"inline-flex\", alignItems:\"center\", justifyContent:\"center\", fontSize:24, fontWeight:900, color:\"#fff\", boxShadow:`0 0 28px ${C.accent}44`, marginBottom:14 }}>R</div>
        <h1 style={{ fontSize:28, fontWeight:900, letterSpacing:\"-.02em\" }}>Resu<span style={{ color:C.accent }}>AI</span></h1>
        <p style={{ color:C.muted, fontSize:14, marginTop:4 }}>
          {mode === \"login\" ? \"Sign in to your workspace\" : \"Create your free account\"}
        </p>
      </div>

      {/* Card */}
      <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:20, padding:28, boxShadow:\"0 8px 40px #00000060\" }}>
        <div style={{ textAlign:\"center\", marginBottom:20, color:C.muted, fontSize:13 }}>
          Email login/register (OAuth coming soon)
        </div>


        {/* Form */}
        <form onSubmit={handleSubmit}>
          {mode === \"signup\" && (
            <div style={{ marginBottom:14 }}>
              <label style={{ display:\"block\", fontSize:12, color:C.muted, fontWeight:600, marginBottom:6 }}>Full Name</label>
              <input value={name} onChange={e=>setName(e.target.value)} placeholder=\"Jane Smith\" required
                style={{ width:\"100%\", background:C.surface, border:`1px solid ${C.border}`, borderRadius:9, padding:\"11px 14px\", color:C.text, fontSize:14, boxSizing:\"border-box\" }}/>
            </div>
          )}
          <div style={{ marginBottom:14 }}>
            <label style={{ display:\"block\", fontSize:12, color:C.muted, fontWeight:600, marginBottom:6 }}>Email</label>
            <input type=\"email\" value={email} onChange={e=>setEmail(e.target.value)} placeholder=\"you@example.com\" required
              style={{ width:\"100%\", background:C.surface, border:`1px solid ${C.border}`, borderRadius:9, padding:\"11px 14px\", color:C.text, fontSize:14, boxSizing:\"border-box\" }}/>
          </div>
          <div style={{ marginBottom:20 }}>
            <label style={{ display:\"block\", fontSize:12, color:C.muted, fontWeight:600, marginBottom:6 }}>Password</label>
            <input type=\"password\" value={password} onChange={e=>setPassword(e.target.value)} placeholder=\"••••••••\" required minLength={6}
              style={{ width:\"100%\", background:C.surface, border:`1px solid ${C.border}`, borderRadius:9, padding:\"11px 14px\", color:C.text, fontSize:14, boxSizing:\"border-box\" }}/>
          </div>

          {error && <div style={{ padding:\"10px 14px\", borderRadius:9, background:C.roseLo, border:`1px solid ${C.rose}44`, color:C.rose, fontSize:13, marginBottom:14 }}>⚠ {error}</div>}
          {success && <div style={{ padding:\"10px 14px\", borderRadius:9, background:C.tealLo, border:`1px solid ${C.teal}44`, color:C.teal, fontSize:13, marginBottom:14 }}>✓ {success}</div>}

          <Btn type=\"submit\" full disabled={loading}>
            {loading ? <Spinner size={18} color=\"#fff\" /> : mode === \"login\" ? \"Sign In\" : \"Create Account\"}
          </Btn>
        </form>

        <p style={{ textAlign:\"center\", marginTop:18, fontSize:13, color:C.muted }}>
          {mode === \"login\" ? \"No account? \" : \"Already have one? \"}
          <Link href={mode === \"login\" ? \"/signup\" : \"/login\"} style={{ color:C.accent, fontWeight:700, textDecoration:\"none\" }}>
            {mode === \"login\" ? \"Sign up free\" : \"Sign in\"}
          </Link>
        </p>
      </div>
    </div>
  );
}
