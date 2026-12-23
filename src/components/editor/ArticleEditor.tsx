"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { articleHtml, articleText, parseArticle, pictureHtml, readArticle, readPasted, wordCount } from "@/lib/article";
import { isAssetRef, mediaUrl, uploadAsset } from "@/lib/assets";
import { safeLink } from "@/lib/richtext";
import { MediaField } from "./controls";
import { LinkOptions, keepAnchor } from "./LinkPicker";
import { ArticleCss } from "./Article";
import { Icon } from "./icons";

/**
 * Writes an article the way it looks on the site. The browser edits the page's own HTML; what it holds is read
 * back as text (lib/article.ts) shortly after each change, so nothing but what the site can show is ever saved.
 */

type Kind = "p" | "h2" | "h3" | "blockquote" | "ul" | "ol";
const STYLES: { kind: Kind; label: string; title: string }[] = [
  { kind: "p", label: "Text", title: "Normal text" },
  { kind: "h2", label: "Heading", title: "Heading" },
  { kind: "h3", label: "Subheading", title: "Smaller heading" },
  { kind: "blockquote", label: "Quote", title: "Quote" },
  { kind: "ul", label: "• List", title: "List with dots" },
  { kind: "ol", label: "1. List", title: "Numbered list" },
];
const SAVE_AFTER_MS = 500;

const command = (name: string, value?: string) => {
  // Plain tags, which is what gets read back.
  document.execCommand("styleWithCSS", false, "false");
  document.execCommand("defaultParagraphSeparator", false, "p");
  return document.execCommand(name, false, value);
};

