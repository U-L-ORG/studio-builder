import { cropAt, placeOf, zoomsIn, type Crop } from "./crop";
import type { CSSProperties } from "react";
import type { Block, Breakpoint, Cell } from "./schema";
import { gridCols, isContainer, usesCells } from "./blocks";
import { CELL_COLS, CELL_GAP, FULL_FRAME, colsOf, isNarrow, sectionFrame, type Frame } from "./cells";
import { colorValue, colorVar, contrastRatio, fontStack, luminance, type SiteTheme } from "./theme";
import { isFiltered } from "./filter";
import { spanAt } from "./tree";

/**
 * Every style the page uses, as plain functions of (block, breakpoint, theme).
 * The editor renderer applies them inline; the Next.js export turns them into CSS.
 * One source, so the exported site looks like the canvas.
 */

export const GRID_GAP = 16;

export const HEADING_SIZE: Record<string, Record<Breakpoint, number>> = {
  h1: { desktop: 52, tablet: 42, mobile: 34 },
  h2: { desktop: 36, tablet: 32, mobile: 27 },
  h3: { desktop: 26, tablet: 23, mobile: 21 },
  h4: { desktop: 19, tablet: 18, mobile: 17 },
};
const TEXT_SCALE: Record<string, number> = { sm: 0.875, md: 1, lg: 1.2 };

export const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
export const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);

export type Style = Record<string, unknown>;
export type Vars = CSSProperties & Record<string, string | number | undefined>;

export const styleOf = (b: Block): Style => {
  const s = (b.props.style && typeof b.props.style === "object" ? b.props.style : {}) as Style;
  // Pages saved before the Style tab used a "surface" preset.
  const legacy: Record<string, string> = { panel: "theme:background", sunken: "theme:surface", accent: "theme:accent", ink: "theme:dark" };
  const surface = str(b.props.surface);
  return legacy[surface] && !s.bg ? { ...s, bg: legacy[surface] } : s;
};

/** Fonts used anywhere in the tree, so the page can load them. */
export function fontsInTree(root: Block): string[] {
  const out: string[] = [];
  const walk = (b: Block) => {
    const f = str(styleOf(b).font);
    if (f && !f.startsWith("theme:")) out.push(f);
    b.children.forEach(walk);
  };
  walk(root);
  return out;
}

function fontValue(v: string): string | undefined {
  if (!v) return undefined;
  if (v === "theme:heading") return "var(--site-font-heading)";
  if (v === "theme:body") return "var(--site-font-body)";
  return fontStack(v, "Inter");
}

/** Background, border, corners, shadow; plus foreground swaps so text stays readable on dark fills. */
export function boxStyle(s: Style, site: SiteTheme, fallbackRadius?: string): Vars {
  // In the site's other look, a box that keeps its own brings the theme it was made for (see looks.ts).
  const theme = (s.look as SiteTheme | undefined) ?? site;
  const out: Vars = {};
  const bg = colorVar(s.bg);
  if (bg) out.background = bg;
  if (typeof s.radius === "number") out.borderRadius = s.radius;
  else if (bg && fallbackRadius) out.borderRadius = fallbackRadius;
  const bw = num(s.borderWidth, 0);
  if (bw > 0) out.border = `${bw}px solid ${colorVar(s.borderColor) ?? "var(--site-muted)"}`;
  if (s.shadow === "sm") out.boxShadow = "0 1px 3px rgb(0 0 0 / 0.12)";
  if (s.shadow === "md") out.boxShadow = "0 6px 20px rgb(0 0 0 / 0.14)";
  if (s.shadow === "lg") out.boxShadow = "0 16px 40px rgb(0 0 0 / 0.18)";
  if (typeof s.opacity === "number" && s.opacity < 100) out.opacity = s.opacity / 100;
  if (s.bg === "theme:accent") {
    out["--fg"] = "var(--site-onAccent)";
    out["--fg2"] = "var(--site-onAccent)";
    out["--btn-bg"] = "var(--site-onAccent)";
    out["--btn-fg"] = "var(--site-accent)";
  } else if (bg) {
    const l = luminance(colorValue(s.bg, theme));
    if (l !== null && l < 0.3) {
      out["--fg"] = "var(--site-onDark)";
      out["--fg2"] = "color-mix(in srgb, var(--site-onDark) 78%, transparent)";
    } else if (l !== null && theme.flippedFrom) {
      // The page's text was swapped to suit its background; a box in another colour may need the first one back.
      const box = colorValue(s.bg, theme);
      if ((contrastRatio(theme.colors.text, box) ?? 21) < 4.5) {
        const ink = (contrastRatio(theme.flippedFrom, box) ?? 0) >= 4.5 ? theme.flippedFrom : "black";
        out["--fg"] = ink;
        out["--fg2"] = `color-mix(in srgb, ${ink} 72%, transparent)`;
      }
    }
  }
  return out;
}

