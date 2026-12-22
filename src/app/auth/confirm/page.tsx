import { redirect } from "next/navigation";
import { LoginShell } from "@/components/auth/LoginShell";
import { cloudEnabled } from "@/lib/cloud/config";
import { Confirm } from "./Confirm";

export const metadata = { title: "Logging in · Studio Builder" };

export default function ConfirmPage() {
  if (!cloudEnabled) redirect("/");
  return (
    <LoginShell still>
      <Confirm />
    </LoginShell>
  );
}
