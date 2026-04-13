// app/api/cover-letters/route.ts
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminDb } from "@/lib/firebase/server";

export async function GET() {
  const cookieStore = cookies();
  const token = cookieStore.get('auth-token')?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let decodedToken;
  try {
    decodedToken = await adminAuth.verifyIdToken(token);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const uid = decodedToken.uid;

  const coverLettersSnap = await adminDb.collection('cover_letters').where('user_id', '==', uid).orderBy('created_at', 'desc').get();
  const data = coverLettersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  const cookieStore = cookies();
  const token = cookieStore.get('auth-token')?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let decodedToken;
  try {
    decodedToken = await adminAuth.verifyIdToken(token);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const uid = decodedToken.uid;

  const body = await req.json();

  const newCoverLetter = {
    user_id: uid,
    role: body.role,
    company: body.company,
    tone: body.tone,
    subject: body.subject,
    letter: body.letter,
    tips: body.tips || [],
    created_at: admin.firestore.FieldValue.serverTimestamp(),
    updated_at: new Date().toISOString(),
  };

  const docRef = await adminDb.collection('cover_letters').add(newCoverLetter);
  const docSnap = await docRef.get();
  const data = { id: docSnap.id, ...docSnap.data() };

  return NextResponse.json({ data });
}

export async function DELETE(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID required" }, { status: 400 });
  }

  const { error } = await supabase
    .from("cover_letters")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}