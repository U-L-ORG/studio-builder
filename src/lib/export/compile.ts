import type { CSSProperties } from "react";
import type { Block, Breakpoint, Page } from "../schema";
import { formFields, tableColumns, tableQuery } from "../data/blocks";
import { humanize } from "../data/types";
import { pageName } from "../pages";
import { parseRich, safeLink } from "../richtext";
import { canStagger, clipOf } from "../motion/model";
import { PLAYER_SOURCE, loadCss, waitCss } from "./motion";
import { DATA_LIB, FORM_COMPONENT, ROW_COMPONENT, TABLE_COMPONENT } from "./data-components";
import { boundColumn, clickAction, matchRoute, pageRecord, routeFolder, routeParam, submitAction, type PageRecord } from "../data/app";
import type { CmsCollection, Project } from "../project";
import { slugify } from "../project";
import { isCellParent, layoutCells, sectionFrame, sectionRows } from "../cells";
import {
  PAGE_MARGIN,
  boxStyle,
  buttonStyle,
  cellPlacement,
  collectionStyles,
  containerStyle,
  dividerStyle,
  embedQuery,
  embedUrl,
  fills,
  fontsInTree,
  formStyles,
  pageGridStyle,
  headingLevel,
  headingStyle,
  imageFrameStyle,
  imagePlaceholderStyle,
  imgStyle,
  iframeStyle,
  num,
  paragraphStyle,
  pinStyle,
  sectionGrid,
  spacerStyle,
  spanPlacement,
  str,
  styleOf,
  tableStyles,
  textStyle,
  videoShellStyle,
  videoStyle,
} from "../styles";
import { googleFontsHref, themeVars } from "../theme";

/**
 * Compiles the page tree into a plain Next.js (App Router) project.
 * Styles come from lib/styles, the same functions the editor renders with,
 * turned into one CSS class per block with tablet and mobile media queries.
 * No editor code ships: the export has no dependencies beyond Next and React.
 */

export type ExportInput = {
  /** Every page; the one at "/" is the home page. */
  pages: Page[];
  project: Project;
  /** Public path for an uploaded file ("asset:<id>" → "/assets/<id>.png"), or null if it can't be exported. */
  assetPath: (ref: string) => string | null;
};

export type ExportResult = {
  files: Record<string, string>;
  /** Uploaded files the export refers to, as "asset:<id>". */
  usedAssets: string[];
  /** Things the export could not include, shown to the person exporting. */
  warnings: string[];
};

const BPS: Breakpoint[] = ["desktop", "tablet", "mobile"];
/** Media queries: the canvas devices are 1440, 820 and 390 px wide. */
const MEDIA: Record<Breakpoint, string | null> = { desktop: null, tablet: "(max-width: 1100px)", mobile: "(max-width: 640px)" };

const UNITLESS = new Set(["lineHeight", "fontWeight", "opacity", "zIndex", "flex", "flexGrow", "flexShrink", "order", "aspectRatio"]);

/** CSS declarations from a style object. Values are cleaned so user text can't break out of the rule. */
function decls(style: CSSProperties | Record<string, unknown>): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(style)) {
    if (v === undefined || v === null || v === "" || v === false) continue;
    const prop = k.startsWith("--") ? k : k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
    const value = typeof v === "number" && !UNITLESS.has(k) && !k.startsWith("--") ? `${v}px` : String(v);
    out.set(prop, value.replace(/[;{}<>]/g, ""));
  }
  return out;
}

/** Collects one rule per selector per breakpoint, and writes only what changes on smaller screens. */
class Sheet {
  private rules = new Map<string, Record<Breakpoint, Map<string, string>>>();

  add(selector: string, per: (bp: Breakpoint) => CSSProperties | Record<string, unknown>) {
    this.rules.set(selector, { desktop: decls(per("desktop")), tablet: decls(per("tablet")), mobile: decls(per("mobile")) });
  }

