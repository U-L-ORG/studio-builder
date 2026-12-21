"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Dialog } from "@/components/cloud/ui";
import { uploadAsset } from "@/lib/assets";
import type { ImportedSite } from "@/lib/import/convert";
import type { ImportEvent } from "@/lib/import/crawl";
import type { Block } from "@/lib/schema";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { Icon } from "./icons";
import { applyTemplate } from "./Templates";

/**
 * Import a live website: the server reads every page of it in a headless browser and turns each
 * into blocks; here its pictures are copied into the project's files and the pages are added the way
 * a template's are (an earlier import or template is replaced; pages made by hand stay).
 */

type Progress = { step: "pages" | "files" | "apply" | "done" | "error"; text: string; pages: string[]; skipped: number; files?: [number, number] };

const PAGE_LIMITS = [5, 10, 20, 35, 50];

/** Reads the server's answer line by line. */
async function readSite(url: string, maxPages: number, signal: AbortSignal, on: (e: ImportEvent) => void): Promise<ImportedSite> {
  const res = await fetch("/api/import", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url, maxPages }), signal });
  if (!res.ok || !res.body) throw new Error(res.status === 404 ? "Importing isn't available on this server." : `The import couldn't start (${res.status}).`);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (value) buf += value;
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      const e = JSON.parse(line) as ImportEvent;
      if (e.type === "done") return e.site;
      if (e.type === "error") throw new Error(e.message);
      on(e);
    }
    if (done) break;
  }
  throw new Error("The import stopped before it finished. Try again, or with fewer pages.");
}

/** A file's name from its address, for the Files list. */
function fileName(src: string, type: string, i: number): string {
  const ext = type.split("/")[1]?.replace("svg+xml", "svg").replace("jpeg", "jpg").replace("x-icon", "ico").replace("vnd.microsoft.icon", "ico") ?? "bin";
  if (src.startsWith("data:")) return `imported-${i + 1}.${ext}`;
  const last = decodeURIComponent(new URL(src).pathname.split("/").pop() ?? "").replace(/[^\w.-]+/g, "-").slice(-60);
  return last && /\.\w+$/.test(last) ? last : `${last || "imported"}-${i + 1}.${ext}`;
}

/** Copies the site's pictures and videos into the project's files. Returns old address → "asset:…" ("" when it failed). */
async function copyFiles(list: string[], signal: AbortSignal, on: (done: number) => void): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  let next = 0;
  let done = 0;
  const one = async (src: string, i: number) => {
    try {
      const res = src.startsWith("data:") ? await fetch(src) : await fetch(`/api/import/file?url=${encodeURIComponent(src)}`, { signal });
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const type = blob.type || "image/png";
      out.set(src, await uploadAsset(new File([blob], fileName(src, type, i), { type })));
    } catch {
      out.set(src, "");
    }
    on(++done);
  };
  const worker = async () => {
    while (next < list.length && !signal.aborted) {
      const i = next++;
      await one(list[i], i);
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  return out;
}

/** Swaps the old site's file addresses for the copies; blocks whose file couldn't be copied lose it. */
function swapFiles(b: Block, files: Map<string, string>): Block {
  const swap = (v: unknown): unknown => {
    if (typeof v === "string") return files.has(v) ? files.get(v) : v;
    if (Array.isArray(v)) return v.map(swap);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).filter(([k, x]) => !(k === "bgImage" && files.get(x as string) === "")).map(([k, x]) => [k, swap(x)]));
    return v;
  };
  return { ...b, props: swap(b.props) as Block["props"], children: b.children.map((c) => swapFiles(c, files)) };
}

/** Puts the imported site in the project. Returns notes to show. */
async function applySite(site: ImportedSite, files: Map<string, string>, withTheme: boolean): Promise<string[]> {
  const theme = { ...site.theme, logo: (site.theme.logo && files.get(site.theme.logo)) || "" };
  const host = (() => {
    try {
      return new URL(site.pages[0].source).hostname.replace(/^www\./, "");
    } catch {
      return site.name;
    }
  })();
  const pages = site.pages.map((p) => {
    const root = swapFiles(p.root, files);
    return { name: p.name, route: p.route, build: () => structuredClone(root) };
  });
  const skipped = await applyTemplate({ id: "import", name: site.name, kind: host, hint: "", theme, pages }, withTheme, `Imported ${host}`);
  // Site details, where the project has none yet.
  const s = useProject.getState().project.settings;
  const favicon = site.favicon ? files.get(site.favicon) : "";
  useProject.getState().updateSettings({
    ...(!s.siteTitle && site.siteTitle ? { siteTitle: site.siteTitle.slice(0, 120) } : {}),
    ...(!s.description && site.description ? { description: site.description.slice(0, 300) } : {}),
    ...(!s.favicon && favicon ? { favicon } : {}),
  });
  const notes = [...site.notes];
  if (skipped.length) notes.push(`${skipped.join(", ")} wasn't added: a page you made yourself already uses that address.`);
  return notes;
}

