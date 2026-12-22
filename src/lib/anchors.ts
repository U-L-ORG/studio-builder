import type { Block, Page } from "./schema";
import { clickAction, matchRoute } from "./data/app";
import { isDropdown } from "./dropdown";
import { plainText } from "./richtext";
import { autoLabels, flatten } from "./tree";

/**
 * Links to a section: "/about#team" opens About and scrolls to its Team section.
 * A section's name in links is its own `anchor` prop, else it is made from its layer name or first
 * heading. Picking a section in a link field stores the name, so later text edits don't break the link.
 */

export type Anchor = { id: string; name: string; label: string; /** Set on the section itself, not derived. */ own: boolean };

/** Used by the browser ("top") or the site itself. */
const RESERVED = new Set(["top", "cookie-settings"]);

/** "Our Team!" → "our-team". Letters of any alphabet stay. */
export const cleanAnchor = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/** Every section of a page with its name in links; no two are the same. */
export function sectionAnchors(root: Block): Map<string, Anchor> {
  const sections = flatten(root).filter((b) => b.type === "section");
  const labels = autoLabels(root, (t) => (t === "section" ? "Section" : t));
  const taken = new Set(RESERVED);
  const free = (base: string) => {
    let name = base;
    for (let i = 2; taken.has(name); i++) name = `${base}-${i}`;
    taken.add(name);
    return name;
  };
  const heading = (b: Block) => {
    const h = flatten(b).find((x) => x.type === "heading" && typeof x.props.text === "string" && x.props.text.trim());
    return h ? plainText(h.props.text as string).replace(/\s+/g, " ").trim() : "";
  };
  const own = (b: Block) => (typeof b.props.anchor === "string" ? cleanAnchor(b.props.anchor) : "");
  const names = new Map<string, string>();
  // Names someone chose come first; the made-up ones work around them.
  for (const b of sections) if (own(b)) names.set(b.id, free(own(b)));
  const out = new Map<string, Anchor>();
  for (const b of sections) {
    const title = b.name || heading(b);
    const label = title || labels.get(b.id)!;
    const name = names.get(b.id) ?? free(cleanAnchor(title.slice(0, 40)) || cleanAnchor(labels.get(b.id)!));
    out.set(b.id, { id: b.id, name, label: label.length > 48 ? `${label.slice(0, 47)}…` : label, own: names.has(b.id) });
  }
  return out;
}

/** A link inside the site, cut into its page address ("" = this page) and section name; null for anything else. */
export function siteLink(href: string): { path: string; hash: string } | null {
  const m = /^(\/(?!\/)[^?#]*)?(?:\?[^#]*)?(?:#(.*))?$/.exec(href.trim());
  if (!m) return null;
  let hash = m[2] ?? "";
  try {
    hash = decodeURIComponent(hash);
  } catch {
    // A stray % stays as typed.
  }
  return { path: (m[1] ?? "").replace(/(.)\/$/, "$1"), hash };
}

const RICH_LINK = /(\]\()([^()\s]+)(\))/g;
const isHref = (key: string) => /href$/i.test(key);

/** Runs `fn` over every link in a block's own settings: link fields, and [text](link) in its texts and list items. */
function mapLinks(props: Record<string, unknown>, fn: (href: string) => string): Record<string, unknown> {
  const walk = (v: unknown, key: string): unknown => {
    if (typeof v === "string") {
      if (isHref(key)) return fn(v);
      return key === "code" ? v : v.replace(RICH_LINK, (_, a: string, href: string, z: string) => a + fn(href) + z);
    }
    if (Array.isArray(v)) {
      const next = v.map((x) => walk(x, key));
      return next.some((x, i) => x !== v[i]) ? next : v;
    }
    if (v && typeof v === "object") return walkAll(v as Record<string, unknown>);
    return v;
  };
  const walkAll = (o: Record<string, unknown>) => {
    let next = o;
    for (const [k, v] of Object.entries(o)) {
      const w = walk(v, k);
      if (w !== v) next = { ...next, [k]: w };
    }
    return next;
  };
  return walkAll(props);
}

/** The links a block shows. A button uses its options only as a dropdown, and its link only when that is what a click opens. */
export function linksIn(b: Block): string[] {
  const out: string[] = [];
  const { href: _, options: _o, ...rest } = b.props;
  const { options: _p, ...own } = b.props;
  const shown = b.type !== "button" ? b.props : isDropdown(b) ? { ...rest, options: b.props.options } : clickAction(b).kind === "link" ? own : rest;
  mapLinks(shown, (h) => (out.push(h), h));
  return out;
}

/** The page after giving a section another name in links; this page's links to it follow. "" = automatic. */
export function renameAnchor(root: Block, route: string, id: string, raw: string): Block {
  const anchor = cleanAnchor(raw);
  const names = (r: Block) => new Map([...sectionAnchors(r)].map(([k, a]) => [k, a.name]));
  const before = names(root);
  if (!before.has(id)) return root;
  const set = (b: Block): Block => (b.id === id ? { ...b, props: { ...b.props, anchor } } : b.children.length ? { ...b, children: b.children.map(set) } : b);
  const next = set(root);
  const after = names(next);
  const changed = new Map([...before].filter(([k, n]) => after.get(k) !== n).map(([k, n]) => [n, after.get(k)!]));
  if (!changed.size) return next;
  const relink = (href: string) => {
    const l = siteLink(href);
    const to = l && l.hash && (l.path === "" || l.path === route) ? changed.get(l.hash) : undefined;
    return to ? href.trim().replace(/#.*$/, `#${to}`) : href;
  };
  const walk = (b: Block): Block => {
    const props = mapLinks(b.props, relink);
    const children = b.children.map(walk);
    return props === b.props && children.every((c, i) => c === b.children[i]) ? b : { ...b, props, children };
  };
  return walk(next);
}

/** The page an address opens: a fixed address first, then a page whose address takes a value. */
export const pageAt = <P extends { route: string }>(pages: readonly P[], path: string): P | undefined =>
  pages.find((p) => p.route === path) ?? pages.find((p) => matchRoute(p.route, path) !== null);

/**
 * Where a link's #section leads, from page `from`: the section, "missing" when the page has none by
 * that name, or null when the link has no section, or leads elsewhere.
 */
export function linkedSection(href: string, from: Page, pages: readonly Page[], anchors: (p: Page) => Map<string, Anchor>): { page: Page; id: string } | "missing" | null {
  const l = siteLink(href);
  if (!l || !l.hash || RESERVED.has(l.hash)) return null;
  const page = l.path === "" ? from : pageAt(pages, l.path);
  if (!page) return null;
  for (const a of anchors(page).values()) if (a.name === l.hash) return { page, id: a.id };
  // An id written in the page's own embed code counts too.
  const inCode = flatten(page.root).some((b) => b.type === "embed" && typeof b.props.code === "string" && [...b.props.code.matchAll(/\bid\s*=\s*["']?([^"'\s>]+)/gi)].some((m) => m[1] === l.hash));
  return inCode ? null : "missing";
}
