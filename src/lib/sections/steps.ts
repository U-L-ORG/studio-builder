import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, group, h, label, of, panel, photo, rise, rule, spot, t, tiles, title, type LibrarySection } from "./parts";

const s = of("How it works");

const STEPS: [string, string][] = [
  ["Tell us what you need", "Call, write or drop by. The first conversation is free and takes about fifteen minutes."],
  ["Get a clear plan", "Within two days you have a plan with a fixed price and a date you can count on."],
  ["Leave the rest to us", "We do the work, keep you posted and hand over only when you are happy."],
  ["Enjoy the result", "We check in after a month, and we stay a phone call away after that."],
];
const no = (i: number) => String(i + 1).padStart(2, "0");

export const STEPS_SECTIONS: LibrarySection[] = [
  s("steps-three", "Three big numbers", "Three steps in a row, each under a very large number", () =>
    section(9, [
      ...title("How it works", "Three steps, no surprises", { rows: 1, w: 16 }),
      tiles(STEPS.slice(0, 3).map(([a, b], i) => group([flow("heading", h(String(i + 1), "h3", { size: 120, weight: 600, color: "theme:accent" })), flow("heading", h(a, "h3")), flow("text", t(b, "md"))], 14)), 3, 2, 5, 16, 4, { gap: 40 }),
    ])),
  s("steps-line", "Four on a line", "Four short steps along a line, for a quick overview", () =>
    band("theme:surface", 7, [
      ...title("The process", "From hello to handover", { rows: 1, w: 12 }),
      at("button", btn("Start now", "#"), 15, 3, 3, 1, { motion: fade(100) }),
      tiles(STEPS.map(([a, b], i) => group([flow("text", label(`Step ${i + 1}`)), flow("divider", { thickness: 3, style: { bg: "theme:accent" } }), flow("heading", h(a, "h3", { size: 23 })), flow("text", t(b, "sm"))], 14)), 4, 2, 5, 16, 2, { gap: 24 }),
    ])),
  s("steps-photo", "Steps beside a picture", "Numbered steps on the right of a tall picture", () =>
    section(12, [
      photo("You and a client in conversation", 2, 2, 7, 10, { fx: fx("drift") }),
      at("text", label("How it works"), 11, 2, 7, 1, { motion: fade() }),
      at("heading", h("Simple from start\nto finish", "h2", { size: 52 }), 11, 3, 7, 2, { motion: rise() }),
      ...STEPS.slice(0, 3).flatMap(([a, b], i) => [
        rule(5 + i * 2, 11, 7),
        at("heading", h(no(i), "h3", { size: 22, color: "theme:accent" }), 11, 6 + i * 2, 1, 1, { motion: fade(i * 80) }),
        at("stack", { gap: 4 }, 12, 6 + i * 2, 6, 1, { motion: rise(i * 80), children: [flow("heading", h(a, "h3", { size: 22 })), flow("text", t(b, "sm"))] }),
      ]),
    ])),
  s("steps-dark", "Dark cards with a light", "Three cards on a dark band; a soft light follows the mouse", () =>
    band("theme:dark", 10, [
      ...title("Our method", "Clear at every step", { ground: "dark", rows: 1, w: 16, align: "center" }),
      tiles(STEPS.slice(0, 3).map(([a, b], i) => panel([flow("text", label(`Step ${no(i)}`, "dark")), flow("spacer", { height: 72 }), flow("heading", h(a, "h3", { size: 28 })), flow("text", t(b, "md"))], { bg: "theme:dark", style: { borderWidth: 1, borderColor: "theme:muted" }, props: fx("glow") })), 3, 2, 5, 16, 4),
      at("button", cta("Get started", "dark"), 8, 9, 4, 1, { motion: fade(200) }),
    ], fx("lines"))),
  s("steps-stairs", "Stairs", "Four cards that climb like stairs from left to right", () =>
    section(12, [
      ...title("Step by step", "One step at a time", { rows: 1, w: 9, phone: true }),
      ...STEPS.map(([a, b], i) =>
        at("card", { padding: 26, gap: 10, style: { bg: i === 3 ? "theme:accent" : "theme:surface" }, hover: { lift: 6, ms: 240 } }, 2 + i * 4, 8 - i * 2, 4, 4, { motion: rise(i * 100), m: spot(1, 5 + i * 3, 6, 3), children: [flow("heading", h(no(i), "h3", { size: 40, color: i === 3 ? "theme:onAccent" : "theme:accent" })), flow("heading", h(a, "h3", { size: 21 })), flow("text", t(b, "sm"))] }),
      ),
    ])),
  s("steps-rows", "Wide rows", "One wide row per step with the number in huge pale type", () =>
    band("theme:surface", 14, [
      ...title("What happens next", "After you get in touch", { rows: 1, w: 16, size: 64, phone: true }),
      ...STEPS.slice(0, 3).flatMap(([a, b], i) => [
        rule(5 + i * 3, 2, 16, spot(1, 5 + i * 4, 6, 1)),
        at("heading", h(no(i), "h3", { size: 110, weight: 500, color: "theme:accent" }), 2, 6 + i * 3, 4, 2, { motion: fade(), m: spot(1, 6 + i * 4, 2, 1) }),
        at("heading", h(a, "h3", { size: 36 }), 7, 6 + i * 3, 5, 2, { motion: rise(), m: spot(1, 7 + i * 4, 6, 1) }),
        at("text", t(b, "lg"), 13, 6 + i * 3, 5, 2, { motion: rise(80), m: spot(1, 8 + i * 4, 6, 1) }),
      ]),
    ])),
  s("steps-checklist", "First visit checklist", "What to bring and what will happen, in two panels", () =>
    section(10, [
      ...title("Your first visit", "Good to know before you come", { rows: 1, w: 16 }),
      tiles(
        [
          panel([flow("heading", h("What to bring", "h3", { size: 30 })), flow("text", t("Your insurance card and an ID\nA list of any medication you take\nEarlier results or X-rays, if you have them\nTen minutes to fill in a short form", "lg", { lh: 2 }))], { pad: 44, gap: 20 }),
          panel([flow("heading", h("What will happen", "h3", { size: 30 })), flow("text", t("A calm conversation about what bothers you\nA short examination\nA clear explanation, with options and prices\nTime for every question you have", "lg", { lh: 2 }))], { pad: 44, gap: 20, bg: "theme:accent" }),
        ],
        2, 2, 5, 16, 4,
      ),
      at("button", btn("Book your first visit", "#"), 2, 9, 5, 1, { motion: fade(100) }),
    ]), "Health", "Beauty"),
  s("steps-order", "How to order", "Order, delivery and returns explained in three short columns", () =>
    band("theme:accent", 7, [
      ...title("From our shop to your door", "How ordering works", { ground: "accent", rows: 1, w: 16 }),
      tiles([["Order by 14:00", "It leaves our workshop the same day, packed by hand."], ["Track the parcel", "You get a link by email, and a text on the day it arrives."], ["Change your mind", "Send it back within 30 days. We pay for the return."]].map(([a, b], i) => group([flow("text", label(no(i), "accent")), flow("heading", h(a, "h3")), flow("text", t(b, "md"))], 10)), 3, 2, 5, 16, 2, { gap: 40 }),
    ]), "Shop"),
];