export function ImportDialog({ onClose, initialUrl = "", autoStart = false }: { onClose: () => void; initialUrl?: string; autoStart?: boolean }) {
  const [url, setUrl] = useState(initialUrl);
  const [maxPages, setMaxPages] = useState(20);
  const [withTheme, setWithTheme] = useState(true);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const abort = useRef<AbortController | null>(null);
  const running = !!progress && ["pages", "files", "apply"].includes(progress.step);

  const start = async () => {
    const ctrl = new AbortController();
    abort.current = ctrl;
    const p: Progress = { step: "pages", text: "Starting…", pages: [], skipped: 0 };
    setProgress({ ...p });
    setNotes([]);
    try {
      const site = await readSite(url, maxPages, ctrl.signal, (e) => {
        if (e.type === "status") p.text = e.text;
        if (e.type === "page") {
          p.pages.push(e.url);
          p.text = `Read ${e.n} ${e.n === 1 ? "page" : "pages"}${e.queued ? `, ${e.queued} more found` : ""}…`;
        }
        if (e.type === "skip") p.skipped++;
        setProgress({ ...p, pages: [...p.pages] });
      });
      if (!site.pages.length) throw new Error("No pages could be read from that site.");
      p.step = "files";
      p.text = "Copying pictures into the project…";
      p.files = [0, site.files.length];
      setProgress({ ...p });
      const list = [...site.files, ...(site.favicon ? [site.favicon] : [])];
      const files = await copyFiles(list, ctrl.signal, (n) => setProgress({ ...p, text: "Copying pictures into the project…", files: [n, list.length] }));
      if (ctrl.signal.aborted) return;
      p.step = "apply";
      p.text = "Adding the pages…";
      setProgress({ ...p });
      const extra = await applySite(site, files, withTheme);
      const failed = site.files.filter((f) => !files.get(f)).length;
      if (failed) extra.push(`${failed} ${failed === 1 ? "picture" : "pictures"} couldn't be copied and show an empty box: add them by hand.`);
      if (p.skipped) extra.push(`${p.skipped} ${p.skipped === 1 ? "page" : "pages"} couldn't be opened and ${p.skipped === 1 ? "was" : "were"} skipped.`);
      setNotes(extra);
      setProgress({ ...p, step: "done", text: `Imported ${site.pages.length} ${site.pages.length === 1 ? "page" : "pages"} and ${site.files.length - failed} pictures and videos.` });
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setProgress({ ...p, step: "error", text: (e as Error).message });
    }
  };

  // Opened from "New project → Import a website": begin straight away.
  const started = useRef(false);
  useEffect(() => {
    if (autoStart && initialUrl && !started.current) {
      started.current = true;
      void start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => {
    abort.current?.abort();
    onClose();
  };

  return (
    <Dialog title="Import a website" onClose={close}>
      <form
        className="sb-stack sb-import"
        onSubmit={(e) => {
          e.preventDefault();
          if (!running && url.trim()) void start();
        }}
      >
        {!progress || progress.step === "error" ? (
          <>
            <p className="sb-dialog-text">
              Paste the address of a live site. Every page it links to (and its sitemap) is read the way a browser shows it, whatever it was built with, and becomes a page here with its text,
              pictures, buttons, links, colours and fonts. Animations and forms aren&apos;t copied.
            </p>
            <label className="sb-field">
              <span>Website address</span>
              <input type="text" inputMode="url" placeholder="clientsite.com" value={url} onChange={(e) => setUrl(e.target.value)} required autoFocus />
            </label>
            <label className="sb-field">
              <span>Pages to import, at most</span>
              <select value={maxPages} onChange={(e) => setMaxPages(Number(e.target.value))}>
                {PAGE_LIMITS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label className="sb-check">
              <input type="checkbox" checked={withTheme} onChange={(e) => setWithTheme(e.target.checked)} />
              <span>Use its colours and fonts for the whole site</span>
            </label>
            <p className="sb-hint">
              Only import sites your client owns or has given you permission to use. The import replaces an earlier import or template on this project; pages you made yourself stay.
            </p>
            {progress?.step === "error" && (
              <p className="sb-error" role="alert">
                {progress.text}
              </p>
            )}
          </>
        ) : (
          <div className="sb-import-progress" role="status" aria-live="polite">
            <strong>{progress.text}</strong>
            {progress.files && progress.step === "files" && <progress max={progress.files[1] || 1} value={progress.files[0]} />}
            {progress.step === "pages" && <progress />}
            {progress.pages.length > 0 && (
              <ul className="sb-import-pages">
                {progress.pages.slice(-8).map((u) => (
                  <li key={u}>{shortUrl(u)}</li>
                ))}
              </ul>
            )}
            {notes.length > 0 && (
              <ul className="sb-import-notes">
                {notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <div className="sb-dialog-foot">
          {progress?.step === "done" ? (
            <button type="button" className="sb-btn sb-btn--primary" onClick={close}>
              Done
            </button>
          ) : (
            <>
              <button type="button" className="sb-btn" onClick={close}>
                {running ? "Stop" : "Cancel"}
              </button>
              {!running && (
                <button type="submit" className="sb-btn sb-btn--primary" disabled={!url.trim()}>
                  Import
                </button>
              )}
            </>
          )}
        </div>
      </form>
    </Dialog>
  );
}

const shortUrl = (u: string) => {
  try {
    const x = new URL(u);
    return x.pathname === "/" ? x.hostname : x.pathname;
  } catch {
    return u;
  }
};

/** Top bar button. */
export function ImportSwitch() {
  const readOnly = useEditor((s) => s.readOnly);
  const [open, setOpen] = useState(false);
  if (readOnly) return null;
  return (
    <>
      <button className="sb-bar-btn" title="Import the pages of a live website" onClick={() => setOpen(true)}>
        <Icon name="download" size={13} />
        Import
      </button>
      {open && createPortal(<ImportDialog onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

/** A new project made with "Import a website" opens with ?import=<address>: the import starts on its own. */
export function ImportFromLink() {
  const [url, setUrl] = useState<string | null>(null);
  const readOnly = useEditor((s) => s.readOnly);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const u = params.get("import");
    if (!u) return;
    params.delete("import");
    const rest = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (rest ? `?${rest}` : "") + window.location.hash);
    setUrl(u);
  }, []);
  if (!url || readOnly) return null;
  return createPortal(<ImportDialog initialUrl={url} autoStart onClose={() => setUrl(null)} />, document.body);
}
