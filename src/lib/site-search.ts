import type { CSSProperties } from "react";
import type { Entry } from "@/site/search";
import type { SearchSettings } from "@/site/SiteSearch";
import { isIn, categoriesIn } from "@/site/categories";
import { isLocked } from "./access";
import { linksIn } from "./anchors";
import { parseArticle } from "./article";
import { cmsAddresses, sortItems, summaryField, titleField } from "./cms-pages";
import { fillRoute, fillVars, pageCollection, routeParam } from "./data/app";
import { pageName } from "./pages";
import { isRich, type CmsCollection, type CmsField, type CmsItem, type Project } from "./project";
import { plainText } from "./richtext";
import type { Block, Breakpoint, Page } from "./schema";
import { pageSeoFields, siteName } from "./seo";
import { boxStyle, num, str, styleOf, textStyle } from "./styles";
import type { SiteTheme } from "./theme";
import { flatten, hiddenAt } from "./tree";
import { slides, textItems } from "./widgets";
import { siteWords } from "./words";

/**
 * Site search for visitors: src/site/SiteSearch.tsx draws it in the editor and the export, src/site/search.ts finds things.
 * `searchEntries` lists what can be found. The export writes that list to public/search.json, so searching costs nothing
 * to run and needs no database. That file is public: only what visitors can already see on open pages goes in it.
 */

// ---------- The block ----------

const WORDS: Record<string, { label: string; hint: string; none: string; count: string; failed: string }> = {
  en: { label: "Search", hint: "What are you looking for?", none: "Nothing found for “{q}”", count: "Results: {n}", failed: "Search isn't working right now. Please try again." },
  sr: { label: "Pretraga", hint: "Šta tražite?", none: "Nema rezultata za „{q}”", count: "Rezultati: {n}", failed: "Pretraga trenutno ne radi. Pokušajte ponovo." },
  "sr-Cyrl": { label: "Претрага", hint: "Шта тражите?", none: "Нема резултата за „{q}”", count: "Резултати: {n}", failed: "Претрага тренутно не ради. Покушајте поново." },
  de: { label: "Suche", hint: "Wonach suchen Sie?", none: "Nichts gefunden für „{q}“", count: "Ergebnisse: {n}", failed: "Die Suche funktioniert gerade nicht. Bitte versuchen Sie es erneut." },
  fr: { label: "Rechercher", hint: "Que cherchez-vous ?", none: "Aucun résultat pour « {q} »", count: "Résultats : {n}", failed: "La recherche ne fonctionne pas pour le moment. Veuillez réessayer." },
  es: { label: "Buscar", hint: "¿Qué busca?", none: "No hay resultados para «{q}»", count: "Resultados: {n}", failed: "La búsqueda no funciona en este momento. Inténtelo de nuevo." },
  it: { label: "Cerca", hint: "Che cosa cerca?", none: "Nessun risultato per «{q}»", count: "Risultati: {n}", failed: "La ricerca non funziona al momento. Riprova." },
};

/** What a search leaves out, as kept on the block: "pages" and ids of collections. New collections are searched. */
export const PAGES = "pages";
export const skipped = (b: Block): string[] => (Array.isArray(b.props.skip) ? b.props.skip.filter((x): x is string => typeof x === "string") : []);

export const searchLook = (b: Block): SearchSettings["look"] => (b.props.look === "icon" || b.props.look === "word" ? b.props.look : "field");

export function searchSettings(b: Block, project: Pick<Project, "settings" | "collections">): SearchSettings {
  const { language } = project.settings;
  const { label, hint, ...words } = WORDS[language] ?? WORDS.en;
  return {
    look: searchLook(b),
    label: str(b.props.label).trim() || label,
    hint: str(b.props.hint).trim() || hint,
    words: { close: siteWords(language).close, ...words },
    skip: skipped(b).flatMap((id) => (id === PAGES ? [""] : project.collections.filter((c) => c.id === id).map((c) => c.slug))),
    pictures: b.props.pictures !== false,
  };
}

export function searchStyle(b: Block, theme: SiteTheme): CSSProperties {
  const s = styleOf(b);
  return { "--ss": `${num(b.props.size, 22)}px`, ...boxStyle(s, theme), ...textStyle(s, false) } as CSSProperties;
}

// ---------- What can be found ----------

