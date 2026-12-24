"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type Collision,
  type CollisionDetection,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import type { Block } from "@/lib/schema";
import { findBlock, findParent, isAncestor } from "@/lib/tree";
import { labelsFor } from "@/lib/blocks";
import { defaultSize, isCellParent, layoutCells, ownRows, sectionFrame } from "@/lib/cells";
import { flushPage, useEditor } from "@/store/editor";
import { flushProject, projectSaving, useProject } from "@/store/project";
import { Canvas } from "./Canvas";
import { CanvasBoundary } from "./CanvasBoundary";
import { computeDropTarget, computeLayerTarget, groupTarget, outsideTarget, type DragInfo, type DropTarget } from "./dnd";
import { Icon } from "./icons";
import { Inspector } from "./Inspector";
import { Layers } from "./Layers";
import { Library } from "./Library";
import { AssetsPanel, HistoryPanel, ThemePanel } from "./panels";
import { SiteCheckPanel } from "./SiteCheck";
import { CommandPalette } from "./CommandPalette";
import { SectionBrowser } from "./SectionLibrary";
import { DataPanel } from "./DataPanel";
import { MotionOff } from "./EffectsPanel";
import { MotionPanel } from "./MotionPanel";
import { dropItem, landing, type Item } from "./effect-items";
import { Timeline } from "./Timeline";
import { PagesPanel } from "./PagesPanel";
import { CanvasBar } from "./CanvasBar";
import { CropBar } from "./PictureCrop";
import { canCrop, useCrop } from "@/store/crop";
import { QuickBar } from "./QuickBar";
import { Rail, type PanelDef } from "./Rail";
import { TopBar } from "./TopBar";
import { useFx } from "@/store/fx";
import { usePages } from "@/store/pages";
import { PANEL_KEYS, useUi, type Mode, type Panel } from "@/store/ui";
import { AnnouncementPanel } from "./Announcement";
import { ChatPanel } from "./Chat";
import { CmsView, SettingsView } from "./views";
import { CloudContext, type CloudInfo } from "@/components/cloud/context";
import { CommentsPanel } from "@/components/cloud/CommentsPanel";
import { useComments } from "@/lib/cloud/comments";
import { canEdit } from "@/lib/cloud/config";

/** Pointer sensor that leaves text being edited, form fields and the resize handle alone. */
class EditorPointerSensor extends PointerSensor {
  static activators = [
    {
      eventName: "onPointerDown" as const,
      handler: ({ nativeEvent: e }: React.PointerEvent) => {
        if (!e.isPrimary || e.button !== 0 || e.shiftKey) return false;
        const t = e.target as HTMLElement | null;
        return !t?.closest("[data-editing], input, textarea, select, .sb-resize");
      },
    },
  ];
}

type DragData = { kind: "new"; build: () => Block; label: string } | { kind: "move"; id: string; label: string } | { kind: "effect"; item: Item; label: string };

const PANELS: PanelDef[] = [
  { id: "add", label: "Add", icon: "plus", place: "rail" },
  { id: "pages", label: "Pages", icon: "page", place: "rail" },
  { id: "layers", label: "Layers", icon: "layers", place: "rail" },
  { id: "assets", label: "Assets", icon: "assets", place: "rail" },
  { id: "theme", label: "Brand kit", icon: "theme", place: "rail" },
  { id: "motion", label: "Motion", icon: "motion", place: "rail" },
  { id: "cms", label: "CMS", icon: "cms", place: "rail" },
  { id: "data", label: "Data", icon: "table", place: "rail" },
  { id: "check", label: "Check", icon: "check", place: "foot" },
  { id: "announcement", label: "Announcement bar", icon: "announcement", place: "more" },
  { id: "chat", label: "Chat bubble", icon: "contactButton", place: "more" },
  { id: "history", label: "History", icon: "history", place: "more" },
  { id: "settings", label: "Settings", icon: "settings", place: "more" },
  { id: "comments", label: "Comments", icon: "comment", place: "bar" },
];

type OverData = { blockId: string; zone: "canvas" | "layers" };

/** A section's block positions, for lighting up the squares it will take while it is dragged. */
/** The page's background colour (the drop box sits outside the page, where the site's colours aren't set). */
const pageFill = () => {
  const el = document.querySelector("[data-page-root]");
  return (el && getComputedStyle(el).getPropertyValue("--site-background").trim()) || "#fff";
};

