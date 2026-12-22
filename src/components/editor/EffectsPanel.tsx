"use client";

import { useEffect, useRef, useState } from "react";
import type { Block } from "@/lib/schema";
import { BLOCKS, makeBlock } from "@/lib/blocks";
import { playAnyway, EFFECTS_CSS } from "@/lib/effects/css";
import { EFFECTS, effectIn, effectsOf, withEffect, type Effect, type EffectGroup } from "@/lib/effects/model";
import { TEXT_FX, pageTransitionOf, textFxOf, type TextFxKind } from "@/lib/motion/textfx";
import { findBlock, findParent, flatten } from "@/lib/tree";
import { useEditor } from "@/store/editor";
import { TURN_ON, useFx, useReducedMotion } from "@/store/fx";
import { useUi } from "@/store/ui";
import { Icon } from "./icons";
import { addBelowSelection } from "./Library";
import { RichText } from "./RichText";
import { FORCED_CSS, useFxReplay } from "./TextFx";
import { selectedBlocks } from "./Timeline";

/** Ready-made effects: click one to use it on the selection and see it play. Settings are in the inspector's Motion tab. */

type Group = EffectGroup | "Headlines" | "Blocks";
const GROUPS: Group[] = ["Scrolling", "Backgrounds", "Headlines", "Pictures", "Mouse", "Always moving", "Blocks", "Whole page"];
const MOVING_BLOCKS = [
  { type: "marquee", rows: 1, w: 18 },
  { type: "story", rows: 7, w: 18 },
  { type: "compare", rows: 7, w: 12 },
];

/** The blocks an effect goes on: the selected ones it fits, or the section around them. */
function targetsOf(e: Effect, blocks: Block[]): Block[] {
  const { root } = useEditor.getState().page;
  if (root && e.fits(root)) return [root];
  const out = new Map<string, Block>();
  for (const b of blocks) {
    let at: Block | undefined = b;
    while (at && !e.fits(at)) at = findParent(root, at.id)?.parent;
    if (at && at.id !== root.id && !at.locked) out.set(at.id, at);
  }
  return [...out.values()];
}

/** Puts an effect on blocks (or takes it off, with null) and shows it once. */
export function setEffect(blocks: Block[], slot: Effect["slot"], value: { id: string; amount?: number } | null, show = true) {
  const { updateProps } = useEditor.getState();
  useFx.getState().stop();
  for (const b of blocks) updateProps(b.id, { fx: withEffect(b, slot, value) });
  if (value && show) useFx.getState().play(blocks.map((b) => b.id), slot);
}

