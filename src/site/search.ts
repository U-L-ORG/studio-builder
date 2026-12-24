/** Finds things on the site. The list of what can be found (search.json) is made when the site is published. */

export type Entry = {
  /** The CMS collection it comes from; left out for pages. */
  s?: string;
  title: string;
  /** Its page's address. */
  href: string;
  /** Where it belongs, shown above the title: "Blog". */
  kind?: string;
  summary?: string;
  picture?: string;
  /** Its other words: one line per paragraph. */
  text?: string;
  /** It has no page of its own: the address is the page that shows it among others. */
  part?: boolean;
};

/** A stretch of text; `hit` when it is what was searched for. */
export type Piece = { t: string; hit?: boolean };
export type Result = { entry: Entry; title: Piece[]; about: Piece[]; /** With the exact place on the page, for browsers that can go there. */ href: string };

/** Cyrillic and letters without a plain form, so "Đorđe", "Ђорђе" and "djordje" find each other. */
export const LETTERS: Record<string, string> = Object.fromEntries(
  "а:a б:b в:v г:g д:d ђ:dj е:e ж:z з:z и:i ј:j к:k л:l љ:lj м:m н:n њ:nj о:o п:p р:r с:s т:t ћ:c у:u ф:f х:h ц:c ч:c џ:dz ш:s đ:dj ß:ss ł:l ø:o æ:ae œ:oe".split(" ").map((p) => p.split(":")),
);

const plain = (ch: string) => LETTERS[ch] ?? ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Lower case, in plain Latin letters. */
export const fold = (s: string) => s.toLowerCase().replace(/[^\u0000-\u007f]/g, plain);

const isLetter = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);
export const wordsOf = (query: string) => [...new Set(fold(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean))];

/** Where `word` is in folded text: at the start of a word if it can be, else inside one. -1 when it isn't there. */
function place(text: string, word: string): { at: number; start: boolean } {
  let inside = -1;
  for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + 1)) {
    if (!isLetter(text[i - 1])) return { at: i, start: true };
    if (inside < 0) inside = i;
  }
  // A few letters inside other words would match nearly everything.
  return word.length > 2 && inside >= 0 ? { at: inside, start: false } : { at: -1, start: false };
}

/** The word, and for a longer one its beginning, so "shoes" finds "shoe" and "cipela" finds "cipele". */
const forms = (word: string) => [word, ...(word.length > 4 ? [word.slice(0, -1)] : []), ...(word.length > 6 ? [word.slice(0, -2)] : [])];

type Ready = { entry: Entry; title: string; summary: string; text: string };
/** Does the work that is the same for every search once. */
export const prepare = (entries: Entry[]): Ready[] => entries.map((entry) => ({ entry, title: fold(entry.title), summary: fold(entry.summary ?? ""), text: fold(entry.text ?? "") }));

/** How well one word fits, and the form of it that was found; 0 when it isn't there. */
function rate(r: Ready, word: string): { score: number; form: string } {
  for (const [i, form] of forms(word).entries()) {
    const less = i ? 0.5 : 1;
    const [title, summary, text] = [r.title, r.summary, r.text].map((t) => place(t, form));
    // The end of a word is only left off at its start: "shoe", not "horseshoe".
    const ok = (p: { at: number; start: boolean }) => p.at >= 0 && (p.start || !i);
    const score = ok(title) ? (title.start ? 12 : 6) : ok(summary) ? (summary.start ? 4 : 2) : ok(text) ? (text.start ? 3 : 1) : 0;
    if (score) return { score: score * less, form };
  }
  return { score: 0, form: "" };
}

