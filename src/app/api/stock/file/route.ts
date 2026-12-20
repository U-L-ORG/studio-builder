import { NextResponse, type NextRequest } from "next/server";
import { allowedFile } from "@/lib/stock/providers";

/**
 * Downloads a picked stock file for the picker, which then saves it with the project's assets
 * (stock libraries don't allow sites to link to their files permanently).
 * Only fetches https files from the providers' own hosts, and nothing over 50 MB.
 */
const MAX = 50 * 1024 * 1024;
const TYPES = /^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm))$/;

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url") ?? "";
  if (!allowedFile(url)) return NextResponse.json({ message: "That file isn't from a stock library." }, { status: 400 });
  // Follow redirects by hand, so every hop is checked against the allowed hosts.
  let res: Response | null = null;
  let at = url;
  for (let hop = 0; hop < 4; hop++) {
    res = await fetch(at, { redirect: "manual" }).catch(() => null);
    const next = res && res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!next) break;
    at = new URL(next, at).toString();
    if (!allowedFile(at)) return NextResponse.json({ message: "The file couldn't be downloaded. Try another one." }, { status: 502 });
  }
  if (!res?.ok || !res.body) return NextResponse.json({ message: "The file couldn't be downloaded. Try another one." }, { status: 502 });
  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
  const size = Number(res.headers.get("content-length") ?? 0);
  if (!TYPES.test(type)) return NextResponse.json({ message: "That file type isn't supported." }, { status: 415 });
  if (size > MAX) return NextResponse.json({ message: "That file is over 50 MB. Pick a shorter video." }, { status: 413 });
  return new NextResponse(res.body, { headers: { "content-type": type, ...(size ? { "content-length": String(size) } : {}), "cache-control": "private, max-age=3600" } });
}
