import { redirect } from "next/navigation";
import { HomeLogo } from "@/components/HomeLogo";
import { SUPABASE_ANON_KEY, SUPABASE_URL, cloudEnabled } from "@/lib/cloud/config";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in · Studio Builder" };

/** TEMPORARY: whether Google is on in Supabase. Only asked on localhost (see LoginForm). */
async function localGoogle(): Promise<boolean> {
  if (process.env.NODE_ENV !== "development") return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_ANON_KEY }, cache: "no-store", signal: AbortSignal.timeout(3000) });
    return (await res.json())?.external?.google === true;
  } catch {
    return false;
  }
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (!cloudEnabled) redirect("/");
  const [{ next }, google] = await Promise.all([searchParams, localGoogle()]);
  return (
    <main className="sb-auth">
      <div className="sb-auth-card">
        <HomeLogo />
        <h1>Sign in to Studio Builder</h1>
        <LoginForm next={next ?? ""} google={google} />
      </div>
    </main>
  );
}
