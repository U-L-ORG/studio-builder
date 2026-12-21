"use client";

import { useState } from "react";
import { Dialog } from "@/components/cloud/ui";
import { TEMPLATES, type SiteTemplate } from "@/lib/templates";
import { nameChange } from "@/lib/changes";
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

/** Before templates were tracked: a page with the same name and address as one of a template's pages. */
const looksLikeTemplate = (p: { name: string; route: string }) => TEMPLATES.some((t) => t.pages.some((tp) => tp.route === p.route && tp.name === p.name));

/**
 * Put a template in place of the one used before, so two templates never mix:
 * - the open page takes the template page with the same address (else Home takes the template's
 *   home page), as one undoable step ("Applied the … template" in Recent changes);
 * - pages of the earlier template at the new template's addresses get the new version;
 * - pages of the earlier template that the new one doesn't have are deleted;
 * - pages added by hand stay as they are (a template page at the same address is skipped).
 * Returns the names of the template pages skipped that way.
 */
export async function applyTemplate(t: SiteTemplate, withTheme: boolean, label = `Applied the ${t.kind} template`): Promise<string[]> {
  const routes = new Set(t.pages.map((p) => p.route));
  const list = () => usePages.getState().list;
  const known = useProject.getState().project.settings.templatePages;
  const fromTemplate = (p: { id: string; name: string; route: string }) => p.route === "/" || (known ? known.includes(p.id) : looksLikeTemplate(p));
  const open = useEditor.getState().page;
  // On a page the template has no address for (or one made by hand), the template lands on Home instead.
  const here = routes.has(open.route) && fromTemplate(open) ? open : (list().find((p) => p.route === "/") ?? open);
  const main = t.pages.find((p) => p.route === here.route) ?? t.pages[0];
  if (withTheme) useProject.getState().replaceTheme(t.theme);
  const filled = [here.id];
  const skipped: string[] = [];

  // Pages of the earlier template this template has no page for.
  for (const p of list()) {
    if (p.id !== here.id && p.route !== "/" && !routes.has(p.route) && fromTemplate(p)) await usePages.getState().remove(p.id);
  }
  // The rest of the template: replace the earlier template's page at the same address, else add one.
  for (const tp of t.pages) {
    if (tp === main) continue;
    const at = list().find((p) => p.route === tp.route);
    if (at?.id === here.id) continue;
    if (at && !fromTemplate(at)) {
      skipped.push(tp.name);
    } else if (at) {
      if (await usePages.getState().open(at.id)) useEditor.getState().restoreRoot(tp.build());
      if (at.name !== tp.name) await usePages.getState().update(at.id, tp.name, tp.route);
      filled.push(at.id);
    } else if (await usePages.getState().add(tp.name, tp.build(), tp.route)) {
      filled.push(useEditor.getState().page.id);
    }
  }
  useProject.getState().updateSettings({ templatePages: filled });
  // Last, the page the template lands on, so its undo step is the one left in Recent changes.
  await usePages.getState().open(here.id);
  const ed = useEditor.getState();
  if (ed.page.id === here.id) {
    const before = ed.page.root;
    ed.restoreRoot(main.build());
    const after = useEditor.getState().page.root;
    if (after !== before) nameChange(before, after, label);
  }
  return skipped;
}

/** Opened from the empty-page notice or the top bar: pick a template to replace this page (and add its other pages). */
export function TemplateDialog({ onClose }: { onClose: () => void }) {
  const [picked, setPicked] = useState<string | null>(TEMPLATES[0].id);
  const [withTheme, setWithTheme] = useState(true);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const t = TEMPLATES.find((x) => x.id === picked);
  return (
    <Dialog title="Start from a template" onClose={onClose}>
      <div className="sb-stack sb-tpl-dialog">
        <p className="sb-dialog-text">
          The template replaces the one used before, on this page and its other pages, and adds its own pages. Pages you made yourself stay. You can undo it on this page from Recent changes.
        </p>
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
                setNote(`Done. ${skipped.join(", ")} wasn't added: a page you made yourself already uses that address.`);
                setBusy(false);
              } else onClose();
            }}
          >
            {busy ? "Applying…" : "Use template"}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
