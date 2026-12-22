import { band, btn, section } from "../templates/kit";
import { at, fade, flow, fx, group, h, label, of, panel, part, photo, pic, rise, rule, settle, spot, t, tiles, title, type LibrarySection } from "./parts";

/* Client logos, awards and press, promises, comparisons: sections that help people trust and choose. */

const NAMES = ["Northwind", "Lumen", "Halden", "Oakridge", "Mirela", "Fjord", "Atlas", "Savant"];
const logo = (n: string) => ({ text: n, size: "lg", align: "center", style: { weight: 700, letterSpacing: -0.02, size: 24, color: "theme:text" } });

const logos = of("Client logos");
const LOGOS: LibrarySection[] = [
  logos("logos-row", "One quiet row", "A short line and five names; swap each for a logo image", () => section(4, [at("text", t("Trusted by teams who care about the details", "md", { align: "center" }), 2, 2, 16, 1, { motion: fade() }), tiles(NAMES.slice(0, 5).map((n) => group([flow("text", logo(n))])), 5, 2, 3, 16, 1, { mobile: 2, tablet: 5 })])),
  logos("logos-moving", "Moving strip", "Names or logos that glide past without end", () =>
    band("theme:surface", 4, [
      at("text", label("In good company", "page", "center"), 2, 2, 16, 1, { motion: fade() }),
      at("marquee", { items: NAMES.map((text) => ({ src: "", text })), size: 34, gap: 72, speed: "slow", gray: true, style: { weight: 700, letterSpacing: -0.02 } }, 1, 3, 18, 1),
    ])),
  logos("logos-grid", "Boxes", "Eight names in a grid of boxes that lift under the mouse", () =>
    section(8, [
      ...title("Clients", "People we work with", { rows: 1, w: 16 }),
      tiles(NAMES.map((n) => panel([flow("spacer", { height: 26 }), flow("text", logo(n)), flow("spacer", { height: 26 })], { pad: 14, props: { hover: { lift: 4, shadow: "sm", ms: 200 } } })), 4, 2, 5, 16, 3, { mobile: 2 }),
    ])),
  logos("logos-dark", "Dark, title on the left", "A title on the left and six names on the right of a dark band", () =>
    band("theme:dark", 6, [
      at("text", label("Partners", "dark"), 2, 2, 5, 1, { motion: fade() }),
      at("heading", h("We like working\nwith the best", "h2", { size: 44 }), 2, 3, 6, 2, { motion: rise() }),
      tiles(NAMES.slice(0, 6).map((n) => group([flow("text", { ...logo(n), style: { ...logo(n).style, color: "theme:onDark" } }), flow("spacer", { height: 20 })])), 3, 9, 3, 9, 2, { mobile: 2, tablet: 3 }),
    ])),
  logos("logos-story", "Logos with a quote", "One client's quote over a row of names", () =>
    section(9, [
      at("heading", h("“They think along, deliver on time and make our team better.”", "h2", { size: 56, weight: 500, align: "center" }), 3, 2, 14, 3, { motion: rise() }),
      at("text", t("**Klara Winter**, head of marketing at Northwind", "md", { align: "center" }), 3, 5, 14, 1, { motion: fade(100) }),
      rule(7),
      tiles(NAMES.slice(0, 5).map((n) => group([flow("text", logo(n))])), 5, 2, 8, 16, 1, { mobile: 2, tablet: 5 }),
    ])),
  logos("logos-double", "Two strips", "Two rows of names moving in opposite directions on a dark band", () =>
    band("theme:dark", 4, [
      at("marquee", { items: NAMES.slice(0, 5).map((text) => ({ src: "", text })), size: 56, gap: 80, speed: "slow", style: { weight: 600 } }, 1, 2, 18, 1),
      at("marquee", { items: NAMES.slice(3).map((text) => ({ src: "", text })), size: 56, gap: 80, speed: "slow", direction: "right", style: { weight: 600 } }, 1, 3, 18, 1),
    ])),
];