export function EffectsPanel({ query }: { query: string }) {
  const [chip, setChip] = useState<Group | "All">("All");
  const [note, setNote] = useState("");
  const root = useEditor((s) => s.page.root);
  const selection = useEditor((s) => s.selection);
  const readOnly = useEditor((s) => s.readOnly);
  // A note is about what was selected then.
  useEffect(() => setNote(""), [selection]);
  const blocks = selection.map((id) => findBlock(root, id)).filter((b): b is Block => !!b);
  const q = query.trim().toLowerCase();
  const hit = (...words: string[]) => words.some((w) => w.toLowerCase().includes(q));

  const use = (e: Effect) => {
    const to = targetsOf(e, selectedBlocks());
    if (!to.length) return setNote(`${e.name} goes on ${e.on}. Select one on the canvas first.`);
    if (to.every((b) => effectIn(b, e.slot)?.effect.id === e.id)) {
      setEffect(to, e.slot, null);
      return setNote(`${e.name} is off.`);
    }
    if (e.id === "reveal" && root.children.filter((c) => !c.hidden).at(-1)?.id !== to[0].id) return setNote("Reveal from under works on the page's last section.");
    if ((e.id === "stack" || e.id === "recede") && root.children.filter((c) => !c.hidden).at(-1)?.id === to[0].id) return setNote("This needs a section after it, to slide over.");
    if (to[0].id !== root.id && !selection.includes(to[0].id)) useEditor.getState().select(to[0].id);
    setEffect(to, e.slot, { id: e.id });
    // After the selection change has cleared the old note.
    setTimeout(() => setNote(to[0].id === root.id ? `${e.name} is on for this page. Open Preview to see it.` : (e.needs?.(to[0]) ?? "")), 0);
  };
  const useText = (kind: TextFxKind) => {
    const to = blocks.filter((b) => (b.type === "heading" || b.type === "text") && !b.locked);
    if (!to.length) return setNote("Headline effects go on a heading or text. Select one on the canvas first.");
    const off = to.every((b) => textFxOf(b)?.kind === kind);
    for (const b of to) useEditor.getState().updateProps(b.id, { textFx: off ? undefined : kind, textFxStep: undefined });
    setNote(off ? "The headline effect is off." : "");
    if (!off) useFxReplay.getState().play(to[0].id);
  };
  const addBlock = (m: (typeof MOVING_BLOCKS)[number]) =>
    addBelowSelection(makeBlock("section", { props: { ...structuredClone(BLOCKS.section.defaultProps), rows: m.rows }, children: [makeBlock(m.type, { place: { desktop: { col: 1 + (18 - m.w) / 2, row: 1, w: m.w, h: m.rows } } })] }));

  const on = (e: Effect) => {
    const to = targetsOf(e, blocks);
    return to.length > 0 && to.every((b) => effectIn(b, e.slot)?.effect.id === e.id);
  };
  const groups = GROUPS.filter((g) => q || chip === "All" || chip === g)
    .map((g) => ({
      g,
      cards:
        g === "Headlines"
          ? TEXT_FX.filter((x) => hit(x.name, x.hint, g)).map((x) => <Card key={x.id} name={x.name} hint={x.hint} disabled={readOnly} active={blocks.some((b) => textFxOf(b)?.kind === x.id)} scene={(play) => <TextScene kind={x.id} play={play} />} onUse={() => useText(x.id)} />)
          : g === "Blocks"
            ? MOVING_BLOCKS.filter((m) => hit(BLOCKS[m.type].label, BLOCKS[m.type].hint)).map((m) => <Card key={m.type} name={BLOCKS[m.type].label} hint={`${BLOCKS[m.type].hint}. Click to add it below the selection`} disabled={readOnly} active={false} scene={() => <Scene id={m.type} />} onUse={() => addBlock(m)} />)
            : EFFECTS.filter((e) => e.group === g && hit(e.name, e.hint, g)).map((e) => <Card key={e.id} name={e.name} hint={e.hint} disabled={readOnly} active={on(e)} scene={() => <Scene id={e.id} deco={e.slot === "bg"} />} onUse={() => use(e)} />),
    }))
    .filter((x) => x.cards.length);

  return (
    <>
      <EffectsCss />
      <div className="sb-panel-head" style={{ paddingTop: 0 }}>
        {!q && (
          <div className="sb-chips" role="group" aria-label="Show">
            {(["All", ...GROUPS] as const).map((c) => (
              <button key={c} aria-pressed={chip === c} onClick={() => setChip(c)}>
                {c}
              </button>
            ))}
          </div>
        )}
        <MotionOff />
        {note && (
          <p className="sb-fx-note" role="status">
            {note}
          </p>
        )}
      </div>
      <div className="sb-panel-body">
        {groups.map(({ g, cards }) => (
          <section key={g} className="sb-lib-group">
            <h3 className="sb-lib-group-head">{g === "Whole page" ? "Whole page (off unless you turn it on)" : g === "Blocks" ? "Blocks that move" : g}</h3>
            <div className="sb-motion-cards">{cards}</div>
          </section>
        ))}
        {!groups.length && <p className="sb-hint">No effects match “{query}”.</p>}
      </div>
      <p className="sb-panel-foot">{blocks.length ? "Click an effect to use it and see it play. Click it again to take it off." : "Select a section, picture or text, then click an effect."}</p>
    </>
  );
}

function Card({ name, hint, active, disabled, scene, onUse }: { name: string; hint: string; active: boolean; disabled: boolean; scene: (play: boolean) => React.ReactNode; onUse: () => void }) {
  const [play, setPlay] = useState(false);
  const still = useReducedMotion();
  const anyway = useFx((s) => s.anyway);
  const go = () => setPlay(!still || anyway);
  return (
    <div className="sb-motion-card" data-active={active || undefined}>
      <button aria-pressed={active} disabled={disabled} title={hint} style={{ touchAction: "auto" }} onPointerEnter={go} onPointerLeave={() => setPlay(false)} onFocus={go} onBlur={() => setPlay(false)} onClick={onUse}>
        <span className="sb-motion-stage sb-fx-stage" data-play={play || undefined} aria-hidden="true">
          {scene(play)}
        </span>
        <strong>{name}</strong>
        <small className="sb-fx-hint">{hint}</small>
      </button>
    </div>
  );
}

/** A small stand-in for a page: its parts are moved by CSS (editor.css) per effect. */
function Scene({ id, deco }: { id: string; deco?: boolean }) {
  const own = deco && !["parallax", "bgzoom", "bgdrift"].includes(id);
  return (
    <span className="sb-fx-scene" data-scene={id}>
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
  const fx = { kind, trigger: "load" as const, step: kind === "words" ? 160 : 60 };
  return (
    <span className="sb-fx-word" data-textfx={kind} data-in={play || undefined} data-force={play || undefined} data-fx-off={play ? undefined : ""} key={String(play)}>
      <RichText text={kind === "words" || kind === "fill" ? "Big new headline" : "Headline"} fx={fx} />
    </span>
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
  const last = root.children.filter((c) => !c.hidden).at(-1)?.id === b.id;
  const play = useFx((s) => s.play);
  return (
    <section className="sb-section" style={page ? { marginTop: 20 } : undefined}>
      <h3 className="sb-section-title">{page ? "Page effects" : "Effects"}</h3>
      {list.map(({ effect: e, amount }) => {
        const needs =
          e.id === "reveal" && !last
            ? "Only works on the page's last section."
            : (e.id === "stack" || e.id === "recede") && last
              ? "Needs a section after it, to slide over."
              : e.slot === "scroll" && story
                ? "The scroll story in this section already keeps it in place, so this effect rests."
                : e.needs?.(b);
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