  toString(): string {
    const blocks: Record<Breakpoint, string[]> = { desktop: [], tablet: [], mobile: [] };
    for (const [sel, per] of this.rules) {
      let prev = new Map<string, string>();
      for (const bp of BPS) {
        const cur = per[bp];
        const lines: string[] = [];
        for (const [p, v] of cur) if (prev.get(p) !== v) lines.push(`  ${p}: ${v};`);
        for (const p of prev.keys()) if (!cur.has(p)) lines.push(`  ${p}: unset;`);
        if (lines.length) blocks[bp].push(`${sel} {\n${lines.join("\n")}\n}`);
        prev = cur;
      }
    }
    let css = blocks.desktop.join("\n\n");
    for (const bp of ["tablet", "mobile"] as const) {
      if (!blocks[bp].length) continue;
      const body = blocks[bp].map((r) => r.replace(/^/gm, "  ")).join("\n\n");
      css += `\n\n@media ${MEDIA[bp]} {\n${body}\n}`;
    }
    return css;
  }
}

const cls = (b: Block) => `b-${b.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
const js = (s: string) => JSON.stringify(s);
const indent = (s: string, n: number) => s.replace(/^(?=.)/gm, " ".repeat(n));

/** Links that could run script are dropped. */
function safeHref(v: unknown): string {
  return safeLink(str(v, "#")) ?? "#";
}

/** Formatted text as JSX. Links are checked against the site's pages. */
function rich(text: string, ctx: Ctx): string {
  return parseRich(text)
    .map((r) => {
      let el = `{${js(r.t)}}`;
      if (r.i) el = `<em>${el}</em>`;
      if (r.b) el = `<strong>${el}</strong>`;
      if (!r.href) return el;
      checkLink(r.href, ctx);
      return `<a href={${js(r.href)}}>${el}</a>`;
    })
    .join("");
}

/** Warn about links to pages that don't exist. */
function checkLink(href: string, ctx: Ctx) {
  const path = href.replace(/[?#].*$/, "").replace(/(.)\/$/, "$1");
  if (/^\/(?!\/)/.test(path) && !ctx.routes.has(path) && ![...ctx.routes].some((r) => matchRoute(r, path) !== null)) ctx.warnings.push(`“${ctx.page}” links to ${path}, which isn't a page in this project.`);
}

type Ctx = {
  sheet: Sheet;
  project: Project;
  assetPath: ExportInput["assetPath"];
  used: Set<string>;
  warnings: string[];
  imports: Map<string, string>;
  needsVideo: boolean;
  needsTable: boolean;
  needsForm: boolean;
  /** Components from components/Row this page uses (Field, RowLink, ...). */
  rowParts: Set<string>;
  /** The open page's row, when it is a detail page. */
  record: PageRecord | null;
  routes: Set<string>;
  /** Page id → address, for actions. */
  pageRoutes: Map<string, string>;
  /** Animations: CSS for all pages, and what this page's player starts. */
  motionCss: Map<string, string>;
  motion: { el: string; targets: string; clip: unknown }[];
  /** Name of the page being written, for warnings. */
  page: string;
};

function media(ctx: Ctx, src: unknown): string | null {
  const s = str(src).trim();
  if (!s) return null;
  if (s.startsWith("asset:")) {
    const p = ctx.assetPath(s);
    if (p) ctx.used.add(s);
    else ctx.warnings.push(`An uploaded file (${s.slice(6)}) isn't in this browser, so it was left out.`);
    return p;
  }
  return /^(https?:)?\/\//i.test(s) || s.startsWith("/") ? s : null;
}

/** Wrapper position for a block inside its parent, per breakpoint. */
function placeFn(b: Block, parent: Block): (bp: Breakpoint) => CSSProperties {
  if (isCellParent(parent)) return (bp) => cellPlacement(layoutCells(parent, bp).get(b.id), bp, b);
  return (bp) => spanPlacement(b, bp, parent, null);
}

/** The block's animation: CSS when it plays on load, else an entry for the page's player. */
function animate(b: Block, ctx: Ctx, c: string) {
  const clip = clipOf(b);
  if (!clip) return;
  const kids = b.type === "collection" ? Math.max(1, num(b.props.limit, 6)) : b.children.filter((k) => !k.hidden).length;
  const inside = b.type === "section" ? `.${c}__g` : b.type === "collection" ? `.${c}__grid` : `.${c}`;
  const targets = clip.stagger && canStagger(b) ? `${inside} > *` : `.${c}`;
  if (clip.trigger === "load") ctx.motionCss.set(c, loadCss(`m-${c}`, targets, clip, kids));
  else {
    if (clip.trigger === "inView") ctx.motionCss.set(c, waitCss(targets, clip));
    ctx.motion.push({ el: `.${c}`, targets, clip });
  }
}