const awards = of("Awards and press");
const row = (year: string, name: string, what: string, i: number, start: number) => [
  rule(start + i * 2, 2, 16, spot(1, 5 + i * 3, 6, 1)),
  at("text", t(year, "md"), 2, start + 1 + i * 2, 2, 1, { motion: fade(i * 50), m: spot(1, 6 + i * 3, 1, 1) }),
  at("heading", h(name, "h3", { size: 34, weight: 500 }), 4, start + 1 + i * 2, 8, 1, { motion: rise(i * 50), m: spot(2, 6 + i * 3, 5, 1) }),
  at("text", t(what, "md", { align: "end" }), 12, start + 1 + i * 2, 6, 1, { motion: fade(i * 50 + 50), m: spot(1, 7 + i * 3, 6, 1) }),
];
const AWARDS: LibrarySection[] = [
  awards("awards-list", "List of awards", "Year, award and project, one per line", () =>
    section(13, [
      ...title("Recognition", "Awards", { rows: 1, w: 12, size: 80, phone: true }),
      ...row("2025", "Interior of the Year", "Harbour House", 0, 5), ...row("2024", "Best Small Practice", "The whole team", 1, 5), ...row("2023", "Timber Prize, winner", "Forest Library", 2, 5), ...row("2021", "Young Studio, shortlist", "Courtyard Homes", 3, 5),
    ]), "Creative", "Property"),
  awards("awards-press", "What the papers say", "Three short quotes from newspapers and magazines", () =>
    band("theme:surface", 8, [
      ...title("In the press", "Kind words in print", { rows: 1, w: 16, align: "center" }),
      tiles([["“The best new table in town.”", "The Daily Plate"], ["“Quietly brilliant, from the bread to the bill.”", "City Weekend"], ["“Go now, before everyone else does.”", "Good Table Guide"]].map(([q, who]) => group([flow("heading", h(q, "h3", { size: 32, weight: 500, align: "center" })), flow("text", t(who, "sm", { align: "center", weight: 700, color: "theme:accent" }))], 18)), 3, 2, 5, 16, 3, { gap: 48 }),
    ]), "Restaurant", "Hotel"),
  awards("awards-badges", "Round badges", "Four round badges in your colours; the first one slowly turns", () =>
    section(9, [
      ...title("Certified", "Checked by others, too", { rows: 1, w: 16, align: "center", phone: true }),
      ...[["ISO", "9001"], ["10", "years"], ["Top", "rated"], ["100%", "green energy"]].map(([a, b], i) => {
        const bg = ["theme:accent", "theme:surface", "theme:dark", "theme:surface"][i];
        return at("card", { padding: 0, gap: 0, align: "center", style: { bg, radius: 999 }, ...fx("sway") }, 3 + i * 4, 5, 3, 3, { motion: settle(i * 80), m: spot(1 + (i % 2) * 3, 5 + Math.floor(i / 2) * 3, 3, 3), children: [flow("spacer", { height: 72 }), flow("heading", h(a, "h3", { size: 40, align: "center" })), flow("text", t(b, "sm", { align: "center" }))] });
      }),
    ])),
  awards("awards-feature", "One big article", "A picture, a headline from the press and a link to the article", () =>
    band("theme:dark", 9, [
      photo("The magazine cover or the article's picture", 2, 2, 7, 7, { fx: fx("wipe") }),
      at("text", label("As seen in Form Magazine", "dark"), 10, 2, 8, 1, { motion: fade() }),
      at("heading", h("“A house that makes you want to slow down.”", "h2", { size: 60, weight: 500 }), 10, 3, 8, 4, { motion: rise() }),
      at("text", t("Issue 48, spring 2025", "md"), 10, 7, 8, 1, { motion: fade(100) }),
      at("button", btn("Read the article", "#", "secondary"), 10, 8, 4, 1, { motion: rise(140) }),
    ]), "Creative", "Property"),
  awards("awards-strip", "Press strip", "Names of magazines moving past, with a small label", () =>
    band("theme:surface", 3, [
      at("text", label("As seen in"), 2, 2, 3, 1, { m: spot(1, 2, 6, 1) }),
      at("marquee", { items: ["The Daily Plate", "City Weekend", "Form Magazine", "Good Table Guide", "Morning Post"].map((text) => ({ src: "", text })), size: 26, gap: 64, speed: "slow", style: { weight: 600, italic: true } }, 5, 2, 14, 1, { m: spot(1, 3, 6, 1) }),
    ])),
];

