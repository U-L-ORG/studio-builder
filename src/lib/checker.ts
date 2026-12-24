import { contactFormSettings, recipients } from "./contact-form";
import type { Block, Breakpoint, Page } from "./schema";
import type { Project } from "./project";
import { linkedSection, linksIn, sectionAnchors, type Anchor } from "./anchors";
import { hiddenAt } from "./tree";
import { BLOCKS } from "./blocks";
import { bookingShow, bookingUrl, bookingWait } from "./booking";
import { countdownEnd } from "./countdown";
import { pageName } from "./pages";
import { SEO_LIMITS, pageSeo, siteOrigin } from "./seo";
import { boundColumn, clickAction, matchRoute } from "./data/app";
import { pageTheme } from "./page-color";
import { contrastRatio } from "./theme";
import { looksOn, otherLook, otherTheme } from "./looks";
import { dropdownOptions, isDropdown } from "./dropdown";
import { announcementOff, hasAnnouncement } from "./announcement";
import { chatProblems, hasChat } from "./chat";
import { menuCta, menuLinks } from "./mobile-menu";
import { embedOf } from "./embed";
import { slides } from "./widgets";
import { compareOf, storyOf } from "./effects/blocks";
import { formFields } from "./data/blocks";
import { contactHref, contactSettings, floats, hoursOf, mapSrc, mapWait, socialItems } from "./business";
import { photosOf } from "./gallery";
import { CONSENT_SETTINGS_HREF } from "./consent";
import { PASSWORD_ENV, isLocked } from "./access";
import { EXAMPLE_TITLES, blogFields, isBlog } from "./blog";
import { parseArticle } from "./article";

/**
 * The site check: what to fix before a site is handed over or published. Pure, so it runs on any project
 * (the editor's Site check panel, and tests). Export problems (missing files, unknown variables) come from the
 * compiler's warnings and are added by the panel.
 */
export type IssueLevel = "fix" | "review" | "tip";
export type IssueArea = "Launch" | "Search" | "Accessibility" | "Links" | "Content";

export type Issue = {
  level: IssueLevel;
  area: IssueArea;
  message: string;
  /** What to do about it. */
  fix?: string;
  pageId?: string;
  blockId?: string;
  /** Where the fix is made, for site-wide issues: Settings, the Brand kit, the CMS, the announcement bar or the chat bubble. */
  panel?: "settings" | "theme" | "cms" | "announcement" | "chat";
};

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function* walk(b: Block): Generator<Block> {
  for (const k of b.children) {
    if (k.hidden) continue;
    yield k;
    yield* walk(k);
  }
}

const DEVICES: Breakpoint[] = ["desktop", "tablet", "mobile"];

/** The devices each block is seen on: not hidden there itself, nor inside something that is. */
function seenOn(root: Block): Map<string, Breakpoint[]> {
  const out = new Map<string, Breakpoint[]>();
  const go = (b: Block, on: Breakpoint[]) => {
    for (const k of b.children) {
      const here = on.filter((d) => !hiddenAt(k, d));
      out.set(k.id, here);
      go(k, here);
    }
  };
  go(root, DEVICES);
  return out;
}

/** A short name for a block in a message: its own name, else its type and a bit of its text. */
function label(b: Block): string {
  if (b.name) return `“${b.name}”`;
  const def = BLOCKS[b.type]?.label ?? b.type;
  const t = str(b.props.text) || str(b.props.label) || str(b.props.title);
  const plain = t.replace(/[*_[\]]|\(.*?\)|\{\{|\}\}/g, "");
  return plain ? `${def} “${plain.length > 32 ? `${plain.slice(0, 31)}…` : plain}”` : def;
}

/** Internal links in a heading or text: [words](/path). */
const textLinks = (text: string) => [...text.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);

