/**
 * Formatting inside a Heading or Text block, kept in its plain `text` prop:
 * **bold**, _italic_ and [link](/page). A backslash keeps a character as typed.
 * The canvas, the inspector and the export all read it through parseRich.
 */

export type Run = { t: string; b?: boolean; i?: boolean; href?: string };

const alnum = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);
const space = (c: string | undefined) => !c || /\s/.test(c);

/** Links that could run script become plain text. */
export function safeLink(href: string): string | null {
  const h = href.trim();
  // Browsers ignore control characters and spaces inside a scheme, so check without them.
  // eslint-disable-next-line no-control-regex
  const bare = h.replace(/[\u0000-\u0020]/g, "");
  if (!h || /^(javascript|data|vbscript):/i.test(bare)) return null;
  return h;
}

/** First unescaped `mark` from `from`, with text right before it. */
function closing(s: string, mark: string, from: number): number {
  for (let j = from; j < s.length; j++) {
    if (s[j] === "\\") {
      j++;
      continue;
    }
    if (s.startsWith(mark, j) && j > from && !space(s[j - 1])) return j;
  }
  return -1;
}

export function parseRich(s: string, style: Omit<Run, "t"> = {}): Run[] {
  const out: Run[] = [];
  let buf = "";
  const flush = () => {
    if (buf) out.push({ t: buf, ...style });
    buf = "";
  };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "\\" && /[*_[\\]/.test(s[i + 1] ?? "")) {
      buf += s[++i];
      continue;
    }
    if (c === "*" && s[i + 1] === "*" && !style.b && !space(s[i + 2])) {
      const end = closing(s, "**", i + 2);
      if (end > 0) {
        flush();
        out.push(...parseRich(s.slice(i + 2, end), { ...style, b: true }));
        i = end + 1;
        continue;
      }
    }
    // Not inside words, so snake_case_names stay as they are.
    if (c === "_" && !style.i && !alnum(s[i - 1]) && !space(s[i + 1])) {
      const end = closing(s, "_", i + 1);
      if (end > 0) {
        flush();
        out.push(...parseRich(s.slice(i + 1, end), { ...style, i: true }));
        i = end;
        continue;
      }
    }
    if (c === "[" && !style.href) {
      const m = /^\[((?:\\.|[^\]\\])+)\]\(([^\s()]+)\)/.exec(s.slice(i));
      if (m) {
        const href = safeLink(m[2]);
        flush();
        out.push(...parseRich(m[1], href ? { ...style, href } : style));
        i += m[0].length - 1;
        continue;
      }
    }
    buf += c;
  }
  flush();
  return out;
}

export const plainText = (s: string) => parseRich(s).map((r) => r.t).join("");

const escapeText = (s: string) =>
  s
    .replace(/\\(?=[*_[\\])/g, "\\\\")
    .replace(/\*\*/g, "\\*\\*")
    .replace(/\[(?=[^\]]*\]\()/g, "\\[")
    .replace(/(^|[^\p{L}\p{N}])_/gu, "$1\\_");

/** Put marks around the words only: spaces at the edges stay outside, or the marks wouldn't be read back. */
function around(mark: string, inner: string): string {
  const [, a, mid, z] = /^(\s*)([\s\S]*?)(\s*)$/.exec(inner)!;
  return mid ? `${a}${mark}${mid}${mark}${z}` : inner;
}

/** Runs back to text. Links are outermost, then bold, then italic. */
export function toMarkup(runs: Run[]): string {
  const group = <K>(list: Run[], key: (r: Run) => K, wrap: (k: K, part: Run[], before: string) => string): string => {
    let out = "";
    for (let i = 0; i < list.length; ) {
      const k = key(list[i]);
      let j = i;
      while (j < list.length && key(list[j]) === k) j++;
      out += wrap(k, list.slice(i, j), out);
      i = j;
    }
    return out;
  };
  const italics = (list: Run[]) =>
    group(list, (r) => !!r.i, (on, part, before) => {
      const t = escapeText(part.map((r) => r.t).join(""));
      return on && !(alnum(before.at(-1)) && !/^\s/.test(t)) ? around("_", t) : t;
    });
  const bolds = (list: Run[]) => group(list, (r) => !!r.b, (on, part) => (on ? around("**", italics(part)) : italics(part)));
  return group(
    runs.filter((r) => r.t),
    (r) => r.href ?? "",
    (href, part) => (href ? `[${bolds(part)}](${href.replace(/[\s()]/g, encodeURIComponent).replace(/\(/g, "%28").replace(/\)/g, "%29")})` : bolds(part)),
  );
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** HTML for the text while it is being edited in place. */
export function richHtml(s: string): string {
  return parseRich(s)
    .map((r) => {
      let h = esc(r.t);
      if (r.i) h = `<i>${h}</i>`;
      if (r.b) h = `<b>${h}</b>`;
      return r.href ? `<a href="${esc(r.href)}">${h}</a>` : h;
    })
    .join("");
}

/** Read the edited element back. Only bold, italic, links and line breaks are kept. */
export function readRich(el: Node): string {
  const runs: Run[] = [];
  const walk = (n: Node, style: Omit<Run, "t">) => {
    if (n.nodeType === 3) {
      const t = (n.textContent ?? "").replace(/\u00a0/g, " ");
      if (t) runs.push({ t, ...style });
      return;
    }
    if (n.nodeType !== 1) return;
    const e = n as HTMLElement;
    const tag = e.tagName;
    if (tag === "BR") {
      // A trailing <br> is only the browser's placeholder for an empty last line.
      if (e.nextSibling || e.parentNode !== el) runs.push({ t: "\n" });
      return;
    }
    if ((tag === "DIV" || tag === "P") && runs.length && !runs[runs.length - 1].t.endsWith("\n")) runs.push({ t: "\n" });
    const next = { ...style };
    if (tag === "B" || tag === "STRONG") next.b = true;
    if (tag === "I" || tag === "EM") next.i = true;
    if (tag === "A") next.href = safeLink(e.getAttribute("href") ?? "") ?? undefined;
    e.childNodes.forEach((c) => walk(c, next));
  };
  el.childNodes.forEach((c) => walk(c, {}));
  return toMarkup(runs);
}
