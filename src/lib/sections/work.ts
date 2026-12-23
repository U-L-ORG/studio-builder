import { band, btn, section } from "../templates/kit";
import { at, fade, filtered, flow, fx, group, h, label, of, panel, part, photo, pic, rise, rule, settle, spot, t, tiles, title, under, type LibrarySection } from "./parts";

/* Portfolio and galleries. */

const work = of("Portfolio");
const PROJECTS: [string, string, string][] = [["Harbour House", "Architecture", "2025"], ["Olive & Salt", "Identity", "2025"], ["Northlight", "Website", "2024"], ["The Quiet Room", "Interior", "2024"], ["Field Notes", "Book", "2023"], ["Slow Season", "Campaign", "2023"]];
const caption = (a: string, b: string, y: string) => [part("heading", h(a, "h3", { size: 26, weight: 600 }), 8), part("text", t(y, "md", { align: "end" }), 4), part("text", t(b, "sm"), 12)];
const project = (i: number, height: number, props = fx("hoverzoom")) => group([pic(`${PROJECTS[i][0]}, the project's main picture`, height, props), ...caption(...PROJECTS[i])], 8);

const PORTFOLIO: LibrarySection[] = [
  work("work-two", "Two columns, large", "Four projects in two columns with large pictures", () =>
    section(18, [
      ...title("Selected work", "Recent projects", { rows: 1, w: 12, size: 72 }),
      at("button", btn("All projects", "#", "secondary"), 15, 3, 3, 1, { motion: fade(100) }),
      tiles([0, 1, 2, 3].map((i) => project(i, 440)), 2, 2, 5, 16, 13, { gap: 32 }),
    ]), "Creative"),
  work("work-filter", "Projects with a filter", "Six projects; visitors pick a field and see only those", () =>
    section(17, [
      ...title("Portfolio", "What we have made", { rows: 1, w: 16, align: "center" }),
      tiles([["Harbour House", "Spaces"], ["Olive & Salt", "Identity"], ["Northlight", "Digital"], ["The Quiet Room", "Spaces"], ["Field Notes", "Identity"], ["Slow Season", "Digital"]].map(([a, c]) =>
        under(c, group([pic(`${a}, the project's main picture`, 340, fx("hoverzoom")), flow("heading", h(a, "h3", { size: 24, weight: 600 })), flow("text", t(c, "sm"))], 8))), 3, 2, 5, 16, 12, { tablet: 2, gap: 28, filter: filtered({ filterLook: "words", filterAlign: "center" }) }),
    ]), "Creative", "Trades"),
  work("work-offset", "Offset pictures", "Projects of different sizes with room to breathe between them", () =>
    section(24, [
      at("heading", h("Work", "h2", { size: 180 }), 2, 2, 9, 3, { motion: rise(), m: spot(1, 2, 6, 1) }),
      at("text", t("A short introduction to the kind of projects you take on and what you look for in them.", "md"), 13, 3, 5, 2, { motion: rise(80), m: spot(1, 3, 6, 1) }),
      ...[[2, 6, 10, 7, 5], [13, 9, 5, 6, 11], [2, 14, 6, 7, 16], [9, 16, 9, 6, 22]].flatMap(([c, r, w, hgt, m], i) => [
        photo(`${PROJECTS[i][0]}, the project's main picture`, c, r, w, hgt, { fx: fx("wipe"), m: spot(1, m, 6, i % 2 ? 4 : 5) }),
        at("text", t(`**${PROJECTS[i][0]}**\n${PROJECTS[i][1]}, ${PROJECTS[i][2]}`, "sm"), c, r + hgt, w, 1, { motion: fade(100), m: spot(1, m + (i % 2 ? 4 : 5), 6, 1) }),
      ]),
    ]), "Creative"),
  work("work-list", "List of names", "Project names in very large type with field and year", () =>
    band("theme:dark", 14, [
      at("text", label("Projects", "dark"), 2, 2, 8, 1, { motion: fade(), m: spot(1, 2, 6, 1) }),
      ...PROJECTS.slice(0, 5).flatMap(([a, b, y], i) => [
        rule(3 + i * 2, 2, 16, spot(1, 3 + i * 3, 6, 1)),
        at("heading", h(a, "h3", { size: 72, weight: 500 }), 2, 4 + i * 2, 10, 1, { motion: rise(i * 60), m: spot(1, 4 + i * 3, 6, 1) }),
        at("text", t(b, "md"), 12, 4 + i * 2, 4, 1, { motion: fade(i * 60), m: spot(1, 5 + i * 3, 4, 1) }),
        at("text", t(y, "md", { align: "end" }), 16, 4 + i * 2, 2, 1, { motion: fade(i * 60), m: spot(5, 5 + i * 3, 2, 1) }),
      ]),
    ]), "Creative"),
  work("work-featured", "One project, full width", "One project large across the page with its details in a row under it", () =>
    band("theme:surface", 14, [
      photo("Your best project, a wide picture", 1, 1, 18, 8, { style: { radius: 0 }, fx: fx("drift"), m: spot(1, 1, 6, 5) }),
      at("text", label("Featured project"), 2, 10, 9, 1, { motion: fade(), m: spot(1, 7, 6, 1) }),
      at("heading", h("Harbour House", "h2", { size: 92 }), 2, 11, 10, 2, { motion: rise(), m: spot(1, 8, 6, 1) }),
      at("text", t("Two or three sentences on the brief, the idea and what came of it.", "lg"), 12, 10, 6, 2, { motion: rise(80), m: spot(1, 9, 6, 1) }),
      at("button", btn("See the project", "#"), 12, 12, 4, 1, { motion: fade(140), m: spot(1, 10, 6, 1) }),
    ]), "Creative", "Property"),
  work("work-three", "Three tall pictures", "Three upright pictures that go from grey to colour", () =>
    section(12, [
      ...title("Portfolio", "People and places", { rows: 1, w: 16 }),
      tiles([0, 3, 5].map((i) => project(i, 480, fx("tone"))), 3, 2, 5, 16, 7, { gap: 16 }),
    ]), "Creative"),
  work("work-tiles", "Tiles on dark", "Six projects on a dark band, close together", () =>
    band("theme:dark", 14, [
      ...title("Our work", "Six we are proud of", { ground: "dark", rows: 1, w: 16, align: "center" }),
      tiles(PROJECTS.map((_, i) => project(i, 270)), 3, 2, 5, 16, 9, { tablet: 2, gap: 24 }),
    ]), "Creative", "Trades"),
  work("work-case", "Case study", "One project told as problem, idea and result", () =>
    section(17, [
      ...title("Case study: Olive & Salt", "From market stall to twelve shops", { rows: 2, w: 13, size: 76 }),
      photo("The project's main picture", 2, 6, 16, 6, { fx: fx("wipe") }),
      tiles([["The problem", "A much-loved product that nobody recognised on the shelf."], ["The idea", "One bold colour, one honest typeface and a label you can read from across the street."], ["The result", "Sales up by two thirds in a year, and eleven new shops."]].map(([a, b]) => group([flow("text", label(a)), flow("text", t(b, "lg", { color: "theme:text" }))], 12)), 3, 2, 13, 16, 2, { gap: 40 }),
      at("button", btn("Read the whole story", "#", "secondary"), 2, 16, 5, 1, { motion: fade(100) }),
    ]), "Creative"),
  work("work-sideways", "Slides sideways", "Projects slide past sideways while the section stays in place", () => band("theme:dark", 9, [at("story", { kind: "side", items: PROJECTS.slice(0, 4).map(([a, b, y]) => ({ title: a, text: `${b}, ${y}`, src: "", alt: "" })) }, 1, 1, 18, 9)]), "Creative"),
  work("work-results", "Projects with a number", "Three projects on cards, each with the result it brought", () =>
    band("theme:surface", 12, [
      ...title("Results", "Work that worked", { rows: 1, w: 16 }),
      tiles([["+180%", "Bookings in the first summer", "Casa Lumen"], ["3 weeks", "From first call to opening day", "Field & Co"], ["41,000", "Visitors in one weekend", "City Light Festival"]].map(([n, x, who]) => panel([pic(`${who}, a picture of the project`, 230, fx("hoverzoom")), flow("spacer", { height: 8 }), flow("heading", h(n, "h3", { size: 56, weight: 600, color: "theme:accent" })), flow("text", t(x, "md")), flow("divider", { thickness: 1 }), flow("text", t(`**${who}**`, "sm"))], { bg: "theme:background", pad: 20, props: { hover: { lift: 6, ms: 240 } } })), 3, 2, 5, 16, 7),
    ]), "Creative", "Events"),
];

