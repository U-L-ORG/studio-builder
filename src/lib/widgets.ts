import type { CSSProperties } from "react";
import type { Block } from "./schema";
import { buttonStyle, num, str } from "./styles";
import type { SiteTheme } from "./theme";

/**
 * Interactive blocks: Tabs, Accordion, Carousel, Popup and Chart.
 * Their content lives in props as lists, so they are leaves on a section's squares like any other
 * block, and restack on mobile. The editor renders them with these styles inline; the export turns
 * the same styles into CSS classes (see export/widgets.ts), so the published site looks like the canvas.
 */

// ---------- Content ----------

const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : []);

export type TextItem = { title: string; text: string };
export type Slide = { src: string; alt: string; caption: string };
export type Datum = { label: string; value: number };

/** Tabs and Accordion: a title and its text (light markup, like the Text block). */
export const textItems = (b: Block): TextItem[] => list(b.props.items).map((x) => ({ title: str(x.title), text: str(x.text) }));
export const slides = (b: Block): Slide[] => list(b.props.slides).map((x) => ({ src: str(x.src), alt: str(x.alt), caption: str(x.caption) }));
/** Chart rows. Negative values are drawn as 0; charts here show amounts. */
export const chartData = (b: Block): Datum[] => list(b.props.data).map((x) => ({ label: str(x.label), value: Math.max(0, num(typeof x.value === "string" ? Number(x.value) : x.value, 0)) }));

// ---------- Styles ----------

const line = "1px solid color-mix(in srgb, var(--fg) 16%, transparent)";
const body = { fontFamily: "var(--site-font-body)", fontSize: "var(--site-base)", color: "var(--fg)" } as const;

export const tabsStyles = (b: Block) => {
  const pills = str(b.props.variant) === "pills";
  return {
    root: { ...body, display: "flex", flexDirection: "column", gap: 16, minWidth: 0 } as CSSProperties,
    list: { display: "flex", flexWrap: "wrap", gap: pills ? 6 : 0, borderBottom: pills ? undefined : line } as CSSProperties,
    tab: {
      minHeight: 44,
      padding: "0 16px",
      border: 0,
      borderBottom: pills ? 0 : "2px solid transparent",
      marginBottom: pills ? 0 : -1,
      borderRadius: pills ? 999 : 0,
      background: "transparent",
      color: "var(--fg2)",
      font: "inherit",
      fontWeight: 600,
      cursor: "pointer",
    } as CSSProperties,
    active: (pills ? { background: "var(--btn-bg)", color: "var(--btn-fg)" } : { color: "var(--fg)", borderBottomColor: "var(--site-accent)" }) as CSSProperties,
    /** Panels share one grid cell, so the block is as tall as its longest panel and doesn't jump. */
    panels: { display: "grid" } as CSSProperties,
    panel: { gridArea: "1 / 1", lineHeight: 1.6, whiteSpace: "pre-line", color: "var(--fg)" } as CSSProperties,
    inactive: { visibility: "hidden" } as CSSProperties,
  };
};

export const accordionStyles = (_b: Block) => ({
  root: { ...body, display: "flex", flexDirection: "column", minWidth: 0, borderTop: line } as CSSProperties,
  item: { borderBottom: line } as CSSProperties,
  summary: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 52, padding: "8px 0", cursor: "pointer", fontWeight: 600, listStyle: "none" } as CSSProperties,
  marker: { flex: "none", width: 20, height: 20, position: "relative", transition: "transform 0.2s ease" } as CSSProperties,
  /** The marker's two bars; the vertical one turns flat when open, making + a −. */
  bar: { position: "absolute", left: 3, right: 3, top: 9, height: 2, borderRadius: 2, background: "currentColor", transition: "transform 0.2s ease" } as CSSProperties,
  panel: { padding: "0 0 16px", lineHeight: 1.6, whiteSpace: "pre-line", color: "var(--fg2)" } as CSSProperties,
});

