import { redirect } from "next/navigation";
import { cloudEnabled } from "@/lib/cloud/config";
import { ProjectsHome } from "@/components/cloud/ProjectsHome";

export const metadata = { title: "Projects · Studio Builder" };

export default function ProjectsPage() {
  if (!cloudEnabled) redirect("/");
  return <ProjectsHome />;
}
