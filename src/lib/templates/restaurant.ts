import { at, band, btn, eyebrow, fade, footer, h, img, nav, page, rise, section, settle, t, theme, titled, type SiteTemplate } from "./kit";

const NAV = () => nav([["Menu", "/menu"], ["Visit", "/visit"]], ["Book a table", "/visit"]);
const FOOT = () =>
  footer(
    "Olive & Ember",
    [
      ["Find us", "12 Harbour Street\nOld Town"],
      ["Hours", "Tue–Thu 5pm – 11pm\nFri–Sat 5pm – late · Sun 12 – 4pm"],
      ["Say hello", "hello@example.com\n+1 000 000 0000"],
    ],
    "© Olive & Ember · Instagram",
    { cta: ["Your table is waiting.", "Book a table", "/visit"] },
  );

/** A dish line on the menu: name with its description under it, and the price. Takes one row. */
const dish = (name: string, desc: string, price: string, col: number, row: number, w = 7) => [
  titled(name, desc, col, row, w - 1),
  at("text", t(price, "md", { align: "end", weight: 600, color: "theme:accent" }), col + w - 1, row, 1, 1, { motion: fade(80) }),
];

export const restaurant: SiteTemplate = {
  id: "restaurant",
  name: "Olive & Ember",
  kind: "Restaurant",
  hint: "Warm, editorial wood-fire restaurant with a full menu and bookings.",
  theme: theme(
    "Olive & Ember",
    { background: "#f7f1e8", surface: "#efe4d4", text: "#2a1712", muted: "#6f5a4e", accent: "#a3241b", onAccent: "#fff6ec", dark: "#1d0f0b", onDark: "#f7ecdf" },
    "Playfair Display",
    "DM Sans",
    17,
    2,
  ),
  pages: [
    {
      name: "Home",
      route: "/",
      build: () =>
        page(
          NAV(),
          section(10, [
            at("text", eyebrow("Wood-fired kitchen · Est. 2014"), 2, 2, 7, 1, { motion: fade(0, true) }),
            at("heading", h("Slow fire,\nlong tables,\n_late nights._", "h1", { size: 116, weight: 400 }), 2, 3, 10, 4, { motion: rise(100, true) }),
            at("text", t("Seasonal plates cooked over oak and olive wood, natural wine from small growers, and a room that makes you stay for one more glass.", "lg"), 2, 7, 6, 1, { motion: rise(250, true) }),
            at("button", btn("Book a table", "/visit"), 2, 9, 3, 1, { motion: rise(350, true) }),
            at("button", btn("See the menu", "/menu", "secondary"), 5, 9, 3, 1, { motion: rise(400, true) }),
            at("image", img("The dining room glowing at night, the open fire behind the pass"), 12, 2, 6, 8, { motion: settle(150, true) }),
          ]),
          section(8, [at("image", img("Wide shot of a long shared table covered with plates"), 1, 1, 18, 8, { motion: settle() })]),
          section(7, [
            at("text", eyebrow("The kitchen"), 2, 2, 4, 1, { motion: fade() }),
            at("heading", h("We cook what the farms bring in that morning, over a fire we light at noon and feed until the last guest leaves.", "h2", { size: 46, weight: 400 }), 7, 2, 11, 3, { motion: rise() }),
            at("text", t("No fixed menu, no shortcuts. Just the season, the flame and a team that loves to feed people.", "md"), 7, 5, 5, 1, { motion: rise(100) }),
            at("button", btn("Plan a visit →", "/visit", "text", { underline: false }), 13, 5, 3, 1, { motion: fade(150) }),
          ]),
          section(10, [
            at("image", img("Charred leeks with hazelnut and brown butter"), 2, 2, 6, 6, { motion: settle() }),
            at("text", t("01 — Charred leeks, hazelnut, brown butter", "sm", { weight: 600 }), 2, 8, 6, 1, { motion: fade() }),
            at("image", img("Flatbread blistered from the oven"), 9, 3, 4, 4, { motion: settle(120) }),
            at("text", t("02 — Flatbread, olive oil, sea salt", "sm", { weight: 600 }), 9, 7, 4, 1, { motion: fade(120) }),
            at("image", img("Whole sea bream on a wooden board"), 14, 2, 4, 5, { motion: settle(240) }),
            at("text", t("03 — Whole sea bream, herbs, lemon", "sm", { weight: 600 }), 14, 7, 4, 1, { motion: fade(240) }),
          ]),
          band("theme:dark", 9, [
            at("text", eyebrow("Tonight"), 2, 2, 4, 1, { motion: fade() }),
            at("heading", h("A taste of\nthe menu", "h2", { size: 72, weight: 400 }), 2, 3, 6, 3, { motion: rise() }),
            at("text", t("The menu changes with the week. Here's what's on the fire right now.", "md"), 2, 6, 5, 1, { motion: rise(100) }),
            at("button", btn("Full menu", "/menu", "secondary"), 2, 7, 3, 1, { motion: rise(150) }),
            ...dish("Burrata & blood orange", "Chilli, mint, wood-roasted almonds", "14", 10, 3, 8),
            ...dish("Lamb shoulder", "Twelve hours in the embers, white beans, salsa verde", "32", 10, 4, 8),
            ...dish("Roasted squash", "Labneh, dukkah, burnt honey", "21", 10, 5, 8),
            ...dish("Burnt honey tart", "Crème fraîche, sea salt", "10", 10, 6, 8),
          ]),
          section(6, [
            at("heading", h("“The kind of place you plan to leave at ten and close down at one. Every plate tastes of smoke and summer.”", "h2", { align: "center", size: 44, weight: 400, italic: true }), 3, 2, 14, 3, { motion: rise() }),
            at("text", t("— The Weekend Table, Restaurant of the Year", "sm", { align: "center", color: "theme:muted" }), 3, 5, 14, 1, { motion: fade(150) }),
          ], { style: { bg: "theme:surface" }, fullBleed: true }),
          section(9, [
            at("image", img("Our founders, Leo and Ana, beside the oven"), 2, 2, 7, 7, { motion: settle() }),
            at("text", eyebrow("Our story"), 10, 2, 4, 1, { motion: fade() }),
            at("heading", h("It started as a supper club in a back garden", "h2", { size: 52, weight: 400 }), 10, 3, 8, 2, { motion: rise() }),
            at("text", t("Ten years, one oven and thousands of long dinners later, it's still about the same three things: good fire, honest produce and a full table.", "lg"), 10, 5, 7, 2, { motion: rise(100) }),
            at("button", btn("Private dining", "/visit"), 10, 8, 3, 1, { motion: rise(150) }),
            ]),
          FOOT(),
        ),
    },
    {
      name: "Menu",
      route: "/menu",
      build: () =>
        page(
          NAV(),
          section(7, [
            at("text", eyebrow("This week · Updated every Tuesday"), 2, 2, 8, 1, { motion: fade(0, true) }),
            at("heading", h("The menu", "h1", { size: 140, weight: 400 }), 2, 3, 10, 2, { motion: rise(100, true) }),
            at("text", t("Everything is made to share. Tell us about any allergies and the kitchen will take care of you.", "lg"), 2, 5, 7, 1, { motion: rise(200, true) }),
            at("image", img("Plates arriving at the table"), 13, 2, 5, 5, { motion: settle(150, true) }),
          ]),
          section(7, [
            at("heading", h("Small plates", "h2", { weight: 400, italic: true }), 2, 2, 7, 1, { motion: rise() }),
            ...dish("Wood-fired flatbread", "Olive oil, rosemary, sea salt", "7", 2, 3),
            ...dish("Charred leeks", "Hazelnut, brown butter", "11", 2, 4),
            ...dish("Burrata", "Blood orange, chilli, mint", "14", 2, 5),
            at("heading", h("From the fire", "h2", { weight: 400, italic: true }), 11, 2, 7, 1, { motion: rise() }),
            ...dish("Whole sea bream", "Herbs, lemon, ember potatoes", "29", 11, 3),
            ...dish("Lamb shoulder", "White beans, salsa verde", "32", 11, 4),
            ...dish("Roasted squash", "Labneh, dukkah, burnt honey", "21", 11, 5),
          ]),
          band("theme:surface", 6, [
            at("heading", h("Something sweet", "h2", { weight: 400, italic: true }), 2, 2, 7, 1, { motion: rise() }),
            ...dish("Burnt honey tart", "Crème fraîche, sea salt", "10", 2, 3),
            ...dish("Dark chocolate", "Olive oil, flaky salt, sourdough crumb", "9", 2, 4),
            at("heading", h("To drink", "h2", { weight: 400, italic: true }), 11, 2, 7, 1, { motion: rise() }),
            ...dish("Natural wine by the glass", "Ask us what's open tonight", "from 9", 11, 3),
            ...dish("House vermouth", "On ice with an orange twist", "8", 11, 4),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Visit",
      route: "/visit",
      build: () =>
        page(
          NAV(),
          section(10, [
            at("text", eyebrow("Visit"), 2, 2, 4, 1, { motion: fade(0, true) }),
            at("heading", h("Come hungry.\nStay late.", "h1", { size: 112, weight: 400 }), 2, 3, 9, 3, { motion: rise(100, true) }),
            at("text", t("For tables of up to eight, call or email us. For bigger groups, private dining and celebrations, tell us your plans and we'll take it from there.", "lg"), 2, 6, 7, 2, { motion: rise(200, true) }),
            at("button", btn("Call to book", "tel:+10000000000"), 2, 9, 3, 1, { motion: rise(300, true) }),
            at("button", btn("Email us", "mailto:hello@example.com", "secondary"), 5, 9, 3, 1, { motion: rise(350, true) }),
            at("image", img("The street outside, the restaurant's sign lit up"), 12, 2, 6, 8, { motion: settle(150, true) }),
          ]),
          band("theme:surface", 8, [
            at("text", eyebrow("Address"), 2, 2, 4, 1),
            at("text", t("12 Harbour Street\nOld Town, 10100", "lg"), 2, 3, 4, 2),
            at("text", eyebrow("Hours"), 7, 2, 4, 1),
            at("text", t("Tue – Thu · 5pm – 11pm\nFri – Sat · 5pm – late\nSunday lunch · 12pm – 4pm", "lg"), 7, 3, 5, 2),
            at("text", eyebrow("Good to know"), 13, 2, 4, 1),
            at("accordion", { items: [{ title: "Do you take walk-ins?", text: "Always, at the bar and the counter. Weekends get busy, so come early." }, { title: "Private dining", text: "Our back room seats up to 22. Email us with a date and we'll send menus." }, { title: "Dietary needs", text: "Most dishes can be made vegetarian or gluten free. Just ask." }], single: true, openFirst: false }, 13, 3, 5, 5),
          ]),
          FOOT(),
        ),
    },
  ],
};
