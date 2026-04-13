import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminDb } from "@/lib/firebase/server";
import { FieldValue } from "firebase-admin/firestore";
import { PLAN_LIMITS } from "@/utils/constants";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('auth-token')?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let decodedToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(token);
    } catch {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const uid = decodedToken.uid;

    const profileSnap = await adminDb.collection('profiles').doc(uid).get();
    if (!profileSnap.exists) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

    const profile = profileSnap.data();
    const limit = PLAN_LIMITS[profile.plan as 'free' | 'pro' | 'premium'] || 0;
    if (profile.analyses_used >= limit) return NextResponse.json({ error: "Free limit reached. Upgrade to Pro." }, { status: 402 });

    const { prompt, maxTokens = 1200 } = await req.json();
    if (!prompt) return NextResponse.json({ error: "prompt required" }, { status: 400 });

    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) return NextResponse.json({ error: "ANTHROPIC_API_KEY not set" }, { status: 500 });


    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: maxTokens,
        system: "You are an expert career coach. Return only valid JSON — no markdown, no explanation.",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      const t = await res.text();
      console.error("Anthropic error:", t);
      return NextResponse.json({ error: "AI failed" }, { status: 502 });
    }

    const d = await res.json();
    const text = d.content
      .map((c: any) => (c.type === "text" ? c.text : ""))
      .join("")
      .replace(/```json|```/g, "")
      .trim();

    // Increment usage
    await adminDb.collection('profiles').doc(uid).update({
      analyses_used: FieldValue.increment(1)
    });

    return NextResponse.json({ result: text });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

