import { band, btn, indexList, section } from "../templates/kit";
import { at, cta, fade, flow, fx, group, h, label, of, panel, photo, pic, rise, rule, spot, t, tiles, title, type LibrarySection } from "./parts";

const s = of("About");

const fact = (big: string, small: string) => group([flow("heading", h(big, "h3", { size: 40, weight: 600 })), flow("text", t(small, "sm"))], 2);

export const ABOUT: LibrarySection[] = [
  s("about-split", "Tall picture and story", "A tall picture that wipes in, your story beside it and three facts", () =>
    section(10, [
      photo("Your team at work, upright", 2, 2, 7, 8, { fx: fx("wipe") }),
      at("text", label("About us"), 11, 2, 7, 1, { motion: fade() }),
      at("heading", h("A small company\nwith high standards", "h2", { size: 56 }), 11, 3, 7, 2, { motion: rise() }),
      at("text", t("Tell your story in three or four sentences. How it started, what you believe in, and what people can expect when they choose you. Write it the way you would say it out loud.", "lg"), 11, 5, 7, 2, { motion: rise(80) }),
      tiles([fact("2009", "Founded"), fact("14", "People"), fact("2,300", "Happy clients")], 3, 11, 7, 7, 1, { mobile: 3, gap: 8, motion: rise(140) }),
      at("button", btn("More about us", "#"), 11, 9, 3, 1, { motion: fade(200) }),
    ])),
  s("about-manifesto", "One large paragraph", "Large words that fill with colour as the visitor scrolls", () =>
    section(9, [
      at("text", label("Who we are"), 2, 2, 4, 1, { motion: fade() }),
      at("heading", { ...h("We are a family business of craftspeople and planners. We take on fewer jobs than we could, so every one gets our full attention, from the first sketch to the last detail.", "h2", { size: 52, weight: 500 }), textFx: "fill" }, 6, 2, 12, 5),
      at("button", btn("Meet the team", "#", "secondary"), 6, 8, 4, 1, { motion: rise() }),
    ])),
  s("about-overlap", "Card over a wide picture", "A wide picture with your story on a card that overlaps its corner", () =>
    section(
      11,
      [
        photo("A wide picture of your place", 2, 2, 13, 8, { m: spot(1, 2, 6, 5), fx: fx("drift") }),
        at("card", { padding: 44, gap: 16, style: { bg: "theme:dark" } }, 10, 6, 8, 5, {
          motion: rise(120),
          m: spot(1, 7, 6, 4),
          children: [flow("text", label("Our story", "dark")), flow("heading", h("Three generations,\none workshop", "h2", { size: 44 })), flow("text", t("Two or three sentences about where you come from and what has stayed the same since the first day.", "md")), flow("button", { ...cta("Read our story", "dark"), fullWidth: false })],
        }),
      ],
      { layered: true },
    )),
  s("about-duo", "Two pictures and a story", "Two pictures at different heights with the text between them", () =>
    band("theme:surface", 11, [
      photo("A picture of your work", 2, 2, 5, 6, { fx: fx(["drift", 40]), m: spot(1, 6, 3, 4) }),
      at("text", label("Our approach"), 8, 2, 5, 1, { motion: fade(), m: spot(1, 2, 6, 1) }),
      at("heading", h("Slow where it matters", "h2", { size: 48 }), 8, 3, 5, 2, { motion: rise(), m: spot(1, 3, 6, 1) }),
      at("text", t("Explain in a few sentences how you work and why. What do you do that others skip? What do you never compromise on?", "md"), 8, 5, 5, 2, { motion: rise(80), m: spot(1, 4, 6, 1) }),
      at("button", btn("How we work", "#", "secondary"), 8, 7, 4, 1, { motion: fade(140), m: spot(1, 5, 6, 1) }),
      photo("A close-up detail", 14, 4, 4, 7, { fx: fx(["drift", 70]), m: spot(4, 6, 3, 4) }),
    ])),
  s("about-letter", "A letter from the owner", "A personal letter on a dark band with a portrait and name", () =>
    band("theme:dark", 11, [
      at("text", label("A word from the owner", "dark"), 2, 2, 6, 1, { motion: fade() }),
      photo("Portrait of the owner", 2, 3, 5, 6, { fx: fx("tone") }),
      at("text", t("**Marko Ilić**\nOwner", "md"), 2, 9, 5, 1, { motion: fade(100) }),
      at("heading", h("Dear guest,", "h2", { size: 64, weight: 500 }), 9, 3, 9, 1, { motion: rise() }),
      at("text", t("Write the first paragraph here. Thank people for stopping by, and tell them in your own words what this place means to you.", "lg", { color: "theme:onDark", lh: 1.7 }), 9, 4, 8, 2, { motion: rise(80) }),
      at("text", t("Use the second paragraph for a promise. Something you do for every single person who walks through the door, no matter how busy the day is.", "lg", { color: "theme:onDark", lh: 1.7 }), 9, 6, 8, 2, { motion: rise(140) }),
      at("heading", h("See you soon, Marko", "h3", { weight: 500, italic: true }), 9, 8, 8, 1, { motion: fade(200) }),
      at("button", cta("Visit us", "dark"), 9, 9, 3, 1, { motion: rise(240) }),
    ])),
  s("about-values", "What we believe", "Four numbered values with a hairline between them", () =>
    section(13, [
      ...title("Our values", "What we believe in", { rows: 1, w: 14, size: 64 }),
      ...indexList(
        [
          ["Do it properly", "Good materials, enough time and no shortcuts, even where nobody will look."],
          ["Say it plainly", "Clear prices, honest advice and a straight answer when something isn't for you."],
          ["Stay close", "You talk to the person who does the work, from the first day to the last."],
          ["Leave it better", "We tidy up, reuse what we can and choose suppliers who do the same."],
        ],
        5,
      ),
    ])),
  s("about-columns", "Headline and two columns", "A wide picture, then a headline with the story in two columns", () =>
    section(13, [
      photo("A wide picture that sets the scene", 1, 1, 18, 6, { style: { radius: 0 }, fx: fx("drift"), m: spot(1, 1, 6, 4) }),
      at("heading", h("Built on trust,\none job at a time", "h2", { size: 60 }), 2, 8, 7, 3, { motion: rise(), m: spot(1, 6, 6, 1) }),
      tiles([flow("text", t("Start with where it all began. A name, a year and a place make a story easy to remember. Keep the sentences short and concrete.", "md", { lh: 1.75 })), flow("text", t("Then say where you are today, who you work with and what you are proud of. End with what you would like people to feel when they leave.", "md", { lh: 1.75 }))], 2, 10, 8, 8, 3, { gap: 36, motion: rise(80), m: spot(1, 7, 6, 1) }),
      at("button", btn("Our services", "#"), 10, 11, 4, 1, { motion: fade(180), m: spot(1, 8, 6, 1) }),
    ])),
  s("about-tabs", "Story in tabs", "Story, approach and values behind three tabs, beside a picture", () =>
    section(10, [
      ...title("About us", "Get to know us", { rows: 1, w: 8 }),
      at("tabs", { variant: "underline", items: [{ title: "Our story", text: "It started with one table in a rented room and a list of ten clients. Tell people how you got from there to here." }, { title: "Our approach", text: "We ask first and work second. Describe the way you work, step by step, in plain words." }, { title: "Our values", text: "Care, honesty and good timing. Say what you stand for and how people notice it." }] }, 2, 4, 8, 4, { motion: rise(80) }),
      photo("Your team or your place", 11, 2, 7, 8, { fx: fx("drift") }),
    ])),
  s("about-inset", "Rounded panel", "Everything on one large panel: picture, story and a button", () =>
    section(9, [
      at("grid", { colsDesktop: 2, colsTablet: 2, colsMobile: 1, gap: 0, padding: 0, style: { bg: "theme:surface", radius: 28 } }, 2, 2, 16, 7, {
        motion: rise(),
        children: [
          pic("Your place on a good day", 552, { style: { radius: 28 } }),
          panel([flow("text", label("Since 1998")), flow("heading", h("A corner of town to call yours", "h2", { size: 48 })), flow("text", t("Two or three sentences about your place, the people who come here and why they keep coming back.", "lg")), flow("button", { ...btn("Come and visit", "#"), fullWidth: false })], { bg: "theme:surface", pad: 56, gap: 20, style: { radius: 28 } }),
        ],
      }),
    ])),
  s("about-facts", "Story with a fact sheet", "The story on the left, a neat list of facts on the right", () =>
    section(10, [
      ...title("In short", "Independent,\nand proud of it", { rows: 2, w: 9, size: 64, phone: true }),
      at("text", t("Tell your story in three or four sentences. Who started it, what makes you different and where you are heading. Keep it human: this is the part people read when they are deciding whether to trust you.", "lg"), 2, 5, 8, 3, { motion: rise(80), m: spot(1, 5, 6, 1) }),
      at("button", btn("Work with us", "#"), 2, 8, 4, 1, { motion: fade(120), m: spot(1, 6, 6, 1) }),
      ...[["Founded", "2009"], ["Based in", "Old Town"], ["Team", "14 people"], ["Languages", "English, Serbian, German"]].flatMap(([k, v], i) => [
        rule(2 + i * 2, 12, 6, spot(1, 8 + i * 2, 6, 1)),
        at("text", t(k, "md"), 12, 3 + i * 2, 2, 1, { motion: fade(i * 60), m: spot(1, 9 + i * 2, 2, 1) }),
        at("text", t(`**${v}**`, "md", { align: "end", color: "theme:text" }), 14, 3 + i * 2, 4, 1, { motion: fade(i * 60 + 40), m: spot(3, 9 + i * 2, 4, 1) }),
      ]),
    ])),
];
