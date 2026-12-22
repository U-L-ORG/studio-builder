"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useDndMonitor, useDraggable } from "@dnd-kit/core";
import { Dialog } from "@/components/cloud/ui";
import { KIND_GROUPS, SECTORS, SECTION_KINDS, filterSections, sectionIndex, withBrand, type LibrarySection, type SectionFilter, type SectionKind } from "@/lib/sections";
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

const LOOKS: [NonNullable<SectionFilter["look"]>, string][] = [["", "Any look"], ["light", "Light"], ["dark", "Dark"], ["accent", "In your colour"], ["pictures", "With pictures"], ["words", "Without pictures"]];

/** Menus to narrow the list down to a kind of business and a look. */
export function SectionFilters({ value, onChange }: { value: SectionFilter; onChange: (f: SectionFilter) => void }) {
  return (
    <>
      <select aria-label="Kind of business" value={value.sector ?? ""} onChange={(e) => onChange({ ...value, sector: e.target.value as SectionFilter["sector"] })}>
        <option value="">Any business</option>
        {SECTORS.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <select aria-label="Look" value={value.look ?? ""} onChange={(e) => onChange({ ...value, look: e.target.value as SectionFilter["look"] })}>
        {LOOKS.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </>
  );
}

/** A section drawn small in the project's own colours, fonts and name. Drawn only near the visible part of the list. */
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
    const io = new IntersectionObserver((all) => setSeen(all[all.length - 1].isIntersecting), { rootMargin: "500px" });
    const ro = new ResizeObserver(() => {
      setWidth(el.clientWidth);
      // Transforms don't change layout, so the box takes the scaled height itself, and keeps it while it isn't drawn.
      const drawn = el.firstElementChild as HTMLElement | null;
      if (drawn?.offsetHeight) setHeight(drawn.offsetHeight);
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
    <div ref={box} className="sb-sec-preview" aria-hidden="true" inert style={{ height: height ? Math.round(height * scale) : undefined }}>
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

type Shown = { kind: SectionKind | "All"; device: Device; filter: SectionFilter };
/** What the person looked at last, for the next time the dialog opens. */
let last: Shown = { kind: "Heroes", device: "desktop", filter: {} };

/** Every ready-made section, big enough to choose from. Opened from the Add panel or the command palette. */
export function SectionBrowser() {
  const open = useUi((s) => s.sectionBrowser);
  return open ? <Browser /> : null;
}

/** A section in the dialog: click to add it, or drag it out onto the page. */
function BrowserCard({ section: s, device, name, onAdd }: { section: LibrarySection; device: Device; name: string; onAdd: () => void }) {
  const drag = useDraggable({ id: `browse:${s.id}`, data: { kind: "new", build: () => buildSection(s), label: s.label } });
  return (
    <div className="sb-sec-card">
      <SectionPreview section={s} device={device} />
      <span className="sb-sec-name">{name}</span>
      <span className="sb-sec-hint">{s.hint}</span>
      {/* Only the pointer drags: Enter and Space add it, like a click. */}
      <button ref={drag.setNodeRef} onPointerDown={drag.listeners?.onPointerDown as React.PointerEventHandler | undefined} className="sb-sec-hit" aria-label={`Add ${s.label}: ${s.hint}`} onClick={onAdd} />
    </div>
  );
}

function Browser() {
  const close = () => useUi.getState().setSectionBrowser(false);
  const [kind, setKind] = useState(last.kind);
  const [device, setDevice] = useState(last.device);
  const [filter, setFilter] = useState(last.filter);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  /** A section is being dragged out: the dialog is out of the way, but stays mounted because the drag started in it. */
  const dragging = useRef(false);
  const searching = q.trim() !== "";
  const found = useMemo(() => filterSections({ ...filter, q }), [filter, q]);
  const count = (k: SectionKind) => found.filter((s) => s.kind === k).length;
  const every = searching || kind === "All";
  const shown = every ? found : found.filter((s) => s.kind === kind);
  useEffect(() => {
    last = { kind, device, filter };
    list.current?.scrollTo({ top: 0 });
  }, [kind, device, filter, q]);

  useDndMonitor({
    onDragStart: ({ active }) => {
      const dialog = box.current?.closest("dialog");
      if (!dialog || !String(active.id).startsWith("browse:")) return;
      dragging.current = true;
      dialog.dataset.dragging = "";
      dialog.close();
    },
    onDragEnd: () => dragging.current && close(),
    onDragCancel: () => dragging.current && close(),
  });

  return (
    <Dialog title="Ready-made sections" onClose={() => !dragging.current && close()}>
      <div ref={box} className="sb-sec-browser">
        <div className="sb-sec-bar">
          <label className="sb-search">
            <Icon name="search" size={14} />
            <span className="sb-visually-hidden">Search sections</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sections" />
          </label>
          <SectionFilters
            value={filter}
            onChange={(f) => {
              // A business has a few sections of many kinds, so start by showing them together.
              if (f.sector && f.sector !== filter.sector) setKind("All");
              setFilter(f);
            }}
          />
          <div className="sb-segment" role="group" aria-label="Preview on">
            {(["desktop", "mobile"] as const).map((d) => (
              <button key={d} aria-pressed={device === d} onClick={() => setDevice(d)}>
                {d === "desktop" ? "Desktop" : "Phone"}
              </button>
            ))}
          </div>
        </div>
        <div className="sb-sec-main">
          <nav className="sb-sec-kinds" aria-label="Kind of section">
            {[{ name: "", kinds: ["All"] as const }, ...KIND_GROUPS].map((g) => {
              const kinds = g.kinds.filter((k) => k === "All" || count(k));
              return kinds.length ? (
                <div key={g.name} role="group" aria-label={g.name || undefined}>
                  {g.name && <h3>{g.name}</h3>}
                  {kinds.map((k) => (
                    <button
                      key={k}
                      aria-pressed={k === "All" ? every : !searching && k === kind}
                      onClick={() => {
                        setQ("");
                        setKind(k);
                      }}
                    >
                      {k}
                      <small>{k === "All" ? found.length : count(k)}</small>
                    </button>
                  ))}
                </div>
              ) : null;
            })}
          </nav>
          <div ref={list} className="sb-sec-list" data-device={device} data-wide={(!every && (kind === "Headers" || kind === "Moving strips")) || undefined}>
            {shown.map((s) => (
              <BrowserCard
                key={s.id}
                section={s}
                device={device}
                name={every ? `${s.kind}: ${s.label}` : s.label}
                onAdd={() => {
                  close();
                  addSection(s);
                }}
              />
            ))}
            {!shown.length && <p className="sb-hint">No sections match. Try another word, business or look.</p>}
          </div>
        </div>
        <p className="sb-hint">Click a section to add it, or drag it out onto the page.</p>
      </div>
    </Dialog>
  );
}

/** The ready-made sections in the Add panel: one kind at a time, to drag onto the page. A search looks through all of them. */
export function SectionShelf({ query }: { query: string }) {
  const [kind, setKind] = useState<SectionKind | "All">("Heroes");
  const [filter, setFilter] = useState<SectionFilter>({});
  const found = useMemo(() => filterSections({ ...(query ? {} : filter), q: query }), [filter, query]);
  const kinds = SECTION_KINDS.filter((k) => (query || kind === "All" || k === kind) && found.some((s) => s.kind === k));
  return (
    <>
      {!query && (
        <div className="sb-sec-pick">
          <select aria-label="Kind of section" value={kind} onChange={(e) => setKind(e.target.value as SectionKind | "All")}>
            <option>All</option>
            {KIND_GROUPS.map((g) => (
              <optgroup key={g.name} label={g.name}>
                {g.kinds.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <SectionFilters
            value={filter}
            onChange={(f) => {
              if (f.sector && f.sector !== filter.sector) setKind("All");
              setFilter(f);
            }}
          />
        </div>
      )}
      {kinds.map((k) => (
        <section key={k} className="sb-lib-group">
          <h3 className="sb-lib-group-head">{k}</h3>
          <div className="sb-sec-stack">
            {found.filter((s) => s.kind === k).map((s) => (
              <SectionTile key={s.id} section={s} />
            ))}
          </div>
        </section>
      ))}
      {!query && !kinds.length && <p className="sb-hint">No sections match. Try another kind, business or look.</p>}
    </>
  );
}
