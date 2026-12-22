import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, group, h, label, of, panel, part, photo, pic, rise, rule, spot, t, ticks, tiles, title, type LibrarySection } from "./parts";

const s = of("Features");

export const FEATURES: LibrarySection[] = [
  s("features-bento", "Tiles of different sizes", "A modern grid of large and small tiles, one with a picture", () =>
    section(13, [
      ...title("Why people switch", "All you need, nothing you don't", { rows: 1, w: 16 }),
      at("card", { padding: 36, gap: 14, style: { bg: "theme:dark", radius: 24 }, ...fx("glow") }, 2, 5, 10, 4, { motion: rise(), children: [flow("text", label("Overview", "dark")), flow("heading", h("See the whole business at a glance", "h3", { size: 44 })), flow("text", t("One clear screen with today's orders, bookings and messages.", "lg"))] }),
      at("card", { padding: 32, gap: 12, style: { bg: "theme:accent", radius: 24 } }, 12, 5, 6, 4, { motion: rise(80), children: [flow("heading", h("2 min", "h3", { size: 84 })), flow("text", t("is all it takes to set up. No training and no manual.", "lg"))] }),
      at("card", { padding: 32, gap: 12, style: { bg: "theme:surface", radius: 24 } }, 2, 9, 5, 4, { motion: rise(120), children: [flow("heading", h("Works offline", "h3", { size: 30 })), flow("text", t("Keep going without a signal. Everything syncs when you are back.", "md"))] }),
      photo("Your product on a phone", 7, 9, 5, 4, { style: { radius: 24 }, fx: fx("hoverzoom") }),
      at("card", { padding: 32, gap: 12, style: { bg: "theme:surface", radius: 24 } }, 12, 9, 6, 4, { motion: rise(180), children: [flow("heading", h("Private by default", "h3", { size: 30 })), flow("text", t("Your data stays yours. We never sell it, share it or use it for adverts.", "md"))] }),
    ]), "Software"),
  s("features-bento-photo", "Pictures and tiles", "A large picture with four small tiles around it", () =>
    band("theme:surface", 11, [
      ...title("Details that matter", "Made to be used every day", { rows: 1, w: 16, align: "center", phone: true }),
      at("card", { padding: 28, gap: 10, style: { bg: "theme:background" } }, 2, 5, 4, 3, { motion: rise(), m: spot(1, 9, 3, 2), children: [flow("heading", h("Oak", "h3")), flow("text", t("From forests that are replanted.", "sm"))] }),
      at("card", { padding: 28, gap: 10, style: { bg: "theme:background" } }, 2, 8, 4, 3, { motion: rise(60), m: spot(4, 9, 3, 2), children: [flow("heading", h("Wool", "h3")), flow("text", t("Soft, warm and easy to clean.", "sm"))] }),
      photo("Your product in a beautiful room", 6, 5, 8, 6, { fx: fx("slowzoom"), m: spot(1, 5, 6, 4) }),
      at("card", { padding: 28, gap: 10, style: { bg: "theme:background" } }, 14, 5, 4, 3, { motion: rise(120), m: spot(1, 11, 3, 2), children: [flow("heading", h("Steel", "h3")), flow("text", t("Joints that will outlive us all.", "sm"))] }),
      at("card", { padding: 28, gap: 10, style: { bg: "theme:accent" } }, 14, 8, 4, 3, { motion: rise(180), m: spot(4, 11, 3, 2), children: [flow("heading", h("10 years", "h3")), flow("text", t("Guaranteed, with spare parts.", "sm"))] }),
    ]), "Shop"),
  s("features-checks", "Picture and checklist", "A large picture beside a headline and a list of ticks", () =>
    section(9, [
      photo("Your product or service in use", 2, 2, 9, 7, { fx: fx("wipe") }),
      at("text", label("What you get"), 12, 2, 6, 1, { motion: fade() }),
      at("heading", h("All included,\nfrom day one", "h2", { size: 52 }), 12, 3, 6, 2, { motion: rise() }),
      at("text", t(ticks("A personal contact", "Free changes for 30 days", "Clear monthly reports", "No long contract"), "lg", { lh: 2, color: "theme:text" }), 12, 5, 6, 2, { motion: rise(80) }),
      at("button", btn("Try it free", "#"), 12, 7, 3, 1, { motion: fade(140) }),
    ])),
  s("features-three", "Three without boxes", "Three points in large type with space around them", () =>
    section(7, [
      at("heading", h("Three reasons to choose us", "h2", { size: 64 }), 2, 2, 12, 2, { motion: rise() }),
      tiles([["Close to you", "Two streets from the station, with free parking and a door that opens early."], ["Known by name", "The same people every time. No call centre, no ticket number."], ["Fair to the end", "One price, agreed beforehand, and a hand to shake on it."]].map(([a, b]) => group([flow("divider", { thickness: 1 }), flow("heading", h(a, "h3", { size: 32, weight: 500 })), flow("text", t(b, "lg"))], 20)), 3, 2, 4, 16, 3, { gap: 40 }),
    ])),
  s("features-screen", "Large screen with captions", "Your product large in the middle, four short captions under it", () =>
    band("theme:surface", 15, [
      ...title("The product", "Looks simple. Does a lot.", { rows: 1, w: 16, align: "center", size: 72 }),
      photo("A wide screenshot of your product", 3, 5, 14, 7, { style: { radius: 20, shadow: "lg" }, fx: fx("tilt") }),
      tiles([["Plan", "Drag, drop, done."], ["Share", "Send a link to anyone."], ["Track", "See what works."], ["Repeat", "Save it for next time."]].map(([a, b]) => group([flow("heading", h(a, "h3", { size: 22, align: "center" })), flow("text", t(b, "md", { align: "center" }))], 4)), 4, 2, 13, 16, 2, { mobile: 2 }),
    ]), "Software"),
  s("features-dark", "Dark grid", "Six points on a dark band with fine moving lines", () =>
    band("theme:dark", 8, [
      ...title("Under the hood", "Built for people who care", { ground: "dark", rows: 1, w: 16 }),
      tiles([["Fast", "Pages open before you finish the click."], ["Safe", "Encrypted, backed up and checked every night."], ["Open", "Take your data with you whenever you like."], ["Calm", "No pop-ups, no noise and no tricks."], ["Kind", "Real people answer, usually within the hour."], ["Yours", "Your colours, your words and your address."]].map(([a, b]) => group([flow("divider", { thickness: 1 }), flow("heading", h(a, "h3", { size: 30 })), flow("text", t(b, "md"))], 12)), 3, 2, 5, 16, 3, { gap: 36, tablet: 2 }),
    ], fx("lines")), "Software"),
  s("features-zigzag", "Alternating rows", "Two features with large pictures on alternating sides", () =>
    section(15, [
      at("text", label("Together"), 2, 3, 6, 1, { motion: fade(), m: spot(1, 6, 6, 1) }),
      at("heading", h("Everyone on the same page", "h2", { size: 48 }), 2, 4, 6, 2, { motion: rise(), m: spot(1, 7, 6, 1) }),
      at("text", t(ticks("Shared lists and notes", "Comments where they belong", "A clear history of every change"), "md", { lh: 2.1 }), 2, 6, 6, 1, { motion: rise(80), m: spot(1, 8, 6, 1) }),
      photo("People working together", 9, 2, 9, 6, { fx: fx("drift"), m: spot(1, 2, 6, 4) }),
      photo("A close-up of the feature", 2, 9, 9, 6, { fx: fx("drift"), m: spot(1, 10, 6, 4) }),
      at("text", label("On the go"), 12, 10, 6, 1, { motion: fade(), m: spot(1, 14, 6, 1) }),
      at("heading", h("Your office fits in your pocket", "h2", { size: 48 }), 12, 11, 6, 2, { motion: rise(), m: spot(1, 15, 6, 1) }),
      at("text", t(ticks("Works on any phone", "Sign with a finger", "Nothing to install"), "md", { lh: 2.1 }), 12, 13, 6, 1, { motion: rise(80), m: spot(1, 16, 6, 1) }),
    ])),
  s("features-specs", "Technical details", "A picture of the product with a neat table of its measurements", () =>
    section(12, [
      photo("The product on a plain background", 2, 2, 8, 10, { fx: fx("hoverzoom"), m: spot(1, 2, 6, 6) }),
      at("text", label("Specifications"), 11, 2, 7, 1, { motion: fade(), m: spot(1, 9, 6, 1) }),
      at("heading", h("The small print,\nin plain sight", "h2", { size: 46 }), 11, 3, 7, 2, { motion: rise(), m: spot(1, 10, 6, 1) }),
      ...[["Size", "78 × 82 × 74 cm"], ["Weight", "14.5 kg"], ["Material", "Solid oak, wool"], ["Colours", "Sand, moss, ink"], ["Made in", "Our own workshop"], ["Delivery", "2 to 3 weeks"]].map(([k, v], i) =>
        at("stack", { gap: 10 }, 11, 5 + i, 7, 1, { motion: rise(i * 50), m: spot(1, 11 + i, 6, 1), children: [flow("divider", { thickness: 1 }), part("text", t(k, "md"), 5), part("text", t(v, "md", { align: "end", weight: 600, color: "theme:text" }), 7)] }),
      ),
    ]), "Shop"),
  s("features-tabs", "Tabs with a picture", "Three groups of features behind tabs beside a large picture", () =>
    band("theme:dark", 10, [
      ...title("Take a closer look", "One tool, three jobs", { ground: "dark", rows: 1, w: 7, size: 52 }),
      at("tabs", { variant: "pills", items: [{ title: "Sell", text: "Show what you make, take payments and keep an eye on stock. Everything in one list." }, { title: "Book", text: "Let people pick a time that suits both of you. Reminders go out by themselves." }, { title: "Grow", text: "See which pages bring people in, and write to the ones who said yes." }], style: { size: 21, lineHeight: 1.7 } }, 2, 4, 7, 4, { motion: rise(80) }),
      at("button", cta("See it live", "dark"), 2, 9, 3, 1, { motion: fade(140) }),
      photo("Your product on a screen", 10, 2, 8, 8, { fx: fx("drift") }),
    ]), "Software"),
  s("features-photos", "Four picture tiles", "Four tiles with a picture, a name and a line of text", () =>
    section(9, [
      ...title("On site", "Everything you need for a good stay", { rows: 1, w: 16 }),
      tiles([["Pool", "Heated from April to October"], ["Sauna", "Open until ten every evening"], ["Garden", "Quiet corners and old trees"], ["Kitchen", "Breakfast until noon"]].map(([a, b]) => group([pic(`${a} at your place`, 250, fx("hoverzoom")), flow("heading", h(a, "h3", { size: 23 })), flow("text", t(b, "sm"))], 8)), 4, 2, 5, 16, 4, { mobile: 2 }),
    ]), "Hotel"),
  s("features-list", "Long list in columns", "Up to twelve amenities in three plain columns", () =>
    band("theme:surface", 8, [
      ...title("Good to know", "What is included", { rows: 1, w: 16 }),
      tiles([["Free Wi-Fi", "Air conditioning", "Private parking", "Lift"], ["Coffee and tea", "Towels and linen", "Hairdryer", "Safe"], ["Late check-in", "Luggage room", "Cot on request", "Pets welcome"]].map((x) => group([flow("text", t(ticks(...x), "lg", { lh: 2.2, color: "theme:text" }))])), 3, 2, 5, 16, 2),
      rule(7),
    ]), "Hotel", "Property"),
];
