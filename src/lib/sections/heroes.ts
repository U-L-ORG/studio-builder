import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, group, h, label, of, part, photo, rise, settle, spot, t, ticks, tiles, type LibrarySection } from "./parts";

const kind = "Heroes" as const;
const s = of(kind);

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
  s("hero-aurora", "Dark with moving glows", "Centred headline on a dark band with soft glows that drift behind it", () =>
    band("theme:dark", 10, [
      at("text", label("New: version two", "dark", "center"), 2, 2, 16, 1, { motion: fade(0, true) }),
      at("heading", { ...h("Work flows\nwhen tools don't shout.", "h1", { size: 116, align: "center" }), textFx: "focus", textFxTrigger: "load" }, 1, 3, 18, 4),
      at("text", t("One or two sentences on what you do, who it is for and why it is worth their time.", "lg", { align: "center", color: "theme:onDark" }), 5, 7, 10, 1, { motion: rise(200, true) }),
      at("button", { ...cta("Start free", "dark"), ...fx("magnet") }, 6, 8, 3, 1, { motion: rise(280, true) }),
      at("button", btn("See a demo", "#", "secondary"), 10, 8, 3, 1, { motion: rise(340, true) }),
    ], fx("aurora")), "Software"),
  s("hero-screen", "Product screen", "Headline on top, a large picture of your product rising from the bottom", () =>
    band("theme:surface", 13, [
      at("heading", h("The calm way to run\na busy business.", "h1", { size: 96, align: "center" }), 2, 2, 16, 3, { motion: rise(0, true) }),
      at("text", t("One or two sentences on what you do, who it is for and why it is worth their time.", "lg", { align: "center" }), 5, 5, 10, 1, { motion: rise(80, true) }),
      at("button", btn("Try it free", "#"), 8, 6, 4, 1, { motion: rise(160, true) }),
      photo("A wide screenshot of your product", 3, 8, 14, 6, { style: { shadow: "lg", radius: 16 }, fx: fx(["tilt", 25]), motion: rise(240, true) }),
    ]), "Software"),
  s("hero-shop", "New collection", "Two tall pictures around a headline, for shops and fashion", () =>
    section(10, [
      photo("The new collection, upright", 1, 1, 5, 10, { style: { radius: 0 }, fx: fx("slowzoom"), m: spot(1, 1, 3, 5), motion: settle(0, true) }),
      photo("A second picture, upright", 14, 1, 5, 10, { style: { radius: 0 }, fx: fx("slowzoom"), m: spot(4, 1, 3, 5), motion: settle(100, true) }),
      at("text", label("Spring 2026", "page", "center"), 6, 3, 8, 1, { motion: fade(0, true), m: spot(1, 7, 6, 1) }),
      at("heading", h("Light\nlayers", "h1", { size: 128, align: "center" }), 6, 4, 8, 3, { motion: rise(80, true), m: spot(1, 8, 6, 2) }),
      at("text", t("Linen, wool and nothing in between.", "lg", { align: "center" }), 7, 7, 6, 1, { motion: rise(160, true), m: spot(1, 10, 6, 1) }),
      at("button", btn("Shop now", "#"), 8, 8, 4, 1, { motion: rise(240, true), m: spot(1, 11, 6, 1) }),
    ]), "Shop"),
  s("hero-restaurant", "Table for tonight", "Oversized name over a wide picture, with hours and a booking button", () =>
    band("theme:dark", 12, [
      at("heading", { ...h("Olive & Salt", "h1", { size: 190 }), textFx: "letters", textFxTrigger: "load" }, 2, 2, 16, 3),
      photo("Your dining room in the evening", 2, 5, 11, 7, { fx: fx("slowzoom"), motion: settle(150, true) }),
      at("text", label("Tonight", "dark"), 14, 5, 4, 1, { motion: fade(200, true) }),
      at("openingHours", { show: "status" }, 14, 6, 4, 1, { motion: fade(240, true) }),
      at("text", t("Wood fire, small plates and wine from people we know by name.", "lg", { color: "theme:onDark" }), 14, 7, 4, 3, { motion: rise(260, true) }),
      at("button", cta("Book a table", "dark"), 14, 11, 4, 1, { motion: rise(320, true) }),
    ]), "Restaurant"),
  s("hero-gym", "Loud capitals", "Huge capital letters over a full-width picture, for gyms and sport", () =>
    band("theme:accent", 12, [
      at("heading", { ...h("STRONGER\nEVERY WEEK", "h1", { size: 176 }), textFx: "letters", textFxTrigger: "load" }, 2, 2, 16, 4),
      at("text", t("Small groups, real coaches and a first class on us.", "lg"), 2, 6, 7, 1, { motion: rise(160, true) }),
      at("button", btn("Try a free class", "#"), 13, 6, 5, 1, { motion: rise(220, true) }),
      photo("Training in full swing", 1, 7, 18, 6, { style: { radius: 0 }, fx: fx("drift"), motion: settle(200, true) }),
    ]), "Fitness"),
  s("hero-law", "Quiet and serious", "A calm headline, one line of text and a wide picture, for law and finance", () =>
    section(12, [
      at("heading", h("Clear advice when\nit matters most.", "h1", { size: 104, weight: 500 }), 2, 2, 13, 3, { motion: rise(0, true) }),
      at("text", t("We have represented families and businesses since 1987. The first conversation is confidential and free.", "lg"), 2, 5, 7, 1, { motion: rise(80, true) }),
      at("button", btn("Arrange a meeting", "#"), 14, 5, 4, 1, { motion: fade(160, true) }),
      photo("Your office, or the city it stands in", 2, 7, 16, 5, { fx: fx("wipe"), motion: fade(200, true) }),
    ]), "Law"),
  s("hero-clinic", "Friendly and clear", "Text and a phone button beside a rounded picture, with three facts under it", () =>
    band("theme:surface", 10, [
      at("text", label("Dental care for all ages"), 2, 2, 8, 1, { motion: fade(0, true) }),
      at("heading", h("A visit you\nwon't dread.", "h1", { size: 88 }), 2, 3, 9, 3, { motion: rise(80, true) }),
      at("text", t("One or two sentences on what you do, who it is for and why it is worth their time.", "lg"), 2, 6, 7, 1, { motion: rise(160, true) }),
      at("button", btn("Book a visit", "#"), 2, 7, 3, 1, { motion: rise(240, true) }),
      at("contactButton", { channel: "call", phone: "+10000000000", label: "Call us", variant: "secondary", fullWidth: true }, 5, 7, 3, 1, { motion: rise(300, true) }),
      photo("A dentist and a smiling patient", 11, 2, 7, 6, { style: { radius: 48 }, motion: settle(120, true) }),
      tiles([["Same-day", "help in an emergency"], ["4.9 of 5", "from 600 patients"], ["Evenings", "open until 20:00"]].map(([a, b]) => group([flow("heading", h(a, "h3", { size: 24 })), flow("text", t(b, "sm"))], 2)), 3, 2, 9, 16, 1, { mobile: 3, gap: 12, motion: fade(360, true) }),
    ]), "Health"),
  s("hero-hotel", "Picture to the edge", "Half the page is a picture; the words sit in the calm half", () =>
    section(10, [
      photo("The view from your terrace", 8, 1, 11, 10, { style: { radius: 0 }, fx: fx("slowzoom"), m: spot(1, 1, 6, 6), motion: settle(0, true) }),
      at("text", label("Hotel by the sea"), 2, 3, 5, 1, { motion: fade(0, true), m: spot(1, 8, 6, 1) }),
      at("heading", h("Wake up\nslowly.", "h1", { size: 84, weight: 500 }), 2, 4, 6, 2, { motion: rise(80, true), m: spot(1, 9, 6, 1) }),
      at("text", t("Twelve rooms, one garden and breakfast until noon.", "lg"), 2, 6, 5, 1, { motion: rise(160, true), m: spot(1, 10, 6, 1) }),
      at("button", btn("Check dates", "#"), 2, 7, 4, 1, { motion: rise(240, true), m: spot(1, 11, 6, 1) }),
    ]), "Hotel"),
  s("hero-property", "Search start", "A wide picture with a card over it: headline, text and two buttons", () =>
    section(11, [
      photo("A bright home from the outside", 1, 1, 18, 9, { style: { radius: 0 }, fx: fx("drift"), m: spot(1, 1, 6, 5), motion: settle(0, true) }),
      at("card", { padding: 48, gap: 18, style: { bg: "theme:background", shadow: "lg" } }, 2, 5, 9, 6, { motion: rise(150, true), m: spot(1, 5, 6, 5), children: [flow("text", label("240 homes this week")), flow("heading", h("Find a place to stay for good", "h1", { size: 60 })), flow("text", t("Honest pictures, real prices and people who pick up the phone.", "lg")), part("button", btn("Buy", "#"), 6), part("button", btn("Rent", "#", "secondary"), 6)] }),
    ], { layered: true }), "Property"),
  s("hero-event", "Date and place", "Name, date and place of an event in very large type, with tickets", () =>
    band("theme:dark", 11, [
      at("text", t("**12 to 14 June 2026**", "lg", { color: "theme:onDark" }), 2, 2, 8, 1, { motion: fade(0, true) }),
      at("text", t("**The Old Power Station**", "lg", { color: "theme:onDark", align: "end" }), 10, 2, 8, 1, { motion: fade(80, true) }),
      at("heading", { ...h("Ideas\nout loud", "h1", { size: 220 }), textFx: "letters", textFxTrigger: "load" }, 2, 3, 16, 5),
      at("text", t("Three days of talks, workshops and long lunches for people who make things.", "lg", { color: "theme:onDark" }), 2, 9, 8, 1, { motion: rise(240, true) }),
      at("button", { ...cta("Get your ticket", "dark"), ...fx("magnet") }, 14, 9, 4, 1, { motion: rise(300, true) }),
    ], fx("shapes")), "Events"),
  s("hero-trades", "With phone and promises", "Headline, phone number and three promises beside a picture, for trades", () =>
    band("theme:dark", 10, [
      photo("You at work", 11, 1, 8, 10, { style: { radius: 0 }, fx: fx("drift"), m: spot(1, 1, 6, 5), motion: settle(0, true) }),
      at("text", label("Plumbing and heating", "dark"), 2, 2, 8, 1, { motion: fade(0, true), m: spot(1, 7, 6, 1) }),
      at("heading", h("Fixed today,\nnot some day.", "h1", { size: 92 }), 2, 3, 9, 3, { motion: rise(80, true), m: spot(1, 8, 6, 2) }),
      at("text", t(ticks("On site within the hour", "Fixed prices, agreed first", "Two-year guarantee"), "lg", { lh: 2, color: "theme:onDark" }), 2, 6, 8, 2, { motion: rise(160, true), m: spot(1, 10, 6, 2) }),
      at("contactButton", { channel: "call", phone: "+10000000000", label: "Call now", fullWidth: true, style: { bg: "theme:onDark", color: "theme:dark" } }, 2, 8, 4, 1, { motion: rise(240, true), m: spot(1, 12, 6, 1) }),
      at("button", btn("Get a quote", "#", "secondary"), 6, 8, 4, 1, { motion: rise(300, true), m: spot(1, 13, 6, 1) }),
    ]), "Trades"),
  s("hero-school", "Learn something", "Headline with your accent colour behind it, a picture and course facts", () =>
    band("theme:accent", 10, [
      at("text", label("Enrolment is open", "accent"), 2, 2, 8, 1, { motion: fade(0, true) }),
      at("heading", h("Speak it by\nsummer.", "h1", { size: 112 }), 2, 3, 10, 3, { motion: rise(80, true) }),
      at("text", t("Small groups, patient teachers and homework you will actually do.", "lg"), 2, 6, 7, 1, { motion: rise(160, true) }),
      at("button", btn("Choose a course", "#"), 2, 7, 4, 1, { motion: rise(240, true) }),
      at("button", btn("Free test lesson", "#", "secondary"), 6, 7, 4, 1, { motion: rise(300, true) }),
      photo("A teacher and a small group", 12, 2, 6, 8, { style: { radius: 999 }, fx: fx("slowzoom"), motion: settle(120, true) }),
    ], fx("shapes")), "Education"),
  s("hero-salon", "Soft and centred", "A round picture in the middle with the headline around it, for salons and spas", () =>
    band("theme:surface", 12, [
      at("heading", h("Take an hour", "h1", { size: 128, weight: 500, align: "center" }), 2, 2, 16, 2, { motion: rise(0, true), m: spot(1, 2, 6, 1) }),
      photo("A calm close-up", 7, 4, 6, 6, { style: { radius: 999 }, fx: fx("slowzoom"), motion: settle(100, true), m: spot(1, 3, 6, 6) }),
      at("text", t("Hair, skin and hands, by people who take their time.", "md"), 2, 6, 4, 1, { motion: rise(160, true), m: spot(1, 9, 6, 1) }),
      at("button", btn("Book now", "#"), 14, 6, 4, 1, { motion: rise(220, true), m: spot(1, 10, 6, 1) }),
      at("heading", h("just for you.", "h2", { size: 128, weight: 500, align: "center", italic: true }), 2, 10, 16, 2, { motion: rise(200, true), m: spot(1, 12, 6, 1) }),
    ]), "Beauty"),
  s("hero-video", "Film behind a title", "A wide film with the title and buttons under it", () =>
    band("theme:dark", 13, [
      at("video", { autoplay: true, loop: true, muted: true, controls: false, ratio: "21 / 9", style: { radius: 0 } }, 1, 1, 18, 8, { motion: fade(0, true), m: spot(1, 1, 6, 4) }),
      at("heading", h("Stories worth\nsitting still for", "h1", { size: 88 }), 2, 9, 11, 3, { motion: rise(100, true), m: spot(1, 6, 6, 1) }),
      at("text", t("Films for brands, broadcasters and the big screen.", "lg", { color: "theme:onDark" }), 13, 9, 5, 2, { motion: rise(160, true), m: spot(1, 7, 6, 1) }),
      at("button", cta("Watch the reel", "dark"), 13, 11, 4, 1, { motion: rise(220, true), m: spot(1, 8, 6, 1) }),
    ]), "Creative"),
];
