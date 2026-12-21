import type { Browser, BrowserContext } from "playwright-core";
import { convertSite, pageKey, type ImportedSite } from "./convert";
import { extractPage } from "./extract";
import { safeFetch, safeUrl } from "./net";
import type { PageSnap } from "./types";

/**
 * Reads a whole live site: its sitemap and every link that stays on the same site, up to a page
 * limit. Each page opens in a headless browser (Chrome or Edge already on this computer), so pages
 * that scripts build show up the same as plain HTML ones.
 */

export type ImportEvent =
  | { type: "status"; text: string }
  | { type: "page"; n: number; url: string; queued: number }
  | { type: "skip"; url: string; reason: string }
  | { type: "done"; site: ImportedSite }
  | { type: "error"; message: string };

export const VIEWPORT = { width: 1440, height: 900 };
export const MAX_PAGES = 50;
const PAGE_TIMEOUT = 30_000;
/** Pages read at the same time. */
const PARALLEL = 3;

const NOT_PAGES = /\.(pdf|jpe?g|png|gif|webp|avif|svg|ico|zip|rar|7z|gz|mp4|webm|mov|mp3|wav|docx?|xlsx?|pptx?|csv|json|xml|txt|rss|atom|css|js|woff2?|ttf|eot|dmg|exe|apk)$/i;
/** Addresses that are rarely pages worth copying. */
const SKIP_PATHS = /\/(wp-admin|wp-login|wp-json|cart|checkout|my-account|account|login|signin|sign-in|logout|register|feed|cdn-cgi|search)(\/|$)|\/(tag|author|category)\/|[?&](add-to-cart|replytocom)=/i;

const sameSite = (a: string, b: string) => a.replace(/^www\./, "") === b.replace(/^www\./, "");

/** Chrome or Edge from this computer; IMPORT_BROWSER_PATH points at another one. */
async function launch(): Promise<Browser> {
  // Loaded at run time only (not bundled), so the builder still starts when `npm install` hasn't
  // been run since the importer was added; the import then says what to do.
  const name = "playwright-core";
  let chromium: typeof import("playwright-core").chromium;
  try {
    ({ chromium } = (await import(/* webpackIgnore: true */ name)) as typeof import("playwright-core"));
  } catch {
    throw new Error("The importer's browser package isn't installed yet. Stop the builder, run “npm install” in its folder, then start it again with “npm run dev”.");
  }
  const tries: Parameters<typeof chromium.launch>[0][] = [];
  if (process.env.IMPORT_BROWSER_PATH) tries.push({ executablePath: process.env.IMPORT_BROWSER_PATH });
  tries.push({ channel: "chrome" }, { channel: "msedge" }, { channel: "chromium" });
  let last: unknown;
  for (const t of tries) {
    try {
      return await chromium.launch({ headless: true, ...t });
    } catch (e) {
      last = e;
    }
  }
  console.error("[import] no browser:", last);
  throw new Error("No Chrome or Edge was found on this computer, so pages can't be opened. Install Google Chrome, or set IMPORT_BROWSER_PATH in .env.local to a Chrome or Edge program.");
}

/** Page addresses listed in the site's sitemap(s), if it has any. */
async function sitemapUrls(origin: string, host: string): Promise<string[]> {
  const maps: string[] = [];
  const robots = await safeFetch(`${origin}/robots.txt`, { signal: AbortSignal.timeout(8000) });
  if (robots?.ok) {
    const body = await robots.text().catch(() => "");
    for (const m of body.matchAll(/^\s*sitemap:\s*(\S+)/gim)) maps.push(m[1]);
  }
  if (!maps.length) maps.push(`${origin}/sitemap.xml`, `${origin}/sitemap_index.xml`);
  const pages: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < maps.length && i < 8 && pages.length < 500; i++) {
    const at = maps[i];
    if (seen.has(at)) continue;
    seen.add(at);
    const res = await safeFetch(at, { signal: AbortSignal.timeout(10_000) });
    if (!res?.ok) continue;
    const xml = (await res.text().catch(() => "")).slice(0, 5_000_000);
    const locs = [...xml.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)/gi)].map((m) => m[1].replace(/&amp;/g, "&"));
    const isIndex = /<sitemapindex/i.test(xml);
    for (const loc of locs) {
      try {
        const u = new URL(loc);
        if (!sameSite(u.hostname, host)) continue;
        if (isIndex || /\.xml(\.gz)?$/i.test(u.pathname)) maps.push(u.href);
        else pages.push(u.href);
      } catch {
        /* skip */
      }
    }
  }
  return pages;
}

/** Scrolls to the bottom bit by bit, so pictures and sections that load on scroll appear, then back up. */
async function settle(page: import("playwright-core").Page) {
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await page
    .evaluate(
      inPage(async () => {
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      for (let i = 0; i < 30; i++) {
        const before = window.scrollY;
        window.scrollBy({ top: window.innerHeight * 0.8, behavior: "instant" });
        await wait(150);
        if (window.scrollY === before) break;
      }
      // Lazy pictures that still wait for a script.
      document.querySelectorAll("img[loading=lazy]").forEach((img) => img.setAttribute("loading", "eager"));
      // "instant": sites with smooth scrolling would still be on their way back up.
      window.scrollTo({ top: 0, behavior: "instant" });
      await wait(300);
      }),
    )
    .catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
  // Finish entrance animations at once, so content that slides or fades in is read where it ends up.
  await page
    .addStyleTag({
      content:
        "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important}" +
        // Content that scroll-reveal scripts (WOW, AOS, ScrollReveal…) keep hidden until it is scrolled to.
        ".wow,[data-aos],[data-sal],[data-scroll],[data-animate],.reveal,.sr,.animated,.elementor-invisible{visibility:visible!important;opacity:1!important}",
    })
    .catch(() => {});
  await page.waitForTimeout(200);
}

