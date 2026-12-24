import type { CSSProperties } from "react";
import { resolveStyles } from "../shared-styles";
import type { Block, Breakpoint, Page } from "../schema";
import { formFields, tableColumns, tableQuery } from "../data/blocks";
import { humanize, ruleAttrs } from "../data/types";
import { pageName } from "../pages";
import { parseRich, safeLink } from "../richtext";
import { canStagger, clipOf } from "../motion/model";
import { PLAYER_SOURCE, loadCss, waitCss } from "./motion";
import { DATA_LIB, FORM_COMPONENT, ROW_COMPONENT, TABLE_COMPONENT } from "./data-components";
import { SORT_LIB, itemHead, itemLib } from "./item-page";
import { ARTICLE_CSS, articleStyle, articleWords, longDate, parseArticle, readingTime, type ArticleBlock } from "../article";
import { saveButtonComponent } from "./save-button";
import { boundColumn, clickAction, conditionOf, fillRoute, matchRoute, pageCollection, pageRecord, planSave, routeFolder, routeParam, splitVars, submitAction, type Effect, type PageRecord } from "../data/app";
import { siteComponent } from "./site";
import { PAGE_ENTER_CSS, TEXT_FX_CSS, byWord, followsScroll, fxDelay, fxPieces, pageTransitionOf, playsOnce, splits, textFxOf, type TextFx } from "../motion/textfx";
import type { CmsCollection, CmsItem, Project } from "../project";
import { isRich, slugify } from "../project";
import { ADDRESS, cmsAddresses, summaryField, titleField } from "../cms-pages";
import { inSitemap, pageSeo, pageSeoFields, siteName, siteOrigin } from "../seo";
import { PASSWORD_ENV, SITE_PASS_ROUTE, UNLOCK_CSS, isLocked, middlewareSource, sitePassLib, unlockPageSource, unlockRoute } from "../access";
import { cropAt, zoomsIn } from "../crop";
import { hoverCss, hoverOf } from "../hover";
import { PICTURES_LIB, PICTURES_SCRIPT, Pictures, type PictureSize } from "./pictures";
import { linkedSection, linksIn, sectionAnchors, siteLink, type Anchor } from "../anchors";
import { gridCols, usesCells } from "../blocks";
import { FILTER_CSS, categoryOf, filterSettings, isFiltered } from "../filter";
import { categoryList } from "../../site/categories";
import { hiddenAt, spanAt } from "../tree";
import { STICKY_CSS, stickyAttr, stickyFxOf } from "../sticky";
import { CONSENT_CSS, consentWords, usedCategories } from "../consent";
import { CELL_COLS, colsOf, isCellParent, layoutCells, sectionFrame, sectionRows, stackZ } from "../cells";
import {
  PAGE_MARGIN,
  boxStyle,
  buttonStyle,
  cellPlacement,
  collectionStyles,
  containerStyle,
  bgImageStyle,
  bgZoomStyle,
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
  imageZoomStyle,
  listCard,
  listLook,
  imgStyle,
  logoBoxStyle,
  logoImgStyle,
  logoSrc,
  logoTextStyle,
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
import { googleFontsHref } from "../theme";
import { pageTheme, pageVars } from "../page-color";
import { BOOKING_CSS, asksForBooking, bookingSettings, bookingStyle } from "../booking";
import { SEARCH_CSS, searchEntries, searchSettings, searchStyle } from "../site-search";
import { COUNTDOWN_CSS, countdownSettings, countdownStyle } from "../countdown";
import { LOOK_CSS, lookScript, looksOn, otherLook, otherPage, otherTheme, switchSettings, switchStyle, type Look } from "../looks";
import { EFFECTS_CSS } from "../effects/css";
import { bgLayers, effectIn, fxAttr, pageClips, sectionFx, sectionFxStyle, zoomedBg } from "../effects/model";
import { compareOf, storyOf, strip } from "../effects/blocks";
import { EFFECTS_RUNTIME } from "./effects-source";
import { accordionStyles, buttonElementStyle, carouselStyles, chartModel, chartStyles, popupStyles, slides, tabsStyles, textItems, toastStyles, type Shape } from "../widgets";
import { CAROUSEL_COMPONENT, COMPARE_COMPONENT, CONSENT_COMPONENT, EFFECTS_COMPONENT, EMBED_CODE_COMPONENT, SECTION_LINKS_COMPONENT, STICKY_COMPONENT, POPUP_COMPONENT, TABS_COMPONENT, TEXT_FX_COMPONENT } from "./widgets";
import { CONTACT_CSS, HOURS_CSS, MAP_CSS, SOCIAL_CSS, asksForMaps, contactHref, contactSettings, contactStyle, hoursSettings, mapSettings, mapSrc, socialItems, socialSettings, socialVars } from "../business";
import { CONTACT_FORM_CSS, CONTACT_ROUTE, CONTACT_WARNING, contactFormSettings, contactFormsFile, contactTarget } from "../contact-form";
import type { ContactTarget } from "@/site/contact";
import { GALLERY_CSS, gallerySettings, galleryVars, photoOverflow, photosOf } from "../gallery";
import { CHAT_CSS, chatSettings, hasChat } from "../chat";
import { ANNOUNCEMENT_CSS, announcementDays, announcementId, announcementScript, hasAnnouncement } from "../announcement";
import { MENU_CSS, menuButtonStyle, menuCta, menuIcon, menuLinks, menuLogo, menuPanelStyle } from "../mobile-menu";
import { siteWords } from "../words";
import { DROPDOWN_CSS, dropdownAlign, dropdownListStyle, dropdownOptions, dropdownStyle, isDropdown } from "../dropdown";
import { SITE_SOURCES } from "./site-sources";
import { EMBED_ALLOW, EMBED_SANDBOX, embedDoc, embedFrameStyle, embedInlineStyle, embedOf, embedShellStyle } from "../embed";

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
  /** Size of an uploaded photo, to serve it in several widths; null for files served as they are. */
  pictureSize?: (ref: string) => PictureSize | null;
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

  /** Boxes left out on some devices, by selector. */
  private hidden = new Map<string, Breakpoint[]>();

  add(selector: string, per: (bp: Breakpoint) => CSSProperties | Record<string, unknown>) {
    const off = this.hidden.get(selector);
    const at = (bp: Breakpoint) => {
      const d = decls(per(bp));
      if (off?.includes(bp)) d.set("display", "none");
      // Said outright, so the next size down doesn't inherit "none".
      else if (off && !d.has("display")) d.set("display", "block");
      return d;
    };
    this.rules.set(selector, { desktop: at("desktop"), tablet: at("tablet"), mobile: at("mobile") });
  }

  /** Don't show `selector` on these devices. Call before its rule is added. */
  hide(selector: string, on: Breakpoint[]) {
    this.hidden.set(selector, on);
  }

  /** `other`: the same rules in the site's other look. What differs is written right after each rule, so the order still decides. */
  toString(other?: { sheet: Sheet; look: Look }): string {
    const blocks: Record<Breakpoint, string[]> = { desktop: [], tablet: [], mobile: [] };
    for (const [sel, per] of this.rules) {
      let prev = new Map<string, string>();
      const theirs = other?.sheet.rules.get(sel);
      /** What a screen in the other look has so far. */
      const now = new Map<string, string>();
      for (const bp of BPS) {
        const cur = per[bp];
        const lines: string[] = [];
        for (const [p, v] of cur) if (prev.get(p) !== v) lines.push(`  ${p}: ${v};`);
        for (const p of prev.keys()) if (!cur.has(p)) lines.push(`  ${p}: unset;`);
        if (lines.length) blocks[bp].push(`${sel} {\n${lines.join("\n")}\n}`);
        if (theirs) {
          for (const [p, v] of cur) if (prev.get(p) !== v) now.set(p, v);
          for (const p of prev.keys()) if (!cur.has(p)) now.delete(p);
          const want = theirs[bp];
          const diff = new Set([...want].filter(([p, v]) => now.get(p) !== v).map(([p]) => p));
          // A shorthand resets its parts, so they are said again.
          for (const short of ["background", "border"]) if (diff.has(short)) for (const p of want.keys()) if (p.startsWith(`${short}-`)) diff.add(p);
          const gone = [...now.keys()].filter((p) => !want.has(p));
          const more = [...[...want].filter(([p]) => diff.has(p)).map(([p, v]) => `  ${p}: ${v};`), ...gone.map((p) => `  ${p}: unset;`)];
          if (more.length) blocks[bp].push(`${inLook(sel, other!.look)} {\n${more.join("\n")}\n}`);
          now.clear();
          for (const [p, v] of want) now.set(p, v);
        }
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

/** A selector for one look. `:where` adds no weight, so later rules still win. */
const inLook = (sel: string, look: Look) => `:where([data-look="${look}"]) ${sel}`;

const cls = (b: Block) => `b-${b.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
const js = (s: string) => JSON.stringify(s);
const indent = (s: string, n: number) => s.replace(/^(?=.)/gm, " ".repeat(n));

/** Links that could run script are dropped. */
function safeHref(v: unknown): string {
  return safeLink(str(v, "#")) ?? "#";
}

/** Plain text as JSX; {{name}} becomes the variable's live value. */
function textJsx(text: string, ctx: Ctx): string {
  const parts = splitVars(text);
  if (parts.length === 1) return `{${js(text)}}`;
  ctx.site.add("Var");
  for (let i = 1; i < parts.length; i += 2) if (!ctx.project.variables.some((v) => v.name === parts[i])) ctx.warnings.push(`“${ctx.page}” shows {{${parts[i]}}}, but there is no site variable with that name.`);
  return parts.map((p, i) => (i % 2 ? `<Var name=${js(p)} />` : p ? `{${js(p)}}` : "")).join("");
}

/** Formatted text as JSX. Links are checked against the site's pages. */
function rich(text: string, ctx: Ctx, fx?: TextFx | null): string {
  if (fx && !splits(fx.kind)) fx = null;
  let n = 0;
  const unit = (inner: string) => `<span className="fx-u" style={{ animationDelay: "${fxDelay(fx!, n++)}ms" }}>${inner}</span>`;
  // With a text effect, each word (or letter) is its own span with a growing delay; {{variables}} stay whole.
  const animated = (t: string) =>
    splitVars(t)
      .map((p, i) =>
        i % 2
          ? unit(textJsx(`{{${p}}}`, ctx))
          : fxPieces(p, fx!.kind)
              .map((w) => (typeof w === "string" ? `{${js(w)}}` : byWord(fx!.kind) ? unit(`{${js(w[0])}}`) : `<span className="fx-w">${w.map((ch) => unit(`{${js(ch)}}`)).join("")}</span>`))
              .join(""),
      )
      .join("");
  return parseRich(text)
    .map((r) => {
      let el = fx ? animated(r.t) : textJsx(r.t, ctx);
      if (r.i) el = `<em>${el}</em>`;
      if (r.b) el = `<strong>${el}</strong>`;
      if (!r.href) return el;
      checkLink(r.href, ctx);
      return `<a href={${js(siteHref(r.href, ctx))}}>${el}</a>`;
    })
    .join("");
}

/** A link to a section of the page being written is "#name", so the browser scrolls there without loading the page again. */
function siteHref(href: string, ctx: Ctx): string {
  const l = siteLink(href);
  return l && l.hash && l.path === ctx.route ? href.slice(href.indexOf("#")) : href;
}

/** Warn about links to pages that don't exist. */
function checkLink(href: string, ctx: Ctx) {
  const path = href.replace(/[?#].*$/, "").replace(/(.)\/$/, "$1");
  if (/^\/(?!\/)/.test(path) && !ctx.routes.has(path) && ![...ctx.routes].some((r) => matchRoute(r, path) !== null)) ctx.warnings.push(`“${ctx.page}” links to ${path}, which isn't a page in this project.`);
}

type SiteBlock = "Article" | "Filter" | "PhotoGallery" | "OpeningHours" | "MapEmbed" | "ContactForm" | "ContactButton" | "SocialLinks" | "LookSwitch" | "Countdown" | "SiteSearch" | "Booking";
type Widget = "Tabs" | "Carousel" | "Popup" | "EmbedCode" | "Compare" | "Dropdown" | "FullMenu" | SiteBlock;
const WIDGET_SOURCE: Record<Widget, string> = { Tabs: TABS_COMPONENT, Carousel: CAROUSEL_COMPONENT, Popup: POPUP_COMPONENT, EmbedCode: EMBED_CODE_COMPONENT, Compare: COMPARE_COMPONENT, Dropdown: SITE_SOURCES["Dropdown.tsx"], FullMenu: SITE_SOURCES["FullMenu.tsx"], Article: SITE_SOURCES["Article.tsx"], Filter: SITE_SOURCES["Filter.tsx"], PhotoGallery: SITE_SOURCES["PhotoGallery.tsx"], OpeningHours: SITE_SOURCES["OpeningHours.tsx"], MapEmbed: SITE_SOURCES["MapEmbed.tsx"], ContactForm: SITE_SOURCES["ContactForm.tsx"], ContactButton: SITE_SOURCES["ContactButton.tsx"], SocialLinks: SITE_SOURCES["SocialLinks.tsx"], LookSwitch: SITE_SOURCES["LookSwitch.tsx"], Countdown: SITE_SOURCES["Countdown.tsx"], SiteSearch: SITE_SOURCES["SiteSearch.tsx"], Booking: SITE_SOURCES["Booking.tsx"] };
/** CSS shared by every block of a kind; each block only sets variables. */
const WIDGET_CSS: Partial<Record<Widget, string>> = { Article: ARTICLE_CSS, Filter: FILTER_CSS, Dropdown: DROPDOWN_CSS, FullMenu: MENU_CSS, PhotoGallery: GALLERY_CSS, OpeningHours: HOURS_CSS, MapEmbed: MAP_CSS, ContactForm: CONTACT_FORM_CSS, ContactButton: CONTACT_CSS, SocialLinks: SOCIAL_CSS, LookSwitch: LOOK_CSS, Countdown: COUNTDOWN_CSS, SiteSearch: SEARCH_CSS, Booking: BOOKING_CSS };

type Ctx = {
  /** The site's contact forms, by the name each one sends along. */
  contactForms: Record<string, ContactTarget>;
  sheet: Sheet;
  project: Project;
  assetPath: ExportInput["assetPath"];
  pictureSize: NonNullable<ExportInput["pictureSize"]>;
  pictures: Pictures;
  /** This page reads picture sizes from CMS content (lib/pictures). */
  needsSrcSet: boolean;
  /** Share of the page's width each block has, by id; the page itself is 1. */
  room: Map<string, Record<Breakpoint, number>>;
  /** Pictures from here on are below the first screen, so they load when scrolled to. */
  lazy: boolean;
  used: Set<string>;
  warnings: string[];
  imports: Map<string, string>;
  needsVideo: boolean;
  needsTable: boolean;
  needsForm: boolean;
  /** Client components for interactive blocks this page uses. */
  widgets: Set<Widget>;
  /** Some photo gallery has a filter, so the site needs its CSS. */
  galleryFilter: boolean;
  /** Parts of components/Site (variables, actions) this page uses. */
  site: Set<string>;
  /** Some button shows a message, so the layout gets the Toaster. */
  toasts: boolean;
  /** Some text has an effect (CSS for all pages), and this page has one that waits to be scrolled to. */
  textFx: boolean;
  textFxObserver: boolean;
  /** This page has effects to run (lib/effects); `effectsCss`: some page needs their CSS. */
  effects: boolean;
  effectsCss: boolean;
  /** Some page has a transition. */
  pageEnter: boolean;
  /** This page has a sticky section with a scroll effect; `stickyCss`: some page has. */
  sticky: boolean;
  stickyCss: boolean;
  /** Hover and press effects, for globals.css. */
  hoverCss: string[];
  /** A warning given once per export. */
  warnedShare: boolean;
  warnedOrigin: boolean;
  /** Components from components/Row this page uses (Field, RowLink, ...). */
  rowParts: Set<string>;
  /** The open page's row, when it is a detail page. */
  record: PageRecord | null;
  /** The open page's collection, when it shows one CMS item: the page's code has it as "entry". */
  item: CmsCollection | null;
  /** This page writes a value of its item as text (lib/item). */
  needsShow: boolean;
  /** This page has a list in the order of a field (lib/sort). */
  needsSort: boolean;
  /** What pages need worked out for each item, by collection: the key it gets in the content file, and its value. */
  extras: Map<string, Map<string, (item: CmsItem) => unknown>>;
  /** This page has a button that saves a row; "saveEffects": some save button also runs messages or variable changes. */
  needsSave: boolean;
  saveEffects: boolean;
  /** Item pages by id: their address and collection. */
  itemPages: Map<string, { route: string; collection: string }>;
  routes: Set<string>;
  /** Page id → address, for actions. */
  pageRoutes: Map<string, string>;
  /** Animations: CSS for all pages, and what this page's player starts. */
  motionCss: Map<string, string>;
  motion: { el: string; targets: string; clip: unknown }[];
  /** Name of the page being written, for warnings; its address. */
  page: string;
  route: string;
  /** Each logo block's picture, by id. In the pass for the site's own look, `other` is what the pass for the other look found. */
  logos: Map<string, string>;
  other: OtherLook | null;
  /** Names in links of this page's sections, by block id: the ones a link leads to or that were named by hand. */
  sectionIds: Map<string, string>;
};

/** The site in the look visitors can switch to: the rules that go with it, each page's colours, and the logos. */
type OtherLook = { look: Look; sheet: Sheet; colors: Map<string, Record<string, string>>; logos: Map<string, string> };

/** An upload's or link's own address. Pictures shown on a page go through `media` or `picture` instead. */
function original(ctx: Ctx, src: unknown): string | null {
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

/** An uploaded photo: the original's address and size. */
function photo(ctx: Ctx, src: unknown): { from: string; size: PictureSize } | null {
  const ref = str(src).trim();
  const size = ref.startsWith("asset:") ? ctx.pictureSize(ref) : null;
  const from = size && original(ctx, ref);
  return size && from ? { from, size } : null;
}

/** The address a picture or video loads from. Uploaded photos get one good-sized copy, up to `max` wide. */
function media(ctx: Ctx, src: unknown, max?: number): string | null {
  const p = photo(ctx, src);
  return p ? ctx.pictures.one(p.from, p.size, max) : original(ctx, src);
}

/** A picture in every width. `sizes` says how wide it is shown, given its shape (width / height); `zoom` how far it is zoomed in at most. */
function picture(ctx: Ctx, src: unknown, sizes: (ratio: number) => string, zoom = 1) {
  const p = photo(ctx, src);
  if (!p) return { src: original(ctx, src) };
  return { ...ctx.pictures.set(p.from, p.size, zoom), sizes: sizes(p.size.width / p.size.height), width: p.size.width, height: p.size.height };
}

/** Extra <img> attributes from `picture`; `box` adds the size, which keeps its place free while it loads. */
function imgAttrs(ctx: Ctx, p: ReturnType<typeof picture>, box = false): string {
  const set = "srcSet" in p ? ` srcSet=${js(p.srcSet)} sizes=${js(p.sizes)}${box ? ` width={${p.width}} height={${p.height}}` : ""}` : "";
  return `${set}${ctx.lazy ? ` loading="lazy" decoding="async"` : ""}`;
}

/** Notes how much of the page's width a block has at each size. */
function measure(b: Block, parent: Block, ctx: Ctx) {
  const share = (bp: Breakpoint) => {
    if (b.type === "section") return 1;
    if (isCellParent(parent)) return (layoutCells(parent, bp).get(b.id)?.w ?? colsOf(bp)) / colsOf(bp);
    const span = usesCells(parent) ? 1 / gridCols(parent, bp) : Math.min(1, spanAt(b, bp) / 12);
    return (ctx.room.get(parent.id)?.[bp] ?? 1) * span;
  };
  ctx.room.set(b.id, { desktop: share("desktop"), tablet: share("tablet"), mobile: share("mobile") });
}

/**
 * The `sizes` of a picture. A picture cropped to fill a tall box is drawn wider than the box, and one
 * shown whole in a wide box narrower. `height` is the box's in px, or in squares when it sits on them.
 */
function shownWidth(b: Block, parent: Block, ctx: Ctx, cover: boolean, height?: number, split: (bp: Breakpoint) => number = () => 1) {
  return (ratio: number) => {
    const at = (bp: Breakpoint, unit: "vw" | "px") => {
      const page = unit === "vw" ? 100 : 1440;
      const w = (ctx.room.get(b.id)?.[bp] ?? 1) / split(bp);
      // Zoomed in, the whole picture is wider than what shows of it.
      const zoom = cropAt(b, bp)?.zoom ?? 1;
      const len = (share: number) => `${Math.ceil(share * page * zoom)}${unit}`;
      if (height === undefined && isCellParent(parent)) {
        const tall = ((layoutCells(parent, bp).get(b.id)?.h ?? 0) / colsOf(bp)) * ratio;
        return len(tall ? (cover ? Math.max(w, tall) : Math.min(w, tall)) : w);
      }
      return cover && height ? `max(${len(w)}, ${Math.ceil(height * ratio * zoom)}px)` : len(w);
    };
    return `(max-width: 640px) ${at("mobile", "vw")}, (max-width: 1100px) ${at("tablet", "vw")}, (max-width: 1440px) ${at("desktop", "vw")}, ${at("desktop", "px")}`;
  };
}

/** A section's background picture: a CSS value per screen size, wide enough for the section's shape. */
function sectionPicture(b: Block, ctx: Ctx): (bp: Breakpoint, box: CSSProperties) => CSSProperties {
  const src = styleOf(b).bgImage;
  const dim = num(styleOf(b).bgDim, 0);
  const p = photo(ctx, src);
  if (!p) {
    const url = original(ctx, src);
    return (bp, box) => bgImageStyle(url, box, dim, cropAt(b, bp));
  }
  return (bp, box) => {
    const rows = sectionRows(b, layoutCells(b, bp), bp);
    const wider = Math.max(1, (rows / colsOf(bp)) * (p.size.width / p.size.height));
    const crop = cropAt(b, bp);
    const zoom = crop?.zoom ?? 1;
    const small = Math.min(2200, (bp === "mobile" ? 860 : 1600) * wider);
    const value = bp === "desktop" ? ctx.pictures.background(p.from, p.size, 2200, 3840, zoom) : ctx.pictures.background(p.from, p.size, small, small, zoom);
    const style = bgImageStyle(p.from, box, dim, crop);
    return { background: String(style.background).replace(`url("${p.from}")`, value) };
  };
}

/** Extra <img> attributes when the address is in CMS content, whose pictures have different shapes. */
function contentAttrs(ctx: Ctx, value: string, sizes: (ratio: number) => string): string {
  const photos = ctx.project.collections.some((c) => c.items.some((i) => Object.values(i.data).some((v) => typeof v === "string" && v.startsWith("asset:") && ctx.pictureSize(v))));
  if (photos) ctx.needsSrcSet = true;
  // 3:2, the usual photo.
  return `${photos ? ` srcSet={srcSet(${value})} sizes=${js(sizes(1.5))}` : ""}${ctx.lazy ? ` loading="lazy" decoding="async"` : ""}`;
}

/** Wrapper position for a block inside its parent, per breakpoint. */
function placeFn(b: Block, parent: Block): (bp: Breakpoint) => CSSProperties {
  if (isCellParent(parent)) {
    const layer = stackZ(parent).get(b.id);
    return (bp) => cellPlacement(layoutCells(parent, bp).get(b.id), bp, b, layer);
  }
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

/** The page's item's value for a field, as code; null with a warning when the field was removed. */
function itemValue(fieldId: string, ctx: Ctx): string | null {
  if (ctx.item!.fields.some((f) => f.id === fieldId)) return `entry[${js(fieldKey(ctx.item!, fieldId))}]`;
  ctx.warnings.push(`A block on “${ctx.page}” shows a field that “${ctx.item!.name}” doesn't have, so it shows its typed content.`);
  return null;
}

/** A prop's row column, if it is bound and the page has a row; warns when the page has none. */
function bound(b: Block, prop: string, ctx: Ctx): string | null {
  const col = boundColumn(b, prop);
  if (!col) return null;
  if (ctx.item) {
    const value = itemValue(col, ctx);
    if (value) ctx.needsShow = true;
    return value && `{show(${value})}`;
  }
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

/** Attributes that start a heading's or text's effect; notes what the page needs for it. */
function fxAttrs(b: Block, ctx: Ctx): string {
  const fx = textFxOf(b);
  if (!fx) return "";
  ctx.textFx = true;
  if (!playsOnce(fx.kind)) {
    ctx.effectsCss = true;
    if (followsScroll(fx.kind)) ctx.effects = true;
    return ` data-textfx=${js(fx.kind)}`;
  }
  if (fx.trigger === "inView") ctx.textFxObserver = true;
  return ` data-textfx=${js(fx.kind)}${fx.trigger === "load" ? " data-in" : ""}`;
}

/** A block, inside <When> when it only shows for some value of a site variable. */
function emitBlock(b: Block, parent: Block, ctx: Ctx): string {
  const out = emit(b, parent, ctx);
  const c = conditionOf(b);
  if (!out || !c) return out;
  if (!ctx.project.variables.some((v) => v.name === c.name)) ctx.warnings.push(`A block on “${ctx.page}” shows only when “${c.name}” has a value, but there is no site variable with that name.`);
  ctx.site.add("When");
  return `<When name=${js(c.name)} op=${js(c.op)} value=${js(c.value)}>\n${indent(out, 2)}\n</When>`;
}

/** A button's steps for components/Site. */
function effectsJson(effects: Effect[] | undefined, ctx: Ctx): string {
  const list = (effects ?? []).map((e) => (e.type === "toast" ? { type: "toast", text: e.text } : { type: "set", name: e.name, op: e.op, value: e.value }));
  if (list.some((e) => e.type === "toast")) ctx.toasts = true;
  for (const e of effects ?? []) if (e.type === "setState" && !ctx.project.variables.some((v) => v.name === e.name)) ctx.warnings.push(`A button on “${ctx.page}” changes “${e.name}”, but there is no site variable with that name.`);
  return JSON.stringify(list);
}

/** Writes a filtered list, whose hidden pictures load when they are asked for. */
function lazily(ctx: Ctx, write: () => string): string {
  const before = ctx.lazy;
  ctx.lazy = true;
  const out = write();
  ctx.lazy = before;
  return out;
}

function emit(b: Block, parent: Block, ctx: Ctx): string {
  if (b.hidden) return "";
  const c = cls(b);
  const off = BPS.filter((bp) => hiddenAt(b, bp));
  // Shown nowhere: nothing to write.
  if (off.length === BPS.length) return "";
  if (off.length) ctx.sheet.hide(`.${c}`, off);
  animate(b, ctx, c);
  measure(b, parent, ctx);
  const hv = hoverOf(b);
  if (hv) ctx.hoverCss.push(hoverCss(b.type === "section" || ["stack", "card", "grid"].includes(b.type) ? `.${c}` : `.${c}__e`, hv));
  // Effects: a section's also depend on the sections around it.
  const sec = b.type === "section" ? sectionFx(parent, b) : null;
  const moves = fxAttr(b, sec?.hold);
  if (moves || sec?.hold || sec?.under) ctx.effects = ctx.effectsCss = true;
  const fxa = moves ? ` data-fx=${js(moves)}` : "";
  const place = placeFn(b, parent);
  const theme = ctx.project.theme;
  const kids = (block: Block) => block.children.map((k) => emitBlock(k, block, ctx)).filter(Boolean).join("\n");

  if (b.type === "section") {
    const behind = sectionPicture(b, ctx);
    // With an effect behind the blocks, the picture is drawn in a layer of its own instead of on the section.
    const layers = bgLayers(b, !!sec!.hold);
    const zoomed = zoomedBg(b);
    ctx.sheet.add(`.${c}`, (bp) => {
      const box = containerStyle(b, bp, theme);
      const pic = layers ? {} : behind(bp, box);
      return { ...place(bp), ...box, ...pic, ...sectionFxStyle(b, sec!, !!box.background || !!pic.background), ...pinStyle(b) };
    });
    layers?.forEach((l) => ctx.sheet.add(`.${c} > .fx-bg > .${l.className.split(" ").pop()}`, (bp) => (l.className === "fx-pic" && !zoomed ? behind(bp, {}) : l.style)));
    if (zoomed) ctx.sheet.add(`.${c} > .fx-bg > .fx-pic > *`, (bp) => ({ ...behind(bp, {}), ...bgZoomStyle(cropAt(b, bp)) }));
    if (layers) ctx.effectsCss = true;
    const layer = layers ? `\n  <div className="fx-bg" aria-hidden="true">\n${layers.map((l) => (zoomed && l.className === "fx-pic" ? `    <div className="fx-pic"><div /></div>` : `    <div className="${l.className}" />`)).join("\n")}\n  </div>` : "";
    const gridAttr = moves || sec!.hold ? " data-fx-grid" : "";
    ctx.sheet.add(`.${c}__g`, (bp) => sectionGrid(sectionRows(b, layoutCells(b, bp), bp), bp, sectionFrame(b)));
    const sticky = stickyFxOf(b);
    if (sticky) ctx.sticky = true;
    const id = ctx.sectionIds.get(b.id);
    const pinned = ctx.sectionIds.size && b.props.pin === "top" ? ` data-pin="top"` : "";
    return `<section${id ? ` id={${js(id)}}` : ""} className="${c}"${pinned}${sticky ? ` data-sticky=${js(stickyAttr(sticky))}` : ""}${fxa}${sec!.hold ? ` data-fx-hold="${sec!.hold.kind}"` : ""}${sec!.under ? ` data-fx-under=""` : ""}>${layer}\n  <div className="${c}__g"${gridAttr}>\n${indent(kids(b), 4)}\n  </div>\n</section>`;
  }
  if (["stack", "card", "grid"].includes(b.type)) {
    ctx.sheet.add(`.${c}`, (bp) => ({ ...place(bp), ...containerStyle(b, bp, theme) }));
    if (isFiltered(b)) {
      const shown = b.children.filter((k) => !k.hidden);
      const of = shown.map(categoryOf);
      if (categoryList(of).length > 1) {
        ctx.widgets.add("Filter");
        const inner = lazily(ctx, () => kids(b));
        return `<Filter name={${js(c)}} className="${c}"${fxa} settings={${JSON.stringify(filterSettings(b, ctx.project.settings.language))}} of={${JSON.stringify(of)}} at={${JSON.stringify(shown.map((k) => `.${cls(k)}`))}} inside>\n${indent(inner, 2)}\n</Filter>`;
      }
    }
    return `<div className="${c}"${fxa}>\n${indent(kids(b), 2)}\n</div>`;
  }

  // Leaves: a wrapper that sits on the grid, and the element itself.
  ctx.sheet.add(`.${c}`, place);
  const onSquares = isCellParent(parent);
  const fill = (bp: Breakpoint) => onSquares && fills(b, bp);
  const wrap = (inner: string) => `<div className="${c}"${fxa}>\n${indent(inner, 2)}\n</div>`;

  switch (b.type) {
    case "heading": {
      ctx.sheet.add(`.${c}__e`, (bp) => headingStyle(b, bp, theme));
      const T = headingLevel(b);
      const row = bound(b, "text", ctx);
      return wrap(`<${T} className="${c}__e"${row ? "" : fxAttrs(b, ctx)}>${row ?? rich(str(b.props.text), ctx, textFxOf(b))}</${T}>`);
    }
    case "text": {
      ctx.sheet.add(`.${c}__e`, () => paragraphStyle(b, theme));
      const row = bound(b, "text", ctx);
      return wrap(`<p className="${c}__e"${row ? "" : fxAttrs(b, ctx)}>${row ?? rich(str(b.props.text), ctx, textFxOf(b))}</p>`);
    }
    case "dropdown":
    case "button": {
      if (isDropdown(b)) return dropdown(b, ctx, c, wrap);
      ctx.sheet.add(`.${c}__e`, () => ({ ...(clickAction(b).kind === "delete" ? { border: 0, background: "transparent", cursor: "pointer" } : {}), ...buttonStyle(b, theme) }));
      const label = bound(b, "label", ctx) ?? textJsx(str(b.props.label, "Button"), ctx);
      const action = clickAction(b);
      const fx = action.effects?.length ? effectsJson(action.effects, ctx) : null;
      if (action.kind === "none") {
        ctx.site.add("ActionButton");
        ctx.sheet.add(`.${c}__e`, () => buttonElementStyle(b, theme));
        return wrap(`<ActionButton className="${c}__e" effects={${fx ?? "[]"}}>${label}</ActionButton>`);
      }
      if (action.kind === "delete") {
        if (!ctx.record) {
          ctx.warnings.push(`A delete button on “${ctx.page}” isn't on a detail page, so it was left out.`);
          return "";
        }
        const then = action.then ? actionRoute(action.then, ctx) : null;
        ctx.rowParts.add("DeleteButton");
        return wrap(`<DeleteButton className="${c}__e"${then ? ` then={${js(then)}}` : ""}>${label}</DeleteButton>`);
      }
      if (action.kind === "save") {
        ctx.sheet.add(`.${c}__e`, () => ({ border: 0, background: "transparent", cursor: "pointer", ...buttonStyle(b, theme) }));
        const update = action.mode === "update";
        if (update && !ctx.record) {
          ctx.warnings.push(`A button on “${ctx.page}” changes the page's row, but the page isn't a detail page, so it was left out.`);
          return "";
        }
        const { tables } = ctx.project.data;
        const own = tables.find((t) => t.name === ctx.record?.table);
        const fields = ctx.item ? ctx.item.fields.map((f) => f.id) : (own?.columns.map((x) => x.name) ?? []);
        const { cells, problems } = planSave(action, update ? own : tables.find((t) => t.name === action.table), fields);
        if (problems.length) {
          ctx.warnings.push(`A button on “${ctx.page}” can't save, so it was left out: ${problems[0]}.`);
          return "";
        }
        ctx.needsSave = true;
        if (fx) ctx.saveEffects = true;
        // An item's values are known when the site is built; a row's are read in the browser.
        const values = cells.map((x) => ("field" in x && ctx.item ? `{ column: ${js(x.column)}, is: ${itemValue(x.field, ctx)} }` : JSON.stringify(x)));
        const then = action.then ? actionRoute(action.then, ctx) : null;
        return wrap(`<SaveButton className="${c}__e"${update ? "" : ` table={${js(action.table)}}`} values={[${values.join(", ")}]}${then ? ` then={${js(then)}}` : ""}${fx ? ` effects={${fx}}` : ""}>${label}</SaveButton>`);
      }
      if (action.kind === "navigate") {
        const to = actionRoute(action.page, ctx) ?? "#";
        if (routeParam(to)) {
          if (!ctx.record) ctx.warnings.push(`A button on “${ctx.page}” goes to a detail page but has no row to fill its address from.`);
          if (fx) ctx.warnings.push(`A button on “${ctx.page}” goes to a detail page, so its messages and variable changes were left out.`);
          ctx.rowParts.add("RowLink");
          return wrap(`<RowLink className="${c}__e" href={${js(to)}}>${label}</RowLink>`);
        }
        if (fx) {
          ctx.site.add("ActionLink");
          return wrap(`<ActionLink className="${c}__e" href={${js(to)}} effects={${fx}}>${label}</ActionLink>`);
        }
        return wrap(`<a className="${c}__e" href={${js(to)}}>${label}</a>`);
      }
      checkLink(safeHref(b.props.href), ctx);
      const href = siteHref(safeHref(b.props.href), ctx);
      if (fx) {
        ctx.site.add("ActionLink");
        return wrap(`<ActionLink className="${c}__e" href={${js(href)}}${b.props.newTab ? " newTab" : ""} effects={${fx}}>${label}</ActionLink>`);
      }
      const tab = b.props.newTab ? ` target="_blank" rel="noopener noreferrer"` : "";
      return wrap(`<a className="${c}__e" href={${js(href)}}${tab}>${label}</a>`);
    }
    case "logo": {
      // The brand kit's logo, else its name in the heading font.
      const name = theme.brandName || "Your brand";
      ctx.sheet.add(`.${c}__e`, () => logoBoxStyle(b));
      const tall = num(b.props.height, 36);
      const logo = picture(ctx, logoSrc(b, theme), (ratio) => `${Math.ceil(tall * ratio)}px`);
      const { src } = logo;
      ctx.logos.set(b.id, logoSrc(b, theme));
      // Another logo for the other look: both are on the page, and CSS shows one.
      const swap = ctx.other && ctx.other.logos.get(b.id) !== logoSrc(b, theme) ? picture(ctx, ctx.other.logos.get(b.id), (ratio) => `${Math.ceil(tall * ratio)}px`) : null;
      const to = safeHref(str(b.props.href, "/") || "/");
      checkLink(to, ctx);
      const href = siteHref(to, ctx);
      if (src) {
        ctx.sheet.add(`.${c}__i`, () => logoImgStyle(b));
        const img = (p: typeof logo, look = "") => `\n  {/* eslint-disable-next-line @next/next/no-img-element */}\n  <img className="${c}__i${look && ` only-${look}`}" src={${js(p.src!)}}${imgAttrs(ctx, p)} alt={${js(name)}} />`;
        const both = swap?.src ? img(logo, lookOf(ctx.other!.look)) + img(swap, ctx.other!.look) : img(logo);
        return wrap(`<a className="${c}__e" href={${js(href)}} aria-label={${js(name)}}>${both}\n</a>`);
      }
      ctx.sheet.add(`.${c}__t`, () => logoTextStyle(b));
      return wrap(`<a className="${c}__e" href={${js(href)}}>\n  <span className="${c}__t">{${js(name)}}</span>\n</a>`);
    }
    case "image": {
      ctx.sheet.add(`.${c}__e`, (bp) => imageFrameStyle(b, theme, fill(bp)));
      const zoomed = zoomsIn(b);
      if (zoomed) ctx.sheet.add(`.${c}__z`, (bp) => imageZoomStyle(b, fill(bp), bp));
      const frame = (inner: string) => wrap(zoomed ? `<div className="${c}__e">\n  <div className="${c}__z">\n${indent(inner, 4)}\n  </div>\n</div>` : `<div className="${c}__e">\n${indent(inner, 2)}\n</div>`);
      const alt = str(b.props.alt);
      const srcCol = boundColumn(b, "src");
      if (srcCol && ctx.record) {
        // The row's URL, or the placeholder while there is none.
        ctx.sheet.add(`.${c}__i`, (bp) => ({ ...imagePlaceholderStyle(b, fill(bp)), ...imgStyle(b, fill(bp), bp) }));
        ctx.rowParts.add("RowImage");
        const altCol = boundColumn(b, "alt");
        return frame(`<RowImage className="${c}__i" column={${js(srcCol)}} alt={${js(alt)}}${altCol ? ` altColumn={${js(altCol)}}` : ""} />`);
      }
      const itemSrc = srcCol && ctx.item ? itemValue(srcCol, ctx) : null;
      if (itemSrc) {
        // The item's picture, or the placeholder when it has none.
        ctx.sheet.add(`.${c}__i`, (bp) => ({ ...imagePlaceholderStyle(b, fill(bp)), ...imgStyle(b, fill(bp), bp) }));
        const altField = bound(b, "alt", ctx)?.slice(1, -1);
        const text = altField ?? js(alt);
        return frame(`{${itemSrc} ? (\n  // eslint-disable-next-line @next/next/no-img-element\n  <img className="${c}__i" src={String(${itemSrc})}${contentAttrs(ctx, itemSrc, shownWidth(b, parent, ctx, b.props.fit === false, onSquares || b.props.fit !== false ? undefined : num(b.props.height, 320)))} alt={${text}} />\n) : (\n  <div className="${c}__i" role="img" aria-label={${altField ? `${altField} || "Image"` : js(alt || "Image")}} />\n)}`);
      }
      const cover = b.props.fit === false;
      const pic = picture(ctx, b.props.src, shownWidth(b, parent, ctx, cover, onSquares || !cover ? undefined : num(b.props.height, 320)), Math.max(...BPS.map((bp) => cropAt(b, bp)?.zoom ?? 1)));
      const { src } = pic;
      if (!src) {
        ctx.sheet.add(`.${c}__i`, (bp) => imagePlaceholderStyle(b, fill(bp)));
        return wrap(`<div className="${c}__e">\n  <div className="${c}__i" role="img" aria-label={${js(alt || "Image")}} />\n</div>`);
      }
      ctx.sheet.add(`.${c}__i`, (bp) => imgStyle(b, fill(bp), bp));
      return frame(`{/* eslint-disable-next-line @next/next/no-img-element */}\n<img className="${c}__i" src={${js(src)}}${imgAttrs(ctx, pic, true)} alt={${js(alt)}} />`);
    }
    case "video": {
      ctx.sheet.add(`.${c}__e`, (bp) => videoShellStyle(b, fill(bp)));
      const raw = str(b.props.src).trim();
      const embed = raw && !raw.startsWith("asset:") ? embedUrl(raw) : null;
      const src = embed ?? media(ctx, raw);
      if (!src) return wrap(`<div className="${c}__e" />`);
      ctx.sheet.add(`.${c}__i`, () => (embed ? iframeStyle : videoStyle));
      ctx.needsVideo = true;
      const poster = media(ctx, b.props.poster, 1600);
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
    case "embed": {
      ctx.sheet.add(`.${c}__e`, (bp) => embedShellStyle(b, fill(bp)));
      const e = embedOf(b);
      if (!e) {
        if (b.props.mode !== "html" && str(b.props.url).trim()) ctx.warnings.push(`An embed on “${ctx.page}” has a link that can't be embedded (it needs https://), so it was left empty.`);
        return wrap(`<div className="${c}__e" />`);
      }
      if (e.kind === "html" && !e.isolated) {
        // Runs on the page itself: the visitor's browser adds the code, scripts included, after the page loads.
        ctx.widgets.add("EmbedCode");
        ctx.sheet.add(`.${c}__i`, () => embedInlineStyle);
        return wrap(`<div className="${c}__e">\n  <EmbedCode className="${c}__i" html={${js(e.html)}} />\n</div>`);
      }
      ctx.sheet.add(`.${c}__i`, () => embedFrameStyle);
      const frame =
        e.kind === "url"
          ? `<iframe className="${c}__i" src={${js(e.src)}} title={${js(e.title)}} allow=${js(EMBED_ALLOW)} referrerPolicy="strict-origin-when-cross-origin" loading="lazy" />`
          : `<iframe className="${c}__i" srcDoc={${js(embedDoc(e.html))}} title={${js(e.title)}} sandbox=${js(EMBED_SANDBOX)} loading="lazy" />`;
      return wrap(`<div className="${c}__e">\n  ${frame}\n</div>`);
    }
    case "collection":
      return wrap(isFiltered(b) ? lazily(ctx, () => collection(b, ctx, c)) : collection(b, ctx, c));
    case "article":
    case "postInfo": {
      const inner = b.type === "article" ? article(b, ctx, c) : postInfo(b, ctx, c);
      return inner ? wrap(inner) : "";
    }
    case "table":
    case "form":
      return wrap(dataBlock(b, ctx, c));
    case "mobileMenu":
      return fullMenu(b, ctx, c, wrap);
    case "tabs":
    case "accordion":
    case "carousel":
    case "popup":
    case "chart":
    case "marquee":
    case "story":
    case "compare":
      return wrap(widget(b, parent, ctx, c, fill));
    case "photoGallery":
    case "openingHours":
    case "mapEmbed":
    case "booking":
    case "contactForm":
    case "contactButton":
    case "countdown":
    case "siteSearch":
    case "lookSwitch":
    case "socialLinks": {
      const inner = siteBlock(b, parent, ctx, c, fill);
      return inner ? wrap(inner) : "";
    }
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

/** A Dropdown, or a button set to be one: components/Dropdown with the options' links. */
function dropdown(b: Block, ctx: Ctx, c: string, wrap: (inner: string) => string): string {
  const options = dropdownOptions(b);
  if (!options.length) {
    ctx.warnings.push(`A dropdown on “${ctx.page}” has no options, so it was left out.`);
    return "";
  }
  ctx.widgets.add("Dropdown");
  ctx.sheet.add(`.${c}__e`, () => dropdownStyle(b, ctx.project.theme));
  const look = dropdownListStyle(b);
  const own = Object.keys(look).length > 0;
  if (own) ctx.sheet.add(`.${c}__l`, () => look);
  const items = options.map((o) => {
    checkLink(safeHref(o.href), ctx);
    const words = splitVars(o.label).length > 1 ? `<>${textJsx(o.label, ctx)}</>` : js(o.label);
    return `{ label: ${words}, href: ${js(siteHref(safeHref(o.href), ctx))}${o.newTab ? ", newTab: true" : ""} }`;
  });
  const label = bound(b, "label", ctx) ?? textJsx(str(b.props.label, "Button"), ctx);
  return wrap(`<Dropdown\n  className="${c}__e"${own ? `\n  listClass="${c}__l"` : ""}\n  align="${dropdownAlign(b)}"\n  options={[\n${indent(items.join(",\n"), 4)}\n  ]}\n>\n  ${label}\n</Dropdown>`);
}

/** A Full-screen menu: components/FullMenu with its links. */
function fullMenu(b: Block, ctx: Ctx, c: string, wrap: (inner: string) => string): string {
  const { theme, settings } = ctx.project;
  const links = menuLinks(b);
  if (!links.length) {
    ctx.warnings.push(`A full-screen menu on “${ctx.page}” has no links, so it was left out.`);
    return "";
  }
  ctx.widgets.add("FullMenu");
  ctx.sheet.add(`.${c}__e`, () => menuButtonStyle(b, theme));
  const look = menuPanelStyle(b);
  const own = Object.keys(look).length > 0;
  if (own) ctx.sheet.add(`.${c}__m`, () => look);
  const words = (text: string) => (splitVars(text).length > 1 ? `<>${textJsx(text, ctx)}</>` : js(text));
  const to = (href: string) => {
    checkLink(safeHref(href), ctx);
    return js(siteHref(safeHref(href), ctx));
  };
  const items = links.map((x) => `{ label: ${words(x.label)}, href: ${x.href ? to(x.href) : `""`}${x.newTab ? ", newTab: true" : ""}${x.sub ? ", sub: true" : ""} }`);
  const cta = menuCta(b);
  const name = siteWords(settings.language);
  const label = str(b.props.label).trim();
  const note = str(b.props.note).trim();
  const logo = menuLogo(b);
  let mark = "";
  if (logo) {
    const brand = theme.brandName || "Your brand";
    const tall = num(logo.props.height, 34);
    const sized = (ratio: number) => `${Math.ceil(tall * ratio)}px`;
    const file = picture(ctx, logoSrc(logo, theme), sized);
    ctx.logos.set(b.id, logoSrc(logo, theme));
    // Another logo for the other look, as in a Logo block.
    const swap = ctx.other && ctx.other.logos.get(b.id) !== logoSrc(logo, theme) ? picture(ctx, ctx.other.logos.get(b.id), sized) : null;
    ctx.sheet.add(`.${c}__i`, () => (file.src ? logoImgStyle(logo) : logoTextStyle(logo)));
    const img = (p: typeof file, look = "") => `<img className="${c}__i${look && ` only-${look}`}" src={${js(p.src!)}}${imgAttrs(ctx, p)} alt={${js(brand)}} />`;
    mark = file.src ? (swap?.src ? `<>${img(file, lookOf(ctx.other!.look))}${img(swap, ctx.other!.look)}</>` : img(file)) : `<span className="${c}__i">{${js(brand)}}</span>`;
  }
  const props = [
    `className="${c}__e"`,
    ...(own ? [`menuClass="${c}__m"`] : []),
    `icon="${menuIcon(b)}"`,
    `name={${js(label || name.menu)}}`,
    `close={${js(name.close)}}`,
    ...(b.props.menuAlign === "center" ? [`align="center"`] : []),
    ...(mark ? [`logo={\n    ${/^(<>)?<img/.test(mark) ? "// eslint-disable-next-line @next/next/no-img-element\n    " : ""}${mark}\n  }`] : []),
    `items={[\n${indent(items.join(",\n"), 4)}\n  ]}`,
    ...(cta.label ? [`cta={{ label: ${words(cta.label)}, href: ${to(cta.href)} }}`] : []),
    ...(note ? [`note={${js(note)}}`] : []),
  ];
  return wrap(`<FullMenu\n  ${props.join("\n  ")}\n${label ? `>\n  ${textJsx(label, ctx)}\n</FullMenu>` : "/>"}`);
}

/** JSX for one chart shape. */
function svgShape(sh: Shape): string {
  const attrs = Object.entries(sh.attrs).map(([k, v]) => (typeof v === "number" ? `${k}={${v}}` : `${k}={${js(v)}}`));
  if (sh.style) attrs.push(`style={${JSON.stringify(sh.style)}}`);
  const inner = `${sh.title ? `<title>{${js(sh.title)}}</title>` : ""}${sh.text !== undefined ? `{${js(sh.text)}}` : ""}`;
  return inner ? `<${sh.tag} ${attrs.join(" ")}>${inner}</${sh.tag}>` : `<${sh.tag} ${attrs.join(" ")} />`;
}

/** Tabs, Accordion, Carousel, Popup and Chart: CSS from lib/widgets, markup or a small client component. */
function widget(b: Block, parent: Block, ctx: Ctx, c: string, fill: (bp: Breakpoint) => boolean): string {
  const theme = ctx.project.theme;
  const s = styleOf(b);
  const rules = (base: string, parts: Record<string, CSSProperties | ((bp: Breakpoint) => CSSProperties)>) => {
    for (const [sel, st] of Object.entries(parts)) ctx.sheet.add(sel ? `${base} ${sel}` : base, typeof st === "function" ? st : () => st);
  };
  const box = () => ({ ...boxStyle(s, theme), ...textStyle(s, true) });

  if (b.type === "tabs") {
    const st = tabsStyles(b);
    const items = textItems(b);
    ctx.sheet.add(`.${c}__e`, box);
    rules(`.${c}__t`, { "": st.root, ".tb-list": st.list, ".tb-tab": st.tab, ".tb-tab[aria-selected=true]": st.active, ".tb-panels": st.panels, ".tb-panel": st.panel, ".tb-panel:not([data-active])": st.inactive });
    ctx.widgets.add("Tabs");
    const titles = items.map((it, i) => it.title || `Tab ${i + 1}`);
    const panels = items.map((it) => `<>${rich(it.text, ctx)}</>`);
    return `<div className="${c}__e">\n  <Tabs\n    className="${c}__t"\n    titles={${JSON.stringify(titles)}}\n    panels={[\n${indent(panels.join(",\n"), 6)}\n    ]}\n  />\n</div>`;
  }
  if (b.type === "accordion") {
    const st = accordionStyles(b);
    ctx.sheet.add(`.${c}__e`, box);
    rules(`.${c}__a`, {
      "": st.root,
      details: st.item,
      summary: st.summary,
      "summary::-webkit-details-marker": { display: "none" },
      ".ac-m": st.marker,
      ".ac-b": st.bar,
      ".ac-b + .ac-b": { transform: "rotate(90deg)" },
      "details[open] .ac-b + .ac-b": { transform: "rotate(0deg)" },
      ".ac-p": st.panel,
    });
    const name = b.props.single !== false ? ` name=${js(c)}` : "";
    const items = textItems(b).map(
      (it, i) =>
        `<details${name}${i === 0 && b.props.openFirst !== false ? " open" : ""}>\n  <summary>\n    <span>{${js(it.title || `Question ${i + 1}`)}}</span>\n    <span className="ac-m" aria-hidden="true">\n      <span className="ac-b" />\n      <span className="ac-b" />\n    </span>\n  </summary>\n  <div className="ac-p">${rich(it.text, ctx)}</div>\n</details>`,
    );
    return `<div className="${c}__e">\n  <div className="${c}__a">\n${indent(items.join("\n"), 4)}\n  </div>\n</div>`;
  }
  if (b.type === "carousel") {
    const st = (bp: Breakpoint) => carouselStyles(b, fill(bp));
    const one = st("desktop");
    rules(`.${c}__e`, {
      "": (bp) => st(bp).root,
      ".cr-track": one.track,
      ".cr-track::-webkit-scrollbar": { display: "none" },
      ".cr-slide": one.slide,
      ".cr-img": one.img,
      ".cr-empty": one.empty,
      ".cr-caption": one.caption,
      ".cr-arrow": one.arrow,
      ".cr-prev": one.prev,
      ".cr-next": one.next,
      ".cr-dots": one.dots,
      ".cr-dot": one.dot,
      ".cr-dot[aria-current=true]": one.dotActive,
    });
    ctx.widgets.add("Carousel");
    const width = shownWidth(b, parent, ctx, b.props.fit !== "contain", isCellParent(parent) ? undefined : num(b.props.height, 360));
    const slidePicture = (from: string) => {
      const { width: _w, height: _h, ...rest } = { width: 0, height: 0, ...picture(ctx, from, width) };
      return rest;
    };
    const list = slides(b).map((sl) => ({ ...slidePicture(sl.src), alt: sl.alt, caption: sl.caption }));
    const props = { slides: list, arrows: b.props.arrows !== false, dots: b.props.dots !== false, autoplay: !!b.props.autoplay, interval: Math.max(2, num(b.props.interval, 5)) };
    return `<Carousel className="${c}__e" {...${JSON.stringify(props)}} />`;
  }
  if (b.type === "marquee") {
    ctx.effectsCss = true;
    const m = strip(b);
    ctx.sheet.add(`.${c}__e`, box);
    ctx.sheet.add(`.${c}__m`, () => m.vars);
    const items = m.items.map((it) => ({ text: it.text, pic: picture(ctx, it.src, (ratio) => `${Math.ceil(num(b.props.size, 40) * ratio)}px`) })).filter((it) => it.pic.src || it.text);
    const li = (more: boolean) =>
      items.map((it) => `<li className="mq-item${more ? " mq-more" : ""}"${more ? ` aria-hidden="true"` : ""}>${it.pic.src ? `\n  {/* eslint-disable-next-line @next/next/no-img-element */}\n  <img src={${js(it.pic.src)}}${"srcSet" in it.pic ? imgAttrs(ctx, it.pic, true) : ""} alt={${js(it.text)}} />\n` : `{${js(it.text)}}`}</li>`).join("\n");
    const set = Array.from({ length: m.repeat }, (_, i) => li(i > 0)).join("\n");
    // The second copy follows the first, so the strip never ends.
    return `<div className="${c}__e">\n  <div className="mq ${c}__m" data-dir="${m.direction}"${m.fade ? " data-fade" : ""}${m.gray ? " data-gray" : ""}>\n    <div className="mq-row">\n      <ul className="mq-set">\n${indent(set, 8)}\n      </ul>\n      <ul className="mq-set" aria-hidden="true">\n${indent(set, 8)}\n      </ul>\n    </div>\n  </div>\n</div>`;
  }
  if (b.type === "story") {
    ctx.effects = ctx.effectsCss = true;
    const { steps, kind, side } = storyOf(b);
    ctx.sheet.add(`.${c}__e`, () => ({ ...box(), height: "100%" }));
    const html = steps.map((x, i) => {
      const p = picture(ctx, x.src, shownWidth(b, parent, ctx, true));
      const pic = p.src ? `{/* eslint-disable-next-line @next/next/no-img-element */}\n    <img src={${js(p.src)}}${imgAttrs(ctx, p)} alt={${js(x.alt)}} />` : "";
      return `<div className="st-step"${i ? "" : " data-on"}>\n  <div className="st-pic">${pic ? `\n    ${pic}\n  ` : ""}</div>\n  <div className="st-text">\n    <h3 className="st-title">{${js(x.title)}}</h3>\n    <p className="st-body">${rich(x.text, ctx)}</p>\n  </div>\n</div>`;
    });
    return `<div className="${c}__e">\n  <div className="st" data-story data-kind="${kind}" data-side="${side}">\n    <div className="st-in">\n${indent(html.join("\n"), 6)}\n    </div>\n    <div className="st-dots" aria-hidden="true">${steps.map((_, i) => `<i${i ? "" : " data-on"} />`).join("")}</div>\n  </div>\n</div>`;
  }
  if (b.type === "compare") {
    ctx.effectsCss = true;
    ctx.widgets.add("Compare");
    const { before, after, vars, height } = compareOf(b);
    ctx.sheet.add(`.${c}__c`, (bp) => ({ ...vars, height: fill(bp) ? "100%" : height, minHeight: 200 }));
    ctx.sheet.add(`.${c}__e`, (bp) => ({ ...box(), ...(fill(bp) ? { height: "100%" } : {}) }));
    const img = (x: typeof before, more: string) => {
      const p = picture(ctx, x.src, shownWidth(b, parent, ctx, true, isCellParent(parent) ? undefined : height));
      return p.src ? `{/* eslint-disable-next-line @next/next/no-img-element */}\n<img className="ba-img${more}" src={${js(p.src)}}${imgAttrs(ctx, p)} alt={${js(x.alt)}} />` : `<div className="ba-img${more || " ba-none"}" />`;
    };
    const tag = (x: typeof before, k: string) => (x.label ? `\n<span className="ba-tag ba-tag--${k}">{${js(x.label)}}</span>` : "");
    const inner = `${img(before, "")}\n${img(after, " ba-after")}${tag(before, "a")}${tag(after, "b")}`;
    return `<div className="${c}__e">\n  <Compare className="${c}__c" start={${parseFloat(vars["--ba-x"])}} label={${js(`Compare: ${before.label || "before"} and ${after.label || "after"}`)}}>\n${indent(inner, 4)}\n  </Compare>\n</div>`;
  }
  if (b.type === "popup") {
    const st = popupStyles(b);
    rules(`.${c}__e`, {
      ".pp-trigger": buttonElementStyle(b, theme),
      ".pp-dialog": st.dialog,
      ".pp-dialog::backdrop": st.backdrop,
      ".pp-panel": st.panel,
      ".pp-image": st.image,
      ".pp-title": st.title,
      ".pp-text": st.text,
      ".pp-cta": st.cta,
      ".pp-close": st.close,
    });
    ctx.widgets.add("Popup");
    const title = str(b.props.title);
    const titleId = `${c}-title`;
    const pic = picture(ctx, b.props.image, (ratio) => `max(min(100vw, 560px), ${Math.ceil(200 * ratio)}px)`);
    const img = pic.src;
    const cta = str(b.props.ctaLabel);
    if (cta) checkLink(safeHref(b.props.ctaHref), ctx);
    const parts = [
      img ? `{/* eslint-disable-next-line @next/next/no-img-element */}\n<img className="pp-image" src={${js(img)}}${imgAttrs(ctx, pic)} alt="" />` : "",
      title ? `<h2 className="pp-title" id=${js(titleId)}>{${js(title)}}</h2>` : "",
      str(b.props.text) ? `<p className="pp-text">${rich(str(b.props.text), ctx)}</p>` : "",
      cta ? `<a className="pp-cta" href={${js(siteHref(safeHref(b.props.ctaHref), ctx))}}>{${js(cta)}}</a>` : "",
    ].filter(Boolean);
    const load = b.props.opens === "load";
    const props = [
      `className="${c}__e"`,
      `id=${js(b.id)}`,
      `opens=${js(load ? "load" : "click")}`,
      load ? `delay={${Math.max(0, num(b.props.delay, 3))}} once={${b.props.once !== false}}` : `label={${js(str(b.props.label, "Open"))}}`,
      title ? `titleId=${js(titleId)}` : "",
    ].filter(Boolean);
    return `<Popup ${props.join(" ")}>\n${indent(parts.join("\n"), 2)}\n</Popup>`;
  }
  // Chart: a static SVG, drawn by the same function as on the canvas.
  const st = (bp: Breakpoint) => chartStyles(b, fill(bp));
  const m = chartModel(b);
  ctx.sheet.add(`.${c}__e`, (bp) => ({ ...box(), ...(fill(bp) ? { height: "100%" } : {}) }));
  rules(`.${c}__ch`, { "": (bp) => st(bp).root, h3: st("desktop").title, svg: (bp) => st(bp).svg, ul: st("desktop").legend, li: st("desktop").item, ".sw": st("desktop").swatch, ".v": { color: "var(--fg)", fontWeight: 600 } });
  const title = str(b.props.title);
  const legend = m.legend.length
    ? `\n  <ul>\n${m.legend.map((l) => `    <li>\n      <span className="sw" aria-hidden="true" style={{ background: ${js(l.color)} }} />\n      {${js(l.label)}} <span className="v">{${js(l.value)}}</span>\n    </li>`).join("\n")}\n  </ul>`
    : "";
  return `<div className="${c}__e">\n<div className="${c}__ch">${title ? `\n  <h3>{${js(title)}}</h3>` : ""}\n  <svg viewBox="0 0 ${m.width} ${m.height}" role="img" aria-label={${js(m.summary)}} preserveAspectRatio="xMidYMid meet">\n${indent(m.shapes.map(svgShape).join("\n"), 4)}\n  </svg>${legend}\n</div>\n</div>`;
}

/** Photo gallery and business blocks: a component from src/site with this block's settings. */
function siteBlock(b: Block, parent: Block, ctx: Ctx, c: string, fill: (bp: Breakpoint) => boolean): string | null {
  const theme = ctx.project.theme;
  const { language } = ctx.project.settings;
  const s = styleOf(b);
  const use = (name: SiteBlock, props: Record<string, unknown>) => {
    ctx.widgets.add(name);
    return `<${name} className="${c}__e" {...${JSON.stringify(props)}} />`;
  };
  switch (b.type) {
    case "photoGallery": {
      const photos = photosOf(b).flatMap((p) => {
        // A photo is one column wide, or wider where its sides are cut off to fit the shape.
        const width = (ratio: number) => shownWidth(b, parent, ctx, false, 0, (bp) => gridCols(b, bp) / photoOverflow(b, ratio))(ratio);
        const { src, ...sizes } = picture(ctx, p.src, width);
        return src ? [{ ...p, src, ...sizes }] : [];
      });
      if (!photos.length) {
        ctx.warnings.push(`A photo gallery on “${ctx.page}” has no photos, so it was left out.`);
        return null;
      }
      // Corners belong to the photos, not to the box around them.
      ctx.sheet.add(`.${c}__e`, (bp) => ({ ...boxStyle({ ...s, radius: undefined }, theme), ...galleryVars(b, bp) }));
      if (b.props.filter) ctx.galleryFilter = true;
      return use("PhotoGallery", { photos: b.props.filter ? photos : photos.map(({ category: _, ...p }) => p), ...gallerySettings(b, language) });
    }
    case "openingHours":
      ctx.sheet.add(`.${c}__e`, () => ({ ...boxStyle(s, theme), ...textStyle(s, true), ...textStyle(s, false) }));
      return use("OpeningHours", hoursSettings(b, language));
    case "mapEmbed": {
      const src = mapSrc(b, language);
      if (!src) {
        ctx.warnings.push(`A map on “${ctx.page}” has no address, so it was left out.`);
        return null;
      }
      ctx.sheet.add(`.${c}__e`, (bp) => ({ ...boxStyle(s, theme, "var(--site-radius)"), height: fill(bp) ? "100%" : num(b.props.height, 360), minHeight: 120 }));
      return use("MapEmbed", { src, ...mapSettings(b, language, ctx.project.consent) });
    }
    case "booking": {
      const settings = bookingSettings(b, language, ctx.project.consent, theme);
      if (!settings) {
        ctx.warnings.push(`A booking block on “${ctx.page}” has no booking link, so it was left out.`);
        return null;
      }
      ctx.sheet.add(`.${c}__e`, (bp) => bookingStyle(b, theme, fill(bp), bp));
      return use("Booking", settings);
    }
    case "contactForm": {
      const settings = contactFormSettings(b, language);
      if (!settings.fields.length) {
        ctx.warnings.push(`A contact form on “${ctx.page}” has no fields, so it was left out.`);
        return null;
      }
      if (settings.noteLink) {
        checkLink(settings.noteLink.href, ctx);
        settings.noteLink.href = siteHref(settings.noteLink.href, ctx);
      }
      const target = contactTarget(b, language, siteName(ctx.project.settings) || ctx.project.settings.name);
      if (!target.to.length) ctx.warnings.push(`A contact form on “${ctx.page}” has no email address to send to, so its messages are only saved in the database.`);
      // Copies of a page can hold the same block with other settings.
      let id = b.id;
      for (let n = 2; ctx.contactForms[id] && JSON.stringify(ctx.contactForms[id]) !== JSON.stringify(target); n++) id = `${b.id}-${n}`;
      ctx.contactForms[id] = target;
      ctx.sheet.add(`.${c}__e`, () => ({ ...boxStyle(s, theme), ...textStyle(s, true), ...textStyle(s, false) }));
      return use("ContactForm", { id, ...settings });
    }
    case "contactButton":
      if ("problem" in contactHref(b)) {
        ctx.warnings.push(`A contact button on “${ctx.page}” has no usable number or address, so it was left out.`);
        return null;
      }
      ctx.sheet.add(`.${c}__e`, () => contactStyle(b, theme));
      return use("ContactButton", contactSettings(b, language));
    case "siteSearch":
      ctx.sheet.add(`.${c}__e`, () => searchStyle(b, theme));
      return use("SiteSearch", searchSettings(b, ctx.project));
    case "lookSwitch":
      ctx.sheet.add(`.${c}__e`, () => switchStyle(b, theme));
      return use("LookSwitch", switchSettings(b, ctx.project));
    case "countdown": {
      const settings = countdownSettings(b, language);
      if (!settings) {
        ctx.warnings.push(`A countdown on “${ctx.page}” has no date, so it was left out.`);
        return null;
      }
      ctx.sheet.add(`.${c}__e`, () => countdownStyle(b, theme));
      return use("Countdown", settings);
    }
    default: {
      if (socialItems(b).some((x) => x.raw.trim() && !x.url)) ctx.warnings.push(`A social link on “${ctx.page}” isn't a web address, so it was left out.`);
      ctx.sheet.add(`.${c}__e`, () => ({ ...boxStyle(s, theme), ...textStyle(s, true), ...textStyle(s, false), ...socialVars(b) }));
      return use("SocialLinks", socialSettings(b));
    }
  }
}

/** A value worked out from an item's field, kept in the content file under a key of its own: "_date_long". Returns the key. */
function extra(ctx: Ctx, col: CmsCollection, fieldId: string, kind: "long" | "minutes" | "article" | "picture"): string {
  const key = `_${fieldKey(col, fieldId)}_${kind}`;
  const { language } = ctx.project.settings;
  const title = titleField(col)?.id;
  const value = (item: CmsItem): unknown => {
    const v = item.data[fieldId];
    if (kind === "long") return longDate(v, language) || null;
    if (kind === "minutes") return readingTime(str(v), language) || null;
    if (kind === "picture") {
      const p = picture(ctx, v, () => "(max-width: 1440px) 100vw, 1440px");
      return p.src ? { ...p, alt: (title && str(item.data[title])) || "" } : null;
    }
    return parseArticle(str(v)).flatMap((x): ArticleBlock[] => {
      if (x.t !== "img") {
        for (const r of "runs" in x ? x.runs : "items" in x ? x.items.flat() : []) if (r.href) checkLink(r.href, { ...ctx, page: str(title && item.data[title]) || col.name });
        return [x];
      }
      // The width of the text column.
      const p = picture(ctx, x.src, () => "(max-width: 860px) 100vw, 860px");
      return p.src ? [{ ...x, ...p, src: p.src }] : [];
    });
  };
  const of = ctx.extras.get(col.id) ?? new Map();
  ctx.extras.set(col.id, of.set(key, value));
  return key;
}

/** The page's item's field a block is connected to; null when there is none. */
function itemField(b: Block, prop: string, ctx: Ctx): string | null {
  const id = ctx.item ? boundColumn(b, prop) : null;
  return id && itemValue(id, ctx) ? id : null;
}

/** The text of the page's post. */
function article(b: Block, ctx: Ctx, c: string): string | null {
  const text = itemField(b, "text", ctx);
  if (!text) {
    ctx.warnings.push(`An article on “${ctx.page}” isn't connected to a post, so it was left out.`);
    return null;
  }
  const cover = itemField(b, "cover", ctx);
  ctx.widgets.add("Article");
  ctx.sheet.add(`.${c}__e`, (bp) => articleStyle(b, bp, ctx.project.theme));
  return `<Article className="${c}__e" blocks={entry[${js(extra(ctx, ctx.item!, text, "article"))}]}${cover ? ` cover={entry[${js(extra(ctx, ctx.item!, cover, "picture"))}]}` : ""} />`;
}

/** Date, author, category and reading time of the page's post, in one line. */
function postInfo(b: Block, ctx: Ctx, c: string): string | null {
  const parts = (["category", "date", "author", "minutes"] as const).flatMap((prop) => {
    const id = itemField(b, prop, ctx);
    if (!id) return [];
    const kind = prop === "date" ? "long" : prop === "minutes" ? "minutes" : null;
    return [`entry[${js(kind ? extra(ctx, ctx.item!, id, kind) : fieldKey(ctx.item!, id))}]`];
  });
  if (!parts.length) {
    ctx.warnings.push(`Post details on “${ctx.page}” have nothing to show, so they were left out.`);
    return null;
  }
  ctx.sheet.add(`.${c}__e`, () => paragraphStyle(b, ctx.project.theme));
  return `<p className="${c}__e">{[${parts.join(", ")}].filter(Boolean).join(" · ")}</p>`;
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
  const img = key("imageField");
  const title = key("titleField");
  const text = key("textField");
  // Label and date in one small line.
  const tag = key("tagField");
  const dateField = col.fields.find((f) => f.id === b.props.dateField);
  const small = [tag ? `item[${js(tag)}]` : "", dateField ? `item[${js(extra(ctx, col, dateField.id, "long"))}]` : ""].filter(Boolean);
  const meta = small.length ? `{[${small.join(", ")}].filter(Boolean).join(" · ")}` : "";
  // Which items, and in what order.
  const sort = key("sortField");
  const pick = (list: string) => {
    if (b.props.skipCurrent && ctx.item?.id === col.id) list = `${list}.filter((item) => item.id !== entry.id)`;
    if (!sort) return list;
    ctx.needsSort = true;
    return `sortBy(${list}, ${js(sort)}, ${b.props.sortDesc !== false})`;
  };
  // With a filter for visitors, every item goes on the page: picking a category can show ones past the limit.
  const limit = Math.max(1, Math.round(num(b.props.limit, 6)));
  const filter = col.fields.some((f) => f.id === b.props.filterField) ? key("filterField") : null;
  const rows = (list: string) => (filter ? list : `${list}.slice(0, ${limit})`);
  const grid = (list: string, cards: string) => {
    if (!filter) return `<div className="${c}__e">\n  <div className="${c}__grid">\n${indent(cards, 4)}\n  </div>\n</div>`;
    ctx.widgets.add("Filter");
    return `<div className="${c}__e">\n  <Filter name={${js(c)}} className="${c}__grid" settings={${JSON.stringify(filterSettings(b, ctx.project.settings.language))}} of={${list}.map((item) => String(item[${js(filter)}] ?? ""))} limit={${limit}}>\n${indent(cards, 4)}\n  </Filter>\n</div>`;
  };
  if (listLook(b)) return bigCards({ b, ctx, c, col, img, title, text, meta, list: pick(`(${varName} as Record<string, unknown>[])`), rows, grid });
  ctx.sheet.add(`.${c}__grid`, (bp) => collectionStyles.grid(b, bp));
  ctx.sheet.add(`.${c}__card`, () => collectionStyles.card);
  const parts: string[] = [];
  if (img) {
    ctx.sheet.add(`.${c}__img`, () => collectionStyles.image);
    parts.push(`{item[${js(img)}] ? (\n  // eslint-disable-next-line @next/next/no-img-element\n  <img className="${c}__img" src={String(item[${js(img)}])}${contentAttrs(ctx, `item[${js(img)}]`, shownWidth(b, b, ctx, true, 180, (bp) => gridCols(b, bp)))} alt="" />\n) : null}`);
  }
  if (meta) {
    ctx.sheet.add(`.${c}__m`, () => collectionStyles.meta);
    parts.push(`<p className="${c}__m">${meta}</p>`);
  }
  if (title) {
    ctx.sheet.add(`.${c}__t`, () => collectionStyles.title);
    parts.push(`<h3 className="${c}__t">{String(item[${js(title)}] ?? "") || "Untitled"}</h3>`);
  }
  if (text) {
    ctx.sheet.add(`.${c}__p`, () => collectionStyles.text);
    parts.push(`<p className="${c}__p">{String(item[${js(text)}] ?? "")}</p>`);
  }
  const href = cardLink(b, col, ctx);
  if (href) {
    ctx.sheet.add(`.${c}__card`, () => ({ ...collectionStyles.card, ...collectionStyles.linked }));
    const list = pick(`(${varName} as Record<string, unknown>[])`);
    return grid(list, `{${rows(list)}.map((item) => (\n  <a key={String(item.id)} className="${c}__card" href={${href}}>\n${indent(parts.join("\n"), 4)}\n  </a>\n))}`);
  }
  const list = filter || sort || (b.props.skipCurrent && ctx.item) ? pick(`(${varName} as Record<string, unknown>[])`) : varName;
  return grid(list, `{${rows(list)}.map((item: Record<string, unknown>) => (\n  <article key={String(item.id)} className="${c}__card">\n${indent(parts.join("\n"), 4)}\n  </article>\n))}`);
}

/** Where a list's cards lead, as code; null (with a warning when a page was chosen) when they don't. */
function cardLink(b: Block, col: CmsCollection, ctx: Ctx): string | null {
  const target = b.props.itemPage ? ctx.itemPages.get(str(b.props.itemPage)) : undefined;
  if (target?.collection === col.id) {
    const [before, after] = target.route.split(`:${routeParam(target.route)}`);
    return `${js(before)} + String(item.${ADDRESS})${after ? ` + ${js(after)}` : ""}`;
  }
  if (b.props.itemPage) ctx.warnings.push(`The cards on “${ctx.page}” open a page that doesn't show an item of “${col.name}”, so they don't link anywhere.`);
  return null;
}

/** A collection list with large pictures or pictures beside the text (listCard in lib/styles). */
function bigCards({ b, ctx, c, col, img, title, text, meta, list, rows, grid }: { b: Block; ctx: Ctx; c: string; col: CmsCollection; img: string | null; title: string | null; text: string | null; meta: string; list: string; rows: (list: string) => string; grid: (list: string, cards: string) => string }): string {
  // The first one can be large; it only lists what differs.
  const rule = (part: "card" | "body" | "title" | "text" | "meta" | "image", name: string) => {
    ctx.sheet.add(`.${c}__${name}`, (bp) => listCard(b, bp, false)[part]);
    // With a category picked, all cards are the same size.
    const first = `${isFiltered(b) ? `.${c}__grid:not([data-picked]) > ` : ""}.${c}__card:first-child`;
    if (b.props.firstBig) ctx.sheet.add(part === "card" ? first : `${first} .${c}__${name}`, (bp) => listCard(b, bp, true)[part]);
  };
  ctx.sheet.add(`.${c}__grid`, (bp) => listCard(b, bp, false).grid);
  rule("card", "card");
  rule("body", "b");
  const words: string[] = [];
  if (meta) {
    rule("meta", "m");
    words.push(`<p className="${c}__m">${meta}</p>`);
  }
  if (title) {
    rule("title", "t");
    words.push(`<h3 className="${c}__t">{String(item[${js(title)}] ?? "") || "Untitled"}</h3>`);
  }
  if (text) {
    rule("text", "p");
    words.push(`{item[${js(text)}] ? <p className="${c}__p">{String(item[${js(text)}])}</p> : null}`);
  }
  const parts = [`<div className="${c}__b">\n${indent(words.join("\n"), 2)}\n</div>`];
  if (img) {
    rule("image", "img");
    ctx.sheet.add(`.${c}__none`, () => ({ background: "color-mix(in srgb, var(--fg) 8%, transparent)" }));
    const wide = (bp: Breakpoint) => (b.props.firstBig ? 1 : gridCols(b, bp));
    parts.unshift(`{item[${js(img)}] ? (\n  // eslint-disable-next-line @next/next/no-img-element\n  <img className="${c}__img" src={String(item[${js(img)}])}${contentAttrs(ctx, `item[${js(img)}]`, shownWidth(b, b, ctx, true, undefined, wide))} alt="" />\n) : (\n  <div className="${c}__img ${c}__none" />\n)}`);
  }
  const href = cardLink(b, col, ctx);
  const open = href ? `<a key={String(item.id)} className="${c}__card" href={${href}}>` : `<article key={String(item.id)} className="${c}__card">`;
  return grid(list, `{${rows(list)}.map((item) => (\n  ${open}\n${indent(parts.join("\n"), 4)}\n  </${href ? "a" : "article"}>\n))}`);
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
  // Only the rules that fit each input type go out.
  const fields = formFields(b)
    .filter((f) => def.columns.some((x) => x.name === f.column))
    .map((f) => ({ column: f.column, label: f.label, input: f.input, required: f.required, ...ruleAttrs(f), ...(f.message ? { message: f.message } : {}) }));
  if (!fields.length) ctx.warnings.push(`The form on “${ctx.page}” has no fields.`);
  const f = formStyles(b);
  rule("form", f.form);
  rule("label", f.label);
  rule("label.check", f.check);
  rule("input:not([type=checkbox])", f.input);
  rule("textarea", f.input);
  rule("button", f.button);
  rule("[role=status]", f.status);
  rule(".field", { display: "grid", gap: 4 });
  rule("small.err", f.error);
  rule(":is(input, textarea)[aria-invalid=true]", f.invalid);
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
  // Only collections with an item page need addresses.
  const addresses = [...ctx.itemPages.values()].some((p) => p.collection === col.id) ? cmsAddresses(col) : null;
  const items = col.items
    .filter((i) => i.status === "published")
    .map((i) => {
      const row: Record<string, unknown> = { id: i.id, ...(addresses ? { [ADDRESS]: addresses.get(i.id) } : {}) };
      for (const f of col.fields) {
        const v = i.data[f.id];
        row[fieldKey(col, f.id)] = f.type === "image" ? picture(ctx, v, () => "").src : isRich(f) ? articleWords(str(v)) : (v ?? null);
      }
      for (const [key, value] of ctx.extras.get(col.id) ?? []) row[key] = value(i);
      return row;
    });
  return JSON.stringify(items, null, 2) + "\n";
}

export const DATA_WARNING = "The site reads your database: copy .env.example to .env.local and add your publishable key before running it.";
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

/** A link preview's picture. */
function shareImage(ctx: Ctx, src: string): string | null {
  const p = photo(ctx, src);
  return p ? ctx.pictures.share(p.from) : original(ctx, src);
}

/** An item page's data and per-item metadata. The page's own description and share image, if set, win over the item's. */
function itemPageHead(p: Page, col: CmsCollection, items: string, param: string, ctx: Ctx): string {
  const { settings } = ctx.project;
  const own = pageSeoFields(p.root);
  const seo = pageSeo(p, pageName(p), settings);
  const image = shareImage(ctx, seo.image);
  const key = (f: { id: string } | undefined) => (f ? fieldKey(col, f.id) : null);
  const imageField = own.image ? undefined : col.fields.find((f) => f.type === "image");
  const photos = imageField ? col.items.filter((i) => i.status === "published").filter((i) => photo(ctx, i.data[imageField.id]) && shareImage(ctx, str(i.data[imageField.id]))) : [];
  return itemHead({
    sharePhotos: photos.length > 0,
    items,
    param,
    route: p.route,
    origin: siteOrigin(settings.siteUrl),
    siteName: siteName(settings),
    title: key(titleField(col)),
    description: own.description ? null : key(summaryField(col)),
    image: key(imageField),
    ...(col.fields.some(isRich) ? { date: key(col.fields.find((f) => f.type === "date")) } : {}),
    page: { title: seo.title, description: seo.description || undefined, images: image ? [image] : undefined },
  });
}

/**
 * The logo intro: it covers the page and fades by CSS alone. The script runs before the first paint and
 * hides it when this visit has seen it.
 */
function introMarkup(ctx: Ctx): string {
  ctx.effectsCss = true;
  const { theme } = ctx.project;
  const src = media(ctx, theme.logo, 800);
  // On a dark look, the logo made for it.
  const dark = src && ctx.other?.look === "dark" ? media(ctx, theme.logoDark, 800) : null;
  const img = (from: string, more = "") => `{/* eslint-disable-next-line @next/next/no-img-element */}\n  <img${more} src={${js(from)}} alt="" />`;
  const logo = src ? (dark ? `${img(src, ` className="only-light"`)}\n  ${img(dark, ` className="only-dark"`)}` : img(src)) : `<span>{${js(theme.brandName || siteName(ctx.project.settings))}}</span>`;
  const once = `(function(s){try{if(sessionStorage.getItem("intro"))s.previousElementSibling.hidden=true;else sessionStorage.setItem("intro","1")}catch(e){}})(document.currentScript)`;
  return `<div className="fx-intro" aria-hidden="true" suppressHydrationWarning>\n  ${logo}\n</div>\n<script dangerouslySetInnerHTML={{ __html: ${js(once)} }} />`;
}

/** The announcement bar for the layout, or "" when there is none. */
function announcementTag(project: Project): string {
  const a = project.announcement;
  if (!hasAnnouncement(a)) return "";
  const words = siteWords(project.settings.language);
  const { from, until } = announcementDays(a);
  const href = a.href.trim() ? safeHref(a.href.trim()) : "";
  const props = [
    `id="${announcementId(a)}"`,
    `text={${js(a.text.trim())}}`,
    ...(href ? [`href={${js(href)}}`, ...(a.linkLabel.trim() ? [`linkLabel={${js(a.linkLabel.trim())}}`] : []), ...(a.newTab ? ["newTab"] : [])] : []),
    `look="${a.look}"`,
    ...(a.closable ? [`close={${js(words.close)}}`] : []),
    `name={${js(words.notice)}}`,
    ...(from ? [`from="${from}"`] : []),
    ...(until ? [`until="${until}"`] : []),
  ];
  const script = announcementScript(a);
  return `\n        <AnnouncementBar ${props.join(" ")} />${script ? `\n        <script dangerouslySetInnerHTML={{ __html: ${js(script)} }} />` : ""}`;
}

/** The chat bubble for the layout, or "" when there is none. */
function chatTag({ chat, settings }: Project): string {
  if (!hasChat(chat)) return "";
  const { apps, side, name, label, accent } = chatSettings(chat, settings.language);
  return `\n        <ChatBubble apps={${JSON.stringify(apps)}} side="${side}" name={${js(name)}}${label ? ` label={${js(label)}}` : ""}${accent ? " accent" : ""} />`;
}

/** A page's title, description and link preview, falling back to the site's settings. */
function pageMetadata(p: Page, ctx: Ctx): string {
  const { settings } = ctx.project;
  const seo = pageSeo(p, pageName(p), settings);
  const origin = siteOrigin(settings.siteUrl);
  const image = shareImage(ctx, seo.image);
  if (seo.image && !image && !seo.image.startsWith("asset:")) ctx.warnings.push(`The share image of “${pageName(p)}” isn't a web address, so it was left out.`);
  if (image && !origin && !/^https?:/i.test(image) && !ctx.warnedShare) {
    ctx.warnedShare = true;
    ctx.warnings.push("Share images need the site's address (Settings › Search and sharing) to show in link previews.");
  }
  if (settings.siteUrl.trim() && !origin && !ctx.warnedOrigin) {
    ctx.warnedOrigin = true;
    ctx.warnings.push(`The site address “${settings.siteUrl.trim()}” isn't a web address, so the sitemap was left out.`);
  }
  // A detail page's address changes per row, so it gets no fixed share link.
  const url = origin && !p.route.includes(":") ? p.route : undefined;
  const description = seo.description || undefined;
  const images = image ? [image] : undefined;
  const meta = {
    title: seo.title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { title: seo.title, description, url, siteName: siteName(settings) || undefined, type: "website", images },
    twitter: { card: image ? "summary_large_image" : "summary", title: seo.title, description, images },
    // Password pages stay out of search results too.
    robots: seo.noindex || isLocked(p) ? { index: false, follow: !settings.noindex } : undefined,
  };
  return `export const metadata: Metadata = ${JSON.stringify(meta, null, 2)};\n\n`;
}

function robotsSource(noindex: boolean, origin: string | null): string {
  const rules = noindex ? `{ userAgent: "*", disallow: "/" }` : `{ userAgent: "*", allow: "/" }`;
  return `import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: ${rules},${origin && !noindex ? `\n    sitemap: ${js(`${origin}/sitemap.xml`)},` : ""}
  };
}
`;
}

function sitemapSource(origin: string, routes: string[]): string {
  const entries = routes.map((r) => `    { url: ${js(origin + (r === "/" ? "/" : r))}, changeFrequency: "monthly", priority: ${r === "/" ? 1 : 0.7} },`);
  return `import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
${entries.join("\n")}
  ];
}
`;
}

/** Per page, the sections that get an id in the page: linked to from anywhere on the site, or named by hand. */
function linkedSections(pages: Page[], project: Project, ctx: Ctx): Map<Page, Map<string, string>> {
  const all = new Map(pages.map((p) => [p, sectionAnchors(p.root)]));
  const anchors = (p: Page): Map<string, Anchor> => all.get(p)!;
  const out = new Map(pages.map((p) => [p, new Map([...anchors(p).values()].filter((a) => a.own).map((a) => [a.id, a.name]))]));
  const follow = (href: string, from: Page) => {
    const at = linkedSection(href, from, pages, anchors);
    if (at === "missing") ctx.warnings.push(`“${pageName(from)}” links to ${href}, but that page has no section with that name.`);
    else if (at) out.get(at.page)!.set(at.id, anchors(at.page).get(at.id)!.name);
  };
  const walk = (b: Block, from: Page) => {
    if (b.hidden) return;
    for (const href of linksIn(b)) follow(href, from);
    for (const k of b.children) walk(k, from);
  };
  for (const p of pages) walk(p.root, p);
  if (project.consent.enabled && pages[0] && str(project.consent.policyHref)) follow(str(project.consent.policyHref), pages[0]);
  if (hasAnnouncement(project.announcement) && pages[0] && project.announcement.href.trim()) follow(project.announcement.href.trim(), pages[0]);
  return out;
}

export function compileSite(input: ExportInput): ExportResult {
  const { pages, project } = input;
  // The other look is the same site compiled again with its colours; the result has one page with both looks' CSS.
  const other = looksOn(pages.map((p) => p.root)) ? compileLook(input, null, true).other : null;
  return compileLook(input, other).result;
}

const lookOf = (other: Look): Look => (other === "dark" ? "light" : "dark");

/** One look of the site: its own (with what the other one changes, if there is one), or `asOther`, the other one. */
function compileLook({ pages: raw, project, assetPath, pictureSize }: ExportInput, other: OtherLook | null, asOther = false): { result: ExportResult; other: OtherLook } {
  // Blocks linked to a saved style are written with its look.
  const pages = raw.map((p) => ({ ...p, root: resolveStyles(p.root, project.styles ?? []) }));
  const ctx: Ctx = {
    contactForms: {},
    sheet: new Sheet(),
    project,
    assetPath,
    pictureSize: pictureSize ?? (() => null),
    pictures: new Pictures(),
    needsSrcSet: false,
    room: new Map(),
    lazy: false,
    used: new Set(),
    warnings: [],
    imports: new Map(),
    needsVideo: false,
    needsTable: false,
    needsForm: false,
    widgets: new Set(),
    galleryFilter: false,
    site: new Set(),
    toasts: false,
    textFx: false,
    textFxObserver: false,
    effects: false,
    effectsCss: false,
    pageEnter: false,
    hoverCss: [],
    sticky: false,
    stickyCss: false,
    warnedShare: false,
    warnedOrigin: false,
    rowParts: new Set(),
    record: null,
    item: null,
    needsShow: false,
    needsSort: false,
    extras: new Map(),
    needsSave: false,
    saveEffects: false,
    itemPages: new Map(pages.flatMap((p) => ((id) => (id && project.collections.some((c) => c.id === id) ? [[p.id, { route: p.route, collection: id }] as const] : []))(pageCollection(p.route, p.root.props.rowCollection)))),
    motionCss: new Map(),
    motion: [],
    routes: new Set(pages.map((p) => p.route)),
    pageRoutes: new Map(pages.map((p) => [p.id, p.route])),
    page: "",
    route: "",
    logos: new Map(),
    other,
    sectionIds: new Map(),
  };
  const sectionIds = linkedSections(pages, project, ctx);
  const used = { srcSet: false, show: false, sort: false, save: false, video: false, table: false, form: false, row: false, motion: false, site: false, sectionLinks: false, textFxObserver: false, effects: false, widgets: new Set<Widget>(), content: new Map<string, string>() };
  const pageFiles: Record<string, string> = {};
  // The site's colours, in globals.css. A page with its own background lists only what differs.
  const siteVars = pageVars(pageTheme(project.theme));
  const cssValue = (v: string) => v.replace(/[;{}<>]/g, "");
  const pageLooks: OtherLook["colors"] = new Map();
  // The pages in the other look, their colours included.
  const drawn = pages.map((p) => ({ p, ...(asOther ? otherPage(p.root, project.theme) : { root: p.root, theme: pageTheme(project.theme, p.root) }) }));
  const otherVars = other ? pageVars(pageTheme(otherTheme(project.theme))) : {};
  for (const { p: page, root: drawnRoot, theme: drawnWith } of drawn) {
    const p = asOther ? { ...page, root: drawnRoot } : page;
    const depth = p.route.split("/").filter(Boolean).length;
    const up = "../".repeat(depth + 1);
    const itemPage = ctx.itemPages.get(p.id);
    const item = itemPage ? project.collections.find((c) => c.id === itemPage.collection)! : null;
    const record = item ? null : pageRecord(p.route, p.root.props.rowTable);
    if (item && !item.items.some((i) => i.status === "published")) ctx.warnings.push(`“${item.name}” has no published items, so “${pageName(p)}” has no pages yet.`);
    if (!item && pageCollection(p.route, p.root.props.rowCollection)) ctx.warnings.push(`“${pageName(p)}” shows items of a collection that was deleted.`);
    else if (routeParam(p.route) && !record && !item) ctx.warnings.push(`“${pageName(p)}” has an address with :${routeParam(p.route)} but no table chosen, so it shows no row.`);
    Object.assign(ctx, { imports: new Map(), needsVideo: false, needsTable: false, needsForm: false, widgets: new Set(), site: new Set(), textFxObserver: false, effects: false, sticky: false, rowParts: new Set(), record, item, needsSrcSet: false, needsShow: false, needsSort: false, needsSave: false, motion: [], page: pageName(p), route: p.route, sectionIds: sectionIds.get(page)! });
    // The page's own background, with text that can be read on it: its blocks are drawn with this theme.
    ctx.project = drawnWith === project.theme ? project : { ...project, theme: drawnWith };
    const pageColors = Object.entries(pageVars(drawnWith)).filter(([k, v]) => siteVars[k] !== v);
    // On the whole document, so the colour reaches the window edges and the cookie banner follows it.
    const list = (vars: [string, string][]) => vars.map(([k, v]) => `${k}:${cssValue(v)}`).join(";");
    pageLooks.set(p.id, pageVars(drawnWith));
    // In the other look: what this page has different from the site there, or has changed above.
    const changed = new Set(pageColors.map(([k]) => k));
    const theirs = Object.entries(other?.colors.get(p.id) ?? {}).filter(([k, v]) => changed.has(k) || otherVars[k] !== v);
    const colors = pageColors.length || theirs.length ? `<style>{${js(`${pageColors.length ? `:root:root{${list(pageColors)}}` : ""}${theirs.length ? `:root:root[data-look="${other!.look}"]{${list(theirs)}}` : ""}`)}}</style>` : "";
    // The page's own effects: a reading bar or a cursor, and the logo intro.
    const pageFx = fxAttr(p.root);
    if (pageFx) ctx.effects = ctx.effectsCss = true;
    const intro = effectIn(p.root, "intro") ? introMarkup(ctx) : "";
    // A menu bar and the first real section are what visitors see before scrolling.
    let seen = 0;
    const body = p.root.children.map((b) => ((ctx.lazy = seen >= 2), b.hidden || seen++, emitBlock(b, p.root, ctx))).filter(Boolean).join("\n\n");
    // Room for a sticky bar above a linked section, and sections that appear once the page's row has loaded.
    const sectionLinks = ctx.sectionIds.size > 0 && (!!record || p.root.children.some((b) => b.type === "section" && b.props.pin === "top" && !b.hidden));
    used.sectionLinks ||= sectionLinks;
    // The item page's own data, from the same content file as the collection's lists.
    const itemsVar = item ? `items_${slugify(item.slug).replace(/-/g, "_")}` : "";
    if (item) ctx.imports.set(itemsVar, `content/${item.slug}.json`);
    const address = routeParam(p.route);
    const itemCode = item && address ? itemPageHead(p, item, itemsVar, address, ctx) : "";
    const pictureLib = [itemCode.includes("shareImage(") ? "shareImage" : "", ctx.needsSrcSet ? "srcSet" : ""].filter(Boolean);
    const rowImports = [...(record ? ["RowPage"] : []), ...ctx.rowParts];
    const imports = [
      `import type { Metadata } from "next";`,
      ...(ctx.motion.length ? [`import Motion from "${up}components/Motion";`] : []),
      ...(ctx.needsVideo ? [`import Video from "${up}components/Video";`] : []),
      ...(ctx.needsTable ? [`import DataTable from "${up}components/DataTable";`] : []),
      ...(ctx.needsForm ? [`import DataForm from "${up}components/DataForm";`] : []),
      ...(ctx.needsSave ? [`import SaveButton from "${up}components/SaveButton";`] : []),
      ...(ctx.needsShow ? [`import { show } from "${up}lib/item";`] : []),
      ...(ctx.needsSort ? [`import { sortBy } from "${up}lib/sort";`] : []),
      ...(pictureLib.length ? [`import { ${pictureLib.join(", ")} } from "${up}lib/pictures";`] : []),
      ...(item ? [`import { notFound } from "next/navigation";`] : []),
      ...[...ctx.widgets].sort().map((w) => `import ${w} from "${up}components/${w}";`),
      ...(ctx.site.size ? [`import { ${[...ctx.site].sort().join(", ")} } from "${up}components/Site";`] : []),
      ...(ctx.textFxObserver ? [`import TextFx from "${up}components/TextFx";`] : []),
      ...(ctx.effects ? [`import Effects from "${up}components/Effects";`] : []),
      ...(sectionLinks ? [`import SectionLinks from "${up}components/SectionLinks";`] : []),
      ...(ctx.sticky ? [`import StickyNav from "${up}components/StickyNav";`] : []),
      ...(rowImports.length
        ? [`import ${[record ? "RowPage" : "", ctx.rowParts.size ? `{ ${[...ctx.rowParts].join(", ")} }` : ""].filter(Boolean).join(", ")} from "${up}components/Row";`]
        : []),
      ...[...ctx.imports].map(([v, path]) => `import ${v} from "${up}${path}";`),
    ];
    used.video ||= ctx.needsVideo;
    used.table ||= ctx.needsTable;
    used.form ||= ctx.needsForm;
    used.save ||= ctx.needsSave;
    used.show ||= ctx.needsShow;
    used.sort ||= ctx.needsSort;
    used.srcSet ||= pictureLib.length > 0;
    used.row ||= rowImports.length > 0;
    used.motion ||= ctx.motion.length > 0;
    for (const w of ctx.widgets) used.widgets.add(w);
    used.site ||= ctx.site.size > 0;
    for (const [v, path] of ctx.imports) used.content.set(v, path);
    const meta = pageMetadata(p, ctx);
    // Outside the component, so its identity is stable and the animations start once.
    const motion = ctx.motion.length ? `const motion = ${JSON.stringify(ctx.motion, null, 2)};\n\n` : "";
    const content = `${body}${ctx.motion.length ? "\n<Motion items={motion} />" : ""}${ctx.textFxObserver ? "\n<TextFx />" : ""}${ctx.effects ? `\n<Effects${record || ctx.site.has("When") ? " watch" : ""} />` : ""}${sectionLinks ? "\n<SectionLinks />" : ""}${ctx.sticky ? "\n<StickyNav />" : ""}`;
    used.textFxObserver ||= ctx.textFxObserver;
    used.effects ||= ctx.effects;
    ctx.stickyCss ||= ctx.sticky;
    // The page's entrance: CSS keyframes on <main>, with this page's length.
    const enter = pageTransitionOf(p.root);
    if (enter) ctx.pageEnter = true;
    // A section that others slide over reaches past the last one; the page ends where that one does.
    const mainStyle = [enter ? `animationDuration: "${enter.ms}ms"` : "", pageClips(p.root) ? `overflowY: "clip"` : ""].filter(Boolean).join(", ");
    const before = [colors, intro].filter(Boolean).join("\n");
    const mainTag = `${before ? `<>\n${before}\n` : ""}<main className="page"${enter ? ` data-enter=${js(enter.kind)}` : ""}${pageFx ? ` data-fx=${js(pageFx)}` : ""}${mainStyle ? ` style={{ ${mainStyle} }}` : ""}>`;
    const mainEnd = before ? "</main>\n    </>" : "</main>";
    const folder = routeFolder(p.route);
    const param = routeParam(p.route);
    // A detail page reads its row in the browser, like the Table block, using the address part as the key.
    pageFiles[`app${folder ? `/${folder}` : ""}/page.tsx`] =
      item && param
        ? `${imports.join("\n")}\n\n${meta.replace("export const metadata", "const metadata")}${itemCode}${motion}export default async function Page({ params }: { params: Promise<{ ${param}: string }> }) {
  const entry = find((await params)[${js(param)}]);
  if (!entry) notFound();
  return (
    ${mainTag}
${indent(content, 6)}
    ${mainEnd}
  );
}
`
        : record && param
        ? `${imports.join("\n")}\n\n${meta}${motion}export default async function Page({ params }: { params: Promise<{ ${param}: string }> }) {
  const value = (await params)[${js(param)}];
  return (
    ${mainTag}
      <RowPage table={${js(record.table)}} column={${js(record.key)}} value={value}>
${indent(content, 8)}
      </RowPage>
    ${mainEnd}
  );
}
`
        : `${imports.join("\n")}\n\n${meta}${motion}export default function Page() {
  return (
    ${mainTag}
${indent(content, 6)}
    ${mainEnd}
  );
}
`;
  }
  ctx.project = project;
  const { settings, theme } = project;
  // Its CSS also sets the browser's own controls to the look.
  if (other) used.widgets.add("LookSwitch");
  const name = slugify(settings.name) || "site";

  const vars = Object.entries(siteVars)
    .map(([k, v]) => `  ${k}: ${cssValue(v)};`)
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

${other ? `/* The other look */\n\n:root[data-look="${other.look}"] {\n${Object.entries(otherVars).filter(([k, v]) => siteVars[k] !== v).map(([k, v]) => `  ${k}: ${cssValue(v)};`).join("\n")}\n}\n\nhtml[data-look="light"] .only-dark,\nhtml[data-look="dark"] .only-light {\n  display: none;\n}\n\n` : ""}html {
  -webkit-text-size-adjust: 100%;
  /* Here and on body: with only one of them, a block coming in from the side widens the page on phones. */
  overflow-x: clip;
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
     background runs to the window edges with no white band. The page margin is left out: sections add it
     themselves, and counting it twice made phones scroll sideways. Resolved on the section itself. */
  --page-bleed: max(0px, (100vw - 100%) / 2 - var(--page-margin));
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

${[...sectionIds.values()].some((m) => m.size) ? `@media (prefers-reduced-motion: no-preference) {\n  html {\n    scroll-behavior: smooth;\n  }\n}\n\n` : ""}@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

${[...used.widgets, ...(ctx.galleryFilter && !used.widgets.has("Filter") ? (["Filter"] as const) : [])].sort().flatMap((w) => (WIDGET_CSS[w] ? [`/* ${w} */\n\n${WIDGET_CSS[w]}\n\n`] : [])).join("")}/* Blocks */

${ctx.sheet.toString(other ?? undefined)}
${ctx.toasts ? `\n/* Messages from buttons */\n\n${[...decls(toastStyles.region)].reduce((a, [p, v]) => a + `  ${p}: ${v};\n`, ".site-toasts {\n")}}\n\n${[...decls(toastStyles.toast)].reduce((a, [p, v]) => a + `  ${p}: ${v};\n`, ".site-toast {\n")}}\n\n${toastStyles.keyframes}\n` : ""}${ctx.textFx ? `\n/* Text effects */\n\n${TEXT_FX_CSS}\n` : ""}${ctx.effectsCss ? `\n/* Effects */\n\n${EFFECTS_CSS}\n` : ""}${ctx.pageEnter ? `\n/* Page transitions */\n\n${PAGE_ENTER_CSS}\n` : ""}${ctx.stickyCss ? `\n/* Sticky navigation */\n\n${STICKY_CSS}\n` : ""}${ctx.hoverCss.length ? `\n/* Hover and press */\n\n${ctx.hoverCss.join("\n\n")}\n` : ""}${project.consent.enabled ? `\n/* Cookie banner */\n\n${CONSENT_CSS}\n` : ""}${hasAnnouncement(project.announcement) ? `\n/* Announcement bar */\n\n${ANNOUNCEMENT_CSS}\n` : ""}${hasChat(project.chat) ? `\n/* Chat bubble */\n\n${CHAT_CSS}\n` : ""}${ctx.motionCss.size ? `\n/* Animations */\n\n${[...ctx.motionCss.values()].join("\n\n")}\n` : ""}`;

  const fontsHref = googleFontsHref([theme.headingFont, theme.bodyFont, ...pages.flatMap((p) => fontsInTree(p.root))]);
  const tabIcon = photo(ctx, settings.favicon);
  const favicon = tabIcon ? ctx.pictures.icon(tabIcon.from) : original(ctx, settings.favicon);
  const origin = siteOrigin(settings.siteUrl);
  // Cookie banner: on every page, from the layout, with the scripts that wait for consent.
  const consent = project.consent;
  const consentOn = consent.enabled;
  const consentTag = consentOn
    ? (() => {
        const roots = pages.map((p) => p.root);
        const shows = { maps: asksForMaps(roots, settings.language), booking: asksForBooking(roots) };
        const words = consentWords(consent, settings.language, shows);
        const policy = str(consent.policyHref) ? safeHref(consent.policyHref) : "";
        const scripts = consent.scripts.filter((s) => s.code.trim()).map((s) => ({ category: s.category, code: s.code }));
        const shown = Object.fromEntries(Object.entries(words).filter(([k]) => k !== "settingsLink"));
        return `\n        <Consent version={${consent.version}} position=${js(consent.position)} words={${JSON.stringify(shown)}} policy={${js(policy)}} kinds={${JSON.stringify(usedCategories(consent, shows.maps || shows.booking))}} scripts={${JSON.stringify(scripts)}} />`;
      })()
    : "";
  // Announcement bar: above every page. Its script hides it before the first paint for visitors who closed it.
  const bar = announcementTag(project);
  if (bar && project.announcement.href.trim()) checkLink(safeHref(project.announcement.href), { ...ctx, page: "The announcement bar" });
  const chat = chatTag(project);
  const layout = `import type { Metadata } from "next";
import "./globals.css";${ctx.toasts ? `\nimport { Toaster } from "../components/Site";` : ""}${consentOn ? `\nimport Consent from "../components/Consent";` : ""}${bar ? `\nimport AnnouncementBar from "../components/AnnouncementBar";` : ""}${chat ? `\nimport ChatBubble from "../components/ChatBubble";` : ""}

export const metadata: Metadata = {${origin ? `\n  metadataBase: new URL(${js(origin)}),` : ""}
  title: ${js(siteName(settings))},
  description: ${js(settings.description)},${favicon ? `\n  icons: { icon: ${js(favicon)} },` : ""}${settings.noindex ? `\n  robots: { index: false, follow: false },` : ""}
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang=${js(settings.language || "en")}${other ? ` data-look="${lookOf(other.look)}" suppressHydrationWarning` : ""}>${
      fontsHref || other
        ? `
      <head>${other ? `\n        <script dangerouslySetInnerHTML={{ __html: ${js(lookScript(project))} }} />` : ""}${fontsHref ? `
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={${js(fontsHref)}} />` : ""}
      </head>`
        : ""
    }
      <body>${bar}
        {children}${ctx.toasts ? "\n        <Toaster />" : ""}${chat}${consentTag}
      </body>
    </html>
  );
}
`;

  // Password-protected pages: a middleware sends visitors to a password page first.
  const locked = pages.filter(isLocked);
  const unlock = unlockRoute(pages.map((p) => p.route));

  const content: Record<string, string> = {};
  for (const v of used.content.values()) {
    const slug = v.replace("content/", "").replace(".json", "");
    const col = project.collections.find((c) => c.slug === slug);
    if (col) content[`content/${slug}.json`] = collectionJson(col, ctx);
  }
  if (used.widgets.has("SiteSearch")) {
    // Twice the size they are shown at, for sharp screens.
    const found = searchEntries(pages, project, { picture: (src) => media(ctx, src, 160) });
    if (!found.length) ctx.warnings.push("The site has a search, but nothing it can find yet: no open page has text and no collection is shown.");
    content["public/search.json"] = JSON.stringify(found);
  }
  // Every place that shows a picture has asked for its copies by now.
  const copies = ctx.pictures.list();
  const prepare = copies.length ? "node scripts/pictures.mjs && " : "";

  const files: Record<string, string> = {
    "package.json":
      JSON.stringify(
        {
          name,
          version: "0.1.0",
          private: true,
          scripts: { dev: `${prepare}next dev`, build: `${prepare}next build`, start: "next start" },
          dependencies: { next: "^15.0.0", react: "^19.0.0", "react-dom": "^19.0.0", ...(copies.length ? { sharp: "^0.34.3 || ^0.35.5" } : {}) },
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
    "next.config.mjs": `/** @type {import('next').NextConfig} */\nconst nextConfig = {${copies.length ? `\n  // The copies of a picture never change, so browsers may keep them.\n  headers: async () => [{ source: "/assets/img/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }],\n` : ""}};\n\nexport default nextConfig;\n`,
    ".gitignore": "node_modules\n.next\nout\n.env*.local\nnext-env.d.ts\n*.tsbuildinfo\n.DS_Store\n" + (copies.length ? "public/assets/img\n" : ""),
    "README.md": `# ${settings.name}\n\nExported from Studio Builder.\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\nThen open http://localhost:3000.\n\n- \`app/page.tsx\`: the home page${pages.length > 1 ? "; other pages have their own folder" : ""}\n- \`app/globals.css\`: theme and block styles (tablet at 1100px and below, mobile at 640px and below)\n- \`public/assets\`: uploaded images and videos\n${copies.length ? "- `scripts/pictures.mjs`: makes the smaller copies of the pictures listed in `pictures.json`, before every build\n" : ""}${used.table || used.form || used.row || used.save || Object.keys(ctx.contactForms).length ? DATA_NOTE : ""}${Object.keys(ctx.contactForms).length ? "- `app/api/contact`: saves contact form messages to the `contact_messages` table and emails them. Who gets them is in `lib/contact-forms.ts`\n" : ""}${used.content.size ? "- `content/`: CMS collections (published items only)\n" : ""}${used.widgets.has("SiteSearch") ? "- `public/search.json`: what the site's search can find, made when the site was exported\n" : ""}${locked.length ? `- \`middleware.ts\`: ${locked.map((p) => p.route).join(", ")} ${locked.length > 1 ? "ask" : "asks"} for the site password first. Set \`${PASSWORD_ENV}\` in \`.env.local\`, and in your host's environment variables when you publish\n` : ""}`,
    "app/layout.tsx": layout,
    ...pageFiles,
    "app/globals.css": locked.length ? `${css}\n/* Password page */\n\n${UNLOCK_CSS}\n` : css,
    "app/robots.ts": robotsSource(settings.noindex, origin),
  };
  // Item pages are listed once per published item.
  const listed = pages.flatMap((p) => {
    const itemPage = ctx.itemPages.get(p.id);
    if (!itemPage) return inSitemap(p, settings) ? [p.route] : [];
    if (isLocked(p) || pageSeo(p, "", settings).noindex) return [];
    const col = project.collections.find((c) => c.id === itemPage.collection)!;
    const at = cmsAddresses(col);
    return col.items.filter((i) => i.status === "published").map((i) => fillRoute(p.route, at.get(i.id)));
  });
  if (origin) files["app/sitemap.ts"] = sitemapSource(origin, listed);
  if (used.table) files["components/DataTable.tsx"] = TABLE_COMPONENT;
  if (used.form) files["components/DataForm.tsx"] = FORM_COMPONENT;
  if (used.show) files["lib/item.ts"] = itemLib(settings.language || "en");
  if (used.sort) files["lib/sort.ts"] = SORT_LIB;
  if (used.save) files["components/SaveButton.tsx"] = saveButtonComponent(ctx.saveEffects);
  const contact = Object.keys(ctx.contactForms).length > 0;
  if (used.table || used.form || used.row || used.save) files["components/Row.tsx"] = ROW_COMPONENT;
  // Publishing gives a site its database when lib/data.ts is there.
  if (used.table || used.form || used.row || used.save || contact) {
    files["lib/data.ts"] = DATA_LIB;
    // The address only: each copy of the site gets its key from its own environment.
    files[".env.example"] = `# Copy to .env.local and fill in the key\nNEXT_PUBLIC_SUPABASE_URL=${project.data.prod?.url ?? project.data.dev?.url ?? ""}\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=\n`;
    ctx.warnings.push(DATA_WARNING);
  }
  if (contact) {
    files["lib/contact.ts"] = SITE_SOURCES["contact.ts"];
    files["lib/contact-forms.ts"] = contactFormsFile(ctx.contactForms);
    files["app/api/contact/route.ts"] = CONTACT_ROUTE;
    files[".env.example"] += "# Emails from contact forms (resend.com). FORMS_FROM is the sender, on a domain verified there.\nRESEND_API_KEY=\nFORMS_FROM=\n";
    ctx.warnings.push(CONTACT_WARNING);
  }
  if (locked.length) {
    files["middleware.ts"] = middlewareSource(locked.map((p) => p.route));
    files["lib/site-pass.ts"] = sitePassLib(unlock);
    files["app/api/site-pass/route.ts"] = SITE_PASS_ROUTE;
    files[`app/${routeFolder(unlock)}/page.tsx`] = unlockPageSource("../".repeat(unlock.split("/").filter(Boolean).length + 1), siteName(settings));
    files[".env.example"] = `${files[".env.example"] ?? "# Copy to .env.local and fill in\n"}${PASSWORD_ENV}=\n`;
    ctx.warnings.push(`${locked.map((p) => `“${pageName(p)}”`).join(", ")} ${locked.length > 1 ? "ask" : "asks"} for a password: set ${PASSWORD_ENV} in your hosting settings (on Vercel: Settings › Environment Variables) before you publish.`);
  }
  if (used.motion) files["components/Motion.tsx"] = PLAYER_SOURCE;
  if (used.video) files["components/Video.tsx"] = VIDEO_COMPONENT;
  for (const w of used.widgets) files[`components/${w}.tsx`] = WIDGET_SOURCE[w];
  // The gallery has the same buttons, so it needs these too.
  if (used.widgets.has("PhotoGallery")) files["components/Filter.tsx"] = SITE_SOURCES["Filter.tsx"];
  if (files["components/Filter.tsx"]) files["components/categories.ts"] = SITE_SOURCES["categories.ts"];
  if (used.widgets.has("OpeningHours")) files["components/hours.ts"] = SITE_SOURCES["hours.ts"];
  if (used.widgets.has("MapEmbed") || used.widgets.has("Booking")) files["components/use-consent.ts"] = SITE_SOURCES["use-consent.ts"];
  if (used.widgets.has("SiteSearch")) files["components/search.ts"] = SITE_SOURCES["search.ts"];
  if (used.widgets.has("Countdown")) files["components/time-left.ts"] = SITE_SOURCES["time-left.ts"];
  if (used.site || ctx.toasts || ctx.saveEffects) files["components/Site.tsx"] = siteComponent(project.variables);
  if (used.textFxObserver) files["components/TextFx.tsx"] = TEXT_FX_COMPONENT;
  if (used.effects) {
    files["components/Effects.tsx"] = EFFECTS_COMPONENT;
    files["lib/effects.ts"] = EFFECTS_RUNTIME;
  }
  if (used.sectionLinks) files["components/SectionLinks.tsx"] = SECTION_LINKS_COMPONENT;
  if (ctx.stickyCss) files["components/StickyNav.tsx"] = STICKY_COMPONENT;
  if (bar) files["components/AnnouncementBar.tsx"] = SITE_SOURCES["AnnouncementBar.tsx"];
  if (chat) files["components/ChatBubble.tsx"] = SITE_SOURCES["ChatBubble.tsx"];
  if (project.consent.enabled) files["components/Consent.tsx"] = CONSENT_COMPONENT;
  Object.assign(files, content);
  if (copies.length) {
    files["pictures.json"] = JSON.stringify(copies, null, 2) + "\n";
    files["scripts/pictures.mjs"] = PICTURES_SCRIPT;
  }
  if (used.srcSet) files["lib/pictures.ts"] = PICTURES_LIB;
  return { result: { files, usedAssets: [...ctx.used], warnings: [...new Set(ctx.warnings)] }, other: { look: otherLook(project.theme), sheet: ctx.sheet, colors: pageLooks, logos: ctx.logos } };
}

