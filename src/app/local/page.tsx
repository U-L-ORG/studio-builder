import { notFound } from "next/navigation";
import { cookies, headers } from "next/headers";
import { EditorShell } from "@/components/editor/EditorShell";
import { DEV_ADMIN_COOKIE, hasDevAdmin } from "@/lib/cloud/dev-admin";

export const metadata = { title: "Studio Builder (local admin)" };

/**
 * TEMPORARY: remove before the live version (see docs/SUPABASE.md, "Temporary: local Admin Login").
 * The local editor (one project saved in this browser), opened by Admin Login. Dev mode on localhost only.
 */
export default async function LocalAdminPage() {
  const ok = await hasDevAdmin((await cookies()).get(DEV_ADMIN_COOKIE)?.value, await headers());
  if (!ok) notFound();
  return <EditorShell />;
}