/** A prop's row column, if it is bound and the page has a row; warns when the page has none. */
function bound(b: Block, prop: string, ctx: Ctx): string | null {
  const col = boundColumn(b, prop);
  if (!col) return null;
  if (!ctx.record) {
    ctx.warnings.push(`A block on “${ctx.page}” shows a value from a row, but the page isn't a detail page, so it shows its typed text.`);
    return null;
  }
  ctx.rowParts.add("Field");
  return `<Field name={${js(col)}} />`;
}

/** Address an action goes to, or null with a warning when the page is gone. */
function actionRoute(pageId: string, ctx: Ctx): string | null {
  const r = ctx.pageRoutes.get(pageId);
  if (!r) ctx.warnings.push(`A button or form on “${ctx.page}” goes to a page that no longer exists.`);
  return r ?? null;
}

function emit(b: Block, parent: Block, ctx: Ctx): string {
  if (b.hidden) return "";
  const c = cls(b);
  animate(b, ctx, c);
  const place = placeFn(b, parent);
  const theme = ctx.project.theme;
  const kids = (block: Block) => block.children.map((k) => emit(k, block, ctx)).filter(Boolean).join("\n");

  if (b.type === "section") {
    ctx.sheet.add(`.${c}`, (bp) => ({ ...place(bp), ...containerStyle(b, bp, theme), ...pinStyle(b) }));
    ctx.sheet.add(`.${c}__g`, (bp) => sectionGrid(sectionRows(b, layoutCells(b, bp), bp), bp, sectionFrame(b)));
    return `<section className="${c}">\n  <div className="${c}__g">\n${indent(kids(b), 4)}\n  </div>\n</section>`;
  }
  if (["stack", "card", "grid"].includes(b.type)) {
    ctx.sheet.add(`.${c}`, (bp) => ({ ...place(bp), ...containerStyle(b, bp, theme) }));
    return `<div className="${c}">\n${indent(kids(b), 2)}\n</div>`;
  }

  // Leaves: a wrapper that sits on the grid, and the element itself.
  ctx.sheet.add(`.${c}`, place);
  const onSquares = isCellParent(parent);
  const fill = (bp: Breakpoint) => onSquares && fills(b, bp);
  const wrap = (inner: string) => `<div className="${c}">\n${indent(inner, 2)}\n</div>`;

  switch (b.type) {
    case "heading": {
      ctx.sheet.add(`.${c}__e`, (bp) => headingStyle(b, bp, theme));
      const T = headingLevel(b);
      return wrap(`<${T} className="${c}__e">${bound(b, "text", ctx) ?? rich(str(b.props.text), ctx)}</${T}>`);
    }
    case "text":
      ctx.sheet.add(`.${c}__e`, () => paragraphStyle(b, theme));
      return wrap(`<p className="${c}__e">${bound(b, "text", ctx) ?? rich(str(b.props.text), ctx)}</p>`);
    case "button": {
      ctx.sheet.add(`.${c}__e`, () => ({ ...(clickAction(b).kind === "delete" ? { border: 0, background: "transparent", cursor: "pointer" } : {}), ...buttonStyle(b, theme) }));
      const label = bound(b, "label", ctx) ?? `{${js(str(b.props.label, "Button"))}}`;
      const action = clickAction(b);
      if (action.kind === "delete") {
        if (!ctx.record) {
          ctx.warnings.push(`A delete button on “${ctx.page}” isn't on a detail page, so it was left out.`);
          return "";
        }
        const then = action.then ? actionRoute(action.then, ctx) : null;
        ctx.rowParts.add("DeleteButton");
        return wrap(`<DeleteButton className="${c}__e"${then ? ` then={${js(then)}}` : ""}>${label}</DeleteButton>`);
      }
      if (action.kind === "navigate") {
        const to = actionRoute(action.page, ctx) ?? "#";
        if (routeParam(to)) {
          if (!ctx.record) ctx.warnings.push(`A button on “${ctx.page}” goes to a detail page but has no row to fill its address from.`);
          ctx.rowParts.add("RowLink");
          return wrap(`<RowLink className="${c}__e" href={${js(to)}}>${label}</RowLink>`);
        }
        return wrap(`<a className="${c}__e" href={${js(to)}}>${label}</a>`);
      }
      checkLink(safeHref(b.props.href), ctx);
      const tab = b.props.newTab ? ` target="_blank" rel="noopener noreferrer"` : "";
      return wrap(`<a className="${c}__e" href={${js(safeHref(b.props.href))}}${tab}>${label}</a>`);
    }
    case "image": {
      ctx.sheet.add(`.${c}__e`, (bp) => imageFrameStyle(b, theme, fill(bp)));
      const alt = str(b.props.alt);
      const srcCol = boundColumn(b, "src");
      if (srcCol && ctx.record) {
        // The row's URL, or the placeholder while there is none.
        ctx.sheet.add(`.${c}__i`, (bp) => ({ ...imagePlaceholderStyle(b, fill(bp)), ...imgStyle(b, fill(bp)) }));
        ctx.rowParts.add("RowImage");
        const altCol = boundColumn(b, "alt");
        return wrap(`<div className="${c}__e">\n  <RowImage className="${c}__i" column={${js(srcCol)}} alt={${js(alt)}}${altCol ? ` altColumn={${js(altCol)}}` : ""} />\n</div>`);
      }
      const src = media(ctx, b.props.src);
      if (!src) {
        ctx.sheet.add(`.${c}__i`, (bp) => imagePlaceholderStyle(b, fill(bp)));
        return wrap(`<div className="${c}__e">\n  <div className="${c}__i" role="img" aria-label={${js(alt || "Image")}} />\n</div>`);
      }
      ctx.sheet.add(`.${c}__i`, (bp) => imgStyle(b, fill(bp)));
      return wrap(`<div className="${c}__e">\n  {/* eslint-disable-next-line @next/next/no-img-element */}\n  <img className="${c}__i" src={${js(src)}} alt={${js(alt)}} />\n</div>`);
    }
    case "video": {
      ctx.sheet.add(`.${c}__e`, (bp) => videoShellStyle(b, fill(bp)));
      const raw = str(b.props.src).trim();
      const embed = raw && !raw.startsWith("asset:") ? embedUrl(raw) : null;
      const src = embed ?? media(ctx, raw);
      if (!src) return wrap(`<div className="${c}__e" />`);
      ctx.sheet.add(`.${c}__i`, () => (embed ? iframeStyle : videoStyle));
      ctx.needsVideo = true;
      const poster = media(ctx, b.props.poster);
      const props = [
        `className="${c}__i"`,
        `src={${js(src)}}`,
        embed ? `embed query={${js(embedQuery(b, false))}} autoplayQuery={${js(embedQuery(b, true))}}` : "",
        poster ? `poster={${js(poster)}}` : "",
        b.props.autoplay ? "autoplay" : "",
        b.props.loop ? "loop" : "",
        b.props.muted ? "muted" : "",
        b.props.controls ? "controls" : "",
      ].filter(Boolean);
      return wrap(`<div className="${c}__e">\n  <Video ${props.join(" ")} />\n</div>`);
    }
    case "collection":
      return wrap(collection(b, ctx, c));
    case "table":
    case "form":
      return wrap(dataBlock(b, ctx, c));
    case "spacer":
      ctx.sheet.add(`.${c}__e`, () => spacerStyle(b));
      return wrap(`<div className="${c}__e" aria-hidden="true" />`);
    case "divider":
      ctx.sheet.add(`.${c}__e`, () => dividerStyle(b));
      return wrap(`<hr className="${c}__e" />`);
    default:
      ctx.warnings.push(`A “${b.type}” block isn't supported by export yet and was left out.`);
      return "";
  }
}

