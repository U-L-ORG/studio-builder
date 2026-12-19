import { redirect } from "next/navigation";
import { cloudEnabled } from "@/lib/cloud/config";
import { Confirm } from "./Confirm";

export const metadata = { title: "Signing in · Studio Builder" };

export default function ConfirmPage() {
  if (!cloudEnabled) redirect("/");
  return (
    <main className="sb-auth">
      <div className="sb-auth-card">
        <span className="sb-logo" aria-hidden="true">SB</span>
        <Confirm />
      </div>
    </main>
  );
}