const promises = of("Promises");
const PROMISES: LibrarySection[] = [
  promises("promise-row", "Four in a row", "Four short promises under each other's titles, for under a hero", () =>
    band("theme:surface", 3, [tiles([["Free delivery", "On orders over €50"], ["30-day returns", "No questions asked"], ["2-year guarantee", "On everything we sell"], ["Real people", "Here every day until 20:00"]].map(([a, b]) => group([flow("heading", h(a, "h3", { size: 21 })), flow("text", t(b, "sm"))], 4)), 4, 2, 2, 16, 1, { mobile: 2, gap: 24 })]), "Shop"),
  promises("promise-guarantee", "Guarantee", "One strong guarantee with a round seal on a dark band", () =>
    band("theme:dark", 8, [
      at("card", { padding: 0, gap: 0, align: "center", style: { bg: "theme:onDark", radius: 999, color: "theme:dark" }, ...fx("pulse") }, 2, 2, 6, 6, { motion: settle(), m: spot(1, 2, 6, 6), children: [flow("spacer", { height: 150 }), flow("heading", h("100%", "h3", { size: 88, align: "center" })), flow("text", t("Money back", "lg", { align: "center" }))] }),
      at("heading", h("Happy, or your\nmoney back", "h2", { size: 76 }), 9, 2, 9, 3, { motion: rise(80), m: spot(1, 9, 6, 2) }),
      at("text", t("If something isn't right, tell us within 30 days. We fix it, or you get back every cent. No forms and no small print.", "lg", { color: "theme:onDark" }), 9, 5, 8, 2, { motion: rise(140), m: spot(1, 11, 6, 1) }),
    ])),
  promises("promise-cards", "Three promises", "Three cards with a tick, a promise and what is behind it", () =>
    section(9, [
      ...title("Our word", "Three things you can count on", { rows: 1, w: 16 }),
      tiles([["We come when we say", "If we are more than 15 minutes late, the first hour is free."], ["We stick to the price", "The quote is the bill. Extra work only starts after you say yes."], ["We leave it clean", "Shoes off, floors covered and everything swept before we go."]].map(([a, b]) => panel([flow("heading", h("✓", "h3", { size: 44, color: "theme:accent" })), flow("spacer", { height: 20 }), flow("heading", h(a, "h3", { size: 28 })), flow("text", t(b, "md"))], { pad: 36 })), 3, 2, 5, 16, 4),
    ]), "Trades"),
  promises("promise-green", "Good for the planet", "What you do for the environment, with a picture and three facts", () =>
    section(10, [
      photo("Where your materials come from", 9, 2, 9, 8, { fx: fx("drift"), m: spot(1, 2, 6, 4) }),
      at("text", label("Sustainability"), 2, 2, 6, 1, { motion: fade(), m: spot(1, 6, 6, 1) }),
      at("heading", h("Made to last,\nnot to landfill", "h2", { size: 54 }), 2, 3, 6, 2, { motion: rise(), m: spot(1, 7, 6, 1) }),
      ...[["100%", "recycled packaging"], ["80 km", "is the furthest supplier"], ["Free", "repairs, for as long as you own it"]].map(([n, x], i) => at("stack", { gap: 8 }, 2, 5 + i, 6, 1, { motion: rise(i * 80), m: spot(1, 8 + i, 6, 1), children: [flow("divider", { thickness: 1 }), part("heading", h(n, "h3", { size: 28, color: "theme:accent" }), 4), part("text", t(x, "md"), 8)] })),
      at("button", btn("Read more", "#", "secondary"), 2, 8, 3, 1, { motion: fade(200), m: spot(1, 11, 6, 1) }),
    ]), "Shop"),
  promises("promise-big", "Promises in large type", "Four short sentences in large type on your accent colour", () =>
    band("theme:accent", 9, ["We answer within a day.", "We say what it costs.", "We finish what we start.", "We are still here after."].map((x, i) => at("heading", h(x, "h2", { size: 84 }), 2 + (i % 2) * 2, 2 + i * 2, 14, 1, { motion: rise(i * 80), m: spot(1, 2 + i, 6, 1) })))),
];

