import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, group, h, label, of, panel, part, photo, pic, rise, rule, spot, t, tiles, title, type LibrarySection } from "./parts";

/* History, jobs, videos, before and after. */

const history = of("History");
const YEARS: [string, string, string][] = [
  ["1998", "One room, two people", "We open with a borrowed table and a list of ten clients."],
  ["2006", "A place of our own", "The old print shop on Harbour Street becomes our home."],
  ["2015", "The next generation", "Mila takes over from her father, and hires our first apprentice."],
  ["2025", "Fourteen strong", "A second workshop, and the same phone number as on day one."],
];
const HISTORY: LibrarySection[] = [
  history("history-list", "Years in large type", "One row per year, with the year in very large type", () =>
    section(14, [
      ...title("Our history", "How we got here", { rows: 1, w: 14, phone: true }),
      ...YEARS.flatMap(([y, a, b], i) => [
        rule(5 + i * 2, 2, 16, spot(1, 5 + i * 4, 6, 1)),
        at("heading", h(y, "h3", { size: 80, weight: 500, color: "theme:accent" }), 2, 6 + i * 2, 5, 1, { motion: fade(), m: spot(1, 6 + i * 4, 6, 1) }),
        at("heading", h(a, "h3", { size: 28 }), 8, 6 + i * 2, 5, 1, { motion: rise(), m: spot(1, 7 + i * 4, 6, 1) }),
        at("text", t(b, "md"), 13, 6 + i * 2, 5, 1, { motion: rise(80), m: spot(1, 8 + i * 4, 6, 1) }),
      ]),
    ])),
  history("history-columns", "Along a line", "Four moments side by side along a line in your accent colour", () =>
    band("theme:dark", 8, [
      ...title("Since 1998", "A short history of us", { ground: "dark", rows: 1, w: 16 }),
      tiles(YEARS.map(([y, a, b]) => group([flow("heading", h(y, "h3", { size: 52, weight: 600 })), flow("divider", { thickness: 3, style: { bg: "theme:onDark" } }), flow("spacer", { height: 8 }), flow("heading", h(a, "h3", { size: 22 })), flow("text", t(b, "sm"))], 12)), 4, 2, 5, 16, 3, { gap: 24 }),
    ])),
  history("history-photos", "Old and new pictures", "Three pictures through the years, each with its story", () =>
    section(12, [
      ...title("From then to now", "A family album", { rows: 1, w: 16 }),
      ...YEARS.slice(0, 3).map(([y, a, b], i) =>
        at("stack", { gap: 12 }, [2, 7, 13][i], 5 + i, i === 1 ? 6 : 5, 5, { motion: rise(i * 100), children: [pic(`${y}: a picture from that time`, 280, fx("tone")), flow("text", label(y)), flow("heading", h(a, "h3", { size: 26 })), flow("text", t(b, "md"))] }),
      ),
    ])),
  history("history-side", "Picture and years", "A tall picture beside a compact list of years", () =>
    band("theme:surface", 11, [
      photo("The founders, or your first shop", 2, 2, 6, 9, { fx: fx("tone") }),
      at("text", label("Our story in short"), 10, 2, 8, 1, { motion: fade() }),
      at("heading", h("Four dates that shaped us", "h2", { size: 48 }), 10, 3, 8, 2, { motion: rise() }),
      ...YEARS.map(([y, a, b], i) =>
        at("stack", { gap: 10 }, 10, 5 + i, 8, 1, { motion: rise(i * 80), children: [flow("divider", { thickness: 1 }), part("heading", h(y, "h4", { color: "theme:accent" }), 2), part("text", t(`**${a}.** ${b}`, "md"), 10)] }),
      ),
    ])),
  history("history-story", "Moves as you scroll", "The section stays in place while the years and pictures change", () =>
    band("theme:surface", 9, [at("story", { kind: "swap", side: "right", items: YEARS.map(([y, a, b]) => ({ title: `${y}: ${a.toLowerCase()}`, text: b, src: "", alt: "" })) }, 2, 1, 16, 9)])),
];