const SIZES: Breakpoint[] = ["desktop", "tablet", "mobile"];
/** Shown to every visitor on some screen, without having to do anything on the site first. */
const isShown = (b: Block) => !b.hidden && !b.visibility?.when && !SIZES.every((bp) => hiddenAt(b, bp));
const shown = (b: Block): Block[] => (isShown(b) ? [b, ...b.children.flatMap(shown)] : []);

const line = (s: string) => s.replace(/\s+/g, " ").trim();
const linesOf = (s: string) => s.split("\n").map(line).filter(Boolean);
/** A menu written as text: only links. */
const onlyLinks = (s: string) => /\]\(/.test(s) && !/[\p{L}\p{N}]/u.test(s.replace(/\[[^\]]*\]\([^)]*\)/g, ""));

/** The words of one block, as lines. Buttons and menus are left out: they only name other pages. */
function wordsIn(b: Block): string[] {
  const rich = (s: unknown) => (onlyLinks(str(s)) ? [] : linesOf(plainText(str(s))));
  switch (b.type) {
    case "heading":
    case "text":
      return rich(b.props.text);
    case "tabs":
    case "accordion":
    case "story":
      return textItems(b).flatMap((x) => [...linesOf(x.title), ...rich(x.text)]);
    case "carousel":
      return slides(b).flatMap((x) => linesOf(x.caption));
    case "photoGallery":
      return (Array.isArray(b.props.photos) ? b.props.photos : []).flatMap((p) => linesOf(str(p?.caption)));
    default:
      return [];
  }
}

const articleLines = (text: string) => parseArticle(text).flatMap((x) => ("runs" in x ? [x.runs] : "items" in x ? x.items : []).flatMap((runs) => linesOf(runs.map((r) => r.t).join(""))));

/** A box with a picture and a title of its own, like a product in a grid: found by itself instead of as part of its page. */
function cardIn(b: Block): { title: Block; picture: string } | null {
  if (b.type !== "stack" && b.type !== "card") return null;
  const all = shown(b);
  const title = all.find((x) => x.type === "heading" && line(plainText(str(x.props.text))));
  const picture = all.find((x) => x.type === "image" && str(x.props.src));
  // Two titles: more than one thing.
  return title && picture && all.filter((x) => x.type === "image").length === 1 ? { title, picture: str(picture.props.src) } : null;
}

type Options = {
  /** The address a small copy of a picture loads from; null when there is none. */
  picture: (src: string) => string | null;
};

/** Everything visitors can find, the home page first. */
export function searchEntries(pages: Page[], project: Project, { picture }: Options): Entry[] {
  const open = pages.filter((p) => !isLocked(p) && !pageSeoFields(p.root).noindex).sort((a, b) => Number(b.route === "/") - Number(a.route === "/"));
  const blocks = new Map(open.map((p) => [p, shown(p.root)]));
  return [...pageEntries(open, project, picture), ...project.collections.flatMap((c) => itemEntries(c, open, blocks, picture))];
}

function pageEntries(open: Page[], project: Project, picture: Options["picture"]): Entry[] {
  const values = Object.fromEntries(project.variables.map((v) => [v.name, v.value]));
  const say = (lines: string[]) => lines.map((l) => fillVars(l, values));
  // A menu bar or footer is on every page; it counts on the first one only.
  const seen = new Set<string>();
  return open.filter((p) => !routeParam(p.route)).flatMap((p): Entry[] => {
    const cards: Entry[] = [];
    const title = p.route === "/" ? siteName(project.settings) || pageName(p) : pageName(p);
    const read = (b: Block): string[] => {
      if (!isShown(b)) return [];
      const card = cardIn(b);
      if (!card) return [...wordsIn(b), ...b.children.flatMap(read)];
      const name = say([line(plainText(str(card.title.props.text)))])[0];
      const own = flatten(b).flatMap(linksIn).find((h) => /^\/(?!\/)./.test(h));
      const src = picture(card.picture);
      const text = say(shown(b).filter((x) => x !== card.title).flatMap(wordsIn)).join("\n");
      cards.push({ title: name, href: own ?? p.route, kind: title, ...(src ? { picture: src } : {}), ...(text ? { text } : {}), ...(own ? {} : { part: true }) });
      return [];
    };
    const text = p.root.children.flatMap((b) => {
      const before = cards.length;
      const lines = read(b);
      const all = JSON.stringify([lines, cards.slice(before).map((c) => [c.title, c.text])]);
      if (seen.has(all)) {
        cards.length = before;
        return [];
      }
      seen.add(all);
      return say(lines).filter((l) => l !== title);
    });
    const { description } = pageSeoFields(p.root);
    return [{ title, href: p.route, ...(description ? { summary: line(description) } : {}), ...(text.length ? { text: text.join("\n") } : {}) }, ...cards];
  });
}