/** An empty section lights up all of its squares. */
const shapeOf = (b: Block) => {
  if (b.type !== "section") return undefined;
  const cells = [...layoutCells(b, "desktop").values()];
  const f = sectionFrame(b);
  return cells.length ? cells : [{ col: f.col, row: 1, w: f.w, h: ownRows(b) }];
};

export function EditorShell({ cloud = null, warning = null }: { cloud?: CloudInfo | null; warning?: string | null }) {
  const load = useEditor((s) => s.load);
  const loadProject = useProject((s) => s.load);
  const preview = useEditor((s) => s.preview);
  const loadError = useEditor((s) => s.loadError);
  const projectLoadError = useProject((s) => s.loadError);
  const pageId = useEditor((s) => s.page.id);
  const editable = !cloud || canEdit(cloud.role);
  const mode = useUi((s) => s.mode);
  const anyway = useFx((s) => s.anyway);
  const wantedPanel = useUi((s) => s.panel);
  const setPanel = useUi((s) => s.setPanel);
  const [notice, setNotice] = useState(warning);

  // Closing or reloading: apply the field being typed in, save now, and ask first if that save is still on its way.
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      void flushPage();
      flushProject();
      if (useEditor.getState().saveState === "saving" || projectSaving()) e.preventDefault();
    };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, []);

  // Which panels this person can use. Comments only exist with accounts.
  const panels = PANELS.filter((r) => {
    if (r.id === "comments") return !!cloud;
    return editable || r.id === "layers" || r.id === "pages";
  });
  const panel: Panel = panels.some((r) => r.id === wantedPanel) ? wantedPanel : "layers";
  // Clicking a comment pin on the canvas opens the comments panel.
  const commentFocus = useComments((s) => s.focus);
  useEffect(() => {
    if (commentFocus) setPanel("comments");
  }, [commentFocus, setPanel]);
  const drawerClosed = useUi((s) => s.drawerClosed);
  const [zoom, setZoom] = useState(1);
  const [inspectorHidden, toggleInspector] = usePanelHidden("inspector");
  const [timelineHidden, toggleTimeline] = usePanelHidden("timeline");
  const [drag, setDrag] = useState<DragData | null>(null);
  const [target, setTarget] = useState<DropTarget | null>(null);
  const targetRef = useRef<DropTarget | null>(null);
  targetRef.current = target;
  // What is being dragged: its size in squares and where it was grabbed. New blocks are built once here.
  const info = useRef<DragInfo | null>(null);
  const built = useRef<Block | null>(null);
  // The pointer's real screen position while dragging. The drag delta can't be used for this: it also
  // counts scrolling of the panel the drag started in (the library scrolls itself while you drag out
  // of it), which put the drop box rows below the pointer for blocks dragged from the library.
  const pointer = useRef<{ x: number; y: number } | null>(null);
  /** The droppable under the pointer from the latest collision check (undefined: use dnd-kit's). */
  const overNow = useRef<OverData | null | undefined>(undefined);
  useEffect(() => {
    // Only while a button is held, so a keyboard drag keeps using its own moves.
    const onMove = (e: PointerEvent) => {
      if (e.buttons) pointer.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", onMove, { capture: true, passive: true });
    return () => window.removeEventListener("pointermove", onMove, { capture: true });
  }, []);

  useEffect(() => {
    load();
    loadProject();
    if (!cloud) void usePages.getState().refresh();
    // A collaborator changed a reusable block: bring this page's copies up to date.
    return useProject.subscribe((s, prev) => {
      if (s.project.components !== prev.project.components) useEditor.getState().refreshComponents(s.project.components);
    });
  }, [load, loadProject, cloud]);
  useKeyboardShortcuts();

  const allSensors = useSensors(useSensor(EditorPointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor));
  const noSensors = useSensors();
  const sensors = editable ? allSensors : noSensors;

  // Deepest droppable under the pointer wins, skipping the dragged block and its own children.
  const collision: CollisionDetection = useCallback((args) => {
    const data = args.active.data.current as DragData | undefined;
    const root = useEditor.getState().page.root;
    const movingId = data?.kind === "move" ? data.id : null;
    const pt = pointer.current;
    // With a real pointer position, test the droppables' boxes as they are on screen now. The rects
    // dnd-kit keeps can be off by however far the library panel scrolled during the drag, which
    // made a block dragged from the library land on the section below the one under the pointer.
    const live = new Map<string | number, number>();
    const hits: Collision[] = pt
      ? args.droppableContainers.flatMap((c) => {
          const r = c.node.current?.getBoundingClientRect();
          if (!r || pt.x < r.left || pt.x > r.right || pt.y < r.top || pt.y > r.bottom) return [];
          live.set(c.id, r.width * r.height);
          return [{ id: c.id, data: { droppableContainer: c, value: r.width * r.height } }];
        })
      : pointerWithin(args);
    const area = (id: string | number) => {
      const r = args.droppableRects.get(id);
      return live.get(id) ?? (r ? r.width * r.height : Infinity);
    };
    const sorted = hits
      .filter((c) => {
        const id = c.data?.droppableContainer?.data?.current?.blockId as string | undefined;
        return !!id && (!movingId || (id !== movingId && !isAncestor(root, movingId, id)));
      })
      .sort((a, b) => area(a.id) - area(b.id));
    // dnd-kit hands the winner to onDragMove a render late; keep it here so the drop box follows the
    // pointer even when the pointer stops right after crossing into another block.
    overNow.current = pt ? ((sorted[0]?.data?.droppableContainer?.data?.current as OverData | undefined) ?? null) : undefined;
    return sorted;
  }, []);

  /** Target for the pointer's position: start point plus drag delta, so a single fast move still lands. */
  const targetFor = (e: DragMoveEvent | DragEndEvent): DropTarget | null => {
    const data = e.active.data.current as DragData | undefined;
    const over = overNow.current === undefined ? (e.over?.data.current as OverData | undefined) : (overNow.current ?? undefined);
    if (!data) return null;
    const ev = e.activatorEvent as PointerEvent;
    if (!("clientX" in ev)) return null;
    const x = pointer.current?.x ?? ev.clientX + e.delta.x;
    const y = pointer.current?.y ?? ev.clientY + e.delta.y;
    const { page, breakpoint } = useEditor.getState();
    // Off the page, beside a section that runs to that edge: the block goes next to it.
    if (!over) return data.kind !== "effect" && info.current ? outsideTarget(page.root, x, y, breakpoint, info.current) : null;
    if (data.kind === "effect") {
      // An effect lands on the block under the pointer, or the nearest one around it that it works on.
      const to = landing(data.item, page.root, over.blockId);
      const id = "block" in to ? to.block.id : over.blockId;
      if ("why" in to && id === page.root.id) return null;
      const r = document.querySelector(id === page.root.id ? ".sb-canvas [data-page-root]" : `.sb-canvas [data-block-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();
      return r ? { parentId: id, index: 0, indicator: { x: r.left, y: r.top, w: r.width, h: r.height, box: true }, refused: "why" in to ? to.why : undefined } : null;
    }
    const moving = data.kind === "move" ? data.id : null;
    if (over.zone === "layers" || !info.current) return computeLayerTarget(page.root, over.blockId, y, moving);
    const t = computeDropTarget(page.root, over.blockId, x, y, breakpoint, info.current);
    return t && info.current.group ? groupTarget(t, info.current, page.root, breakpoint) : t;
  };

  /** Where the page's sections are now, for a section drag (see DragInfo.layout). */
  const sectionLayout = (): DragInfo["layout"] => {
    const root = useEditor.getState().page.root;
    const page = document.querySelector<HTMLElement>("[data-page-root]");
    const ids: string[] = [];
    const rects: { top: number; bottom: number; left: number; width: number }[] = [];
    for (const c of root.children) {
      const el = document.querySelector(`.sb-canvas [data-block-id="${CSS.escape(c.id)}"]`);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      ids.push(c.id);
      rects.push({ top: r.top, bottom: r.bottom, left: r.left, width: r.width });
    }
    const zoom = page ? page.getBoundingClientRect().width / (page.offsetWidth || 1) : 1;
    return ids.length ? { ids, rects, scroll0: document.querySelector(".sb-canvas")?.scrollTop ?? 0, gap: 8 * zoom } : undefined;
  };

  const onDragStart = (e: DragStartEvent) => {
    pointer.current = null;
    overNow.current = undefined;
    const data = (e.active.data.current as DragData | undefined) ?? null;
    setDrag(data);
    built.current = null;
    info.current = null;
    if (!data || data.kind === "effect") return;
    const { page, breakpoint } = useEditor.getState();
    if (data.kind === "new") {
      const b = data.build();
      built.current = b;
      info.current = { movingId: null, type: b.type, size: defaultSize(b), grab: { x: 0, y: 0 }, shape: shapeOf(b), frame: b.type === "section" ? sectionFrame(b) : undefined, layout: b.type === "section" ? sectionLayout() : undefined };
      return;
    }
    const b = findBlock(page.root, data.id);
    if (!b) return;
    const parent = findParent(page.root, b.id)?.parent;
    const cell = parent && isCellParent(parent) ? layoutCells(parent, breakpoint).get(b.id) : undefined;
    // Keep the grab point under the pointer when dragging from the canvas; from Layers, use the top-left.
    const ev = e.activatorEvent as PointerEvent;
    const el = String(e.active.id).startsWith("blk:") ? document.querySelector(`[data-block-id="${CSS.escape(b.id)}"]`) : null;
    const r = el?.getBoundingClientRect();
    // Dragging one of several selected blocks in a section moves them all by the same squares.
    const sel = useEditor.getState().selection;
    const cells = parent && isCellParent(parent) ? layoutCells(parent, breakpoint) : null;
    const members = cells && cell && sel.includes(b.id) ? sel.filter((id) => id !== b.id && cells.has(id)).map((id) => ({ id, cell: cells.get(id)! })) : [];
    info.current = {
      group: members.length && parent && cell ? { parentId: parent.id, origin: cell, members } : undefined,
      movingId: b.id,
      type: b.type,
      size: cell ? { w: cell.w, h: cell.h } : defaultSize(b),
      shape: shapeOf(b),
      frame: b.type === "section" ? sectionFrame(b) : undefined,
      layout: b.type === "section" ? sectionLayout() : undefined,
      grab: r && "clientX" in ev ? { x: ev.clientX - r.left, y: ev.clientY - r.top } : { x: 0, y: 0 },
    };
  };
  const onDragMove = (e: DragMoveEvent) => setTarget(targetFor(e));

  // Sections slide apart to preview where a dragged section will land (and close up its old place).
  useEffect(() => {
    const shifts = target?.shifts ?? {};
    const els = document.querySelectorAll<HTMLElement>(".sb-canvas [data-page-root] > [data-block-id]");
    for (const el of els) {
      const dy = shifts[el.dataset.blockId ?? ""] ?? 0;
      const zoom = el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1;
      el.style.transition = drag ? "transform 160ms ease" : "";
      el.style.transform = dy ? `translateY(${dy / zoom}px)` : "";
    }
  }, [target, drag]);
  const onDragEnd = (e: DragEndEvent) => {
    const t = targetFor(e) ?? targetRef.current;
    const data = (e.active.data.current as DragData | undefined) ?? null;
    setDrag(null);
    setTarget(null);
    if (!t || !data) return;
    const s = useEditor.getState();
    if (data.kind === "effect") {
      const block = findBlock(s.page.root, t.parentId);
      if (t.refused) useFx.getState().say(`${t.refused}.`);
      else if (block) dropItem(data.item, block);
      return;
    }
    const g = info.current?.group;
    if (g && data.kind === "move" && t.cell && !t.apart && t.parentId === g.parentId) {
      // The whole group moves by the same squares (refused as one if any of them can't).
      s.nudgeBy(t.cell.col - g.origin.col, t.cell.row - g.origin.row);
      info.current = null;
      return;
    }
    if (t.apart && t.cell) s.placeApart(data.kind === "new" ? (built.current ?? data.build()) : data.id, t.apart, t.cell);
    else if (data.kind === "new") s.insert(built.current ?? data.build(), t.parentId, t.index, t.cell, t.offset);
    else s.move(data.id, t.parentId, t.index, t.cell, t.offset, t.layer);
    info.current = null;
    built.current = null;
  };

  const fullView = panel === "cms" || panel === "settings";

  return (
    <CloudContext.Provider value={cloud}>
    <DndContext
      id="sb-editor-dnd"
      sensors={sensors}
      collisionDetection={collision}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setDrag(null);
        setTarget(null);
      }}
    >
      <div className="sb-app" data-preview={preview || undefined} data-anyway={anyway || undefined}>
        <TopBar panels={panels} panel={panel} />
        {notice && (
          <div className="sb-banner" role="alert">
            <span>{notice}</span>
            <button className="sb-link" onClick={() => setNotice(null)}>
              Dismiss
            </button>
          </div>
        )}
        {loadError && (
          <div className="sb-banner" role="alert">
            <span>{loadError}</span>
            <button className="sb-link" onClick={() => useEditor.getState().dismissLoadError()}>
              Dismiss
            </button>
          </div>
        )}
        {projectLoadError && (
          <div className="sb-banner" role="alert">
            <span>{projectLoadError}</span>
            <button className="sb-link" onClick={() => useProject.getState().dismissLoadError()}>
              Dismiss
            </button>
          </div>
        )}
        {preview && <MotionOff preview />}
        <main style={{ flex: 1, display: "flex", minHeight: 0, position: "relative" }}>
          {!preview && <Rail panels={panels} panel={panel} full={fullView} editable={editable} />}
          {!preview && !fullView && !drawerClosed && (
            <aside className="sb-side sb-side--left" aria-label="Left panel">
              <div className="sb-side-body">
              {panel === "add" && <Library />}
              {panel === "data" && <DataPanel />}
              {panel === "motion" && <MotionPanel />}
              {panel === "pages" && <PagesPanel />}
              {panel === "layers" && <Layers />}
              {panel === "assets" && <AssetsPanel />}
              {panel === "theme" && <ThemePanel />}
              {panel === "announcement" && <AnnouncementPanel />}
              {panel === "chat" && <ChatPanel />}
              {panel === "history" && <HistoryPanel />}
              {panel === "check" && <SiteCheckPanel />}
              {panel === "comments" && <CommentsPanel />}
              </div>
            </aside>
          )}
          {!preview && panel === "cms" && <CmsView />}
          {!preview && panel === "settings" && <SettingsView />}
          {(preview || !fullView) && (
            <>
              <section className="sb-canvas-wrap" aria-label="Canvas">
                <div className="sb-canvas-area">
                  <CanvasBoundary pageId={pageId}>
                    <Canvas onZoom={setZoom} />
                  </CanvasBoundary>
                  <CanvasBar zoom={zoom} />
                  {editable && !preview && <QuickBar off={!!drag} settingsOpen={!inspectorHidden} onSettings={toggleInspector} />}
                  <CropBar />
                </div>
                {!preview && mode === "motion" && (
                  <div className="sb-tl-dock" data-hidden={timelineHidden || undefined}>
                    <Timeline hidden={timelineHidden} />
                    <button
                      className="sb-icon-btn sb-panel-toggle sb-tl-toggle"
                      data-floating={timelineHidden || undefined}
                      aria-label="Keyframe editor"
                      aria-expanded={!timelineHidden}
                      aria-controls="sb-timeline"
                      title={timelineHidden ? "Show the keyframe editor" : "Hide the keyframe editor"}
                      onClick={toggleTimeline}
                    >
                      <Icon name="panelBottom" size={17} />
                    </button>
                  </div>
                )}
              </section>
              {!preview && (
                <>
                  {/* Hidden rather than removed, so it comes back on the tab it was on. */}
                  <aside id="sb-inspector" className="sb-side sb-side--right" hidden={inspectorHidden}>
                    <fieldset disabled={!editable} className="sb-fieldset">
                      <Inspector />
                    </fieldset>
                  </aside>
                  <button
                    className="sb-icon-btn sb-panel-toggle sb-inspector-toggle"
                    data-floating={inspectorHidden || undefined}
                    aria-label="All settings"
                    aria-expanded={!inspectorHidden}
                    aria-controls="sb-inspector"
                    title={inspectorHidden ? "Show all settings" : "Close all settings"}
                    onClick={toggleInspector}
                  >
                    <Icon name="panelRight" size={17} />
                  </button>
                </>
              )}
            </>
          )}
        </main>
      </div>
      {target && !target.indicator.squares?.length && (
        <div
          aria-hidden="true"
          className={target.indicator.box ? "sb-drop-box" : "sb-drop-line"}
          data-refused={target.refused ? "" : undefined}
          style={{ left: target.indicator.x, top: target.indicator.y, width: target.indicator.w, height: target.indicator.h }}
        />
      )}
      {/* The squares the dragged block (or section) will take light up before it is dropped. */}
      {target?.indicator.squares && !target.indicator.box && (
        <div aria-hidden="true" className="sb-drop-line" style={{ left: target.indicator.x, top: target.indicator.y, width: target.indicator.w, height: target.indicator.h }} />
      )}
      {target?.indicator.squares?.map((q, i) => (
        <div key={i} aria-hidden="true" className="sb-drop-square" style={{ left: q.x, top: q.y, width: q.w, height: q.h, ["--drop-fill" as string]: pageFill() }}>
          {/* The element's name rides on its box, above it, so it never ends up hidden behind it. */}
          {i === 0 && drag && drag.kind !== "effect" && <span className="sb-drop-name">{drag.label}</span>}
        </div>
      ))}
      {/* Alignment guides: lines where the dragged (or resized) block's edges or centre meet another block's. */}
      <AlignGuides
        rect={target?.cell && target.indicator.squares?.length ? target.indicator.squares[0] : null}
        exclude={drag?.kind === "move" ? [drag.id, ...(info.current?.group?.members.map((m) => m.id) ?? [])] : []}
      />
      <CommandPalette panels={panels} editable={editable} />
      {editable && <SectionBrowser />}
      {/* The name rides on the drop box; the cursor carries it only where there is no box to show it on. */}
      <DragOverlay dropAnimation={null} zIndex={1100}>{drag && !(target?.indicator.squares?.length && drag.kind !== "effect") ? <DragChip drag={drag} target={target} /> : null}</DragOverlay>
    </DndContext>
    </CloudContext.Provider>
  );
}

/** What is being dragged. An effect also says what it will land on, or why it can't. */
function DragChip({ drag, target }: { drag: DragData; target: DropTarget | null }) {
  const root = useEditor((s) => s.page.root);
  const on = drag.kind === "effect" && target ? (target.refused ?? `${drag.label} on ${target.parentId === root.id ? "the whole page" : (labelsFor(root).get(target.parentId) ?? "this element")}`) : drag.label;
  return (
    <div className="sb-drag-chip" data-refused={target?.refused ? "" : undefined}>
      {on}
    </div>
  );
}

/** Whether a panel is hidden, remembered in this browser. */
function usePanelHidden(panel: "inspector" | "timeline") {
  const hidden = useUi((s) => s.hiddenPanels[panel]);
  const { hidePanel } = useUi.getState();
  // Before the first paint, so a hidden panel doesn't flash open.
  // All settings start closed, so the page gets the room; the keyframe editor starts open.
  useLayoutEffect(() => {
    const kept = localStorage.getItem(PANEL_KEYS[panel]);
    if (kept) hidePanel(panel, kept === "hidden");
  }, [hidePanel, panel]);
  return [hidden, () => hidePanel(panel, !hidden)] as const;
}

function useKeyboardShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !useEditor.getState().preview) {
        e.preventDefault();
        return useUi.getState().setPalette(true);
      }
      const t = e.target as HTMLElement | null;
      // A colour, a list or a checkbox has no undo of its own, and keeps the focus after a pick.
      const picker = t instanceof HTMLSelectElement || (t instanceof HTMLInputElement && ["color", "checkbox", "radio", "range"].includes(t.type));
      const undoing = (e.metaKey || e.ctrlKey) && ["z", "y"].includes(e.key.toLowerCase());
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) && !(picker && undoing)) return;
      const s = useEditor.getState();
      if (s.preview) {
        // In an open menu or popup of the site, Escape closes that first.
        if (e.key === "Escape" && !document.querySelector("dialog:modal")) s.setPreview(false);
        return;
      }
      // An open dialog has the keyboard: Escape closes it, and Delete must not reach the blocks behind it.
      if (document.querySelector(".sb-dialog:modal")) return;
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
      const run = (fn: () => void) => {
        e.preventDefault();
        fn();
      };
      if (mod && k === "z") return run(e.shiftKey ? s.redo : s.undo);
      if (mod && k === "y") return run(s.redo);
      if (mod && k === "d") return run(s.duplicateSelected);
      // Like Photoshop: Ctrl+] / Ctrl+[ move the selected block up or down a layer, with Shift to the top or bottom.
      if (mod && e.code === "BracketRight") return run(() => s.layerSelected(e.shiftKey ? "top" : "up"));
      if (mod && e.code === "BracketLeft") return run(() => s.layerSelected(e.shiftKey ? "bottom" : "down"));
      if (mod && k === "c") return s.selection.length ? run(s.copySelected) : undefined;
      if (mod && k === "v") return run(s.paste);
      if (mod && k === "a") return run(s.selectAll);
      if (e.key === "Delete" || e.key === "Backspace") return s.selection.length ? run(s.removeSelected) : undefined;
      if (e.key === "Escape") return run(() => s.select(null));
      // Enter edits the selected block's text in place, like a double-click.
      if (e.key === "Enter" && !mod && s.selection.length === 1 && ["heading", "text", "button", "dropdown"].includes(findBlock(s.page.root, s.selection[0])?.type ?? "")) {
        const el = document.querySelector(`.sb-canvas [data-block-id="${CSS.escape(s.selection[0])}"] [data-inline-edit]`);
        // After this key press finishes, so the Enter doesn't land in the text it opens.
        if (el) return run(() => requestAnimationFrame(() => el.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }))));
      }
      // On a picture, Enter starts moving it inside its block.
      if (e.key === "Enter" && !mod && s.selection.length === 1 && !t?.closest("button, a")) {
        const b = findBlock(s.page.root, s.selection[0]);
        if (b && canCrop(b)) return run(() => useCrop.getState().start(b.id));
      }
      if (e.altKey && e.key === "ArrowUp") return run(() => s.nudgeSelected(-1));
      if (e.altKey && e.key === "ArrowDown") return run(() => s.nudgeSelected(1));
      // Arrow keys move the selected blocks one square (three with Shift).
      const step = e.shiftKey ? 3 : 1;
      const arrows: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (arrows[e.key] && s.selection.length) return run(() => s.nudgeBy(...arrows[e.key]));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

type Box = { x: number; y: number; w: number; h: number };
type Guide = { v: boolean; at: number; from: number; to: number };

/** Lines where box `a` lines up with another block on squares: left, right or centre; top, bottom or middle. */
function guidesFor(a: Box, exclude: string[]): Guide[] {
  const out = new Map<string, Guide>();
  const skip = exclude.map((id) => document.querySelector(`.sb-canvas [data-block-id="${CSS.escape(id)}"]`)).filter(Boolean) as Element[];
  const near = (p: number, q: number) => Math.abs(p - q) < 2;
  const add = (v: boolean, at: number, from: number, to: number) => {
    const key = `${v ? "v" : "h"}${Math.round(at)}`;
    const g = out.get(key);
    out.set(key, g ? { ...g, from: Math.min(g.from, from), to: Math.max(g.to, to) } : { v, at, from, to });
  };
  for (const el of document.querySelectorAll(".sb-canvas [data-block-id][data-on-squares]")) {
    if (skip.some((x) => x === el || x.contains(el))) continue;
    const r = el.getBoundingClientRect();
    const xs: [number, number][] = [[a.x, r.left], [a.x + a.w, r.right], [a.x + a.w / 2, r.left + r.width / 2]];
    for (const [p, q] of xs) if (near(p, q)) add(true, p, Math.min(a.y, r.top), Math.max(a.y + a.h, r.bottom));
    const ys: [number, number][] = [[a.y, r.top], [a.y + a.h, r.bottom], [a.y + a.h / 2, r.top + r.height / 2]];
    for (const [p, q] of ys) if (near(p, q)) add(false, p, Math.min(a.x, r.left), Math.max(a.x + a.w, r.right));
  }
  return [...out.values()];
}

/**
 * Alignment guides while a block is dragged (`rect`: its drop box) or resized on squares (measured from
 * the block itself after each step). Purely visual: blocks already snap to whole squares.
 */
function AlignGuides({ rect, exclude }: { rect: Box | null; exclude: string[] }) {
  const resizing = useEditor((s) => (s.resizing?.cell ? s.resizing : null));
  const [lines, setLines] = useState<Guide[]>([]);
  const key = rect ? `${rect.x},${rect.y},${rect.w},${rect.h}` : "";
  const ex = exclude.join(",");
  useLayoutEffect(() => {
    if (rect) return setLines(guidesFor(rect, exclude));
    if (!resizing) return setLines([]);
    // Resizing: measure the block once the new size is on screen.
    const raf = requestAnimationFrame(() => {
      const el = document.querySelector(`.sb-canvas [data-block-id="${CSS.escape(resizing.id)}"]`);
      const r = el?.getBoundingClientRect();
      setLines(r ? guidesFor({ x: r.left, y: r.top, w: r.width, h: r.height }, [resizing.id]) : []);
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ex, resizing]);
  return (
    <>
      {lines.map((g, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="sb-guide"
          style={g.v ? { left: g.at - 0.5, top: g.from, width: 1, height: g.to - g.from } : { top: g.at - 0.5, left: g.from, height: 1, width: g.to - g.from }}
        />
      ))}
    </>
  );
}
