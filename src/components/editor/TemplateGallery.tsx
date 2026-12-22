"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EFFECTS_CSS } from "@/lib/effects/css";
import { DEFAULT_PROJECT } from "@/lib/project";
import type { Block } from "@/lib/schema";
import { PAGE_MARGIN, fontsInTree } from "@/lib/styles";
import { TEMPLATE_TYPES, allTemplates, type SiteTemplate } from "@/lib/templates";
import { googleFontsHref } from "@/lib/theme";
import { DEVICE_WIDTH } from "./Canvas";
import { PreviewStage, still } from "./PreviewStage";
import { Icon } from "./icons";

type Device = "desktop" | "mobile";
/** More than fits on a card; the rest of a long page isn't drawn there. */
const ON_CARD = 5;

/** A Scroll story holds its section for as many screens as it has steps; a preview shows the first. */
const short = (b: Block): Block => ({ ...b, props: b.type === "story" && Array.isArray(b.props.items) ? { ...b.props, items: b.props.items.slice(0, 1) } : b.props, children: b.children.map(short) });

const words = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);
const matches = (t: SiteTemplate, q: string) => words(q).every((w) => `${t.name} ${t.kind} ${t.hint}`.toLowerCase().includes(w));

/** One page of a template in its own colours and fonts, scaled to the width it gets. */
function Stage({ template, page, device, card }: { template: SiteTemplate; page: number; device: Device; card?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const root = useMemo(() => {
    const full = template.pages[page].build();
    return short(still(card ? { ...full, children: full.children.slice(0, ON_CARD) } : full));
  }, [template, page, card]);
  const project = useMemo(() => ({ ...DEFAULT_PROJECT, theme: template.theme }), [template]);
  const fonts = googleFontsHref([template.theme.headingFont, template.theme.bodyFont, ...fontsInTree(root)]);
  useEffect(() => {
    const el = box.current!;
    // Transforms don't change layout, so a full page's box takes the scaled height itself.
    const ro = new ResizeObserver(() => setSize({ width: el.clientWidth, height: (el.lastElementChild as HTMLElement | null)?.offsetHeight ?? 0 }));
    ro.observe(el);
    if (el.lastElementChild) ro.observe(el.lastElementChild);
    return () => ro.disconnect();
  }, [root]);
  const scale = size.width / DEVICE_WIDTH[device] || 0.01;
  return (
    <div ref={box} aria-hidden="true" inert style={card ? { height: "100%" } : { height: Math.round(size.height * scale), maxWidth: device === "mobile" ? DEVICE_WIDTH.mobile : undefined, overflow: "hidden" }}>
      {fonts && <link rel="stylesheet" href={fonts} precedence="default" />}
      <PreviewStage project={project} root={root} bp={device} width={DEVICE_WIDTH[device]} scale={scale} margin={PAGE_MARGIN[device]} fill={card} squares />
    </div>
  );
}

/** Drawn once it is about to scroll into view, and removed again when it is far away. */
function Card({ template, picked, onPick, onLook }: { template: SiteTemplate; picked: boolean; onPick: () => void; onLook: () => void }) {
  const frame = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "400px" });
    io.observe(frame.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div className="sb-tpl-card">
      <span ref={frame} className="sb-tpl-frame">
        {near && <Stage template={template} page={0} device="desktop" card />}
      </span>
      <span className="sb-tpl-name">
        {template.kind}
        <button type="button" className="sb-tpl-look" aria-label={`See all pages of ${template.kind}`} onClick={onLook}>
          {template.pages.length} pages
        </button>
      </span>
      <span className="sb-tpl-hint">{template.hint}</span>
      <button type="button" role="radio" aria-checked={picked} aria-label={`${template.kind}: ${template.hint}`} className="sb-tpl-hit" onClick={onPick} onDoubleClick={onLook} />
    </div>
  );
}

