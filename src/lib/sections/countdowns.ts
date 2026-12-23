import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, h, label, of, panel, photo, pic, rise, rule, spot, t, tiles, timer, title, type LibrarySection } from "./parts";

const s = of("Countdowns");

export const COUNTDOWNS: LibrarySection[] = [
  s("countdown-sale", "Sale ends in", "A big offer in your colour with the time left beside it", () =>
    band("theme:accent", 7, [
      at("text", label("Season sale", "accent"), 2, 2, 8, 1, { motion: fade(), m: spot(1, 2, 6, 1) }),
      at("heading", { ...h("Up to\n40% off", "h2", { size: 112 }), textFx: "letters" }, 2, 3, 9, 3, { m: spot(1, 3, 6, 1) }),
      at("text", t("**Sale ends in**", "lg", { align: "center" }), 11, 2, 7, 1, { motion: fade(80), m: spot(1, 5, 6, 1) }),
      at("countdown", timer("The sale has ended", { size: 60 }), 11, 3, 7, 2, { motion: rise(120), m: spot(1, 6, 6, 2) }),
      at("button", { ...btn("Shop the sale", "#"), ...fx("magnet") }, 12, 5, 5, 1, { motion: rise(180), m: spot(1, 8, 6, 1) }),
    ]), "Shop", "Beauty"),
  s("countdown-opening", "Opening soon", "A dark opening screen with slow glows, for a place or site that isn't open yet", () =>
    band("theme:dark", 10, [
      at("text", label("Your brand", "dark", "center"), 2, 2, 16, 1, { motion: fade() }),
      at("heading", { ...h("Opening soon", "h2", { size: 140, align: "center" }), textFx: "letters" }, 2, 3, 16, 2),
      at("text", t("The paint is drying and the lights are up. Come and see us on the first day.", "lg", { align: "center", color: "theme:onDark" }), 5, 5, 10, 1, { motion: rise(80) }),
      at("countdown", timer("We're open", { look: "outline", size: 72 }), 4, 6, 12, 2, { motion: rise(140) }),
      at("button", cta("Tell me when you open", "dark"), 7, 9, 6, 1, { motion: rise(200) }),
    ], fx("aurora")), "Restaurant", "Shop", "Beauty", "Hotel"),
  s("countdown-bar", "Slim bar", "One line with a small clock and a button, to put between two sections", () =>
    band("theme:surface", 3, [
      at("heading", h("Free delivery ends in", "h3", { size: 34 }), 2, 2, 6, 1, { motion: rise() }),
      at("countdown", timer("This offer has ended", { look: "clock", size: 32 }), 8, 2, 6, 1, { motion: rise(60) }),
      at("button", btn("Shop now", "#"), 15, 2, 3, 1, { motion: fade(100) }),
    ]), "Shop"),
  s("countdown-event", "Next event", "A tall picture beside the event, the time left and a ticket button", () =>
    section(9, [
      photo("The crowd at your last event", 2, 2, 7, 7, { fx: fx("slowzoom"), m: spot(1, 2, 6, 5) }),
      at("text", label("Next event"), 10, 2, 8, 1, { motion: fade(), m: spot(1, 8, 6, 1) }),
      at("heading", h("A night of\nnew music", "h2", { size: 76 }), 10, 3, 8, 2, { motion: rise(), m: spot(1, 9, 6, 1) }),
      at("text", t("Four bands, two stages and one long evening by the river. Doors open when the clock runs out.", "lg"), 10, 5, 8, 1, { motion: rise(80), m: spot(1, 10, 6, 1) }),
      at("countdown", timer("Doors are open", { align: "start", size: 54 }), 10, 6, 8, 2, { motion: rise(140), m: spot(1, 11, 6, 2) }),
      at("button", btn("Get tickets", "#"), 10, 8, 4, 1, { motion: rise(200), m: spot(1, 13, 6, 1) }),
    ]), "Events", "Creative"),
  s("countdown-launch", "Giant numbers", "The numbers as large as the page allows, for a launch", () =>
    section(8, [
      rule(2),
      at("text", label("Launching in"), 2, 3, 8, 1, { motion: fade() }),
      at("countdown", timer("It's here", { look: "plain", align: "start", size: 180, style: { size: 20 } }), 2, 4, 16, 2, { motion: rise() }),
      at("heading", h("Something new is almost ready", "h2", { size: 48, weight: 500 }), 2, 7, 10, 1, { motion: rise(80) }),
      at("button", btn("Get early access", "#"), 13, 7, 5, 1, { motion: fade(140) }),
    ]), "Software", "Creative"),
  s("countdown-offer", "Offer with a picture", "One offer on a panel, with its price and the time left", () =>
    band("theme:surface", 8, [
      photo("What the offer includes", 10, 2, 8, 6, { fx: fx("hoverzoom"), m: spot(1, 2, 6, 4) }),
      at("card", { padding: 44, gap: 18, style: { bg: "theme:background" } }, 2, 2, 8, 6, { motion: rise(), m: spot(1, 6, 6, 5), children: [
        flow("text", label("For a short time")),
        flow("heading", h("A whole day for you, €89", "h2", { size: 52 })),
        flow("text", t("Massage, facial and lunch in the garden. Usually €130.", "lg")),
        flow("countdown", timer("This offer has ended", { look: "accent", align: "start", size: 44 })),
        flow("button", { ...btn("Book the offer", "#"), fullWidth: false }),
      ] }),
    ]), "Beauty", "Hotel", "Fitness", "Health"),
  s("countdown-photo", "Over a picture", "Set the picture under Style, Background picture; it moves slowly as the page scrolls", () =>
    band("theme:dark", 10, [
      at("heading", h("See you at\nthe start line", "h2", { size: 112, align: "center" }), 2, 2, 16, 3, { motion: rise() }),
      at("countdown", timer("And they're off", { look: "clock", size: 84 }), 3, 6, 14, 2, { motion: rise(100) }),
      at("button", cta("Join the race", "dark"), 8, 9, 4, 1, { motion: rise(180) }),
    ], { ...fx("parallax"), style: { bgDim: 50 } }), "Fitness", "Events"),
  s("countdown-days", "Days left", "One huge number of days beside a short text, for a deadline", () =>
    section(8, [
      at("countdown", timer("Enrolment is closed", { smallest: "days", look: "accent", size: 200, style: { size: 26 } }), 2, 2, 7, 6, { motion: rise(), m: spot(1, 2, 6, 3) }),
      at("text", label("Enrolment"), 10, 2, 8, 1, { motion: fade(), m: spot(1, 6, 6, 1) }),
      at("heading", h("Until places\nclose", "h2", { size: 72 }), 10, 3, 8, 2, { motion: rise(60), m: spot(1, 7, 6, 1) }),
      at("text", t("Twelve people in a group, two evenings a week. When the group is full, the next one starts in autumn.", "lg"), 10, 5, 7, 1, { motion: rise(120), m: spot(1, 8, 6, 1) }),
      at("button", btn("Save my place", "#"), 10, 6, 4, 1, { motion: rise(180), m: spot(1, 9, 6, 1) }),
    ]), "Education", "Fitness"),
  s("countdown-day", "The big day", "Quiet and centred, for a wedding, an anniversary or a party", () =>
    section(10, [
      at("text", label("We're getting married", "page", "center"), 2, 2, 16, 1, { motion: fade(), m: spot(1, 2, 6, 1) }),
      at("heading", h("Ana & Marko", "h2", { size: 120, weight: 400, align: "center" }), 2, 3, 16, 2, { motion: rise(), m: spot(1, 3, 6, 1) }),
      rule(5, 8, 4, spot(3, 4, 2, 1)),
      at("countdown", timer("Today is the day", { look: "plain", size: 64, smallest: "minutes" }), 5, 6, 10, 2, { motion: rise(100), m: spot(1, 5, 6, 2) }),
      at("text", t("We can't wait to celebrate with you. Please let us know if you can come.", "lg", { align: "center" }), 5, 8, 10, 1, { motion: rise(140), m: spot(1, 7, 6, 1) }),
      at("button", btn("Let us know", "#", "secondary"), 8, 9, 4, 1, { motion: rise(180), m: spot(1, 8, 6, 1) }),
    ]), "Events"),
  s("countdown-drop", "Next collection", "The time until new products arrive, with three of them to look forward to", () =>
    section(12, [
      ...title("New collection", "Dropping soon", { rows: 1, w: 8, size: 68 }),
      at("countdown", timer("Out now", { align: "end", size: 48 }), 10, 2, 8, 2, { motion: rise(80) }),
      tiles([["Linen shirt", "€79"], ["Canvas bag", "€54"], ["Wool cap", "€32"]].map(([a, p]) => panel([pic(a, 340, fx("hoverzoom")), flow("heading", h(a, "h3", { size: 26 })), flow("text", t(p, "md"))], { pad: 18, gap: 8 })), 3, 2, 5, 16, 6),
      at("button", btn("Remind me", "#"), 8, 11, 4, 1, { motion: fade(100) }),
    ]), "Shop"),
];