/**
 * A section's background picture (style.bgImage), cropped to fill the band, over its colour.
 * `url` is what the picture loads from (an asset's resolved link in the editor, its public path in the export).
 */
export function bgImageStyle(url: string | null | undefined, box: CSSProperties, dim = 0, crop: Crop | null = null): CSSProperties {
  if (!url) return {};
  const safe = url.replace(/["\\\n\r<>]/g, "");
  const color = typeof box.background === "string" ? ` ${box.background}` : "";
  // "Darken picture": a black layer over it, so light words on top stay readable.
  const a = Math.max(0, Math.min(90, Math.round(dim))) / 100;
  const shade = a ? `linear-gradient(rgb(0 0 0 / ${a}), rgb(0 0 0 / ${a})), ` : "";
  return { background: `${shade}url("${safe}") ${crop ? `${crop.x}% ${crop.y}%` : "center"} / cover no-repeat${color}` };
}

/** The box a zoomed-in background picture fills: larger than the section, which cuts it off (see lib/crop). */
export function bgZoomStyle(crop: Crop | null): CSSProperties {
  const { x, y, zoom } = crop ?? { x: 50, y: 50, zoom: 1 };
  const at = (p: number) => `${Math.round(p * (1 - zoom) * 100) / 100}%`;
  const size = `${Math.round(zoom * 10000) / 100}%`;
  return { position: "absolute", left: at(x), top: at(y), width: size, height: size };
}

/** The colours of the site's own look, on a block that keeps them in the other one (set by looks.ts, never saved). */
function keptColors(b: Block, bp: Breakpoint): CSSProperties {
  const kept = b.props.ownLook as { vars: CSSProperties; on?: Breakpoint[] } | undefined;
  return kept && (!kept.on || kept.on.includes(bp)) ? kept.vars : {};
}

/** Of some CSS variables, the ones that say how words and buttons look. */
export const bandVars = (vars: object) => Object.fromEntries(Object.entries(vars).filter(([k]) => k.startsWith("--fg") || k.startsWith("--btn"))) as Record<string, string>;

/** Typography overrides. On containers they are inherited by every child. */
export function textStyle(s: Style, container: boolean): Vars {
  const out: Vars = {};
  const font = fontValue(str(s.font));
  if (font) {
    if (container) {
      out["--site-font-heading"] = font;
      out["--site-font-body"] = font;
    } else out.fontFamily = font;
  }
  const color = colorVar(s.color);
  if (color) {
    if (container) {
      out["--fg"] = color;
      out["--fg2"] = color;
    } else out.color = color;
  }
  if (!container) {
    if (typeof s.size === "number") out.fontSize = s.size;
    if (typeof s.weight === "number") out.fontWeight = s.weight;
    if (typeof s.lineHeight === "number") out.lineHeight = s.lineHeight;
    if (typeof s.letterSpacing === "number") out.letterSpacing = `${s.letterSpacing}em`;
    if (s.transform === "uppercase") out.textTransform = "uppercase";
    if (s.italic) out.fontStyle = "italic";
    if (s.underline === false) out.textDecoration = "none";
  }
  return out;
}

export function gridStyle(rowGap: number, cols = 12): CSSProperties {
  return {
    display: "grid",
    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
    columnGap: GRID_GAP,
    rowGap,
    alignItems: "start",
  };
}

/** A container's own box. Sections: fill and full bleed (their squares are in sectionGrid). Others: padding too. */
export function containerStyle(b: Block, bp: Breakpoint, theme: SiteTheme): CSSProperties {
  const s = styleOf(b);
  const padding = num(b.props.padding, 0);
  const box = boxStyle(s, theme, b.type === "card" ? "var(--site-radius)" : undefined);
  const text = textStyle(s, true);
  if (b.type === "section") {
    // Squares are sized from the page's width (the page root is the size container), so a narrowed
    // section's squares are the same size as everyone else's.
    const outer: CSSProperties = { ...box, ...text, display: "block" };
    // Sections sit edge to edge on one continuous grid of squares, so they take no padding:
    // every section's squares line up with the ones above and below it.
    const frame = sectionFrame(b);
    if (isNarrow(frame)) {
      // Narrowed from a side: the box takes only its columns of the page (see sectionPlacement). Its grid
      // reaches across the whole page so blocks keep page columns; the part past the box is cut off.
      return { ...outer, borderRadius: 0, padding: 0, overflowX: "clip" };
    }
    if (b.props.fullBleed) {
      // Run the background to the page edges while the squares stay on the page grid.
      // --page-bleed is set by the exported site (0 in the editor, where the page is the device width).
      return { ...outer, borderRadius: 0, padding: "0 calc(var(--page-margin) + var(--page-bleed, 0px))", margin: "0 calc(-1 * (var(--page-margin) + var(--page-bleed, 0px)))" };
    }
    // Sections are flat bands: square corners, so a filled one meets the page edges with no white gaps.
    return { ...outer, borderRadius: 0, padding: 0 };
  }
  const gap = num(b.props.gap, 12);
  // Twelve columns need eleven gaps: in a box under 200px (two cards side by side on a phone) they shrink, so they fit.
  // Content packs at the top; a taller box (e.g. a card sized on squares) leaves the space below.
  const base: CSSProperties =
    b.type === "grid" ? { ...gridStyle(gap, gridCols(b, bp)), columnGap: gap, alignItems: "stretch", alignContent: "start" } : { ...gridStyle(gap), columnGap: `min(${GRID_GAP}px, 8%)`, alignContent: "start" };
  const align = str(b.props.align);
  if (align && align !== "stretch") base.justifyItems = align;
  return { ...base, ...box, ...text, padding };
}

/** A section kept on screen while the page scrolls. It needs a fill, or the page shows through it. */
export function pinStyle(b: Block): CSSProperties {
  const pin = str(b.props.pin);
  if (b.type !== "section" || (pin !== "top" && pin !== "bottom")) return {};
  return { position: "sticky", [pin]: 0, zIndex: 20, ...(colorVar(styleOf(b).bg) ? {} : { background: "var(--site-background)" }) };
}

/** Square cell size: the page's width split into `cols` (18, or 6 on mobile), minus the gaps. The page root is the size container. */
const cellSize = (cols: number) => `calc((100cqi - ${(cols - 1) * CELL_GAP}px) / ${cols})`;

/** One square plus its gap, as a fraction of the page width (100cqi of the page root). */
const pitch = (n: number) => `${n} * (100cqi + ${CELL_GAP}px) / ${CELL_COLS}`;

/**
 * The inner grid of a section: the page's 18 square columns; rows are squares too and grow only if
 * content needs it. A narrowed section's grid still spans the whole page (it reaches out past the box),
 * so its blocks keep page columns and the squares beside it stay visible.
 */
export function sectionGrid(rows: number, bp: Breakpoint, frame: Frame = FULL_FRAME): CSSProperties {
  const cols = colsOf(bp);
  // On mobile every section is full width with 6 squares across; a narrowed one stops reaching out.
  const reach: CSSProperties =
    bp === "mobile" ? (isNarrow(frame) ? { width: "auto", marginLeft: 0 } : {}) : isNarrow(frame) ? { width: "100cqi", marginLeft: frame.col <= 1 ? 0 : `calc(-1 * ${pitch(frame.col - 1)})` } : {};
  return {
    ...reach,
    display: "grid",
    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
    gridTemplateRows: `repeat(${rows}, minmax(${cellSize(cols)}, auto))`,
    gridAutoRows: `minmax(${cellSize(cols)}, auto)`,
    gap: CELL_GAP,
    position: "relative",
  };
}

/**
 * Where a child of a section sits: its squares (18 across, or 6 on mobile). `layer` is its place in
 * the section's layer order (1 = bottom), so overlapping blocks stack as the Layers panel shows.
 */
export function cellPlacement(cell: Cell | undefined, bp: Breakpoint, b: Block, layer = 1): CSSProperties {
  return { ...cellPlace(cell, bp, b, layer), ...keptColors(b, bp) };
}

function cellPlace(cell: Cell | undefined, bp: Breakpoint, b: Block, layer: number): CSSProperties {
  if (!cell) return { minWidth: 0 };
  const place: CSSProperties = { gridColumn: `${cell.col} / span ${cell.w}`, gridRow: `${cell.row} / span ${cell.h}`, minWidth: 0, minHeight: 0, maxWidth: "100%", overflowWrap: "anywhere", position: "relative", zIndex: layer };
  // A picture or video takes exactly its squares. Without this its own shape sets the height: made
  // wider, it grows taller than its rows, pushes them down, and a resize gets refused as "too small".
  if (b.type === "image" || b.type === "video") return { ...place, contain: "size" };
  if (isContainer(b) || fills(b, bp)) return place;
  // Content sits in the middle of its squares: centred top to bottom, and buttons centred across
  // (text spans the width and follows its own Align, which defaults to centre).
  // "safe": content taller than its squares starts at the top instead of spilling above it, where its first lines would be cut off.
  // A list with a filter starts at the top, so its buttons stay under the pointer when a category has fewer entries.
  return { ...place, display: "flex", flexDirection: "column", justifyContent: isFiltered(b) ? "flex-start" : "safe center", alignItems: b.type === "button" || b.type === "popup" || b.type === "dropdown" || b.type === "lookSwitch" ? "center" : b.type === "mobileMenu" || (b.type === "siteSearch" && (b.props.look === "icon" || b.props.look === "word")) ? textAlign(b) : "stretch" };
}

/**
 * The page itself: the same 18 square columns as every section, so a narrowed section takes its own
 * columns and the next section can sit beside it in the space left over.
 */
export function pageGridStyle(): CSSProperties {
  return { ...gridStyle(CELL_GAP, CELL_COLS), columnGap: CELL_GAP };
}

/**
 * Where a section sits on the page: its columns (all 18 unless narrowed). Sections follow each other
 * left to right, so one that starts right of the previous one's columns shares its row. Sections that
 * share a row are as tall as the tallest. On mobile every section takes the full width, stacked.
 */
export function sectionPlacement(b: Block, bp: Breakpoint): CSSProperties {
  const f = sectionFrame(b);
  if (bp === "mobile" || !isNarrow(f)) return { gridColumn: "1 / -1", minWidth: 0, alignSelf: "stretch" };
  return { gridColumn: `${f.col} / span ${f.w}`, minWidth: 0, alignSelf: "stretch" };
}

/** Grid children take one cell; others span columns of 12. */
export function spanPlacement(b: Block, bp: Breakpoint, parent: Block | null, live: number | null): CSSProperties {
  return { ...spanPlace(b, bp, parent, live), ...keptColors(b, bp) };
}

function spanPlace(b: Block, bp: Breakpoint, parent: Block | null, live: number | null): CSSProperties {
  // Children never run past their container: they shrink to it and long words wrap.
  if (usesCells(parent)) return { minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere" };
  if (parent?.type === "page") {
    if (b.type === "section") return sectionPlacement(b, bp);
    // A loose block on the page (older pages): its span of 12 on the page's 18 columns.
    return { gridColumn: `span ${Math.max(1, Math.min(CELL_COLS, Math.round((live ?? spanAt(b, bp)) * 1.5)))}`, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere" };
  }
  return { gridColumn: `span ${live ?? spanAt(b, bp)}`, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere" };
}

/** On a section's squares, media fills its block's area. */
export const fills = (b: Block, _bp?: Breakpoint) => b.type === "image" || b.type === "video" || b.type === "carousel" || b.type === "chart" || b.type === "embed" || b.type === "mapEmbed" || b.type === "booking" || b.type === "story" || b.type === "compare";

const textAlign = (b: Block) => str(b.props.align, "center") as CSSProperties["textAlign"];

export function headingLevel(b: Block): "h1" | "h2" | "h3" | "h4" {
  const l = str(b.props.level);
  return (["h1", "h2", "h3", "h4"].includes(l) ? l : "h2") as "h1";
}

export function headingStyle(b: Block, bp: Breakpoint, theme: SiteTheme): CSSProperties {
  const s = styleOf(b);
  const box = boxStyle(s, theme);
  const level = headingLevel(b);
  return {
    margin: 0,
    fontFamily: "var(--site-font-heading)",
    fontSize: HEADING_SIZE[level][bp],
    lineHeight: 1.12,
    fontWeight: 700,
    letterSpacing: level === "h1" ? "-0.02em" : "-0.01em",
    color: "var(--fg)",
    textAlign: textAlign(b),
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    ...box,
    ...(box.background ? { padding: "4px 8px" } : {}),
    ...textStyle(s, false),
    ...(typeof s.size === "number" ? { fontSize: fittedSize(s, bp) ?? headingSizeAt(s.size, level, bp) } : {}),
  };
}

/**
 * Templates come with sizes worked out for their words on tablet and phone: style.fit = { size, tablet, mobile }.
 * They count only while the heading still has the size they were made for, so changing the size in the
 * Style tab goes back to scaling by itself.
 */
function fittedSize(s: Style, bp: Breakpoint): number | undefined {
  const fit = s.fit as { size?: unknown; tablet?: unknown; mobile?: unknown } | undefined;
  if (bp === "desktop" || !fit || typeof fit !== "object" || fit.size !== s.size) return undefined;
  return typeof fit[bp] === "number" ? (fit[bp] as number) : undefined;
}

/**
 * A heading's own size (Style tab) is its desktop size. A size bigger than the level's default
 * shrinks on tablet and mobile like the default does, and is held back on phones so display
 * headlines still fit; smaller sizes stay as set.
 */
export function headingSizeAt(size: number, level: keyof typeof HEADING_SIZE, bp: Breakpoint): number {
  const def = HEADING_SIZE[level];
  if (bp === "desktop" || size <= def.desktop) return size;
  const scaled = Math.round((size * def[bp]) / def.desktop);
  return bp === "mobile" ? Math.max(def.mobile, Math.min(scaled, Math.round(HEADING_SIZE.h1.mobile * 1.5))) : scaled;
}

export function paragraphStyle(b: Block, theme: SiteTheme): CSSProperties {
  const s = styleOf(b);
  const box = boxStyle(s, theme);
  return {
    margin: 0,
    fontFamily: "var(--site-font-body)",
    fontSize: `calc(var(--site-base) * ${TEXT_SCALE[str(b.props.size, "md")] ?? 1})`,
    lineHeight: 1.6,
    color: "var(--fg2)",
    textAlign: textAlign(b),
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    ...box,
    ...(box.background ? { padding: "8px 12px" } : {}),
    ...textStyle(s, false),
  };
}

/** Logo block: the link box that lines the logo up in its space. */
export function logoBoxStyle(b: Block): CSSProperties {
  const a = textAlign(b);
  return {
    display: "flex",
    alignItems: "center",
    justifyContent: a === "center" ? "center" : a === "end" ? "flex-end" : "flex-start",
    width: "100%",
    height: "100%",
    minHeight: num(b.props.height, 36),
    textDecoration: "none",
    color: "inherit",
  };
}

/** The logo image: its height is set, its width follows the file's shape. */
export function logoImgStyle(b: Block): CSSProperties {
  return { display: "block", height: num(b.props.height, 36), width: "auto", maxWidth: "100%", objectFit: "contain" };
}

/** The brand name, shown when the brand kit has no logo image yet. */
export function logoTextStyle(b: Block): CSSProperties {
  return {
    fontFamily: "var(--site-font-heading)",
    fontSize: Math.max(12, Math.round(num(b.props.height, 36) * 0.62)),
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: "-0.01em",
    color: "var(--fg)",
    whiteSpace: "nowrap",
    ...textStyle(styleOf(b), false),
  };
}

/** Which logo file a Logo block shows ("" when there is none). */
export function logoSrc(b: Block, theme: SiteTheme): string {
  return (b.props.version === "dark" && theme.logoDark) || theme.logo || "";
}

export function buttonStyle(b: Block, theme: SiteTheme): CSSProperties {
  const s = styleOf(b);
  const variant = str(b.props.variant, "primary");
  const base: CSSProperties =
    variant === "text"
      ? { color: "var(--fg)", textDecoration: "underline", textUnderlineOffset: 3, padding: "0 2px" }
      : variant === "secondary"
        ? { color: "var(--fg)", border: "1.5px solid currentColor", padding: "0 20px", borderRadius: "calc(var(--site-radius) - 2px)" }
        : { background: "var(--btn-bg)", color: "var(--btn-fg)", padding: "0 22px", borderRadius: "calc(var(--site-radius) - 2px)" };
  return {
    display: b.props.fullWidth ? "flex" : "inline-flex",
    width: b.props.fullWidth ? "100%" : undefined,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    fontFamily: "var(--site-font-body)",
    fontSize: "calc(var(--site-base) * 0.9)",
    fontWeight: 600,
    textDecoration: base.textDecoration ?? "none",
    boxSizing: "border-box",
    ...base,
    ...boxStyle(s, theme),
    ...textStyle(s, false),
  };
}

const radiusOf = (b: Block) => {
  const r = styleOf(b).radius;
  return typeof r === "number" ? r : undefined;
};

/** The box around an image. */
export function imageFrameStyle(b: Block, theme: SiteTheme, fill: boolean): CSSProperties {
  const r = radiusOf(b);
  // A zoomed-in picture is cut off by its frame, which then needs the picture's round corners.
  const cut = zoomsIn(b) ? { overflow: "hidden", borderRadius: r ?? "var(--site-radius)" } : {};
  return { ...boxStyle(styleOf(b), theme), background: undefined, borderRadius: r, ...(fill ? { height: "100%" } : {}), ...cut };
}

/** The box between the frame and the <img> of a picture that is zoomed in somewhere. Its own box, because effects move the <img>. */
export function imageZoomStyle(b: Block, fill: boolean, bp: Breakpoint): CSSProperties {
  const { x, y, zoom } = placeOf(b, bp);
  return { ...(fill ? { height: "100%" } : {}), transform: zoom > 1 ? `scale(${zoom})` : "none", transformOrigin: `${x}% ${y}%` };
}

/** The <img> itself. On squares it fills its block: auto-fit shows all of it, otherwise it is cropped to fill. */
export function imgStyle(b: Block, fill: boolean, bp: Breakpoint = "desktop"): CSSProperties {
  const r = radiusOf(b) ?? "var(--site-radius)";
  const fit = b.props.fit !== false;
  const crop = cropAt(b, bp);
  const focus = crop ? `${crop.x}% ${crop.y}%` : str(b.props.focus, "center");
  const height = num(b.props.height, 320);
  if (fill) return { display: "block", width: "100%", height: "100%", objectFit: fit ? "contain" : "cover", objectPosition: focus, borderRadius: r };
  if (fit) return { display: "block", width: "100%", height: "auto", maxWidth: "100%", borderRadius: r };
  return { display: "block", width: "100%", height, objectFit: "cover", objectPosition: focus, borderRadius: r };
}

/** Box shown where an image has no source yet: in the image's own background colour if it has one, with a soft light across it. */
export function imagePlaceholderStyle(b: Block, fill: boolean): CSSProperties {
  const r = radiusOf(b) ?? "var(--site-radius)";
  const fit = b.props.fit !== false;
  const height = num(b.props.height, 320);
  return {
    height: fill ? "100%" : fit ? Math.min(height, 240) : height,
    minHeight: fill ? 40 : undefined,
    borderRadius: r,
    background: `linear-gradient(155deg, rgb(255 255 255 / 0.16), transparent 45%, rgb(0 0 0 / 0.07)), ${colorVar(styleOf(b).bg) ?? "color-mix(in srgb, var(--site-accent) 12%, var(--site-surface))"}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    textAlign: "center",
  };
}

export function videoShellStyle(b: Block, fill: boolean): CSSProperties {
  const ratio = str(b.props.ratio, "16 / 9");
  return {
    ...(fill ? { height: "100%", minHeight: 80 } : { aspectRatio: ratio }),
    width: "100%",
    borderRadius: radiusOf(b) ?? "var(--site-radius)",
    overflow: "hidden",
    background: "var(--site-dark)",
    position: "relative",
  };
}

export const iframeStyle: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 };
export const videoStyle: CSSProperties = { width: "100%", height: "100%", objectFit: "cover", display: "block" };

export const spacerStyle = (b: Block): CSSProperties => ({ height: num(b.props.height, 32) });
export const dividerStyle = (b: Block): CSSProperties => ({
  margin: 0,
  border: 0,
  borderTop: `${num(b.props.thickness, 1)}px solid ${colorVar(styleOf(b).bg) ?? "color-mix(in srgb, var(--fg) 18%, transparent)"}`,
});

/** Collection list: card grid and the parts of each card. */
export const collectionStyles = {
  grid: (b: Block, bp: Breakpoint): CSSProperties => ({ display: "grid", gridTemplateColumns: `repeat(${gridCols(b, bp)}, minmax(0, 1fr))`, gap: 16 }),
  card: { display: "flex", flexDirection: "column", gap: 10, padding: 16, borderRadius: "var(--site-radius)", background: "var(--site-surface)", position: "relative" } as CSSProperties,
  /** Added to a card that opens its item's page. */
  linked: { color: "inherit", textDecoration: "none" } as CSSProperties,
  title: { margin: 0, fontFamily: "var(--site-font-heading)", fontSize: 19, fontWeight: 700, color: "var(--site-text)" } as CSSProperties,
  text: { margin: 0, fontFamily: "var(--site-font-body)", fontSize: 14, lineHeight: 1.55, color: "var(--site-muted)" } as CSSProperties,
  image: { display: "block", width: "100%", height: 180, objectFit: "cover", borderRadius: "calc(var(--site-radius) - 4px)" } as CSSProperties,
  /** Small label and date above the title. */
  meta: { margin: 0, fontFamily: "var(--site-font-body)", fontSize: 13, lineHeight: 1.4, color: "var(--site-muted)" } as CSSProperties,
};

const LOOKS = ["plain", "rows"] as const;

/** A collection list with large pictures or pictures beside the text; null for the usual cards. */
export function listLook(b: Block): (typeof LOOKS)[number] | "cards" | null {
  const look = LOOKS.find((l) => l === b.props.look);
  return look ?? (b.props.firstBig ? "cards" : null);
}

/** Card parts for those looks. `big`: the first item, across the whole list. The words sit in a box of their own (`body`). */
export function listCard(b: Block, bp: Breakpoint, big: boolean) {
  const look = listLook(b);
  const plain = look !== "cards";
  const beside = bp !== "mobile" && (big || (look === "rows" && gridCols(b, bp) < 3));
  const large = big && bp !== "mobile";
  return {
    grid: { display: "grid", gridTemplateColumns: `repeat(${gridCols(b, bp)}, minmax(0, 1fr))`, columnGap: plain ? 28 : 16, rowGap: plain ? 48 : 16 } as CSSProperties,
    card: {
      display: "grid",
      gridTemplateColumns: beside ? (big ? "minmax(0, 3fr) minmax(0, 2fr)" : "minmax(0, 2fr) minmax(0, 3fr)") : "minmax(0, 1fr)",
      alignContent: "start",
      alignItems: beside ? "center" : "start",
      gap: beside ? (big ? 40 : 28) : 16,
      padding: plain ? 0 : 16,
      borderRadius: plain ? 0 : "var(--site-radius)",
      background: plain ? "none" : "var(--site-surface)",
      position: "relative",
      color: "inherit",
      textDecoration: "none",
      ...(big ? { gridColumn: "1 / -1" } : {}),
    } as CSSProperties,
    body: { display: "flex", flexDirection: "column", gap: large ? 14 : 8, minWidth: 0 } as CSSProperties,
    title: { ...collectionStyles.title, fontSize: large ? 36 : 21, lineHeight: 1.2, letterSpacing: "-0.015em", textWrap: "balance", ...(plain ? { color: "var(--fg)" } : {}) } as CSSProperties,
    text: { ...collectionStyles.text, fontSize: large ? 17 : 15, ...(plain ? { color: "var(--fg2)" } : {}) } as CSSProperties,
    meta: { ...collectionStyles.meta, ...(plain ? { color: "var(--fg2)" } : {}) } as CSSProperties,
    image: { display: "block", width: "100%", height: "auto", aspectRatio: large ? "16 / 10" : "3 / 2", objectFit: "cover", borderRadius: plain ? "var(--site-radius)" : "calc(var(--site-radius) - 4px)" } as CSSProperties,
  };
}

const line = "1px solid color-mix(in srgb, var(--fg) 16%, transparent)";
const control: CSSProperties = {
  width: "100%",
  minHeight: 44,
  padding: "10px 12px",
  border: "1px solid color-mix(in srgb, var(--fg) 45%, transparent)",
  borderRadius: "calc(var(--site-radius) - 4px)",
  background: "var(--site-background)",
  color: "var(--site-text)",
  font: "inherit",
  boxSizing: "border-box",
};

/** Table block: search box, table and pager. */
export const tableStyles = (_b: Block) => ({
  search: { ...control, maxWidth: 320, marginBottom: 12, display: "block" } as CSSProperties,
  wrap: { overflowX: "auto", border: line, borderRadius: "var(--site-radius)" } as CSSProperties,
  table: { width: "100%", borderCollapse: "collapse", fontFamily: "var(--site-font-body)", fontSize: "calc(var(--site-base) * 0.9)", color: "var(--fg)" } as CSSProperties,
  th: { textAlign: "left", padding: "12px 14px", fontWeight: 600, whiteSpace: "nowrap", borderBottom: line, color: "var(--fg2)" } as CSSProperties,
  td: { padding: "12px 14px", borderBottom: line, verticalAlign: "top" } as CSSProperties,
  empty: { padding: "28px 14px", textAlign: "center", color: "var(--fg2)" } as CSSProperties,
  pager: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 12, fontFamily: "var(--site-font-body)", fontSize: "calc(var(--site-base) * 0.85)", color: "var(--fg2)" } as CSSProperties,
  pagerButton: { minHeight: 44, padding: "0 16px", border: "1px solid color-mix(in srgb, var(--fg) 45%, transparent)", borderRadius: "calc(var(--site-radius) - 4px)", background: "transparent", color: "var(--fg)", font: "inherit" } as CSSProperties,
});

export const formStyles = (_b: Block) => ({
  form: { display: "grid", gap: 16, fontFamily: "var(--site-font-body)", fontSize: "var(--site-base)", color: "var(--fg)" } as CSSProperties,
  label: { display: "grid", gap: 6, fontWeight: 500 } as CSSProperties,
  check: { display: "flex", alignItems: "center", gap: 10, minHeight: 44 } as CSSProperties,
  input: { ...control, fontWeight: 400 } as CSSProperties,
  button: { justifySelf: "start", minHeight: 44, padding: "0 22px", border: 0, borderRadius: "calc(var(--site-radius) - 2px)", background: "var(--btn-bg)", color: "var(--btn-fg)", font: "inherit", fontWeight: 600 } as CSSProperties,
  status: { margin: 0, color: "var(--fg)" } as CSSProperties,
  /** A field's error message, under it. */
  error: { margin: 0, color: "var(--site-danger)", fontSize: "calc(var(--site-base) * 0.85)", fontWeight: 500 } as CSSProperties,
  invalid: { borderColor: "var(--site-danger)", boxShadow: "0 0 0 1px var(--site-danger)" } as CSSProperties,
});

/** YouTube and Vimeo pages become their privacy-friendly embed URLs. */
export function embedUrl(src: string): string | null {
  const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

/** Query string for an embedded player from the video block's options. */
export function embedQuery(b: Block, autoplay: boolean): string {
  const q = new URLSearchParams();
  if (autoplay) q.set("autoplay", "1");
  if (b.props.muted || autoplay) {
    q.set("mute", "1");
    q.set("muted", "1");
  }
  if (b.props.loop) q.set("loop", "1");
  if (!b.props.controls) q.set("controls", "0");
  return q.toString();
}

/** Page frame: margins per device and the site's base styles. */
/**
 * Space at the page sides. None on desktop and tablet: sections run edge to edge. Phones keep a small
 * margin so text doesn't touch the screen edge; full-bleed section backgrounds still reach it.
 */
export const PAGE_MARGIN: Record<Breakpoint, number> = { desktop: 0, tablet: 0, mobile: 20 };
