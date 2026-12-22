import { redirect } from "next/navigation";
import { HomeLogo } from "@/components/HomeLogo";
import { cloudEnabled } from "@/lib/cloud/config";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in · Studio Builder" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (!cloudEnabled) redirect("/");
  const { next } = await searchParams;
  return (
    <main className="sb-auth">
      <div className="sb-auth-card">
        <HomeLogo />
        <h1>Sign in to Studio Builder</h1>
        <LoginForm next={next ?? ""} />
      </div>
    </main>
  );
}
