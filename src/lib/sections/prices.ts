import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, h, label, photo, priced, rise, spot, t, title, type LibrarySection } from "./parts";

const kind = "Price lists" as const;

/** A plan as a card. The featured one is filled with the accent colour. */
const plan = (name: string, price: string, about: string, includes: string, col: number, w: number, featured: boolean, delay: number) =>
  at("card", { padding: 32, gap: 14, hover: { lift: 6, ms: 240 }, style: { bg: featured ? "theme:accent" : "theme:surface" } }, col, 6, w, 5, {
    motion: rise(delay),
    children: [
      flow("text", label(name, featured ? "accent" : "page")),
      flow("heading", h(price, "h3", { size: 56 })),
      flow("text", t(about, "md")),
      flow("divider", { thickness: 1 }),
      flow("text", t(includes, "md", { lh: 1.9 })),
      flow("button", btn("Choose " + name, "#", featured ? "primary" : "secondary")),
    ],
  });

export const PRICES: LibrarySection[] = [
  {
    id: "prices-plans",
    kind,
    label: "Three plans",
    hint: "Three cards side by side, with the middle one in your accent colour",
    build: () =>
      section(11, [
        ...title("Pricing", "Pick what fits you.", { rows: 1, w: 16, align: "center" }),
        at("text", t("Clear prices with nothing hidden. Change or stop whenever you like.", "lg", { align: "center" }), 5, 4, 10, 1, { motion: rise(80) }),
        plan("Basic", "€29", "For getting started.", "One visit a month\nEmail support\nCancel any time", 2, 5, false, 0),
        plan("Plus", "€59", "What most people choose.", "Four visits a month\nPriority booking\nCancel any time", 7, 6, true, 100),
        plan("Premium", "€99", "For the full experience.", "Unlimited visits\nPersonal contact\nCancel any time", 13, 5, false, 200),
      ]),
  },
  {
    id: "prices-columns",
    kind,
    label: "Two-column price list",
    hint: "Services with their prices in two groups, for salons and clinics",
    build: () =>
      section(10, [
        ...title("Price list", "Treatments and prices", { rows: 1, w: 16 }),
        at("heading", h("Hair", "h3"), 2, 5, 7, 1, { motion: rise() }),
        priced("Cut and finish", "€45", "Wash, cut and styling, 45 minutes", 2, 6, 7),
        priced("Colour", "from €80", "Full colour with a gloss, 2 hours", 2, 7, 7, { delay: 60 }),
        priced("Highlights", "from €110", "Hand-painted, with toner, 2.5 hours", 2, 8, 7, { delay: 120 }),
        priced("Blow-dry", "€30", "Wash and styling, 30 minutes", 2, 9, 7, { delay: 180 }),
        at("heading", h("Face and hands", "h3"), 11, 5, 7, 1, { motion: rise(100) }),
        priced("Signature facial", "€70", "Cleanse, mask and massage, 60 minutes", 11, 6, 7, { delay: 100 }),
        priced("Express facial", "€40", "A quick refresh, 30 minutes", 11, 7, 7, { delay: 160 }),
        priced("Manicure", "€28", "Shape, care and polish, 40 minutes", 11, 8, 7, { delay: 220 }),
        priced("Pedicure", "€38", "Soak, care and polish, 50 minutes", 11, 9, 7, { delay: 280 }),
      ]),
  },
  {
    id: "prices-photo",
    kind,
    label: "Price list with a picture",
    hint: "A tall picture beside a short list of prices",
    build: () =>
      band("theme:surface", 10, [
        photo("Someone enjoying the service", 2, 2, 7, 8),
        at("text", label("Prices"), 11, 2, 7, 1, { motion: fade() }),
        at("heading", h("Simple,\nhonest prices.", "h2", { size: 56 }), 11, 3, 7, 2, { motion: rise() }),
        priced("First consultation", "Free", "We listen, look and plan together", 11, 5, 7),
        priced("Single session", "€60", "60 minutes, one to one", 11, 6, 7, { delay: 60 }),
        priced("Five sessions", "€270", "Use them within six months", 11, 7, 7, { delay: 120 }),
        priced("Ten sessions", "€500", "Our best value", 11, 8, 7, { delay: 180 }),
        at("button", btn("Book a session", "#"), 11, 9, 4, 1, { motion: rise(240) }),
      ]),
  },
  {
    id: "prices-rows",
    kind,
    label: "Big rows",
    hint: "One wide row per service, with the price in large type",
    build: () => {
      const row = (name: string, about: string, price: string, r: number, i: number) => [
        at("divider", { thickness: 1 }, 2, r, 16, 1, { m: spot(1, 5 + i * 3, 6, 1) }),
        at("heading", h(name, "h3", { size: 32 }), 2, r + 1, 6, 1, { motion: rise(i * 60), m: spot(1, 6 + i * 3, 4, 1) }),
        at("text", t(about, "md"), 8, r + 1, 6, 1, { motion: rise(i * 60 + 40), m: spot(1, 7 + i * 3, 6, 1) }),
        at("heading", h(price, "h3", { size: 32, align: "end" }), 14, r + 1, 4, 1, { motion: fade(i * 60 + 80), m: spot(5, 6 + i * 3, 2, 1) }),
      ];
      return section(12, [
        ...title("What it costs", "Services", { rows: 1, w: 12, size: 72, phone: true }),
        ...row("Brand identity", "Logo, colours, type and a guide your team can use.", "€2,400", 4, 0),
        ...row("Website", "Design, build and launch of a site up to ten pages.", "€3,800", 6, 1),
        ...row("Photography", "A full day on location with 40 edited pictures.", "€900", 8, 2),
        ...row("Monthly care", "Per month: updates, backups and small changes.", "€120", 10, 3),
      ]);
    },
  },
  {
    id: "prices-single",
    kind,
    label: "One offer",
    hint: "A single package on a dark band: the price on the left, what is included on the right",
    build: () =>
      band("theme:dark", 9, [
        at("text", label("Everything included", "dark"), 2, 2, 8, 1, { motion: fade() }),
        at("heading", h("One price.\nNo surprises.", "h2", { size: 72 }), 2, 3, 8, 2, { motion: rise() }),
        at("heading", h("€490", "h3", { size: 112 }), 2, 5, 8, 2, { motion: rise(80) }),
        at("text", t("Per person, for the whole weekend.", "md"), 2, 7, 6, 1, { motion: fade(120) }),
        at("button", cta("Save your place", "dark"), 2, 8, 4, 1, { motion: rise(160) }),
        ...["Two nights in a double room", "Breakfast and dinner every day", "Guided walk with a local", "Access to the pool and sauna", "Free cancellation up to 14 days before"].map((x, i) =>
          at("text", t(x, "lg", { color: "theme:onDark" }), 11, 3 + i, 7, 1, { motion: rise(i * 60) }),
        ),
      ]),
  },
];
