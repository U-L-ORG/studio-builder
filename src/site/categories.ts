/** What a visitor can pick from, worked out from the categories typed on each entry. */

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** "Shoes, Sale" is in two categories. */
export const categoriesIn = (text: string): string[] => text.split(",").map((x) => x.trim().replace(/\s+/g, " ")).filter(Boolean);

/** Every category once, in the order they first appear. "shoes" and "Shoes" are the same one. */
export function categoryList(texts: string[]): string[] {
  const out: string[] = [];
  for (const c of texts.flatMap(categoriesIn)) if (!out.some((x) => same(x, c))) out.push(c);
  return out;
}

/** Whether an entry belongs under a category. "" is all of them. */
export const isIn = (text: string, category: string) => !category || categoriesIn(text).some((c) => same(c, category));

/** The category a page's address asks for (/shop?filter=Shoes), or "" when this list has none by that name. */
export function askedFor(query: string, list: string[]): string {
  const want = new URLSearchParams(query).get("filter")?.trim() ?? "";
  return (want && list.find((c) => same(c, want))) || "";
}
