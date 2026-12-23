"use client";

import { useEffect, useRef, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import type { Block } from "@/lib/schema";
import { BLOCKS, labelsFor, makeBlock } from "@/lib/blocks";
import { playAnyway, EFFECTS_CSS } from "@/lib/effects/css";
import { MOVES_BG_PICTURE, blockedBy, effectsOf, type Effect, type When } from "@/lib/effects/model";
import { fill } from "@/lib/effects/runtime";
import { channels, type Motion } from "@/lib/motion/model";
import { FORCED_CSS, followsScroll, byWord, keepsMoving, pageTransitionOf, restingLook, textFxOf, type TextFxKind } from "@/lib/motion/textfx";
import { findBlock, findParent, flatten } from "@/lib/tree";
import { useEditor } from "@/store/editor";
import { TURN_ON, useFx, useReducedMotion } from "@/store/fx";
import { useUi } from "@/store/ui";
import { SCENES } from "./effect-scenes";
import { ITEMS, TARGETS, dropItem, itemsFor, landing, setEffect, targetOf, type Item, type Target } from "./effect-items";
import { Icon } from "./icons";
import { addBelowSelection } from "./Library";
import { RichText } from "./RichText";
import { useSiteMotionCss } from "./SiteRuntime";

/**
 * Ready-made effects, by what they work on: pick Text and every effect for text is there. Click one to use it on
 * the selection, or drag it onto an element. Settings are in the inspector's Motion tab.
 */

type Chip = Target | "blocks";
const CHIPS: { id: Chip; label: string }[] = [...TARGETS, { id: "blocks", label: "Moving blocks" }];
const WHEN: { id: When; title: string }[] = [
  { id: "background", title: "Behind the content" },
  { id: "appear", title: "Coming in" },
  { id: "scroll", title: "While scrolling" },
  { id: "mouse", title: "Mouse and clicks" },
  { id: "always", title: "Always moving" },
  { id: "page", title: "Whole page (off unless you turn it on)" },
];
const MOVING_BLOCKS = [
  { type: "marquee", rows: 1, w: 18 },
  { type: "story", rows: 7, w: 18 },
  { type: "compare", rows: 7, w: 12 },
];

/** The nearest block, from this one outwards, of the kind the panel is showing. */
function nearest(b: Block, t: Target | null): Block | undefined {
  const { root } = useEditor.getState().page;
  let at: Block | undefined = b;
  while (t && at && at.id !== root.id && targetOf(at) !== t) at = findParent(root, at.id)?.parent;
  return at && at.id !== root.id ? at : undefined;
}

/** Clicking an effect: puts it on the selected blocks of the kind shown (`target`, or any with null), or takes it off again. */
export function useItemUse(target: Target | null) {
  const root = useEditor((s) => s.page.root);
  const selection = useEditor((s) => s.selection);
  const said = useFx((s) => s.note);
  const { say } = useFx.getState();
  const from = selection.flatMap((id) => {
    const b = findBlock(root, id);
    const at = b && b.id !== root.id ? nearest(b, target) : undefined;
    return at ? [at] : [];
  });
  /** The blocks it goes on, each once, and why the others can't have it. */
  const goesOn = (item: Item) => {
    if (item.fits(root)) return { blocks: [root], why: "" };
    const out = new Map<string, Block>();
    let why = "";
    for (const b of from) {
      const to = landing(item, root, b.id);
      if ("block" in to) out.set(to.block.id, to.block);
      else why = to.why;
    }
    return { blocks: [...out.values()], why };
  };
  const isOn = (item: Item) => {
    const { blocks } = goesOn(item);
    return blocks.length > 0 && blocks.every(item.isOn);
  };
  const use = (item: Item) => {
    const { blocks, why } = goesOn(item);
    if (!blocks.length) {
      const one = TARGETS.find((t) => t.id === target)?.one ?? item.on;
      return say(why ? `${why}.` : `Select ${one} on the canvas first, or drag ${item.name} onto one.`);
    }
    if (blocks.every(item.isOn)) {
      item.remove(blocks);
      return say(`${item.name} is off.`);
    }
    if (blocks.length === 1 && blocks[0].id !== root.id) return dropItem(item, blocks[0]);
    item.put(blocks);
    say(blocks[0].id === root.id ? `${item.name} is on for this page. Open Preview to see it.` : (blocks.map(item.needs).find(Boolean) ?? ""));
  };
  const note = said && said.about === selection.join() && (
    <p className="sb-fx-note" role="status">
      {said.text}
    </p>
  );
  return { use, isOn, note, from };
}

export function EffectsPanel({ query }: { query: string }) {
  const root = useEditor((s) => s.page.root);
  const selected = useEditor((s) => (s.selection.length ? findBlock(s.page.root, s.selection[s.selection.length - 1]) : null));
  const kind = selected && selected.id !== root.id ? targetOf(selected) : null;
  const [chip, setChip] = useState<Chip>(kind ?? "text");
  // Selecting something on the canvas shows what works on it.
  const id = selected?.id;
  useEffect(() => {
    if (kind) setChip(kind);
  }, [id, kind]);
  const q = query.trim().toLowerCase();
  const target = q || chip === "blocks" ? null : chip;
  const { use, isOn, note, from } = useItemUse(target);
  useSiteMotionCss();

  const hit = (...words: string[]) => words.some((w) => w.toLowerCase().includes(q));
  const list = q ? ITEMS.filter((i) => hit(i.name, i.hint)) : chip === "blocks" ? [] : itemsFor(chip);
  const groups = WHEN.map((w) => ({ ...w, items: list.filter((i) => i.when === w.id) })).filter((w) => w.items.length);
  const moving = q ? MOVING_BLOCKS.filter((m) => hit(BLOCKS[m.type].label, BLOCKS[m.type].hint)) : chip === "blocks" ? MOVING_BLOCKS : [];
  const name = target && from.length === 1 ? labelsFor(root).get(from[0].id) : undefined;

  return (
    <>
      <EffectsCss />
      <div className="sb-panel-head" style={{ paddingTop: 0 }}>
        {!q && (
          <div className="sb-chips" role="group" aria-label="Effects for">
            {CHIPS.map((c) => (
              <button key={c.id} aria-pressed={chip === c.id} onClick={() => setChip(c.id)}>
                {c.label}
              </button>
            ))}
          </div>
        )}
        <MotionOff />
        {note}
      </div>
      {/* A new list starts at its top. */}
      <div className="sb-panel-body" key={q ? "search" : chip}>
        {groups.map((g) => (
          <section key={g.id} className="sb-lib-group">
            <h3 className="sb-lib-group-head">{g.title}</h3>
            <div className="sb-motion-cards">
              {g.items.map((i) => (
                <ItemCard key={i.key} item={i} active={isOn(i)} asText={chip === "text" && !q} onUse={() => use(i)} />
              ))}
            </div>
          </section>
        ))}
        {moving.length > 0 && (
          <section className="sb-lib-group">
            <h3 className="sb-lib-group-head">Blocks that move by themselves</h3>
            <div className="sb-motion-cards">
              {moving.map((m) => (
                <Card
                  key={m.type}
                  id={`moving:${m.type}`}
                  drag={{ kind: "new", build: () => makeBlock(m.type), label: BLOCKS[m.type].label }}
                  name={BLOCKS[m.type].label}
                  hint={BLOCKS[m.type].hint}
                  active={false}
                  scene={() => <Scene id={m.type} />}
                  onUse={() =>
                    addBelowSelection(makeBlock("section", { props: { ...structuredClone(BLOCKS.section.defaultProps), rows: m.rows }, children: [makeBlock(m.type, { place: { desktop: { col: 1 + (18 - m.w) / 2, row: 1, w: m.w, h: m.rows } } })] }))
                  }
                />
              ))}
            </div>
          </section>
        )}
        {!groups.length && !moving.length && <p className="sb-hint">No effects match “{query}”.</p>}
      </div>
      <p className="sb-panel-foot">
        {chip === "blocks" && !q ? "Click a block to add it below the selection, or drag it onto the page." : chip === "page" && !q ? "Click an effect to turn it on for this page." : name ? `Click an effect to use it on ${name}, or drag it onto any element.` : "Drag an effect onto an element, or select one and click."}
      </p>
    </>
  );
}

/** One effect or animation: click to use it, or drag it onto an element. */
export function ItemCard({ item, active, asText, onUse, children }: { item: Item; active: boolean; asText?: boolean; onUse: () => void; children?: React.ReactNode }) {
  const { look } = item;
  return (
    <Card
      id={item.key}
      drag={{ kind: "effect", item, label: item.name }}
      name={item.name}
      hint={item.hint}
      active={active}
      plain={"motion" in look}
      scene={(play) => ("text" in look ? <TextScene kind={look.text} play={play} /> : "effect" in look ? <Scene id={look.effect.id} slot={look.effect.slot} play={play} /> : <MotionScene motion={look.motion} play={play} asText={asText} />)}
      onUse={onUse}
    >
      {children}
    </Card>
  );
}

type CardProps = { id: string; drag: Record<string, unknown>; name: string; hint: string; active: boolean; plain?: boolean; scene: (play: boolean) => React.ReactNode; onUse: () => void; children?: React.ReactNode };

function Card({ id, drag: data, name, hint, active, plain, scene, onUse, children }: CardProps) {
  const [play, setPlay] = useState(false);
  const still = useReducedMotion();
  const anyway = useFx((s) => s.anyway);
  const disabled = useEditor((s) => s.readOnly);
  const drag = useDraggable({ id: `fx:${id}`, data, disabled });
  const go = () => setPlay(!still || anyway);
  return (
    <div className="sb-motion-card" data-active={active || undefined} data-dragging={drag.isDragging || undefined}>
      <button
        ref={drag.setNodeRef}
        {...drag.listeners}
        {...drag.attributes}
        aria-pressed={active}
        aria-label={name}
        aria-description={hint}
        disabled={disabled}
        title={hint}
        onPointerEnter={go}
        onPointerLeave={() => setPlay(false)}
        onFocus={go}
        onBlur={() => setPlay(false)}
        onClick={onUse}
        onKeyDown={(e) => {
          // With the keyboard an effect is used on the selection, not dragged.
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          e.stopPropagation();
          onUse();
        }}
      >
        <span className={`sb-motion-stage${plain ? "" : " sb-fx-stage"}`} data-play={play || undefined} aria-hidden="true">
          {scene(play)}
        </span>
        <strong>{name}</strong>
        <small className="sb-fx-hint">{hint}</small>
      </button>
      {children}
    </div>
  );
}

/** A small stand-in for a page. Its parts are moved per effect: by CSS (editor.css) or by the moves in effect-scenes.ts. */
function Scene({ id, slot, play = false }: { id: string; slot?: Effect["slot"]; play?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const own = slot === "bg" && !MOVES_BG_PICTURE.has(id);
  const scene = SCENES[id];
  useEffect(() => {
    if (!play || !scene?.moves) return;
    const running = scene.moves.flatMap(({ part, frames, ms = 1600, back }) => {
      const el = ref.current?.querySelector(`:scope > ${part}`);
      return el ? [el.animate(frames, { duration: ms, iterations: Infinity, direction: back === false ? "normal" : "alternate", easing: "ease-in-out" })] : [];
    });
    return () => running.forEach((a) => a.cancel());
  }, [play, scene]);
  return (
    <span ref={ref} className="sb-fx-scene" data-scene={scene?.like ?? id} data-id={id} data-shape={scene?.shape} data-photo={slot === "picture" || MOVES_BG_PICTURE.has(id) || undefined}>
      {own ? (
        <span className="fx-bg">
          <span className={`fx-deco fx-${id}`} style={{ "--fx-a": 0.8, "--fx-s": 0.4 } as React.CSSProperties} />
        </span>
      ) : (
        <>
          <b />
          <i />
          <u />
        </>
      )}
    </span>
  );
}

function TextScene({ kind, play }: { kind: TextFxKind; play: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const words = byWord(kind);
  // Without scrolling, one that follows the scrollbar runs by itself.
  useEffect(() => {
    if (!play || !followsScroll(kind) || !ref.current) return;
    const s = fill(ref.current);
    let p = 0;
    const t = setInterval(() => s.set((p = p >= 1.4 ? 0 : p + 0.1) && Math.min(1, p)), 110);
    return () => clearInterval(t);
  }, [play, kind]);
  const look = play || restingLook(kind);
  return (
    <span ref={ref} className="sb-fx-word" data-textfx={look ? kind : undefined} data-in={play || undefined} data-force={play || undefined} data-fx-off={play ? undefined : ""} key={String(play)}>
      <RichText text={words ? "Big new headline" : "Headline"} fx={play ? { kind, trigger: "load", step: keepsMoving(kind) ? 90 : words ? 160 : 60 } : null} />
    </span>
  );
}

/** A square (or letters) doing the animation once. The dashed outline is where it starts, or goes, for the mouse. */
function MotionScene({ motion, play, asText }: { motion: Motion; play: boolean; asText?: boolean }) {
  const dot = useRef<HTMLSpanElement>(null);
  const ghost: React.CSSProperties = {};
  for (const c of channels(motion)) if (c.property !== "opacity" && c.property !== "filter" && c.property !== "clipPath") ghost[c.property] = c.frames[motion.trigger === "hover" ? c.frames.length - 1 : 0].value;
  useEffect(() => {
    const el = dot.current;
    if (!play || !el) return;
    const running = channels(motion).map((c) => el.animate(c.frames.map((f) => ({ offset: f.offset, easing: f.easing, [c.property]: f.value })), { duration: Math.max(500, motion.trigger === "scroll" ? 1600 : motion.durationMs) }));
    return () => running.forEach((a) => a.cancel());
  }, [play, motion]);
  return (
    <>
      <i aria-hidden="true" style={ghost} />
      <span ref={dot} data-text={asText || undefined}>
        {asText ? "Aa" : null}
      </span>
    </>
  );
}

/** The effects' CSS for the panel and the canvas. In Preview it obeys this computer's setting, unless asked not to. */
export function EffectsCss({ obey = false }: { obey?: boolean }) {
  return (
    <style href={obey ? "sb-effects-obey" : "sb-effects"} data-effects="">
      {obey ? EFFECTS_CSS : `${playAnyway(EFFECTS_CSS)}\n${FORCED_CSS}`}
    </style>
  );
}

/** Whether anything on this page moves for visitors. */
const moves = (root: Block) => !!pageTransitionOf(root) || flatten(root).some((b) => !!b.motion || effectsOf(b).length > 0 || !!textFxOf(b) || ["marquee", "story"].includes(b.type)) || effectsOf(root).length > 0;

/** On a computer with animations turned off: says so, and offers to play them anyway. */
export function MotionOff({ preview = false }: { preview?: boolean }) {
  const still = useReducedMotion();
  const anyway = useFx((s) => s.anyway);
  const setAnyway = useFx((s) => s.setAnyway);
  const any = useEditor((s) => moves(s.page.root));
  if (!still || (preview && !any)) return null;
  return (
    <div className={preview ? "sb-banner" : "sb-fx-off"} role="status">
      <span title={TURN_ON}>
        {anyway
          ? "Animations are turned off on this computer. The builder plays them anyway."
          : preview
            ? "Animations are turned off on this computer, so this preview stands still. Visitors with animations on see them move."
            : "Animations are turned off on this computer. An effect still plays once when you pick it, but Preview stands still."}
      </span>
      <button className="sb-link" onClick={() => setAnyway(!anyway)}>
        {anyway ? "Stop that" : preview ? "Play them anyway" : "Play them in Preview too"}
      </button>
    </div>
  );
}

/** Inspector, Motion tab: the effects on this block, each with its slider. With no `b`, the page's own. */
export function EffectSettings({ b }: { b: Block }) {
  const root = useEditor((s) => s.page.root);
  const page = b.type === "page";
  const list = effectsOf(b);
  const off = !!b.locked;
  const story = b.type === "section" && b.children.some((c) => c.type === "story" && !c.hidden);
  const play = useFx((s) => s.play);
  return (
    <section className="sb-section" style={page ? { marginTop: 20 } : undefined}>
      <h3 className="sb-section-title">{page ? "Page effects" : "Effects"}</h3>
      {list.map(({ effect: e, amount }) => {
        const needs = blockedBy(e, b, root) ?? (e.slot === "scroll" && story ? "The scroll story in this section already keeps it in place, so this effect rests." : e.needs?.(b));
        return (
          <div key={e.slot} className="sb-fx-row">
            <div className="sb-fx-row-top">
              <strong>{e.name}</strong>
              {!page && (
                <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Play ${e.name} on the canvas`} title="Play on the canvas" onClick={() => play([b.id], e.slot)}>
                  <Icon name="play" size={12} />
                </button>
              )}
              <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Remove ${e.name}`} title="Remove" disabled={off} onClick={() => setEffect([b], e.slot, null)}>
                <Icon name="x" size={12} />
              </button>
            </div>
            <p className="sb-hint">{e.hint}.</p>
            {e.knob && (
              <Slider
                label={e.knob}
                value={amount}
                disabled={off}
                onChange={(v) => setEffect([b], e.slot, { id: e.id, amount: v })}
              />
            )}
            {needs && (
              <p className="sb-hint" style={{ color: "var(--warn)" }}>
                {needs}
              </p>
            )}
          </div>
        );
      })}
      {(b.type === "marquee" || b.type === "story") && (
        <button className="sb-btn" style={{ alignSelf: "flex-start" }} onClick={() => play([b.id], "loop")}>
          <Icon name="play" size={12} /> Play on the canvas
        </button>
      )}
      {!list.length && <p className="sb-hint">{page ? "A reading bar, a custom cursor or a logo intro. All off unless you turn them on." : "Parallax, moving backgrounds, 3D tilt and more. Pick one and it plays."}</p>}
      <button className="sb-btn" style={{ alignSelf: "flex-start" }} disabled={off} onClick={() => useUi.getState().setMode("motion")}>
        {list.length ? "Change or add effects" : "Choose an effect"}
      </button>
      {!page && <MotionOff />}
    </section>
  );
}

/** Slider that saves once, when it is let go. */
function Slider({ label, value, disabled, onChange }: { label: string; value: number; disabled: boolean; onChange: (v: number) => void }) {
  const [draft, setDraft] = useState<number | null>(null);
  const latest = useRef(value);
  const save = () => {
    if (draft === null) return;
    setDraft(null);
    if (latest.current !== value) onChange(latest.current);
  };
  return (
    <label className="sb-fx-slider">
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={draft ?? value}
        disabled={disabled}
        onChange={(e) => {
          latest.current = Number(e.target.value);
          setDraft(latest.current);
        }}
        onPointerUp={save}
        onKeyUp={save}
        onBlur={save}
      />
      <output>{draft ?? value}</output>
    </label>
  );
}
