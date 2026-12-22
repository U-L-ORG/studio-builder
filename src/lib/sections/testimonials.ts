import { band, section } from "../templates/kit";
import { at, fade, flow, h, label, photo, rise, spot, t, title, type Ground, type LibrarySection } from "./parts";

const kind = "Testimonials" as const;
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
];
