import { ADDRESS } from "../cms-pages";

/** What the exported site has for CMS item pages: the page's data and metadata, and values as text. */

const js = (v: unknown) => JSON.stringify(v);

/** lib/item.ts. The same rules as showValue in src/lib/data/client.ts, with the site's own language for dates. */
export const itemLib = (language: string) => `/** A value of a CMS item as text. */
export function show(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "object") return JSON.stringify(v);
  const s = String(v);
  if (/^\\d{4}-\\d\\d-\\d\\d$/.test(s)) {
    const d = new Date(\`\${s}T00:00\`);
    if (!Number.isNaN(d.getTime())) return d.toLocaleDateString(${js(language)});
  }
  return s;
}
`;

/** lib/sort.ts. The same rules as sortItems in src/lib/cms-pages.ts. */
export const SORT_LIB = `type Item = Record<string, unknown>;
const none = (v: unknown) => v === undefined || v === null || v === "";

/** A list in the order of one field; items without a value go last. */
export function sortBy(items: Item[], key: string, desc: boolean): Item[] {
  const list = desc ? [...items].reverse() : [...items]; // the last one added wins a tie
  return list.sort((x, y) => {
    const a = x[key];
    const b = y[key];
    if (none(a) || none(b)) return none(a) === none(b) ? 0 : none(a) ? 1 : -1;
    const order = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b));
    return desc ? -order : order;
  });
}
`;

export type ItemHead = {
  /** The content file's import, and the address part's name. */
  items: string;
  param: string;
  route: string;
  origin: string | null;
  siteName: string;
  /** Keys of the item's fields for its title, description and share image; null uses the page's own. */
  title: string | null;
  description: string | null;
  image: string | null;
  /** Key of the date it was published, for articles. */
  date?: string | null;
  /** Some items' pictures are uploaded photos, which have a copy for link previews. */
  sharePhotos: boolean;
  /** The page's own values, for items without one. */
  page: { title: string; description?: string; images?: string[] };
};

/** One page per published item, built ahead, with the item's own title, description and picture for search and link previews. */
export function itemHead(h: ItemHead): string {
  const [before, after] = h.route.split(`:${h.param}`);
  const suffix = h.siteName ? ` · ${h.siteName}` : "";
  return `const entries = ${h.items} as unknown as Record<string, unknown>[];
const find = (address: string) => entries.find((e) => e.${ADDRESS} === address);

/** One page per published item; any other address is "not found". */
export const dynamicParams = false;
export function generateStaticParams() {
  return entries.map((e) => ({ ${h.param}: String(e.${ADDRESS}) }));
}

export async function generateMetadata({ params }: { params: Promise<{ ${h.param}: string }> }): Promise<Metadata> {
  const address = (await params)[${js(h.param)}];
  const entry = find(address);
  const text = (key: string | null) => (key && entry && typeof entry[key] === "string" ? (entry[key] as string).replace(/\\s+/g, " ").trim() : "");
  const name = text(${js(h.title)});
  const image = ${h.sharePhotos ? `shareImage(text(${js(h.image)}))` : `text(${js(h.image)})`};
  const title = name ? name + ${js(suffix)} : ${js(h.page.title)};
  const description: string | undefined = text(${js(h.description)}).slice(0, 160) || ${h.page.description ? js(h.page.description) : "undefined"};
  const images: string[] | undefined = image ? [image] : ${h.page.images ? js(h.page.images) : "undefined"};${h.origin ? `\n  const url = ${js(before)} + address${after ? ` + ${js(after)}` : ""};` : ""}
  return {
    ...metadata,
    title,
    description,${h.origin ? "\n    alternates: { canonical: url }," : ""}
    openGraph: { ...metadata.openGraph, ${h.date === undefined ? "" : `type: "article", ${h.date ? `publishedTime: text(${js(h.date)}) || undefined, ` : ""}`}title, description, images${h.origin ? ", url" : ""} },
    twitter: { card: images ? "summary_large_image" : "summary", title, description, images },
  };
}

`;
}
