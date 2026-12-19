import { redirect } from "next/navigation";
import { cloudEnabled } from "@/lib/cloud/config";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in · Studio Builder" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  if (!cloudEnabled) redirect("/");
  const { next, error } = await searchParams;
  return (
    <main className="sb-auth">
      <div className="sb-auth-card">
        <span className="sb-logo" aria-hidden="true">SB</span>
        <h1>Sign in to Studio Builder</h1>
        <p className="sb-hint">We'll email you a sign-in link. No password needed.</p>
        <LoginForm next={next ?? ""} linkError={error === "link"} />
      </div>
    </main>
  );
}