const compare = of("Comparisons");
/** A table of plain blocks: names on the left and one column per choice. */
const grid = (head: string[], rows: string[][], row0: number, o: { featured?: number } = {}) => {
  const cols = head.length;
  const w = Math.floor(10 / cols);
  return [
    ...head.map((x, i) => at("heading", h(x, "h3", { size: 22, align: "center", color: i === o.featured ? "theme:accent" : undefined }), 8 + i * w, row0, w, 1, { motion: fade(i * 60), m: spot(1 + i * (6 / cols), 5, 6 / cols, 1) })),
    ...rows.flatMap((r, i) => [
      rule(row0 + 1 + i * 2, 2, 16, spot(1, 6 + i * 3, 6, 1)),
      at("text", t(`**${r[0]}**`, "md", { color: "theme:text" }), 2, row0 + 2 + i * 2, 6, 1, { motion: rise(i * 40), m: spot(1, 7 + i * 3, 6, 1) }),
      ...r.slice(1).map((x, k) => at("text", t(x, "md", { align: "center", ...(k === o.featured ? { weight: 700, color: "theme:accent" } : {}) }), 8 + k * w, row0 + 2 + i * 2, w, 1, { motion: fade(i * 40 + 40), m: spot(1 + k * (6 / cols), 8 + i * 3, 6 / cols, 1) })),
    ]),
  ];
};
const COMPARISONS: LibrarySection[] = [
  compare("compare-us", "Us and the others", "Two lists side by side: the usual way, and your way in your accent colour", () =>
    section(9, [
      ...title("The difference", "The usual way, and ours", { rows: 1, w: 16, align: "center" }),
      tiles(
        [
          panel([flow("heading", h("The usual way", "h3", { size: 34 })), flow("text", t("✕  Prices on request\n✕  A new contact every time\n✕  Weeks of waiting\n✕  Extra costs at the end", "lg", { lh: 2.2 }))], { pad: 48, gap: 20 }),
          panel([flow("heading", h("With us", "h3", { size: 34 })), flow("text", t("✓  A fixed price up front\n✓  One person you know\n✓  A date you can plan with\n✓  The quote is the bill", "lg", { lh: 2.2 }))], { pad: 48, gap: 20, bg: "theme:accent" }),
        ],
        2, 2, 5, 16, 4,
      ),
    ])),
  compare("compare-plans", "Plan table", "Three plans compared line by line", () =>
    section(16, [
      ...title("Compare plans", "What you get with each", { rows: 1, w: 16, phone: true }),
      ...grid(["Basic", "Plus", "Premium"], [["People", "1", "5", "No limit"], ["Storage", "5 GB", "50 GB", "500 GB"], ["Reports", "✕", "✓", "✓"], ["Own web address", "✕", "✓", "✓"], ["Phone support", "✕", "✕", "✓"]], 5, { featured: 1 }),
    ]), "Software"),
  compare("compare-models", "Three models", "Three products with pictures and their differences under each", () =>
    band("theme:surface", 11, [
      ...title("Which one is yours?", "Find your size", { rows: 1, w: 16, align: "center" }),
      tiles([["City", "€890", "9 kg\n25 km a day\nFolds in ten seconds"], ["Tour", "€1,290", "14 kg\n90 km a day\nTakes two bags"], ["Cargo", "€1,990", "24 kg\n60 km a day\nCarries two children"]].map(([a, p, b]) => group([pic(`The ${a} model from the side`, 260, fx("hoverzoom")), flow("heading", h(a, "h3", { size: 34, align: "center" })), flow("text", t(p, "lg", { align: "center", weight: 700, color: "theme:accent" })), flow("divider", { thickness: 1 }), flow("text", t(b, "md", { align: "center", lh: 2 }))], 14)), 3, 2, 5, 16, 6, { gap: 32 }),
    ]), "Shop"),
  compare("compare-dark", "Before and with you", "Two columns of sentences on a dark band: life before, and life after", () =>
    band("theme:dark", 8, [
      at("heading", h("Before", "h2", { size: 72, weight: 500 }), 2, 2, 7, 1, { motion: rise(), m: spot(1, 2, 6, 1) }),
      at("heading", h("After", "h2", { size: 72, weight: 500 }), 11, 2, 7, 1, { motion: rise(80), m: spot(1, 8, 6, 1) }),
      ...["Three tools that don't talk to each other", "Sunday evenings spent on paperwork", "Finding out too late", "Hoping nobody calls in sick"].map((x, i) => at("stack", { gap: 20 }, 2, 4 + i, 7, 1, { motion: rise(i * 60), m: spot(1, 3 + i, 6, 1), children: [flow("divider", { thickness: 1 }), flow("text", t(x, "lg"))] })),
      ...["One screen with everything on it", "Paperwork that does itself", "A message before it becomes a problem", "A plan that still works on a Monday"].map((x, i) => at("stack", { gap: 20 }, 11, 4 + i, 7, 1, { motion: rise(i * 60 + 80), m: spot(1, 9 + i, 6, 1), children: [flow("divider", { thickness: 1 }), flow("text", t(x, "lg", { color: "theme:onDark", weight: 600 }))] })),
    ]), "Software"),
];

export { LOGOS, AWARDS, PROMISES, COMPARISONS };
