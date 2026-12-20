import { at, band, btn, eyebrow, fade, footer, h, img, indexList, nameRow, nav, page, pageHero, rise, section, settle, stats, t, theme, titled, type SiteTemplate } from "./kit";

const NAV = () => nav([["Work", "/work"], ["About", "/about"]], ["Let's talk", "mailto:hello@example.com"]);
const FOOT = () =>
  footer(
    "Mara Lind",
    [
      ["Studio", "Rua das Flores 18\nLisbon, Portugal"],
      ["Elsewhere", "Instagram\nLinkedIn · Are.na"],
      ["New business", "hello@example.com\nBooking spring 2027"],
    ],
    "© Mara Lind Studio",
    { cta: ["Have something worth making?", "Start a conversation", "mailto:hello@example.com"], weight: 700, size: 150 },
  );

/** A project tile: image, then name and discipline under it. */
const project = (name: string, kind: string, col: number, row: number, w: number, hgt: number, delay = 0) => [
  at("image", img(`${name}: hero image of the project`), col, row, w, hgt, { motion: settle(delay) }),
  titled(name, kind, col, row + hgt, w, 1, { delay: delay + 80 }),
];

export const portfolio: SiteTemplate = {
  id: "portfolio",
  name: "Mara Lind",
  kind: "Portfolio",
  hint: "Bold editorial portfolio for a designer, with case studies and an about page.",
  theme: theme(
    "Mara Lind",
    { background: "#f1efea", surface: "#e5e2da", text: "#121212", muted: "#6b6863", accent: "#ff4f1f", onAccent: "#121212", dark: "#121212", onDark: "#f1efea" },
    "Syne",
    "Inter",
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
          section(10, [
            at("text", eyebrow("Independent designer — Lisbon"), 2, 2, 6, 1, { motion: fade(0, true) }),
            at("text", t("(Available spring 2027)", "sm", { align: "end", color: "theme:muted" }), 13, 2, 5, 1, { motion: fade(0, true) }),
            at("heading", h("Brands with\na pulse.", "h1", { size: 172, weight: 700 }), 2, 3, 16, 4, { motion: rise(100, true) }),
            at("divider", { thickness: 1 }, 2, 7, 16, 1),
            at("text", t("I design identities, websites and packaging for founders, shops and studios who would rather be remembered than liked.", "lg"), 2, 8, 7, 2, { motion: rise(250, true) }),
            at("button", btn("See selected work", "/work"), 14, 8, 4, 1, { motion: rise(350, true) }),
          ]),
          section(19, [
            at("heading", h("Selected work", "h2", { size: 64, weight: 700 }), 2, 2, 10, 1, { motion: rise() }),
            at("text", t("(06)", "lg", { align: "end", color: "theme:muted" }), 15, 2, 3, 1),
            ...project("Fern Coffee", "Identity & packaging · 2026", 2, 4, 10, 7),
            ...project("Atlas Books", "Website · 2026", 13, 6, 5, 5, 120),
            ...project("Harbour Run", "Campaign · 2025", 2, 13, 5, 5),
            ...project("Ostra Ceramics", "E-commerce · 2025", 8, 12, 10, 6, 120),
          ]),
          band("theme:dark", 13, [
            at("text", eyebrow("Services"), 2, 2, 4, 1, { motion: fade() }),
            at("heading", h("What I do", "h2", { size: 64, weight: 700 }), 2, 3, 6, 1, { motion: rise() }),
            ...indexList(
              [
                ["Brand identity", "Naming, logo, type and a visual system your team can actually use."],
                ["Websites", "Design and build of fast, editable sites that feel like the brand."],
                ["Packaging", "Boxes, labels and bags that earn a spot on the shelf and the counter."],
                ["Art direction", "Shoots, campaigns and launches with one clear point of view."],
              ],
              5,
            ),
          ]),
          section(6, [
            at("text", eyebrow("Trusted by"), 2, 2, 4, 1, { motion: fade() }),
            ...nameRow(["Fern", "Atlas", "Ostra", "Harbour", "Lumen", "Pine & Co"], 3, { font: "Syne" }),
            at("text", t("And thirty-odd other teams who make things with care.", "md", { color: "theme:muted" }), 2, 5, 8, 1),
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
          pageHero("Work · 2019 – 2026", "Selected\nprojects", "A few of the brands, sites and objects I've been lucky to shape.", { size: 132, weight: 700 }),
          section(24, [
            ...project("Fern Coffee", "Identity & packaging", 2, 2, 8, 6),
            ...project("Atlas Books", "Website", 11, 2, 7, 6, 120),
            ...project("Harbour Run", "Campaign", 2, 10, 7, 6),
            ...project("Ostra Ceramics", "E-commerce", 10, 10, 8, 6, 120),
            ...project("Lumen", "App design", 2, 18, 8, 5),
            ...project("Pine & Co", "Identity", 11, 18, 7, 5, 120),
          ]),
          FOOT(),
        ),
    },
    {
      name: "About",
      route: "/about",
      build: () =>
        page(
          NAV(),
          section(10, [
            at("image", img("Portrait of Mara in the studio, natural light"), 2, 2, 6, 8, { motion: settle(0, true) }),
            at("text", eyebrow("About"), 9, 2, 4, 1, { motion: fade(0, true) }),
            at("heading", h("Small studio,\nbig attention.", "h1", { size: 96, weight: 700 }), 9, 3, 9, 3, { motion: rise(100, true) }),
            at("text", t("I've spent twelve years helping small teams look as good as the work they do. I keep my client list short so every project gets my full attention, from the first sketch to the last pixel.", "lg"), 9, 6, 8, 2, { motion: rise(200, true) }),
            at("button", btn("Say hello", "mailto:hello@example.com"), 9, 9, 3, 1, { motion: rise(300, true) }),
          ]),
          section(4, [...stats([["12", "years in practice"], ["140+", "projects shipped"], ["9", "design awards"], ["1", "client at a time"]], 2)]),
          section(11, [
            at("heading", h("Experience", "h2", { size: 64, weight: 700 }), 2, 2, 8, 1, { motion: rise() }),
            ...indexList(
              [
                ["Mara Lind Studio", "Founder · 2019 – now"],
                ["Field & Form", "Design director · 2015 – 2019"],
                ["North Press", "Designer · 2012 – 2015"],
                ["Recognition", "Type Directors Club, D&AD pencil, European Design Award"],
              ],
              3,
              { numbers: false },
            ),
          ]),
          FOOT(),
        ),
    },
  ],
};
