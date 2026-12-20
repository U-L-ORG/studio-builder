import { NextResponse, type NextRequest } from "next/server";
import { StockHttpError } from "@/lib/stock/pixabay";
import { activeProvider } from "@/lib/stock/providers";
import { cleanFilters, type StockError, type StockKind, type StockResult } from "@/lib/stock/types";

/**
 * Stock search for the image and video picker. The provider's API key stays here on the server
 * (PIXABAY_API_KEY in .env.local); the browser only sees results.
 * Results are kept for 24 hours, as Pixabay asks, which also keeps us well under its rate limit.
 */
const cache = new Map<string, { at: number; body: StockResult }>();
const DAY = 24 * 60 * 60 * 1000;

const fail = (status: number, error: StockError["error"], message: string) => NextResponse.json<StockError>({ error, message }, { status });

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  const kind: StockKind = req.nextUrl.searchParams.get("kind") === "video" ? "video" : "image";
  const page = Math.max(1, Math.min(50, Number(req.nextUrl.searchParams.get("page")) || 1));
  const sp = req.nextUrl.searchParams;
  const filters = cleanFilters({ type: sp.get("type") ?? undefined, videoType: sp.get("videoType") ?? undefined, orientation: sp.get("orientation") ?? undefined, color: sp.get("color") ?? undefined, category: sp.get("category") ?? undefined });
  if (!q) return fail(400, "bad_request", "Type something to search for.");
  const active = activeProvider();
  if (!active) return fail(503, "missing_key", "Stock search isn't set up yet. Add PIXABAY_API_KEY to .env.local (a free key from pixabay.com/api/docs) and restart the dev server.");
  const { provider, key } = active;

  const id = `${provider.id}|${kind}|${page}|${q.toLowerCase()}|${JSON.stringify(filters)}`;
  const hit = cache.get(id);
  if (hit && Date.now() - hit.at < DAY) return NextResponse.json(hit.body);
  try {
    const { items, total } = await provider.search({ q, kind, page, key, filters });
    const body: StockResult = { provider: provider.id, providerName: provider.name, providerUrl: provider.url, items, total, page };
    if (cache.size > 500) cache.delete(cache.keys().next().value!);
    cache.set(id, { at: Date.now(), body });
    return NextResponse.json(body);
  } catch (e) {
    const status = e instanceof StockHttpError ? e.status : 0;
    if (status === 429) return fail(429, "rate_limited", `${provider.name} says too many searches. Wait a minute and try again.`);
    if (status === 400 || status === 401 || status === 403) return fail(502, "missing_key", `${provider.name} didn't accept the API key. Check ${provider.envKey} in .env.local.`);
    return fail(502, "failed", `${provider.name} couldn't be reached. Try again in a moment.`);
  }
}
