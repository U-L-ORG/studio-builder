import { notFound } from "next/navigation";
import { cloudEnabled } from "@/lib/cloud/config";
import { JoinWorkspace } from "@/components/cloud/JoinWorkspace";

export const metadata = { title: "Join workspace · Studio Builder" };

/** Where a workspace's invite link goes. Signed-out visitors sign in first (see middleware). */
export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  if (!cloudEnabled) notFound();
  return <JoinWorkspace token={(await params).token} />;
}
