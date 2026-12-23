"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { parseRich, readRich, richHtml } from "@/lib/richtext";
import { useEditor } from "@/store/editor";
import { LinkOptions, keepAnchor } from "./LinkPicker";
import { Icon } from "./icons";
import { VarText } from "./SiteRuntime";
import { hasVars, splitVars } from "@/lib/data/app";
import { byWord, fxDelay, fxPieces, splits, type TextFx, type TextFxKind } from "@/lib/motion/textfx";

/**
 * Formatted text of a Heading or Text block, as visitors see it. With a text effect, the words or letters
 * are cut into spans with growing delays (the CSS in lib/motion/textfx.ts plays them).
 */
export function RichText({ text, fx }: { text: string; fx?: TextFx | null }) {
  if (fx && !splits(fx.kind)) fx = null;
  let n = 0;
  const unit = (t: React.ReactNode, key: string) => (
    <span key={key} className="fx-u" style={{ animationDelay: `${fxDelay(fx!, n++)}ms` }}>
      {t}
    </span>
  );
  const body = (t: string, key: number): React.ReactNode => {
    // {{name}} shows a site variable's value.
    if (!fx) return hasVars(t) ? <VarText text={t} /> : t;
    return splitVars(t).map((p, i) =>
      i % 2
        ? unit(<VarText text={`{{${p}}}`} />, `${key}v${i}`)
        : fxPieces(p, fx!.kind).map((w, j) =>
            typeof w === "string" ? w : byWord(fx!.kind) ? unit(w[0], `${key}-${i}-${j}`) : <span key={`${key}-${i}-${j}`} className="fx-w">{w.map((ch, k) => unit(ch, `${key}-${i}-${j}-${k}`))}</span>,
          ),
    );
  };
  return (
    <>
      {parseRich(text).map((r, i) => {
        let el: React.ReactNode = body(r.t, i);
        if (r.i) el = <em>{el}</em>;
        if (r.b) el = <strong>{el}</strong>;
        return r.href ? (
          <a key={i} href={r.href} className="sb-rich-link">
            {el}
          </a>
        ) : (
          <span key={i}>{el}</span>
        );
      })}
    </>
  );
}

/**
 * The same element, editable in place: double-click to start, Enter or clicking away saves, Escape cancels.
 * `fxLook`: a text effect that changes how the text looks at rest (a gradient, a highlight), shown standing still.
 * While editing, the browser owns the element's content (a fresh element, so React never fights it).
 */
export function EditableRich({ as: Tag, text, style, locked, bold, fxLook, onSave }: { as: "h1" | "h2" | "h3" | "h4" | "p"; text: string; style: CSSProperties; locked: boolean; bold: boolean; fxLook?: TextFxKind; onSave: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const readOnly = useEditor((s) => s.readOnly);
  const el = useRef<HTMLElement | null>(null);
  const bar = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const e = el.current;
    if (!editing || !e) return;
    // Select all of the text, so typing replaces it. Again on the next frame: when editing was started
    // from the keyboard, the browser places the caret after this first runs.
    const selectAll = () => {
      e.focus();
      const range = document.createRange();
      range.selectNodeContents(e);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    };
    selectAll();
    const raf = requestAnimationFrame(selectAll);
    return () => cancelAnimationFrame(raf);
  }, [editing]);

  // If the editor is taken away mid-edit (the block re-renders, the page changes), keep what was typed.
  const draft = useRef<string | null>(null);
  const saveRef = useRef(onSave);
  saveRef.current = onSave;
  const textRef = useRef(text);
  textRef.current = text;
  useEffect(
    () => () => {
      if (draft.current !== null && draft.current !== textRef.current) saveRef.current(draft.current);
    },
    [],
  );

  if (!editing)
    return (
      <Tag
        style={style}
        data-textfx={fxLook}
        data-fx-off={fxLook ? "" : undefined}
        data-inline-edit={locked || readOnly ? undefined : ""}
        title={locked || readOnly ? undefined : "Double-click (or press Enter) to edit the text"}
        onClickCapture={(e) => {
          if ((e.target as HTMLElement).closest("a")) e.preventDefault();
        }}
        onDoubleClick={(e) => {
          if (locked || readOnly) return;
          e.stopPropagation();
          setEditing(true);
        }}
      >
        <RichText text={text} />
      </Tag>
    );

  const finish = (save: boolean) => {
    const next = el.current ? readRich(el.current) : (draft.current ?? text);
    draft.current = null;
    setEditing(false);
    if (save && next !== text) onSave(next);
  };
  const onBlur = (e: React.FocusEvent) => {
    const to = e.relatedTarget as Node | null;
    if (to && (bar.current?.contains(to) || el.current?.contains(to))) return;
    finish(true);
  };
  return (
    <>
      <FormatBar ref={bar} target={el} bold={bold} onBlur={onBlur} />
      <Tag
        key="edit"
        ref={el as React.RefObject<HTMLParagraphElement & HTMLHeadingElement>}
        data-editing
        contentEditable
        suppressContentEditableWarning
        style={style}
        dangerouslySetInnerHTML={{ __html: richHtml(text) }}
        onBlur={onBlur}
        onInput={() => {
          if (el.current) draft.current = readRich(el.current);
        }}
        onPaste={(e) => {
          // Only the words: pasted styles would not survive saving anyway.
          e.preventDefault();
          document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          const mod = e.metaKey || e.ctrlKey;
          const k = e.key.toLowerCase();
          if (mod && k === "b" && !bold) e.preventDefault();
          else if (mod && k === "u") e.preventDefault();
          else if (mod && k === "k") {
            e.preventDefault();
            bar.current?.querySelector<HTMLButtonElement>("[data-link]")?.click();
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (e.shiftKey) document.execCommand("insertLineBreak");
            else finish(true);
          } else if (e.key === "Escape") finish(false);
        }}
      />
    </>
  );
}

