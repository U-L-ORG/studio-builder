import { at, band, btn, eyebrow, fade, footer, h, img, nav, page, pageHero, quote, rise, section, settle, stats, t, theme, titled, type SiteTemplate } from "./kit";

const NAV = () => nav([["projects", "/projects"], ["studio", "/studio"], ["contact", "/contact"]], ["enquire", "/contact"], { ctaVariant: "secondary" });
const FOOT = () =>
  footer(
    "calder & stone",
    [
      ["studio", "4 Quay Lane\nLimassol, Cyprus"],
      ["enquiries", "studio@example.com\n+357 00 000 000"],
      ["follow", "instagram · linkedin\narchdaily"],
    ],
    "© calder & stone · terms · privacy",
    { cta: ["find a home that fits the way you live.", "explore projects", "/projects"], weight: 500, size: 120 },
  );

/** A project row: name, place, year and a link, with a hairline above. Takes 2 rows. */
const projectRow = (name: string, place: string, year: string, row: number, i: number) => [
  at("divider", { thickness: 1 }, 2, row, 16, 1),
  at("heading", h(name, "h2", { size: 56, weight: 500 }), 2, row + 1, 8, 1, { motion: rise(i * 60) }),
  at("text", t(place, "md", { color: "theme:muted" }), 10, row + 1, 4, 1, { motion: fade(i * 60 + 60) }),
  at("text", t(year, "md", { color: "theme:muted" }), 14, row + 1, 2, 1, { motion: fade(i * 60 + 60) }),
  at("button", btn("view →", "/projects", "text", { underline: false }), 16, row + 1, 2, 1),
];

