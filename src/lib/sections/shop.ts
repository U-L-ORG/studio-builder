import { band, btn, section } from "../templates/kit";
import { at, cta, fade, filtered, flow, fx, group, h, label, of, panel, part, photo, pic, rise, rule, spot, t, tiles, title, under, type LibrarySection } from "./parts";

/* Products and listings (homes, rooms, courses). */

const products = of("Products");
const ITEMS: [string, string, string][] = [["Linen shirt", "Sand", "€89"], ["Wool throw", "Moss green", "€120"], ["Oak stool", "Natural oil", "€145"], ["Clay vase", "Unglazed", "€48"], ["Table lamp", "Brass", "€210"], ["Canvas bag", "Undyed", "€65"]];
const item = (i: number, height: number, buy = false) =>
  group([pic(`${ITEMS[i][0]} on a plain background`, height, fx("hoverzoom")), part("heading", h(ITEMS[i][0], "h3", { size: 21, weight: 600 }), 8), part("text", t(ITEMS[i][2], "md", { align: "end", weight: 600, color: "theme:text" }), 4), flow("text", t(ITEMS[i][1], "sm")), ...(buy ? [flow("button", btn("Add to bag", "#", "secondary"))] : [])], 8);

const PRODUCTS: LibrarySection[] = [
  products("products-four", "Four in a row", "Four products with picture, name and price", () => section(10, [...title("New in", "Just arrived", { rows: 1, w: 12 }), at("button", btn("Shop all", "#", "secondary"), 15, 3, 3, 1, { motion: fade(100) }), tiles([0, 1, 2, 3].map((i) => item(i, 320)), 4, 2, 5, 16, 5, { mobile: 2 })]), "Shop"),
  products("products-six", "Six with a button", "Six products in two rows, each with a button to buy", () => section(17, [...title("The collection", "Made to be kept", { rows: 1, w: 16, align: "center" }), tiles(ITEMS.map((_, i) => item(i, 360, true)), 3, 2, 5, 16, 12, { gap: 28, tablet: 3 })]), "Shop"),
  products("products-filter", "Shop with a filter", "Eight products; visitors pick a category and see only those", () =>
    section(16, [
      ...title("The shop", "Find your favourite", { rows: 1, w: 16 }),
      tiles([["Linen shirt", "€89", "Clothing"], ["Clay vase", "€48", "Home"], ["Canvas bag", "€65", "Bags"], ["Wool throw", "€120", "Home"], ["Rain jacket", "€180", "Clothing"], ["Leather tote", "€210", "Bags"], ["Table lamp", "€145", "Home"], ["Knitted scarf", "€42", "Clothing"]].map(([a, p, c]) =>
        under(c, group([pic(`${a} on a plain background`, 300, fx("hoverzoom")), part("heading", h(a, "h3", { size: 20, weight: 600 }), 8), part("text", t(p, "md", { align: "end", weight: 600, color: "theme:text" }), 4), flow("text", t(c, "sm"))], 8))), 4, 2, 5, 16, 11, { mobile: 2, gap: 24, filter: filtered() }),
    ]), "Shop"),
  products("products-hero", "One product, large", "One product in the spotlight on a dark band, with price and button", () =>
    band("theme:dark", 11, [
      photo("Your product, upright, on a dark background", 9, 2, 9, 9, { fx: fx("tilt"), m: spot(1, 2, 6, 6) }),
      at("text", label("Limited to 200 pieces", "dark"), 2, 2, 7, 1, { motion: fade(), m: spot(1, 8, 6, 1) }),
      at("heading", h("The brass\nlamp", "h2", { size: 108 }), 2, 3, 7, 3, { motion: rise(), m: spot(1, 9, 6, 2) }),
      at("text", t("Turned by hand, polished by use. It looks better every year you own it.", "lg", { color: "theme:onDark" }), 2, 6, 6, 1, { motion: rise(80), m: spot(1, 11, 6, 1) }),
      at("heading", h("€210", "h3", { size: 44, weight: 500 }), 2, 8, 3, 1, { motion: fade(120), m: spot(1, 12, 2, 1) }),
      at("button", cta("Order yours", "dark"), 5, 8, 3, 1, { motion: rise(160), m: spot(3, 12, 4, 1) }),
    ], fx("spotlight")), "Shop"),
  products("products-detail", "Product page", "Pictures on the left; name, price, details and buy button on the right", () =>
    section(12, [
      photo("The product from the front", 2, 2, 9, 7, { m: spot(1, 1, 6, 5) }), photo("A close-up of the material", 2, 9, 4, 3, { m: spot(1, 6, 3, 2) }), photo("The product in use", 6, 9, 5, 3, { m: spot(4, 6, 3, 2) }),
      at("text", label("Chairs"), 12, 2, 6, 1, { motion: fade(0, true), m: spot(1, 8, 6, 1) }),
      at("heading", h("Lounge chair No. 4", "h1", { size: 50 }), 12, 3, 6, 2, { motion: rise(0, true), m: spot(1, 9, 6, 1) }),
      at("heading", h("€890", "h3", { size: 34, weight: 500 }), 12, 5, 6, 1, { motion: fade(80, true), m: spot(1, 10, 6, 1) }),
      at("text", t("Solid oak and wool, made to order in our own workshop. Low, wide and very hard to get out of.", "md"), 12, 6, 6, 1, { motion: rise(120, true), m: spot(1, 11, 6, 1) }),
      at("button", btn("Order now", "#"), 12, 7, 6, 1, { motion: rise(160, true), m: spot(1, 12, 6, 1) }),
      at("accordion", { items: [{ title: "Size and weight", text: "78 × 82 × 74 cm, 14.5 kg." }, { title: "Care", text: "Wipe the wood with a damp cloth. The covers come off for cleaning." }, { title: "Delivery and returns", text: "Two to three weeks, free of charge. Send it back within 30 days." }], single: true, openFirst: true }, 12, 8, 6, 4, { motion: fade(200, true), m: spot(1, 13, 6, 3) }),
    ]), "Shop"),
  products("products-categories", "Shop by category", "Three large pictures with the name of a category on each", () =>
    section(9, [
      ...[["Living", 2, 6], ["Sleeping", 8, 5], ["Dining", 13, 5]].flatMap(([a, c, w], i) => [
        photo(`${a}: a picture of the room`, c as number, 2, w as number, 7, { fx: fx("hoverzoom"), m: spot(1, 2 + i * 5, 6, 4) }),
        at("card", { padding: 14, gap: 0, style: { bg: "theme:background" } }, c as number, 8, 3, 1, { motion: rise(i * 80), m: spot(1, 5 + i * 5, 3, 1), children: [flow("button", { ...btn(`${a} →`, "#", "text", { weight: 700, underline: false }), fullWidth: false })] }),
      ]),
    ], { layered: true }), "Shop"),
  products("products-sale", "Sale", "A loud band in your accent colour for a sale, with two pictures", () =>
    band("theme:accent", 8, [
      photo("A product from the sale", 12, 1, 4, 5, { style: { radius: 0 }, fx: fx("drift"), m: spot(1, 1, 3, 4) }), photo("Another product from the sale", 16, 3, 3, 5, { style: { radius: 0 }, fx: fx(["drift", 70]), m: spot(4, 2, 3, 4) }),
      at("text", label("Until Sunday", "accent"), 2, 2, 8, 1, { motion: fade(), m: spot(1, 7, 6, 1) }),
      at("heading", h("30% off", "h2", { size: 168 }), 2, 3, 10, 3, { motion: rise(), m: spot(1, 8, 6, 1) }),
      at("text", t("On everything from last season, while it lasts.", "lg"), 2, 6, 7, 1, { motion: rise(80), m: spot(1, 9, 6, 1) }),
      at("button", btn("Shop the sale", "#"), 2, 7, 4, 1, { motion: rise(140), m: spot(1, 10, 6, 1) }),
    ]), "Shop"),
  products("products-look", "Complete the look", "A large picture of a room with the products in it listed beside", () =>
    band("theme:surface", 12, [
      photo("A room with several of your products", 1, 1, 11, 12, { style: { radius: 0 }, fx: fx("drift"), m: spot(1, 1, 6, 6) }),
      at("text", label("Shop the room"), 13, 2, 5, 1, { motion: fade(), m: spot(1, 8, 6, 1) }),
      at("heading", h("A corner for\nlong evenings", "h2", { size: 42 }), 13, 3, 5, 2, { motion: rise(), m: spot(1, 9, 6, 1) }),
      ...[4, 1, 2].map((k, i) => at("stack", { gap: 6 }, 13, 5 + i * 2, 5, 2, { motion: rise(i * 80), m: spot(1, 10 + i * 2, 6, 1), children: [flow("divider", { thickness: 1 }), part("heading", h(ITEMS[k][0], "h4"), 8), part("text", t(ITEMS[k][2], "md", { align: "end", weight: 600 }), 4), flow("text", t(ITEMS[k][1], "sm"))] })),
      at("button", btn("Shop all three", "#"), 13, 11, 5, 1, { motion: fade(200), m: spot(1, 16, 6, 1) }),
    ]), "Shop"),
  products("products-story", "How it is made", "Materials and makers in three picture cards", () =>
    section(11, [
      ...title("The making of", "From field to shelf", { rows: 1, w: 16 }),
      tiles([["1. The wool", "Shorn in May by two brothers who know every sheep by name."], ["2. The mill", "Spun and woven an hour away, on looms from 1962."], ["3. The finish", "Cut, sewn and signed by the person who made it."]].map(([a, b]) => group([pic(a, 340, fx("hoverzoom")), flow("heading", h(a, "h3", { size: 28 })), flow("text", t(b, "md"))], 12)), 3, 2, 5, 16, 6, { gap: 24 }),
    ]), "Shop", "Restaurant"),
  products("products-bundle", "Gift sets", "Two sets on wide cards with what is inside and the price", () =>
    band("theme:surface", 10, [
      ...title("Gift sets", "Ready to give", { rows: 1, w: 16, align: "center" }),
      tiles([["The slow morning", "Coffee, two cups and a linen cloth", "€64"], ["The quiet evening", "Candle, tea and a wool throw", "€138"]].map(([a, b, p]) => panel([pic(`Everything in the set ${a}`, 250, fx("hoverzoom")), part("heading", h(a, "h3", { size: 30 }), 8), part("heading", h(p, "h3", { size: 30, align: "end", weight: 500 }), 4), flow("text", t(b, "md")), flow("button", { ...btn("Order the set", "#"), fullWidth: false })], { bg: "theme:background", pad: 24, gap: 14 })), 2, 2, 5, 16, 5),
    ]), "Shop"),
  products("products-list", "Price list with pictures", "Small pictures with name, text and price in a tidy list", () =>
    section(10, [
      ...title("From the counter", "Take some home", { rows: 2, w: 6, size: 52, phone: true }),
      at("text", t("Everything is made in the back, every morning, until it is gone.", "md"), 2, 5, 5, 1, { motion: rise(80), m: spot(1, 4, 6, 1) }),
      ...[["House bread", "Sourdough, 24 hours", "€5.80"], ["Fig jam", "Our own figs, little sugar", "€7.50"], ["Aged cheese", "14 months, from the hills", "€9.20"], ["Olive oil", "First press, 500 ml", "€16.00"]].flatMap(([a, b, p], i) => [
        photo(a, 9, 2 + i * 2, 2, 2, { m: spot(1, 6 + i * 2, 2, 2) }),
        at("stack", { gap: 4 }, 12, 2 + i * 2, 6, 2, { motion: rise(i * 60), m: spot(3, 6 + i * 2, 4, 2), children: [flow("spacer", { height: 20 }), part("heading", h(a, "h3", { size: 26 }), 8), part("text", t(p, "lg", { align: "end", weight: 600, color: "theme:text" }), 4), flow("text", t(b, "md"))] }),
      ]),
      at("button", btn("Order for pick-up", "#"), 2, 6, 4, 1, { motion: fade(120), m: spot(1, 14, 6, 1) }),
    ]), "Restaurant", "Shop"),
];

