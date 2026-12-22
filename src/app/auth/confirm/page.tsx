import { redirect } from "next/navigation";
import { HomeLogo } from "@/components/HomeLogo";
import { cloudEnabled } from "@/lib/cloud/config";
import { Confirm } from "./Confirm";

export const metadata = { title: "Signing in · Studio Builder" };

export default function ConfirmPage() {
  if (!cloudEnabled) redirect("/");
  return (
    <main className="sb-auth">
      <div className="sb-auth-card">
        <HomeLogo />
        <Confirm />
      </div>
    </main>
  );
}
