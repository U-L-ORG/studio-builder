"use client";

import { useEffect, useState } from "react";
import { asksForBooking } from "@/lib/booking";
import { asksForMaps } from "@/lib/business";
import { CONSENT_CSS, CONSENT_EVENT, CONSENT_SETTINGS_HREF, consentWords, usedCategories, type ConsentCategory, type ConsentScript } from "@/lib/consent";
import { newId } from "@/lib/tree";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { Toggle } from "./controls";

/** In Preview the banner sits at the bottom of the canvas instead of the window. */
const PREVIEW_CSS = `.sb-consent-preview { position: sticky; bottom: 0; grid-column: 1 / -1; z-index: 30; padding: 0 0 16px; pointer-events: none; }
.sb-consent-preview .site-consent { position: relative; left: auto; right: auto; bottom: auto; pointer-events: auto; }
.sb-consent-preview .site-consent[data-position="corner"] { margin: 0; }`;

function useConsentCss() {
  useEffect(() => {
    if (document.getElementById("sb-site-consent")) return;
    const el = document.createElement("style");
    el.id = "sb-site-consent";
    el.textContent = `${CONSENT_CSS}\n${PREVIEW_CSS}`;
    document.head.appendChild(el);
  }, []);
}

/**
 * The cookie banner as visitors first see it, in Preview (it comes back each time Preview opens).
 * The choice is not stored and the scripts never run in the editor; the export does both.
 */
export function ConsentPreview() {
  useConsentCss();
  const consent = useProject((s) => s.project.consent);
  const language = useProject((s) => s.project.settings.language);
  const [open, setOpen] = useState(true);
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState<Record<ConsentCategory, boolean>>({ analytics: false, marketing: false, external: false });
  const maps = useEditor((s) => asksForMaps([s.page.root], language));
  const booking = useEditor((s) => asksForBooking([s.page.root]));
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.(`a[href="${CONSENT_SETTINGS_HREF}"]`)) return;
      e.preventDefault();
      setChoosing(true);
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  if (!consent.enabled || !open) return null;
  const w = consentWords(consent, language, { maps, booking });
  const kinds = usedCategories(consent, maps || booking);
  // Maps and booking calendars in Preview follow the choice, as on the site.
  const close = (choice: Record<ConsentCategory, boolean>) => {
    setPicked(choice);
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }));
    setOpen(false);
    setChoosing(false);
  };
  return (
    <div className="sb-consent-preview">
      <section className="site-consent" data-position={consent.position} role="dialog" aria-label={w.title}>
        <h2>{w.title}</h2>
        <p>
          {w.text}
          {consent.policyHref.trim() && (
            <>
              {" "}
              <a href={consent.policyHref}>{w.policy}</a>
            </>
          )}
        </p>
        {choosing && (
          <fieldset>
            <label>
              <input type="checkbox" checked disabled />
              <span>{w.necessary}</span>
              <small>{w.necessaryHint}</small>
            </label>
            {kinds.map((k) => (
              <label key={k}>
                <input type="checkbox" checked={picked[k]} onChange={(e) => setPicked({ ...picked, [k]: e.target.checked })} />
                <span>{w[k]}</span>
                <small>{w[`${k}Hint`]}</small>
              </label>
            ))}
          </fieldset>
        )}
        <div className="site-consent-actions">
          <button type="button" onClick={() => close({ analytics: false, marketing: false, external: false })}>
            {w.reject}
          </button>
          <button type="button" onClick={() => close({ analytics: true, marketing: true, external: true })}>
            {w.accept}
          </button>
          {kinds.length > 0 &&
            (choosing ? (
              <button type="button" data-plain onClick={() => close(picked)}>
                {w.save}
              </button>
            ) : (
              <button type="button" data-plain onClick={() => setChoosing(true)}>
                {w.customize}
              </button>
            ))}
        </div>
      </section>
    </div>
  );
}

