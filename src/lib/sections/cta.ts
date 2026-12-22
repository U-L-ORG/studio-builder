import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, h, label, of, panel, photo, rise, rule, spot, t, tiles, title, type LibrarySection } from "./parts";

const s = of("Calls to action");

export const CTAS: LibrarySection[] = [
  s("cta-aurora", "Dark with soft glows", "A centred invitation on a dark band with slow glows in your accent colour", () =>
    band("theme:dark", 8, [
      at("text", label("Ready?", "dark", "center"), 2, 2, 16, 1, { motion: fade() }),
      at("heading", { ...h("Let's get started", "h2", { size: 112, align: "center" }), textFx: "letters" }, 2, 3, 16, 2),
      at("text", t("Tell us what you have in mind. We answer within one working day.", "lg", { align: "center", color: "theme:onDark" }), 5, 5, 10, 1, { motion: rise(80) }),
      at("button", { ...cta("Get in touch", "dark"), ...fx("magnet") }, 8, 6, 4, 1, { motion: rise(160) }),
    ], fx("aurora"))),
  s("cta-panel", "Rounded panel", "A panel in your accent colour with a headline and two buttons", () =>
    section(7, [
      at("card", { padding: 88, gap: 24, align: "center", style: { bg: "theme:accent", radius: 32 } }, 2, 2, 16, 5, { motion: rise(), children: [flow("heading", h("Try it for two weeks", "h2", { size: 72, align: "center" })), flow("text", t("No card and no contract. If it isn't for you, just stop.", "lg", { align: "center" })), flow("button", { ...btn("Start for free", "#"), fullWidth: false }), flow("text", t("Set up in two minutes", "sm", { align: "center" }))] }),
    ])),
  s("cta-photo", "Split with a picture", "A headline on a dark band beside a picture that runs to the edge", () =>
    band("theme:dark", 8, [
      photo("Someone enjoying what you offer", 10, 1, 9, 8, { style: { radius: 0 }, fx: fx("drift"), m: spot(1, 1, 6, 5) }),
      at("heading", h("Your table\nis waiting", "h2", { size: 80 }), 2, 3, 8, 2, { motion: rise(), m: spot(1, 7, 6, 1) }),
      at("text", t("Book in under a minute. We hold your table for fifteen minutes.", "lg", { color: "theme:onDark" }), 2, 5, 6, 1, { motion: rise(80), m: spot(1, 8, 6, 1) }),
      at("button", cta("Book a table", "dark"), 2, 6, 4, 1, { motion: rise(140), m: spot(1, 9, 6, 1) }),
    ]), "Restaurant"),
  s("cta-word", "One huge word", "A single word across the page that leads to your contact page", () =>
    band("theme:accent", 7, [
      at("text", label("Have a project in mind?", "accent"), 2, 2, 10, 1, { motion: fade() }),
      at("heading", { ...h("Say hello", "h2", { size: 230 }), textFx: "letters" }, 2, 3, 16, 3),
      at("button", btn("hello@example.com", "mailto:hello@example.com"), 2, 6, 5, 1, { motion: rise(200) }),
    ]), "Creative"),
  s("cta-bar", "Slim bar", "One line and a button, to put between two sections", () =>
    band("theme:surface", 3, [
      at("heading", h("Not sure yet? Ask us anything.", "h3", { size: 38 }), 2, 2, 11, 1, { motion: rise() }),
      at("button", btn("Ask a question", "#"), 14, 2, 4, 1, { motion: fade(100) }),
    ])),
  s("cta-shapes", "Floating shapes", "A wide headline on your accent colour with rings and dots that float slowly", () =>
    band("theme:accent", 7, [
      at("heading", h("This is the year\nyou start", "h2", { size: 96 }), 2, 2, 12, 3, { motion: rise() }),
      at("text", t("One or two sentences that take away the last doubt.", "lg"), 2, 5, 7, 1, { motion: rise(80) }),
      at("button", btn("Join today", "#"), 2, 6, 3, 1, { motion: rise(140) }),
      at("button", btn("See the plans", "#", "secondary"), 5, 6, 3, 1, { motion: rise(180) }),
    ], fx("shapes"))),
  s("cta-background", "Over a picture", "Set the picture under Style, Background picture; it moves slowly as the page scrolls", () =>
    band("theme:dark", 9, [
      at("heading", h("Come and\nsee for yourself", "h2", { size: 104, align: "center" }), 2, 3, 16, 3, { motion: rise() }),
      at("text", t("Open days every first Saturday of the month.", "lg", { align: "center", color: "theme:onDark" }), 4, 6, 12, 1, { motion: rise(80) }),
      at("button", cta("Plan a visit", "dark"), 8, 7, 4, 1, { motion: rise(140) }),
    ], { ...fx("parallax"), style: { bgDim: 50 } })),
  s("cta-two", "Two choices", "Two large panels side by side for two kinds of visitor", () =>
    section(8, [
      ...title("Where next?", "Choose your way in", { rows: 1, w: 16, align: "center" }),
      tiles(
        [
          panel([flow("heading", h("I'm looking for a home", "h3", { size: 44 })), flow("text", t("Tell us what matters to you and we send you places that fit.", "lg")), flow("spacer", { height: 24 }), flow("button", { ...btn("Start looking", "#"), fullWidth: false })], { bg: "theme:surface", pad: 44, gap: 16, props: { hover: { lift: 6, ms: 240 } } }),
          panel([flow("heading", h("I want to sell", "h3", { size: 44 })), flow("text", t("Find out what your place is worth, free of charge.", "lg")), flow("spacer", { height: 24 }), flow("button", { ...cta("Get a valuation", "dark"), fullWidth: false })], { bg: "theme:dark", pad: 44, gap: 16, props: { hover: { lift: 6, ms: 240 } } }),
        ],
        2, 2, 5, 16, 3,
      ),
    ]), "Property"),
  s("cta-person", "Talk to a person", "A portrait, a name and a direct way to reach them", () =>
    band("theme:surface", 7, [
      photo("Portrait of your contact person", 2, 2, 5, 5, { style: { radius: 999 } }),
      at("text", label("Your contact"), 8, 2, 9, 1, { motion: fade() }),
      at("heading", h("Questions? Just call Ana.", "h2", { size: 60 }), 8, 3, 10, 1, { motion: rise() }),
      at("text", t("Ana has been with us for eleven years and knows every answer. Monday to Friday, 9:00 to 17:00.", "lg"), 8, 4, 8, 1, { motion: rise(80) }),
      at("contactButton", { channel: "call", phone: "+10000000000", label: "Call Ana", fullWidth: true }, 8, 5, 4, 1, { motion: rise(140) }),
      at("contactButton", { channel: "email", email: "ana@example.com", label: "Write to Ana", variant: "secondary", fullWidth: true }, 12, 5, 4, 1, { motion: rise(180) }),
    ])),
  s("cta-gift", "Gift card", "A gift card with a gentle tilt beside a short offer", () =>
    band("theme:surface", 8, [
      at("card", { padding: 36, gap: 10, style: { bg: "theme:accent", radius: 20, shadow: "lg" }, ...fx("tilt", "shine") }, 2, 2, 8, 6, { motion: rise(), m: spot(1, 2, 6, 3), children: [flow("text", label("Gift card", "accent")), flow("spacer", { height: 180 }), flow("heading", h("€100", "h3", { size: 72 })), flow("text", t("For someone who deserves a day off", "md"))] }),
      at("heading", h("Give time,\nnot things", "h2", { size: 72 }), 11, 2, 7, 3, { motion: rise(80), m: spot(1, 6, 6, 1) }),
      at("text", t("Choose any amount. We send it by email in minutes, or in a printed envelope by post.", "lg"), 11, 5, 7, 1, { motion: rise(140), m: spot(1, 7, 6, 1) }),
      at("button", btn("Buy a gift card", "#"), 11, 6, 4, 1, { motion: rise(180), m: spot(1, 8, 6, 1) }),
    ]), "Beauty", "Restaurant", "Shop", "Hotel"),
  s("cta-lines", "Between two lines", "A quiet editorial invitation between hairlines", () =>
    section(7, [
      rule(2),
      at("heading", h("Let's talk about your next chapter", "h2", { size: 72, weight: 500 }), 2, 3, 11, 2, { motion: rise() }),
      at("text", t("The first conversation is free and stays between us.", "lg"), 2, 5, 8, 1, { motion: rise(80) }),
      at("button", btn("Arrange a meeting", "#"), 14, 3, 4, 1, { motion: fade(120) }),
      at("button", btn("+1 000 000 0000", "tel:+10000000000", "secondary"), 14, 4, 4, 1, { motion: fade(160) }),
      rule(6),
    ]), "Law"),
];
