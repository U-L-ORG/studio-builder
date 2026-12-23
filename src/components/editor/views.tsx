"use client";

import { useRef, useState } from "react";
import { uploadAsset, useMediaSrc } from "@/lib/assets";
import { FIELD_TYPES, FIELD_TYPE_LABELS, isRich, slugify, type CmsCollection, type CmsField, type CmsItem, type FieldType } from "@/lib/project";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { usePages } from "@/store/pages";
import { useUi } from "@/store/ui";
import { emptyRoot } from "@/lib/blocks";
import { addressPart, cmsAddresses, itemRoute } from "@/lib/cms-pages";
import { generateItemPage } from "@/lib/data/blocks";
import { MediaField } from "./controls";
import { Icon } from "./icons";
import { SiteSeoSettings } from "./SeoSettings";
import { ConsentSettings } from "./Consent";
import { blogFields, isBlog } from "@/lib/blog";
import { longDate, wordCount } from "@/lib/article";
import { sortItems } from "@/lib/cms-pages";
import { pageName } from "@/lib/pages";
import { addBlog, addLatestPosts, blogPages, today } from "./add-blog";
import { PostEditor } from "./PostEditor";

/** CMS: collections, their fields and items. Collection list blocks read from here. */
export function CmsView() {
  const collections = useProject((s) => s.project.collections);
  const addCollection = useProject((s) => s.addCollection);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const active = collections.find((c) => c.id === activeId) ?? collections[0] ?? null;
  const readOnly = useProject((s) => s.readOnly);
  const [making, setMaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const makeBlog = async () => {
    setMaking(true);
    setError(null);
    try {
      setActiveId(await addBlog());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setMaking(false);
    }
  };
  const blogButton = !readOnly && !collections.some(isBlog) && (
    <button className="sb-btn sb-btn--primary" disabled={making} onClick={makeBlog}>
      <Icon name="article" size={16} /> {making ? "Making the blog…" : "Add a blog"}
    </button>
  );

  return (
    <div className="sb-view">
      <aside className="sb-view-side">
        <h2 className="sb-panel-title">Collections</h2>
        {active && blogButton}
        {error && (
          <p className="sb-error" role="alert" style={{ margin: 0 }}>
            {error}
          </p>
        )}
        <ul className="sb-view-list">
          {collections.map((c) => (
            <li key={c.id}>
              <button aria-current={active?.id === c.id || undefined} onClick={() => setActiveId(c.id)}>
                <Icon name="cms" size={16} />
                <span>{c.name}</span>
                <span className="sb-count">{c.items.length}</span>
              </button>
            </li>
          ))}
        </ul>
        <form
          className="sb-stack"
          style={{ gap: 8 }}
          onSubmit={(e) => {
            e.preventDefault();
            const n = name.trim();
            if (!n) return;
            setActiveId(addCollection(n));
            setName("");
          }}
        >
          <label className="sb-field">
            <span>New collection</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Blog posts, Services" />
          </label>
          <button className="sb-btn" type="submit" disabled={!name.trim()}>
            <Icon name="plus" size={14} /> Create collection
          </button>
        </form>
      </aside>
      <section className="sb-view-main">
        {active ? (
          <CollectionEditor key={active.id} col={active} />
        ) : (
          <div className="sb-view-empty">
            <Icon name="cms" size={32} />
            <h2>No collections yet</h2>
            <p>A blog comes ready made: a page with all posts, a page for each post, and a place here to write them.</p>
            {blogButton}
            <p>For other repeatable content, such as services or team members, create a collection on the left, add items, then show them on a page with the Collection list block.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function CollectionEditor({ col }: { col: CmsCollection }) {
  const { updateCollection, removeCollection, addField, updateField, removeField, addItem, updateItem, removeItem } = useProject.getState();
  const [fieldName, setFieldName] = useState("");
  const [fieldType, setFieldType] = useState<FieldType | "article">("text");
  const [openItem, setOpenItem] = useState<string | null>(null);
  const addresses = cmsAddresses(col);
  const readOnly = useProject((s) => s.readOnly);
  const { list, busy, error } = usePages();
  const itemPage = list.find((p) => p.route === itemRoute(col));
  /** Open the collection's item page, making it first if there is none. */
  const openItemPage = async () => {
    const { rowCollection, children } = generateItemPage(col);
    const root = emptyRoot();
    const ok = itemPage ? await usePages.getState().open(itemPage.id) : await usePages.getState().add(`${col.name} item`, { ...root, props: { ...root.props, rowCollection }, children }, itemRoute(col));
    if (ok) useUi.getState().setPanel("layers");
  };

  const written = col.items.find((i) => i.id === openItem);
  if (written) return <PostEditor key={written.id} col={col} item={written} itemPage={itemPage ?? null} onBack={() => setOpenItem(null)} />;
  const blog = isBlog(col);

  return (
    <div className="sb-stack" style={{ gap: 24 }}>
      <header className="sb-view-head">
        <div className="sb-stack" style={{ gap: 4, flex: 1 }}>
          <input
            key={col.name}
            className="sb-title-input"
            aria-label="Collection name"
            defaultValue={col.name}
            onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== col.name && updateCollection(col.id, { name: e.target.value.trim() })}
          />
          <span className="sb-hint">
            Slug <code>{col.slug}</code> · {col.items.filter((i) => i.status === "published").length} published, {col.items.filter((i) => i.status === "draft").length} drafts
          </span>
        </div>
        <button className="sb-btn" disabled={busy || (readOnly && !itemPage)} title="One design that shows a page for every item" onClick={openItemPage}>
          <Icon name="page" size={14} /> {itemPage ? "Open item page" : "Create item page"}
        </button>
        <button
          className="sb-btn sb-btn--danger"
          onClick={() => {
            if (confirm(`Delete the “${col.name}” collection and its ${col.items.length} items? This can't be undone.`)) removeCollection(col.id);
          }}
        >
          Delete collection
        </button>
      </header>
      {error && <p className="sb-error" role="alert">{error}</p>}
      {blog && itemPage && <BlogBar col={col} />}
      {blog && <PostList col={col} onOpen={setOpenItem} />}
      {!(blog && itemPage) && <p className="sb-hint">
        {itemPage ? `Every published item has its own page at /${col.slug}/ and its address. To link cards to it, select the Collection list and choose it under “Clicking a card opens”.` : "An item page gives every published item its own address, like a blog post."}
      </p>}

      <section className="sb-section">
        <h3 className="sb-section-title">Fields</h3>
        <div className="sb-field-chips">
          {col.fields.map((f) => (
            <FieldChip key={f.id} field={f} onRename={(n) => updateField(col.id, f.id, { name: n })} onRemove={() => removeField(col.id, f.id)} />
          ))}
        </div>
        <form
          className="sb-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!fieldName.trim()) return;
            addField(col.id, fieldType === "article" ? { name: fieldName.trim(), type: "textarea", rich: true } : { name: fieldName.trim(), type: fieldType });
            setFieldName("");
          }}
        >
          <input className="sb-input" aria-label="Field name" placeholder="Field name" value={fieldName} onChange={(e) => setFieldName(e.target.value)} />
          <select className="sb-input" aria-label="Field type" value={fieldType} onChange={(e) => setFieldType(e.target.value as typeof fieldType)}>
            {FIELD_TYPES.map((t) => (
              <option key={t} value={t}>
                {FIELD_TYPE_LABELS[t]}
              </option>
            ))}
            <option value="article">Article</option>
          </select>
          <button className="sb-btn" type="submit" disabled={!fieldName.trim()}>
            Add field
          </button>
        </form>
      </section>

      {!blog && <section className="sb-section">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h3 className="sb-section-title">Items</h3>
          <button className="sb-btn sb-btn--primary" onClick={() => addItem(col.id)}>
            <Icon name="plus" size={14} /> New item
          </button>
        </div>
        {col.items.length === 0 ? (
          <p className="sb-hint">No items yet. New items start as drafts; publish them to show them to visitors.</p>
        ) : (
          <div className="sb-table-wrap">
            <table className="sb-table">
              <thead>
                <tr>
                  {col.fields.map((f) => (
                    <th key={f.id} scope="col">
                      {f.name}
                    </th>
                  ))}
                  {itemPage && <th scope="col">Address</th>}
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="sb-visually-hidden">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {col.items.map((it) => (
                  <tr key={it.id}>
                    {col.fields.map((f) => (
                      <td key={f.id}>
                        <Cell field={f} item={it} onChange={(v) => updateItem(col.id, it.id, { data: { [f.id]: v } })} />
                      </td>
                    ))}
                    {itemPage && (
                      <td>
                        <input
                          key={it.slug ?? ""}
                          className="sb-input"
                          aria-label="Address"
                          defaultValue={it.slug ?? ""}
                          placeholder={addresses.get(it.id)}
                          title="Leave empty to follow the title. Type one to keep it the same when the title changes."
                          onBlur={(e) => {
                            const slug = addressPart(e.target.value);
                            e.target.value = slug;
                            if (slug !== (it.slug ?? "")) updateItem(col.id, it.id, { slug });
                          }}
                        />
                      </td>
                    )}
                    <td>
                      <select
                        className="sb-input"
                        aria-label="Status"
                        value={it.status}
                        data-status={it.status}
                        onChange={(e) => updateItem(col.id, it.id, { status: e.target.value as CmsItem["status"] })}
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="sb-icon-btn sb-icon-btn--sm"
                        aria-label="Delete item"
                        onClick={() => {
                          if (confirm("Delete this item? This can't be undone.")) removeItem(col.id, it.id);
                        }}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>}
    </div>
  );
}

/** What a blog's pages are, and the newest posts for the page that is open. */
function BlogBar({ col }: { col: CmsCollection }) {
  const list = usePages((s) => s.list);
  const readOnly = useProject((s) => s.readOnly);
  const open = useEditor((s) => s.page);
  const { post, all } = blogPages(col.id, col.slug);
  // The blog's own pages already list the posts.
  const own = open.id === post?.id || open.id === all?.id;
  const [added, setAdded] = useState(false);
  const show = async (id: string) => {
    if (await usePages.getState().open(id)) useUi.getState().setPanel("layers");
  };
  if (!list.length || !post) return null;
  return (
    <div className="sb-blog-bar">
      <p className="sb-hint">
        Published posts have their own page at /{col.slug}/ and their address. {all ? <>Link to <strong>{all.route}</strong> from your menu, so visitors find the blog.</> : null}
      </p>
      <div className="sb-blog-bar-buttons">
        {all && (
          <button className="sb-btn sb-btn--sm" onClick={() => show(all.id)}>
            <Icon name="page" size={14} /> Open the blog page
          </button>
        )}
        {!own && !readOnly && (
          <button
            className="sb-btn sb-btn--sm"
            onClick={() => {
              if (addLatestPosts(col.id)) setAdded(true);
            }}
          >
            <Icon name="plus" size={14} /> Add the latest posts to “{pageName(open)}”
          </button>
        )}
        {added && (
          <span className="sb-hint" role="status">
            Added.
          </span>
        )}
      </div>
    </div>
  );
}

/** A blog's posts, newest first. A post opens in the writer. */
function PostList({ col, onOpen }: { col: CmsCollection; onOpen: (id: string) => void }) {
  const { addItem, removeItem } = useProject.getState();
  const readOnly = useProject((s) => s.readOnly);
  const f = blogFields(col);
  const text = (i: CmsItem, id: string | undefined) => (id && typeof i.data[id] === "string" ? (i.data[id] as string) : "");
  const items = f.date ? sortItems(col.items, (i) => i.data[f.date!], true) : col.items;
  return (
    <section className="sb-section">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h3 className="sb-section-title">Posts</h3>
        {!readOnly && (
          <button className="sb-btn sb-btn--primary" onClick={() => onOpen(addItem(col.id, f.date ? { [f.date]: today() } : {}))}>
            <Icon name="plus" size={14} /> New post
          </button>
        )}
      </div>
      {items.length === 0 && <p className="sb-hint">No posts yet. A new post is a draft until you publish it.</p>}
      <ul className="sb-posts">
        {items.map((i) => (
          <li key={i.id}>
            <button className="sb-post" onClick={() => onOpen(i.id)}>
              <PostThumb src={text(i, f.cover)} />
              <span className="sb-post-words">
                <strong>{text(i, f.title) || "Untitled post"}</strong>
                <small>{[text(i, f.category), longDate(text(i, f.date), "en"), `${wordCount(text(i, f.article))} words`].filter(Boolean).join(" · ")}</small>
              </span>
              <span className="sb-post-status" data-status={i.status}>
                {i.status === "published" ? "Published" : "Draft"}
              </span>
            </button>
            {!readOnly && (
              <button
                className="sb-icon-btn sb-icon-btn--sm"
                aria-label={`Delete ${text(i, f.title) || "post"}`}
                title="Delete"
                onClick={() => {
                  if (confirm(`Delete “${text(i, f.title) || "Untitled post"}”? This can't be undone.`)) removeItem(col.id, i.id);
                }}
              >
                <Icon name="trash" size={14} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function PostThumb({ src }: { src: string }) {
  const { url } = useMediaSrc(src);
  // eslint-disable-next-line @next/next/no-img-element
  return <span className="sb-post-thumb">{url ? <img src={url} alt="" /> : <Icon name="image" size={18} />}</span>;
}

function FieldChip({ field: f, onRename, onRemove }: { field: CmsField; onRename: (n: string) => void; onRemove: () => void }) {
  return (
    <span className="sb-field-chip">
      <input
        key={f.name}
        aria-label={`${f.name} field name`}
        defaultValue={f.name}
        size={Math.max(4, f.name.length)}
        onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== f.name && onRename(e.target.value.trim())}
      />
      <small>{isRich(f) ? "Article" : FIELD_TYPE_LABELS[f.type]}</small>
      <button
        className="sb-icon-btn sb-icon-btn--sm"
        aria-label={`Remove ${f.name} field`}
        onClick={() => {
          if (confirm(`Remove the “${f.name}” field? Its values are deleted from every item.`)) onRemove();
        }}
      >
        <Icon name="x" size={12} />
      </button>
    </span>
  );
}

function Cell({ field: f, item, onChange }: { field: CmsField; item: CmsItem; onChange: (v: unknown) => void }) {
  const v = item.data[f.id];
  const label = f.name;
  switch (f.type) {
    case "toggle":
      return <input type="checkbox" aria-label={label} checked={!!v} onChange={(e) => onChange(e.target.checked)} />;
    case "image":
      return <ImageCell value={v} label={label} onChange={onChange} />;
    case "number":
      return (
        <input
          key={String(v ?? "")}
          className="sb-input"
          type="number"
          aria-label={label}
          defaultValue={typeof v === "number" ? v : ""}
          onBlur={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
        />
      );
    case "textarea":
      return <textarea key={String(v ?? "")} className="sb-input" rows={2} aria-label={label} defaultValue={typeof v === "string" ? v : ""} onBlur={(e) => e.target.value !== v && onChange(e.target.value)} />;
    default:
      return (
        <input
          key={String(v ?? "")}
          className="sb-input"
          type={f.type === "date" ? "date" : f.type === "url" ? "url" : "text"}
          aria-label={label}
          defaultValue={typeof v === "string" ? v : ""}
          onBlur={(e) => e.target.value !== (v ?? "") && onChange(e.target.value)}
        />
      );
  }
}

function ImageCell({ value, label, onChange }: { value: unknown; label: string; onChange: (v: string) => void }) {
  const { url } = useMediaSrc(value);
  const input = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="sb-image-cell">
      <button className="sb-media-pick" aria-label={`${label}: upload image`} title="Upload image" onClick={() => input.current?.click()}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" />
        ) : (
          <Icon name="upload" size={16} />
        )}
      </button>
      <input
        key={typeof value === "string" && !value.startsWith("asset:") ? value : ""}
        className="sb-input"
        aria-label={`${label} URL`}
        placeholder="or image URL"
        defaultValue={typeof value === "string" && !value.startsWith("asset:") ? value : ""}
        onBlur={(e) => e.target.value.trim() && onChange(e.target.value.trim())}
      />
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            setErr(null);
            onChange(await uploadAsset(f));
          } catch (x) {
            setErr((x as Error).message);
          }
        }}
      />
      {err && <small className="sb-error">{err}</small>}
    </div>
  );
}

/** Project settings: name, SEO basics, favicon, and a local reset. */
export function SettingsView() {
  const settings = useProject((s) => s.project.settings);
  const updateSettings = useProject((s) => s.updateSettings);
  const resetProject = useProject((s) => s.reset);
  const text = (key: "name" | "siteTitle" | "description", label: string, hint?: string, long?: boolean) => {
    const v = settings[key];
    const common = {
      defaultValue: v,
      onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const next = key === "name" ? e.target.value.trim() : e.target.value;
        // A project always has a name: an emptied one comes back.
        if (key === "name" && !next) e.target.value = v;
        else if (next !== v) updateSettings({ [key]: next });
      },
    };
    return (
      <label className="sb-field">
        <span>{label}</span>
        {long ? <textarea key={v} rows={3} maxLength={300} {...common} /> : <input key={v} {...common} />}
        {hint && <small className="sb-hint">{hint}</small>}
      </label>
    );
  };

  return (
    <div className="sb-view">
      <section className="sb-view-main sb-view-main--narrow">
        <div className="sb-stack" style={{ gap: 28 }}>
          <header className="sb-view-head">
            <h2 className="sb-title" style={{ fontSize: 22 }}>Project settings</h2>
          </header>
          <section className="sb-section">
            <h3 className="sb-section-title">General</h3>
            {text("name", "Project name", "Shown in the editor and the project list.")}
            <label className="sb-field">
              <span>Site language</span>
              <select value={settings.language} onChange={(e) => updateSettings({ language: e.target.value })}>
                <option value="en">English</option>
                <option value="sr">Serbian (Latin)</option>
                <option value="sr-Cyrl">Serbian (Cyrillic)</option>
                <option value="de">German</option>
                <option value="fr">French</option>
                <option value="es">Spanish</option>
                <option value="it">Italian</option>
              </select>
            </label>
          </section>
          <section className="sb-section">
            <h3 className="sb-section-title">Search and sharing</h3>
            {text("siteTitle", "Site title", "Used in the browser tab and search results.")}
            {text("description", "Description", `${settings.description.length}/160 characters recommended.`, true)}
            <MediaField label="Favicon" accept="image" value={settings.favicon} onChange={(v) => updateSettings({ favicon: v })} />
            <SiteSeoSettings />
            <p className="sb-hint">Each page can set its own title, description and share image: open the page and click an empty spot on the canvas.</p>
          </section>
          <section className="sb-section">
            <h3 className="sb-section-title">Cookie consent</h3>
            <ConsentSettings />
          </section>
          <section className="sb-section">
            <h3 className="sb-section-title">Slug preview</h3>
            <p className="sb-hint">
              Project URL name: <code>{slugify(settings.name)}</code>
            </p>
          </section>
          <section className="sb-section sb-danger-zone">
            <h3 className="sb-section-title">Reset</h3>
            <p className="sb-hint">Clears the page that is open, plus the theme, CMS, data connections, saved blocks and settings. The project's name, other pages and uploaded files stay.</p>
            <button
              className="sb-btn sb-btn--danger"
              style={{ alignSelf: "flex-start" }}
              onClick={() => {
                if (!confirm("Reset this project? The open page, theme, CMS, data connections, saved blocks and settings are cleared. This can't be undone.")) return;
                resetProject();
                useEditor.getState().resetPage();
              }}
            >
              Reset project
            </button>
          </section>
        </div>
      </section>
    </div>
  );
}
