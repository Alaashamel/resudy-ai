// app/api/jobs/route.ts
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

  const jobsSnap = await adminDb.collection('jobs').where('user_id', '==', uid).orderBy('created_at', 'desc').get();
  const data = jobsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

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

  const newJob = {
    user_id: uid,
    company: body.company,
    role: body.role,
    stage: body.stage || "Saved",
    salary: body.salary,
    notes: body.notes,
    priority: body.priority || "Medium",
    applied_at: body.stage === "Applied" ? new Date().toISOString() : null,
    created_at: admin.firestore.FieldValue.serverTimestamp(),
    updated_at: new Date().toISOString(),
  };

  const docRef = await adminDb.collection('jobs').add(newJob);
  const docSnap = await docRef.get();
  const data = { id: docSnap.id, ...docSnap.data() };

  return NextResponse.json({ data });
}

export async function PATCH(req: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, stage, ai_suggestion } = body;

  const updateData: any = { updated_at: new Date().toISOString() };
  if (stage) updateData.stage = stage;
  if (ai_suggestion !== undefined) updateData.ai_suggestion = ai_suggestion;

  const { data, error } = await supabase
    .from("jobs")
    .update(updateData)
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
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
    .from("jobs")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}