/** Collection list: the collection's published items go to content/<slug>.json and are mapped to cards. */
function collection(b: Block, ctx: Ctx, c: string): string {
  const col = ctx.project.collections.find((x) => x.id === b.props.collectionId);
  if (!col) return `<div />`;
  const varName = `items_${slugify(col.slug).replace(/-/g, "_")}`;
  ctx.imports.set(varName, `content/${col.slug}.json`);
  const key = (prop: string) => {
    const f = col.fields.find((x) => x.id === b.props[prop]);
    return f ? fieldKey(col, f.id) : null;
  };
  const s = styleOf(b);
  ctx.sheet.add(`.${c}__e`, () => ({ ...boxStyle(s, ctx.project.theme), ...textStyle(s, true) }));
  ctx.sheet.add(`.${c}__grid`, (bp) => collectionStyles.grid(b, bp));
  ctx.sheet.add(`.${c}__card`, () => collectionStyles.card);
  const parts: string[] = [];
  const img = key("imageField");
  const title = key("titleField");
  const text = key("textField");
  if (img) {
    ctx.sheet.add(`.${c}__img`, () => collectionStyles.image);
    parts.push(`{item[${js(img)}] ? (\n  // eslint-disable-next-line @next/next/no-img-element\n  <img className="${c}__img" src={String(item[${js(img)}])} alt="" />\n) : null}`);
  }
  if (title) {
    ctx.sheet.add(`.${c}__t`, () => collectionStyles.title);
    parts.push(`<h3 className="${c}__t">{String(item[${js(title)}] ?? "") || "Untitled"}</h3>`);
  }
  if (text) {
    ctx.sheet.add(`.${c}__p`, () => collectionStyles.text);
    parts.push(`<p className="${c}__p">{String(item[${js(text)}] ?? "")}</p>`);
  }
  const limit = Math.max(1, Math.round(num(b.props.limit, 6)));
  return `<div className="${c}__e">\n  <div className="${c}__grid">\n    {${varName}.slice(0, ${limit}).map((item: Record<string, unknown>) => (\n      <article key={String(item.id)} className="${c}__card">\n${indent(parts.join("\n"), 8)}\n      </article>\n    ))}\n  </div>\n</div>`;
}

