"use client";

import { useEffect, useMemo } from "react";
import type { Block } from "@/lib/schema";
import { cleanAnchor, sectionAnchors, siteLink, type Anchor } from "@/lib/anchors";
import { routeParam } from "@/lib/data/app";
import { pageName, type PageMeta } from "@/lib/pages";
import { useEditor } from "@/store/editor";
import { usePages } from "@/store/pages";

/** Link fields offer the site's pages and their sections (see lib/anchors.ts). */

type Target = { page: PageMeta; open: boolean; sections: Anchor[] };

function useLinkTargets(): Target[] {
  const list = usePages((s) => s.list);
  const others = usePages((s) => s.sections);
  const openId = useEditor((s) => s.page.id);
  const root = useEditor((s) => s.page.root);
  useEffect(() => void usePages.getState().loadSections(), [openId, list]);
  const here = useMemo(() => [...sectionAnchors(root).values()], [root]);
  return useMemo(
    () =>
      list
        // A page that shows one row or item has no single address; its own sections can still be linked on it.
        .filter((page) => page.id === openId || !routeParam(page.route))
        .map((page) => ({ page, open: page.id === openId, sections: page.id === openId ? here : (others[page.id] ?? []) })),
    [list, others, openId, here],
  );
}

/** The full address also on the page itself, so a menu copied to another page keeps working. */
const hrefOf = (t: Target, a?: Anchor) => (routeParam(t.page.route) ? `#${a?.name ?? "top"}` : `${t.page.route}${a ? `#${a.name}` : ""}`);

/** A section that is linked to keeps its name, whatever its heading says later. */
export function keepAnchor(href: string) {
  const l = siteLink(href);
  const { page, updateProps } = useEditor.getState();
  if (!l?.hash || (l.path !== "" && l.path !== page.route)) return;
  for (const a of sectionAnchors(page.root).values()) if (a.name === l.hash && !a.own) return updateProps(a.id, { anchor: a.name });
}

/** Suggestions for a link's text box. */
export function LinkOptions({ id }: { id: string }) {
  const targets = useLinkTargets();
  return (
    <datalist id={id}>
      {targets.flatMap((t) => [
        <option key={t.page.id} value={hrefOf(t)}>
          {pageName(t.page)}
        </option>,
        ...t.sections.map((a) => (
          <option key={`${t.page.id}:${a.id}`} value={hrefOf(t, a)}>
            {pageName(t.page)} › {a.label}
          </option>
        )),
      ])}
    </datalist>
  );
}

/** Pick a page, or a section of a page, instead of typing its address. */
export function LinkPicker({ label, value, disabled, onPick }: { label: string; value: string; disabled?: boolean; onPick: (href: string) => void }) {
  const targets = useLinkTargets();
  // "#team" and "/about#team" are the same place on About.
  const l = siteLink(value);
  const same = (href: string) => {
    const o = siteLink(href);
    return !!l && !!o && !!(l.path || l.hash) && (l.path || here) === (o.path || here) && l.hash === o.hash;
  };
  const here = targets.find((t) => t.open)?.page.route ?? "";
  const hrefs = targets.flatMap((t) => [hrefOf(t), ...t.sections.map((a) => hrefOf(t, a))]);
  return (
    <select
      aria-label={`${label}: pick a page or section`}
      value={hrefs.find(same) ?? ""}
      disabled={disabled}
      onChange={(e) => {
        if (!e.target.value) return;
        keepAnchor(e.target.value);
        onPick(e.target.value);
      }}
    >
      <option value="">Pick a page or section</option>
      {targets.map((t) => (
        <optgroup key={t.page.id} label={`${pageName(t.page)}${t.open ? " (this page)" : ""}`}>
          <option value={hrefOf(t)}>{pageName(t.page)}, top of the page</option>
          {t.sections.map((a) => (
            <option key={a.id} value={hrefOf(t, a)}>
              {pageName(t.page)} › {a.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

/** A section's name in links. */
export function AnchorField({ b }: { b: Block }) {
  const route = useEditor((s) => s.page.route);
  const root = useEditor((s) => s.page.root);
  const a = useMemo(() => sectionAnchors(root).get(b.id), [root, b.id]);
  if (!a) return null;
  const own = typeof b.props.anchor === "string" ? b.props.anchor : "";
  const save = (v: string) => {
    if (cleanAnchor(v) !== cleanAnchor(own)) useEditor.getState().setAnchor(b.id, v);
  };
  return (
    <label className="sb-field">
      <span>Name in links</span>
      <input
        key={`${b.id}:${own}`}
        defaultValue={own}
        placeholder={a.name}
        disabled={!!b.locked}
        onBlur={(e) => {
          save(e.target.value);
          e.target.value = cleanAnchor(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
      <small className="sb-hint">
        Links to <strong>{routeParam(route) ? "" : route}#{a.name}</strong> scroll here. Pick this section in any button, menu or text link.
        {own && a.name !== own ? ` Another section is already called ${own}.` : ""}
      </small>
    </label>
  );
}
