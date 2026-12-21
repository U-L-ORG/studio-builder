import { NextResponse, type NextRequest } from "next/server";
import { safeFetch } from "@/lib/import/net";

/**
 * Downloads one picture or video of a site being imported, for the editor to save with the
 * project's files (so the new site doesn't depend on the old one). Only public web servers,
 * only pictures and videos, 50 MB at most.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX = 50 * 1024 * 1024;
const TYPES = /^(image\/(jpeg|png|webp|gif|avif|svg\+xml|x-icon|vnd\.microsoft\.icon)|video\/(mp4|webm))$/;
const BY_EXT: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif", svg: "image/svg+xml", ico: "image/x-icon", mp4: "video/mp4", webm: "video/webm" };

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url") ?? "";
  const res = await safeFetch(url, { headers: { accept: "image/avif,image/webp,image/*,video/*;q=0.8,*/*;q=0.5", "user-agent": "Mozilla/5.0 StudioBuilderImport" }, signal: AbortSignal.timeout(30_000) });
  if (!res?.ok || !res.body) return NextResponse.json({ message: "The file couldn't be downloaded." }, { status: 502 });
  let type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  // Some servers send pictures as "application/octet-stream": go by the file name then.
  if (!TYPES.test(type)) type = BY_EXT[new URL(url).pathname.split(".").pop()?.toLowerCase() ?? ""] ?? type;
  if (!TYPES.test(type)) return NextResponse.json({ message: "That file isn't a picture or video." }, { status: 415 });
  const size = Number(res.headers.get("content-length") ?? 0);
  if (size > MAX) return NextResponse.json({ message: "The file is over 50 MB." }, { status: 413 });
  const buf = await res.arrayBuffer();
  if (buf.byteLength > MAX) return NextResponse.json({ message: "The file is over 50 MB." }, { status: 413 });
  return new NextResponse(buf, { headers: { "content-type": type, "cache-control": "private, max-age=3600" } });
}
