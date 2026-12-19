import { notFound } from "next/navigation";
import { cloudEnabled } from "@/lib/cloud/config";
import { CloudEditor } from "@/components/cloud/CloudEditor";

export const metadata = { title: "Studio Builder" };

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  if (!cloudEnabled) notFound();
  const { id } = await params;
  return <CloudEditor projectId={id} />;
}