/** A collection's published items: at their own page, else at the first list that shows them. */
function itemEntries(col: CmsCollection, open: Page[], blocks: Map<Page, Block[]>, picture: Options["picture"]): Entry[] {
  const items = col.items.filter((i) => i.status === "published");
  const lists = open.flatMap((p) => blocks.get(p)!.filter((b) => b.type === "collection" && b.props.collectionId === col.id).map((b) => ({ p, b })));
  const own = open.find((p) => pageCollection(p.route, p.root.props.rowCollection) === col.id);

  // A field nobody shows (a note, a purchase price) must not get out through the search.
  const used = new Set<string>();
  for (const { b } of lists) for (const key of ["titleField", "textField", "imageField", "tagField", "filterField"]) used.add(str(b.props[key]));
  for (const p of open)
    if (pageCollection(p.route, p.root.props.rowCollection) === col.id)
      for (const b of blocks.get(p)!) for (const x of b.bindings) if (x.source === "cms" && x.path.startsWith("row.")) used.add(x.path.slice(4));
  const isUsed = (f: CmsField | undefined) => !!f && used.has(f.id);
  const title = [titleField(col), ...lists.map(({ b }) => col.fields.find((f) => f.id === b.props.titleField))].find(isUsed);
  const summary = summaryField(col);
  const cover = col.fields.find((f) => f.type === "image" && isUsed(f));
  const others = col.fields.filter((f) => isUsed(f) && f !== title && f !== summary && ["text", "textarea", "number"].includes(f.type));

  const at = own ? cmsAddresses(col) : null;
  const entry = (i: CmsItem, href: string): Entry[] => {
    const name = line(String((title && i.data[title.id]) ?? ""));
    if (!name) return [];
    const words = (f: CmsField) => (isRich(f) ? articleLines(str(i.data[f.id])) : linesOf(String(i.data[f.id] ?? "")));
    const about = isUsed(summary) && !isRich(summary!) ? words(summary!).join(" ") : "";
    const text = [...others, ...(isUsed(summary) && isRich(summary!) ? [summary!] : [])].flatMap(words).join("\n");
    const src = cover && str(i.data[cover.id]) ? picture(str(i.data[cover.id])) : null;
    return [{ s: col.slug, title: name, href, kind: line(col.name), ...(about ? { summary: about } : {}), ...(src ? { picture: src } : {}), ...(text ? { text } : {}), ...(own ? {} : { part: true }) }];
  };
  if (own) return items.flatMap((i) => entry(i, fillRoute(own.route, at!.get(i.id))));

  const found = new Map<string, string>();
  for (const { p, b } of lists) {
    if (routeParam(p.route)) continue;
    for (const [id, href] of listed(items, b, p.route)) if (!found.has(id)) found.set(id, href);
  }
  return items.flatMap((i) => (found.has(i.id) ? entry(i, found.get(i.id)!) : []));
}

/** Where each item a list shows can be seen. Past "Max items", a filter can still bring one up: its link picks the category. */
function listed(items: CmsItem[], b: Block, route: string): Map<string, string> {
  const sort = str(b.props.sortField);
  const all = sort ? sortItems(items, (i) => i.data[sort], b.props.sortDesc !== false) : items;
  const limit = Math.max(1, Math.round(num(b.props.limit, 6)));
  const out = new Map(all.slice(0, limit).map((i) => [i.id, route]));
  const filter = str(b.props.filterField);
  if (!filter) return out;
  const of = (i: CmsItem) => String(i.data[filter] ?? "");
  for (const i of all.slice(limit)) {
    const category = categoriesIn(of(i)).find((c) => all.filter((x) => isIn(of(x), c)).indexOf(i) < limit);
    if (category) out.set(i.id, `${route}?filter=${encodeURIComponent(category)}`);
  }
  return out;
}