/** Where a link leads: fine, a page that doesn't exist, nowhere, or an insecure address. */
function linkProblem(href: string, routes: string[]): "missing" | "empty" | "insecure" | null {
  const h = href.trim();
  if (!h || h === "#") return "empty";
  if (/^http:\/\//i.test(h)) return "insecure";
  if (h.startsWith("/") && !h.startsWith("//")) {
    const path = h.replace(/[?#].*$/, "") || "/";
    if (!routes.some((r) => r === path || matchRoute(r, path) !== null)) return "missing";
  }
  return null;
}

export function checkSite(pages: Page[], project: Project): Issue[] {
  const out: Issue[] = [];
  const add = (i: Issue) => out.push(i);
  const { settings, theme } = project;
  const routes = pages.map((p) => p.route);

  // Launch and search, site-wide.
  if (settings.noindex) add({ level: "fix", area: "Launch", message: "The whole site is hidden from search engines.", fix: "Turn off “Hide the whole site” in Settings before launch." , panel: "settings" });
  if (!siteOrigin(settings.siteUrl)) add({ level: "review", area: "Search", message: settings.siteUrl.trim() ? "The site address isn't a web address." : "The site has no address yet.", fix: "Add the domain in Settings, so share links, the sitemap and search engines work." , panel: "settings" });
  if (!settings.siteTitle.trim()) add({ level: "review", area: "Search", message: "The site has no title, so tabs and search results show the project name.", fix: "Set the site title in Settings." , panel: "settings" });
  if (!settings.description.trim()) add({ level: "review", area: "Search", message: "The site has no description for search results.", fix: "Write one in Settings, or one per page." , panel: "settings" });
  if (!settings.favicon.trim()) add({ level: "review", area: "Launch", message: "The site has no favicon, the small icon in browser tabs.", fix: "Pick one in Settings." , panel: "settings" });
  if (!settings.shareImage.trim() && pages.every((p) => !str(p.root.props.shareImage))) add({ level: "tip", area: "Search", message: "No share image, so links shared in chats show no picture.", fix: "Add one in Settings (1200 × 630)." , panel: "settings" });

  // Theme colours readable together.
  const c = pageTheme(theme).colors;
  const pair = (a: string, b: string, what: string, min: number) => {
    const r = contrastRatio(a, b);
    if (r !== null && r < min) add({ level: min >= 4.5 ? "fix" : "review", area: "Accessibility", message: `${what} are hard to read together (contrast ${r.toFixed(1)}:1, needs ${min}:1).`, fix: "Adjust the colours in the Brand kit.", panel: "theme" });
  };
  pair(c.text, c.background, "Text and background colours", 4.5);
  pair(c.onAccent, c.accent, "Button text and accent colours", 4.5);
  pair(c.muted, c.background, "Muted text and background colours", 3);
  pair(c.onDark, c.dark, "Light text on the dark colour", 4.5);

  // Posts visitors would see that aren't finished.
  for (const col of project.collections.filter(isBlog)) {
    const f = blogFields(col);
    const live = col.items.filter((i) => i.status === "published");
    const examples = live.filter((i) => EXAMPLE_TITLES.includes(str(i.data[f.title ?? ""]))).length;
    if (examples) add({ level: "fix", area: "Content", message: `“${col.name}” still shows ${examples === 1 ? "an example post" : `${examples} example posts`}.`, fix: "Write your own over them, or delete them in CMS.", panel: "cms" });
    for (const i of live) {
      const name = str(i.data[f.title ?? ""]) || "Untitled post";
      const blocks = parseArticle(str(i.data[f.article!]));
      if (!blocks.length) add({ level: "review", area: "Content", message: `The post “${name}” is published without any text.`, fix: "Write it in CMS, or make it a draft.", panel: "cms" });
      if (blocks.some((b) => b.t === "img" && !b.alt)) add({ level: "review", area: "Accessibility", message: `The post “${name}” has a picture without a description.`, fix: "Click the picture in CMS and describe it.", panel: "cms" });
      for (const href of textLinks(str(i.data[f.article!]).replace(/!\[[^\]]*\]\([^)]*\)/g, ""))) if (linkProblem(href, routes) === "missing") add({ level: "fix", area: "Links", message: `The post “${name}” links to ${href}, which isn't a page.`, fix: "Change the link in CMS.", panel: "cms" });
    }
  }

  // The look visitors can switch to.
  if (looksOn(pages.map((p) => p.root))) {
    const look = otherLook(theme);
    const o = pageTheme(otherTheme(theme)).colors;
    pair(o.text, o.background, `In the ${look} look, text and background colours`, 4.5);
    pair(o.onAccent, o.accent, `In the ${look} look, button text and accent colours`, 4.5);
    if (look === "dark" && theme.logo && !theme.logoDark) add({ level: "review", area: "Accessibility", message: "Visitors can switch to a dark look, but there is no logo for dark backgrounds.", fix: "Add one in the Brand kit, unless the logo reads well on both.", panel: "theme" });
  }

  // Titles used by more than one page.
  const titles = new Map<string, Page[]>();
  for (const p of pages) {
    const t = pageSeo(p, pageName(p), settings).title.toLowerCase();
    titles.set(t, [...(titles.get(t) ?? []), p]);
  }
  for (const [, same] of titles) {
    if (same.length > 1) add({ level: "review", area: "Search", message: `${same.length} pages share the title “${pageSeo(same[0], pageName(same[0]), settings).title}”: ${same.map((p) => pageName(p)).join(", ")}.`, fix: "Give each page its own title (click an empty spot on its canvas).", pageId: same[1].id });
  }

  const seen = new Map(pages.map((p) => [p, seenOn(p.root)]));
  const named = new Map<Page, Map<string, Anchor>>();
  const anchors = (p: Page) => named.get(p) ?? named.set(p, sectionAnchors(p.root)).get(p)!;

  for (const p of pages) {
    const name = pageName(p);
    const at = { pageId: p.id };
    const seo = pageSeo(p, name, settings);
    const blocks = [...walk(p.root)];

    if (!blocks.length) add({ level: "review", area: "Content", message: `“${name}” is empty.`, fix: "Add content or delete the page.", ...at });
    if (isLocked(p)) add({ level: "tip", area: "Launch", message: `“${name}” asks for the site password.`, fix: `Set ${PASSWORD_ENV} in the host's environment variables (on Vercel: Settings › Environment Variables) before you publish.`, ...at });
    if (p.access !== "public") add({ level: "review", area: "Launch", message: `“${name}” is set to ${p.access === "roles" ? "some roles" : "signed-in visitors"} only, but the exported site shows it to everyone.`, fix: "Leave out anything private, or keep the page in the builder only.", ...at });
    if (seo.title.length > SEO_LIMITS.title) add({ level: "tip", area: "Search", message: `The title of “${name}” is ${seo.title.length} characters; search results cut it off after about ${SEO_LIMITS.title}.`, ...at });
    if (seo.description.length > SEO_LIMITS.description) add({ level: "tip", area: "Search", message: `The description of “${name}” is ${seo.description.length} characters; search results show about ${SEO_LIMITS.description}.`, ...at });
    if (seo.noindex && !settings.noindex) add({ level: "tip", area: "Search", message: `“${name}” is hidden from search engines.`, fix: "Fine for thank-you or private pages; turn it off otherwise.", ...at });

    // Headings: one h1 per page, no skipped levels.
    const levels = blocks.filter((b) => b.type === "heading").map((b) => ({ b, n: Number(str(b.props.level).slice(1)) || 2 }));
    const h1s = levels.filter((h) => h.n === 1);
    if (blocks.length && !h1s.length) add({ level: "review", area: "Accessibility", message: `“${name}” has no main heading (H1).`, fix: "Set the page's top heading to H1; search engines and screen readers use it.", ...at, blockId: levels[0]?.b.id });
    // A phone and a desktop version of the same heading are one heading to each visitor.
    const together = DEVICES.some((d) => h1s.filter((h) => seen.get(p)!.get(h.b.id)!.includes(d)).length > 1);
    if (together) add({ level: "tip", area: "Accessibility", message: `“${name}” has ${h1s.length} H1 headings.`, fix: "Keep one H1 and make the others H2.", ...at, blockId: h1s[1].b.id });
    for (let i = 1; i < levels.length; i++) {
      if (levels[i].n > levels[i - 1].n + 1) {
        add({ level: "tip", area: "Accessibility", message: `${label(levels[i].b)} on “${name}” jumps from H${levels[i - 1].n} to H${levels[i].n}.`, fix: `Use H${levels[i - 1].n + 1}, so the outline has no gaps.`, ...at, blockId: levels[i].b.id });
        break;
      }
    }

    for (const b of blocks) {
      const here = { ...at, blockId: b.id };
      const on = seen.get(p)!.get(b.id)!;
      if (b.visibility?.hiddenOn?.length && DEVICES.every((d) => hiddenAt(b, d))) add({ level: "tip", area: "Content", message: `${label(b)} on “${name}” is hidden on every device.`, fix: "Show it on a device (All settings, Layout) or delete it.", ...here });
      for (const href of new Set(linksIn(b))) {
        const to = linkedSection(href, p, pages, anchors);
        if (to === "missing") add({ level: "fix", area: "Links", message: `${label(b)} on “${name}” links to ${href}, but there is no section with that name.`, fix: "Pick the section again in the link's settings.", ...here });
        else if (to) {
          const lost = on.filter((d) => !seen.get(to.page)!.get(to.id)!.includes(d));
          if (lost.length) add({ level: "review", area: "Links", message: `${label(b)} on “${name}” links to ${href}, which is hidden on ${lost.join(" and ")}, so the link does nothing there.`, fix: "Hide the link on the same devices, or link to a section that shows there.", ...here });
        }
      }
      const def = BLOCKS[b.type];
      const starter = (key: string) => def && str(b.props[key]) && str(b.props[key]) === str(def.defaultProps[key]);
      switch (b.type) {
        case "heading":
        case "text": {
          if (boundColumn(b, "text")) break;
          const text = str(b.props.text);
          if (!text) add({ level: "review", area: "Content", message: `An empty ${def?.label.toLowerCase() ?? b.type} on “${name}”.`, fix: "Write something or delete it.", ...here });
          else if (starter("text") || /lorem ipsum/i.test(text)) add({ level: "fix", area: "Content", message: `${label(b)} on “${name}” still has placeholder text.`, fix: "Replace it with the real text.", ...here });
          for (const href of textLinks(text)) {
            const pr = linkProblem(href, routes);
            if (pr === "missing") add({ level: "fix", area: "Links", message: `A link in ${label(b)} on “${name}” goes to ${href}, which isn't a page.`, fix: "Point it at an existing page.", ...here });
            if (pr === "insecure") add({ level: "tip", area: "Links", message: `A link in ${label(b)} on “${name}” uses http://.`, fix: "Use https:// if the site supports it.", ...here });
          }
          break;
        }
        case "dropdown":
        case "button": {
          if (!str(b.props.label)) add({ level: "fix", area: "Accessibility", message: `A button on “${name}” has no label.`, fix: "Give it a label that says what it does.", ...here });
          else if (starter("label")) add({ level: "fix", area: "Content", message: `A button on “${name}” still says “${str(b.props.label)}”.`, fix: "Give it a label that says what it does.", ...here });
          if (isDropdown(b)) {
            const options = dropdownOptions(b);
            if (!options.length) add({ level: "fix", area: "Content", message: `${label(b)} on “${name}” has no options to open.`, fix: "Add an option with a label, or delete the block.", ...here });
            for (const o of options) {
              const pr = linkProblem(o.href, routes);
              const what = `“${o.label}” in ${label(b)} on “${name}”`;
              if (pr === "empty") add({ level: "fix", area: "Links", message: `${what} doesn't go anywhere.`, fix: "Set the option's link.", ...here });
              if (pr === "missing") add({ level: "fix", area: "Links", message: `${what} goes to ${o.href}, which isn't a page.`, fix: "Point it at an existing page.", ...here });
              if (pr === "insecure") add({ level: "tip", area: "Links", message: `${what} links with http://.`, fix: "Use https:// if the site supports it.", ...here });
            }
            break;
          }
          const action = clickAction(b);
          if (action.kind === "link") {
            const pr = linkProblem(str(b.props.href), routes);
            if (pr === "empty") add({ level: "fix", area: "Links", message: `${label(b)} on “${name}” doesn't go anywhere.`, fix: "Set its link, or choose “Stay on this page” in its actions.", ...here });
            if (pr === "missing") add({ level: "fix", area: "Links", message: `${label(b)} on “${name}” goes to ${str(b.props.href)}, which isn't a page.`, fix: "Point it at an existing page.", ...here });
            if (pr === "insecure") add({ level: "tip", area: "Links", message: `${label(b)} on “${name}” links with http://.`, fix: "Use https:// if the site supports it.", ...here });
          }
          if (action.kind === "navigate" && !pages.some((x) => x.id === action.page)) add({ level: "fix", area: "Links", message: `${label(b)} on “${name}” goes to a page that no longer exists.`, fix: "Choose another page in its actions.", ...here });
          break;
        }
        case "mobileMenu": {
          const links = menuLinks(b);
          const cta = menuCta(b);
          if (!links.length) add({ level: "fix", area: "Content", message: `${label(b)} on “${name}” has no links.`, fix: "Add a link with a label, or delete the block.", ...here });
          // A link without an address above smaller ones is their title.
          for (const o of [...links.filter((x) => x.href), ...(cta.label ? [cta] : [])]) {
            const pr = linkProblem(o.href, routes);
            const what = `“${o.label}” in ${label(b)} on “${name}”`;
            if (pr === "empty") add({ level: "fix", area: "Links", message: `${what} doesn't go anywhere.`, fix: "Set its link.", ...here });
            if (pr === "missing") add({ level: "fix", area: "Links", message: `${what} goes to ${o.href}, which isn't a page.`, fix: "Point it at an existing page.", ...here });
            if (pr === "insecure") add({ level: "tip", area: "Links", message: `${what} links with http://.`, fix: "Use https:// if the site supports it.", ...here });
          }
          break;
        }
        case "image":
          if (boundColumn(b, "src")) break;
          if (!str(b.props.src)) add({ level: "review", area: "Content", message: `An image on “${name}” has no picture.`, fix: "Choose a picture or delete the block.", ...here });
          else if (!str(b.props.alt)) add({ level: "review", area: "Accessibility", message: `An image on “${name}” has no alt text.`, fix: "Describe the picture in a few words for screen readers and search.", ...here });
          break;
        case "carousel": {
          const missing = slides(b).filter((s) => s.src && !s.alt).length;
          if (missing) add({ level: "review", area: "Accessibility", message: `${missing} ${missing === 1 ? "slide" : "slides"} in a carousel on “${name}” ${missing === 1 ? "has" : "have"} no alt text.`, fix: "Describe each picture for screen readers.", ...here });
          break;
        }
        case "story": {
          const missing = storyOf(b).steps.filter((s) => s.src && !s.alt).length;
          if (missing) add({ level: "review", area: "Accessibility", message: `${missing} ${missing === 1 ? "picture" : "pictures"} in a scroll story on “${name}” ${missing === 1 ? "has" : "have"} no alt text.`, fix: "Describe each picture for screen readers.", ...here });
          break;
        }
        case "compare": {
          const { before, after } = compareOf(b);
          if (!before.src || !after.src) add({ level: "review", area: "Content", message: `A before/after on “${name}” is missing a photo.`, fix: "Choose both photos or delete the block.", ...here });
          else if (!before.alt || !after.alt) add({ level: "review", area: "Accessibility", message: `A before/after on “${name}” has a photo without alt text.`, fix: "Describe both photos for screen readers.", ...here });
          break;
        }
        case "photoGallery": {
          const photos = photosOf(b).filter((x) => x.src);
          const missing = photos.filter((x) => !x.alt.trim()).length;
          if (!photos.length) add({ level: "review", area: "Content", message: `A photo gallery on “${name}” has no photos.`, fix: "Add photos or delete the block.", ...here });
          else if (missing) add({ level: "review", area: "Accessibility", message: `${missing} ${missing === 1 ? "photo" : "photos"} in a gallery on “${name}” ${missing === 1 ? "has" : "have"} no alt text.`, fix: "Click a photo in the gallery's settings and describe it for screen readers and search.", ...here });
          break;
        }
        case "openingHours":
          if (!hoursOf(b).week.some((d) => d.length)) add({ level: "review", area: "Content", message: `The opening hours on “${name}” are closed every day.`, fix: "Set the hours or delete the block.", ...here });
          break;
        case "countdown": {
          const end = countdownEnd(b);
          if (end === null) add({ level: "fix", area: "Content", message: `A countdown on “${name}” has no date, so visitors don't see it.`, fix: "Pick the date and time, or delete the block.", ...here });
          else if (end <= Date.now()) add({ level: "review", area: "Content", message: `A countdown on “${name}” has ended.`, fix: "Pick a new date or delete the block.", ...here });
          break;
        }
        case "mapEmbed":
          if (!mapSrc(b, settings.language)) add({ level: "fix", area: "Content", message: str(b.props.code) ? `A map on “${name}” has code that isn't from Google Maps.` : `A map on “${name}” has no address.`, fix: "Type the address or delete the block.", ...here });
          else if (mapWait(b, project.consent.enabled) === "no") add({ level: "review", area: "Launch", message: `The map on “${name}” loads from Google before visitors agree to cookies.`, fix: "Turn on the cookie banner in Settings, or set the map to load after a click.", ...here });
          break;
        case "contactForm": {
          const { good, bad } = recipients(b);
          if (bad.length) add({ level: "fix", area: "Content", message: `The contact form on “${name}” sends to “${bad[0]}”, which isn't an email address.`, fix: "Correct it under Send messages to.", ...here });
          else if (!good.length) add({ level: "fix", area: "Content", message: `The contact form on “${name}” has no email address, so nobody hears about new messages.`, fix: "Type one under Send messages to.", ...here });
          const { fields } = contactFormSettings(b, settings.language);
          if (!fields.length) add({ level: "fix", area: "Content", message: `The contact form on “${name}” has no fields.`, fix: "Add fields or delete the form.", ...here });
          else if (!fields.some((f) => f.input === "email" || f.input === "tel")) add({ level: "review", area: "Content", message: `The contact form on “${name}” asks for no email or phone, so nobody can be answered.`, fix: "Add an Email or Phone field.", ...here });
          if (!project.data.prod) add({ level: "fix", area: "Launch", message: `The contact form on “${name}” needs a database to save messages in${project.data.dev ? " on the live site" : ""}.`, fix: `Connect ${project.data.dev ? "Prod" : "one"} in App › Data, then set it up from the form's settings.`, ...here });
          break;
        }
        case "booking":
          if (!bookingUrl(b)) add({ level: "fix", area: "Links", message: str(b.props.link).trim() ? `The booking block on “${name}” has a link that isn't a booking page.` : `The booking block on “${name}” has no booking link, so visitors don't see it.`, fix: "Paste the link you would send to a client, or delete the block.", ...here });
          else if (bookingShow(b) === "page" && bookingWait(b, project.consent.enabled) === "no") add({ level: "review", area: "Launch", message: `The booking calendar on “${name}” loads from its service before visitors agree to cookies.`, fix: "Turn on the cookie banner in Settings, or set the calendar to load after a click.", ...here });
          break;
        case "contactButton": {
          const to = contactHref(b);
          if (!("problem" in to)) break;
          const what = contactSettings(b, settings.language).label;
          if (to.problem === "country") add({ level: "fix", area: "Links", message: `“${what}” on “${name}” has a number without its country code, so it can't open a chat.`, fix: "Write it like +381 64 123 4567.", ...here });
          else add({ level: "fix", area: "Links", message: `“${what}” on “${name}” has ${to.problem === "empty" ? "no" : "an unusable"} ${b.props.channel === "email" ? "email address" : "phone number"}.`, fix: "Fill it in, or delete the button.", ...here });
          break;
        }
        case "socialLinks": {
          const links = socialItems(b);
          if (links.some((x) => x.raw.trim() && !x.url)) add({ level: "fix", area: "Links", message: `A social link on “${name}” isn't a web address.`, fix: "Paste the address of the profile.", ...here });
          for (const x of links) if (x.url && !x.profile) add({ level: "fix", area: "Links", message: `The ${x.name} link on “${name}” goes to ${x.name}'s own home page.`, fix: "Paste the address of the profile, or remove the link.", ...here });
          break;
        }
        case "video":
          if (!str(b.props.src)) add({ level: "review", area: "Content", message: `A video on “${name}” has nothing to play.`, fix: "Choose a video or delete the block.", ...here });
          break;
        case "embed": {
          const e = embedOf(b);
          if (!e) add({ level: "review", area: "Content", message: `An embed on “${name}” shows nothing${b.props.mode !== "html" && str(b.props.url) ? " (its link needs https://)" : ""}.`, fix: "Paste a link or code, or delete the block.", ...here });
          else if (!str(b.props.title)) add({ level: "tip", area: "Accessibility", message: `An embed on “${name}” has no description.`, fix: "Say what it shows (“Map of our office”) for screen readers.", ...here });
          if (e?.kind === "html" && /\bsrc\s*=\s*["']http:\/\//i.test(e.html)) add({ level: "review", area: "Links", message: `Code in an embed on “${name}” loads a file over http://, which browsers block on https sites.`, fix: "Change it to https://.", ...here });
          break;
        }
        case "form": {
          const unlabeled = formFields(b).filter((f) => !str(f.label)).length;
          if (unlabeled) add({ level: "review", area: "Accessibility", message: `${unlabeled} ${unlabeled === 1 ? "field" : "fields"} in a form on “${name}” ${unlabeled === 1 ? "has" : "have"} no label.`, fix: "Label every field.", ...here });
          break;
        }
      }
    }
  }
  const bar = project.announcement;
  if (bar.enabled) {
    const panel = "announcement" as const;
    const off = announcementOff(bar);
    if (!hasAnnouncement(bar)) add({ level: "review", area: "Content", message: "The announcement bar has no text, so visitors don't see it.", fix: "Write the text or turn the bar off.", panel });
    else if (off === "ended") add({ level: "tip", area: "Content", message: "The announcement bar's last day has passed, so visitors no longer see it.", fix: "Write a new one or turn the bar off.", panel });
    if (hasAnnouncement(bar) && bar.href.trim()) {
      const pr = linkProblem(bar.href, routes);
      if (pr === "missing") add({ level: "fix", area: "Links", message: `The announcement bar links to ${bar.href}, which isn't a page.`, fix: "Point it at an existing page.", panel });
      else if (pages[0] && linkedSection(bar.href, pages[0], pages, anchors) === "missing") add({ level: "fix", area: "Links", message: `The announcement bar links to ${bar.href}, but there is no section with that name.`, fix: "Pick the section again.", panel });
    }
  }

  const { chat } = project;
  if (chat.enabled) {
    const panel = "chat" as const;
    for (const { field, problem } of chatProblems(chat)) {
      const whose = field === "viberPhone" ? "The chat bubble's Viber number" : "The chat bubble's number";
      if (problem === "empty") add({ level: "fix", area: "Links", message: "The chat bubble has no phone number, so visitors don't see it.", fix: "Type the number or turn the bubble off.", panel });
      else if (problem === "country") add({ level: "fix", area: "Links", message: `${whose} has no country code, so it can't open a chat.`, fix: "Write it like +381 64 123 4567.", panel });
      else add({ level: "fix", area: "Links", message: `${whose} isn't a phone number.`, fix: "Write it like +381 64 123 4567.", panel });
    }
  }

  // Cookie consent: a way back to the choice, and tracking code that would skip the banner.
  const all = pages.flatMap((p) => [...walk(p.root)].map((b) => ({ p, b })));
  const reopen = all.some(({ b }) => linksIn(b).includes(CONSENT_SETTINGS_HREF) || str(b.props.text).includes(`(${CONSENT_SETTINGS_HREF})`));
  if (project.consent.enabled && !reopen) add({ level: "review", area: "Launch", message: "Visitors can't change their cookie choice later.", fix: `Add a link to ${CONSENT_SETTINGS_HREF} in the footer (a button or [Cookie settings](${CONSENT_SETTINGS_HREF}) in text).` });
  for (const { p, b } of all) {
    if (hasChat(chat) && floats(b) && b.props.position === chat.side && "href" in contactHref(b)) {
      add({ level: "review", area: "Content", message: `A contact button on “${pageName(p)}” sits in the same corner as the chat bubble.`, fix: "Move one to the other corner, or delete the button.", pageId: p.id, blockId: b.id });
    }
    if (b.type === "embed" && b.props.mode === "html" && /gtag\(|googletagmanager|fbq\(|connect\.facebook\.net|hotjar|clarity\.ms/i.test(str(b.props.code))) {
      add({ level: "fix", area: "Launch", message: `An embed on “${pageName(p)}” has tracking code, which runs before visitors agree to cookies.`, fix: "Move it to Settings › Cookie consent › Scripts that need consent.", pageId: p.id, blockId: b.id });
    }
  }

  const order: IssueLevel[] = ["fix", "review", "tip"];
  return out.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
}

/** Export warnings that the check already explains better, by their start. */
const COVERED = ["has no email address to send to", " links to ", "goes to a page that no longer exists"];
/** Compiler warnings as issues (missing uploads, unknown variables, rows on non-detail pages). */
export function exportIssues(warnings: string[]): Issue[] {
  return warnings
    .filter((w) => !COVERED.some((c) => w.includes(c)))
    .map((w) => ({ level: (w.startsWith("The site reads your database") || w.startsWith("Contact forms save")) ? ("tip" as const) : ("review" as const), area: "Launch" as const, message: w }));
}
