import type { Block, Cell } from "../schema";
import { findBlock, flatten } from "../tree";
import { FAQS } from "./faqs";
import { FOOTERS } from "./footers";
import { HEADERS } from "./headers";
import { HEROES } from "./heroes";
import { MENUS } from "./menus";
import type { LibrarySection, SectionKind } from "./parts";
import { PRICES } from "./prices";
import { TEAMS } from "./teams";
import { TESTIMONIALS } from "./testimonials";

export type { LibrarySection, SectionKind } from "./parts";

/** What a placed section is called in Layers; links to it are named after this too (/#prices). */
const NAMES: Record<SectionKind, string> = {
  Headers: "Header",
  Heroes: "Hero",
  "Price lists": "Prices",
  Menus: "Menu",
  Testimonials: "Reviews",
  Teams: "Team",
  FAQs: "FAQ",
  Footers: "Footer",
};

const FLOWS = new Set(["stack", "card", "accordion"]);

/**
 * Finishing touches on phones, where blocks sit in tight rows: a free row between a title and a list or
 * card right under it, and one under the last block, so a coloured band doesn't end on its button.
 */
function breathe(section: Block): Block {
  let children = section.children;
  const at = (b: Block): Cell => b.place!.mobile!;
  for (const title of section.children.filter((b) => b.type === "heading" && ["h1", "h2"].includes(String(b.props.level)))) {
    const t = at(children.find((b) => b.id === title.id)!);
    const below = t.row + t.h;
    if (!children.some((b) => FLOWS.has(b.type) && at(b).row === below)) continue;
    children = children.map((b) => (at(b).row < below ? b : { ...b, place: { ...b.place, mobile: { ...at(b), row: at(b).row + 1 } } }));
  }
  const bottom = Math.max(...children.map((b) => at(b).row + at(b).h - 1));
  return { ...section, children, props: { ...section.props, mobileRows: bottom + 1 } };
}

/** The brand kit's name in place of "Your brand" and "Your company" (light markup in it is escaped). */
export function withBrand(b: Block, name: string): Block {
  const brand = name.trim().replace(/[\\*_[\]]/g, "\\$&");
  if (!brand) return b;
  const text = b.props.text;
  const named = typeof text === "string" ? text.replace(/Your (brand|company)/g, () => brand) : text;
  return { ...b, props: named === text ? b.props : { ...b.props, text: named }, children: b.children.map((c) => withBrand(c, name)) };
}

/**
 * Ready-made sections: several designs per kind, built from the same blocks as the templates, so
 * they stay editable, take the site's brand kit and export like any section. Each `build` returns a fresh tree.
 */
export const SECTIONS: LibrarySection[] = [...HEADERS, ...HEROES, ...PRICES, ...MENUS, ...TESTIMONIALS, ...TEAMS, ...FAQS, ...FOOTERS].map((s) => ({
  ...s,
  build: (): Block => ({ ...(s.kind === "Headers" ? s.build() : breathe(s.build())), name: NAMES[s.kind] }),
}));

export const SECTION_KINDS = Object.keys(NAMES) as SectionKind[];

/** A page's footer: named so, or (in templates) the band with the copyright or privacy line. */
const isFooter = (b: Block) => b.name === "Footer" || flatten(b).some((c) => c.type === "text" && /©|\bPrivacy\b/.test(String(c.props.text ?? "")));

/** Where a ready-made section goes: headers on top, footers last, the rest below the selection but above the footer. */
export function sectionIndex(page: Block, kind: SectionKind, selected: string | undefined): number {
  const all = page.children;
  if (kind === "Headers") return 0;
  if (kind === "Footers") return all.length;
  const at = selected ? all.findIndex((c) => !!findBlock(c, selected)) : -1;
  const end = all.length && isFooter(all[all.length - 1]) ? all.length - 1 : all.length;
  return at < 0 ? end : Math.min(at + 1, end);
}