/** Table and Form blocks: a small client component with this block's settings. */
function dataBlock(b: Block, ctx: Ctx, c: string): string {
  const def = ctx.project.data.tables.find((t) => t.name === b.props.table);
  const what = b.type === "table" ? "table" : "form";
  if (!def) {
    ctx.warnings.push(`A ${what} on “${ctx.page}” has no database table chosen, so it was left empty.`);
    return `<div />`;
  }
  const s = styleOf(b);
  ctx.sheet.add(`.${c}__e`, () => ({ ...boxStyle(s, ctx.project.theme), ...textStyle(s, true) }));
  const rule = (sel: string, style: CSSProperties) => ctx.sheet.add(`.${c}__e ${sel}`, () => style);
  if (b.type === "table") {
    const cols = tableColumns(b, def);
    if (!cols.length) {
      ctx.warnings.push(`The table on “${ctx.page}” has no columns, so it was left empty.`);
      return `<div />`;
    }
    const t = tableStyles(b);
    rule(".search", t.search);
    rule(".rows", t.wrap);
    rule("table", t.table);
    rule("th", t.th);
    rule("td", t.td);
    rule("td.none", t.empty);
    rule(".pager", t.pager);
    rule(".pager button", t.pagerButton);
    ctx.needsTable = true;
    const link = b.props.rowLink ? actionRoute(str(b.props.rowLink), ctx) : null;
    const linkKey = link ? routeParam(link) : null;
    const query = tableQuery(b, def, linkKey ? [linkKey] : []);
    const props = {
      title: humanize(def.name),
      columns: cols.map((n) => ({ name: n, label: humanize(n) })),
      query,
      search: !!b.props.search,
      emptyText: str(b.props.emptyText) || "Nothing here yet.",
      ...(link && linkKey ? { link } : {}),
    };
    if (link && linkKey) rule("td a", { color: "inherit" });
    return `<div className="${c}__e">\n  <DataTable {...${JSON.stringify(props)}} />\n</div>`;
  }
  const fields = formFields(b).filter((f) => def.columns.some((x) => x.name === f.column));
  if (!fields.length) ctx.warnings.push(`The form on “${ctx.page}” has no fields.`);
  const f = formStyles(b);
  rule("form", f.form);
  rule("label", f.label);
  rule("label.check", f.check);
  rule("input:not([type=checkbox])", f.input);
  rule("textarea", f.input);
  rule("button", f.button);
  rule("[role=status]", f.status);
  ctx.needsForm = true;
  const action = submitAction(b);
  const update = action.mode === "update";
  if (update && ctx.record?.table !== def.name)
    ctx.warnings.push(`A form on “${ctx.page}” saves changes to the page's row, but the page ${ctx.record ? `shows a row of “${ctx.record.table}”` : "isn't a detail page"}.`);
  const then = action.then ? actionRoute(action.then, ctx) : null;
  const props = {
    table: def.name,
    fields,
    submitLabel: str(b.props.submitLabel) || (update ? "Save" : "Send"),
    successText: str(b.props.successText) || (update ? "Saved." : "Thanks, we got it."),
    ...(update ? { mode: "update" } : {}),
    ...(then ? { then } : {}),
  };
  return `<div className="${c}__e">\n  <DataForm {...${JSON.stringify(props)}} />\n</div>`;
}

