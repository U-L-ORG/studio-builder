import { at, band, btn, eyebrow, fade, footer, h, img, nav, page, pageHero, quote, rise, section, settle, t, theme, titled, type SiteTemplate } from "./kit";

const NAV = () => nav([["Rooms", "/rooms"], ["Experiences", "/experiences"], ["Contact", "/book"]], ["Book your stay", "/book"]);
const FOOT = () =>
  footer(
    "Casa Alma",
    [
      ["Find us", "Camino del Faro 3\nMenorca, Spain"],
      ["Reservations", "stay@example.com\n+34 000 000 000"],
      ["Follow", "Instagram\nPinterest"],
    ],
    "© Casa Alma Hotel · Privacy",
    { cta: ["The sea is waiting.", "Check availability", "/book"], weight: 400, size: 140 },
  );

/** A room: photo, name with a line, and the nightly rate. */
const room = (name: string, line: string, rate: string, col: number, row: number, w: number, hgt: number, delay = 0) => [
  at("image", img(`${name}: bright room with linen bedding and a sea view`), col, row, w, hgt, { motion: settle(delay) }),
  titled(name, line, col, row + hgt, w - 2, 1, { level: "h3", weight: 400, delay: delay + 80 }),
  at("text", t(rate, "sm", { align: "end", color: "theme:muted" }), col + w - 2, row + hgt, 2, 1, { motion: fade(delay + 80) }),
];

