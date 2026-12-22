import { redirect } from "next/navigation";
import { HomeLogo } from "@/components/HomeLogo";
import { cloudEnabled } from "@/lib/cloud/config";
import { serverSupabase } from "@/lib/cloud/server";
import { PasswordForm } from "./PasswordForm";

export const metadata = { title: "Set your password · Studio Builder" };

export default async function PasswordPage() {
  if (!cloudEnabled) redirect("/");
  const { data } = await (await serverSupabase()).auth.getUser();
  if (!data.user) redirect("/login?next=/auth/password");
  return (
    <main className="sb-auth">
      <div className="sb-auth-card">
        <HomeLogo />
        <h1>Set your password</h1>
        <PasswordForm email={data.user.email ?? ""} />
      </div>
    </main>
  );
}
