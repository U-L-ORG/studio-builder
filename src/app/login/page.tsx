import { redirect } from "next/navigation";
import { LoginShell } from "@/components/auth/LoginShell";
import { cloudEnabled } from "@/lib/cloud/config";
import { LoginForm } from "./LoginForm";
import { PasswordLogin } from "./PasswordLogin";

export const metadata = { title: "Log in · Studio Builder" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  if (!cloudEnabled) redirect("/");
  const { next, error } = await searchParams;
  return (
    <LoginShell still={!!error}>
      <h1>Log in to Studio Builder</h1>
      <p className="sb-login-lead">Use the Google account the studio added for you.</p>
      <LoginForm next={next ?? ""} error={error} />
      <PasswordLogin next={next ?? ""} />
    </LoginShell>
  );
}
