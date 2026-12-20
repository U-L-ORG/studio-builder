import { at, band, btn, card, eyebrow, fade, footer, h, img, indexList, nameRow, nav, page, pageHero, quote, rise, section, settle, stats, t, theme, titled, type SiteTemplate } from "./kit";

const NAV = () => nav([["Services", "/services"], ["Work", "/work"], ["Contact", "/contact"]], ["Start a project", "/contact"]);
const FOOT = () =>
  footer(
    "Northwind",
    [
      ["Office", "21 Canal Road, Floor 3\nAmsterdam"],
      ["Follow", "Instagram · LinkedIn\nDribbble · Behance"],
      ["New business", "hello@example.com\n+31 00 000 0000"],
    ],
    "© Northwind Studio · Privacy",
    { cta: ["Let's make the next thing.", "Start a project", "/contact"], weight: 600, size: 150 },
  );

const caseStudy = (client: string, line: string, col: number, row: number, w: number, hgt: number, delay = 0) => [
  at("image", img(`${client}: key visual from the case study`, { radius: 20 }), col, row, w, hgt, { motion: settle(delay) }),
  titled(client, line, col, row + hgt, w, 1, { delay: delay + 80 }),
];

export const agency: SiteTemplate = {
  id: "agency",
  name: "Northwind",
  kind: "Agency",
  hint: "Dark, high-contrast digital agency with services, results and case studies.",
  theme: theme(
    "Northwind",
    { background: "#0b0c0f", surface: "#16181d", text: "#f4f4f2", muted: "#9a9ca3", accent: "#c8ff3d", onAccent: "#0b0c0f", dark: "#040405", onDark: "#f4f4f2" },
    "Sora",
    "Inter",
    16,
    16,
  ),
  pages: [
    {
      name: "Home",
      route: "/",
      build: () =>
        page(
          NAV(),
          section(10, [
            at("text", eyebrow("Brand & digital studio"), 2, 2, 6, 1, { motion: fade(0, true) }),
            at("heading", h("We make brands\nimpossible\nto ignore.", "h1", { size: 138, weight: 600 }), 2, 3, 16, 5, { motion: rise(100, true) }),
            at("text", t("Strategy, identity and digital products for teams who want to grow fast and look good doing it.", "lg"), 2, 8, 6, 2, { motion: rise(250, true) }),
            at("button", btn("Start a project", "/contact"), 11, 8, 3, 1, { motion: rise(350, true) }),
            at("button", btn("See our work", "/work", "secondary"), 15, 8, 3, 1, { motion: rise(400, true) }),
          ]),
          section(9, [at("image", img("Showreel still: a montage of recent launches", { radius: 24 }), 2, 1, 16, 8, { motion: settle() })]),
          section(4, [at("text", eyebrow("Trusted by teams at", { color: "theme:muted" }), 2, 2, 5, 1), ...nameRow(["LEDGER", "MOSS&CO", "ORBIT", "FIELD", "KAITO"], 3)]),
          section(13, [
            at("text", eyebrow("What we do"), 2, 2, 4, 1, { motion: fade() }),
            at("heading", h("Four ways\nwe help", "h2", { size: 72, weight: 600 }), 2, 3, 7, 2, { motion: rise() }),
            ...indexList(
              [
                ["Brand strategy", "Positioning, naming and messaging that make you the obvious choice."],
                ["Identity", "Logo, type, colour and motion systems built to scale."],
                ["Websites & apps", "Fast, accessible products your team can run on its own."],
                ["Growth", "Campaigns, content and testing that keep the numbers climbing."],
              ],
              4,
            ),
          ]),
          band("theme:surface", 5, [...stats([["3.2×", "average lift in sign-ups"], ["120+", "launches since 2016"], ["98%", "of clients come back"], ["14", "industry awards"]], 2, { color: "theme:accent", size: 88 }), at("text", t("Numbers from client projects, 2016 – 2026.", "sm", { color: "theme:muted" }), 2, 4, 8, 1)]),
          section(18, [
            at("heading", h("Recent work", "h2", { size: 72, weight: 600 }), 2, 2, 8, 1, { motion: rise() }),
            at("button", btn("All projects →", "/work", "text", { underline: false }), 15, 2, 3, 1),
            ...caseStudy("Ledger", "Launching a new kind of bank", 2, 4, 9, 7),
            ...caseStudy("Moss & Co", "A rebrand that doubled sales", 12, 4, 6, 7, 120),
            ...caseStudy("Orbit", "A product site for a SaaS rocket", 2, 13, 6, 4),
            ...caseStudy("Field Notes", "Content platform and app", 9, 13, 9, 4, 120),
          ]),
          section(7, [...quote("“Northwind understood our business better than we did. The new site paid for itself in a month.”", "Priya Shah — Head of Growth, Ledger", 2, { size: 48, weight: 500 })]),
          FOOT(),
        ),
    },
    {
      name: "Services",
      route: "/services",
      build: () =>
        page(
          NAV(),
          pageHero("Services", "Pick one, or\nbring us in for all.", "From the first strategy workshop to the last line of code, one team that cares about the whole journey.", { size: 104, weight: 600 }),
          section(12, [
            card("01", "Brand strategy", "Research, positioning, naming and a voice your team can use every day.", 2, 2, 8, 5, { radius: 20 }),
            card("02", "Identity design", "Logo, type, colour, motion and a toolkit that works everywhere.", 10, 2, 8, 5, { radius: 20 }, 100),
            card("03", "Websites & apps", "Design and build of fast, accessible products you can edit yourself.", 2, 7, 8, 5, { radius: 20 }),
            card("04", "Growth", "Landing pages, campaigns and testing that keep improving results.", 10, 7, 8, 5, { radius: 20, bg: "theme:accent" }, 100),
          ]),
          section(10, [
            at("text", eyebrow("How we work"), 2, 2, 4, 1),
            ...indexList([["Discover", "Two weeks of interviews, data and workshops."], ["Define", "A clear strategy and a plan everyone signs."], ["Design & build", "Weekly reviews, real prototypes, no surprises."]], 3),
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
          pageHero("Work", "Selected projects", "Brands, products and launches we're proud of.", { size: 112, weight: 600 }),
          section(18, [
            ...caseStudy("Ledger", "Fintech launch", 2, 2, 8, 6),
            ...caseStudy("Moss & Co", "Retail rebrand", 10, 2, 8, 6, 120),
            ...caseStudy("Orbit", "SaaS website", 2, 10, 8, 6),
            ...caseStudy("Field Notes", "Content platform", 10, 10, 8, 6, 120),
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
          section(10, [
            at("text", eyebrow("Contact"), 2, 2, 4, 1, { motion: fade(0, true) }),
            at("heading", h("Tell us what\nyou're building.", "h1", { size: 112, weight: 600 }), 2, 3, 11, 3, { motion: rise(100, true) }),
            at("text", t("Share your goals, timeline and budget. We reply to every message within one working day.", "lg"), 2, 6, 7, 1, { motion: rise(200, true) }),
            at("button", btn("hello@example.com", "mailto:hello@example.com"), 2, 8, 4, 1, { motion: rise(300, true) }),
            card("Office", "Amsterdam", "21 Canal Road, Floor 3\nMonday to Friday, 9am – 6pm", 13, 3, 5, 4, { radius: 20 }, 250),
          ]),
          FOOT(),
        ),
    },
  ],
};
