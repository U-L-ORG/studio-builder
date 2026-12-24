"use client";

import { useCallback, useMemo } from "react";
import type { Block } from "@/lib/schema";
import { mediaUrl } from "@/lib/assets";
import { PAGES, SEARCH_CSS, searchEntries, searchSettings, searchStyle, skipped } from "@/lib/site-search";
import SiteSearch, { SearchButton } from "@/site/SiteSearch";
import type { Entry } from "@/site/search";
import { usePages } from "@/store/pages";
import { useProject, useSite } from "@/store/project";
import { Css } from "./Business";
import { coverFrame } from "./MobileMenu";

/** What visitors would find if the site went online now. */
async function load(): Promise<Entry[]> {
  const { pages } = await usePages.getState().loadAll();
  const entries = searchEntries(pages, useProject.getState().project, { picture: (src) => src });
  return Promise.all(entries.map(async (e) => (e.picture ? { ...e, picture: (await mediaUrl(e.picture).catch(() => null)) ?? undefined } : e)));
}

/** The search on the canvas, where it stands still, and in Preview, where it works. */
export function SiteSearchBlock({ b, editable }: { b: Block; editable: boolean }) {
  const project = useSite((p) => p);
  const settings = useMemo(() => searchSettings(b, project), [b, project]);
  const style = searchStyle(b, project.theme);
  const read = useCallback(load, []);
  return (
    <>
      {editable ? (
        <div inert style={{ display: "contents", pointerEvents: "none" }}>
          <SearchButton {...settings} className="sb-site-button" style={style} />
        </div>
      ) : (
        <SiteSearch {...settings} className="sb-site-button" style={style} load={read} jump={false} onShow={coverFrame} />
      )}
      <Css name="site-search" css={SEARCH_CSS} />
    </>
  );
}

/** What a search looks through: the pages, and each CMS collection. */
export function SearchSources({ b, disabled, onChange }: { b: Block; disabled: boolean; onChange: (v: string[]) => void }) {
  const collections = useProject((s) => s.project.collections);
  const off = skipped(b);
  return (
    <div className="sb-field sb-items" role="group" aria-label="Looks through">
      <span>Looks through</span>
      {[{ id: PAGES, name: "Pages" }, ...collections].map((c) => (
        <label key={c.id} className="sb-check">
          <input type="checkbox" checked={!off.includes(c.id)} disabled={disabled} onChange={(e) => onChange(e.target.checked ? off.filter((x) => x !== c.id) : [...off, c.id])} />
          {c.name}
        </label>
      ))}
      <small className="sb-hint">Drafts, pages with a password and pages hidden from search engines are never found.</small>
    </div>
  );
}