export const SEARCH_CSS = `[data-search] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6em;
  box-sizing: border-box;
  min-width: 44px;
  min-height: 44px;
  max-width: 100%;
  margin: 0;
  padding: 0 10px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--fg);
  font-family: var(--site-font-body);
  font-size: calc(var(--site-base) * 0.95);
  font-weight: 500;
  line-height: 1.2;
  text-align: start;
  cursor: pointer;
}
[data-search="field"] {
  width: 100%;
  justify-content: flex-start;
  padding: 0 16px;
  border: 1px solid color-mix(in srgb, var(--fg) 45%, transparent);
  border-radius: var(--site-radius);
  font-weight: 400;
}
[data-search] > span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
[data-search] > svg,
.site-search form svg {
  flex: none;
  width: var(--ss, 22px);
  height: var(--ss, 22px);
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}
[data-search]:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
@media (hover: hover) {
  [data-search="field"]:hover {
    border-color: currentColor;
  }
}
.site-search {
  container-type: inline-size;
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: hidden;
  background: rgb(0 0 0 / 0.5);
  color: var(--site-text);
  font-family: var(--site-font-body);
  font-size: var(--site-base);
  font-weight: 400;
  line-height: 1.45;
  letter-spacing: normal;
  text-transform: none;
  text-align: start;
}
.site-search::backdrop {
  background: transparent;
}
.site-search-panel {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  max-height: 100%;
  background: var(--site-background);
}
@container (min-width: 700px) {
  .site-search-panel {
    width: 640px;
    max-height: 80%;
    margin: 9vh auto 0;
    border-radius: min(var(--site-radius), 20px);
    box-shadow: 0 24px 64px rgb(0 0 0 / 0.3);
  }
}
.site-search form {
  display: flex;
  flex: none;
  align-items: center;
  gap: 12px;
  margin: 0;
  padding: 8px 8px 8px 20px;
}
.site-search input {
  flex: 1;
  min-width: 0;
  height: 52px;
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  appearance: none;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: max(18px, 1.1em);
}
.site-search input::placeholder {
  color: inherit;
  opacity: 0.65;
}
.site-search input::-webkit-search-cancel-button {
  display: none;
}
.site-search form button {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.site-search [role="status"] {
  flex: none;
  margin: 0;
  padding: 0 20px 8px;
  font-size: 0.85em;
  opacity: 0.75;
}
.site-search [role="status"]:empty {
  display: none;
}
.site-search [role="status"][data-empty] {
  padding: 12px 20px 28px;
  font-size: 1em;
  overflow-wrap: anywhere;
}
.site-search ul {
  margin: 0;
  padding: 0 8px 8px;
  overflow: auto;
  overscroll-behavior: contain;
  list-style: none;
}
.site-search ul:empty {
  display: none;
}
.site-search li {
  margin: 0;
}
.site-search li a {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 12px;
  border-radius: max(4px, min(var(--site-radius), 20px) - 8px);
  color: inherit;
  text-decoration: none;
}
.site-search li a:is(:hover, :focus-visible) {
  background: color-mix(in srgb, var(--site-text) 9%, transparent);
}
.site-search :is(li a, form button):focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}
.site-search img {
  flex: none;
  width: 64px;
  height: 64px;
  border-radius: min(var(--site-radius), 8px);
  object-fit: cover;
}
.site-search a > span {
  min-width: 0;
  overflow-wrap: anywhere;
}
.site-search a > span > * {
  display: block;
}
.site-search small {
  font-size: 0.8em;
  opacity: 0.75;
}
.site-search strong {
  font-weight: 600;
}
.site-search strong + span {
  font-size: 0.9em;
  opacity: 0.8;
}
.site-search mark {
  background: transparent;
  color: inherit;
  font-weight: 700;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.15em;
}
@media (prefers-reduced-motion: no-preference) {
  .site-search[open] {
    animation: site-search-fade 160ms ease-out;
  }
  .site-search[open] .site-search-panel {
    animation: site-search-in 200ms ease-out;
  }
}
@keyframes site-search-fade {
  from {
    opacity: 0;
  }
}
@keyframes site-search-in {
  from {
    transform: translateY(-12px);
  }
}`;
