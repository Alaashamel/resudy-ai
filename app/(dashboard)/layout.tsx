import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth, adminDb } from "@/lib/firebase/server";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = cookies();
  const token = cookieStore.get('auth-token')?.value;

  if (!token) redirect("/login");

  let decodedToken;
  try {
    decodedToken = await adminAuth.verifyIdToken(token);
  } catch {
    redirect("/login");
  }

  const uid = decodedToken.uid;
  const profileSnap = await adminDb.collection('profiles').doc(uid).get();

  if (!profileSnap.exists) {
    redirect("/login");
  }

  const profile = profileSnap.data();

  return <DashboardShell profile={profile}>{children}</DashboardShell>;
}