const jobs = of("Jobs");
const JOB_LIST: [string, string][] = [["Carpenter", "Full time, Old Town"], ["Project manager", "Full time, Old Town or remote"], ["Apprentice", "Starts in September"], ["Office assistant", "Part time, 20 hours"]];
const JOBS: LibrarySection[] = [
  jobs("jobs-list", "Open positions", "One row per job with a button to apply", () =>
    section(13, [
      ...title("Join us", "Open positions", { rows: 1, w: 14, size: 72, phone: true }),
      ...JOB_LIST.flatMap(([a, b], i) => [
        rule(5 + i * 2, 2, 16, spot(1, 5 + i * 4, 6, 1)),
        at("heading", h(a, "h3", { size: 36, weight: 500 }), 2, 6 + i * 2, 7, 1, { motion: rise(i * 60), m: spot(1, 6 + i * 4, 6, 1) }),
        at("text", t(b, "md"), 9, 6 + i * 2, 5, 1, { motion: fade(i * 60), m: spot(1, 7 + i * 4, 6, 1) }),
        at("button", btn("Apply", "#", "secondary"), 15, 6 + i * 2, 3, 1, { motion: fade(i * 60 + 60), m: spot(1, 8 + i * 4, 3, 1) }),
      ]),
    ])),
  jobs("jobs-photo", "Why work here", "A picture of the team with four good reasons and a link", () =>
    band("theme:surface", 10, [
      photo("Your team having lunch together", 2, 2, 8, 8, { fx: fx("drift") }),
      at("text", label("Work with us"), 11, 2, 7, 1, { motion: fade() }),
      at("heading", h("Good people wanted", "h2", { size: 56 }), 11, 3, 7, 2, { motion: rise() }),
      tiles([["Four-day week", "Same pay, longer weekends."], ["Lunch is on us", "Cooked fresh, eaten together."], ["Learn every year", "A budget of €1,000 for courses."], ["Your own tools", "Bought new and yours to keep."]].map(([a, b]) => group([flow("heading", h(a, "h4", { weight: 700 })), flow("text", t(b, "md"))], 4)), 2, 11, 5, 7, 3, { gap: 28, motion: rise(100) }),
      at("button", btn("See open jobs", "#"), 11, 8, 4, 1, { motion: fade(160) }),
    ])),
  jobs("jobs-cards", "Job cards", "Three jobs on cards with the place, the hours and the pay", () =>
    band("theme:dark", 10, [
      ...title("We are hiring", "Your name here?", { ground: "dark", rows: 1, w: 16, align: "center" }),
      tiles([["Head chef", "Full time", "from €2,800 a month"], ["Waiter", "Full or part time", "from €12 an hour, plus tips"], ["Barista", "Weekends", "from €11 an hour"]].map(([a, b, c]) => panel([flow("text", label(b, "dark")), flow("spacer", { height: 40 }), flow("heading", h(a, "h3", { size: 40 })), flow("text", t(c, "md")), flow("spacer", { height: 12 }), flow("button", { ...cta("Apply now", "dark"), fullWidth: false })], { bg: "theme:dark", pad: 32, style: { borderWidth: 1, borderColor: "theme:muted" }, props: fx("glow") })), 3, 2, 5, 16, 4),
      at("text", t("Nothing that fits? Write to us anyway: [jobs@example.com](mailto:jobs@example.com)", "md", { align: "center" }), 2, 9, 16, 1, { motion: fade(150) }),
    ]), "Restaurant", "Hotel"),
  jobs("jobs-one", "One big call", "A single invitation to apply in very large type", () =>
    band("theme:accent", 8, [
      at("text", label("Careers", "accent"), 2, 2, 8, 1, { motion: fade() }),
      at("heading", h("Come and build\nthis with us.", "h2", { size: 128 }), 2, 3, 16, 3, { motion: rise() }),
      at("text", t("Send three sentences about yourself. No cover letter needed.", "lg"), 2, 6, 8, 1, { motion: rise(80) }),
      at("button", btn("Write to us", "mailto:jobs@example.com"), 2, 7, 4, 1, { motion: rise(140) }),
    ])),
];