const gallery = of("Galleries");
const tile = (alt: string, col: number, row: number, w: number, hgt: number, i: number, m: ReturnType<typeof spot>, more = {}) => photo(alt, col, row, w, hgt, { motion: settle(i * 60), m, fx: fx("hoverzoom"), ...more });

const GALLERIES: LibrarySection[] = [
  gallery("gallery-mosaic", "Mosaic", "Six pictures of different sizes that fit together like a puzzle", () =>
    section(14, [
      ...title("Gallery", "Take a look around", { rows: 1, w: 16, phone: true }),
      tile("A wide view", 2, 5, 8, 5, 0, spot(1, 5, 6, 4)), tile("Upright detail", 10, 5, 4, 5, 1, spot(1, 9, 3, 4)), tile("A person", 14, 5, 4, 3, 2, spot(4, 9, 3, 2)), tile("A close-up", 14, 8, 4, 2, 3, spot(4, 11, 3, 2)),
      tile("Another detail", 2, 10, 5, 4, 4, spot(1, 13, 3, 3)), tile("The place at night", 7, 10, 11, 4, 5, spot(4, 13, 3, 3)),
    ])),
  gallery("gallery-full", "Many photos, full screen", "Add as many photos as you like; visitors open them full screen and swipe", () => section(12, [...title("Photos", "See it for yourself", { rows: 1, w: 16, align: "center" }), at("photoGallery", { colsDesktop: 4, colsTablet: 3, colsMobile: 2, gap: 12 }, 2, 5, 16, 7, { motion: rise(80) })])),
  gallery("gallery-masonry", "Own shapes", "A gallery where every photo keeps its own shape", () => band("theme:surface", 13, [...title("Moments", "From behind the scenes", { rows: 1, w: 16 }), at("photoGallery", { layout: "masonry", colsDesktop: 3, colsTablet: 3, colsMobile: 2, gap: 16 }, 2, 5, 16, 8, { motion: rise(80) })])),
  gallery("gallery-carousel", "Large slides", "One large picture at a time, with arrows and dots", () => band("theme:dark", 12, [at("carousel", { slides: ["The first picture", "The second picture", "The third picture", "The fourth picture"].map((alt) => ({ src: "", alt, caption: "" })), height: 640 }, 2, 2, 16, 8, { motion: fade() }), at("heading", h("A walk through the house", "h3", { size: 32, weight: 500 }), 2, 10, 10, 1, { motion: rise() }), at("text", t("Swipe or use the arrows", "sm", { align: "end" }), 12, 10, 6, 1, { motion: fade(80) })])),
  gallery("gallery-strip", "Five in a row", "Five upright pictures side by side, from edge to edge", () =>
    band("theme:background", 5, ["One", "Two", "Three", "Four", "Five"].map((x, i) => tile(`Picture ${x.toLowerCase()}`, [1, 5, 8, 12, 15][i], 1, [4, 3, 4, 3, 4][i], 5, i, i < 4 ? spot(1 + (i % 2) * 3, 1 + Math.floor(i / 2) * 4, 3, 4) : spot(1, 9, 6, 4), { style: { radius: 0 } })))),
  gallery("gallery-columns", "Drifting columns", "Three columns at different heights; the pictures move inside their frames", () =>
    section(17, [
      at("heading", h("Little scenes from\na big summer", "h2", { size: 72 }), 2, 2, 11, 2, { motion: rise(), m: spot(1, 2, 6, 1) }),
      ...[[2, 5, 6], [2, 11, 5], [7, 6, 5], [7, 11, 6], [13, 4, 6], [13, 10, 5]].map(([c, r, hgt], i) => tile(["The beach", "Lunch outside", "A long table", "Friends", "Evening light", "The road home"][i], c, r, c === 7 ? 6 : 5, hgt, i, spot(1 + (i % 2) * 3, 4 + Math.floor(i / 2) * 4, 3, 4), { fx: fx("drift") })),
    ]), "Hotel", "Events"),
  gallery("gallery-captions", "Pictures with captions", "Three pictures with a title and a line of text under each", () =>
    section(10, [
      ...title("Inside", "Three rooms, three moods", { rows: 1, w: 16 }),
      tiles([["The library", "Quiet, green and full of light until late."], ["The kitchen", "Where every evening ends, one way or another."], ["The garden", "Herbs, hammocks and a very old fig tree."]].map(([a, b]) => group([pic(a, 340, fx("hoverzoom")), flow("heading", h(a, "h3", { size: 26 })), flow("text", t(b, "md"))], 10)), 3, 2, 5, 16, 5, { gap: 24 }),
    ]), "Hotel", "Property"),
  gallery("gallery-prints", "Prints on a table", "Four tilted prints with captions, like photos on a table", () =>
    band("theme:surface", 9, [
      ...title("Snapshots", "Straight from the album", { rows: 1, w: 16, align: "center", phone: true }),
      ...["Opening day", "First snow", "The big party", "Sunday morning"].map((x, i) => at("card", { padding: 14, gap: 10, style: { bg: "theme:background", radius: 4, shadow: "md" }, ...fx(["sway", 30 + i * 10]), hover: { scale: 104, ms: 260 } }, 2 + i * 4, 5 + (i % 2), 4, 3, { motion: rise(i * 80), m: spot(1 + (i % 2) * 3, 5 + Math.floor(i / 2) * 3, 3, 3), children: [pic(x, 200, { style: { radius: 0 } }), flow("text", t(x, "md", { align: "center", color: "theme:text" }))] })),
    ])),
  gallery("gallery-lead", "One large, four small", "One large picture with four small ones beside it", () =>
    band("theme:dark", 10, [
      tile("The main picture", 2, 2, 9, 8, 0, spot(1, 2, 6, 5)), ...["Detail one", "Detail two", "Detail three", "Detail four"].map((x, i) => tile(x, i % 2 ? 15 : 11, 2 + Math.floor(i / 2) * 4, i % 2 ? 3 : 4, 4, i + 1, spot(1 + (i % 2) * 3, 7 + Math.floor(i / 2) * 3, 3, 3))),
    ])),
];
export { PORTFOLIO, GALLERIES };