export function ArticleEditor({ label, value, style, disabled, onChange }: { label: string; value: string; style: CSSProperties; disabled?: boolean; onChange: (text: string) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ kind: Kind | null; bold: boolean; italic: boolean }>({ kind: null, bold: false, italic: false });
  const [panel, setPanel] = useState<"link" | "picture" | null>(null);
  const [href, setHref] = useState("");
  const [picked, setPicked] = useState<HTMLElement | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const range = useRef<Range | null>(null);
  const saved = useRef(value);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const send = useRef(onChange);
  send.current = onChange;

  /** Pictures load from links that are only known once asked for. */
  const loadPictures = useCallback(() => {
    for (const f of el.current?.querySelectorAll<HTMLElement>("figure[data-src]") ?? []) {
      const img = f.querySelector("img");
      if (img && !img.getAttribute("src")) void mediaUrl(f.dataset.src!).then((url) => (url ? (img.src = url) : f.setAttribute("data-missing", "")));
    }
  }, []);

  const save = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = undefined;
    if (!el.current) return;
    const text = readArticle(el.current);
    if (text === saved.current) return;
    saved.current = text;
    send.current(text);
  }, []);
  const changed = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(save, SAVE_AFTER_MS);
  };

  // The browser owns the content after this. A change made elsewhere replaces it, unless it is being written here.
  useEffect(() => {
    const e = el.current;
    if (!e || (e.childNodes.length && (value === saved.current || e.contains(document.activeElement) || timer.current))) return;
    saved.current = value;
    e.innerHTML = articleHtml(value);
    loadPictures();
  }, [value, loadPictures]);
  // Leaving the writer keeps the last words.
  useEffect(() => {
    const leaving = () => timer.current && save();
    window.addEventListener("pagehide", leaving);
    return () => {
      window.removeEventListener("pagehide", leaving);
      if (timer.current) save();
    };
  }, [save]);

  // Where the cursor is: which style the toolbar shows, and where a picture or link goes.
  useEffect(() => {
    const onSelect = () => {
      const sel = window.getSelection();
      const e = el.current;
      if (!sel?.rangeCount || !e || !e.contains(sel.anchorNode)) return;
      range.current = sel.getRangeAt(0).cloneRange();
      const at = (sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement)?.closest("h2, h3, blockquote, ul, ol, p, div[data-article]");
      const tag = at?.tagName.toLowerCase();
      setState({ kind: STYLES.find((s) => s.kind === tag)?.kind ?? null, bold: document.queryCommandState("bold"), italic: document.queryCommandState("italic") });
    };
    document.addEventListener("selectionchange", onSelect);
    return () => document.removeEventListener("selectionchange", onSelect);
  }, []);

  useEffect(() => {
    for (const f of el.current?.querySelectorAll("figure[data-picked]") ?? []) if (f !== picked) f.removeAttribute("data-picked");
    picked?.setAttribute("data-picked", "");
  }, [picked]);

  /** Back to where the cursor was, or the end when it never was in the text. */
  const restore = () => {
    const e = el.current;
    if (!e) return;
    e.focus();
    const sel = window.getSelection();
    if (!sel) return;
    if (range.current && e.contains(range.current.startContainer)) {
      sel.removeAllRanges();
      sel.addRange(range.current);
    } else {
      sel.selectAllChildren(e);
      sel.collapseToEnd();
    }
  };

  const setKind = (kind: Kind) => {
    restore();
    if (kind === "ul" || kind === "ol") command(kind === "ul" ? "insertUnorderedList" : "insertOrderedList");
    else {
      if (state.kind === "ul") command("insertUnorderedList");
      if (state.kind === "ol") command("insertOrderedList");
      command("formatBlock", `<${state.kind === kind ? "p" : kind}>`);
    }
    changed();
  };

  const insert = (html: string) => {
    restore();
    command("insertHTML", html);
    loadPictures();
    changed();
  };

  const addPicture = (src: string) => {
    if (!src) return;
    setPanel(null);
    const e = el.current;
    if (!e) return;
    // A picture goes after the paragraph the cursor is in, never inside it.
    let after: Node | null = range.current && e.contains(range.current.startContainer) ? range.current.startContainer : e.lastChild;
    while (after && after.parentNode !== e) after = after.parentNode;
    const box = document.createElement("div");
    box.innerHTML = pictureHtml({ src, alt: "" });
    const figure = box.firstElementChild as HTMLElement;
    if (after instanceof HTMLElement && after.tagName === "P" && !after.textContent?.trim() && !after.querySelector("figure")) after.replaceWith(figure);
    else if (after) (after as ChildNode).after(figure);
    else e.append(figure);
    if (!figure.nextSibling) figure.after(Object.assign(document.createElement("p"), { innerHTML: "<br>" }));
    const next = figure.nextSibling!;
    range.current = document.createRange();
    range.current.setStart(next, 0);
    loadPictures();
    setPicked(figure);
    changed();
  };

  const upload = async (files: File[]) => {
    setNote("Uploading…");
    let error: string | null = null;
    for (const f of files) {
      try {
        addPicture(await uploadAsset(f));
      } catch (e) {
        error = (e as Error).message;
      }
    }
    setNote(error);
  };

  const openLink = () => {
    const sel = window.getSelection();
    const a = (sel?.anchorNode instanceof Element ? sel.anchorNode : sel?.anchorNode?.parentElement)?.closest("a");
    // The browser reports a new selection a moment later, so take it as it is now.
    if (sel?.rangeCount && el.current?.contains(sel.anchorNode)) range.current = sel.getRangeAt(0).cloneRange();
    if (a && sel?.isCollapsed && range.current) range.current.selectNodeContents(a);
    if (!a && sel?.isCollapsed) return setNote("Select the words to link first.");
    setNote(null);
    setHref(a?.getAttribute("href") ?? "");
    setPanel("link");
  };
  const applyLink = () => {
    const typed = href.trim();
    const h = /^[\w-]+(\.[\w-]+)+/.test(typed) ? `https://${typed}` : typed;
    setPanel(null);
    restore();
    if (!h) command("unlink");
    else if (safeLink(h)) command("createLink", h);
    keepAnchor(h);
    changed();
  };

  const describe = (key: "alt" | "caption", v: string) => {
    if (!picked) return;
    picked.dataset[key] = v;
    if (key === "alt") picked.querySelector("img")?.setAttribute("alt", v);
    else picked.querySelector("figcaption")!.textContent = v;
    changed();
  };

  return (
    <div className="sb-writer">
      <ArticleCss />
      {!disabled && (
        <div className="sb-writer-bar" role="toolbar" aria-label="Article formatting" onMouseDown={(e) => (e.target as HTMLElement).closest("button") && e.preventDefault()}>
          {STYLES.map((s) => (
            <button key={s.kind} type="button" title={s.title} aria-label={s.title} aria-pressed={state.kind === s.kind} onClick={() => setKind(s.kind)}>
              {s.label}
            </button>
          ))}
          <i aria-hidden="true" />
          {(["bold", "italic"] as const).map((k) => (
            <button key={k} type="button" title={k === "bold" ? "Bold (⌘B)" : "Italic (⌘I)"} aria-label={k === "bold" ? "Bold" : "Italic"} aria-pressed={state[k]} onClick={() => (restore(), command(k), changed())}>
              {k === "bold" ? <b>B</b> : <em>I</em>}
            </button>
          ))}
          <button type="button" title="Link (⌘K)" aria-label="Link" aria-pressed={panel === "link"} onClick={openLink}>
            <Icon name="link" size={15} />
          </button>
          <button type="button" title="Add a picture" aria-pressed={panel === "picture"} onClick={() => setPanel(panel === "picture" ? null : "picture")}>
            <Icon name="image" size={16} /> Picture
          </button>
          <button type="button" title="A line across the text" onClick={() => insert("<hr><p><br></p>")}>
            Line
          </button>
          {panel === "link" && (
            <form
              className="sb-writer-panel"
              onSubmit={(e) => {
                e.preventDefault();
                applyLink();
              }}
            >
              <input autoFocus className="sb-input" list="sb-article-links" aria-label="Link address" value={href} placeholder="/page or https://…" onChange={(e) => setHref(e.target.value)} onKeyDown={(e) => e.key === "Escape" && (setPanel(null), restore())} />
              <LinkOptions id="sb-article-links" />
              <button className="sb-btn sb-btn--sm sb-btn--primary" type="submit">
                {href.trim() ? "Link" : "Remove link"}
              </button>
            </form>
          )}
          {panel === "picture" && (
            <div className="sb-writer-panel">
              <MediaField label="Picture" accept="image" value="" onChange={addPicture} />
            </div>
          )}
          {picked && panel === null && (
            <div className="sb-writer-panel">
              <label className="sb-field">
                <span>Description, for search engines and screen readers</span>
                <input key={picked.dataset.src} defaultValue={picked.dataset.alt} onChange={(e) => describe("alt", e.target.value)} />
              </label>
              <label className="sb-field">
                <span>Caption under the picture (optional)</span>
                <input key={picked.dataset.src} defaultValue={picked.dataset.caption} onChange={(e) => describe("caption", e.target.value)} />
              </label>
              <button
                type="button"
                className="sb-btn sb-btn--sm sb-btn--danger"
                onClick={() => {
                  picked.remove();
                  setPicked(null);
                  changed();
                }}
              >
                Remove picture
              </button>
            </div>
          )}
        </div>
      )}
      {note && (
        <p className="sb-hint" role="status" style={{ margin: "8px 16px 0" }}>
          {note}
        </p>
      )}
      <div
        ref={el}
        data-article=""
        className="sb-writer-page"
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        contentEditable={!disabled}
        suppressContentEditableWarning
        style={style}
        onInput={changed}
        onBlur={save}
        onFocus={() => document.execCommand("defaultParagraphSeparator", false, "p")}
        onClick={(e) => {
          const t = e.target as HTMLElement;
          if (t.closest("a")) e.preventDefault();
          setPicked(disabled ? null : t.closest<HTMLElement>("figure[data-src]"));
        }}
        onPaste={(e) => {
          e.preventDefault();
          setNote(null);
          const files = [...e.clipboardData.files].filter((f) => f.type.startsWith("image/"));
          const html = e.clipboardData.getData("text/html");
          const plain = e.clipboardData.getData("text/plain");
          if (files.length && !plain) return void upload(files);
          const pasted = html ? readPasted(html) : { text: "", pictures: 0 };
          // One line of plain words joins the sentence it is pasted into.
          const text = pasted.text || articleText(parseArticle(plain));
          if (!text) return;
          const blocks = parseArticle(text);
          const only = blocks.length === 1 && blocks[0].t === "p";
          const made = articleHtml(text);
          insert(only ? made.replace(/^<p>|<\/p>$/g, "") : made);
          if (pasted.pictures) setNote("The words were pasted without their pictures. Add those with the Picture button, so they are kept with your site.");
        }}
        onDragOver={(e) => e.dataTransfer.types.includes("Files") && e.preventDefault()}
        onDrop={(e) => {
          const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith("image/"));
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          if (files.length) void upload(files);
        }}
        onKeyDown={(e) => {
          // The editor's own shortcuts (delete a block, duplicate) stay out of the text.
          e.stopPropagation();
          const mod = e.metaKey || e.ctrlKey;
          const k = e.key.toLowerCase();
          // Writing on after a picture was clicked lets go of it.
          if (picked && !mod && e.key !== "Shift" && e.key !== "Backspace" && e.key !== "Delete") setPicked(null);
          if (mod && k === "u") e.preventDefault();
          else if (mod && k === "k") {
            e.preventDefault();
            openLink();
          } else if (mod && k === "s") {
            e.preventDefault();
            save();
          } else if ((e.key === "Backspace" || e.key === "Delete") && picked?.isConnected) {
            e.preventDefault();
            picked.remove();
            setPicked(null);
            changed();
          } else if (e.key === "Enter" && !e.shiftKey && state.kind === "blockquote") {
            // The line after a quote is normal text again.
            requestAnimationFrame(() => command("formatBlock", "<p>"));
          }
        }}
      />
      <p className="sb-writer-foot">{wordCount(value)} words · saved as you write{isAssetRef(picked?.dataset.src) && !picked?.dataset.alt ? " · describe the picture above" : ""}</p>
    </div>
  );
}
