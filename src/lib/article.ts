import type { ArticleBlock, ArticlePicture, Run } from "@/site/Article";
import type { Block, Breakpoint } from "./schema";
import { parseRich, plainText, readRich, richHtml, toMarkup } from "./richtext";
import { boxStyle, num, str, styleOf, textStyle, type Vars } from "./styles";
import type { SiteTheme } from "./theme";

/**
 * The text of a blog post, kept as one plain string in its CMS field: paragraphs with an empty line between
 * them, "## " and "### " headings, "- " and "1. " lists, "> " quotes, "---" lines and ![description](picture "caption").
 * Inside a line it is the same markup as Heading and Text blocks (lib/richtext.ts).
 * The writer (ArticleEditor.tsx), the canvas and the export all read it through parseArticle.
 */

export type { ArticleBlock, ArticlePicture };

const PICTURE = /^!\[((?:\\.|[^\]\\])*)\]\(([^\s()"]+)(?:\s+"([^"]*)")?\)$/;
/** What would start a heading, list, quote, line or picture. */
const MARK = /^(#{2,3} |[-*] |\d+[.)] |> ?|---+$|!\[)/;

/** Only uploads, web addresses and files of the site itself. */
const safePicture = (src: string) => /^(asset:|https?:\/\/|\/)/i.test(src);

export function parseArticle(text: string): ArticleBlock[] {
  const out: ArticleBlock[] = [];
  for (const chunk of text.replace(/\r\n?/g, "\n").split(/\n[ \t]*\n/)) {
    const lines = chunk.split("\n");
    /** Takes the lines from the front that match, without their mark. */
    const take = (mark: RegExp) => {
      const got: string[] = [];
      while (lines.length && mark.test(lines[0])) got.push(lines.shift()!.replace(mark, ""));
      return got;
    };
    while (lines.length) {
      const line = lines[0].trim();
      const head = /^(#{2,3}) +(.+)$/.exec(line);
      const pic = PICTURE.exec(line);
      if (!line) lines.shift();
      else if (head) {
        lines.shift();
        out.push({ t: head[1].length === 2 ? "h2" : "h3", runs: parseRich(head[2]) });
      } else if (pic) {
        lines.shift();
        if (safePicture(pic[2])) out.push({ t: "img", src: pic[2], alt: pic[1].replace(/\\(.)/g, "$1"), ...(pic[3] ? { caption: pic[3] } : {}) });
      } else if (/^---+$/.test(line)) {
        lines.shift();
        out.push({ t: "hr" });
      } else if (/^[-*] /.test(line)) out.push({ t: "ul", items: take(/^\s*[-*] /).map((x) => parseRich(x)) });
      else if (/^\d+[.)] /.test(line)) out.push({ t: "ol", items: take(/^\s*\d+[.)] /).map((x) => parseRich(x)) });
      else if (line.startsWith(">")) out.push({ t: "quote", runs: parseRich(take(/^\s*> ?/).join("\n")) });
      else {
        const words = lines.splice(0).join("\n").trim();
        // A backslash keeps a mark at the start as typed.
        out.push({ t: "p", runs: parseRich(words.startsWith("\\") && MARK.test(words.slice(1)) ? words.slice(1) : words) });
      }
    }
  }
  return out;
}

/** Empty lines would cut a paragraph in two. */
const inline = (runs: Run[]) =>
  toMarkup(runs)
    .replace(/[ \t]*\n(\s*\n)*/g, "\n")
    .trim();
const caption = (s: string) => s.replace(/"/g, "”").replace(/\s+/g, " ").trim();

/** Blocks back to text. */
export function articleText(blocks: ArticleBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.t) {
        case "h2":
        case "h3": {
          const words = inline(b.runs).replace(/\n/g, " ");
          return words && `${b.t === "h2" ? "##" : "###"} ${words}`;
        }
        case "quote":
          return inline(b.runs).replace(/^(?=.)/gm, "> ");
        case "ul":
        case "ol":
          return b.items
            .map((x) => inline(x).replace(/\n/g, " "))
            .filter(Boolean)
            .map((x, i) => `${b.t === "ul" ? "-" : `${i + 1}.`} ${x}`)
            .join("\n");
        case "hr":
          return "---";
        case "img":
          return `![${b.alt.replace(/\s+/g, " ").trim().replace(/[\]\\]/g, "\\$&")}](${b.src}${b.caption ? ` "${caption(b.caption)}"` : ""})`;
        default: {
          const words = inline(b.runs);
          return MARK.test(words) ? `\\${words}` : words;
        }
      }
    })
    .filter(Boolean)
    .join("\n\n");
}

/** Only the words, for descriptions and counting. */
export const articleWords = (text: string) =>
  parseArticle(text)
    .map((b) => ("runs" in b ? b.runs.map((r) => r.t).join("") : "items" in b ? b.items.map((x) => x.map((r) => r.t).join("")).join(" ") : ""))
    .filter(Boolean)
    .join(" ");

export const wordCount = (text: string) => articleWords(text).split(/\s+/).filter(Boolean).length;

const MINUTES: Record<string, string> = { en: "min read", sr: "min čitanja", "sr-Cyrl": "мин читања", de: "Min. Lesezeit", fr: "min de lecture", es: "min de lectura", it: "min di lettura" };

/** "4 min read", at 220 words a minute; empty for a post without words. */
export function readingTime(text: string, language: string): string {
  const n = wordCount(text);
  return n ? `${Math.max(1, Math.round(n / 220))} ${MINUTES[language] ?? MINUTES.en}` : "";
}

/** "2026-12-23" → "December 23, 2026", in the site's language. Anything else stays as it is. */
export function longDate(value: unknown, language: string): string {
  const s = typeof value === "string" ? value : "";
  if (!/^\d{4}-\d\d-\d\d$/.test(s)) return s;
  const d = new Date(`${s}T00:00:00Z`);
  // Plain "sr" is written in Cyrillic.
  return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString(language === "sr" ? "sr-Latn" : language || "en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

// ---------- The writer: text to HTML that can be edited, and back ----------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A picture in the writer. Its address is filled in once the upload's link is known. */
export const pictureHtml = (p: Pick<ArticlePicture, "src" | "alt" | "caption">) =>
  `<figure contenteditable="false" data-src="${esc(p.src)}" data-alt="${esc(p.alt)}" data-caption="${esc(p.caption ?? "")}"><img alt="${esc(p.alt)}"><figcaption>${esc(p.caption ?? "")}</figcaption></figure>`;

export function articleHtml(text: string): string {
  const html = (runs: Run[]) => richHtml(toMarkup(runs)).replace(/\n/g, "<br>") || "<br>";
  return (
    parseArticle(text)
      .map((b) => {
        switch (b.t) {
          case "ul":
          case "ol":
            return `<${b.t}>${b.items.map((x) => `<li>${html(x)}</li>`).join("")}</${b.t}>`;
          case "hr":
            return "<hr>";
          case "img":
            return pictureHtml(b);
          default:
            return `<${b.t === "quote" ? "blockquote" : b.t}>${html(b.runs)}</${b.t === "quote" ? "blockquote" : b.t}>`;
        }
      })
      .join("") || "<p><br></p>"
  );
}

const BLOCKY = /^(P|DIV|H[1-6]|UL|OL|LI|BLOCKQUOTE|FIGURE|HR|TABLE|TBODY|THEAD|TR|TD|TH|SECTION|ARTICLE|MAIN|HEADER|FOOTER|PRE)$/;
const SKIP = /^(STYLE|SCRIPT|META|LINK|TITLE|HEAD|IMG|BUTTON|SVG|IFRAME)$/i;

/** Read the writer's (or pasted) HTML back as text. What the site can't show is left out. */
export function readArticle(root: Node): string {
  const out: ArticleBlock[] = [];
  const isBlock = (n: Node) => n.nodeType === 1 && BLOCKY.test((n as Element).tagName);
  const hasBlocks = (n: Node): boolean => [...n.childNodes].some((k) => isBlock(k) || (k.nodeType === 1 && hasBlocks(k)));
  /** Formatted words of some nodes, on their own. */
  const runsOf = (nodes: Node[]): Run[] => {
    const box = document.createElement("p");
    for (const n of nodes) if (!(n.nodeType === 1 && SKIP.test((n as Element).tagName))) box.append(n.cloneNode(true));
    return parseRich(readRich(box));
  };
  const some = (runs: Run[]) => runs.some((r) => r.t.trim());
  const plain = (runs: Run[]) => runs.map(({ b: _b, ...r }) => r);
  const put = (t: "p" | "h2" | "h3" | "quote", nodes: Node[]) => {
    const runs = runsOf(nodes);
    const last = out.at(-1);
    if (t === "quote" && last?.t === "quote" && some(runs)) last.runs.push({ t: "\n" }, ...runs);
    else if (some(runs)) out.push({ t, runs: t === "h2" || t === "h3" ? plain(runs) : runs });
  };
  const listItems = (list: Element): Run[][] =>
    [...list.children].flatMap((li) => {
      if (/^(UL|OL)$/.test(li.tagName)) return listItems(li);
      const inner = [...li.childNodes].filter((n) => !(n.nodeType === 1 && /^(UL|OL)$/.test((n as Element).tagName)));
      const own = runsOf(inner);
      return [...(some(own) ? [own] : []), ...[...li.children].filter((x) => /^(UL|OL)$/.test(x.tagName)).flatMap(listItems)];
    });
  const walk = (parent: Node, as: "p" | "quote") => {
    let loose: Node[] = [];
    const flush = () => {
      if (loose.length) put(as, loose);
      loose = [];
    };
    for (const n of [...parent.childNodes]) {
      const tag = n.nodeType === 1 ? (n as Element).tagName : "";
      if (SKIP.test(tag)) continue;
      if (!isBlock(n) && !(n.nodeType === 1 && hasBlocks(n))) {
        loose.push(n);
        continue;
      }
      flush();
      const el = n as HTMLElement;
      if (tag === "FIGURE" && el.dataset.src) {
        const words = el.dataset.caption;
        if (safePicture(el.dataset.src)) out.push({ t: "img", src: el.dataset.src, alt: el.dataset.alt ?? "", ...(words ? { caption: words } : {}) });
      } else if (tag === "HR") out.push({ t: "hr" });
      else if (tag === "UL" || tag === "OL") {
        const items = listItems(el);
        if (items.length) out.push({ t: tag === "UL" ? "ul" : "ol", items });
      } else if (/^H[1-6]$/.test(tag) && !hasBlocks(el)) put(tag === "H1" || tag === "H2" ? "h2" : "h3", [...el.childNodes]);
      else if (hasBlocks(el)) walk(el, tag === "BLOCKQUOTE" ? "quote" : as);
      else put(tag === "BLOCKQUOTE" ? "quote" : as, [...el.childNodes]);
    }
    flush();
  };
  walk(root, "p");
  return articleText(out);
}

/** Pasted HTML as this text. Word and Google Docs write bold and italic as styles, so those become tags first. */
export function readPasted(html: string): { text: string; pictures: number } {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const pictures = doc.querySelectorAll("img").length;
  for (const el of [...doc.body.querySelectorAll<HTMLElement>("[style]")]) {
    const weight = el.style.fontWeight;
    const heavy = weight === "bold" || Number(weight) >= 600;
    if (/^(B|STRONG)$/.test(el.tagName) && weight && !heavy) el.replaceWith(...el.childNodes);
    else if (el.tagName === "SPAN" && (heavy || el.style.fontStyle === "italic")) {
      const inner = doc.createElement(heavy ? "b" : "i");
      inner.append(...el.childNodes);
      if (heavy && el.style.fontStyle === "italic") {
        const both = doc.createElement("i");
        both.append(...inner.childNodes);
        inner.append(both);
      }
      el.append(inner);
    }
  }
  // Line breaks in the file are only spaces on the page.
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if (!n.parentElement?.closest("pre")) n.textContent = (n.textContent ?? "").replace(/[ \t\r\n]+/g, " ");
  return { text: readArticle(doc.body), pictures };
}

// ---------- Looks ----------

/** Shared by the canvas, the writer and the exported site. The block only sets variables. */
export const ARTICLE_CSS = `[data-article] {
  font-family: var(--site-font-body);
  font-size: calc(var(--site-base) * var(--ar-size, 1.1));
  line-height: 1.75;
  color: var(--fg);
  overflow-wrap: break-word;
}

[data-article] > * {
  max-width: var(--ar-width, 720px);
  margin: 0 auto 1.25em;
}

[data-article] > :last-child {
  margin-bottom: 0;
}

[data-article] > p, [data-article] > blockquote {
  white-space: pre-line;
}

[data-article] :is(h2, h3) {
  margin-top: 1.7em;
  margin-bottom: 0.6em;
  font-family: var(--site-font-heading);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.015em;
  text-wrap: balance;
}

[data-article] h2 {
  font-size: 1.75em;
}

[data-article] h3 {
  font-size: 1.3em;
}

[data-article] > :is(h2, h3):first-child {
  margin-top: 0;
}

[data-article] a {
  color: inherit;
  text-decoration: underline;
  text-decoration-color: var(--site-accent);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.2em;
}

[data-article] :is(ul, ol) {
  padding-left: 1.4em;
}

[data-article] li {
  margin: 0 0 0.45em;
  padding-left: 0.25em;
}

[data-article] li::marker {
  color: var(--fg2);
}

[data-article] blockquote {
  margin-block: 1.8em;
  padding: 0.1em 0 0.1em 1.1em;
  border-left: 3px solid var(--site-accent);
  font-family: var(--site-font-heading);
  font-size: 1.25em;
  line-height: 1.5;
}

[data-article] hr {
  width: 100%;
  margin-block: 2.6em;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--fg) 18%, transparent);
}

[data-article] figure {
  margin-block: 2.2em;
}

[data-article] figure img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: var(--site-radius);
}

[data-article] figcaption {
  margin-top: 0.7em;
  font-size: 0.8em;
  line-height: 1.5;
  text-align: center;
  color: var(--fg2);
}

[data-article] > img[data-cover] {
  display: block;
  width: 100%;
  max-width: none;
  height: auto;
  aspect-ratio: var(--ar-cover, 2 / 1);
  margin-bottom: 3.2em;
  object-fit: cover;
  border-radius: var(--site-radius);
}`;

const SIZE: Record<string, number> = { sm: 1, md: 1.1, lg: 1.22 };

export function articleStyle(b: Block, bp: Breakpoint, theme: SiteTheme): Vars {
  const s = styleOf(b);
  return {
    ...boxStyle(s, theme),
    ...textStyle(s, true),
    "--ar-size": SIZE[str(b.props.size, "md")] ?? SIZE.md,
    "--ar-width": `${num(b.props.width, 720)}px`,
    "--ar-cover": bp === "mobile" ? "4 / 3" : "2 / 1",
  };
}
