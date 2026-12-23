import type { FilterSettings } from "@/site/Filter";
import type { PropField } from "./blocks";
import type { Block } from "./schema";
import { siteWords } from "./words";

/**
 * Filters for visitors: buttons above a list that narrow it to one category. Three blocks have them:
 * a Collection list (by one of the collection's fields), a Grid (props.category on each block inside it)
 * and a Photo gallery (a category per photo). site/Filter draws the buttons in the editor and the export.
 */

/** Settings that come after a block's own way to turn the filter on. */
export const filterFields: PropField[] = [
  { key: "filterLook", label: "Filter look", kind: "select", options: ["buttons", "words"], labels: ["Buttons", "Underlined"] },
  { key: "filterAlign", label: "Filter place", kind: "select", options: ["start", "center", "end"], labels: ["Left", "Centre", "Right"] },
  { key: "filterAll", label: "Button that shows everything", kind: "text", placeholder: "“All”, in the site's language" },
];

/** Settings that only matter once the filter is on. */
export const isFilterOption = (key: string) => key === "categories" || filterFields.some((f) => f.key === key);

/** Whether visitors can filter this block. */
export const isFiltered = (b: Block): boolean => (b.type === "collection" ? !!b.props.filterField : (b.type === "grid" || b.type === "photoGallery") && !!b.props.filter);

const text = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
/** The categories typed on a block inside a filtered grid. */
export const categoryOf = (b: Block): string => text(b.props.category);

export function filterSettings(b: Block, language: string): FilterSettings {
  const words = siteWords(language);
  return {
    all: text(b.props.filterAll).trim() || words.all,
    label: words.filter,
    look: b.props.filterLook === "words" ? "words" : "buttons",
    align: b.props.filterAlign === "center" ? "center" : b.props.filterAlign === "end" ? "end" : "start",
  };
}

export const FILTER_CSS = `.ft-bar {
  grid-column: 1 / -1;
  justify-self: stretch;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 0 24px;
  font-family: var(--site-font-body);
  font-size: calc(var(--site-base) * 0.9375);
  line-height: 1.3;
}
[data-filter] > .ft-bar {
  margin-bottom: 8px;
}
.ft-bar[data-align="center"] {
  justify-content: center;
}
.ft-bar[data-align="end"] {
  justify-content: flex-end;
}
.ft-bar > button {
  min-height: 44px;
  max-width: 100%;
  padding: 8px 18px;
  border: 1px solid color-mix(in srgb, var(--fg) 28%, transparent);
  border-radius: 999px;
  background: transparent;
  color: var(--fg);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.ft-bar > button[aria-pressed="true"] {
  border-color: var(--btn-bg);
  background: var(--btn-bg);
  color: var(--btn-fg);
}
.ft-bar > button:focus-visible {
  outline: 2px solid var(--fg);
  outline-offset: 2px;
}
.ft-bar[data-look="words"] {
  gap: 4px 24px;
}
.ft-bar[data-look="words"] > button {
  padding: 8px 0;
  border: 0;
  border-bottom: 2px solid transparent;
  border-radius: 0;
  color: var(--fg2);
}
.ft-bar[data-look="words"] > button[aria-pressed="true"] {
  border-bottom-color: currentColor;
  background: transparent;
  color: var(--fg);
}
.ft-count {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (hover: hover) {
  .ft-bar > button:not([aria-pressed="true"]):hover {
    border-color: currentColor;
    color: var(--fg);
  }
}
@media (prefers-reduced-motion: no-preference) {
  :where([data-filter-used] > :not(.ft-bar)) {
    animation: ft-in 260ms ease-out;
  }
}
@keyframes ft-in {
  from {
    opacity: 0;
  }
}`;
