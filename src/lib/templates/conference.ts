import { at, band, btn, eyebrow, fade, flow, footer, h, img, nameRow, nav, page, pageHero, rise, section, settle, stats, t, theme, titled, type SiteTemplate } from "./kit";

const MONO = "JetBrains Mono";
const NAV = () => nav([["Speakers", "/speakers"], ["Schedule", "/schedule"], ["Contact", "mailto:hello@example.com"]], ["Get tickets", "/tickets"]);
const FOOT = () =>
  footer(
    "SIGNAL/27",
    [
      ["When", "14 – 16 May 2027\nDoors 8:30am"],
      ["Where", "The Gasworks Hall\nBerlin"],
      ["Contact", "hello@example.com\nSponsorship deck on request"],
    ],
    "© Signal Summit · Code of conduct",
    { cta: ["See you in Berlin.", "Get tickets", "/tickets"], weight: 700, size: 150 },
  );

const speaker = (name: string, talk: string, col: number, row: number, delay = 0) => [
  at("image", img(`Portrait of ${name}`, { radius: 16 }), col, row, 4, 4, { motion: settle(delay) }),
  titled(name, talk, col, row + 4, 4, 1, { delay: delay + 80 }),
];

export const conference: SiteTemplate = {
  id: "conference",
  name: "Signal Summit",
  kind: "Conference",
  hint: "Loud, modern event site with speakers, schedule tabs and ticket tiers.",
  theme: theme(
    "SIGNAL/27",
    { background: "#120f2b", surface: "#1e1a42", text: "#f3f1ff", muted: "#a49fcc", accent: "#ffd23f", onAccent: "#120f2b", dark: "#0a0819", onDark: "#f3f1ff" },
    "Space Grotesk",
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
            at("text", { text: "14—16.05.2027 · BERLIN", size: "md", align: "start", style: { font: MONO, color: "theme:accent", weight: 600 } }, 2, 2, 8, 1, { motion: fade(0, true) }),
            at("heading", h("The future\nis a signal.", "h1", { size: 176, weight: 700 }), 2, 3, 16, 4, { motion: rise(100, true) }),
            at("text", t("Three days, 60 speakers and 2,000 builders working on what's next for design, AI and the open web.", "lg"), 2, 7, 7, 2, { motion: rise(250, true) }),
            at("button", btn("Get tickets", "/tickets"), 11, 7, 3, 1, { motion: rise(350, true) }),
            at("button", btn("See the schedule", "/schedule", "secondary"), 14, 7, 4, 1, { motion: rise(400, true) }),
          ]),
          band("theme:accent", 3, [...nameRow(["60 SPEAKERS", "40 WORKSHOPS", "3 STAGES", "1 AFTERPARTY"], 2, { font: MONO, color: "theme:onAccent" })]),
          section(13, [
            at("text", eyebrow("Speakers"), 2, 2, 4, 1, { motion: fade() }),
            at("heading", h("Who's on stage", "h2", { size: 72, weight: 700 }), 2, 3, 10, 1, { motion: rise() }),
            at("button", btn("All speakers →", "/speakers", "text", { underline: false }), 15, 3, 3, 1),
            ...speaker("Ines Navarro", "Design systems at scale", 2, 5),
            ...speaker("Theo Lambert", "Small models, big ideas", 6, 5, 100),
            ...speaker("Yuki Tanaka", "Type on the web in 2027", 10, 5, 200),
            ...speaker("Malik Reed", "Shipping weekly, forever", 14, 5, 300),
            at("text", t("+ 56 more speakers announced every week until May.", "md", { color: "theme:muted" }), 2, 11, 10, 1),
          ]),
          band("theme:surface", 6, [...stats([["2,000", "attendees"], ["38", "countries"], ["94%", "would come back"], ["7th", "edition"]], 2, { size: 80, color: "theme:accent" })]),
          section(10, [
            at("image", img("The main hall packed with people, purple stage lights", { radius: 16 }), 2, 2, 9, 7, { motion: settle() }),
            at("text", eyebrow("The venue"), 12, 2, 5, 1, { motion: fade() }),
            at("heading", h("A 1920s gasworks, rewired.", "h2", { size: 56, weight: 700 }), 12, 3, 6, 2, { motion: rise() }),
            at("text", t("Three stages, a courtyard food market and quiet rooms for when you need them. Ten minutes from the central station.", "md"), 12, 5, 6, 2, { motion: rise(100) }),
            at("button", btn("Plan your trip", "/tickets", "secondary"), 12, 8, 4, 1),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Speakers",
      route: "/speakers",
      build: () =>
        page(
          NAV(),
          pageHero("Speakers", "60 voices.\nZero filler.", "Designers, engineers and founders sharing what actually worked, and what didn't.", { size: 120, weight: 700 }),
          section(14, [
            ...speaker("Ines Navarro", "Design systems at scale", 2, 2),
            ...speaker("Theo Lambert", "Small models, big ideas", 6, 2, 100),
            ...speaker("Yuki Tanaka", "Type on the web in 2027", 10, 2, 200),
            ...speaker("Malik Reed", "Shipping weekly, forever", 14, 2, 300),
            ...speaker("Ana Costa", "Accessible by default", 2, 8),
            ...speaker("Felix Wong", "The open web strikes back", 6, 8, 100),
            ...speaker("Lea Fischer", "Motion with meaning", 10, 8, 200),
            ...speaker("Omar Haddad", "From side project to company", 14, 8, 300),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Schedule",
      route: "/schedule",
      build: () =>
        page(
          NAV(),
          pageHero("Schedule", "Three days.\nThree stages.", "Talks in the morning, workshops after lunch, parties after dark.", { size: 120, weight: 700 }),
          section(8, [
            at("tabs", {
              items: [
                { title: "Day 1 · Design", text: "09:30 Opening keynote\n10:30 Design systems at scale — Ines Navarro\n11:30 Type on the web in 2027 — Yuki Tanaka\n14:00 Workshops\n19:00 Welcome drinks" },
                { title: "Day 2 · AI", text: "09:30 Small models, big ideas — Theo Lambert\n11:00 Panel: building with AI responsibly\n14:00 Workshops\n21:00 Afterparty" },
                { title: "Day 3 · Web", text: "10:00 The open web strikes back — Felix Wong\n11:30 Shipping weekly, forever — Malik Reed\n15:00 Closing keynote" },
              ],
              variant: "pills",
            }, 2, 2, 16, 6),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Tickets",
      route: "/tickets",
      build: () =>
        page(
          NAV(),
          pageHero("Tickets", "Grab a seat.", "Early-bird prices end 31 January. Group and student discounts available.", { size: 144, weight: 700 }),
          section(9, [
            ...[
              ["Student", "€149", "All talks, ID required"],
              ["Standard", "€449", "All talks, workshops and parties"],
              ["Team of 5", "€1,890", "Save 15%, transferable names"],
            ].flatMap(([name, price, line], i) => [
              at("card", { padding: 36, gap: 12, style: { bg: i === 1 ? "theme:accent" : "theme:surface", radius: 24 } }, [2, 7, 12][i], 2, [5, 5, 6][i], 6, {
                motion: rise(i * 100),
                children: [
                  flow("text", eyebrow(name, { color: i === 1 ? "theme:onAccent" : "theme:accent" })),
                  flow("heading", h(price, "h2", { size: 72, weight: 700 })),
                  flow("text", t(line, "md")),
                  flow("button", btn("Buy ticket", "https://example.com/tickets", i === 1 ? "secondary" : "primary")),
                ],
              }),
            ]),
          ]),
          FOOT(),
        ),
    },
  ],
};