export const hotel: SiteTemplate = {
  id: "hotel",
  name: "Casa Alma",
  kind: "Hotel",
  hint: "Sun-washed boutique hotel with rooms, experiences and a booking page.",
  theme: theme(
    "Casa Alma",
    { background: "#f5f0e8", surface: "#e9e1d3", text: "#26302b", muted: "#6b716b", accent: "#2f5d50", onAccent: "#f5f0e8", dark: "#1d2924", onDark: "#f5f0e8" },
    "Playfair Display",
    "Work Sans",
    17,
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
            at("image", img("The hotel's whitewashed terrace at golden hour, pool and sea beyond"), 1, 1, 18, 10, { motion: settle(0, true) }),
          ]),
          section(8, [
            at("text", eyebrow("Twelve rooms by the sea · Menorca", { align: "center" }), 4, 2, 12, 1, { motion: fade(100, true) }),
            at("heading", h("Slow mornings.\n_Salt in the air._", "h1", { size: 112, weight: 400, align: "center" }), 2, 3, 16, 3, { motion: rise(150, true) }),
            at("text", t("A restored 19th-century farmhouse on a quiet cove, with a pool, a kitchen garden and nowhere you need to be.", "lg", { align: "center" }), 5, 6, 10, 1, { motion: rise(250, true) }),
            at("button", btn("Book your stay", "/book"), 8, 7, 4, 1, { motion: rise(350, true) }),
          ]),
          section(10, [
            at("image", img("Breakfast laid out under the fig tree"), 2, 2, 5, 7, { motion: settle() }),
            at("text", eyebrow("The house"), 8, 3, 4, 1, { motion: fade() }),
            at("heading", h("A home first, a hotel second.", "h2", { size: 56, weight: 400 }), 8, 4, 6, 2, { motion: rise() }),
            at("text", t("Thick stone walls keep the rooms cool, the shutters open to the sea, and breakfast is whatever the garden gave us this morning.", "md"), 8, 6, 5, 2, { motion: rise(100) }),
            at("image", img("Detail of a hand-painted tile and a jug of wildflowers"), 15, 5, 3, 4, { motion: settle(200) }),
          ]),
          section(17, [
            at("heading", h("Rooms & suites", "h2", { size: 64, weight: 400 }), 2, 2, 8, 1, { motion: rise() }),
            at("button", btn("All rooms →", "/rooms", "text", { underline: false }), 15, 2, 3, 1),
            ...room("Garden room", "Courtyard view · 22 m²", "€240", 2, 4, 8, 5),
            ...room("Sea suite", "Private terrace · 38 m²", "€420", 10, 4, 8, 5, 120),
            at("carousel", { slides: [{ src: "", alt: "The pool at sunrise", caption: "The pool" }, { src: "", alt: "A reading corner in the library", caption: "The library" }, { src: "", alt: "Dinner on the terrace", caption: "The terrace" }], height: 480, arrows: true, dots: true, autoplay: true, interval: 5 }, 2, 11, 16, 6, { motion: settle() }),
          ]),
          band("theme:accent", 9, [
            at("text", eyebrow("Experiences", { color: "theme:onAccent" }), 2, 2, 4, 1),
            at("heading", h("Days that write themselves", "h2", { size: 64, weight: 400 }), 2, 3, 8, 2, { motion: rise() }),
            titled("Sailing the coves", "Half-day trips on our wooden llaüt.", 2, 6, 5, 2, { level: "h3", weight: 400, size: "md" }),
            titled("Kitchen garden dinners", "Five courses picked an hour before.", 7, 6, 5, 2, { level: "h3", weight: 400, size: "md", delay: 100 }),
            titled("Sunrise yoga", "On the terrace, every morning at seven.", 12, 6, 5, 2, { level: "h3", weight: 400, size: "md", delay: 200 }),
          ]),
          section(7, [...quote("“The kind of place you find once and quietly tell only your closest friends about.”", "— Travel Notes Magazine", 2, { size: 44, italic: true })]),
          FOOT(),
        ),
    },
    {
      name: "Rooms",
      route: "/rooms",
      build: () =>
        page(
          NAV(),
          pageHero("Rooms & suites", "Twelve rooms,\nall different.", "Every room has linen sheets, a rain shower, local ceramics and shutters that open to the light.", { size: 104, weight: 400 }),
          section(15, [
            ...room("Garden room", "Courtyard view · 22 m²", "€240", 2, 2, 8, 5),
            ...room("Sea room", "Sea view · 26 m²", "€310", 10, 2, 8, 5, 120),
            ...room("Sea suite", "Private terrace · 38 m²", "€420", 2, 9, 8, 5),
            ...room("The Tower", "Two floors, roof terrace · 55 m²", "€590", 10, 9, 8, 5, 120),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Experiences",
      route: "/experiences",
      build: () =>
        page(
          NAV(),
          pageHero("Experiences", "Stay a little\nlonger.", "Ask at the desk and we'll arrange it. Most things can be booked the evening before.", { size: 104, weight: 400, image: "A wooden boat anchored in a turquoise cove" }),
          section(8, [
            titled("Sailing the coves", "Half-day trips on our wooden llaüt, with a swim stop and lunch on board.", 2, 2, 5, 2, { level: "h3", weight: 400, size: "md" }),
            titled("Garden dinners", "Five courses at the long table, every Thursday and Saturday.", 7, 2, 5, 2, { level: "h3", weight: 400, size: "md", delay: 100 }),
            titled("Island by bike", "E-bikes and routes to hidden beaches and village cafés.", 12, 2, 5, 2, { level: "h3", weight: 400, size: "md", delay: 200 }),
            titled("Sunrise yoga", "On the terrace at seven, mats and tea provided.", 2, 5, 5, 2, { level: "h3", weight: 400, size: "md" }),
            titled("Massage", "In your room or under the olive trees.", 7, 5, 5, 2, { level: "h3", weight: 400, size: "md", delay: 100 }),
            titled("Private chef", "A dinner on your terrace for a special night.", 12, 5, 5, 2, { level: "h3", weight: 400, size: "md", delay: 200 }),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Book",
      route: "/book",
      build: () =>
        page(
          NAV(),
          section(10, [
            at("text", eyebrow("Reservations"), 2, 2, 5, 1, { motion: fade(0, true) }),
            at("heading", h("Come stay\nwith us.", "h1", { size: 112, weight: 400 }), 2, 3, 9, 3, { motion: rise(100, true) }),
            at("text", t("Book directly for our best rate, breakfast included and a late check-out when we can.", "lg"), 2, 6, 7, 1, { motion: rise(200, true) }),
            at("button", btn("Email reservations", "mailto:stay@example.com"), 2, 8, 4, 1, { motion: rise(300, true) }),
            at("button", btn("Call us", "tel:+34000000000", "secondary"), 6, 8, 3, 1, { motion: rise(350, true) }),
            at("accordion", { items: [{ title: "Check-in and check-out", text: "Check-in from 3pm, check-out by 11am. Ask us about early arrivals." }, { title: "Getting here", text: "Twenty minutes from the airport. We can arrange a transfer." }, { title: "Children and pets", text: "Children over 12 are welcome. Sadly no pets." }], single: true, openFirst: true }, 12, 3, 6, 5),
          ]),
          FOOT(),
        ),
    },
  ],
};
