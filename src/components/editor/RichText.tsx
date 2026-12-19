"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { parseRich, readRich, richHtml } from "@/lib/richtext";
import { useEditor } from "@/store/editor";
import { usePages } from "@/store/pages";
import { pageName } from "@/lib/pages";
import { Icon } from "./icons";
import { VarText } from "./SiteRuntime";
import { hasVars } from "@/lib/data/app";

/** Formatted text of a Heading or Text block, as visitors see it. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseRich(text).map((r, i) => {
        // {{name}} shows a site variable's value.
        let el: React.ReactNode = hasVars(r.t) ? <VarText text={r.t} /> : r.t;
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
 * While editing, the browser owns the element's content (a fresh element, so React never fights it).
 */
export function EditableRich({ as: Tag, text, style, locked, bold, onSave }: { as: "h1" | "h2" | "h3" | "h4" | "p"; text: string; style: CSSProperties; locked: boolean; bold: boolean; onSave: (v: string) => void }) {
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

  if (!editing)
    return (
      <Tag
        style={style}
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
    const next = el.current ? readRich(el.current) : text;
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
  const pages = usePages((s) => s.list);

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
            placeholder="/page or https://…"
            onChange={(e) => setHref(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Escape") {
                setLinking(false);
                restore();
              }
            }}
          />
          <datalist id="sb-page-links">
            {pages.map((p) => (
              <option key={p.id} value={p.route}>
                {pageName(p)}
              </option>
            ))}
          </datalist>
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
