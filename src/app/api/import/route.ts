import type { NextRequest } from "next/server";
import { crawlSite, MAX_PAGES, type ImportEvent } from "@/lib/import/crawl";
import { normaliseUrl } from "@/lib/import/net";

/**
 * Imports a live website: POST { url, maxPages }. Answers with one JSON event per line as it goes
 * (pages read, pages skipped), ending with { type: "done", site } or { type: "error", message }.
 * The editor then copies the pictures into the project's files and adds the pages.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { url?: unknown; maxPages?: unknown };
  const url = normaliseUrl(typeof body.url === "string" ? body.url : "");
  const maxPages = typeof body.maxPages === "number" ? body.maxPages : 20;
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true;
      const emit = (e: ImportEvent) => {
        if (!open) return;
        try {
          controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
        } catch {
          open = false;
        }
      };
      if (!url) emit({ type: "error", message: "Type the website's address, like acme.com." });
      else {
        try {
          await crawlSite(url, { maxPages: Math.min(MAX_PAGES, maxPages), signal: req.signal, emit });
        } catch (e) {
          if (!req.signal.aborted) emit({ type: "error", message: (e as Error).message || "The import stopped." });
        }
      }
      open = false;
      try {
        controller.close();
      } catch {
        /* already closed */
      }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
}