/** JSON key for a field: its name as a slug, kept unique within the collection. */
function fieldKey(col: CmsCollection, fieldId: string): string {
  const seen = new Map<string, number>();
  for (const f of col.fields) {
    const base = slugify(f.name) || "field";
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    if (f.id === fieldId) return n ? `${base}-${n + 1}` : base;
  }
  return fieldId;
}

function collectionJson(col: CmsCollection, ctx: Ctx): string {
  const items = col.items
    .filter((i) => i.status === "published")
    .map((i) => {
      const row: Record<string, unknown> = { id: i.id };
      for (const f of col.fields) {
        const v = i.data[f.id];
        row[fieldKey(col, f.id)] = f.type === "image" ? media(ctx, v) : (v ?? null);
      }
      return row;
    });
  return JSON.stringify(items, null, 2) + "\n";
}

const DATA_NOTE = "- `lib/data.ts`: reads and writes your Supabase tables. Copy `.env.example` to `.env.local` and add the publishable key\n";

const VIDEO_COMPONENT = `"use client";

import { useEffect, useState } from "react";

type Props = {
  className?: string;
  src: string;
  poster?: string;
  /** src is a YouTube or Vimeo player URL. */
  embed?: boolean;
  query?: string;
  autoplayQuery?: string;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
};

/** Video file or embedded player. Autoplay is skipped when the visitor asks for reduced motion. */
export default function Video({ className, src, poster, embed, query = "", autoplayQuery = "", autoplay, loop, muted, controls }: Props) {
  const [play, setPlay] = useState(false);
  useEffect(() => {
    setPlay(!!autoplay && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [autoplay]);

  if (embed) {
    const q = play ? autoplayQuery : query;
    return (
      <iframe
        className={className}
        src={q ? \`\${src}?\${q}\` : src}
        title="Embedded video"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      />
    );
  }
  return <video key={String(play)} className={className} src={src} poster={poster} autoPlay={play} muted={muted || play} loop={loop} controls={controls} playsInline />;
}
`;

