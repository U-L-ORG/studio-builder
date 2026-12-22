import { redirect } from "next/navigation";
import { LoginShell } from "@/components/auth/LoginShell";
import { cloudEnabled } from "@/lib/cloud/config";
import { serverSupabase } from "@/lib/cloud/server";
import { PasswordForm } from "./PasswordForm";

export const metadata = { title: "Set your password · Studio Builder" };

export default async function PasswordPage() {
  if (!cloudEnabled) redirect("/");
  const { data } = await (await serverSupabase()).auth.getUser();
  if (!data.user) redirect("/login?next=/auth/password");
  return (
    <LoginShell still>
      <h1>Set your password</h1>
      <p className="sb-login-lead">For logging in on a computer without your Google account.</p>
      <PasswordForm email={data.user.email ?? ""} />
    </LoginShell>
  );
}
