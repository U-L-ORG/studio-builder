"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { Dialog } from "@/components/cloud/ui";
import { SECTIONS, SECTION_KINDS, sectionIndex, withBrand, type LibrarySection, type SectionKind } from "@/lib/sections";
import type { Block } from "@/lib/schema";
import { PAGE_MARGIN } from "@/lib/styles";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { useUi } from "@/store/ui";
import { DEVICE_WIDTH } from "./Canvas";
import { PreviewStage, still } from "./PreviewStage";
import { Icon } from "./icons";

type Device = "desktop" | "mobile";

/** A fresh copy of a ready-made section, with the project's own name in it. */
export const buildSection = (s: LibrarySection): Block => withBrand(s.build(), useProject.getState().project.theme.brandName ?? "");

/** Put a ready-made section on the open page, select it and bring it into view. */
export function addSection(s: LibrarySection) {
  const { page, selection, insert } = useEditor.getState();
  const block = buildSection(s);
  insert(block, page.root.id, sectionIndex(page.root, s.kind, selection.at(-1)));
  const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  requestAnimationFrame(() => document.querySelector(`.sb-canvas [data-block-id="${CSS.escape(block.id)}"]`)?.scrollIntoView({ block: "nearest", behavior }));
}

const words = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);
export const findSections = (q: string) => SECTIONS.filter((s) => words(q).every((w) => `${s.kind} ${s.label} ${s.hint}`.toLowerCase().includes(w)));

/** A section drawn small in the project's own colours, fonts and name. Drawn once it scrolls into view. */
function SectionPreview({ section, device }: { section: LibrarySection; device: Device }) {
  const project = useProject((s) => s.project);
  const brand = project.theme.brandName ?? "";
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [seen, setSeen] = useState(false);
  const root = useMemo<Block>(
    () => ({ id: `preview-${section.id}`, type: "page", span: { desktop: 12 }, props: {}, bindings: [], actions: [], children: seen ? [still(withBrand(section.build(), brand))] : [] }),
    [section, brand, seen],
  );

  useEffect(() => {
    const el = box.current!;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: "300px" });
    const ro = new ResizeObserver(() => {
      setWidth(el.clientWidth);
      // Transforms don't change layout, so the box takes the scaled height itself.
      setHeight((el.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0);
    });
    io.observe(el);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, [seen, device]);

  const scale = width / DEVICE_WIDTH[device];
  return (
    <div ref={box} className="sb-sec-preview" aria-hidden="true" inert style={{ height: seen && height ? Math.round(height * scale) : undefined }}>
      {seen && <PreviewStage project={project} root={root} bp={device} width={DEVICE_WIDTH[device]} scale={scale || 0.01} margin={PAGE_MARGIN[device]} squares />}
    </div>
  );
}

/** Card in the Add panel: drag it onto the page, or double-click. */
export function SectionTile({ section }: { section: LibrarySection }) {
  const drag = useDraggable({ id: `lib:section:${section.id}`, data: { kind: "new", build: () => buildSection(section), label: section.label } });
  return (
    <div className="sb-sec-card">
      <SectionPreview section={section} device="desktop" />
      <span className="sb-sec-name">{section.label}</span>
      <button
        ref={drag.setNodeRef}
        {...drag.listeners}
        {...drag.attributes}
        className="sb-sec-hit sb-sec-hit--drag"
        title={section.hint}
        aria-label={`${section.label}: ${section.hint}. Press Enter to add it to the page.`}
        onDoubleClick={() => addSection(section)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            addSection(section);
          }
        }}
      />
    </div>
  );
}

/** What the person looked at last, for the next time the dialog opens. */
let last: { kind: SectionKind; device: Device } = { kind: SECTION_KINDS[0], device: "desktop" };

/** Every ready-made section, big enough to choose from. Opened from the Add panel or the command palette. */
export function SectionBrowser() {
  const open = useUi((s) => s.sectionBrowser);
  return open ? <Browser /> : null;
}

function Browser() {
  const close = () => useUi.getState().setSectionBrowser(false);
  const [kind, setKind] = useState(last.kind);
  const [device, setDevice] = useState(last.device);
  const [q, setQ] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const searching = q.trim() !== "";
  const shown = searching ? findSections(q) : SECTIONS.filter((s) => s.kind === kind);
  useEffect(() => {
    last = { kind, device };
    list.current?.scrollTo({ top: 0 });
  }, [kind, device, q]);

  return (
    <Dialog title="Ready-made sections" onClose={close}>
      <div className="sb-sec-browser">
        <div className="sb-sec-bar">
          <label className="sb-search">
            <Icon name="search" size={14} />
            <span className="sb-visually-hidden">Search sections</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sections" />
          </label>
          <div className="sb-segment" role="group" aria-label="Preview on">
            {(["desktop", "mobile"] as const).map((d) => (
              <button key={d} aria-pressed={device === d} onClick={() => setDevice(d)}>
                {d === "desktop" ? "Desktop" : "Phone"}
              </button>
            ))}
          </div>
        </div>
        <div className="sb-sec-main">
          <div className="sb-sec-kinds" role="group" aria-label="Kind of section">
            {SECTION_KINDS.map((k) => (
              <button
                key={k}
                aria-pressed={!searching && k === kind}
                onClick={() => {
                  setQ("");
                  setKind(k);
                }}
              >
                {k}
                <small>{SECTIONS.filter((s) => s.kind === k).length}</small>
              </button>
            ))}
          </div>
          <div ref={list} className="sb-sec-list" data-device={device} data-wide={(!searching && kind === "Headers") || undefined}>
            {shown.map((s) => (
              <div key={s.id} className="sb-sec-card">
                <SectionPreview section={s} device={device} />
                <span className="sb-sec-name">{searching ? `${s.kind}: ${s.label}` : s.label}</span>
                <span className="sb-sec-hint">{s.hint}</span>
                <button
                  className="sb-sec-hit"
                  aria-label={`Add ${s.label}: ${s.hint}`}
                  onClick={() => {
                    close();
                    addSection(s);
                  }}
                />
              </div>
            ))}
            {!shown.length && <p className="sb-hint">No sections match “{q}”.</p>}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
