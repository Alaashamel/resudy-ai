import { redirect } from "next/navigation";
import { cookies } from 'next/headers';
import { adminAuth } from '@/lib/firebase/server';

export default async function RootPage() {
  const cookieStore = cookies();
  const token = cookieStore.get('auth-token')?.value;
  if (token) {
    try {
      await adminAuth.verifyIdToken(token);
      return redirect("/dashboard");
    } catch {}
  }
  redirect("/login");
}
