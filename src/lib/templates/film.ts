import { at, band, btn, fade, footer, h, img, indexList, nav, page, pageHero, rise, section, settle, t, theme, titled, type SiteTemplate } from "./kit";

const MONO = "JetBrains Mono";
/** A slate-style label in the mono font: "SC.01 — TAKE 03". */
const slate = (text: string, o: { align?: "start" | "center" | "end"; color?: string } = {}) => ({
  text,
  size: "sm",
  align: o.align ?? "start",
  style: { font: MONO, transform: "uppercase", letterSpacing: 0.08, color: o.color ?? "theme:muted" },
});

const NAV = () => nav([["Work", "/work"], ["Studio", "/studio"], ["Contact", "/contact"]], ["Start a project", "/contact"], { ctaVariant: "secondary" });
const FOOT = () =>
  footer(
    "FRAME NORTH",
    [
      ["Studio", "Unit 7, Dockside Works\nCopenhagen"],
      ["Contact", "hello@example.com\n+45 00 00 00 00"],
      ["Follow", "Vimeo · Instagram\nLinkedIn"],
    ],
    "© Frame North Pictures · 00:00:00:00",
    { cta: ["Got a story? Let's roll.", "Start a project", "/contact"], weight: 700, size: 128 },
  );

/** A film in the work grid: still, then its slate number, title and details. */
const reel = (scene: string, title: string, meta: string, col: number, row: number, w: number, hgt: number, delay = 0) => [
  at("image", img(`${title}: film still`, { radius: 4 }), col, row, w, hgt, { motion: settle(delay) }),
  at("text", slate(scene, { color: "theme:accent" }), col, row + hgt, 2, 1, { motion: fade(delay + 60) }),
  titled(title, meta, col + 2, row + hgt, w - 2, 1, { delay: delay + 60 }),
];

