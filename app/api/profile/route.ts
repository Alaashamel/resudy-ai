// app/api/profile/route.ts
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
  const profileSnap = await adminDb.collection('profiles').doc(uid).get();

  if (!profileSnap.exists) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const data = profileSnap.data();

  return NextResponse.json({ data });
}

export async function PATCH(req: NextRequest) {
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
  const { full_name, resume_data } = body;

  const updateData: any = { updated_at: new Date().toISOString() };
  if (full_name) updateData.full_name = full_name;
  if (resume_data) updateData.resume_data = resume_data;

  const profileRef = adminDb.collection('profiles').doc(uid);
  await profileRef.update(updateData);

  const profileSnap = await profileRef.get();
  const data = profileSnap.data();

  return NextResponse.json({ data });
}
