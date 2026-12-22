import { redirect } from "next/navigation";
import { HomeLogo } from "@/components/HomeLogo";
import { SUPABASE_ANON_KEY, SUPABASE_URL, cloudEnabled } from "@/lib/cloud/config";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in · Studio Builder" };

/** Whether "Continue with Google" is turned on in Supabase, so the button appears as soon as it can work. */
async function googleEnabled(): Promise<boolean> {
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_ANON_KEY }, cache: "no-store", signal: AbortSignal.timeout(3000) });
    return (await res.json())?.external?.google === true;
  } catch {
    return false;
  }
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  if (!cloudEnabled) redirect("/");
  const [{ next, error }, google] = await Promise.all([searchParams, googleEnabled()]);
  return (
    <main className="sb-auth">
      <div className="sb-auth-card">
        <HomeLogo />
        <h1>Sign in to Studio Builder</h1>
        <p className="sb-hint">{google ? "Use your Google account, or get a sign-in link by email." : "We'll email you a sign-in link. No password needed."}</p>
        <LoginForm next={next ?? ""} linkError={error === "link"} google={google} />
      </div>
    </main>
  );
}
