"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDroppable } from "@dnd-kit/core";
import type { Block, Breakpoint } from "@/lib/schema";
import { googleFontsHref } from "@/lib/theme";
import { pageTheme, pageVars } from "@/lib/page-color";
import { looksOn, otherPage, ownLook } from "@/lib/looks";
import { CornerSwitch } from "./Looks";
import { useEditor } from "@/store/editor";
import { SiteScope, useProject, useSite } from "@/store/project";
import { TemplateDialog } from "./Templates";
import { resolveStyles } from "@/lib/shared-styles";
import { CellGuides, EditBlock, PreviewBlock, fontsInTree } from "./Renderer";
import { ConsentPreview } from "./Consent";
import { FloatingButtons } from "./Business";
import { colsOf, pageBands, type Frame } from "@/lib/cells";
import { pageGridStyle, sectionGrid } from "@/lib/styles";
import { useCloud } from "@/components/cloud/context";
import { stagesIn } from "@/lib/motion/dom";
import { play } from "@/lib/motion/player";
import { startEffects } from "@/lib/effects/runtime";
import { demoEffect } from "@/lib/effects/demo";
import { effectIn, fxAttr, pageClips } from "@/lib/effects/model";
import { findBlock } from "@/lib/tree";
import { useMediaSrc } from "@/lib/assets";
import { useFx } from "@/store/fx";
import { useCrop } from "@/store/crop";
import { EffectsCss } from "./EffectsPanel";
import { useUi } from "@/store/ui";
import { Icon } from "./icons";
import { SiteFonts } from "./SiteFonts";
import { usePages } from "@/store/pages";
import { PresenceLayer } from "@/components/cloud/PresenceLayer";
import { matchRoute } from "@/lib/data/app";
import { sectionAnchors, siteLink } from "@/lib/anchors";
import { stickyRoom } from "@/lib/sticky";
import { RowNotice, RowProvider, RowTag } from "./RowContext";

export const DEVICE_WIDTH: Record<Breakpoint, number> = { desktop: 1440, tablet: 820, mobile: 390 };
export const DEVICE_NAME: Record<Breakpoint, string> = { desktop: "Desktop", tablet: "Tablet", mobile: "Mobile" };
// No page margin: sections run edge to edge, so a built site has no white band around it.
const SIDE_MARGIN: Record<Breakpoint, number> = { desktop: 0, tablet: 0, mobile: 0 };

/** Preview: scroll to a section by its name in links, as the site does; "top" or "" is the top of the page. */
function scrollToSection(area: HTMLElement, name: string, smooth: boolean): boolean {
  const behavior = smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant";
  if (!name || name === "top") {
    area.scrollTo({ top: 0, behavior });
    return true;
  }
  const hit = [...sectionAnchors(useEditor.getState().page.root).values()].find((a) => a.name === name);
  const el = hit && area.querySelector<HTMLElement>(`[data-block-id="${CSS.escape(hit.id)}"]`);
  if (!el) return false;
  // An entrance animation may still be holding the section away from its place.
  const shift = new DOMMatrixReadOnly(getComputedStyle(el).transform).m42;
  const top = el.getBoundingClientRect().top - area.getBoundingClientRect().top - shift;
  area.scrollTo({ top: area.scrollTop + top - stickyRoom(el, area.querySelectorAll<HTMLElement>('[data-pin="top"]'), top, area.scrollTop), behavior });
  return true;
}

