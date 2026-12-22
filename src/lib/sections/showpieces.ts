import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, h, label, of, photo, rise, spot, t, type LibrarySection } from "./parts";

/* Sections that move: scrolling set pieces and moving strips. */

const show = of("Scroll showpieces");
const SHOWPIECES: LibrarySection[] = [
  show("show-story", "Story in steps", "The section stays in place while picture and text change as the visitor scrolls", () =>
    band("theme:dark", 9, [at("story", { kind: "swap", side: "right", items: [{ title: "It starts with a walk", text: "We meet on site, look around and listen. No sketches yet, only questions.", src: "", alt: "" }, { title: "Then we draw", text: "By hand first. A good idea still fits on one sheet of paper.", src: "", alt: "" }, { title: "Then we build", text: "With the same small team from the first stone to the last coat of paint.", src: "", alt: "" }, { title: "And you move in", text: "We come back after a year to see how you live there.", src: "", alt: "" }] }, 2, 1, 16, 9)])),
  show("show-sideways", "Slides sideways", "Pictures and text slide past sideways while the page stands still", () =>
    band("theme:surface", 9, [at("story", { kind: "side", items: [{ title: "Morning", text: "Bread, butter and the first light through the windows.", src: "", alt: "" }, { title: "Midday", text: "Long tables, short menu.", src: "", alt: "" }, { title: "Evening", text: "Candles, wine and someone always singing.", src: "", alt: "" }] }, 1, 1, 18, 9)])),
  show("show-zoom", "Picture fills the screen", "A small picture grows until it fills the window as the visitor scrolls", () =>
    band("theme:dark", 10, [
      photo("A picture strong enough to fill the screen", 5, 2, 10, 6, { m: spot(1, 2, 6, 4), motion: undefined }),
      at("heading", h("Look closer", "h2", { size: 96, align: "center" }), 2, 8, 16, 2, { m: spot(1, 6, 6, 1) }),
    ], fx("zoom"))),
  show("show-buildup", "Builds up piece by piece", "The section stays while the title, pictures and text appear one by one", () =>
    band("theme:surface", 10, [
      at("heading", h("Three ingredients.\nNothing else.", "h2", { size: 84 }), 2, 2, 10, 3, { m: spot(1, 2, 6, 1) }),
      ...["Flour", "Water", "Time"].map((x, i) => at("stack", { gap: 12 }, [2, 7, 13][i], 5, i === 1 ? 6 : 5, 5, { m: spot(1 + i * 2, 4, 2, 3), children: [flow("image", { src: "", alt: x, fit: false, height: 290 }), flow("heading", h(x, "h3", { size: 34 }))] })),
    ], fx("pin"))),
  show("show-open", "Opens to full width", "A rounded card that opens to the full width of the page", () =>
    band("theme:accent", 9, [
      at("heading", h("Step into\nsomething new", "h2", { size: 112, align: "center" }), 2, 3, 16, 3, { motion: rise() }),
      at("text", t("One or two sentences that say what waits inside.", "lg", { align: "center" }), 5, 6, 10, 1, { motion: rise(80) }),
      at("button", btn("Come in", "#"), 8, 7, 4, 1, { motion: rise(140) }),
    ], fx("grow"))),
  show("show-cover", "Next section slides over", "A tall opening that shrinks back while the next section slides over it", () =>
    band("theme:dark", 10, [
      at("text", label("Chapter one", "dark"), 2, 3, 8, 1, { motion: fade(0, true) }),
      at("heading", { ...h("Everything\nbegins small", "h2", { size: 150 }), textFx: "letters", textFxTrigger: "load" }, 2, 4, 16, 4),
      at("text", t("Scroll on to see where it leads.", "lg", { color: "theme:onDark" }), 2, 8, 8, 1, { motion: rise(200, true) }),
    ], fx("recede", "dust"))),
  show("show-window", "Windows", "Three tall pictures that move at different speeds behind their frames", () =>
    section(12, [
      photo("The first picture", 2, 2, 5, 8, { fx: fx(["drift", 30]), m: spot(1, 2, 3, 4) }), photo("The second picture", 7, 4, 6, 8, { fx: fx(["drift", 60]), m: spot(4, 3, 3, 4) }), photo("The third picture", 13, 3, 5, 8, { fx: fx(["drift", 90]), m: spot(1, 6, 3, 4) }),
      at("text", t("A quiet line to go with three strong pictures.", "md"), 2, 10, 4, 2, { motion: fade(100), m: spot(4, 7, 3, 2) }),
    ])),
  show("show-light", "Light in the dark", "A dark band where a soft light follows the mouse across large words", () =>
    band("theme:dark", 9, [
      at("heading", { ...h("Curious?\nGood.", "h2", { size: 190 }), textFx: "focus" }, 2, 2, 16, 5),
      at("text", t("The best things we have made started with that word.", "lg", { color: "theme:onDark" }), 2, 7, 8, 1, { motion: rise(200) }),
      at("button", { ...cta("Show me", "dark"), ...fx("magnet") }, 14, 7, 4, 1, { motion: rise(260) }),
    ], fx(["spotlight", 80]))),
];

const strips = of("Moving strips");
const words = (list: string[]) => list.map((text) => ({ src: "", text }));
const STRIPS: LibrarySection[] = [
  strips("strip-accent", "Words in your colour", "Large words gliding past on a band in your accent colour", () => band("theme:accent", 2, [at("marquee", { items: words(["Fresh every day", "★", "Made by hand", "★", "Open until late", "★"]), size: 44, gap: 40, fade: false, style: { weight: 700 } }, 1, 1, 18, 2)])),
  strips("strip-huge", "Huge words", "Your name or a slogan as tall as the band, moving slowly", () => section(4, [at("marquee", { items: words(["Let's work together", "→"]), size: 130, gap: 80, speed: "slow", fade: false, style: { weight: 700, letterSpacing: -0.04 } }, 1, 1, 18, 4)]), "Creative"),
  strips("strip-news", "Thin line of offers", "A slim dark line with short offers, for the very top of a page", () => band("theme:dark", 1, [at("marquee", { items: words(["Free delivery over €50", "New: the summer collection", "30 days to change your mind", "Made in Europe"]), size: 16, gap: 90, speed: "slow", fade: false, style: { weight: 500 } }, 1, 1, 18, 1)]), "Shop"),
  strips("strip-cross", "Two directions", "Two strips of words moving against each other", () =>
    band("theme:dark", 4, [
      at("marquee", { items: words(["Strength", "Boxing", "Mobility", "Spin", "Yoga"]), size: 92, gap: 56, fade: false, style: { weight: 800, transform: "uppercase" } }, 1, 1, 18, 2),
      at("marquee", { items: words(["Move", "Sweat", "Breathe", "Repeat", "Rest"]), size: 92, gap: 56, direction: "right", fade: false, style: { weight: 800, transform: "uppercase", opacity: 45 } }, 1, 3, 18, 2),
    ]), "Fitness", "Events"),
  strips("strip-quotes", "Reviews gliding past", "Short lines from reviews in a slow strip with stars", () => band("theme:surface", 3, [at("marquee", { items: words(["★★★★★  “The best morning of the week.”", "★★★★★  “Friendly and spotless.”", "★★★★★  “I tell everyone.”", "★★★★★  “Worth the trip.”"]), size: 28, gap: 90, speed: "slow", style: { weight: 500 } }, 1, 2, 18, 1)])),
];
export { SHOWPIECES, STRIPS };
