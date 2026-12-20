"use client";

import { pageName } from "@/lib/pages";
import { SEO_LIMITS, defaultTitle, pageSeo, pageSeoFields, siteOrigin } from "@/lib/seo";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { MediaField, Toggle } from "./controls";

/** A text box that saves when it loses focus, with a character count against the length search engines show. */
function SeoText({ label, value, placeholder, limit, long, disabled, onSave }: { label: string; value: string; placeholder: string; limit: number; long?: boolean; disabled?: boolean; onSave: (v: string) => void }) {
  const common = {
    defaultValue: value,
    placeholder,
    disabled,
    maxLength: limit * 2,
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => e.target.value.trim() !== value && onSave(e.target.value.trim()),
  };
  const shown = value || placeholder;
  return (
    <label className="sb-field">
      <span>{label}</span>
      {long ? <textarea key={value} rows={3} {...common} /> : <input key={value} {...common} />}
      <small className={shown.length > limit ? "sb-error" : "sb-hint"}>
        {shown.length}/{limit} characters{shown.length > limit ? ": search results cut it off" : ""}
        {!value && placeholder ? " (from the site settings)" : ""}
      </small>
    </label>
  );
}

/** How the page may look in search results. */
function SearchPreview({ url, title, description }: { url: string; title: string; description: string }) {
  const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
  return (
    <div className="sb-serp" aria-label="Search result preview">
      <span className="sb-serp-url">{url}</span>
      <span className="sb-serp-title">{cut(title || "Untitled page", SEO_LIMITS.title)}</span>
      <span className="sb-serp-desc">{description ? cut(description, SEO_LIMITS.description) : "No description: search engines pick text from the page."}</span>
    </div>
  );
}

/** Shown with nothing selected: the open page's title, description, share image and listing. */
export function PageSeoSettings() {
  const page = useEditor((s) => s.page);
  const readOnly = useEditor((s) => s.readOnly);
  const updateProps = useEditor((s) => s.updateProps);
  const settings = useProject((s) => s.project.settings);
  const own = pageSeoFields(page.root);
  const seo = pageSeo(page, pageName(page), settings);
  const origin = siteOrigin(settings.siteUrl);
  const set = (patch: Record<string, unknown>) => updateProps(page.root.id, patch);
  const host = (origin ?? "https://your-domain.com").replace(/^https?:\/\//, "");
  return (
    <section className="sb-section" style={{ marginTop: 20 }}>
      <h3 className="sb-section-title">Search and sharing</h3>
      <SearchPreview url={`${host}${page.route === "/" ? "" : page.route}`} title={seo.title} description={seo.description} />
      <SeoText
        label="Page title"
        value={own.title}
        placeholder={defaultTitle(page.route, pageName(page), settings)}
        limit={SEO_LIMITS.title}
        disabled={readOnly}
        onSave={(v) => set({ seoTitle: v || undefined })}
      />
      <SeoText
        label="Description"
        value={own.description}
        placeholder={settings.description.trim()}
        limit={SEO_LIMITS.description}
        long
        disabled={readOnly}
        onSave={(v) => set({ seoDescription: v || undefined })}
      />
      <MediaField label="Share image" accept="image" value={own.image} disabled={readOnly} onChange={(v) => set({ shareImage: v || undefined })} />
      <p className="sb-hint">
        {own.image ? "Shown when this page is shared in chats and social posts. 1200 × 630 works best." : settings.shareImage ? "Uses the site's share image. Pick one to use a different image for this page." : "Shown when this page is shared in chats and social posts. 1200 × 630 works best."}
      </p>
      <Toggle
        label="Hide from search engines"
        hint={settings.noindex ? "The whole site is hidden in Settings." : "Visitors can still open it from a link."}
        checked={own.noindex || settings.noindex}
        disabled={readOnly || settings.noindex}
        onChange={(v) => set({ noindex: v || undefined })}
      />
    </section>
  );
}

/** Site-wide part, in Project settings: address, share image, and hiding the whole site. */
export function SiteSeoSettings() {
  const settings = useProject((s) => s.project.settings);
  const updateSettings = useProject((s) => s.updateSettings);
  const origin = siteOrigin(settings.siteUrl);
  const typed = settings.siteUrl.trim();
  return (
    <>
      <label className="sb-field">
        <span>Site address</span>
        <input
          key={settings.siteUrl}
          defaultValue={settings.siteUrl}
          placeholder="https://example.com"
          inputMode="url"
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v === typed) return;
            updateSettings({ siteUrl: siteOrigin(v) ?? v });
          }}
        />
        {typed && !origin ? (
          <small className="sb-error">That isn&apos;t a web address. Use the domain the site is published on, such as https://example.com.</small>
        ) : (
          <small className="sb-hint">The domain the site is published on. Used for share links, the sitemap and search engines.</small>
        )}
      </label>
      <MediaField label="Share image" accept="image" value={settings.shareImage} onChange={(v) => updateSettings({ shareImage: v })} />
      <small className="sb-hint">Shown when a page is shared in chats and social posts, unless the page has its own. 1200 × 630 works best.</small>
      <Toggle
        label="Hide the whole site from search engines"
        hint="For a site that isn't ready yet. Turn it off before launch."
        checked={settings.noindex}
        onChange={(v) => updateSettings({ noindex: v })}
      />
    </>
  );
}
