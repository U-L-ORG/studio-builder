"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { deleteAsset, formatBytes, uploadAsset, useAssets, useMediaSrc, type AssetMeta } from "@/lib/assets";
import { makeBlock } from "@/lib/blocks";
import { describeChange } from "@/lib/changes";
import { describeTheme } from "@/lib/theme-changes";
import { pageTheme } from "@/lib/page-color";
import { LookSettings } from "./Looks";
import { BRAND_PALETTES, FONTS, FONT_PAIRS, THEME_COLOR_LABELS, contrastRatio, fontStack, googleFontsHref, type ThemeColorKey } from "@/lib/theme";
import { useProject } from "@/store/project";
import { useEditor } from "@/store/editor";
import { useVersions, type Version } from "@/store/versions";
import { useCloud } from "@/components/cloud/context";
import { flatten } from "@/lib/tree";
import { MediaField, NumberField } from "./controls";
import { Icon } from "./icons";
import { addBelowSelection } from "./Library";

/** Uploaded images and videos. Drag one onto the canvas to place it. */
export function AssetsPanel() {
  const cloud = useCloud();
  const assets = useAssets();
  const input = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const upload = async (files: FileList | File[] | null) => {
    if (!files?.length) return;
    setBusy(true);
    const errs: string[] = [];
    for (const f of Array.from(files)) {
      try {
        await uploadAsset(f);
      } catch (e) {
        errs.push((e as Error).message);
      }
    }
    setErrors(errs);
    setBusy(false);
  };

  return (
    <div
      className="sb-panel"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("Files")) e.preventDefault();
      }}
      onDrop={(e) => {
        e.preventDefault();
        upload(e.dataTransfer.files);
      }}
    >
      <div className="sb-panel-head">
        <h2 className="sb-panel-title">Assets</h2>
        <button className="sb-btn" disabled={busy} onClick={() => input.current?.click()}>
          <Icon name="upload" size={14} /> {busy ? "Uploading…" : "Upload images or videos"}
        </button>
        <input ref={input} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => upload(e.target.files)} />
        {errors.map((e) => (
          <small key={e} className="sb-error" role="alert">
            {e}
          </small>
        ))}
      </div>
      <div className="sb-panel-body">
        {assets === null ? (
          <p className="sb-hint">Loading…</p>
        ) : assets.length === 0 ? (
          <div className="sb-empty-slot" style={{ flexDirection: "column", gap: 6 }}>
            <strong style={{ color: "var(--ink)" }}>No files yet</strong>
            <span>Drop images or videos here, or use Upload.</span>
          </div>
        ) : (
          <div className="sb-asset-grid">
            {assets.map((a) => (
              <AssetTile key={a.id} asset={a} />
            ))}
          </div>
        )}
      </div>
      <p className="sb-panel-foot">{cloud ? "Shared with everyone on this project." : "Files are kept in this browser."}</p>
    </div>
  );
}

function AssetTile({ asset: a }: { asset: AssetMeta }) {
  const { url } = useMediaSrc(`asset:${a.id}`);
  const video = a.type.startsWith("video/");
  const build = () => makeBlock(video ? "video" : "image", { props: { ...makeBlock(video ? "video" : "image").props, src: `asset:${a.id}`, alt: "" } });
  const drag = useDraggable({ id: `asset:${a.id}`, data: { kind: "new", build, label: a.name } });
  return (
    <div className="sb-asset">
      <button
        ref={drag.setNodeRef}
        {...drag.listeners}
        {...drag.attributes}
        className="sb-asset-thumb"
        aria-label={`${a.name}. Press Enter to add to the page.`}
        title={`${a.name} · ${formatBytes(a.size)}`}
        onDoubleClick={() => addBelowSelection(build())}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            addBelowSelection(build());
          }
        }}
      >
        {url && !video ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" draggable={false} />
        ) : url && video ? (
          <video src={url} muted />
        ) : (
          <Icon name={video ? "video" : "image"} />
        )}
      </button>
      <div className="sb-asset-meta">
        <span title={a.name}>{a.name}</span>
        <button
          className="sb-icon-btn sb-icon-btn--sm"
          aria-label={`Delete ${a.name}`}
          onClick={() => {
            if (confirm(`Delete “${a.name}”? Blocks using it will show a placeholder. This can't be undone.`)) deleteAsset(a.id);
          }}
        >
          <Icon name="trash" size={14} />
        </button>
      </div>
    </div>
  );
}