/** Project settings: turn the banner on, its words, and the scripts that wait for consent. */
export function ConsentSettings() {
  const consent = useProject((s) => s.project.consent);
  const language = useProject((s) => s.project.settings.language);
  const setConsent = useProject((s) => s.setConsent);
  const w = consentWords({ ...consent, title: "", text: "" }, language);
  const put = (i: number, patch: Partial<ConsentScript>) => setConsent({ scripts: consent.scripts.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const text = (key: "title" | "text" | "policyHref", label: string, placeholder: string, long?: boolean) => {
    const common = {
      defaultValue: consent[key],
      placeholder,
      onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => e.target.value.trim() !== consent[key] && setConsent({ [key]: e.target.value.trim() }),
    };
    return (
      <label className="sb-field">
        <span>{label}</span>
        {long ? <textarea key={consent[key]} rows={3} {...common} /> : <input key={consent[key]} {...common} />}
      </label>
    );
  };
  return (
    <>
      <Toggle label="Show a cookie banner" hint="Visitors accept or reject optional cookies; scripts below load only after they allow them." checked={consent.enabled} onChange={(v) => setConsent({ enabled: v })} />
      {consent.enabled && (
        <>
          <label className="sb-field">
            <span>Position</span>
            <select value={consent.position} onChange={(e) => setConsent({ position: e.target.value as "bottom" | "corner" })}>
              <option value="bottom">Across the bottom</option>
              <option value="corner">Bottom-left corner</option>
            </select>
          </label>
          {text("title", "Title", w.title)}
          {text("text", "Text", w.text, true)}
          {text("policyHref", "Privacy policy link", "/privacy")}
          <p className="sb-hint">
            Buttons follow the site language ({w.reject} / {w.accept}). Add a link to <code>{CONSENT_SETTINGS_HREF}</code> in the footer (“{w.settingsLink}”) so visitors can change their choice later. Try the banner in Preview.
          </p>
          <div className="sb-field sb-items">
            <span>Scripts that need consent</span>
            <div className="sb-item-list">
              {consent.scripts.map((s, i) => (
                <div key={s.id} className="sb-item">
                  <div className="sb-item-top">
                    <span>{s.name || `Script ${i + 1}`}</span>
                    <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Remove ${s.name || `script ${i + 1}`}`} onClick={() => setConsent({ scripts: consent.scripts.filter((_, j) => j !== i) })}>
                      ×
                    </button>
                  </div>
                  <label className="sb-field">
                    <span>Name</span>
                    <input key={s.name} defaultValue={s.name} placeholder="Google Analytics" onBlur={(e) => e.target.value !== s.name && put(i, { name: e.target.value })} />
                  </label>
                  <label className="sb-field">
                    <span>Kind</span>
                    <select value={s.category} onChange={(e) => put(i, { category: e.target.value as ConsentCategory })}>
                      <option value="analytics">{w.analytics}</option>
                      <option value="marketing">{w.marketing}</option>
                    </select>
                  </label>
                  <label className="sb-field">
                    <span>Code</span>
                    <textarea key={s.code} className="sb-code" rows={5} spellCheck={false} defaultValue={s.code} placeholder={'<script async src="https://…"></script>'} onBlur={(e) => e.target.value !== s.code && put(i, { code: e.target.value })} />
                  </label>
                </div>
              ))}
            </div>
            <button className="sb-btn" style={{ alignSelf: "flex-start" }} onClick={() => setConsent({ scripts: [...consent.scripts, { id: newId("cs"), name: "", category: "analytics", code: "" }] })}>
              Add script
            </button>
            <small className="sb-hint">Paste the code from Google Analytics, Meta Pixel and so on here, not in an Embed block, so it waits for consent. It never runs in the editor. Visitors can read it, so never paste secret keys.</small>
          </div>
          <button className="sb-link" style={{ alignSelf: "flex-start" }} onClick={() => setConsent({ version: consent.version + 1 })}>
            Ask every visitor again
          </button>
          <small className="sb-hint">Use this after adding a new kind of tracking: earlier choices are forgotten.</small>
        </>
      )}
    </>
  );
}

