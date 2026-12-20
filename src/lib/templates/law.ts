import { at, band, btn, eyebrow, fade, footer, h, img, indexList, nav, page, pageHero, quote, rise, section, settle, stats, t, theme, titled, type SiteTemplate } from "./kit";

const NAV = () => nav([["Expertise", "/expertise"], ["People", "/people"], ["Contact", "/contact"]], ["Book a consultation", "/contact"]);
const FOOT = () =>
  footer(
    "Whitlock & Hale",
    [
      ["Offices", "One Bank Square, London\nRue du Rhône 40, Geneva"],
      ["Contact", "counsel@example.com\n+44 00 0000 0000"],
      ["Legal", "Regulated by the SRA\nNo. 000000 · Privacy"],
    ],
    "© Whitlock & Hale LLP",
    { cta: ["Clear advice, when it matters most.", "Book a consultation", "/contact"], weight: 500, size: 112 },
  );

const person = (name: string, role: string, col: number, row: number, delay = 0) => [
  at("image", img(`Portrait of ${name}, black and white`), col, row, 4, 5, { motion: settle(delay) }),
  titled(name, role, col, row + 5, 4, 1, { delay: delay + 80 }),
];

export const law: SiteTemplate = {
  id: "law",
  name: "Whitlock & Hale",
  kind: "Law firm",
  hint: "Trustworthy navy-and-gold firm with practice areas, people and results.",
  theme: theme(
    "Whitlock & Hale",
    { background: "#f7f5f0", surface: "#ebe6dc", text: "#14202f", muted: "#5d6672", accent: "#a8843f", onAccent: "#ffffff", dark: "#0f1b2d", onDark: "#f3eee4" },
    "Lora",
    "IBM Plex Sans",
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
          band("theme:dark", 11, [
            at("text", eyebrow("Corporate · Disputes · Private client"), 2, 2, 8, 1, { motion: fade(0, true) }),
            at("heading", h("Counsel for the\nmoments that\ndefine you.", "h1", { size: 100, weight: 500 }), 2, 3, 10, 4, { motion: rise(100, true) }),
            at("text", t("For over sixty years, founders, families and boards have trusted us with the decisions they can't afford to get wrong.", "lg"), 2, 7, 7, 2, { motion: rise(200, true) }),
            at("button", btn("Book a consultation", "/contact"), 2, 9, 4, 1, { motion: rise(300, true) }),
            at("button", btn("Our expertise", "/expertise", "secondary"), 6, 9, 3, 1, { motion: rise(350, true) }),
            at("image", img("The firm's library, morning light on leather-bound books"), 13, 2, 5, 9, { motion: settle(150, true) }),
          ]),
          section(5, [...stats([["1962", "founded in London"], ["£4.1bn", "in transactions last year"], ["120", "lawyers in two cities"], ["Band 1", "Chambers ranking"]], 2, { size: 60, color: "theme:accent" })]),
          section(13, [
            at("text", eyebrow("Expertise"), 2, 2, 4, 1, { motion: fade() }),
            at("heading", h("Where we can help", "h2", { size: 60, weight: 500 }), 2, 3, 8, 1, { motion: rise() }),
            ...indexList(
              [
                ["Corporate & M&A", "Mergers, acquisitions, investment and governance for growing companies."],
                ["Disputes", "Litigation and arbitration, with a record of winning when it counts."],
                ["Private client", "Wealth, succession and family matters handled with discretion."],
                ["Real estate", "Commercial and residential property, from first deal to portfolio."],
              ],
              5,
            ),
          ]),
          band("theme:surface", 8, [...quote("“Whitlock & Hale saw the risk before anyone else in the room. Calm, precise and always a step ahead.”", "— Chief Executive, FTSE 250 company", 2, { size: 40, italic: true })]),
          section(12, [
            at("text", eyebrow("People"), 2, 2, 4, 1, { motion: fade() }),
            at("heading", h("Senior partners", "h2", { size: 60, weight: 500 }), 2, 3, 8, 1, { motion: rise() }),
            at("button", btn("All people →", "/people", "text", { underline: false }), 15, 3, 3, 1),
            ...person("Eleanor Whitlock", "Managing partner · Corporate", 2, 5),
            ...person("James Hale", "Partner · Disputes", 6, 5, 100),
            ...person("Amara Osei", "Partner · Private client", 10, 5, 200),
            ...person("Lucas Brandt", "Partner · Real estate", 14, 5, 300),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Expertise",
      route: "/expertise",
      build: () =>
        page(
          NAV(),
          pageHero("Expertise", "Depth where\nit counts.", "Four practices, one team. We bring in the right specialists so you only ever deal with one firm.", { size: 104, weight: 500 }),
          section(10, [
            ...indexList(
              [
                ["Corporate & M&A", "Deals, financing, joint ventures, governance."],
                ["Disputes", "High Court litigation, international arbitration."],
                ["Private client", "Trusts, succession, family office advice."],
                ["Real estate", "Acquisitions, development, leasing, finance."],
              ],
              2,
            ),
          ]),
          FOOT(),
        ),
    },
    {
      name: "People",
      route: "/people",
      build: () =>
        page(
          NAV(),
          pageHero("People", "Our partners", "Experienced, direct and easy to reach. Every client works with a partner from day one.", { size: 120, weight: 500 }),
          section(14, [
            ...person("Eleanor Whitlock", "Managing partner", 2, 2),
            ...person("James Hale", "Disputes", 6, 2, 100),
            ...person("Amara Osei", "Private client", 10, 2, 200),
            ...person("Lucas Brandt", "Real estate", 14, 2, 300),
            ...person("Sofia Marin", "Corporate", 2, 8),
            ...person("Daniel Price", "Disputes", 6, 8, 100),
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
            at("text", eyebrow("Contact"), 2, 2, 4, 1, { motion: fade(0, true) }),
            at("heading", h("Speak to\na partner.", "h1", { size: 104, weight: 500 }), 2, 3, 9, 3, { motion: rise(100, true) }),
            at("text", t("Every enquiry is read by a partner and handled in strict confidence. We usually reply the same day.", "lg"), 2, 6, 7, 1, { motion: rise(200, true) }),
            at("button", btn("Email the firm", "mailto:counsel@example.com"), 2, 8, 4, 1, { motion: rise(300, true) }),
            titled("London", "One Bank Square, EC2\n+44 00 0000 0000", 12, 3, 6, 2, { level: "h3", weight: 500, size: "md" }),
            titled("Geneva", "Rue du Rhône 40\n+41 00 000 00 00", 12, 5, 6, 2, { level: "h3", weight: 500, size: "md", delay: 100 }),
          ]),
          FOOT(),
        ),
    },
  ],
};
