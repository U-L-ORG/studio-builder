"use client";

import { useRef, useState, type CSSProperties } from "react";
import type { Block } from "@/lib/schema";
import { compareOf, storyOf, strip } from "@/lib/effects/blocks";
import { useMediaSrc } from "@/lib/assets";
import { RichText } from "./RichText";

/**
 * Moving strip, Scroll story and Before/after on the canvas and in Preview. Same markup and classes as the
 * export (compile.ts); the look is lib/effects/css.ts. On the canvas they rest, so nothing moves while editing.
 */

function Pic({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const { url } = useMediaSrc(src);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img className={className} src={url} alt={alt} draggable={false} /> : null;
}

export function StripBlock({ b, editable }: { b: Block; editable: boolean }) {
  const m = strip(b);
  const set = (hidden: boolean) => (
    <ul className="mq-set" aria-hidden={hidden || undefined}>
      {Array.from({ length: m.repeat }, (_, r) =>
        m.items.map((it, i) => (
          <li key={`${r}:${i}`} className={r ? "mq-item mq-more" : "mq-item"} aria-hidden={r > 0 || undefined}>
            {it.src ? <Pic src={it.src} alt={it.text} /> : it.text}
          </li>
        )),
      )}
    </ul>
  );
  return (
    <div className="mq" data-dir={m.direction} data-fade={m.fade || undefined} data-gray={m.gray || undefined} data-fx-off={editable || undefined} style={m.vars as CSSProperties}>
      <div className="mq-row">
        {set(false)}
        {set(true)}
      </div>
    </div>
  );
}

export function StoryBlock({ b, editable }: { b: Block; editable: boolean }) {
  const { steps, kind, side } = storyOf(b);
  // While editing, the dots under the story choose which step to look at.
  const [step, setStep] = useState(0);
  const now = editable ? Math.min(step, steps.length - 1) : 0;
  const pos = steps.length > 1 ? now / (steps.length - 1) : 0;
  return (
    <div className="st" data-story data-kind={kind} data-side={side} style={editable ? ({ "--st-p": pos } as CSSProperties) : undefined}>
      <div className="st-in">
        {steps.map((x, i) => (
          <div key={i} className="st-step" data-on={i === now ? "" : undefined} data-past={i < now ? "" : undefined}>
            <div className="st-pic">{x.src && <Pic src={x.src} alt={x.alt} />}</div>
            <div className="st-text">
              <h3 className="st-title">{x.title}</h3>
              <p className="st-body">
                <RichText text={x.text} />
              </p>
            </div>
          </div>
        ))}
      </div>
      {editable ? (
        <div className="st-dots sb-st-dots">
          {steps.map((_, i) => (
            <button
              key={i}
              type="button"
              title={`Show step ${i + 1}`}
              aria-label={`Show step ${i + 1}`}
              aria-pressed={i === now}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setStep(i);
              }}
            >
              <i data-on={i === now ? "" : undefined} />
            </button>
          ))}
        </div>
      ) : (
        <div className="st-dots" aria-hidden="true">
          {steps.map((_, i) => (
            <i key={i} data-on={i === 0 ? "" : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}

function Side({ src, alt, className }: { src: string; alt: string; className: string }) {
  const { url } = useMediaSrc(src);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img className={className} src={url} alt={alt} draggable={false} /> : <div className={`${className} ${className.includes("after") ? "" : "ba-none"}`} />;
}

export function CompareBlock({ b, editable, fill }: { b: Block; editable: boolean; fill: boolean }) {
  const { before, after, vars, height } = compareOf(b);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="ba" style={{ ...vars, height: fill ? "100%" : height, minHeight: 200 } as CSSProperties}>
      <Side src={before.src} alt={before.alt} className="ba-img" />
      <Side src={after.src} alt={after.alt} className="ba-img ba-after" />
      {before.label && <span className="ba-tag ba-tag--a">{before.label}</span>}
      {after.label && <span className="ba-tag ba-tag--b">{after.label}</span>}
      <div className="ba-line" aria-hidden="true">
        <span className="ba-knob">↔</span>
      </div>
      {/* While editing, a press on the block selects and drags it; the slider works in Preview. */}
      {!editable && (
        <input
          key={vars["--ba-x"]}
          className="ba-range"
          type="range"
          min={0}
          max={100}
          step={0.5}
          defaultValue={parseFloat(vars["--ba-x"])}
          aria-label={`Compare: ${before.label || "before"} and ${after.label || "after"}`}
          onInput={(e) => ref.current?.style.setProperty("--ba-x", `${e.currentTarget.value}%`)}
        />
      )}
    </div>
  );
}