const video = of("Videos");
const VIDEOS: LibrarySection[] = [
  video("video-wide", "Wide video", "A title over one large video", () => section(13, [...title("Watch", "Two minutes with us", { rows: 1, w: 16, align: "center", size: 72 }), at("video", { ratio: "16 / 9" }, 2, 5, 16, 8, { motion: rise(100) })])),
  video("video-side", "Video beside text", "A video on the left with a headline and a button on the right", () =>
    band("theme:surface", 8, [
      at("video", {}, 2, 2, 10, 6, { motion: rise() }),
      at("text", label("Behind the scenes"), 13, 2, 5, 1, { motion: fade() }),
      at("heading", h("See how\nit is made", "h2", { size: 50 }), 13, 3, 5, 2, { motion: rise(80) }),
      at("text", t("One or two sentences on what people will see in the video.", "md"), 13, 5, 5, 1, { motion: rise(120) }),
      at("button", btn("More videos", "#", "secondary"), 13, 6, 4, 1, { motion: fade(160) }),
    ])),
  video("video-dark", "Cinema", "A dark band with a wide film and its credits", () =>
    band("theme:dark", 14, [
      at("video", { ratio: "21 / 9" }, 1, 2, 18, 8, { motion: fade(), m: spot(1, 2, 6, 4) }),
      at("heading", h("The Long Way Home", "h2", { size: 72 }), 2, 11, 11, 2, { motion: rise(), m: spot(1, 7, 6, 1) }),
      at("text", t("Directed by **Ana Kovač**\nPhotography **Luka Berg**\nMusic **Studio North**", "md", { lh: 1.9 }), 13, 11, 5, 2, { motion: rise(80), m: spot(1, 8, 6, 2) }),
    ]), "Creative"),
  video("video-three", "Three clips", "Three videos side by side, each with a title", () =>
    section(10, [
      ...title("Learn", "Short films, big help", { rows: 1, w: 12 }),
      at("button", btn("All videos", "#", "secondary"), 15, 3, 3, 1, { motion: fade(100) }),
      tiles([["Getting started", "3 minutes"], ["Your first project", "5 minutes"], ["Tips from the team", "4 minutes"]].map(([a, b]) => group([flow("video", { ratio: "4 / 3" }), flow("heading", h(a, "h3", { size: 24 })), flow("text", t(b, "sm"))], 10)), 3, 2, 5, 16, 5, { gap: 24 }),
    ]), "Education", "Software"),
  video("video-tall", "Tall clips for phones", "Four upright clips in a row, like stories", () =>
    band("theme:surface", 12, [
      ...title("From our feed", "A day in the studio", { rows: 1, w: 16, align: "center" }),
      tiles(["Morning", "Noon", "Evening", "Night"].map((a) => group([flow("video", { ratio: "9 / 16" }), flow("text", t(`**${a}**`, "md", { align: "center" }))], 10)), 4, 2, 5, 16, 7, { mobile: 2 }),
    ]), "Fitness", "Beauty"),
];

const before = of("Before and after");
const BEFORE: LibrarySection[] = [
  before("before-wide", "One wide comparison", "A title over two pictures with a line to drag", () => section(13, [...title("Before and after", "Drag the line", { rows: 1, w: 16, align: "center" }), at("compare", {}, 2, 5, 16, 8, { motion: rise(80) })])),
  before("before-side", "With the story", "The comparison on the left, what was done on the right", () =>
    band("theme:surface", 10, [
      at("compare", {}, 2, 2, 10, 8, { motion: rise() }),
      at("text", label("Kitchen, 2025"), 13, 2, 5, 1, { motion: fade() }),
      at("heading", h("Same room, new life", "h2", { size: 46 }), 13, 3, 5, 2, { motion: rise(80) }),
      at("text", t("Say what the problem was, what you did and how long it took.", "md"), 13, 5, 5, 1, { motion: rise(120) }),
      at("text", t("**3 weeks** from start to finish\n**€14,000** all included", "md", { lh: 2 }), 13, 6, 5, 1, { motion: rise(160) }),
      at("button", btn("Get a quote", "#"), 13, 8, 4, 1, { motion: fade(200) }),
    ]), "Trades", "Property"),
  before("before-two", "Two comparisons", "Two results side by side with a name under each", () =>
    section(12, [
      ...title("Results", "See the difference", { rows: 1, w: 16, phone: true }),
      ...[["Natural whitening", "One visit, 60 minutes"], ["Straight teeth", "Eleven months"]].flatMap(([a, b], i) => [
        at("compare", {}, 2 + i * 8, 5, 8, 6, { motion: rise(i * 100), m: spot(1, 5 + i * 7, 6, 5) }),
        at("text", t(`**${a}**\n${b}`, "md"), 2 + i * 8, 11, 8, 1, { motion: fade(i * 100), m: spot(1, 10 + i * 7, 6, 1) }),
      ]),
    ]), "Health", "Beauty"),
  before("before-dark", "Full width, dark", "One comparison from edge to edge on a dark band", () =>
    band("theme:dark", 14, [
      at("compare", { style: { radius: 0 } }, 1, 1, 18, 10, { motion: fade(), m: spot(1, 1, 6, 6) }),
      at("heading", h("Restored, not replaced", "h2", { size: 72 }), 2, 11, 11, 3, { motion: rise(), m: spot(1, 8, 6, 1) }),
      at("text", t("A line or two about the place and what it took to bring it back.", "lg", { color: "theme:onDark" }), 13, 11, 5, 3, { motion: rise(80), m: spot(1, 9, 6, 1) }),
    ]), "Trades", "Property", "Creative"),
];

export { HISTORY, JOBS, VIDEOS, BEFORE };
