import { isRich, type CmsCollection, type CmsField } from "./project";

/**
 * CMS item pages: one design (a page with an address like /blog/:slug and `root.props.rowCollection`)
 * that shows a different item per address. The canvas, Preview and the export all use these rules.
 */

const CYRILLIC: Record<string, string> = Object.fromEntries(
  "а:a б:b в:v г:g д:d ђ:dj е:e ж:z з:z и:i ј:j к:k л:l љ:lj м:m н:n њ:nj о:o п:p р:r с:s т:t ћ:c у:u ф:f х:h ц:c ч:c џ:dz ш:s đ:dj ß:ss ł:l ø:o æ:ae œ:oe".split(" ").map((p) => p.split(":")),
);

/** Words as part of an address: "Ana Đorđević" → "ana-djordjevic". Empty when nothing is left. */
export const addressPart = (s: string) =>
  s
    .toLowerCase()
    .replace(/[а-џđßłøæœ]/g, (c) => CYRILLIC[c] ?? c)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The field that names an item, for its page's title and address. */
export const titleField = (col: Pick<CmsCollection, "fields">): CmsField | undefined =>
  col.fields.find((f) => /^(full )?(name|title)$/i.test(f.name)) ?? col.fields.find((f) => f.type === "text");

/** The field that sums an item up, for descriptions: the first long text that isn't the article itself, else the article. */
export const summaryField = (col: Pick<CmsCollection, "fields">): CmsField | undefined =>
  col.fields.find((f) => f.type === "textarea" && !isRich(f)) ?? col.fields.find(isRich);

/**
 * Address of every item, by item id: typed by hand (`item.slug`), else made from its title.
 * Typed ones win a clash, then published items, so a new draft never moves a live page.
 */
export function cmsAddresses(col: CmsCollection): Map<string, string> {
  const title = titleField(col)?.id;
  const out = new Map<string, string>();
  const taken = new Set<string>();
  const rank = (i: CmsCollection["items"][number]) => (i.slug ? 0 : i.status === "published" ? 1 : 2);
  for (const it of [...col.items].sort((a, b) => rank(a) - rank(b))) {
    const base = addressPart(it.slug ?? "") || addressPart(String((title && it.data[title]) ?? "")) || addressPart(it.id) || "item";
    let address = base;
    for (let n = 2; taken.has(address); n++) address = `${base}-${n}`;
    taken.add(address);
    out.set(it.id, address);
  }
  return out;
}

/**
 * The item a page shows in the editor, as a row keyed by field id: the one at `address`, else the first
 * published one, else the first draft. Null when the collection has none, or none at that address.
 */
export function cmsRow(col: CmsCollection, address: string | null): Record<string, unknown> | null {
  const at = cmsAddresses(col);
  const item = address === null ? (col.items.find((i) => i.status === "published") ?? col.items[0]) : col.items.find((i) => at.get(i.id) === address);
  return item ? { ...item.data, [ADDRESS]: at.get(item.id) } : null;
}

/** Key the item's address has in a row and in the exported content file. Field keys never start with "_". */
export const ADDRESS = "_address";

/** Address the page made for a collection gets. */
export const itemRoute = (col: Pick<CmsCollection, "slug">) => `/${col.slug}/:slug`;

/**
 * Order of a list: by a field's value, items without one last. Numbers count as numbers; dates and text go by letters
 * (dates are kept as 2026-12-23). The export has the same rules as code (SORT_LIB in lib/export/item-page.ts).
 */
export function sortItems<T>(items: T[], value: (item: T) => unknown, desc: boolean): T[] {
  const none = (v: unknown) => v === undefined || v === null || v === "";
  const list = desc ? [...items].reverse() : [...items]; // the last one added wins a tie
  return list.sort((x, y) => {
    const a = value(x);
    const b = value(y);
    if (none(a) || none(b)) return none(a) === none(b) ? 0 : none(a) ? 1 : -1;
    const order = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b));
    return desc ? -order : order;
  });
}