function FormatBar({ ref, target, bold, onBlur }: { ref: React.RefObject<HTMLDivElement | null>; target: React.RefObject<HTMLElement | null>; bold: boolean; onBlur: (e: React.FocusEvent) => void }) {
  const [linking, setLinking] = useState(false);
  const [href, setHref] = useState("");
  const range = useRef<Range | null>(null);

  const restore = () => {
    target.current?.focus();
    const sel = window.getSelection();
    if (range.current && sel) {
      sel.removeAllRanges();
      sel.addRange(range.current);
    }
  };
  const command = (name: string) => {
    // Plain <b>, <i> and <a>, which is what gets read back.
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(name);
  };
  const openLink = () => {
    const sel = window.getSelection();
    if (!sel?.rangeCount) return;
    range.current = sel.getRangeAt(0).cloneRange();
    const node = sel.anchorNode;
    const a = (node instanceof Element ? node : node?.parentElement)?.closest("a");
    if (a && sel.isCollapsed) range.current.selectNodeContents(a);
    setHref(a?.getAttribute("href") ?? "");
    setLinking(true);
  };
  const apply = () => {
    const h = href.trim();
    setLinking(false);
    restore();
    if (!h) document.execCommand("unlink");
    else document.execCommand("createLink", false, /^[\w-]+(\.[\w-]+)+/.test(h) ? `https://${h}` : h);
    keepAnchor(h);
  };
  return (
    <div ref={ref} className="sb-format" role="toolbar" aria-label="Text formatting" onBlur={onBlur} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
      {linking ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            apply();
          }}
        >
          <input
            autoFocus
            list="sb-page-links"
            aria-label="Link address"
            value={href}
            placeholder="/page, /page#section or https://…"
            onChange={(e) => setHref(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Escape") {
                setLinking(false);
                restore();
              }
            }}
          />
          <LinkOptions id="sb-page-links" />
          <button type="submit">{href.trim() ? "Link" : "Remove"}</button>
        </form>
      ) : (
        // Keep the text selected while pressing a button.
        <span onMouseDown={(e) => e.preventDefault()}>
          {bold && (
            <button type="button" aria-label="Bold" title="Bold (⌘B)" onClick={() => command("bold")}>
              <b>B</b>
            </button>
          )}
          <button type="button" aria-label="Italic" title="Italic (⌘I)" onClick={() => command("italic")}>
            <i>I</i>
          </button>
          <button type="button" data-link aria-label="Link" title="Link (⌘K)" onClick={openLink}>
            <Icon name="link" size={14} />
          </button>
        </span>
      )}
    </div>
  );
}
