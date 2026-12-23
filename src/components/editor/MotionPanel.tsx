"use client";

import { useRef, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { MOTION_PRESETS, canStagger, channels, triggerLabel, type Motion } from "@/lib/motion/model";
import { useEditor } from "@/store/editor";
import { useMotion } from "@/store/motion";
import { useProject } from "@/store/project";
import { useFx } from "@/store/fx";
import { build } from "@/lib/motion/player";
import { clipOf } from "@/lib/motion/model";
import { findBlock } from "@/lib/tree";
import { EffectsPanel } from "./EffectsPanel";
import { Icon } from "./icons";
import { selectedBlocks } from "./Timeline";

const CHIPS = ["All", "Appear", "Scroll", "Hover"] as const;
type Card = { id: string; name: string; motion: Motion; mine?: boolean };

/** Give blocks this animation and, for one that plays by time, show it once. */
export function applyMotion(ids: string[], motion: Motion) {
  if (!ids.length) return;
  useEditor.getState().setMotion(ids, structuredClone(motion));
  // The person picked it to see it, so it plays even when this computer has animations turned off.
  useMotion.getState().set({ key: null, time: 0, playing: motion.trigger !== "scroll" });
  if (motion.trigger === "scroll") requestAnimationFrame(() => ids.forEach(sweep));
}

/** Runs a scroll animation from start to end once, as if the page scrolled past. */
function sweep(id: string) {
  const b = findBlock(useEditor.getState().page.root, id);
  const clip = b && clipOf(b);
  const el = document.querySelector(`.sb-canvas [data-block-id="${CSS.escape(id)}"]`);
  if (!clip || !el) return;
  for (const { a } of build({ ...clip, delay: 0, stagger: 0 }, [el], 2200)) {
    a.onfinish = () => a.cancel();
    a.play();
  }
}

/** Presets: click to apply to the selection, or drag onto a block. */
export function MotionPanel() {
  const [tab, setTab] = useState<"effects" | "presets" | "mine">("effects");
  const [chip, setChip] = useState<(typeof CHIPS)[number]>("All");
  const [q, setQ] = useState("");
  const [note, setNote] = useState("");
  const mine = useProject((s) => s.project.motions);
  const current = useEditor((s) => s.selection.length);
  const used = useEditor(() => selectedBlocks()[0]?.motion?.preset);
  const list: Card[] = (tab === "mine" ? mine.map((m) => ({ ...m, mine: true })) : MOTION_PRESETS.filter((p) => chip === "All" || p.group === chip)).filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <div className="sb-segment" role="group" aria-label="Presets">
          {(["effects", "presets", "mine"] as const).map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t === "effects" ? "Effects" : t === "presets" ? "Animations" : "Mine"}
            </button>
          ))}
        </div>
        <label className="sb-search">
          <Icon name="search" size={14} />
          <span className="sb-visually-hidden">Search</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === "effects" ? "Search effects" : "Search animations"} />
        </label>
        {tab === "presets" && (
          <div className="sb-chips" role="group" aria-label="Show">
            {CHIPS.map((c) => (
              <button key={c} aria-pressed={chip === c} onClick={() => setChip(c)}>
                {c}
              </button>
            ))}
          </div>
        )}
        {note && tab !== "effects" && (
          <p className="sb-hint" role="status">
            {note}
          </p>
        )}
      </div>
      {tab === "effects" ? (
        <EffectsPanel query={q} />
      ) : (
      <>
      <div className="sb-panel-body">
        <div className="sb-motion-cards">
          {list.map((p) => (
            <PresetCard
              key={p.id}
              card={p}
              active={used === p.id}
              onUse={() => {
                const blocks = selectedBlocks();
                if (!blocks.length) return setNote("Select a block on the canvas first, or drag the preset onto one.");
                setNote(p.motion.staggerMs && !blocks.some(canStagger) ? "This one staggers what's inside a section, stack or list. On a single block it plays as one." : "");
                applyMotion(blocks.map((b) => b.id), p.motion);
              }}
            />
          ))}
        </div>
        {!list.length && <p className="sb-hint">{tab === "mine" && !mine.length ? "Animations you save from a block's settings show up here, for every page in this project." : `No presets match “${q}”.`}</p>}
      </div>
      <p className="sb-panel-foot">{current ? "Click a preset to use it on the selection." : "Drag a preset onto any block."} It stays editable in All settings.</p>
      </>
      )}
    </div>
  );
}

function PresetCard({ card: p, active, onUse }: { card: Card; active: boolean; onUse: () => void }) {
  const drag = useDraggable({ id: `motion:${p.id}`, data: { kind: "motion", motion: p.motion, label: p.name } });
  const dot = useRef<HTMLSpanElement>(null);
  // The dashed square sits where the animation starts (or goes, for hover).
  const ghost: React.CSSProperties = {};
  for (const c of channels(p.motion)) if (c.property !== "opacity" && c.property !== "filter") ghost[c.property] = c.frames[p.motion.trigger === "hover" ? c.frames.length - 1 : 0].value;
  const show = () => {
    const el = dot.current;
    if (!el || (matchMedia("(prefers-reduced-motion: reduce)").matches && !useFx.getState().anyway)) return;
    el.getAnimations().forEach((a) => a.cancel());
    for (const c of channels(p.motion)) el.animate(c.frames.map((f) => ({ offset: f.offset, easing: f.easing, [c.property]: f.value })), { duration: Math.max(500, p.motion.durationMs) });
  };
  return (
    <div className="sb-motion-card" data-active={active || undefined}>
      <button
        ref={drag.setNodeRef}
        {...drag.listeners}
        {...drag.attributes}
        aria-pressed={active}
        aria-label={`${p.name}, ${triggerLabel(p.motion.trigger)}`}
        onPointerEnter={show}
        onFocus={show}
        onClick={onUse}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          e.stopPropagation();
          onUse();
        }}
      >
        <span className="sb-motion-stage">
          <i aria-hidden="true" style={ghost} />
          <span ref={dot} aria-hidden="true" />
        </span>
        <strong>{p.name}</strong>
        <small>
          {triggerLabel(p.motion.trigger)}
          {p.motion.trigger === "scroll" ? "" : ` · ${p.motion.staggerMs || p.motion.durationMs} ms`}
        </small>
      </button>
      {p.mine && (
        <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Delete the ${p.name} preset`} title="Delete preset (blocks keep their animation)" onClick={() => useProject.getState().removeMotion(p.id)}>
          <Icon name="x" size={12} />
        </button>
      )}
    </div>
  );
}