/** Page frame at the device's real width, zoomed down to fit the canvas area. */
export function Canvas({ onZoom }: { onZoom: (z: number) => void }) {
  const root = useEditor((s) => s.page.root);
  const sharedStyles = useSite((p) => p.styles);
  // Blocks linked to a saved style are drawn with it (see shared-styles.ts).
  const own = useMemo(() => resolveStyles(root, sharedStyles), [root, sharedStyles]);
  const bp = useEditor((s) => s.breakpoint);
  const preview = useEditor((s) => s.preview);
  const select = useEditor((s) => s.select);
  const loaded = useEditor((s) => s.loaded);
  const readOnly = useEditor((s) => s.readOnly);
  const project = useProject((s) => s.project);
  // The page's own background, with text that can be read on it. Blocks are drawn with this theme.
  // In the other look, both the theme and the page's colours are worked out from its own.
  const wantsOther = useUi((s) => s.otherLook);
  const other = useMemo(() => (wantsOther && looksOn(project, [root]) ? otherPage(own, project.theme) : null), [wantsOther, project, root, own]);
  const shown = other?.root ?? own;
  const theme = useMemo(() => other?.theme ?? pageTheme(project.theme, root), [other, project.theme, root]);
  const site = useMemo(() => (theme === project.theme ? null : { ...project, theme }), [project, theme]);
  const area = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const cloud = useCloud();
  const chosen = useUi((s) => s.zoom);
  const cropping = useCrop((s) => !!s.id);
  const [zoom, setZoom] = useState(1);
  const [areaH, setAreaH] = useState(800);
  const anyway = useFx((s) => s.anyway);
  const drop = useDroppable({ id: `drop:${root.id}`, data: { blockId: root.id, zone: "canvas" } });

  const width = DEVICE_WIDTH[bp];
  // In the editor the squares carry on below the last section, so the whole canvas is one grid.
  const showFiller = !preview && !readOnly && loaded;
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const fit = () => {
      const z = (!preview && chosen) || Math.min(1, (el.clientWidth - 48) / width);
      const rounded = Math.max(0.2, Math.floor(z * 100) / 100);
      setZoom(rounded);
      setAreaH(el.clientHeight);
      onZoom(rounded);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, onZoom, chosen, preview]);

  const fontsHref = useMemo(() => googleFontsHref([theme.headingFont, theme.bodyFont, ...fontsInTree(shown)]), [theme.headingFont, theme.bodyFont, shown]);

  // Preview plays the page's animations as the site does. Before paint, so nothing flashes first.
  useLayoutEffect(() => {
    if (!preview || !area.current) return;
    const stopMotion = play(stagesIn(area.current, root), area.current, anyway);
    const page = area.current.querySelector<HTMLElement>("[data-page-root]");
    const stopEffects = page ? startEffects(page, { scroller: area.current, force: anyway, watch: true }) : () => {};
    return () => {
      stopEffects();
      stopMotion();
    };
  }, [preview, root, bp, anyway, zoom, areaH]);

  // An effect just picked (or its Play button): show it once here, where the page itself doesn't move.
  const demo = useFx((s) => s.demo);
  useEffect(() => {
    if (!demo || preview || !area.current) return;
    const stops: (() => void)[] = [];
    // Once the canvas has drawn the change.
    const raf = requestAnimationFrame(() => {
      const page = useEditor.getState().page.root;
      const list = demo.ids.flatMap((id) => {
        const b = findBlock(page, id);
        const el = area.current?.querySelector<HTMLElement>(`[data-block-id="${CSS.escape(id)}"]`);
        return b && el ? [{ b, el }] : [];
      });
      list[0]?.el.scrollIntoView({ block: "nearest" });
      let left = list.length;
      const done = () => --left || (useFx.getState().demo === demo && useFx.getState().stop());
      for (const { b, el } of list) stops.push(demoEffect(b, el, demo.slot, done));
    });
    return () => {
      cancelAnimationFrame(raf);
      stops.forEach((fn) => fn());
    };
  }, [demo, preview]);

  // Selection box: drag on empty squares or the canvas around the page (or hold Shift and drag anywhere).
  const [marquee, setMarquee] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const marqueeDone = useRef(false);
  const startMarquee = (e: React.PointerEvent) => {
    if (preview || readOnly || e.button !== 0 || !e.isPrimary) return;
    const t = e.target as HTMLElement;
    if (t.closest("button, a, input, textarea, select, label, [contenteditable], [data-editing], .sb-frame-head, .sb-edge")) return;
    const onBlock = !!t.closest("[data-block-id]") && !t.closest("[data-filler], [data-gap-filler]");
    if (onBlock && !e.shiftKey) return;
    const additive = e.shiftKey;
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const onMove = (m: PointerEvent) => {
      if (!moved && Math.hypot(m.clientX - x0, m.clientY - y0) < 5) return;
      moved = true;
      setMarquee({ x0, y0, x1: m.clientX, y1: m.clientY });
    };
    const onUp = (u: PointerEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setMarquee(null);
      if (!moved) return;
      marqueeDone.current = true;
      const box = { l: Math.min(x0, u.clientX), r: Math.max(x0, u.clientX), t: Math.min(y0, u.clientY), b: Math.max(y0, u.clientY) };
      const hit = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.right > box.l && r.left < box.r && r.bottom > box.t && r.top < box.b;
      };
      const page = area.current;
      if (!page) return;
      // Blocks on squares first; a box that touches none selects the sections it touches.
      const blocks = [...page.querySelectorAll("[data-block-id][data-on-squares]")].filter(hit);
      const picked = (blocks.length ? blocks : [...page.querySelectorAll("[data-block-id][data-section]")].filter(hit)).map((el) => (el as HTMLElement).dataset.blockId!);
      useEditor.getState().selectMany(picked, additive);
      // A click may not follow (the pointer ended over another element); don't let a later one be swallowed.
      setTimeout(() => (marqueeDone.current = false), 0);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const margin = SIDE_MARGIN[bp];
  const frame: CSSProperties = {
    width,
    zoom,
    minHeight: Math.max(0, (areaH - (preview ? 0 : 56)) / zoom),
    display: "flex",
    flexDirection: "column",
    background: "var(--site-background)",
    color: "var(--site-text)",
    fontFamily: "var(--site-font-body)",
    fontSize: "var(--site-base)",
    borderRadius: 0,
    boxShadow: "var(--shadow-frame)",
    position: "relative",
    // Form controls look like the exported site's, whatever theme the editor uses.
    colorScheme: other?.theme.look ?? "light",
    overflowX: "clip",
    ...(pageVars(theme) as CSSProperties),
    ["--page-margin" as string]: `${margin}px`,
    ["--canvas-zoom" as string]: zoom,
    // 1% of the window for effects: in Preview the window is this canvas.
    ["--fx-vh" as string]: `${areaH / 100 / zoom}px`,
  };

  return (
    <SiteScope.Provider value={site}>
    <RowProvider>
    <div
      ref={area}
      className="sb-canvas"
      data-crop-mode={cropping || undefined}
      onClick={() => select(null)}
      onPointerDown={(e) => startMarquee(e)}
      onClickCapture={(e) => {
        // The click that ends a selection box doesn't also clear the selection.
        if (marqueeDone.current) {
          marqueeDone.current = false;
          e.stopPropagation();
          return;
        }
        // Links in preview: pages of this project open here, others in a new tab, so the builder stays open.
        const a = preview ? (e.target as HTMLElement).closest("a") : null;
        if (!a) return;
        e.preventDefault();
        const href = a.getAttribute("href") ?? "";
        const path = href.replace(/[?#].*$/, "");
        const link = siteLink(href);
        const open = useEditor.getState().page;
        // A section of this page.
        if (link && href.includes("#") && (link.path === "" || link.path === open.route)) {
          if (area.current && scrollToSection(area.current, link.hash, true)) a.closest("dialog")?.close();
          return;
        }
        const list = usePages.getState().list;
        // A fixed address first, then a detail page (/clients/:id), which then shows that row.
        const page = list.find((p) => p.route === path) ?? list.find((p) => matchRoute(p.route, path) !== null);
        if (page) {
          const value = matchRoute(page.route, path);
          if (value !== null && page.route !== path) useUi.getState().setRowParam(page.id, value);
          void usePages
            .getState()
            .open(page.id)
            .then((ok) => {
              if (!ok || !link?.hash) return;
              // Once the opened page is drawn (a few frames), go to the link's section.
              let tries = 30;
              const go = () => {
                if (area.current && !scrollToSection(area.current, link.hash, false) && --tries) requestAnimationFrame(go);
              };
              requestAnimationFrame(go);
            });
        }
        else if (/^(https?:)?\/\//i.test(href)) window.open(a.href, "_blank", "noopener");
      }}
      style={{ flex: 1, minWidth: 0, minHeight: 0, overflow: "auto", scrollbarGutter: "stable", display: "flex", padding: preview ? "0 24px" : "44px 24px 80px", boxSizing: "border-box" }}
    >
      <SiteFonts href={fontsHref} />
      {marquee && (
        <div
          aria-hidden="true"
          className="sb-marquee"
          style={{ left: Math.min(marquee.x0, marquee.x1), top: Math.min(marquee.y0, marquee.y1), width: Math.abs(marquee.x1 - marquee.x0), height: Math.abs(marquee.y1 - marquee.y0) }}
        />
      )}
      <div className="sb-frame">
      {!preview && (
        <div className="sb-frame-head">
          <button aria-label="Preview this page" title="Preview this page" onClick={() => useEditor.getState().setPreview(true)}>
            <Icon name="play" size={12} />
          </button>
          <strong>{DEVICE_NAME[bp]}</strong>
          <span>{width}</span>
          <RowTag />
        </div>
      )}
      <div ref={frameRef} style={frame} data-look={other?.theme.look ?? ownLook(project.theme)} aria-label={`Page, ${bp} ${width} px`} role="region">
        <div
          ref={preview ? undefined : drop.setNodeRef}
          data-children-of={root.id}
          data-page-root
          data-fx={(preview && fxAttr(root)) || undefined}
          style={{ ...(preview && pageClips(shown) ? { overflowY: "clip" } : {}), position: "relative", padding: `0 ${margin}px`, ...pageGridStyle(), alignContent: "start", flex: 1, boxSizing: "border-box", containerType: "inline-size" }}
        >
          <EffectsCss key={String(preview && !anyway)} obey={preview && !anyway} />
          <RowNotice editable={!preview} />
          {preview
            ? shown.children.map((c) => <PreviewBlock key={c.id} block={c} bp={bp} parent={shown} />)
            : withGaps(shown, bp, showFiller)}
          {preview && <ConsentPreview />}
          {preview && (
            <FloatingButtons>
              <CornerSwitch />
            </FloatingButtons>
          )}
          {loaded && root.children.length === 0 && <EmptyPage preview={preview} readOnly={readOnly} overlay={showFiller} />}
          {showFiller && <FillerSquares bp={bp} rows={Math.max(2, Math.ceil(areaH / zoom / (width / colsOf(bp))))} />}
          {!loaded && <LoadingPage />}
        </div>
        {preview && effectIn(root, "intro") && <IntroPreview height={areaH / zoom} />}
        {cloud && <PresenceLayer frame={frameRef} zoom={zoom} />}
      </div>
      </div>
    </div>
    </RowProvider>
    </SiteScope.Provider>
  );
}

/**
 * The page's sections, with squares in the free columns beside narrowed ones. A block dropped on
 * those squares becomes a section of its own there (see dnd.ts). Sections that share a row show
 * squares down to the tallest one's height.
 */
function withGaps(root: Block, bp: Breakpoint, squares: boolean): ReactNode[] {
  const bands = pageBands(root, bp);
  const rowsOf = new Map<string, number>();
  const gapsAt = new Map<number, { frame: Frame; rows: number }[]>();
  for (const band of bands) {
    if (band.members.length > 1 || band.gaps.length) for (const m of band.members) rowsOf.set(m.id, band.rows);
    for (const g of band.gaps) gapsAt.set(g.index, [...(gapsAt.get(g.index) ?? []), { frame: g.frame, rows: band.rows }]);
  }
  const gaps = (i: number) =>
    squares ? (gapsAt.get(i) ?? []).map((g) => <GapSquares key={`gap:${i}:${g.frame.col}`} index={i} frame={g.frame} rows={g.rows} />) : [];
  const out: ReactNode[] = [];
  root.children.forEach((c, i) => {
    out.push(...gaps(i));
    out.push(<EditBlock key={c.id} block={c} parent={root} bp={bp} bandRows={rowsOf.get(c.id) ?? 0} />);
  });
  out.push(...gaps(root.children.length));
  return out;
}

/** Free squares beside a narrowed section, in the page row it sits in. */
function GapSquares({ index, frame, rows }: { index: number; frame: Frame; rows: number }) {
  return (
    <div data-gap-filler data-gap-index={index} data-gap-col={frame.col} data-gap-w={frame.w} data-gap-rows={rows} aria-hidden="true" style={{ gridColumn: `${frame.col} / span ${frame.w}`, alignSelf: "stretch", minWidth: 0, overflowX: "clip" }}>
      <div className="sb-section-grid" style={sectionGrid(rows, "desktop", frame)}>
        <CellGuides rows={rows} frame={frame} />
      </div>
    </div>
  );
}

/**
 * Squares below the last section, filling the rest of the canvas. A block dropped here
 * gets a new section of its own, placed on the square it was dropped on (see dnd.ts).
 */
function FillerSquares({ rows, bp }: { rows: number; bp: Breakpoint }) {
  return (
    <div data-filler aria-hidden="true" style={{ gridColumn: "1 / -1", containerType: "inline-size" }}>
      <div className="sb-section-grid" style={sectionGrid(rows, bp)}>
        <CellGuides rows={rows} frame={{ col: 1, w: colsOf(bp) }} />
      </div>
    </div>
  );
}

/** The logo intro, each time Preview opens. */
function IntroPreview({ height }: { height: number }) {
  const theme = useSite((p) => p.theme);
  const { url } = useMediaSrc(theme.logo);
  return (
    <div className="fx-intro" aria-hidden="true" style={{ position: "absolute", inset: "0 0 auto", height }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url ? <img src={url} alt="" /> : <span>{theme.brandName || "Your brand"}</span>}
    </div>
  );
}

/** What to do next depends on who is looking: editors add blocks, viewers and Preview just see it's blank. */
function EmptyPage({ preview, readOnly, overlay }: { preview: boolean; readOnly: boolean; overlay?: boolean }) {
  const hint = preview
    ? "Nothing to preview yet. Leave Preview and add a section or block."
    : readOnly
      ? "Nothing has been added to this page yet."
      : "Drag an element to any of the blocks to start creating.";
  return (
    <div
      style={
        overlay
          ? // Over the squares, so they still start at the top of the page.
            { position: "absolute", top: 96, left: 0, right: 0, zIndex: 3, display: "flex", justifyContent: "center", pointerEvents: "none" }
          : { gridColumn: "1 / -1", marginTop: 96, display: "flex", justifyContent: "center" }
      }
    >
      {/* The original dashed box, in the editor's dark panel colours rather than the site's. */}
      <div className="sb-empty-slot" role="status" style={{ width: "100%", maxWidth: 640, minHeight: 200, flexDirection: "column", gap: 10, fontFamily: "var(--font-ui), system-ui, sans-serif", background: "var(--panel)" }}>
        <strong style={{ fontSize: 22, color: "var(--ink)" }}>This page is empty</strong>
        <span style={{ fontSize: 16, color: "var(--muted)" }}>{hint}</span>
        {!preview && !readOnly && <TemplateButton />}
      </div>
    </div>
  );
}

/** Opens the template picker; works over the squares, which ignore the pointer around it. */
function TemplateButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="sb-btn sb-btn--primary sb-empty-template" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setOpen(true); }}>
        Start from a template
      </button>
      {open &&
        createPortal(
          // Outside the zoomed canvas, and its clicks don't reach the canvas (selection, marquee).
          <div onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
            <TemplateDialog onClose={() => setOpen(false)} />
          </div>,
          document.body,
        )}
    </>
  );
}

/** Before the saved page is read, so an empty frame isn't mistaken for an empty page. */
function LoadingPage() {
  return (
    <div role="status" aria-live="polite" style={{ gridColumn: "1 / -1", marginTop: 96, textAlign: "center", fontSize: 16, color: "var(--site-muted)", fontFamily: "var(--font-ui), system-ui, sans-serif" }}>
      Opening page…
    </div>
  );
}
