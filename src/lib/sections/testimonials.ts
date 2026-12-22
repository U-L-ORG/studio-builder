import { band, section } from "../templates/kit";
import { at, fade, flow, fx, group, h, label, of, panel, photo, pic, rise, spot, t, tiles, title, type Ground, type LibrarySection } from "./parts";

const kind = "Testimonials" as const;
const s = of(kind);
const stars = (ground: Ground = "page", align: "start" | "center" = "start") => t("★★★★★", "lg", { align, color: ground === "page" ? "theme:accent" : ground === "dark" ? "theme:onDark" : "theme:onAccent" });

export const TESTIMONIALS: LibrarySection[] = [
  {
    id: "reviews-cards",
    kind,
    label: "Three review cards",
    hint: "Star ratings, a short quote and a name on each card",
    build: () => {
      const review = (text: string, who: string, what: string, col: number, w: number, delay: number) =>
        at("card", { padding: 32, gap: 16, hover: { lift: 6, ms: 240 } }, col, 5, w, 3, {
          motion: rise(delay),
          children: [flow("text", stars()), flow("heading", h(text, "h3", { size: 22, weight: 500 })), flow("text", t(`**${who}**\n${what}`, "sm"))],
        });
      return section(8, [
        ...title("Reviews", "Kind words from our clients", { rows: 1, w: 16 }),
        review("“From the first call to the last detail, everything just worked.”", "Ana Marković", "Homeowner", 2, 5, 0),
        review("“They listened, asked the right questions and gave us more than we asked for.”", "James Porter", "Founder, Field & Co", 7, 6, 100),
        review("“I have already recommended them to three friends.”", "Lena Fischer", "Returning client", 13, 5, 200),
      ]);
    },
  },
  {
    id: "reviews-quote",
    kind,
    label: "One big quote",
    hint: "A single centred quote in large type",
    build: () =>
      section(8, [
        at("text", stars("page", "center"), 3, 2, 14, 1, { motion: fade() }),
        at("heading", h("“It felt like working with people who cared about the result as much as we did.”", "h2", { size: 54, weight: 500, align: "center" }), 3, 3, 14, 3, { motion: rise() }),
        at("text", t("**Marta Olsen**\nDirector, Harbour House", "md", { align: "center" }), 3, 6, 14, 1, { motion: fade(150) }),
      ]),
  },
  {
    id: "reviews-portrait",
    kind,
    label: "Quote with a portrait",
    hint: "The client's picture on the left, their words on the right",
    build: () =>
      band("theme:surface", 9, [
        photo("Portrait of the client", 2, 2, 6, 7),
        at("text", label("Client story"), 9, 2, 9, 1, { motion: fade() }),
        at("heading", h("“Bookings doubled in three months, and guests keep telling us how easy it was.”", "h2", { size: 48, weight: 500 }), 9, 3, 9, 4, { motion: rise(80) }),
        at("text", t("**David Moreau**\nOwner, Casa Lumen", "md"), 9, 7, 6, 1, { motion: fade(160) }),
      ]),
  },
  {
    id: "reviews-dark",
    kind,
    label: "Dark band with two quotes",
    hint: "A title on the left and two quotes on the right",
    build: () => {
      const said = (text: string, who: string, row: number, delay: number) => [
        at("divider", { thickness: 1 }, 9, row, 9, 1),
        at("heading", h(text, "h3", { size: 28, weight: 500 }), 9, row + 1, 9, 2, { motion: rise(delay) }),
        at("text", t(who, "sm"), 9, row + 3, 9, 1, { motion: fade(delay + 80) }),
      ];
      return band("theme:dark", 10, [
        ...title("In their words", "Why people\ncome back", { ground: "dark", w: 6, size: 56 }),
        ...said("“Friendly, fast and spotless. The only place I trust with this.”", "Nina Kovač, client since 2019", 2, 0),
        ...said("“They remembered my name, my order and my dog. What more could you want?”", "Tom Reyes, regular", 6, 100),
      ]);
    },
  },
  {
    id: "reviews-score",
    kind,
    label: "Rating and short reviews",
    hint: "Your average rating in huge type beside four short reviews",
    build: () => {
      const short = (text: string, who: string, col: number, row: number, i: number) =>
        at("stack", { gap: 6 }, col, row, 5, 2, { motion: rise(i * 80), m: spot(1, 7 + i * 2, 6, 2), children: [flow("text", stars()), flow("heading", h(text, "h4", { weight: 500 })), flow("text", t(who, "sm"))] });
      return section(6, [
        at("text", label("Rated by guests"), 2, 2, 5, 1, { motion: fade(), m: spot(1, 2, 6, 1) }),
        at("heading", h("4.9", "h2", { size: 140 }), 2, 3, 5, 2, { motion: rise(), m: spot(1, 3, 6, 2) }),
        at("text", t("Average of 320 reviews on Google.", "md"), 2, 5, 4, 1, { motion: fade(100), m: spot(1, 5, 6, 1) }),
        short("“Best evening we've had all year.”", "Sofia L.", 8, 2, 0),
        short("“Warm welcome, great advice.”", "Mark D.", 13, 2, 1),
        short("“Worth every minute of the drive.”", "Petra S.", 8, 4, 2),
        short("“We booked again the same night.”", "Omar H.", 13, 4, 3),
      ]);
    },
  },
  s("reviews-wall", "Wall of reviews", "Six short reviews on cards in three columns", () =>
    band("theme:surface", 11, [
      ...title("Reviews", "Loved by regulars", { rows: 1, w: 16, align: "center" }),
      tiles([["“Booked at nine, sorted by noon.”", "Petra S."], ["“The team explains everything twice, with a smile.”", "Omar H."], ["“Finally someone who calls back.”", "Lena F."], ["“Clean, quick and fairly priced.”", "Tom R."], ["“My mother won't go anywhere else.”", "Nina K."], ["“Ten out of ten. I'd give eleven.”", "Mark D."]].map(([q, w]) => panel([flow("text", stars()), flow("heading", h(q, "h3", { size: 23, weight: 500 })), flow("spacer", { height: 8 }), flow("text", t(w, "sm"))], { bg: "theme:background", pad: 30, props: { hover: { lift: 5, shadow: "sm", ms: 220 } } })), 3, 2, 5, 16, 5, { tablet: 2 }),
    ])),
  s("reviews-photos", "Clients with pictures", "Three clients with an upright picture, their words and their name", () =>
    section(12, [
      ...title("Stories", "People we have helped", { rows: 1, w: 16 }),
      tiles([["“I sleep through the night again.”", "Katarina, 41"], ["“Down 18 kilos, and still laughing.”", "Marko, 36"], ["“I ran my first ten at sixty.”", "Jelena, 60"]].map(([q, w]) => group([pic(`Portrait of ${w}`, 360, fx("tone")), flow("heading", h(q, "h3", { size: 28, weight: 500 })), flow("text", t(w, "md"))], 14)), 3, 2, 5, 16, 7, { gap: 24 }),
    ]), "Fitness", "Health"),
  s("reviews-accent", "Quote on your colour", "A long quote in large type with a round portrait on your accent colour", () =>
    band("theme:accent", 9, [
      photo("Portrait of the client", 2, 2, 4, 4, { style: { radius: 999 }, m: spot(1, 2, 3, 3) }),
      at("heading", h("“They took a list of problems and gave us back a place we are proud to show our own clients.”", "h2", { size: 60, weight: 500 }), 7, 2, 11, 5, { motion: rise(), m: spot(1, 6, 6, 3) }),
      at("text", t("**Sofia Lindqvist**\nManaging director, Northlight", "md"), 7, 7, 8, 1, { motion: fade(120), m: spot(1, 9, 6, 1) }),
    ])),
  s("reviews-moving", "Reviews that glide", "Two rows of short reviews moving in opposite directions", () =>
    band("theme:dark", 7, [
      ...title("Kind words", "Over 600 reviews", { ground: "dark", rows: 1, w: 16, align: "center" }),
      at("marquee", { items: ["“The best morning of my week.”", "“Friendly and spotless.”", "“Worth the trip.”", "“I tell everyone.”"].map((text) => ({ src: "", text })), size: 34, gap: 72, speed: "slow", style: { weight: 500 } }, 1, 5, 18, 1),
      at("marquee", { items: ["“Fast, fair and funny.”", "“Like visiting friends.”", "“They thought of everything.”"].map((text) => ({ src: "", text })), size: 34, gap: 72, speed: "slow", direction: "right", style: { weight: 500 } }, 1, 6, 18, 1),
    ])),
  s("reviews-result", "Quote with results", "A client's words beside three figures that prove them", () =>
    section(9, [
      at("text", label("Case: Field & Co"), 2, 2, 9, 1, { motion: fade() }),
      at("heading", h("“We expected a nicer website. We got a better business.”", "h2", { size: 60, weight: 500 }), 2, 3, 10, 4, { motion: rise() }),
      at("text", t("**James Porter**, founder", "md"), 2, 7, 8, 1, { motion: fade(120) }),
      ...[["+63%", "enquiries"], ["2 min", "to book, was 9"], ["12", "new shops asked to join"]].map(([n, x], i) => at("stack", { gap: 10 }, 13, 2 + i * 2, 5, 2, { motion: rise(i * 80), children: [flow("divider", { thickness: 1 }), flow("heading", h(n, "h3", { size: 56, color: "theme:accent" })), flow("text", t(x, "md"))] })),
    ]), "Software", "Creative"),
  s("reviews-story", "Quotes that change as you scroll", "The section stays while three clients take turns, each with a picture", () => band("theme:surface", 9, [at("story", { kind: "swap", side: "left", items: [["“It felt easy from day one.”", "Ana Marković, homeowner"], ["“They found the mistake three others had missed.”", "Peter Lang, architect"], ["“We are already planning the next one together.”", "Ivy Chen, café owner"]].map(([title, text]) => ({ title, text, src: "", alt: "" })) }, 2, 1, 16, 9)])),
  s("reviews-press", "Large stars", "Five very large stars, a score and one sentence", () =>
    section(7, [
      at("heading", h("★★★★★", "h2", { size: 110, align: "center", color: "theme:accent" }), 2, 2, 16, 2, { motion: rise() }),
      at("heading", h("4.9 of 5, from 1,280 guests", "h3", { size: 44, weight: 500, align: "center" }), 2, 4, 16, 1, { motion: rise(80) }),
      at("text", t("[Read them on Google](#)   [Read them on Tripadvisor](#)", "md", { align: "center" }), 2, 5, 16, 1, { motion: fade(140) }),
    ]), "Hotel", "Restaurant"),
];