export function compileSite({ pages, project, assetPath }: ExportInput): ExportResult {
  const ctx: Ctx = {
    sheet: new Sheet(),
    project,
    assetPath,
    used: new Set(),
    warnings: [],
    imports: new Map(),
    needsVideo: false,
    needsTable: false,
    needsForm: false,
    rowParts: new Set(),
    record: null,
    motionCss: new Map(),
    motion: [],
    routes: new Set(pages.map((p) => p.route)),
    pageRoutes: new Map(pages.map((p) => [p.id, p.route])),
    page: "",
  };
  const used = { video: false, table: false, form: false, row: false, motion: false, content: new Map<string, string>() };
  const pageFiles: Record<string, string> = {};
  for (const p of pages) {
    const depth = p.route.split("/").filter(Boolean).length;
    const up = "../".repeat(depth + 1);
    const record = pageRecord(p.route, p.root.props.rowTable);
    if (routeParam(p.route) && !record) ctx.warnings.push(`“${pageName(p)}” has an address with :${routeParam(p.route)} but no table chosen, so it shows no row.`);
    Object.assign(ctx, { imports: new Map(), needsVideo: false, needsTable: false, needsForm: false, rowParts: new Set(), record, motion: [], page: pageName(p) });
    const body = p.root.children.map((b) => emit(b, p.root, ctx)).filter(Boolean).join("\n\n");
    const rowImports = [...(record ? ["RowPage"] : []), ...ctx.rowParts];
    const imports = [
      ...(p.route === "/" ? [] : [`import type { Metadata } from "next";`]),
      ...(ctx.motion.length ? [`import Motion from "${up}components/Motion";`] : []),
      ...(ctx.needsVideo ? [`import Video from "${up}components/Video";`] : []),
      ...(ctx.needsTable ? [`import DataTable from "${up}components/DataTable";`] : []),
      ...(ctx.needsForm ? [`import DataForm from "${up}components/DataForm";`] : []),
      ...(rowImports.length
        ? [`import ${[record ? "RowPage" : "", ctx.rowParts.size ? `{ ${[...ctx.rowParts].join(", ")} }` : ""].filter(Boolean).join(", ")} from "${up}components/Row";`]
        : []),
      ...[...ctx.imports].map(([v, path]) => `import ${v} from "${up}${path}";`),
    ];
    used.video ||= ctx.needsVideo;
    used.table ||= ctx.needsTable;
    used.form ||= ctx.needsForm;
    used.row ||= rowImports.length > 0;
    used.motion ||= ctx.motion.length > 0;
    for (const [v, path] of ctx.imports) used.content.set(v, path);
    const site = project.settings.siteTitle || project.settings.name;
    const meta = p.route === "/" ? "" : `export const metadata: Metadata = { title: ${js(`${pageName(p)} · ${site}`)} };\n\n`;
    // Outside the component, so its identity is stable and the animations start once.
    const motion = ctx.motion.length ? `const motion = ${JSON.stringify(ctx.motion, null, 2)};\n\n` : "";
    const content = `${body}${ctx.motion.length ? "\n<Motion items={motion} />" : ""}`;
    const folder = routeFolder(p.route);
    const param = routeParam(p.route);
    // A detail page reads its row in the browser, like the Table block, using the address part as the key.
    pageFiles[`app${folder ? `/${folder}` : ""}/page.tsx`] =
      record && param
        ? `${imports.join("\n")}\n\n${meta}${motion}export default async function Page({ params }: { params: Promise<{ ${param}: string }> }) {
  const value = (await params)[${js(param)}];
  return (
    <main className="page">
      <RowPage table={${js(record.table)}} column={${js(record.key)}} value={value}>
${indent(content, 8)}
      </RowPage>
    </main>
  );
}
`
        : `${imports.length ? imports.join("\n") + "\n\n" : ""}${meta}${motion}export default function Page() {
  return (
    <main className="page">
${indent(content, 6)}
    </main>
  );
}
`;
  }
  const { settings, theme } = project;
  const name = slugify(settings.name) || "site";

  const vars = Object.entries(themeVars(theme))
    .map(([k, v]) => `  ${k}: ${v.replace(/[;{}<>]/g, "")};`)
    .join("\n");
  const margins = (["tablet", "mobile"] as const).map((bp) => `@media ${MEDIA[bp]} {\n  :root {\n    --page-margin: ${PAGE_MARGIN[bp]}px;\n  }\n}`).join("\n\n");
  const pageGrid = [...decls({ ...pageGridStyle(), alignContent: "start" })].map(([p, v]) => `  ${p}: ${v};`).join("\n");

  const css = `/* Generated by Studio Builder. Edit the page there and export again, or take it from here. */

*, *::before, *::after {
  box-sizing: border-box;
}

:root {
${vars}
  --page-margin: ${PAGE_MARGIN.desktop}px;
}

${margins}

html {
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  background: var(--site-background);
  color: var(--site-text);
  font-family: var(--site-font-body);
  font-size: var(--site-base);
  overflow-x: clip;
}

.page {
${pageGrid}
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 var(--page-margin);
  /* Sections size their squares from the page's width, so a narrowed section's squares match. */
  container-type: inline-size;
  /* How far a full-bleed section reaches past the page on screens wider than 1440px, so its
     background runs to the window edges with no white band. Resolved on the section itself. */
  --page-bleed: max(0px, (100vw - 100%) / 2);
}

main a {
  text-underline-offset: 0.15em;
}

:is(h1, h2, h3, h4, p) a {
  color: inherit;
}

.row-note {
  grid-column: 1 / -1;
  margin: 24px 0 0;
}

:is(a, button, input, textarea):focus-visible {
  outline: 2px solid var(--site-accent);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* Blocks */

${ctx.sheet.toString()}
${ctx.motionCss.size ? `\n/* Animations */\n\n${[...ctx.motionCss.values()].join("\n\n")}\n` : ""}`;

  const fontsHref = googleFontsHref([theme.headingFont, theme.bodyFont, ...pages.flatMap((p) => fontsInTree(p.root))]);
  const favicon = media(ctx, settings.favicon);
  const layout = `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: ${js(settings.siteTitle || settings.name)},
  description: ${js(settings.description)},${favicon ? `\n  icons: { icon: ${js(favicon)} },` : ""}
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang=${js(settings.language || "en")}>${
      fontsHref
        ? `
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={${js(fontsHref)}} />
      </head>`
        : ""
    }
      <body>{children}</body>
    </html>
  );
}
`;

  const files: Record<string, string> = {
    "package.json":
      JSON.stringify(
        {
          name,
          version: "0.1.0",
          private: true,
          scripts: { dev: "next dev", build: "next build", start: "next start" },
          dependencies: { next: "^15.0.0", react: "^19.0.0", "react-dom": "^19.0.0" },
          devDependencies: { typescript: "^5.6.0", "@types/node": "^22.0.0", "@types/react": "^19.0.0", "@types/react-dom": "^19.0.0" },
        },
        null,
        2,
      ) + "\n",
    "tsconfig.json":
      JSON.stringify(
        {
          compilerOptions: {
            target: "ES2020",
            lib: ["dom", "dom.iterable", "esnext"],
            allowJs: false,
            skipLibCheck: true,
            strict: true,
            noEmit: true,
            esModuleInterop: true,
            module: "esnext",
            moduleResolution: "bundler",
            resolveJsonModule: true,
            isolatedModules: true,
            jsx: "preserve",
            incremental: true,
            plugins: [{ name: "next" }],
          },
          include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
          exclude: ["node_modules"],
        },
        null,
        2,
      ) + "\n",
    "next.config.mjs": `/** @type {import('next').NextConfig} */\nconst nextConfig = {};\n\nexport default nextConfig;\n`,
    ".gitignore": "node_modules\n.next\nout\n.env*.local\nnext-env.d.ts\n*.tsbuildinfo\n.DS_Store\n",
    "README.md": `# ${settings.name}\n\nExported from Studio Builder.\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\nThen open http://localhost:3000.\n\n- \`app/page.tsx\`: the home page${pages.length > 1 ? "; other pages have their own folder" : ""}\n- \`app/globals.css\`: theme and block styles (tablet at 1100px and below, mobile at 640px and below)\n- \`public/assets\`: uploaded images and videos\n${used.table || used.form || used.row ? DATA_NOTE : ""}${used.content.size ? "- `content/`: CMS collections (published items only)\n" : ""}`,
    "app/layout.tsx": layout,
    ...pageFiles,
    "app/globals.css": css,
  };
  if (used.table) files["components/DataTable.tsx"] = TABLE_COMPONENT;
  if (used.form) files["components/DataForm.tsx"] = FORM_COMPONENT;
  if (used.table || used.form || used.row) {
    files["components/Row.tsx"] = ROW_COMPONENT;
    files["lib/data.ts"] = DATA_LIB;
    // The address only: each copy of the site gets its key from its own environment.
    files[".env.example"] = `# Copy to .env.local and fill in the key\nNEXT_PUBLIC_SUPABASE_URL=${project.data.prod?.url ?? project.data.dev?.url ?? ""}\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=\n`;
    ctx.warnings.push("The site reads your database: copy .env.example to .env.local and add your publishable key before running it.");
  }
  if (used.motion) files["components/Motion.tsx"] = PLAYER_SOURCE;
  if (used.video) files["components/Video.tsx"] = VIDEO_COMPONENT;
  for (const v of used.content.values()) {
    const slug = v.replace("content/", "").replace(".json", "");
    const col = project.collections.find((c) => c.slug === slug);
    if (col) files[`content/${slug}.json`] = collectionJson(col, ctx);
  }
  return { files, usedAssets: [...ctx.used], warnings: [...new Set(ctx.warnings)] };
}

