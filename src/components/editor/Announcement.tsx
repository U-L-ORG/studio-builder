"use client";

import { ANNOUNCEMENT_CSS, announcementDays, announcementOff, hasAnnouncement, type Announcement } from "@/lib/announcement";
import { siteWords } from "@/lib/words";
import AnnouncementBar from "@/site/AnnouncementBar";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { useUi } from "@/store/ui";
import { DraftText } from "./Inspector";
import { LinkOptions, LinkPicker } from "./LinkPicker";
import { Segmented, Toggle } from "./controls";

/** The bar above the page. On the canvas a click opens its settings; in Preview it works as on the site, and comes back each time. */
export function CanvasAnnouncement({ preview }: { preview: boolean }) {
  const a = useProject((s) => s.project.announcement);
  const language = useProject((s) => s.project.settings.language);
  const readOnly = useEditor((s) => s.readOnly);
  if (!a.enabled || (preview && !hasAnnouncement(a))) return null;
  const words = siteWords(language);
  const bar = (
    <AnnouncementBar
      text={a.text.trim() || "Write your announcement"}
      linkLabel={a.linkLabel.trim()}
      href={a.href.trim()}
      newTab={a.newTab}
      look={a.look}
      close={a.closable ? words.close : undefined}
      name={words.notice}
      {...(preview ? announcementDays(a) : {})}
    />
  );
  return (
    <div style={{ position: "relative" }} onClick={preview ? undefined : (e) => e.stopPropagation()}>
      <style href="sb-announcement" precedence="default">
        {ANNOUNCEMENT_CSS}
      </style>
      {preview ? bar : <div inert>{bar}</div>}
      {!preview && !readOnly && <button className="sb-bar-edit" aria-label="Edit the announcement bar" title="Edit the announcement bar" onClick={() => useUi.getState().setPanel("announcement")} />}
    </div>
  );
}

/** The panel with the bar's settings. */
export function AnnouncementPanel() {
  const a = useProject((s) => s.project.announcement);
  const set = useProject((s) => s.setAnnouncement);
  const text = (key: "text" | "linkLabel", label: string, placeholder: string, hint?: string) => (
    <label className="sb-field">
      <span>{label}</span>
      <DraftText kind={key === "text" ? "textarea" : "text"} value={a[key]} placeholder={placeholder} onChange={(v) => set({ [key]: v })} />
      {hint && <small className="sb-hint">{hint}</small>}
    </label>
  );
  const date = (key: "from" | "until", label: string) => (
    <label className="sb-field">
      <span>{label}</span>
      <input className="sb-input" type="date" value={a[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  );
  const off = announcementOff(a);
  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <h2 className="sb-panel-title">Announcement bar</h2>
      </div>
      <div className="sb-panel-body">
        <div className="sb-stack">
          <Toggle label="Show an announcement bar" hint="One line of news above every page of the site." checked={a.enabled} onChange={(enabled) => set({ enabled })} />
          {a.enabled && (
            <>
              {text("text", "Text", "Free delivery on orders over €50 until Sunday")}
              <div className="sb-field">
                <label className="sb-field">
                  <span>Link (optional)</span>
                  <DraftText kind="text" value={a.href} placeholder="https://… or /page" list="sb-announcement-pages" onChange={(href) => set({ href })} />
                </label>
                <LinkOptions id="sb-announcement-pages" />
                <LinkPicker label="Announcement" value={a.href} onPick={(href) => set({ href })} />
              </div>
              {a.href.trim() && (
                <>
                  {text("linkLabel", "Link words", "Shop now", "Shown after the text. Leave empty to make the whole text the link.")}
                  <Toggle label="Open in a new tab" checked={a.newTab} onChange={(newTab) => set({ newTab })} />
                </>
              )}
              <Segmented label="Colours" value={a.look} options={[{ value: "accent", label: "Accent" }, { value: "dark", label: "Dark" }, { value: "light", label: "Light" }]} onChange={(v) => set({ look: v as Announcement["look"] })} />
              <Toggle label="Visitors can close it" hint="It stays closed for them until you change the text or the link." checked={a.closable} onChange={(closable) => set({ closable })} />
              {date("from", "First day (optional)")}
              {date("until", "Last day (optional)")}
              <p className="sb-hint">{off === "ended" ? "The last day has passed, so visitors no longer see it." : off === "early" ? "Visitors don't see it yet: the first day is still to come." : "With dates, it appears and disappears by itself; no need to publish again."}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
