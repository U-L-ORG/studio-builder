import { band, btn, link, section } from "../templates/kit";
import { at, fade, flow, fx, group, h, label, of, panel, part, photo, pic, rise, rule, spot, t, ticks, tiles, title, type LibrarySection } from "./parts";

const s = of("Services");

const SIX: [string, string][] = [
  ["Planning", "We listen, measure and draw up a plan you can hold on to."],
  ["Design", "Ideas you can picture, with samples you can touch."],
  ["Build", "Our own people on site, tidy and on time."],
  ["Repairs", "Quick fixes and careful restoration of what is worth keeping."],
  ["Care", "Regular check-ups, so small things stay small."],
  ["Advice", "An honest second opinion before you decide."],
];
const more = (text = "Read more →") => flow("button", { ...link(text, "#", { color: "theme:accent", weight: 600 }), fullWidth: false });

export const SERVICES: LibrarySection[] = [
  s("services-cards", "Six cards", "Six services on cards that turn your accent colour under the mouse", () =>
    section(10, [
      ...title("What we do", "Everything under one roof", { rows: 1, w: 16 }),
      tiles(SIX.map(([a, b], i) => panel([flow("text", label(String(i + 1).padStart(2, "0"))), flow("spacer", { height: 20 }), flow("heading", h(a, "h3", { size: 28 })), flow("text", t(b, "md"))], { pad: 28, props: { hover: { lift: 6, shadow: "md", ms: 240 } } })), 3, 2, 5, 16, 5, { tablet: 2 }),
    ])),
  s("services-names", "Names in huge type", "One service per line in very large type on a dark band", () =>
    band("theme:dark", 14, [
      at("text", label("Services", "dark"), 2, 2, 8, 1, { motion: fade(), m: spot(1, 2, 6, 1) }),
      ...[["Strategy", "Positioning, research, naming"], ["Identity", "Logo, type, colour, guidelines"], ["Digital", "Websites, shops, campaigns"], ["Film", "Direction, shooting, edit"], ["Print", "Books, packaging, signage"]].flatMap(([a, b], i) => [
        rule(3 + i * 2, 2, 16, spot(1, 3 + i * 3, 6, 1)),
        at("heading", h(a, "h3", { size: 84, weight: 500 }), 2, 4 + i * 2, 10, 1, { motion: rise(i * 60), m: spot(1, 4 + i * 3, 6, 1) }),
        at("text", t(b, "md", { align: "end" }), 12, 4 + i * 2, 6, 1, { motion: fade(i * 60 + 60), m: spot(1, 5 + i * 3, 6, 1) }),
      ]),
    ]), "Creative"),
  s("services-photos", "Three picture cards", "A tall picture on each card, with a title and link under it", () =>
    section(12, [
      ...title("Services", "How can we help?", { rows: 1, w: 12 }),
      at("button", btn("All services", "#", "secondary"), 15, 3, 3, 1, { motion: fade(100) }),
      tiles([["For your home", "From one room to the whole house, planned around the way you live."], ["For your business", "Shops, offices and restaurants that open on the agreed date."], ["For the outdoors", "Terraces, paths and gardens that look better every year."]].map(([a, b]) => group([pic(`${a}: an example of your work`, 420, fx("hoverzoom")), flow("heading", h(a, "h3", { size: 28 })), flow("text", t(b, "md")), more()], 12)), 3, 2, 5, 16, 7, { gap: 24 }),
    ])),
  s("services-accordion", "Opening list with a picture", "Services that open to show details, beside a tall picture", () =>
    band("theme:surface", 10, [
      ...title("What we offer", "Choose where to start", { rows: 1, w: 8 }),
      at("accordion", { items: SIX.slice(0, 5).map(([a, b]) => ({ title: a, text: `${b} Add a few more sentences on what is included, how long it takes and what it costs.` })), single: true, openFirst: true }, 2, 5, 8, 5, { motion: rise(80) }),
      photo("Your service in action", 11, 2, 7, 8, { fx: fx("drift") }),
    ])),
  s("services-side", "Title and a quiet grid", "A title on the left and four services without boxes on the right", () =>
    section(8, [
      ...title("Services", "Good work,\nplainly done", { rows: 2, w: 6, size: 56 }),
      at("text", t("One or two sentences that say who your services are for.", "md"), 2, 5, 5, 1, { motion: rise(80) }),
      at("button", btn("Ask for a quote", "#"), 2, 6, 4, 1, { motion: fade(120) }),
      tiles(SIX.slice(0, 4).map(([a, b]) => group([flow("divider", { thickness: 2, style: { bg: "theme:accent" } }), flow("heading", h(a, "h3", { size: 28 })), flow("text", t(b, "md")), more()], 16)), 2, 9, 2, 9, 6, { gap: 40 }),
    ])),
  s("services-featured", "One main service and four more", "Your most important service large in your accent colour, the rest beside it", () =>
    section(11, [
      ...title("What we do best", "Start with a check-up", { rows: 1, w: 16 }),
      at("card", { padding: 44, gap: 20, style: { bg: "theme:accent" } }, 2, 5, 8, 6, { motion: rise(), children: [flow("text", label("Most booked", "accent")), flow("heading", h("Full check-up", "h3", { size: 60 })), flow("text", t("Everything looked at in one visit, with a clear report you can keep.", "lg")), flow("text", t(ticks("45 minutes with a specialist", "Results the same day", "A plan with fixed prices"), "md", { lh: 2 })), flow("button", { ...btn("Book a check-up", "#"), fullWidth: false })] }),
      tiles(SIX.slice(2).map(([a, b]) => panel([flow("heading", h(a, "h3", { size: 25 })), flow("text", t(b, "md")), more("Details →")], { pad: 26 })), 2, 10, 5, 8, 6, { motion: rise(100) }),
    ])),
  s("services-zigzag", "Pictures left and right", "Two services, each with a large picture on alternating sides", () =>
    section(15, [
      photo("Your first service in action", 2, 2, 9, 6, { fx: fx("wipe"), m: spot(1, 2, 6, 4) }),
      at("text", label("For individuals"), 12, 3, 6, 1, { motion: fade(), m: spot(1, 6, 6, 1) }),
      at("heading", h("One to one", "h2", { size: 56 }), 12, 4, 6, 1, { motion: rise(), m: spot(1, 7, 6, 1) }),
      at("text", t("Two or three sentences on what people get, how it works and how it will make them feel.", "lg"), 12, 5, 6, 1, { motion: rise(80), m: spot(1, 8, 6, 1) }),
      at("button", btn("Learn more", "#", "secondary"), 12, 6, 3, 1, { motion: fade(140), m: spot(1, 9, 6, 1) }),
      photo("Your second service in action", 9, 9, 9, 6, { fx: fx("wipe"), m: spot(1, 11, 6, 4) }),
      at("text", label("For teams"), 2, 10, 6, 1, { motion: fade(), m: spot(1, 15, 6, 1) }),
      at("heading", h("All together", "h2", { size: 56 }), 2, 11, 6, 1, { motion: rise(), m: spot(1, 16, 6, 1) }),
      at("text", t("Two or three sentences on what a group gets, how many can join and where you meet.", "lg"), 2, 12, 6, 1, { motion: rise(80), m: spot(1, 17, 6, 1) }),
      at("button", btn("Learn more", "#", "secondary"), 2, 13, 3, 1, { motion: fade(140), m: spot(1, 18, 6, 1) }),
    ])),
  s("services-pillars", "Four tall panels", "Four tall dark panels side by side with the name at the bottom", () =>
    band("theme:dark", 9, [
      ...title("Expertise", "Four things we do every day", { ground: "dark", rows: 1, w: 16 }),
      tiles(["Consulting", "Engineering", "Delivery", "Support"].map((a, i) => panel([flow("heading", h(`0${i + 1}`, "h4", { weight: 500 })), flow("spacer", { height: 170 }), flow("heading", h(a, "h3", { size: 30 })), flow("text", t(SIX[i][1], "sm"))], { bg: "theme:dark", pad: 24, style: { borderWidth: 1, borderColor: "theme:muted" }, props: fx("shine") })), 4, 2, 5, 16, 4),
    ])),
  s("services-practice", "Practice areas", "A calm two-column list of fields, for law and consulting firms", () =>
    section(12, [
      ...title("Practice areas", "Where we can\nstand by you", { rows: 2, w: 12, size: 76, phone: true }),
      ...[["Business and contracts", "Agreements, disputes and day-to-day advice for companies."], ["Family", "Separation, custody and care, handled with discretion."], ["Property", "Purchase, rental, building permits and neighbours."], ["Employment", "For employers and employees, from contract to exit."], ["Inheritance", "Wills, succession and fair agreements between heirs."], ["Criminal defence", "Reachable day and night, from the first interview on."]].flatMap(([a, b], i) => {
        const col = i % 2 ? 11 : 2;
        const row = 6 + Math.floor(i / 2) * 2;
        return [
          rule(row, col, 7, spot(1, 5 + i * 3, 6, 1)),
          at("stack", { gap: 6 }, col, row + 1, 7, 1, { motion: rise((i % 2) * 80), m: spot(1, 6 + i * 3, 6, 2), children: [flow("heading", h(a, "h3", { size: 28, weight: 500 })), flow("text", t(b, "md"))] }),
        ];
      }),
    ]), "Law"),
  s("services-trades", "Jobs and call-out", "What you repair, where you work and a number to call, for trades", () =>
    band("theme:surface", 10, [
      ...title("Around the clock", "We come to you", { rows: 1, w: 9, size: 72 }),
      at("text", t(ticks("Leaks and burst pipes", "Heating and hot water", "Bathrooms, start to finish", "Boiler service and safety checks", "Blocked drains"), "lg", { lh: 2.1, color: "theme:text" }), 2, 5, 8, 3, { motion: rise(80) }),
      at("text", t("We cover the whole city and everything within 30 km.", "md"), 2, 9, 8, 1, { motion: fade(120) }),
      at("card", { padding: 44, gap: 18, style: { bg: "theme:accent" } }, 11, 3, 7, 6, { motion: rise(120), children: [flow("text", label("Emergency? Call now", "accent")), flow("heading", h("+1 000 000 0000", "h3", { size: 42 })), flow("text", t("Someone answers day and night, and we are usually with you within the hour.", "lg")), flow("divider", { thickness: 1 }), flow("text", t("Call-out from €45\nNo extra charge at weekends", "md", { lh: 1.9 })), flow("button", btn("Call us", "tel:+10000000000"))] }),
    ]), "Trades"),
  s("services-tabs", "Tabs for each group", "Services behind tabs, for when there are many", () =>
    section(10, [
      ...title("Services", "Find what you need", { rows: 1, w: 16, align: "center" }),
      at("tabs", { variant: "pills", items: [{ title: "Hair", text: "Cut and finish from **€45**, colour from **€80**, highlights from **€110** and treatments from **€35**. Every visit starts with a proper talk." }, { title: "Skin", text: "Signature facial **€70**, express facial **€40** and peeling from **€60**. We choose the products for your skin on the day." }, { title: "Hands and feet", text: "Manicure **€28**, pedicure **€38** and gel polish **€35**. Coffee is on the house." }, { title: "Body", text: "Massage **€65** for an hour or **€90** for ninety minutes, and a body scrub for **€50**." }], style: { size: 22, lineHeight: 1.8 } }, 2, 5, 8, 3, { motion: rise(80) }),
      photo("A calm corner of your salon", 11, 5, 7, 5, { fx: fx("slowzoom") }),
    ]), "Beauty"),
  s("services-treatments", "Treatments with time and price", "Cards with a treatment, how long it takes and what it costs", () =>
    band("theme:surface", 11, [
      ...title("Treatments", "Care that fits your day", { rows: 1, w: 12 }),
      at("button", btn("Book online", "#"), 15, 3, 3, 1, { motion: fade(100) }),
      tiles([["Check-up and cleaning", "45 min", "€60"], ["Whitening", "60 min", "€190"], ["Invisible braces", "First visit 30 min", "Free"], ["Implants", "By appointment", "from €900"], ["Children's visit", "30 min", "€35"], ["Emergency", "Same day", "€50"]].map(([a, time, price]) => panel([flow("heading", h(a, "h3", { size: 24 })), flow("spacer", { height: 28 }), flow("divider", { thickness: 1 }), part("text", t(time, "md"), 7), part("text", t(price, "md", { align: "end", weight: 700, color: "theme:accent" }), 5)], { bg: "theme:background", pad: 28, props: { hover: { lift: 5, ms: 220 } } })), 3, 2, 5, 16, 5, { tablet: 2 }),
    ]), "Health"),
  s("services-over", "Big picture with a list", "A wide picture with a panel of services laid over its edge", () =>
    section(11, [
      photo("A wide picture of your work", 1, 2, 12, 9, { style: { radius: 0 }, fx: fx("drift"), m: spot(1, 1, 6, 4) }),
      at("card", { padding: 44, gap: 18, style: { bg: "theme:surface" } }, 10, 3, 8, 7, { motion: rise(100), m: spot(1, 5, 6, 6), children: [flow("text", label("What we do")), flow("heading", h("Garden and landscape", "h2", { size: 44 })), ...["Design and planting", "Paths, walls and terraces", "Watering and lighting", "Care through the seasons"].flatMap((x) => [flow("divider", { thickness: 1 }), flow("heading", h(x, "h4", { weight: 500 }))]), flow("button", { ...btn("Plan your garden", "#"), fullWidth: false })] }),
    ], { layered: true }), "Trades"),
];