export const carouselStyles = (b: Block, fill: boolean) => {
  const r = typeof (b.props.style as Record<string, unknown> | undefined)?.radius === "number" ? (b.props.style as Record<string, number>).radius : "var(--site-radius)";
  return {
    root: { position: "relative", height: fill ? "100%" : num(b.props.height, 360), minHeight: 80, borderRadius: r, overflow: "hidden", background: "var(--site-surface)" } as CSSProperties,
    track: { display: "flex", height: "100%", overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none", overscrollBehaviorX: "contain" } as CSSProperties,
    slide: { flex: "0 0 100%", height: "100%", scrollSnapAlign: "start", position: "relative", margin: 0 } as CSSProperties,
    img: { display: "block", width: "100%", height: "100%", objectFit: b.props.fit === "contain" ? "contain" : "cover" } as CSSProperties,
    empty: { width: "100%", height: "100%", background: "color-mix(in srgb, var(--site-accent) 12%, var(--site-surface))" } as CSSProperties,
    caption: {
      position: "absolute",
      left: 16,
      bottom: 40,
      maxWidth: "calc(100% - 32px)",
      padding: "6px 12px",
      borderRadius: 8,
      background: "color-mix(in srgb, var(--site-dark) 72%, transparent)",
      color: "var(--site-onDark)",
      fontFamily: "var(--site-font-body)",
      fontSize: 14,
      lineHeight: 1.4,
    } as CSSProperties,
    arrow: {
      position: "absolute",
      top: "50%",
      transform: "translateY(-50%)",
      width: 44,
      height: 44,
      display: "grid",
      placeItems: "center",
      border: 0,
      borderRadius: 999,
      background: "color-mix(in srgb, var(--site-background) 88%, transparent)",
      color: "var(--site-text)",
      fontSize: 22,
      lineHeight: 1,
      cursor: "pointer",
      boxShadow: "0 2px 10px rgb(0 0 0 / 0.18)",
    } as CSSProperties,
    prev: { left: 12 } as CSSProperties,
    next: { right: 12 } as CSSProperties,
    dots: { position: "absolute", left: "50%", bottom: 6, transform: "translateX(-50%)", display: "flex", gap: 2 } as CSSProperties,
    // An 8px dot with a 28px target around it.
    dot: { width: 8, height: 8, padding: 10, boxSizing: "content-box", border: 0, borderRadius: 999, backgroundClip: "content-box", backgroundColor: "color-mix(in srgb, var(--site-onDark) 55%, transparent)", cursor: "pointer" } as CSSProperties,
    dotActive: { backgroundColor: "var(--site-onDark)" } as CSSProperties,
  };
};

export const popupStyles = (_b: Block) => ({
  dialog: {
    width: "min(520px, calc(100% - 32px))",
    maxHeight: "calc(100% - 32px)",
    padding: 0,
    border: 0,
    borderRadius: "var(--site-radius)",
    background: "var(--site-background)",
    color: "var(--site-text)",
    boxShadow: "0 24px 64px rgb(0 0 0 / 0.28)",
    overflow: "auto",
  } as CSSProperties,
  backdrop: { background: "color-mix(in srgb, var(--site-dark) 55%, transparent)" } as CSSProperties,
  /** The panel inside the dialog; also drawn on the canvas while editing. */
  panel: { position: "relative", display: "flex", flexDirection: "column", gap: 12, padding: 28, fontFamily: "var(--site-font-body)", fontSize: "var(--site-base)", color: "var(--site-text)", background: "var(--site-background)", textAlign: "start" } as CSSProperties,
  /** On the canvas: floats under its button like the real popup would, without moving other blocks. */
  inline: { position: "absolute", top: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)", zIndex: 30, width: 420, maxWidth: "90vw", borderRadius: "var(--site-radius)", border: line, boxShadow: "0 12px 32px rgb(0 0 0 / 0.18)" } as CSSProperties,
  image: { display: "block", width: "calc(100% + 56px)", margin: "-28px -28px 4px", height: 200, objectFit: "cover" } as CSSProperties,
  title: { margin: 0, paddingRight: 36, fontFamily: "var(--site-font-heading)", fontSize: 24, fontWeight: 700, lineHeight: 1.2 } as CSSProperties,
  text: { margin: 0, lineHeight: 1.6, color: "var(--site-muted)" } as CSSProperties,
  close: { position: "absolute", top: 10, right: 10, width: 40, height: 40, display: "grid", placeItems: "center", border: 0, borderRadius: 999, background: "color-mix(in srgb, var(--site-background) 85%, transparent)", color: "var(--site-text)", fontSize: 24, lineHeight: 1, cursor: "pointer" } as CSSProperties,
  cta: { alignSelf: "flex-start", display: "inline-flex", alignItems: "center", justifyContent: "center", minHeight: 44, padding: "0 22px", marginTop: 4, borderRadius: "calc(var(--site-radius) - 2px)", background: "var(--site-accent)", color: "var(--site-onAccent)", fontWeight: 600, textDecoration: "none" } as CSSProperties,
  /** Stand-in on the canvas for a popup that opens by itself. */
  note: { display: "flex", alignItems: "center", justifyContent: "center", minHeight: 44, padding: "8px 12px", border: "1.5px dashed color-mix(in srgb, var(--fg) 40%, transparent)", borderRadius: "calc(var(--site-radius) - 2px)", color: "var(--fg2)", fontFamily: "var(--site-font-body)", fontSize: 13, textAlign: "center" } as CSSProperties,
});

/** A Button block's look on a real <button> (popup buttons, buttons that only run actions). */
export const buttonElementStyle = (b: Block, theme: SiteTheme): CSSProperties => ({
  ...buttonStyle(b, theme),
  ...(str(b.props.variant) === "secondary" ? { background: "transparent" } : str(b.props.variant) === "text" ? { background: "transparent", border: 0 } : { border: 0 }),
  cursor: "pointer",
});

export const chartStyles = (_b: Block, fill: boolean) => ({
  root: { display: "flex", flexDirection: "column", gap: 8, minWidth: 0, height: fill ? "100%" : undefined, fontFamily: "var(--site-font-body)", color: "var(--fg)" } as CSSProperties,
  title: { margin: 0, fontFamily: "var(--site-font-heading)", fontSize: 17, fontWeight: 600, color: "var(--fg)" } as CSSProperties,
  svg: { display: "block", width: "100%", height: fill ? "100%" : num(_b.props.height, 300), flex: fill ? "1 1 0" : undefined, minHeight: 0, overflow: "visible" } as CSSProperties,
  legend: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 16px", margin: 0, padding: 0, listStyle: "none", fontSize: 13, color: "var(--fg2)" } as CSSProperties,
  item: { display: "flex", alignItems: "center", gap: 6 } as CSSProperties,
  swatch: { width: 10, height: 10, borderRadius: 3, flex: "none" } as CSSProperties,
});

// ---------- Chart drawing ----------

/** One SVG element of a chart. Colours are in `style` (CSS variables don't work in SVG attributes). */
export type Shape = { tag: "path" | "rect" | "circle" | "line" | "polyline" | "text"; attrs: Record<string, string | number>; style?: Record<string, string | number>; text?: string; title?: string };
export type ChartModel = { width: number; height: number; shapes: Shape[]; legend: { label: string; value: string; color: string }[]; summary: string };

/** Series colours: slot 1 is the theme's accent; the rest are a colour-blind-checked set (theme.ts). */
export const chartColor = (i: number) => `var(--site-chart-${(i % 8) + 1})`;

const fmt = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const round = (n: number) => Math.round(n * 100) / 100;

/** A round top for the axis: 1, 2 or 5 times a power of ten. */
function niceStep(max: number, ticks = 4): number {
  if (max <= 0) return 1;
  const raw = max / ticks;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

/** More than 8 slices fold the smallest into "Other": past 8, colours stop being told apart. */
function foldSlices(data: Datum[]): Datum[] {
  if (data.length <= 8) return data;
  const sorted = [...data].sort((a, b) => b.value - a.value);
  return [...sorted.slice(0, 7), { label: "Other", value: sorted.slice(7).reduce((s, d) => s + d.value, 0) }];
}

const muted = { fill: "var(--fg2)" };

/**
 * The chart as SVG shapes in a fixed viewBox, plus legend and a sentence for screen readers.
 * Shared by the canvas and the export, so both draw the same chart.
 */
export function chartModel(b: Block): ChartModel {
  const kind = str(b.props.chartType, "bar");
  const pre = str(b.props.prefix);
  const suf = str(b.props.suffix);
  const show = (v: number) => `${pre}${fmt.format(v)}${suf}`;
  const data = chartData(b);
  const name = kind === "line" ? "Line chart" : kind === "pie" ? "Pie chart" : kind === "donut" ? "Donut chart" : "Bar chart";
  const summary = `${name}${str(b.props.title) ? `, ${str(b.props.title)}` : ""}: ${data.map((d) => `${d.label || "Untitled"} ${show(d.value)}`).join(", ") || "no data"}.`;

  if (kind === "pie" || kind === "donut") {
    const W = 320;
    const slicesData = foldSlices(data);
    const total = slicesData.reduce((s, d) => s + d.value, 0);
    const cx = W / 2;
    const R = W / 2 - 4;
    const r0 = kind === "donut" ? R * 0.6 : 0;
    const shapes: Shape[] = [];
    let a = -Math.PI / 2;
    const pt = (rad: number, ang: number) => `${round(cx + rad * Math.cos(ang))},${round(cx + rad * Math.sin(ang))}`;
    slicesData.forEach((d, i) => {
      if (total <= 0 || d.value <= 0) return;
      // A whole circle can't be one arc; stop just short of it.
      const sweep = Math.min((d.value / total) * Math.PI * 2, Math.PI * 2 - 0.0001);
      const b2 = a + sweep;
      const large = sweep > Math.PI ? 1 : 0;
      const outer = `M${pt(R, a)} A${R},${R} 0 ${large} 1 ${pt(R, b2)}`;
      const path = r0 ? `${outer} L${pt(r0, b2)} A${r0},${r0} 0 ${large} 0 ${pt(r0, a)} Z` : `${outer} L${cx},${cx} Z`;
      const pct = Math.round((d.value / total) * 100);
      shapes.push({ tag: "path", attrs: { d: path }, style: { fill: chartColor(i), stroke: "var(--site-background)", strokeWidth: 2, strokeLinejoin: "round" }, title: `${d.label || "Untitled"}: ${show(d.value)} (${pct}%)` });
      a = b2;
    });
    // The total in the middle; not for percentages, which don't add up to anything useful.
    if (kind === "donut" && b.props.showValues !== false && total > 0 && suf.trim() !== "%")
      shapes.push({ tag: "text", attrs: { x: cx, y: cx + 8, textAnchor: "middle", fontSize: 26, fontWeight: 700 }, style: { fill: "var(--fg)" }, text: show(total) });
    if (total <= 0) shapes.push({ tag: "circle", attrs: { cx, cy: cx, r: R }, style: { fill: "none", stroke: "var(--fg2)", strokeOpacity: 0.3, strokeWidth: 2 } });
    const legend = slicesData.map((d, i) => ({ label: d.label || "Untitled", value: show(d.value), color: chartColor(i) }));
    return { width: W, height: W, shapes, legend, summary };
  }

  // Bar and line: one series on a value axis that starts at zero.
  const W = 600;
  const H = 300;
  const left = 48;
  const right = 12;
  const top = 16;
  const bottom = 30;
  const plotW = W - left - right;
  const plotH = H - top - bottom;
  const max = Math.max(0, ...data.map((d) => d.value));
  const step = niceStep(max);
  const axisMax = Math.max(step, Math.ceil(max / step) * step);
  const y = (v: number) => round(top + plotH - (v / axisMax) * plotH);
  const shapes: Shape[] = [];
  for (let v = 0; v <= axisMax + step / 2; v += step) {
    shapes.push({ tag: "line", attrs: { x1: left, x2: W - right, y1: y(v), y2: y(v) }, style: { stroke: "var(--fg2)", strokeOpacity: v === 0 ? 0.5 : 0.18, strokeWidth: 1 } });
    shapes.push({ tag: "text", attrs: { x: left - 8, y: y(v) + 4, textAnchor: "end", fontSize: 12 }, style: muted, text: show(round(v)) });
  }
  const n = Math.max(1, data.length);
  const band = plotW / n;
  const cxOf = (i: number) => round(left + band * i + band / 2);
  data.forEach((d, i) => shapes.push({ tag: "text", attrs: { x: cxOf(i), y: H - 8, textAnchor: "middle", fontSize: 12 }, style: muted, text: d.label.length > 14 ? `${d.label.slice(0, 13)}…` : d.label }));
  const values = b.props.showValues !== false;
  if (kind === "line") {
    const pts = data.map((d, i) => `${cxOf(i)},${y(d.value)}`).join(" ");
    if (data.length > 1) shapes.push({ tag: "polyline", attrs: { points: pts }, style: { fill: "none", stroke: chartColor(0), strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" } });
    data.forEach((d, i) => {
      shapes.push({ tag: "circle", attrs: { cx: cxOf(i), cy: y(d.value), r: 4.5 }, style: { fill: chartColor(0), stroke: "var(--site-background)", strokeWidth: 2 }, title: `${d.label || "Untitled"}: ${show(d.value)}` });
      if (values) shapes.push({ tag: "text", attrs: { x: cxOf(i), y: y(d.value) - 12, textAnchor: "middle", fontSize: 12, fontWeight: 600 }, style: { fill: "var(--fg)" }, text: show(d.value) });
    });
  } else {
    const w = Math.max(4, Math.min(band * 0.62, 64));
    data.forEach((d, i) => {
      const x0 = round(cxOf(i) - w / 2);
      const x1 = round(cxOf(i) + w / 2);
      const yt = y(d.value);
      const yb = y(0);
      const r = Math.min(4, w / 2, yb - yt);
      if (yb - yt > 0)
        shapes.push({
          tag: "path",
          attrs: { d: `M${x0},${yb} V${round(yt + r)} Q${x0},${yt} ${round(x0 + r)},${yt} H${round(x1 - r)} Q${x1},${yt} ${x1},${round(yt + r)} V${yb} Z` },
          style: { fill: chartColor(0) },
          title: `${d.label || "Untitled"}: ${show(d.value)}`,
        });
      // A wider, invisible target, so small bars still show their value on hover.
      shapes.push({ tag: "rect", attrs: { x: round(left + band * i), y: top, width: round(band), height: plotH }, style: { fill: "transparent" }, title: `${d.label || "Untitled"}: ${show(d.value)}` });
      if (values) shapes.push({ tag: "text", attrs: { x: cxOf(i), y: yt - 8, textAnchor: "middle", fontSize: 12, fontWeight: 600 }, style: { fill: "var(--fg)" }, text: show(d.value) });
    });
  }
  return { width: W, height: H, shapes, legend: [], summary };
}

// ---------- Messages (toast) ----------

/** Where messages stack, and one message. Shared by Preview and the exported site's Site.tsx. */
export const toastStyles = {
  region: { position: "fixed", left: "50%", bottom: 24, transform: "translateX(-50%)", zIndex: 2147483000, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: "max-content", maxWidth: "calc(100vw - 32px)", pointerEvents: "none" } as CSSProperties,
  toast: {
    padding: "12px 18px",
    borderRadius: 10,
    background: "var(--site-dark)",
    color: "var(--site-onDark)",
    fontFamily: "var(--site-font-body)",
    fontSize: 15,
    lineHeight: 1.4,
    boxShadow: "0 8px 24px rgb(0 0 0 / 0.22)",
    pointerEvents: "auto",
    animation: "site-toast-in 0.2s ease-out",
  } as CSSProperties,
  /** Keyframes for the message's entrance (the global reduced-motion rule turns it off). */
  keyframes: "@keyframes site-toast-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }",
  /** How long a message stays, in ms. */
  duration: 4000,
};
