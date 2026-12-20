"use client";

import { useState } from "react";
import { Dialog } from "@/components/cloud/ui";
import { TEMPLATES, type SiteTemplate } from "@/lib/templates";
import { fontStack, googleFontsHref } from "@/lib/theme";
import { useEditor } from "@/store/editor";
import { usePages } from "@/store/pages";
import { useProject } from "@/store/project";

/** A small poster of a template in its own colours and fonts. */
function TemplatePoster({ t }: { t: SiteTemplate }) {
  const c = t.theme.colors;
  return (
    <span className="sb-tpl-poster" style={{ background: c.background, color: c.text, fontFamily: fontStack(t.theme.bodyFont, "Inter") }} aria-hidden="true">
      <span className="sb-tpl-bar">
        <b style={{ fontFamily: fontStack(t.theme.headingFont, "Inter") }}>{t.name}</b>
        <i style={{ background: c.accent }} />
      </span>
      <span className="sb-tpl-title" style={{ fontFamily: fontStack(t.theme.headingFont, "Inter") }}>
        {t.kind}
      </span>
      <span className="sb-tpl-swatches">
        {[c.surface, c.accent, c.dark, c.muted].map((v, i) => (
          <i key={i} style={{ background: v }} />
        ))}
      </span>
    </span>
  );
}

/** The template cards. `picked` is highlighted; "blank" is offered when `blank` is set. */
export function TemplateGallery({ picked, onPick, blank }: { picked: string | null; onPick: (id: string | null) => void; blank?: boolean }) {
  const href = googleFontsHref(TEMPLATES.flatMap((t) => [t.theme.headingFont, t.theme.bodyFont]));
  return (
    <div className="sb-tpl-grid" role="radiogroup" aria-label="Templates">
      {href && <link rel="stylesheet" href={href} />}
      {blank && (
        <button type="button" role="radio" aria-checked={picked === null} className="sb-tpl-card" onClick={() => onPick(null)}>
          <span className="sb-tpl-poster sb-tpl-poster--blank" aria-hidden="true">
            Blank
          </span>
          <span className="sb-tpl-name">Blank page</span>
          <span className="sb-tpl-hint">Start from an empty canvas.</span>
        </button>
      )}
      {TEMPLATES.map((t) => (
        <button type="button" role="radio" aria-checked={picked === t.id} key={t.id} className="sb-tpl-card" onClick={() => onPick(t.id)}>
          <TemplatePoster t={t} />
          <span className="sb-tpl-name">
            {t.kind} <small>· {t.pages.length} pages</small>
          </span>
          <span className="sb-tpl-hint">{t.hint}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Fill the open page from a template and add its other pages (skipping addresses already in use).
 * The open page takes the template page with the same address, else the template's home page.
 */
export async function applyTemplate(t: SiteTemplate, withTheme: boolean): Promise<string[]> {
  const ed = useEditor.getState();
  const here = ed.page;
  const pages = usePages.getState();
  if (withTheme) useProject.getState().replaceTheme(t.theme);
  const main = t.pages.find((p) => p.route === here.route) ?? t.pages[0];
  ed.restoreRoot(main.build());
  const taken = new Set(pages.list.map((p) => p.route));
  const skipped: string[] = [];
  for (const p of t.pages) {
    if (p === main) continue;
    if (taken.has(p.route)) {
      skipped.push(p.name);
      continue;
    }
    await usePages.getState().add(p.name, p.build(), p.route);
  }
  await usePages.getState().open(here.id);
  return skipped;
}

/** Opened from the empty-page notice: pick a template and fill this page (and add its other pages). */
export function TemplateDialog({ onClose }: { onClose: () => void }) {
  const [picked, setPicked] = useState<string | null>(TEMPLATES[0].id);
  const [withTheme, setWithTheme] = useState(true);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const t = TEMPLATES.find((x) => x.id === picked);
  return (
    <Dialog title="Start from a template" onClose={onClose}>
      <div className="sb-stack sb-tpl-dialog">
        <p className="sb-dialog-text">The template fills this page and adds its other pages. Everything stays editable like any other blocks.</p>
        <TemplateGallery picked={picked} onPick={setPicked} />
        <label className="sb-check">
          <input type="checkbox" checked={withTheme} onChange={(e) => setWithTheme(e.target.checked)} />
          <span>Use its colours and fonts for the whole site</span>
        </label>
        {note && (
          <p className="sb-hint" role="status">
            {note}
          </p>
        )}
        <div className="sb-dialog-foot">
          <button type="button" className="sb-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="sb-btn sb-btn--primary"
            disabled={!t || busy}
            onClick={async () => {
              if (!t) return;
              setBusy(true);
              const skipped = await applyTemplate(t, withTheme);
              if (skipped.length) {
                setNote(`Done. ${skipped.join(", ")} already had a page at that address, so it was left as it was.`);
                setBusy(false);
              } else onClose();
            }}
          >
            {busy ? "Adding…" : "Use template"}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