/** Site-wide fonts, colours, base size and corners. Every block reads these. */
export function ThemePanel() {
  const theme = useProject((s) => s.project.theme);
  const { setThemeColor, setThemeColors, updateTheme, addSwatch, updateSwatch, removeSwatch } = useProject.getState();
  // As the site is drawn: text that can't be read on a new background is swapped (page-color.ts).
  const drawn = pageTheme(theme);
  const pairs: [ThemeColorKey, ThemeColorKey, string][] = [
    ["text", "background", "Text on page"],
    ["onAccent", "accent", "Button text"],
    ["onDark", "dark", "Text on dark"],
  ];

  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <h2 className="sb-panel-title">Brand kit</h2>
      </div>
      <div className="sb-panel-body sb-stack" style={{ gap: 22 }}>
        <p className="sb-hint" style={{ margin: 0 }}>Set the client&apos;s logo, colours and fonts once. Every block, and the exported site, follows them.</p>
        <section className="sb-section">
          <h3 className="sb-section-title">Logo</h3>
          <label className="sb-field">
            <span>Brand name</span>
            <input
              key={theme.brandName}
              className="sb-input"
              defaultValue={theme.brandName}
              placeholder="Shown when there is no logo image"
              onBlur={(e) => e.target.value.trim() !== theme.brandName && updateTheme({ brandName: e.target.value.trim() })}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            />
          </label>
          <MediaField label="Logo" accept="image" value={theme.logo} onChange={(v) => updateTheme({ logo: v })} />
          <MediaField label="Logo for dark backgrounds (optional)" accept="image" value={theme.logoDark} onChange={(v) => updateTheme({ logoDark: v })} />
          <p className="sb-hint">Add a Logo block to show it. Navigation and footer sections already use it.</p>
        </section>

        <section className="sb-section">
          <h3 className="sb-section-title">Colour sets</h3>
          <div className="sb-brand-palettes">
            {BRAND_PALETTES.map((p) => {
              const on = (Object.keys(p.colors) as ThemeColorKey[]).every((k) => p.colors[k].toLowerCase() === theme.colors[k]?.toLowerCase());
              return (
                <button key={p.name} type="button" className="sb-brand-palette" aria-pressed={on} title={p.name} onClick={() => setThemeColors(p.colors)}>
                  <span className="sb-brand-palette-chips" style={{ background: p.colors.background }}>
                    {(["accent", "text", "surface", "dark"] as const).map((k) => (
                      <i key={k} style={{ background: p.colors[k] }} />
                    ))}
                  </span>
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="sb-section">
          <h3 className="sb-section-title">Font pairs</h3>
          {googleFontsHref(FONT_PAIRS.flatMap((f) => [f.heading, f.body])) && <link rel="stylesheet" href={googleFontsHref(FONT_PAIRS.flatMap((f) => [f.heading, f.body]))!} />}
          <div className="sb-brand-fonts">
            {FONT_PAIRS.map((f) => (
              <button
                key={f.heading + f.body}
                type="button"
                className="sb-brand-font"
                aria-pressed={theme.headingFont === f.heading && theme.bodyFont === f.body}
                onClick={() => updateTheme({ headingFont: f.heading, bodyFont: f.body })}
              >
                <b style={{ fontFamily: fontStack(f.heading, "Inter") }}>{f.heading}</b>
                <span style={{ fontFamily: fontStack(f.body, "Inter") }}>with {f.body}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="sb-section">
          <h3 className="sb-section-title">Fonts</h3>
          {(["headingFont", "bodyFont"] as const).map((k) => (
            <label key={k} className="sb-field">
              <span>{k === "headingFont" ? "Headings" : "Body text"}</span>
              <select value={theme[k]} onChange={(e) => updateTheme({ [k]: e.target.value })}>
                {(["Sans", "Serif", "Display", "Mono"] as const).map((kind) => (
                  <optgroup key={kind} label={kind}>
                    {FONTS.filter((f) => f.kind === kind).map((f) => (
                      <option key={f.name} value={f.name}>
                        {f.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
          ))}
          <div className="sb-row2">
            <NumberField label="Base text size" unit="px" min={12} max={24} value={theme.baseSize} onChange={(v) => v && updateTheme({ baseSize: v })} />
            <NumberField label="Corner radius" unit="px" min={0} max={40} value={theme.radius} onChange={(v) => v !== undefined && updateTheme({ radius: v })} />
          </div>
        </section>

        <section className="sb-section">
          <h3 className="sb-section-title">Colours</h3>
          {(Object.keys(theme.colors) as ThemeColorKey[]).map((k) => (
            <ColorRow key={k} label={THEME_COLOR_LABELS[k]} value={theme.colors[k]} onChange={(v) => setThemeColor(k, v)} />
          ))}
          {drawn.flippedFrom && <p className="sb-hint">The text, muted text and surface colours are switched so they can be read on this background. Pick a text colour to use your own.</p>}
          <div className="sb-contrast">
            {pairs.map(([fg, bg, name]) => {
              const r = contrastRatio(drawn.colors[fg], drawn.colors[bg]);
              const ok = r !== null && r >= 4.5;
              return (
                <div key={name} className="sb-contrast-row" data-ok={ok || undefined}>
                  <span className="sb-contrast-chip" style={{ background: drawn.colors[bg], color: drawn.colors[fg] }}>
                    Aa
                  </span>
                  <span>{name}</span>
                  <span className="sb-contrast-val">{r ? `${r.toFixed(1)}:1 ${ok ? "pass" : "low"}` : "n/a"}</span>
                </div>
              );
            })}
          </div>
        </section>

        <LookSettings Row={ColorRow} />

        <section className="sb-section">
          <h3 className="sb-section-title">Saved swatches</h3>
          {theme.swatches.length === 0 && <p className="sb-hint">Add brand colours here; they appear in every colour picker.</p>}
          {theme.swatches.map((s) => (
            <div key={s.id} className="sb-swatch-row">
              <input type="color" aria-label={`${s.name} colour`} value={/^#[0-9a-f]{6}$/i.test(s.value) ? s.value : "#000000"} onChange={(e) => updateSwatch(s.id, { value: e.target.value })} />
              <input
                className="sb-input"
                aria-label="Swatch name"
                key={s.name}
                defaultValue={s.name}
                onBlur={(e) => e.target.value.trim() && updateSwatch(s.id, { name: e.target.value.trim() })}
              />
              <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Remove ${s.name}`} onClick={() => removeSwatch(s.id)}>
                <Icon name="trash" size={14} />
              </button>
            </div>
          ))}
          <button className="sb-btn sb-btn--sm" style={{ alignSelf: "flex-start" }} onClick={() => addSwatch(theme.colors.accent)}>
            <Icon name="plus" size={14} /> Add swatch
          </button>
        </section>
      </div>
    </div>
  );
}

function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="sb-swatch-row">
      <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)} aria-label={label} />
      <span style={{ flex: 1, fontSize: 13 }}>{label}</span>
      <input
        key={value}
        className="sb-hex"
        aria-label={`${label} hex`}
        defaultValue={value}
        onBlur={(e) => {
          const t = e.target.value.trim();
          if (/^#?[0-9a-f]{6}$/i.test(t)) onChange(t.startsWith("#") ? t : `#${t}`);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
    </label>
  );
}

const when = (at: number) => {
  const d = new Date(at);
  const today = new Date().toDateString() === d.toDateString();
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return today ? `Today ${time}` : `${d.toLocaleDateString([], { day: "numeric", month: "short" })} ${time}`;
};

/**
 * Every undo step of this page (and the Brand kit) since it was opened, newest first, each described in a few words.
 * Click a row to jump straight back (or forward again) to that point; the steps in between stay redoable.
 */
function RecentChanges() {
  const past = useEditor((s) => s.past);
  const future = useEditor((s) => s.future);
  const root = useEditor((s) => s.page.root);
  const theme = useProject((s) => s.project.theme);
  const jump = useEditor((s) => s.jump);
  const rows = useMemo(() => {
    const all = [...past, { root, theme }, ...future];
    // Row i is the change that produced state i (state 0 is how the page was when it opened).
    return all.slice(1).map((after, i) => ({ state: i + 1, text: all[i].root === after.root ? describeTheme(all[i].theme, after.theme) : describeChange(all[i].root, after.root) }));
  }, [past, root, theme, future]);
  const now = past.length;
  if (!rows.length) return <p className="sb-hint">Changes you make to this page and the Brand kit appear here. Click one to go back to that point.</p>;
  return (
    <section className="sb-section" style={{ gap: 6 }}>
      <h3 className="sb-section-title">Recent changes</h3>
      <ol className="sb-changes">
        {[...rows].reverse().map((r) => (
          <li key={r.state}>
            <button type="button" className="sb-change" data-undone={r.state > now || undefined} aria-current={r.state === now ? "step" : undefined} onClick={() => jump(r.state - now)}>
              <span className="sb-change-dot" aria-hidden="true" />
              <span className="sb-change-text">{r.text}</span>
              {r.state === now && <span className="sb-change-tag">Now</span>}
              {r.state > now && <span className="sb-change-tag">Undone</span>}
            </button>
          </li>
        ))}
        <li>
          <button type="button" className="sb-change" aria-current={now === 0 ? "step" : undefined} onClick={() => jump(-now)}>
            <span className="sb-change-dot" aria-hidden="true" />
            <span className="sb-change-text">Opened the page</span>
            {now === 0 && <span className="sb-change-tag">Now</span>}
          </button>
        </li>
      </ol>
    </section>
  );
}

/** Version history: save named versions, see autosaved ones, restore any of them. */
export function HistoryPanel() {
  const cloud = useCloud();
  const versions = useVersions((s) => s.versions);
  const error = useVersions((s) => s.error);
  const { load, save, remove, rename } = useVersions.getState();
  const [name, setName] = useState("");
  const [restored, setRestored] = useState<string | null>(null);
  const loaded = useVersions((s) => s.loaded);
  // Opening another page starts its own list.
  useEffect(() => {
    if (!loaded) load();
    setRestored(null);
  }, [loaded, load]);

  const restore = (v: Version) => {
    const { page, restoreRoot } = useEditor.getState();
    // Keep the current page as a version first, so restoring never loses work.
    save(`Before restoring “${v.label || "Autosave"}”`, page.root);
    restoreRoot(v.root);
    setRestored(`Restored ${v.label ? `“${v.label}”` : `the autosave from ${when(v.at)}`}. Undo (⌘Z) goes back.`);
  };

  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <h2 className="sb-panel-title">History</h2>
        <form
          className="sb-stack"
          style={{ gap: 8 }}
          onSubmit={(e) => {
            e.preventDefault();
            save(name, useEditor.getState().page.root);
            setName("");
          }}
        >
          <label className="sb-field">
            <span>Version name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Before client review" />
          </label>
          <button className="sb-btn sb-btn--primary" type="submit">
            Save this version
          </button>
        </form>
        {error && <p className="sb-error">{error}</p>}
        {restored && (
          <p className="sb-hint" role="status">
            {restored}
          </p>
        )}
      </div>
      <div className="sb-panel-body">
        <RecentChanges />
        <h3 className="sb-section-title" style={{ margin: "18px 0 8px" }}>
          Saved versions
        </h3>
        {versions.length === 0 ? (
          <p className="sb-hint">No versions yet. While you work, a version is saved automatically every few minutes; name one above to keep it.</p>
        ) : (
          <ol className="sb-version-list">
            {versions.map((v) => (
              <li key={v.id} className="sb-version" data-auto={v.auto || undefined}>
                <div className="sb-version-meta">
                  {v.auto ? (
                    <strong>Autosave</strong>
                  ) : (
                    <input
                      key={v.label}
                      className="sb-version-name"
                      aria-label="Version name"
                      defaultValue={v.label}
                      onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== v.label && rename(v.id, e.target.value.trim())}
                    />
                  )}
                  <small>
                    {when(v.at)} · {flatten(v.root).length - 1} blocks
                  </small>
                </div>
                <div className="sb-version-actions">
                  <button className="sb-btn sb-btn--sm" onClick={() => restore(v)}>
                    Restore
                  </button>
                  <button
                    className="sb-icon-btn sb-icon-btn--sm"
                    aria-label="Delete version"
                    title="Delete"
                    onClick={() => {
                      if (confirm("Delete this version? This can't be undone.")) remove(v.id);
                    }}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
      <p className="sb-panel-foot">{cloud ? "Shared with everyone on this project." : "Kept in this browser."} Autosaves keep the latest 20; named versions stay until you delete them.</p>
    </div>
  );
}