/** What has every word of the query, best first. */
export function search(list: Ready[], query: string, jump = true): Result[] {
  const words = wordsOf(query);
  if (!words.length) return [];
  const whole = fold(query).trim().replace(/\s+/g, " ");
  return list
    .flatMap((r) => {
      const found = words.map((w) => rate(r, w));
      if (found.some((f) => !f.score)) return [];
      const phrase = r.title.startsWith(whole) ? 10 : words.length > 1 && (r.title.includes(whole) || r.text.includes(whole)) ? 5 : 0;
      return [{ r, forms: found.map((f) => f.form), score: found.reduce((n, f) => n + f.score, phrase) }];
    })
    .sort((a, b) => b.score - a.score)
    .map(({ r, forms }) => result(r.entry, forms, jump));
}

/** Folded text, with where each of its letters is in the text as written. */
function mapped(s: string): { text: string; at: number[] } {
  let text = "";
  const at: number[] = [];
  let i = 0;
  for (const ch of s) {
    const f = fold(ch);
    for (let k = 0; k < f.length; k++) at.push(i);
    text += f;
    i += ch.length;
  }
  at.push(s.length);
  return { text, at };
}

/** Where the words are in a text as written, in order and without overlaps. */
function hits(s: string, words: string[]): [number, number][] {
  const { text, at } = mapped(s);
  const all: [number, number][] = [];
  for (const w of words) {
    const first = place(text, w);
    if (first.at < 0) continue;
    for (let i = first.at; i >= 0; i = text.indexOf(w, i + w.length)) if (!first.start || !isLetter(text[i - 1])) all.push([at[i], at[i + w.length]]);
  }
  all.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  return all.filter((h, i) => h[1] > h[0] && !all.slice(0, i).some((g) => g[1] > h[0]));
}

function pieces(s: string, marks: [number, number][]): Piece[] {
  const out: Piece[] = [];
  let from = 0;
  for (const [a, b] of marks) {
    if (a > from) out.push({ t: s.slice(from, a) });
    out.push({ t: s.slice(a, b), hit: true });
    from = b;
  }
  if (from < s.length) out.push({ t: s.slice(from) });
  return out;
}

const SHOWN = 150;

function result(entry: Entry, words: string[], jump: boolean): Result {
  const title = hits(entry.title, words);
  const lines = (entry.text ?? "").split("\n").filter(Boolean);
  const has = (s: string) => words.filter((w) => place(fold(s), w).at >= 0).length;
  const inTitle = has(entry.title) === words.length;

  // The line with the most of the words; the summary wins a tie.
  let best = -1;
  let most = has(entry.summary ?? "");
  if (!inTitle || !entry.summary) lines.forEach((l, i) => ((n) => n > most && ((best = i), (most = n)))(has(l)));
  const all = lines.join(" · ");
  let about = !entry.summary && all.length < 75 ? all : best >= 0 ? lines[best] : entry.summary || lines[0] || "";
  // A heading or a price says little by itself.
  if (about !== all && (best >= 0 || !entry.summary)) for (let i = Math.max(best, 0) + 1; i < lines.length && about.length < 60; i++) about += " · " + lines[i];

  let from = 0;
  const first = hits(about, words)[0]?.[0] ?? 0;
  if (first > 70) from = about.indexOf(" ", first - 50) + 1;
  let to = about.length;
  if (to - from > SHOWN) to = Math.max(about.lastIndexOf(" ", from + SHOWN), from + SHOWN - 30);
  const cut = (from ? "…" : "") + about.slice(from, to) + (to < about.length ? "…" : "");

  const goal = !jump || entry.href.includes("#") ? "" : entry.part ? entry.title : best >= 0 && !inTitle ? around(lines[best], words) : "";
  return { entry, title: pieces(entry.title, title), about: pieces(cut, hits(cut, words)), href: entry.href + (goal ? "#:~:text=" + encodeURIComponent(goal).replace(/-/g, "%2D") : "") };
}

/** The first word found and the few after it, whole, as they are on the page. */
function around(line: string, words: string[]): string {
  let from = hits(line, words)[0]?.[0] ?? 0;
  while (isLetter(line[from - 1])) from--;
  return /^\S+(?: \S+){0,3}/.exec(line.slice(from))?.[0] ?? "";
}
