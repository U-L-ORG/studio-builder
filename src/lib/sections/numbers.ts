import { band, section, stats } from "../templates/kit";
import { at, fade, flow, fx, group, h, label, of, panel, photo, rise, rule, spot, t, tiles, title, type Ground, type LibrarySection } from "./parts";

const s = of("Numbers");

const big = (n: string, text: string, o: { size?: number; color?: string } = {}) => group([flow("heading", h(n, "h3", { size: o.size ?? 72, weight: 600, color: o.color })), flow("text", t(text, "md"))], 6);

export const NUMBERS: LibrarySection[] = [
  s("numbers-row", "Four in a row", "Four large figures with a short label", () => section(4, stats([["15", "Years in business"], ["1,200", "Projects finished"], ["98%", "Clients who return"], ["24 h", "To your first answer"]], 2, { size: 80 }))),
  s("numbers-dark", "Two huge figures", "Two figures as large as the page allows, on a dark band", () =>
    band("theme:dark", 8, [
      at("text", label("In numbers", "dark"), 2, 2, 8, 1, { motion: fade() }),
      at("heading", h("320k", "h2", { size: 184 }), 2, 3, 9, 3, { motion: rise() }),
      at("heading", h("4.9", "h2", { size: 184 }), 11, 3, 7, 3, { motion: rise(100) }),
      at("text", t("Cups of coffee poured since we opened the doors.", "lg", { color: "theme:onDark" }), 2, 6, 6, 1, { motion: fade(100) }),
      at("text", t("Average rating, from people who came back to say so.", "lg", { color: "theme:onDark" }), 11, 6, 6, 1, { motion: fade(180) }),
    ])),
  s("numbers-photo", "Figures with a picture", "A picture on the left and three figures on the right", () =>
    band("theme:surface", 10, [
      photo("Your work or your team", 2, 2, 8, 8, { fx: fx("wipe") }),
      ...[["42", "Homes built and handed over on time"], ["12", "Craftspeople on our own payroll"], ["10 yr", "Guarantee on everything we build"]].flatMap(([n, x], i) => [
        ...(i ? [rule(1 + i * 3, 12, 6)] : []),
        at("stack", { gap: 6 }, 12, 2 + i * 3, 6, 2, { motion: rise(i * 80), children: [flow("heading", h(n, "h3", { size: 84, weight: 600, color: "theme:accent" })), flow("text", t(x, "md"))] }),
      ]),
    ]), "Trades", "Property"),
  s("numbers-bento", "Tiles of different sizes", "Five figures on tiles in your colours", () => {
    const tile = (n: string, x: string, col: number, row: number, w: number, hgt: number, bg: string, m: ReturnType<typeof spot>, size = 64) => {
      const g: Ground = bg === "theme:dark" ? "dark" : bg === "theme:accent" ? "accent" : "page";
      return at("card", { padding: 28, gap: 6, style: { bg } }, col, row, w, hgt, { motion: rise((col + row) * 20), m, children: [flow("text", label(x, g)), flow("heading", h(n, "h3", { size, weight: 600 }))] });
    };
    return section(10, [
      ...title("A year with us", "What we did in 2025", { rows: 1, w: 16, phone: true }),
      tile("86", "New clients", 2, 5, 6, 4, "theme:accent", spot(1, 5, 6, 2), 160),
      tile("31", "Projects launched", 8, 5, 5, 2, "theme:surface", spot(1, 7, 3, 2)),
      tile("4", "New people", 13, 5, 5, 2, "theme:surface", spot(4, 7, 3, 2)),
      tile("97%", "Delivered on time", 8, 7, 10, 2, "theme:dark", spot(1, 9, 6, 2), 96),
    ]);
  }),
  s("numbers-strip", "Strip in your colour", "A slim band with three figures and their labels side by side", () =>
    band("theme:accent", 3, [["500+", "Five-star reviews"], ["48 h", "Delivery anywhere in the country"], ["30 days", "To change your mind"]].flatMap(([n, x], i) => [
      at("heading", h(n, "h3", { size: 36, weight: 700 }), 2 + i * 6, 2, 2, 1, { motion: rise(i * 80), m: spot(1, 2 + i, 3, 1) }),
      at("text", t(x, "sm"), 4 + i * 6, 2, 3, 1, { motion: fade(i * 80), m: spot(4, 2 + i, 3, 1) }),
    ]))),
  s("numbers-list", "Figures as a list", "One line per figure, with the number at the end", () =>
    section(12, [
      ...title("The facts", "Numbers we are\nproud of", { rows: 2, w: 6, size: 52, phone: true }),
      ...[["Members training every week", "840"], ["Classes on the timetable", "62"], ["Coaches with a degree", "17"], ["Square metres of floor", "1,900"]].flatMap(([x, n], i) => [
        rule(2 + i * 2, 9, 9, spot(1, 5 + i * 2, 6, 1)),
        at("text", t(x, "lg"), 9, 3 + i * 2, 5, 1, { motion: fade(i * 60), m: spot(1, 6 + i * 2, 3, 1) }),
        at("heading", h(n, "h3", { size: 56, weight: 600, align: "end" }), 14, 3 + i * 2, 4, 1, { motion: rise(i * 60), m: spot(4, 6 + i * 2, 3, 1) }),
      ]),
    ]), "Fitness"),
  s("numbers-chart", "Growth chart", "A chart with a headline and two figures", () =>
    section(9, [
      ...title("Results", "Up, year after year", { rows: 2, w: 6, size: 56 }),
      at("text", t("Say in one or two sentences what the chart shows and why it matters to the reader.", "md"), 2, 5, 5, 1, { motion: rise(80) }),
      tiles([big("+63%", "More bookings", { size: 44, color: "theme:accent" }), big("2.4×", "Return on spend", { size: 44, color: "theme:accent" })], 2, 2, 6, 6, 2, { mobile: 2, motion: rise(120) }),
      at("chart", { chartType: "bar", data: [{ label: "2021", value: 34 }, { label: "2022", value: 48 }, { label: "2023", value: 57 }, { label: "2024", value: 81 }, { label: "2025", value: 96 }], suffix: "k", height: 480 }, 9, 2, 9, 7, { motion: fade(100) }),
    ]), "Software"),
  s("numbers-cards", "Cards with a story", "Three figures, each with a sentence that explains it", () =>
    band("theme:surface", 8, [
      ...title("Why it matters", "Small numbers, big difference", { rows: 1, w: 16, align: "center" }),
      tiles([["1 in 3", "guests book again before they leave. We think that says more than any advert."], ["0", "hidden fees. The price you see first is the price you pay last."], ["12 min", "is how long people wait on average, even on a Friday night."]].map(([n, x]) => panel([flow("heading", h(n, "h3", { size: 60, weight: 600, color: "theme:accent" })), flow("text", t(x, "md"))], { bg: "theme:background", pad: 36 })), 3, 2, 5, 16, 3),
    ])),
];
