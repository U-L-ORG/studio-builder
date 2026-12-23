import type { Block, Cell } from "../schema";
import { findBlock, flatten } from "../tree";
import { ABOUT } from "./about";
import { BEFORE, HISTORY, JOBS, VIDEOS } from "./company";
import { CONTACT } from "./contact";
import { COUNTDOWNS } from "./countdowns";
import { CTAS } from "./cta";
import { EVENTS } from "./events";
import { FAQS } from "./faqs";
import { FEATURES } from "./features";
import { FOOTERS } from "./footers";
import { HEADERS } from "./headers";
import { HEROES } from "./heroes";
import { MENUS } from "./menus";
import { NUMBERS } from "./numbers";
import type { LibrarySection, Sector, SectionKind } from "./parts";
import { PRICES } from "./prices";
import { AWARDS, COMPARISONS, LOGOS, PROMISES } from "./proof";
import { SERVICES } from "./services";
import { LISTINGS, PRODUCTS } from "./shop";
import { SHOWPIECES, STRIPS } from "./showpieces";
import { STATEMENTS } from "./statements";
import { STEPS_SECTIONS } from "./steps";
import { TEAMS } from "./teams";
import { TESTIMONIALS } from "./testimonials";
import { GALLERIES, PORTFOLIO } from "./work";

export { SECTORS } from "./parts";
export type { LibrarySection, SectionKind, Sector } from "./parts";

/** What a placed section is called in Layers; links to it are named after this too (/#prices). */
const NAMES: Record<SectionKind, string> = {
  Headers: "Header",
  Heroes: "Hero",
  About: "About",
  Statements: "Statement",
  "How it works": "How it works",
  History: "History",
  Services: "Services",
  Features: "Features",
  Products: "Products",
  "Price lists": "Prices",
  Menus: "Menu",
  Listings: "Listings",
  Events: "Events",
  Countdowns: "Countdown",
  Comparisons: "Comparison",
  Portfolio: "Work",
  Galleries: "Gallery",
  "Before and after": "Before and after",
  Videos: "Video",
  Testimonials: "Reviews",
  Numbers: "Numbers",
  "Client logos": "Clients",
  "Awards and press": "Press",
  Promises: "Promises",
  Teams: "Team",
  Jobs: "Jobs",
  "Calls to action": "Call to action",
  Contact: "Contact",
  FAQs: "FAQ",
  "Scroll showpieces": "Showpiece",
  "Moving strips": "Strip",
  Footers: "Footer",
};

/** The kinds under the headings they are listed by. */
export const KIND_GROUPS: { name: string; kinds: SectionKind[] }[] = [
  { name: "Top of the page", kinds: ["Headers", "Heroes"] },
  { name: "Your story", kinds: ["About", "Statements", "How it works", "History"] },
  { name: "What you offer", kinds: ["Services", "Features", "Products", "Price lists", "Menus", "Listings", "Events", "Countdowns", "Comparisons"] },
  { name: "Your work", kinds: ["Portfolio", "Galleries", "Before and after", "Videos"] },
  { name: "Trust", kinds: ["Testimonials", "Numbers", "Client logos", "Awards and press", "Promises"] },
  { name: "People", kinds: ["Teams", "Jobs"] },
  { name: "Get in touch", kinds: ["Calls to action", "Contact", "FAQs"] },
  { name: "Movement", kinds: ["Scroll showpieces", "Moving strips"] },
  { name: "End of the page", kinds: ["Footers"] },
];

const FLOWS = new Set(["stack", "card", "accordion", "grid", "tabs", "openingHours"]);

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
export const SECTIONS: LibrarySection[] = [
  ...HEADERS, ...HEROES,
  ...ABOUT, ...STATEMENTS, ...STEPS_SECTIONS, ...HISTORY,
  ...SERVICES, ...FEATURES, ...PRODUCTS, ...PRICES, ...MENUS, ...LISTINGS, ...EVENTS, ...COUNTDOWNS, ...COMPARISONS,
  ...PORTFOLIO, ...GALLERIES, ...BEFORE, ...VIDEOS,
  ...TESTIMONIALS, ...NUMBERS, ...LOGOS, ...AWARDS, ...PROMISES,
  ...TEAMS, ...JOBS,
  ...CTAS, ...CONTACT, ...FAQS,
  ...SHOWPIECES, ...STRIPS,
  ...FOOTERS,
].map((s) => ({
  ...s,
  // Menus are all for places that serve food.
  ...(s.kind === "Menus" ? { sectors: ["Restaurant"] as const } : {}),
  build: (): Block => ({ ...(s.kind === "Headers" ? s.build() : breathe(s.build())), name: NAMES[s.kind] }),
}));

export const SECTION_KINDS = KIND_GROUPS.flatMap((g) => g.kinds);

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

/** How a section looks, for filtering: its background and whether it shows pictures. */
export type Look = { ground: "light" | "dark" | "accent"; pictures: boolean };
const PICTURES = new Set(["image", "video", "carousel", "photoGallery", "compare", "story"]);
const looks = new Map<string, Look>();
export function lookOf(s: LibrarySection): Look {
  let look = looks.get(s.id);
  if (!look) {
    const b = s.build();
    const bg = (b.props.style as Record<string, unknown> | undefined)?.bg;
    const waits = (b.props.style as Record<string, unknown> | undefined)?.bgDim !== undefined;
    look = { ground: bg === "theme:dark" ? "dark" : bg === "theme:accent" ? "accent" : "light", pictures: waits || flatten(b).some((c) => PICTURES.has(c.type)) };
    looks.set(s.id, look);
  }
  return look;
}

export type SectionFilter = { q?: string; sector?: Sector | ""; look?: "" | Look["ground"] | "pictures" | "words" };

/** The sections that fit a search, a kind of business and a look. */
export function filterSections({ q = "", sector = "", look = "" }: SectionFilter): LibrarySection[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return SECTIONS.filter((s) => {
    if (sector && !s.sectors?.includes(sector)) return false;
    if (look === "pictures" || look === "words" ? lookOf(s).pictures !== (look === "pictures") : look && lookOf(s).ground !== look) return false;
    const text = `${s.kind} ${s.label} ${s.hint} ${s.sectors?.join(" ") ?? ""}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
