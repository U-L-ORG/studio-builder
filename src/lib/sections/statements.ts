import { band, btn, section } from "../templates/kit";
import { at, fade, fx, h, label, of, photo, rise, spot, t, type LibrarySection } from "./parts";

const s = of("Statements");

export const STATEMENTS: LibrarySection[] = [
  s("statement-centred", "Centred sentence", "One sentence in large type, its words fading in one after another", () =>
    section(7, [at("heading", { ...h("Good things take time. We make sure it is time well spent.", "h2", { size: 72, align: "center", weight: 500 }), textFx: "words" }, 3, 2, 14, 4), at("text", label("Our promise", "page", "center"), 3, 6, 14, 1, { motion: fade() })])),
  s("statement-dark", "Dark, across the page", "Huge words on a dark band that fill as the visitor scrolls", () =>
    band("theme:dark", 9, [at("heading", { ...h("Less noise.\nMore meaning.\nWork that lasts.", "h2", { size: 128 }), textFx: "fill" }, 2, 2, 16, 6)], fx("grain"))),
  s("statement-accent", "Quote on your colour", "A short quote on a band in your accent colour", () =>
    band("theme:accent", 8, [
      at("heading", h("“", "h2", { size: 140 }), 2, 2, 2, 1, { motion: fade(), m: spot(1, 2, 2, 1) }),
      at("heading", h("The details are not the details. They make the whole thing work.", "h2", { size: 64, weight: 500 }), 4, 2, 13, 4, { motion: rise(80), m: spot(1, 3, 6, 2) }),
      at("text", t("**The principle we work by**", "md"), 4, 6, 8, 1, { motion: fade(140), m: spot(1, 5, 6, 1) }),
    ])),
  s("statement-photo", "Words over a picture", "Set the picture under Style, Background picture; the words stay readable on top", () =>
    band("theme:dark", 10, [
      at("heading", { ...h("Somewhere between\nthe sea and the sky", "h2", { size: 104, align: "center" }), textFx: "focus" }, 2, 4, 16, 3),
      at("text", t("One line that explains the feeling.", "lg", { align: "center", color: "theme:onDark" }), 5, 7, 10, 1, { motion: fade(300) }),
    ], { ...fx("bgzoom"), style: { bgDim: 40 } })),
  s("statement-side", "Statement with a small picture", "A large statement, with a small picture and a note under it", () =>
    section(11, [
      at("heading", h("We make places people don't want to leave.", "h2", { size: 96 }), 2, 2, 16, 4, { motion: rise() }),
      photo("A quiet detail of your work", 2, 7, 6, 4, { fx: fx("unzoom") }),
      at("text", t("Add two or three sentences that back the statement up: what you do, for whom, and one thing you are known for.", "lg"), 11, 7, 7, 2, { motion: rise(100) }),
      at("button", btn("See our work", "#"), 11, 9, 3, 1, { motion: fade(150) }),
    ])),
  s("statement-gradient", "Gradient headline", "A headline with your accent colour gliding through it", () =>
    band("theme:surface", 7, [
      at("text", label("What's next", "page", "center"), 2, 2, 16, 1, { motion: fade() }),
      at("heading", { ...h("Ready when you are.", "h2", { size: 132, align: "center", tight: false }), textFx: "gradient" }, 1, 3, 18, 2),
      at("text", t("A calm line under a loud one works every time.", "lg", { align: "center" }), 5, 5, 10, 1, { motion: rise(100) }),
    ])),
];