const listings = of("Listings");
const LISTINGS: LibrarySection[] = [
  listings("listings-homes", "Homes for sale", "Three homes with picture, price, size and place", () =>
    section(11, [
      ...title("For sale", "New on the market", { rows: 1, w: 12 }),
      at("button", btn("All homes", "#", "secondary"), 15, 3, 3, 1, { motion: fade(100) }),
      tiles([["€385,000", "Apartment on the river", "3 rooms, 82 m², balcony"], ["€640,000", "House with a garden", "5 rooms, 164 m², garage"], ["€215,000", "Studio in the Old Town", "1 room, 38 m², lift"]].map(([p, a, b]) => panel([pic(a, 280, fx("hoverzoom")), flow("spacer", { height: 4 }), flow("heading", h(p, "h3", { size: 32 })), flow("text", t(`**${a}**`, "md", { color: "theme:text" })), flow("text", t(b, "sm")), flow("button", { ...btn("View →", "#", "text"), fullWidth: false })], { pad: 18, gap: 8, props: { hover: { lift: 6, shadow: "md", ms: 240 } } })), 3, 2, 5, 16, 6),
    ]), "Property"),
  listings("listings-featured", "One home, large", "One property with a wide picture, key figures and a button", () =>
    band("theme:surface", 13, [
      photo("The property from outside, at dusk", 2, 2, 16, 7, { fx: fx("slowzoom") }),
      at("heading", h("Villa on Linden Hill", "h2", { size: 60 }), 2, 9, 10, 2, { motion: rise() }),
      at("heading", h("€1,250,000", "h3", { size: 44, weight: 500, align: "end" }), 12, 9, 6, 2, { motion: fade(80) }),
      tiles([["6", "rooms"], ["240 m²", "living space"], ["900 m²", "garden"], ["2019", "built"]].map(([a, b]) => group([flow("divider", { thickness: 1 }), flow("heading", h(a, "h3", { size: 28 })), flow("text", t(b, "sm"))], 6)), 4, 2, 11, 12, 1, { mobile: 2 }),
      at("button", btn("Arrange a viewing", "#"), 14, 11, 4, 1, { motion: fade(140) }),
    ]), "Property"),
  listings("listings-rooms", "Hotel rooms", "Rooms with large pictures, who they are for and the price a night", () =>
    section(21, [
      ...title("Rooms", "Sleep well", { rows: 1, w: 16, size: 80, phone: true }),
      ...[["The courtyard room", "For two, 24 m², with a view of the fig tree.", "from €110 a night"], ["The attic suite", "For two to four, 46 m², with a bath under the skylight.", "from €190 a night"]].flatMap(([a, b, p], i) => {
        const left = i % 2 === 0;
        const y = 5 + i * 8;
        const m = 5 + i * 9;
        const c = left ? 13 : 2;
        return [
          photo(a, left ? 2 : 8, y, 10, 7, { fx: fx("drift"), m: spot(1, m, 6, 4) }),
          at("heading", h(a, "h3", { size: 40 }), c, y + 1, 5, 2, { motion: rise(), m: spot(1, m + 4, 6, 1) }),
          at("text", t(b, "md"), c, y + 3, 5, 1, { motion: rise(80), m: spot(1, m + 5, 6, 1) }),
          at("text", t(`**${p}**`, "lg", { color: "theme:text" }), c, y + 4, 5, 1, { motion: fade(120), m: spot(1, m + 6, 6, 1) }),
          at("button", btn("Book this room", "#", left ? "primary" : "secondary"), c, y + 5, 4, 1, { motion: fade(160), m: spot(1, m + 7, 6, 1) }),
        ];
      }),
    ]), "Hotel"),
  listings("listings-courses", "Courses", "Courses on cards with level, length and price", () =>
    band("theme:surface", 11, [
      ...title("Courses", "What would you like to learn?", { rows: 1, w: 16 }),
      tiles([["For beginners", "First words", "8 weeks, Mondays", "€160"], ["Intermediate", "Everyday talk", "10 weeks, Tuesdays", "€210"], ["Advanced", "Read and discuss", "12 weeks, Thursdays", "€260"]].map(([lvl, a, b, p]) => panel([pic(`People learning together in the course ${a}`, 200, fx("hoverzoom")), flow("spacer", { height: 6 }), flow("text", label(lvl)), flow("heading", h(a, "h3", { size: 30 })), flow("text", t(b, "md")), flow("divider", { thickness: 1 }), part("heading", h(p, "h3", { size: 26 }), 6), part("button", btn("Sign up", "#"), 6)], { bg: "theme:background", pad: 22, gap: 12 })), 3, 2, 5, 16, 6),
    ]), "Education"),
  listings("listings-table", "Plain list", "Apartments as a tidy list with floor, size and price", () =>
    section(17, [
      ...title("Available now", "Homes at Linden Court", { rows: 1, w: 16, phone: true }),
      ...[["A1", "Ground floor, garden", "3 rooms, 78 m²", "€312,000"], ["B4", "Second floor, balcony", "2 rooms, 54 m²", "€228,000"], ["C2", "Third floor, corner", "4 rooms, 101 m²", "€405,000"], ["D1", "Top floor, terrace", "4 rooms, 118 m²", "€520,000"], ["E3", "First floor, courtyard", "1 room, 36 m²", "€162,000"]].flatMap(([a, b, c, p], i) => [
        rule(5 + i * 2, 2, 16, spot(1, 5 + i * 3, 6, 1)),
        at("heading", h(a, "h3", { size: 32, color: "theme:accent" }), 2, 6 + i * 2, 2, 1, { motion: fade(i * 40), m: spot(1, 6 + i * 3, 1, 1) }),
        at("text", t(`**${b}**`, "md", { color: "theme:text" }), 4, 6 + i * 2, 5, 1, { motion: rise(i * 40), m: spot(2, 6 + i * 3, 5, 1) }),
        at("text", t(c, "md"), 9, 6 + i * 2, 5, 1, { motion: rise(i * 40), m: spot(1, 7 + i * 3, 3, 1) }),
        at("heading", h(p, "h3", { size: 26, align: "end" }), 14, 6 + i * 2, 4, 1, { motion: fade(i * 40), m: spot(4, 7 + i * 3, 3, 1) }),
      ]),
      at("button", btn("Ask for the plans", "#"), 2, 16, 4, 1, { motion: fade() }),
    ]), "Property"),
  listings("listings-classes", "Classes", "Dark tiles with a picture, the class and its coach", () =>
    band("theme:dark", 10, [
      ...title("Classes", "Find your thing", { ground: "dark", rows: 1, w: 12, size: 72 }),
      at("button", cta("Timetable", "dark"), 15, 3, 3, 1, { motion: fade(100) }),
      tiles([["Strength", "with Marko"], ["Boxing", "with Dana"], ["Mobility", "with Ivy"], ["Spin", "with Leo"]].map(([a, b]) => group([pic(`${a} class`, 330, fx("tone")), flow("heading", h(a, "h3", { size: 28, caps: true })), flow("text", t(b, "md"))], 8)), 4, 2, 5, 16, 5, { mobile: 2 }),
    ]), "Fitness"),
];
export { PRODUCTS, LISTINGS };
