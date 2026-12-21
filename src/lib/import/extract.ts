import type { PageSnap } from "./types";

/**
 * Reads the finished page in the browser: its bands (sections) and, inside each, the things a visitor
 * sees (headings, text, buttons and links, images, videos, frames, lines) with their place and look.
 *
 * It runs inside the page (Playwright sends its source), so it must not use anything from outside its
 * own body, and returns plain JSON. Works the same whatever the site was built with, because it only
 * looks at the page the browser ended up drawing.
 */
export function extractPage(): PageSnap {
  type Rect = { x: number; y: number; w: number; h: number };
  type Item = PageSnap["sections"][number]["items"][number];
  type Style = Item["style"];

  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = window.innerHeight;
  const sx = window.scrollX;
  const sy = window.scrollY;
  const here = location.href.split("#")[0];
  const host = location.hostname.replace(/^www\./, "");

  const rectOf = (el: Element): Rect => {
    const r = el.getBoundingClientRect();
    return { x: r.left + sx, y: r.top + sy, w: r.width, h: r.height };
  };
  const css = (el: Element) => getComputedStyle(el);

  /** "rgb(…)"/"rgba(…)" → "#rrggbb"; nearly see-through colours count as none. */
  const hex = (c: string | null | undefined): string | undefined => {
    if (!c) return undefined;
    const m = c.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/);
    if (!m) return undefined;
    let a = m[4] === undefined ? 1 : parseFloat(m[4]);
    if (m[4]?.endsWith("%")) a /= 100;
    if (a < 0.5) return undefined;
    return "#" + [m[1], m[2], m[3]].map((v) => Math.round(Math.min(255, parseFloat(v))).toString(16).padStart(2, "0")).join("");
  };

  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "HEAD", "META", "LINK", "TITLE", "OPTION", "DATALIST", "DIALOG", "MAP", "AREA", "CANVAS", "OBJECT"]);
  const INLINE = new Set(["A", "ABBR", "B", "BDI", "BDO", "BR", "CITE", "CODE", "DATA", "DFN", "EM", "FONT", "I", "KBD", "MARK", "Q", "S", "SAMP", "SMALL", "SPAN", "STRONG", "SUB", "SUP", "TIME", "U", "VAR", "WBR", "DEL", "INS", "LABEL"]);

  /** Drawn, has a size, and isn't pushed off the page (closed side menus) or hidden from everyone. */
  const shown = (el: Element, r?: Rect): boolean => {
    if (SKIP.has(el.tagName)) return false;
    if (el.getAttribute("aria-hidden") === "true" && !el.querySelector("img")) return false;
    const s = css(el);
    if (s.display === "none" || s.visibility === "hidden" || s.visibility === "collapse") return false;
    const b = r ?? rectOf(el);
    if (b.w < 2 || b.h < 2) return s.display === "contents";
    if (b.x + b.w <= 0 || b.x >= vw) return false;
    if (s.clip === "rect(0px, 0px, 0px, 0px)" || s.clipPath === "inset(50%)") return false;
    return true;
  };

  /** A box with no size of its own (its children are positioned) that still shows what is inside it. */
  const passThrough = (el: Element, r: Rect) => {
    if (SKIP.has(el.tagName) || (r.w >= 2 && r.h >= 2)) return false;
    const s = css(el);
    return s.display !== "none" && s.visibility !== "hidden" && s.overflow === "visible" && el.children.length > 0;
  };

  const absUrl = (u: string | null | undefined): string | undefined => {
    if (!u) return undefined;
    try {
      const url = new URL(u, location.href);
      if (url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:" || url.protocol === "tel:") return url.href;
    } catch {
      /* not an address */
    }
    return undefined;
  };

  /** A link's address: "#" for one on the same page, absolute otherwise. */
  const linkOf = (a: Element | null): string | undefined => {
    if (!a) return undefined;
    const raw = a.getAttribute("href");
    if (raw === null) return undefined;
    if (raw.trim().startsWith("#") || raw.trim() === "") return "#";
    if (/^\s*javascript:/i.test(raw)) return "#";
    const abs = absUrl(raw);
    if (!abs) return undefined;
    return abs.split("#")[0] === here && abs.includes("#") ? "#" : abs;
  };

  const firstFont = (f: string) => f.split(",")[0].trim().replace(/^["']|["']$/g, "");
  const isSerif = (f: string) => /(^|,)\s*serif\s*$/i.test(f) || /serif|garamond|georgia|times|playfair|lora|merriweather|baskerville|bodoni|caslon|didot|fraunces/i.test(firstFont(f)) && !/sans/i.test(firstFont(f));

  const textStyle = (el: Element): Style => {
    const s = css(el);
    const size = parseFloat(s.fontSize);
    const lh = parseFloat(s.lineHeight);
    const ls = parseFloat(s.letterSpacing);
    const align = s.textAlign === "center" ? "center" : s.textAlign === "right" || s.textAlign === "end" ? "end" : "start";
    return {
      color: hex(s.color),
      font: firstFont(s.fontFamily),
      serif: isSerif(s.fontFamily),
      size: Number.isFinite(size) ? Math.round(size) : undefined,
      weight: parseInt(s.fontWeight, 10) || undefined,
      align,
      italic: s.fontStyle === "italic" || undefined,
      upper: s.textTransform === "uppercase" || undefined,
      lineHeight: Number.isFinite(lh) && size ? Math.round((lh / size) * 100) / 100 : undefined,
      letterSpacing: Number.isFinite(ls) && size && ls !== 0 ? Math.round((ls / size) * 1000) / 1000 : undefined,
    };
  };
  const boxStyle = (el: Element): Style => {
    const s = css(el);
    const bw = parseFloat(s.borderTopWidth) || 0;
    return {
      bg: hex(s.backgroundColor),
      // "50%" is a circle or pill, whatever the size.
      radius: s.borderTopLeftRadius.endsWith("%") ? (parseFloat(s.borderTopLeftRadius) >= 40 ? 999 : undefined) : Math.round(parseFloat(s.borderTopLeftRadius) || 0) || undefined,
      borderWidth: bw >= 1 && s.borderTopStyle !== "none" && hex(s.borderTopColor) ? Math.round(bw) : undefined,
      borderColor: bw >= 1 ? hex(s.borderTopColor) : undefined,
    };
  };

  const bgUrl = (el: Element): string | undefined => {
    const m = css(el).backgroundImage.match(/url\(\s*["']?([^"')]+)["']?\s*\)/);
    return m ? absUrl(m[1]) : undefined;
  };

  /** Plain words, spaces collapsed the way the browser shows them. */
  const clean = (s: string) => s.replace(/[ \t\f\r]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  const esc = (s: string) => s.replace(/([\\*_[\]])/g, "\\$1");

  /** An element's words as the builder's rich text: **bold**, _italic_, [link](href), line breaks. */
  const rich = (el: Element): string => {
    let out = "";
    const walk = (n: Node) => {
      if (n.nodeType === Node.TEXT_NODE) {
        out += esc((n.textContent ?? "").replace(/\s+/g, " "));
        return;
      }
      if (n.nodeType !== Node.ELEMENT_NODE) return;
      const e = n as Element;
      if (SKIP.has(e.tagName) || e.tagName === "SVG" || e.tagName === "svg") return;
      if (e !== el && !shown(e)) return;
      if (e.tagName === "BR") {
        out += "\n";
        return;
      }
      const s = css(e);
      const block = e !== el && !INLINE.has(e.tagName) && s.display !== "inline" && s.display !== "inline-block";
      if (block && out && !out.endsWith("\n")) out += "\n";
      const inner = () => e.childNodes.forEach(walk);
      if (e !== el && e.tagName === "A") {
        const href = linkOf(e);
        const start = out.length;
        inner();
        const words = out.slice(start).trim();
        if (href && words && !words.includes("\n")) out = out.slice(0, start) + `[${words}](${href})`;
      } else if (e !== el && (e.tagName === "STRONG" || e.tagName === "B")) {
        const start = out.length;
        inner();
        const words = out.slice(start).trim();
        if (words && !words.includes("\n") && !words.includes("**")) out = out.slice(0, start) + ` **${words}** `;
      } else if (e !== el && (e.tagName === "EM" || (e.tagName === "I" && e.textContent?.trim()))) {
        const start = out.length;
        inner();
        const words = out.slice(start).trim();
        if (words && !words.includes("\n") && !words.includes("_")) out = out.slice(0, start) + ` _${words}_ `;
      } else inner();
      if (block && !out.endsWith("\n")) out += "\n";
    };
    walk(el);
    return clean(out.replace(/ {2,}/g, " ").replace(/ ([.,;:!?)])/g, "$1"));
  };

  const plain = (el: Element) => clean((el as HTMLElement).innerText ?? el.textContent ?? "");

  /** Everything inside is inline (text, spans, links, bold…), so it reads as one block of text. */
  const inlineOnly = (el: Element): boolean => {
    for (const c of Array.from(el.children)) {
      if (!shown(c)) continue;
      if (c.tagName === "BR") continue;
      if (c.tagName === "IMG" || c.tagName === "SVG" || c.tagName === "svg") {
        const r = rectOf(c);
        if (r.w > 28 || r.h > 28) return false;
        continue;
      }
      const s = css(c);
      if (!INLINE.has(c.tagName) && !(s.display === "inline" || s.display === "inline-block" || s.display === "contents")) return false;
      if (!inlineOnly(c)) return false;
    }
    return true;
  };
  const hasOwnText = (el: Element) => Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim());

  /** Looks like a button or a menu link: short words, clickable. */
  const isButtonLike = (el: Element): boolean => {
    const tag = el.tagName;
    const words = plain(el);
    if (!words || words.length > 60 || words.includes("\n\n")) return false;
    if (el.querySelector("h1,h2,h3,h4,h5,h6,p,ul,ol,img,picture,video")) return false;
    if (tag === "BUTTON" || el.getAttribute("role") === "button") return true;
    if (tag === "INPUT") return /^(submit|button)$/i.test((el as HTMLInputElement).type);
    return tag === "A";
  };

  const items: { item: Item; el: Element }[] = [];
  /** Where found things go: the band's list, or a card's while its inside is read. */
  let target = items;
  let bandRect: Rect = { x: 0, y: 0, w: vw, h: vh };
  let forms = 0;
  const homeLink = (el: Element) => {
    const a = el.closest("a");
    if (!a) return false;
    const h = linkOf(a);
    if (!h) return false;
    try {
      const u = new URL(h);
      return u.hostname.replace(/^www\./, "") === host && (u.pathname === "/" || u.pathname === "");
    } catch {
      return false;
    }
  };

  const add = (el: Element, item: Omit<Item, "x" | "y" | "w" | "h">, r = rectOf(el)) => {
    target.push({ el, item: { ...item, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) } as Item });
  };

  const svgData = (el: Element): string | undefined => {
    try {
      const copy = el.cloneNode(true) as SVGElement;
      const r = rectOf(el);
      if (!copy.getAttribute("xmlns")) copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      if (!copy.getAttribute("width")) copy.setAttribute("width", String(Math.round(r.w)));
      if (!copy.getAttribute("height")) copy.setAttribute("height", String(Math.round(r.h)));
      // currentColor would turn black once the drawing is a file of its own.
      const color = css(el).color;
      copy.setAttribute("color", color);
      if (!copy.getAttribute("fill") && css(el).fill.startsWith("rgb")) copy.setAttribute("fill", css(el).fill);
      const src = new XMLSerializer().serializeToString(copy);
      if (src.length > 400_000) return undefined;
      return "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(src)));
    } catch {
      return undefined;
    }
  };

  const CARDS = new Set(["DIV", "ARTICLE", "LI", "A", "SECTION", "ASIDE", "FIGURE"]);
  /** The colour showing behind an element (its nearest filled ancestor's). */
  const behind = (el: Element): string | undefined => {
    for (let e = el.parentElement; e; e = e.parentElement) {
      const c = hex(css(e).backgroundColor);
      if (c) return c;
    }
    return hex(css(document.body).backgroundColor) ?? "#ffffff";
  };
  const boxed = (el: Element, r: Rect): boolean => {
    if (r.w < 120 || r.h < 80 || r.w > bandRect.w * 0.7 || el.children.length < 2) return false;
    const s = css(el);
    const bg = hex(s.backgroundColor);
    const fill = !!bg && bg !== behind(el);
    const border = ["Top", "Right", "Bottom", "Left"].every((side) => (parseFloat(s.getPropertyValue(`border-${side.toLowerCase()}-width`)) || 0) >= 1 && s.getPropertyValue(`border-${side.toLowerCase()}-style`) !== "none");
    return fill || border || (s.boxShadow !== "none" && !!s.boxShadow);
  };

  const collect = (el: Element, depth: number) => {
    if (depth > 60 || items.length > 1500) return;
    const r = rectOf(el);
    if (!shown(el, r)) {
      // An element can be invisible itself (display: contents, or a box with no height whose
      // children are positioned) yet hold visible children.
      if (css(el).display === "contents" || passThrough(el, r)) Array.from(el.children).forEach((c) => collect(c, depth + 1));
      return;
    }
    const tag = el.tagName.toUpperCase();
    if (tag === "FORM") forms++;
    // A box with its own fill, border or shadow holding a few things (a card): kept together.
    if (target === items && depth > 0 && CARDS.has(tag) && !isButtonLike(el) && boxed(el, r)) {
      const inside: { item: Item; el: Element }[] = [];
      target = inside;
      try {
        collectChildren(el, depth);
      } finally {
        target = items;
      }
      if (inside.length >= 2) {
        const s = css(el);
        const pad = (parseFloat(s.paddingTop) + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight) + parseFloat(s.paddingBottom)) / 4;
        const children = inside.map((i) => i.item).sort((a, b) => a.y - b.y || a.x - b.x);
        add(el, { kind: "card", children, style: { ...boxStyle(el), padding: Math.round(pad) || 0, shadow: s.boxShadow !== "none" || undefined } }, r);
      } else items.push(...inside);
      return;
    }
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") {
      if (tag === "INPUT" && isButtonLike(el)) add(el, { kind: "button", label: (el as HTMLInputElement).value || "Send", href: "#", style: { ...textStyle(el), ...boxStyle(el) } }, r);
      return;
    }
    if (tag === "IMG") {
      const img = el as HTMLImageElement;
      if (r.w < 20 && r.h < 20) return;
      const src = absUrl(img.currentSrc || img.src || img.getAttribute("data-src") || img.getAttribute("data-lazy-src"));
      const fit = css(el).objectFit;
      if (src) add(el, { kind: "image", src, alt: img.alt ?? "", cover: fit === "cover" || undefined, homeLink: homeLink(el), href: linkOf(el.closest("a")), style: boxStyle(el) }, r);
      return;
    }
    if (tag === "PICTURE") {
      const img = el.querySelector("img");
      if (img) collect(img, depth + 1);
      return;
    }
    if (tag === "SVG") {
      if (r.w < 20 && r.h < 20) return;
      const src = svgData(el);
      if (src) add(el, { kind: "image", src, alt: el.getAttribute("aria-label") ?? "", homeLink: homeLink(el), href: linkOf(el.closest("a")), style: {} }, r);
      return;
    }
    if (tag === "VIDEO") {
      const v = el as HTMLVideoElement;
      const src = absUrl(v.currentSrc || v.src || v.querySelector("source")?.getAttribute("src"));
      add(el, { kind: "video", src, poster: absUrl(v.poster), style: boxStyle(el) }, r);
      return;
    }
    if (tag === "IFRAME") {
      const src = absUrl((el as HTMLIFrameElement).src);
      if (src) add(el, { kind: "embed", src, alt: el.getAttribute("title") ?? "", style: {} }, r);
      return;
    }
    if (tag === "HR") {
      add(el, { kind: "divider", style: { bg: hex(css(el).borderTopColor) ?? hex(css(el).backgroundColor), borderWidth: Math.max(1, Math.round(parseFloat(css(el).borderTopWidth) || r.h || 1)) } }, r);
      return;
    }
    if (/^H[1-6]$/.test(tag)) {
      const text = rich(el);
      if (text) add(el, { kind: "heading", text, level: Number(tag[1]), style: { ...textStyle(el), ...boxStyle(el) } }, r);
      return;
    }
    if ((tag === "A" || tag === "BUTTON" || el.getAttribute("role") === "button") && isButtonLike(el)) {
      const a = tag === "A" ? el : el.closest("a");
      const label = plain(el).replace(/\s+/g, " ");
      const st = { ...textStyle(el), ...boxStyle(el) };
      add(el, { kind: "button", label, href: linkOf(a) ?? "#", newTab: a?.getAttribute("target") === "_blank" || undefined, style: st }, r);
      return;
    }
    if (tag === "UL" || tag === "OL") {
      const lis = Array.from(el.children).filter((c) => c.tagName === "LI" && shown(c));
      if (lis.length && lis.every((li) => inlineOnly(li) && plain(li))) {
        // A row of links (a menu) becomes separate links; a list of words stays one text block.
        const across = lis.length > 1 && lis.every((li) => Math.abs(rectOf(li).y - rectOf(lis[0]).y) < 8);
        const links = lis.every((li) => li.querySelectorAll("a").length === 1 && plain(li.querySelector("a")!) === plain(li));
        if (!(across || links)) {
          const ordered = tag === "OL";
          const text = lis.map((li, i) => `${ordered ? `${i + 1}.` : "•"} ${rich(li)}`).join("\n");
          add(el, { kind: "text", text, style: { ...textStyle(lis[0]), ...boxStyle(el) } }, r);
          return;
        }
      }
    }
    // A picture set as a background, with nothing written on it.
    const bgi = bgUrl(el);
    if (bgi && !plain(el) && r.w >= 40 && r.h >= 40 && !el.querySelector("img,svg,video")) {
      add(el, { kind: "image", src: bgi, alt: el.getAttribute("aria-label") ?? "", cover: css(el).backgroundSize === "cover" || undefined, style: boxStyle(el) }, r);
      return;
    }
    const words = plain(el);
    if (words && inlineOnly(el) && (hasOwnText(el) || el.children.length > 0)) {
      // Only links in it (a menu, "Privacy · Terms"): each link on its own.
      const links = Array.from(el.querySelectorAll("a")).filter((a) => shown(a) && plain(a));
      const linkWords = links.reduce((n, a) => n + plain(a).replace(/\s+/g, "").length, 0);
      if (links.length && words.replace(/\s+/g, "").length - linkWords <= 3 * links.length) {
        for (const a of links) {
          const label = plain(a).replace(/\s+/g, " ");
          if (label.length <= 60) add(a, { kind: "button", label, href: linkOf(a) ?? "#", newTab: a.getAttribute("target") === "_blank" || undefined, style: { ...textStyle(a), ...boxStyle(a) } });
          else add(a, { kind: "text", text: rich(el), style: textStyle(a) });
        }
        return;
      }
      add(el, { kind: "text", text: rich(el), style: { ...textStyle(el), ...boxStyle(el) } }, r);
      return;
    }
    collectChildren(el, depth);
  };

  /** Words sitting directly in a box that also holds blocks: each run becomes its own text; boxes are read in turn. */
  const collectChildren = (el: Element, depth: number) => {
    for (const n of Array.from(el.childNodes)) {
      if (n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim()) {
        const range = document.createRange();
        range.selectNodeContents(n);
        const b = range.getBoundingClientRect();
        if (b.width > 2 && b.height > 2) add(el, { kind: "text", text: esc(clean(n.textContent ?? "")), style: textStyle(el) }, { x: b.left + sx, y: b.top + sy, w: b.width, h: b.height });
      } else if (n.nodeType === Node.ELEMENT_NODE) collect(n as Element, depth + 1);
    }
    if (el.shadowRoot) Array.from(el.shadowRoot.children).forEach((c) => collect(c, depth + 1));
  };

  /* ─── Bands ─── */

  const pinnedTop = (el: Element) => {
    const s = css(el);
    return (s.position === "fixed" || s.position === "sticky") && el.getBoundingClientRect().top <= 4;
  };
  /** Pop-ups, cookie banners and chat bubbles: fixed boxes that aren't a top bar. */
  /** A fixed layer that holds the whole page (smooth-scrolling sites): read like any box. */
  const pageLayer = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > vw * 0.9 && Math.max(r.height, el.scrollHeight, ...Array.from(el.children).map((c) => c.getBoundingClientRect().height)) > vh * 1.5;
  };
  const overlay = (el: Element) => {
    const s = css(el);
    if (s.position !== "fixed" || pageLayer(el)) return false;
    const r = el.getBoundingClientRect();
    return !(r.top <= 4 && r.height < vh * 0.4 && r.width > vw * 0.6);
  };
  const kidsOf = (el: Element) => Array.from(el.children).filter((c) => (shown(c) || passThrough(c, rectOf(c))) && !overlay(c));
  const solid = (el: Element) => !!hex(css(el).backgroundColor) || !!bgUrl(el);
  const BANDS = new Set(["SECTION", "HEADER", "FOOTER", "NAV", "ARTICLE", "ASIDE"]);
  /** Children sit one under the other (not side by side). */
  const stacked = (kids: Element[]) => {
    const rs = kids.map(rectOf).sort((a, b) => a.y - b.y);
    for (let i = 1; i < rs.length; i++) {
      const overlap = rs[i - 1].y + rs[i - 1].h - rs[i].y;
      if (overlap > Math.min(40, 0.3 * Math.min(rs[i].h, rs[i - 1].h)) && rs[i].x < rs[i - 1].x + rs[i - 1].w && rs[i - 1].x < rs[i].x + rs[i].w) return false;
    }
    return true;
  };

  const bands: Element[] = [];
  const floating = (el: Element) => {
    if (pageLayer(el)) return false;
    const p = css(el).position;
    return p === "fixed" || p === "absolute" || pinnedTop(el);
  };
  /**
   * Bands are the page's full-width rows. A box as wide as its parent whose children are full-width
   * rows too is opened up; one whose content sits in a narrower column (a section with a centred
   * container) is a band.
   */
  const split = (el: Element, depth: number) => {
    const all = kidsOf(el);
    // Bars laid over the page (fixed, sticky or positioned at the top) are bands of their own.
    for (const k of all) {
      if (floating(k)) {
        const kr = rectOf(k);
        if (kr.w > vw * 0.5 && kr.y < 10 && kr.h < vh * 0.4) bands.push(k);
      }
    }
    const kids = all.filter((k) => !floating(k));
    const r = rectOf(el);
    if (!kids.length || depth > 25) {
      if (r.h >= 2) bands.push(el);
      return;
    }
    const wide = (k: Element) => rectOf(k).w >= Math.min(r.w, vw) * 0.95;
    const wideKids = kids.filter(wide);
    // <section>, <header>, <footer>…: a band, unless it holds several full-width rows of its own.
    const semantic = depth > 0 && BANDS.has(el.tagName) && wideKids.length < 2;
    if (!semantic && kids.length === 1 && (wideKids.length === 1 || depth === 0)) return split(kids[0], depth + 1);
    if (semantic || kids.length === 1 || !stacked(kids) || !wideKids.length) {
      bands.push(el);
      return;
    }
    for (const k of kids) {
      if (wide(k)) split(k, depth + 1);
      else bands.push(k);
    }
  };
  split(document.body, 0);

  /* ─── Sections ─── */

  const sections: PageSnap["sections"] = [];
  const used = new Set<Element>();
  for (const band of bands) {
    if (used.has(band)) continue;
    used.add(band);
    items.length = 0;
    const r = rectOf(band);
    bandRect = r;
    collect(band, 0);
    if (!items.length && r.h < 24) continue;
    // The colour behind the band: its own, else the first box under it that has one.
    let bg: string | undefined;
    let bgImage: string | undefined;
    for (let e: Element | null = band; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      bg = hex(css(e).backgroundColor);
      bgImage = bgUrl(e);
      if (bg || bgImage) break;
    }
    // A big picture behind the band: the first full-size background image inside it.
    if (!bgImage) {
      const big = Array.from(band.querySelectorAll("*")).find((e) => {
        const er = rectOf(e);
        return er.w > r.w * 0.8 && er.h > r.h * 0.6 && !!bgUrl(e) && shown(e);
      });
      if (big) bgImage = bgUrl(big);
    }
    // A see-through dark layer laid over the picture (often a ::before), so light words stay readable.
    let bgDim: number | undefined;
    if (bgImage) {
      const layers: string[] = [];
      for (const e of [band, ...Array.from(band.querySelectorAll(":scope > *, :scope > * > *"))].slice(0, 30)) {
        layers.push(getComputedStyle(e, "::before").backgroundColor, getComputedStyle(e, "::after").backgroundColor);
        const er = rectOf(e);
        if (e !== band && er.w > r.w * 0.9 && er.h > r.h * 0.9 && !plain(e)) layers.push(css(e).backgroundColor);
        const bi = css(e).backgroundImage;
        const g = bi.match(/linear-gradient\([^)]*?(rgba?\([^)]+\))/);
        if (g) layers.push(g[1]);
      }
      for (const c of layers) {
        const m = c?.match(/rgba\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)\s*[,/]\s*([\d.]+)\s*\)/);
        if (!m) continue;
        const a = parseFloat(m[4]);
        const lum = (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255;
        if (a > 0.05 && a < 0.95 && lum < 0.4) bgDim = Math.max(bgDim ?? 0, Math.min(90, Math.round(a * 100)));
      }
    }
    let pinned = false;
    for (let e: Element | null = band; e && e !== document.body; e = e.parentElement) if (pinnedTop(e)) pinned = true;
    // A bar fixed to the window belongs at the top of the page, wherever the page was scrolled to.
    if (pinned && css(band).position === "fixed") {
      const shift = sy;
      for (const it of items) it.item.y -= shift;
      r.y -= shift;
    }
    sections.push({ tag: band.tagName.toLowerCase(), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h), bg, bgImage, bgDim, pinned: pinned || undefined, items: items.map((i) => i.item) });
  }
  // Nothing found band by band (an unusual layout): read the whole page as one band.
  if (!sections.some((x) => x.items.length)) {
    items.length = 0;
    bandRect = rectOf(document.body);
    Array.from(document.body.children).forEach((c) => collect(c, 1));
    if (items.length) {
      const b = rectOf(document.body);
      // Full-screen sites (a slideshow behind fixed boxes): the window is the page.
      const big = Array.from(document.querySelectorAll("body *")).find((e) => {
        const er = e.getBoundingClientRect();
        return er.width > vw * 0.9 && er.height > vh * 0.8 && !!bgUrl(e);
      });
      sections.length = 0;
      sections.push({ tag: "body", x: 0, y: 0, w: Math.round(Math.max(b.w, vw)), h: Math.round(Math.max(b.h, vh, ...items.map((i) => i.item.y + i.item.h))), bgImage: bgUrl(document.body) ?? (big ? bgUrl(big) : undefined), items: items.map((i) => i.item) });
    }
  }
  sections.sort((a, b) => a.y - b.y);

  const links = new Set<string>();
  for (const a of Array.from(document.querySelectorAll("a[href]"))) {
    const h = linkOf(a);
    if (!h || h === "#") continue;
    try {
      const u = new URL(h);
      if ((u.protocol === "http:" || u.protocol === "https:") && u.hostname.replace(/^www\./, "") === host) links.add(u.href.split("#")[0]);
    } catch {
      /* skip */
    }
  }

  const meta = (name: string) => document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute("content") ?? "";
  const icon = document.querySelector('link[rel~="icon"][href], link[rel="apple-touch-icon"][href]')?.getAttribute("href");
  let pageBg = hex(css(document.body).backgroundColor) ?? hex(css(document.documentElement).backgroundColor);
  if (!pageBg) pageBg = "#ffffff";
  return {
    url: here,
    title: document.title.trim(),
    description: (meta("description") || meta("og:description")).trim(),
    lang: document.documentElement.lang || "",
    width: vw,
    pageBg,
    textColor: hex(css(document.body).color),
    favicon: absUrl(icon) ?? absUrl("/favicon.ico"),
    sections,
    links: [...links],
    forms,
  };
}