/** Every page of one template, on a computer or a phone. */
function Viewer({ template, onBack }: { template: SiteTemplate; onBack: () => void }) {
  const [page, setPage] = useState(0);
  const [device, setDevice] = useState<Device>("desktop");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollTo({ top: 0 });
  }, [page, device]);
  return (
    <div className="sb-tpl-browser">
      <div className="sb-tpl-viewbar">
        <button type="button" className="sb-btn" onClick={onBack}>
          ← All templates
        </button>
        <strong>{template.kind}</strong>
        <div className="sb-tpl-pages" role="group" aria-label="Page">
          {template.pages.map((p, i) => (
            <button type="button" key={p.route} aria-pressed={i === page} onClick={() => setPage(i)}>
              {p.name}
            </button>
          ))}
        </div>
        <div className="sb-segment" role="group" aria-label="Preview on">
          {(["desktop", "mobile"] as const).map((d) => (
            <button type="button" key={d} aria-pressed={device === d} onClick={() => setDevice(d)}>
              {d === "desktop" ? "Desktop" : "Phone"}
            </button>
          ))}
        </div>
      </div>
      <div className="sb-tpl-main sb-tpl-main--view">
        <div ref={box} className="sb-tpl-view" tabIndex={0} role="region" aria-label={`${template.kind}, ${template.pages[page].name}`}>
          <Stage key={`${page}:${device}`} template={template} page={page} device={device} />
        </div>
      </div>
    </div>
  );
}

/** The type looked at last, for the next time the picker opens. */
let lastType = TEMPLATE_TYPES[0].id;

/** Templates by type of business, drawn live. "Blank page" is offered when `blank` is set. */
export function TemplateGallery({ picked, onPick, blank }: { picked: SiteTemplate | null; onPick: (t: SiteTemplate | null) => void; blank?: boolean }) {
  const [type, setType] = useState(lastType);
  const [q, setQ] = useState("");
  const [list, setList] = useState<SiteTemplate[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [looking, setLooking] = useState<SiteTemplate | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const searching = q.trim() !== "";

  useEffect(() => {
    let live = true;
    setFailed(false);
    if (!searching) setList(null);
    (searching ? allTemplates() : TEMPLATE_TYPES.find((t) => t.id === type)!.load()).then(
      (l) => live && setList(l),
      () => live && setFailed(true),
    );
    lastType = type;
    return () => {
      live = false;
    };
  }, [type, searching]);
  useEffect(() => {
    grid.current?.scrollTo({ top: 0 });
  }, [type, q]);

  const css = <style>{EFFECTS_CSS}</style>;
  if (looking)
    return (
      <>
        {css}
        <Viewer template={looking} onBack={() => setLooking(null)} />
      </>
    );
  const shown = list?.filter((t) => !searching || matches(t, q));
  return (
    <div className="sb-tpl-browser">
      {css}
      <label className="sb-search">
        <Icon name="search" size={14} />
        <span className="sb-visually-hidden">Search templates</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} placeholder="Search templates, like “dark” or “coffee”" />
      </label>
      <div className="sb-tpl-main">
        <div className="sb-sec-kinds" role="group" aria-label="Type of business">
          {TEMPLATE_TYPES.map((t) => (
            <button
              type="button"
              key={t.id}
              aria-pressed={!searching && t.id === type}
              onClick={() => {
                setQ("");
                setType(t.id);
              }}
            >
              {t.label}
              <small>{t.count}</small>
            </button>
          ))}
        </div>
        <div ref={grid} className="sb-tpl-grid" role="radiogroup" aria-label="Templates">
          {blank && !searching && (
            <div className="sb-tpl-card">
              <span className="sb-tpl-frame sb-tpl-frame--blank">Blank</span>
              <span className="sb-tpl-name">Blank page</span>
              <span className="sb-tpl-hint">Start from an empty canvas.</span>
              <button type="button" role="radio" aria-checked={picked === null} aria-label="Blank page" className="sb-tpl-hit" onClick={() => onPick(null)} />
            </div>
          )}
          {shown?.map((t) => (
            <Card
              key={t.id}
              template={t}
              picked={picked?.id === t.id}
              onPick={() => onPick(t)}
              onLook={() => {
                onPick(t);
                setLooking(t);
              }}
            />
          ))}
          {failed && <p className="sb-hint">The templates couldn&apos;t be loaded. Check your connection and pick the type again.</p>}
          {!shown && !failed && <p className="sb-hint">Loading…</p>}
          {shown?.length === 0 && <p className="sb-hint">No templates match “{q}”.</p>}
        </div>
      </div>
    </div>
  );
}