/**
 * Source for page.evaluate. Some build tools wrap named functions in a `__name()` helper that doesn't
 * exist inside the page, so a stand-in comes with the code.
 */
const inPage = <T,>(fn: () => T) => `(() => { const __name = (f) => f; return (${fn.toString()})(); })()`;

const allowedHosts = new Map<string, Promise<boolean>>();

async function readPage(ctx: BrowserContext, url: string): Promise<PageSnap> {
  const page = await ctx.newPage();
  try {
    const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: PAGE_TIMEOUT });
    if (!res) throw new Error("no answer");
    if (res.status() >= 400) throw new Error(`the server answered ${res.status()}`);
    const type = res.headers()["content-type"] ?? "";
    if (type && !type.includes("html")) throw new Error("not a web page");
    await settle(page);
    return (await page.evaluate(inPage(extractPage))) as PageSnap;
  } finally {
    await page.close().catch(() => {});
  }
}

export async function crawlSite(input: URL, opts: { maxPages: number; signal: AbortSignal; emit: (e: ImportEvent) => void }): Promise<void> {
  const { emit, signal } = opts;
  const maxPages = Math.max(1, Math.min(MAX_PAGES, Math.round(opts.maxPages)));
  if (!(await safeUrl(input.href))) throw new Error("That address isn't a public website, so it can't be imported.");

  emit({ type: "status", text: "Starting the browser…" });
  const browser = await launch();
  const abort = () => void browser.close().catch(() => {});
  signal.addEventListener("abort", abort);
  try {
    const ctx = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
      locale: "en-US",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 StudioBuilderImport",
      serviceWorkers: "block",
    });
    // Every file the pages load must come from a public server too.
    await ctx.route("**/*", async (route) => {
      const u = new URL(route.request().url());
      if (u.protocol === "data:" || u.protocol === "blob:") return route.continue();
      let ok = allowedHosts.get(u.host);
      if (!ok) {
        ok = safeUrl(u.href);
        allowedHosts.set(u.host, ok);
      }
      if (!(await ok)) return route.abort("blockedbyclient");
      // Sound and film aren't needed to read the page (videos keep their address).
      if (route.request().resourceType() === "media") return route.abort("blockedbyclient");
      return route.continue();
    });

    // The first page decides the site's own address (acme.com may move to www.acme.com).
    emit({ type: "status", text: `Opening ${input.hostname}…` });
    const first = await readPage(ctx, input.href).catch((e: Error) => {
      throw new Error(`${input.hostname} couldn't be opened: ${e.message.split("\n")[0]}`);
    });
    const home = new URL(first.url);
    const host = home.hostname;
    const snaps: PageSnap[] = [first];
    const seen = new Set<string>([pageKey(input.href), pageKey(first.url)]);
    const queue: string[] = [];
    const offer = (u: string) => {
      try {
        const url = new URL(u);
        url.hash = "";
        if (!sameSite(url.hostname, host) || NOT_PAGES.test(url.pathname) || SKIP_PATHS.test(url.pathname + url.search)) return;
        // Same page with tracking or sort options: one copy is enough.
        url.search = "";
        const key = pageKey(url.href);
        if (seen.has(key)) return;
        seen.add(key);
        queue.push(url.href);
      } catch {
        /* skip */
      }
    };
    emit({ type: "page", n: 1, url: first.url, queued: 0 });
    first.links.forEach(offer);
    emit({ type: "status", text: "Looking for a sitemap…" });
    (await sitemapUrls(home.origin, host)).forEach(offer);

    let n = 1;
    let busy = 0;
    const worker = async () => {
      while (n < maxPages && !signal.aborted) {
        if (!queue.length) {
          // Another page being read may still add links.
          if (!busy) return;
          await new Promise((r) => setTimeout(r, 200));
          continue;
        }
        const url = queue.shift()!;
        busy++;
        const at = ++n;
        try {
          const snap = await readPage(ctx, url);
          // Redirected somewhere already read, or off the site.
          if (!sameSite(new URL(snap.url).hostname, host) || (pageKey(snap.url) !== pageKey(url) && snaps.some((s) => pageKey(s.url) === pageKey(snap.url)))) {
            n--;
            continue;
          }
          snaps.push(snap);
          snap.links.forEach(offer);
          emit({ type: "page", n: snaps.length, url: snap.url, queued: queue.length });
        } catch (e) {
          n--;
          if (signal.aborted) return;
          emit({ type: "skip", url, reason: (e as Error).message.split("\n")[0] });
        } finally {
          busy--;
        }
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    if (signal.aborted) return;

    emit({ type: "status", text: "Turning pages into blocks…" });
    // Home first, then shorter addresses (top-level pages) first.
    const ordered = [first, ...snaps.slice(1).sort((a, b) => new URL(a.url).pathname.length - new URL(b.url).pathname.length)];
    const site = convertSite(ordered);
    const left = queue.length;
    if (left) site.notes.push(`The site has more pages than the limit of ${maxPages}: ${left} more ${left === 1 ? "was" : "were"} found but not imported.`);
    emit({ type: "done", site });
  } finally {
    signal.removeEventListener("abort", abort);
    await browser.close().catch(() => {});
  }
}