export const film: SiteTemplate = {
  id: "film",
  name: "Frame North",
  kind: "Film studio",
  hint: "Cinematic black production-house site with slate details, reel and work grid.",
  theme: theme(
    "FRAME NORTH",
    { background: "#0a0a0a", surface: "#161616", text: "#f2f1ed", muted: "#8b8a86", accent: "#ff3b1f", onAccent: "#ffffff", dark: "#000000", onDark: "#f2f1ed" },
    "Space Grotesk",
    "Inter",
    16,
    4,
  ),
  pages: [
    {
      name: "Home",
      route: "/",
      build: () =>
        page(
          NAV(),
          section(10, [
            at("text", slate("● REC", { color: "theme:accent" }), 2, 2, 2, 1, { motion: fade(0, true) }),
            at("text", slate("00:01:24:16"), 4, 2, 3, 1, { motion: fade(0, true) }),
            at("text", slate("SC. 01 — TAKE 03", { align: "end" }), 13, 2, 5, 1, { motion: fade(0, true) }),
            at("heading", h("Stories\nin motion.", "h1", { size: 184, weight: 700, caps: true }), 2, 3, 16, 5, { motion: rise(100, true) }),
            at("text", t("An independent production house making commercials, documentaries and brand films that people actually watch to the end.", "lg"), 2, 8, 7, 2, { motion: rise(250, true) }),
            at("button", btn("Watch the reel", "/work"), 14, 8, 4, 1, { motion: rise(350, true) }),
          ]),
          section(10, [
            at("video", { src: "", poster: "", autoplay: true, loop: true, muted: true, controls: false, ratio: "21 / 9", style: { radius: 4 } }, 1, 1, 18, 9, { motion: settle() }),
            at("text", slate("STBY — SHOWREEL 2026 — 02:14", { align: "center" }), 2, 10, 16, 1),
          ]),
          section(7, [
            at("text", slate("About"), 2, 2, 3, 1, { motion: fade() }),
            at("heading", h("We're a small crew with big lenses. From the first frame to the final cut, we stay with the story.", "h2", { size: 48, weight: 500 }), 6, 2, 12, 3, { motion: rise() }),
            at("button", btn("Meet the studio →", "/studio", "text", { underline: false }), 6, 5, 4, 1),
          ]),
          section(18, [
            at("heading", h("Selected work", "h2", { size: 64, weight: 700, caps: true }), 2, 2, 10, 1, { motion: rise() }),
            at("text", slate("06 / 16", { align: "end" }), 15, 2, 3, 1),
            ...reel("SC.01", "Northern Lights", "Commercial · 01:30", 2, 4, 8, 5),
            ...reel("SC.02", "Salt & Iron", "Documentary · 24:00", 11, 4, 7, 5, 120),
            ...reel("SC.03", "First Light", "Brand film · 02:45", 2, 11, 8, 5),
            ...reel("SC.04", "The Long Run", "Campaign · 00:45", 11, 11, 7, 5, 120),
          ]),
          band("theme:surface", 13, [
            at("text", slate("What we do"), 2, 2, 4, 1),
            at("heading", h("From script\nto screen", "h2", { size: 72, weight: 700, caps: true }), 2, 3, 8, 2, { motion: rise() }),
            ...indexList(
              [
                ["Commercials", "Concept, casting, shoot and post for TV and online."],
                ["Documentary", "Long-form stories with patience and access."],
                ["Brand films", "Short films that say who you are without a sales pitch."],
                ["Post-production", "Edit, colour grade, sound design and motion graphics."],
              ],
              5,
            ),
          ]),
          section(7, [
            at("text", slate("Ways of seeing", { align: "center" }), 3, 2, 14, 1),
            at("heading", h("“Every frame is a decision. We make thousands of them, so you only have to make one.”", "h2", { size: 44, weight: 500, align: "center" }), 3, 3, 14, 3, { motion: rise() }),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Work",
      route: "/work",
      build: () =>
        page(
          NAV(),
          pageHero("Work · 16 films", "The reel", "Commercials, documentaries and brand films for people who care how things look.", { size: 160, weight: 700, caps: true }),
          section(21, [
            ...reel("SC.01", "Northern Lights", "2026 · 01:30", 2, 2, 8, 5),
            ...reel("SC.02", "Salt & Iron", "2026 · 24:00", 11, 2, 7, 5, 120),
            ...reel("SC.03", "First Light", "2025 · 02:45", 2, 9, 8, 5),
            ...reel("SC.04", "The Long Run", "2025 · 00:45", 11, 9, 7, 5, 120),
            ...reel("SC.05", "Harbour", "2024 · 12:10", 2, 16, 8, 4),
            ...reel("SC.06", "Open Road", "2024 · 01:00", 11, 16, 7, 4, 120),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Studio",
      route: "/studio",
      build: () =>
        page(
          NAV(),
          pageHero("Studio", "Small crew.\nBig lenses.", "Directors, producers, a colourist and a sound designer who have worked together for ten years. We travel light and shoot anywhere.", { size: 112, weight: 700, caps: true, image: "Behind the scenes: crew around a camera on a dolly" }),
          FOOT(),
        ),
    },
    {
      name: "Contact",
      route: "/contact",
      build: () =>
        page(
          NAV(),
          section(8, [
            at("text", slate("● Now booking 2027", { color: "theme:accent" }), 2, 2, 6, 1, { motion: fade(0, true) }),
            at("heading", h("Let's make\nsomething.", "h1", { size: 160, weight: 700, caps: true }), 2, 3, 16, 3, { motion: rise(100, true) }),
            at("button", btn("hello@example.com", "mailto:hello@example.com"), 2, 7, 4, 1, { motion: rise(250, true) }),
            at("text", t("Tell us about your story, timeline and budget. We answer within one working day.", "md"), 7, 7, 7, 1, { motion: rise(300, true) }),
          ]),
          FOOT(),
        ),
    },
  ],
};
