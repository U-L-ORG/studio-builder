import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, h, label, of, panel, part, photo, priced, rise, spot, t, ticks, tiles, title, type LibrarySection } from "./parts";

const kind = "Price lists" as const;
const s = of(kind);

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
  s("prices-dark", "Three plans on dark", "Three outlined cards on a dark band; a light runs around the middle one", () =>
    band("theme:dark", 11, [
      ...title("Membership", "Train your way", { ground: "dark", rows: 1, w: 16, align: "center", size: 72 }),
      tiles([["Day pass", "€15", "One day, everything open"], ["Monthly", "€49", "All classes, no fixed term"], ["Yearly", "€39", "A month, billed once a year"]].map(([a, p, b], i) => panel([flow("text", label(a, "dark")), flow("heading", h(p, "h3", { size: 84 })), flow("text", t(b, "md")), flow("divider", { thickness: 1 }), flow("text", t(ticks("Gym floor and sauna", i ? "All classes" : "One class", i > 1 ? "Two guests a month" : "Towel service"), "md", { lh: 2 })), flow("button", i === 1 ? cta("Join now", "dark") : btn("Choose", "#", "secondary"))], { bg: "theme:dark", pad: 32, gap: 16, style: { borderWidth: 1, borderColor: "theme:muted" }, props: i === 1 ? fx("ring") : {} })), 3, 2, 5, 16, 5),
    ]), "Fitness"),
  s("prices-two", "Two plans", "Two large cards side by side, for a simple choice", () =>
    section(10, [
      ...title("Prices", "Two ways to work with us", { rows: 1, w: 16, align: "center" }),
      tiles([["By the hour", "€85", "For small jobs and quick questions.", "accent"], ["By the project", "from €2,400", "For everything with a beginning and an end.", ""]].map(([a, p, b, c]) => panel([flow("heading", h(a, "h3", { size: 32, weight: 500 })), flow("heading", h(p, "h3", { size: 68 })), flow("text", t(b, "lg")), flow("spacer", { height: 8 }), flow("text", t(ticks("One contact throughout", "A written plan first", "Pay when you're happy"), "md", { lh: 2.1 })), flow("button", { ...btn("Get in touch", "#"), fullWidth: false })], { bg: c ? "theme:accent" : "theme:surface", pad: 48, gap: 14 })), 2, 2, 5, 16, 5),
    ])),
  s("prices-groups", "Groups that open", "Groups of prices that open one by one, beside a tall picture", () =>
    band("theme:surface", 10, [
      photo("Your service up close", 2, 2, 6, 8, { fx: fx("drift") }),
      ...title("Prices", "What things cost", { rows: 1, w: 8, col: 9 }),
      at("accordion", { items: [{ title: "Women", text: "Cut and finish **€45**, colour from **€80**, highlights from **€110**." }, { title: "Men", text: "Cut **€28**, cut and beard **€40**, beard trim **€15**." }, { title: "Children", text: "Up to six years **€15**, up to twelve years **€20**." }, { title: "Weddings", text: "A trial and the big day **€220**. We come to you." }], single: true, openFirst: true, style: { size: 19 } }, 9, 5, 9, 4, { motion: rise(80) }),
      at("button", btn("Book now", "#"), 9, 9, 3, 1, { motion: fade(140) }),
    ]), "Beauty"),
  s("prices-calm", "Fees explained", "A short text on how you charge with three clear figures, for law and consulting", () =>
    section(10, [
      ...title("Fees", "What our\nadvice costs", { rows: 2, w: 7, size: 60 }),
      at("text", t("You always know the price before we start. The first conversation is free, and we tell you honestly if you don't need us.", "lg"), 2, 5, 6, 2, { motion: rise(80) }),
      at("button", btn("Get an estimate", "#", "secondary"), 2, 7, 4, 1, { motion: fade(120) }),
      ...[["First conversation", "30 minutes, in person or by phone", "Free"], ["Hourly work", "Billed by the quarter hour", "€140"], ["Fixed packages", "Contracts, wills and company set-up", "from €290"]].map(([a, b, p], i) => at("stack", { gap: 10 }, 10, 2 + i * 2, 8, 2, { motion: rise(i * 80), children: [flow("divider", { thickness: 1 }), part("heading", h(a, "h3", { size: 28, weight: 500 }), 8), part("heading", h(p, "h3", { size: 28, weight: 500, align: "end" }), 4), flow("text", t(b, "md"))] })),
      at("text", t("All prices without VAT.", "sm"), 10, 8, 8, 1, { motion: fade(200) }),
    ]), "Law"),
  s("prices-season", "Prices by season", "Room prices for three seasons in a clear table", () =>
    band("theme:surface", 12, [
      ...title("Prices per night", "When will you come?", { rows: 1, w: 16, phone: true }),
      ...["Oct to Apr", "May, Jun, Sep", "Jul and Aug"].map((x, i) => at("text", label(x, "page", "end"), 9 + i * 3, 5, 3, 1, { motion: fade(i * 60), m: spot(1 + i * 2, 5, 2, 1) })),
      ...[["Courtyard room", "€110", "€135", "€170"], ["Garden room", "€125", "€155", "€195"], ["Attic suite", "€190", "€230", "€290"]].flatMap(([a, ...p], i) => [
        at("divider", { thickness: 1 }, 2, 6 + i * 2, 16, 1, { m: spot(1, 6 + i * 3, 6, 1) }),
        at("heading", h(a, "h3", { size: 32, weight: 500 }), 2, 7 + i * 2, 7, 1, { motion: rise(i * 60), m: spot(1, 7 + i * 3, 6, 1) }),
        ...p.map((x, k) => at("text", t(`**${x}**`, "lg", { align: "end", color: "theme:text" }), 9 + k * 3, 7 + i * 2, 3, 1, { motion: fade(i * 60 + k * 40), m: spot(1 + k * 2, 8 + i * 3, 2, 1) })),
      ]),
    ]), "Hotel"),
  s("prices-ticket", "Tickets", "Three tickets with a large price and a button each", () =>
    band("theme:surface", 9, [
      ...title("Tickets", "Choose your seat", { rows: 1, w: 16, size: 72 }),
      tiles([["Early bird", "€180", "Until 31 March"], ["Regular", "€240", "All three days"], ["Team of five", "€980", "Bring your people"]].map(([a, p, b]) => panel([part("heading", h(a, "h3", { size: 28 }), 7), part("text", t(b, "sm", { align: "end" }), 5), flow("spacer", { height: 36 }), flow("divider", { thickness: 1 }), part("heading", h(p, "h3", { size: 52 }), 6), part("button", btn("Buy", "#"), 6)], { bg: "theme:background", pad: 28, gap: 14, props: { hover: { lift: 6, ms: 220 } } })), 3, 2, 5, 16, 3, { tablet: 1 }),
    ]), "Events", "Education"),
];
