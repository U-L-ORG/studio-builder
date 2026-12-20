import type { CSSProperties } from "react";
import type { Block } from "./schema";
import { embedUrl } from "./styles";

/**
 * The Embed block: a link shown in a frame (maps, booking widgets, forms, players), or pasted HTML.
 * Pasted HTML runs in a sandboxed frame with no access to the page by default. In the editor it always does,
 * so code can never reach the builder or the signed-in session.
 */
export type Embed =
  | { kind: "url"; src: string; title: string }
  | { kind: "html"; html: string; isolated: boolean; title: string };

/** What a frame of pasted code may do: run scripts, send forms, open links in a new tab. Never same-origin. */
export const EMBED_SANDBOX = "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation";
/** Permissions a linked frame may ask for. */
export const EMBED_ALLOW = "fullscreen; clipboard-write; encrypted-media; picture-in-picture; geolocation";

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/**
 * The frame address for what was pasted in the link box: an https address, a protocol-relative one,
 * a YouTube or Vimeo page, or a whole <iframe> code (its src is used). Anything else is refused.
 */
export function embedSrc(raw: unknown): string | null {
  let s = text(raw);
  if (!s) return null;
  const tag = s.match(/<iframe\b[^>]*\bsrc\s*=\s*(["'])(.*?)\1/i);
  if (tag) s = tag[2].replace(/&amp;/g, "&").trim();
  if (s.startsWith("//")) s = `https:${s}`;
  const player = embedUrl(s);
  if (player) return player;
  try {
    const u = new URL(s);
    return u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

/** The block's embed, or null while it has nothing (or nothing usable) to show. */
export function embedOf(b: Block): Embed | null {
  const title = text(b.props.title) || "Embedded content";
  if (b.props.mode === "html") {
    const html = typeof b.props.code === "string" ? b.props.code : "";
    return html.trim() ? { kind: "html", html, isolated: b.props.isolated !== false, title } : null;
  }
  const src = embedSrc(b.props.url);
  return src ? { kind: "url", src, title } : null;
}

/** The document of a frame of pasted code: no margins, links open in a new tab. */
export function embedDoc(html: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base target="_blank"><style>html,body{margin:0;min-height:100%}body{font-family:system-ui,sans-serif}</style></head><body>${html}</body></html>`;
}

/** The block's box: fills its area on squares, else takes its height. */
export function embedShellStyle(b: Block, fill: boolean): CSSProperties {
  const h = typeof b.props.height === "number" ? b.props.height : 400;
  return { position: "relative", width: "100%", ...(fill ? { height: "100%", minHeight: 80 } : { height: h }), overflow: "hidden" };
}

export const embedFrameStyle: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, display: "block", background: "transparent" };
/** Code that runs on the page itself fills the box and scrolls if it is taller. */
export const embedInlineStyle: CSSProperties = { width: "100%", height: "100%", overflow: "auto" };
