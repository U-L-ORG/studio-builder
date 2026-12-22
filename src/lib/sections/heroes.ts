import { band, btn, section } from "../templates/kit";
import { at, cta, fade, h, label, photo, rise, settle, spot, t, type LibrarySection } from "./parts";

const kind = "Heroes" as const;

export const HEROES: LibrarySection[] = [
  {
    id: "hero-split",
    kind,
    label: "Text and tall picture",
    hint: "Headline and two buttons beside a tall picture",
    build: () =>
      section(9, [
        at("text", label("Welcome"), 2, 2, 8, 1, { motion: fade(0, true) }),
        at("heading", h("A headline that\nsays it all.", "h1", { size: 92 }), 2, 3, 9, 3, { motion: rise(80, true) }),
        at("text", t("One or two sentences on what you do, who it is for and why it is worth their time.", "lg"), 2, 6, 7, 1, { motion: rise(160, true) }),
        at("button", btn("Get started", "#"), 2, 7, 3, 1, { motion: rise(240, true) }),
        at("button", btn("See how it works", "#", "secondary"), 5, 7, 4, 1, { motion: rise(300, true) }),
        photo("Your best picture, upright", 12, 2, 6, 7, { motion: settle(120, true) }),
      ]),
  },
  {
    id: "hero-centred",
    kind,
    label: "Centred over a wide picture",
    hint: "Everything in the middle, with a wide picture under it",
    build: () =>
      section(14, [
        at("text", label("New this season", "page", "center"), 4, 2, 12, 1, { motion: fade(0, true) }),
        at("heading", h("Made with care,\nbuilt to last.", "h1", { size: 100, align: "center" }), 2, 3, 16, 3, { motion: rise(80, true) }),
        at("text", t("One or two sentences on what you do, who it is for and why it is worth their time.", "lg", { align: "center" }), 5, 6, 10, 1, { motion: rise(160, true) }),
        at("button", btn("Get started", "#"), 7, 7, 3, 1, { motion: rise(240, true) }),
        at("button", btn("Learn more", "#", "secondary"), 10, 7, 3, 1, { motion: rise(300, true) }),
        photo("A wide picture of your place, product or team", 2, 9, 16, 5, { motion: settle(200, true) }),
      ]),
  },
  {
    id: "hero-photo",
    kind,
    label: "Picture behind the text",
    hint: "Set the picture under Style, Background picture; it is darkened so the words stay readable",
    build: () =>
      band(
        "theme:dark",
        9,
        [
          at("text", label("Open every day", "dark"), 2, 3, 8, 1, { motion: fade(0, true) }),
          at("heading", h("Stay a little\nlonger.", "h1", { size: 108 }), 2, 4, 14, 3, { motion: rise(80, true) }),
          at("text", t("One or two sentences that set the mood and tell people what waits for them here.", "lg", { color: "theme:onDark" }), 2, 7, 7, 1, { motion: rise(160, true) }),
          at("button", cta("Book now", "dark"), 2, 8, 3, 1, { motion: rise(240, true) }),
          at("button", btn("Take a look", "#", "secondary"), 5, 8, 3, 1, { motion: rise(300, true) }),
        ],
        { style: { bgDim: 45 } },
      ),
  },
  {
    id: "hero-editorial",
    kind,
    label: "Oversized headline",
    hint: "A headline across the page, a small intro and an offset picture",
    build: () =>
      section(13, [
        at("heading", h("Good design\nchanges how\npeople feel.", "h1", { size: 140 }), 2, 2, 16, 5, { motion: rise(0, true) }),
        at("text", label("Studio, est. 2014"), 2, 8, 4, 1, { motion: fade(150, true) }),
        at("text", t("One or two sentences on what you do, who it is for and why it is worth their time.", "md"), 2, 9, 4, 2, { motion: rise(200, true) }),
        at("button", btn("Our work", "#"), 2, 11, 3, 1, { motion: rise(260, true) }),
        photo("A strong wide picture of your work", 7, 8, 11, 5, { motion: settle(150, true) }),
      ]),
  },
  {
    id: "hero-collage",
    kind,
    label: "Three-picture collage",
    hint: "Headline beside three staggered pictures",
    build: () =>
      band("theme:surface", 9, [
        at("text", label("Our place"), 2, 2, 7, 1, { motion: fade(0, true), m: spot(1, 2, 6, 1) }),
        at("heading", h("Come in,\nfeel at home.", "h1", { size: 84 }), 2, 3, 8, 3, { motion: rise(80, true), m: spot(1, 3, 6, 2) }),
        at("text", t("One or two sentences on what you do, who it is for and why it is worth their time.", "lg"), 2, 6, 6, 1, { motion: rise(160, true), m: spot(1, 5, 6, 2) }),
        at("button", btn("Plan a visit", "#"), 2, 7, 3, 1, { motion: rise(240, true), m: spot(1, 7, 6, 1) }),
        photo("The main picture", 10, 2, 4, 7, { motion: settle(120, true), m: spot(1, 8, 3, 5) }),
        photo("A detail", 14, 3, 4, 3, { motion: settle(200, true), m: spot(4, 8, 3, 2) }),
        photo("Another detail", 14, 6, 4, 2, { motion: settle(280, true), m: spot(4, 10, 3, 3) }),
      ]),
  },
];