export const architecture: SiteTemplate = {
  id: "architecture",
  name: "Calder & Stone",
  kind: "Architecture",
  hint: "Minimal, image-led studio for architects and property developers, with a projects index.",
  theme: theme(
    "calder & stone",
    { background: "#ecebe6", surface: "#dfddd5", text: "#1b1b19", muted: "#706d66", accent: "#8a6a4a", onAccent: "#ffffff", dark: "#1b1b19", onDark: "#ecebe6" },
    "Manrope",
    "Manrope",
    16,
    0,
  ),
  pages: [
    {
      name: "Home",
      route: "/",
      build: () =>
        page(
          NAV(),
          section(9, [at("image", img("Sunset view of a white seafront residence with deep terraces"), 1, 1, 18, 9, { motion: settle(0, true) })]),
          section(8, [
            at("heading", h("reimagined living\nand working spaces\nfor a better tomorrow.", "h1", { size: 104, weight: 500 }), 2, 2, 14, 4, { motion: rise(100, true) }),
            at("text", t("Nineteen years of premium, sustainable developments, from seafront towers to mountain retreats.", "lg"), 2, 6, 6, 2, { motion: rise(200, true) }),
            at("button", btn("explore projects", "/projects"), 14, 6, 4, 1, { motion: rise(300, true) }),
          ]),
          section(4, [...stats([["19", "years building"], ["42", "completed developments"], ["1.2m", "square metres delivered"], ["A+", "energy rating, every project"]], 2, { size: 72 })]),
          section(12, [
            at("text", eyebrow("our finest achievements"), 2, 2, 6, 1, { motion: fade() }),
            ...projectRow("marco polo", "Limassol seafront", "2026", 3, 0),
            ...projectRow("eden roc", "Paphos hills", "2025", 5, 1),
            ...projectRow("sky tower", "Nicosia centre", "2024", 7, 2),
            ...projectRow("montebello", "Troodos mountains", "2023", 9, 3),
            at("divider", { thickness: 1 }, 2, 11, 16, 1),
          ]),
          section(11, [
            at("image", img("Living room with floor-to-ceiling glass and a view to the sea"), 2, 2, 9, 9, { motion: settle() }),
            at("image", img("Detail of travertine stair and brass handrail"), 12, 2, 6, 5, { motion: settle(120) }),
            at("text", t("Every project starts with the site: the light, the wind, the view. Then we design the quiet details that make a building feel calm to live in.", "lg"), 12, 8, 6, 2, { motion: rise(150) }),
          ]),
          band("theme:dark", 10, [
            at("heading", h("build.", "h1", { size: 150, weight: 500 }), 2, 2, 10, 2, { motion: rise() }),
            at("heading", h("better.", "h1", { size: 150, weight: 500, color: "theme:muted" }), 5, 4, 10, 2, { motion: rise(120) }),
            at("heading", h("future.", "h1", { size: 150, weight: 500 }), 8, 6, 10, 2, { motion: rise(240) }),
            at("button", btn("about the studio →", "/studio", "text", { underline: false }), 2, 8, 4, 1),
          ]),
          section(7, [...quote("“They listened more than they talked, and the house shows it. Every room frames the sea.”", "— Owner, Eden Roc residence", 2, { size: 40, weight: 500 })]),
          FOOT(),
        ),
    },
    {
      name: "Projects",
      route: "/projects",
      build: () =>
        page(
          NAV(),
          pageHero("projects · 2007 – 2026", "selected\nprojects", "Residences, workplaces and landmarks shaped by their place.", { size: 120, weight: 500 }),
          section(20, [
            at("image", img("Marco Polo: seafront tower at dusk"), 2, 2, 10, 7, { motion: settle() }),
            titled("marco polo", "Limassol · residential tower · 2026", 2, 9, 10),
            at("image", img("Eden Roc: villa terraces in the hills"), 13, 4, 5, 5, { motion: settle(120) }),
            titled("eden roc", "Paphos · villas · 2025", 13, 9, 5),
            at("image", img("Sky Tower: office lobby with timber ceiling"), 2, 12, 5, 6, { motion: settle() }),
            titled("sky tower", "Nicosia · workplace · 2024", 2, 18, 5),
            at("image", img("Montebello: stone retreat among pine trees"), 8, 11, 10, 7, { motion: settle(120) }),
            titled("montebello", "Troodos · retreat · 2023", 8, 18, 10),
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
          pageHero("studio", "quiet buildings\nthat age well.", "We are architects, engineers and builders under one roof, so ideas survive all the way to the last brick.", { size: 104, weight: 500, image: "The studio team around a large physical model" }),
          band("theme:surface", 9, [
            at("text", eyebrow("what we do"), 2, 2, 4, 1),
            titled("architecture", "Concept to detailed design, with sustainability built in from day one.", 2, 3, 5, 2, { level: "h3", weight: 500, size: "md" }),
            titled("development", "Land, planning and finance for residential and mixed-use projects.", 7, 3, 5, 2, { level: "h3", weight: 500, size: "md", delay: 100 }),
            titled("construction", "Our own build team, so quality is never handed off.", 12, 3, 5, 2, { level: "h3", weight: 500, size: "md", delay: 200 }),
            at("text", t("Certified B Corp · LEED Gold practice · Member of the national Green Building Council", "sm", { color: "theme:muted" }), 2, 7, 12, 1),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Contact",
      route: "/contact",
      build: () =>
        page(
          NAV(),
          section(9, [
            at("text", eyebrow("contact"), 2, 2, 4, 1, { motion: fade(0, true) }),
            at("heading", h("step into\nexceptional living.", "h1", { size: 104, weight: 500 }), 2, 3, 11, 3, { motion: rise(100, true) }),
            at("text", t("Tell us about the home or workspace you have in mind. A member of our sales team will be in touch within a day.", "lg"), 2, 6, 7, 1, { motion: rise(200, true) }),
            at("button", btn("email the studio", "mailto:studio@example.com"), 2, 8, 4, 1, { motion: rise(300, true) }),
            at("button", btn("call us", "tel:+35700000000", "secondary"), 6, 8, 3, 1, { motion: rise(350, true) }),
            at("image", img("Entrance courtyard with olive tree and limestone walls"), 13, 2, 5, 7, { motion: settle(150, true) }),
          ]),
          FOOT(),
        ),
    },
  ],
};
