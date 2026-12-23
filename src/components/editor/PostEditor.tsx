"use client";

import { useEffect, useRef, useState } from "react";
import { articleStyle } from "@/lib/article";
import { blogFields } from "@/lib/blog";
import { addressPart, cmsAddresses } from "@/lib/cms-pages";
import { makeBlock } from "@/lib/blocks";
import { isRich, type CmsCollection, type CmsField, type CmsItem } from "@/lib/project";
import type { PageMeta } from "@/lib/pages";
import { SiteFonts } from "./SiteFonts";
import { googleFontsHref } from "@/lib/theme";
import { pageTheme, pageVars } from "@/lib/page-color";
import { useEditor } from "@/store/editor";
import { usePages } from "@/store/pages";
import { useProject } from "@/store/project";
import { useUi } from "@/store/ui";
import { ArticleEditor } from "./ArticleEditor";
import { MediaField } from "./controls";
import { Icon } from "./icons";

const LOOK = makeBlock("article");

/** Writes one post: its title and article in the site's own fonts and colours, and everything else beside them. */
export function PostEditor({ col, item, itemPage, onBack }: { col: CmsCollection; item: CmsItem; itemPage: PageMeta | null; onBack: () => void }) {
  const { updateItem, removeItem } = useProject.getState();
  const readOnly = useProject((s) => s.readOnly);
  const theme = pageTheme(useProject((s) => s.project.theme));
  const f = blogFields(col);
  const title = typeof item.data[f.title ?? ""] === "string" ? (item.data[f.title!] as string) : "";
  const set = (id: string, v: unknown) => updateItem(col.id, item.id, { data: { [id]: v } });
  const address = cmsAddresses(col).get(item.id) ?? "";
  const live = item.status === "published";
  const articles = col.fields.filter(isRich);
  const rest = col.fields.filter((x) => x.id !== f.title && !isRich(x));

  const publish = () => {
    // From now on people have links to it, so a new title no longer moves the page.
    updateItem(col.id, item.id, live ? { status: "draft" } : { status: "published", ...(item.slug ? {} : { slug: address }) });
  };
  const look = async () => {
    if (!itemPage) return;
    useUi.getState().setRowParam(itemPage.id, address);
    if (!(await usePages.getState().open(itemPage.id))) return;
    useUi.getState().setPanel("layers");
    useEditor.getState().setPreview(true);
  };

  return (
    <div className="sb-post-editor">
      <SiteFonts href={googleFontsHref([theme.headingFont, theme.bodyFont])} />
      <div className="sb-post-main">
        <button className="sb-link" style={{ alignSelf: "flex-start" }} onClick={onBack}>
          ← All posts
        </button>
        <div className="sb-post-paper" style={pageVars(theme) as React.CSSProperties}>
          {f.title && <TitleField value={title} disabled={readOnly} onChange={(v) => set(f.title!, v)} />}
          {articles.map((a) => (
            <ArticleEditor key={a.id} label={a.name} value={typeof item.data[a.id] === "string" ? (item.data[a.id] as string) : ""} style={articleStyle(LOOK, "desktop", theme)} disabled={readOnly} onChange={(v) => set(a.id, v)} />
          ))}
        </div>
      </div>
      <aside className="sb-post-side">
        <div className="sb-post-state">
          <span className="sb-post-status" data-status={item.status}>
            {live ? "Published" : "Draft"}
          </span>
          {!readOnly && (
            <button className={`sb-btn${live ? "" : " sb-btn--primary"}`} disabled={!live && !title.trim()} title={!live && !title.trim() ? "Give the post a title first" : undefined} onClick={publish}>
              {live ? "Back to draft" : "Publish post"}
            </button>
          )}
        </div>
        <p className="sb-hint" style={{ margin: 0 }}>
          {live ? "Visitors see it once you publish the site again." : "Only you see a draft. It isn't part of the published site."}
        </p>
        {itemPage && (
          <button className="sb-btn" onClick={look}>
            <Icon name="play" size={12} /> See the post
          </button>
        )}
        {rest.map((x) => (
          <Field key={x.id} field={x} value={item.data[x.id]} options={x.id === f.category || x.id === f.author ? used(col, x.id) : undefined} disabled={readOnly} onChange={(v) => set(x.id, v)} />
        ))}
        <label className="sb-field">
          <span>Address</span>
          <input
            key={item.slug ?? ""}
            defaultValue={item.slug ?? ""}
            placeholder={address}
            disabled={readOnly}
            onBlur={(e) => {
              const slug = addressPart(e.target.value);
              e.target.value = slug;
              if (slug !== (item.slug ?? "")) updateItem(col.id, item.id, { slug });
            }}
          />
          <small className="sb-hint">
            /{col.slug}/{address}
            {live ? ". Links people already have stop working if you change it." : ""}
          </small>
        </label>
        {!readOnly && (
          <button
            className="sb-btn sb-btn--danger"
            onClick={() => {
              if (!confirm(`Delete “${title || "Untitled post"}”? This can't be undone.`)) return;
              onBack();
              removeItem(col.id, item.id);
            }}
          >
            Delete post
          </button>
        )}
      </aside>
    </div>
  );
}

/** Values other posts already have, so a category is spelled the same way everywhere. */
const used = (col: CmsCollection, id: string) => [...new Set(col.items.map((i) => i.data[id]).filter((v): v is string => typeof v === "string" && !!v.trim()))].sort();

function TitleField({ value, disabled, onChange }: { value: string; disabled: boolean; onChange: (v: string) => void }) {
  const el = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  // As tall as its words.
  useEffect(() => {
    if (!el.current) return;
    el.current.style.height = "0";
    el.current.style.height = `${el.current.scrollHeight}px`;
  }, [text]);
  return (
    <textarea
      ref={el}
      className="sb-post-title"
      aria-label="Title"
      rows={1}
      autoFocus={!value}
      value={text}
      placeholder="Post title"
      disabled={disabled}
      onChange={(e) => {
        const v = e.target.value.replace(/\n/g, " ");
        setText(v);
        onChange(v);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        e.currentTarget.parentElement?.querySelector<HTMLElement>("[contenteditable=true]")?.focus();
      }}
    />
  );
}

function Field({ field: f, value: v, options, disabled, onChange }: { field: CmsField; value: unknown; options?: string[]; disabled: boolean; onChange: (v: unknown) => void }) {
  if (f.type === "image") return <MediaField label={f.name} accept="image" value={v} disabled={disabled} onChange={onChange} />;
  if (f.type === "toggle")
    return (
      <label className="sb-toggle">
        <input type="checkbox" checked={!!v} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span>{f.name}</span>
      </label>
    );
  const text = v === undefined || v === null ? "" : String(v);
  const list = options?.length ? `sb-used-${f.id}` : undefined;
  // Saved while typing: "See the post" and leaving never miss the last word.
  const common = { value: text, disabled, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(f.type === "number" ? (e.target.value === "" ? undefined : Number(e.target.value)) : e.target.value) };
  return (
    <label className="sb-field">
      <span>{f.name}</span>
      {f.type === "textarea" ? <textarea rows={4} {...common} /> : <input type={f.type === "date" || f.type === "number" || f.type === "url" ? f.type : "text"} list={list} {...common} />}
      {list && (
        <datalist id={list}>
          {options!.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      )}
    </label>
  );
}
