import { redirect } from "next/navigation";
import { EditorShell } from "@/components/editor/EditorShell";
import { cloudEnabled } from "@/lib/cloud/config";

/** With Supabase set up, projects live in the database. Without it, one local project in this browser. */
export default function Home() {
  if (cloudEnabled) redirect("/projects");
  return <EditorShell />;
}
