import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, group, h, label, of, panel, part, photo, pic, rise, rule, spot, t, tiles, title, type LibrarySection } from "./parts";

const s = of("Events");
const DATES: [string, string, string, string][] = [["14 Mar", "Spring dinner", "Five courses, one long table", "€65"], ["28 Mar", "Wine from small cellars", "Tasting with the makers", "€40"], ["11 Apr", "Jazz on the terrace", "Trio Milanov, from 20:00", "Free"], ["25 Apr", "Children cook", "For ages 6 to 12, with lunch", "€25"]];

export const EVENTS: LibrarySection[] = [
  s("events-list", "Dates in large type", "One row per event with the date, a line of text and a button", () =>
    section(13, [
      ...title("What's on", "Coming up", { rows: 1, w: 14, size: 80, phone: true }),
      ...DATES.flatMap(([d, a, b, p], i) => [
        rule(5 + i * 2, 2, 16, spot(1, 5 + i * 4, 6, 1)),
        at("heading", h(d, "h3", { size: 48, weight: 500, color: "theme:accent" }), 2, 6 + i * 2, 4, 1, { motion: fade(i * 50), m: spot(1, 6 + i * 4, 6, 1) }),
        at("text", t(`**${a}**\n${b}`, "lg", { color: "theme:text" }), 6, 6 + i * 2, 8, 1, { motion: rise(i * 50), m: spot(1, 7 + i * 4, 6, 1) }),
        at("button", btn(p === "Free" ? "Free entry" : `Book, ${p}`, "#", "secondary"), 15, 6 + i * 2, 3, 1, { motion: fade(i * 50 + 50), m: spot(1, 8 + i * 4, 4, 1) }),
      ]),
    ]), "Events", "Restaurant"),
  s("events-cards", "Event cards", "Three events with picture, date and price", () =>
    band("theme:surface", 11, [
      ...title("Events", "Save the date", { rows: 1, w: 12 }),
      at("button", btn("Full calendar", "#", "secondary"), 14, 3, 4, 1, { motion: fade(100) }),
      tiles(DATES.slice(0, 3).map(([d, a, b, p]) => panel([pic(a, 230, fx("hoverzoom")), flow("spacer", { height: 4 }), flow("text", label(d)), flow("heading", h(a, "h3", { size: 28 })), flow("text", t(b, "md")), flow("divider", { thickness: 1 }), part("text", t(`**${p}**`, "lg", { color: "theme:text" }), 5), part("button", btn("Book", "#"), 7)], { bg: "theme:background", pad: 22, gap: 12 })), 3, 2, 5, 16, 6),
    ]), "Events", "Restaurant"),
  s("events-one", "One big event", "Date, place and tickets for a single event in very large type", () =>
    band("theme:dark", 11, [
      at("text", label("Live, one night only", "dark"), 2, 2, 10, 1, { motion: fade(), m: spot(1, 2, 6, 1) }),
      at("heading", { ...h("CITY LIGHT", "h2", { size: 210 }), textFx: "letters" }, 2, 3, 16, 3, { m: spot(1, 3, 6, 1) }),
      ...[["When", "Saturday 14 June\nDoors at 19:00"], ["Where", "The Old Power Station\n5 River Road"], ["Tickets", "€32 until the end of May\n€40 at the door"]].flatMap(([a, b], i) => [
        at("text", label(a, "dark"), 2 + i * 4, 7, 4, 1, { motion: fade(i * 80), m: spot(1, 5 + i * 2, 6, 1) }),
        at("text", t(b, "lg", { color: "theme:onDark" }), 2 + i * 4, 8, 4, 1, { motion: rise(i * 80), m: spot(1, 6 + i * 2, 6, 1) }),
      ]),
      at("button", { ...cta("Get tickets", "dark"), ...fx("magnet") }, 14, 8, 4, 1, { motion: rise(240), m: spot(1, 12, 6, 1) }),
    ], fx("aurora")), "Events"),
  s("events-schedule", "Programme of the day", "Times, talks and speakers in a clear timetable", () =>
    section(17, [
      ...title("Programme", "Friday, 14 June", { rows: 1, w: 12, phone: true }),
      ...[["09:00", "Doors and coffee", "Main hall"], ["10:00", "Why small wins", "Clara Voss"], ["11:30", "Designing for the long run", "Ben Adeyemi"], ["13:00", "Lunch in the garden", "Everyone"], ["14:30", "Workshops", "Three rooms, first come first served"]].flatMap(([a, b, c], i) => [
        rule(5 + i * 2, 2, 16, spot(1, 5 + i * 3, 6, 1)),
        at("text", t(`**${a}**`, "lg", { color: "theme:accent" }), 2, 6 + i * 2, 3, 1, { motion: fade(i * 40), m: spot(1, 6 + i * 3, 2, 1) }),
        at("heading", h(b, "h3", { size: 34, weight: 500 }), 5, 6 + i * 2, 8, 1, { motion: rise(i * 40), m: spot(3, 6 + i * 3, 4, 1) }),
        at("text", t(c, "md", { align: "end" }), 13, 6 + i * 2, 5, 1, { motion: fade(i * 40 + 40), m: spot(3, 7 + i * 3, 4, 1) }),
      ]),
      at("button", btn("Get your ticket", "#"), 2, 16, 4, 1, { motion: fade() }),
    ]), "Events"),
  s("events-timetable", "Weekly timetable", "Five days side by side with the classes on each", () =>
    band("theme:surface", 11, [
      ...title("Timetable", "Your week", { rows: 1, w: 12 }),
      at("button", btn("Book a class", "#"), 14, 3, 4, 1, { motion: fade(100) }),
      tiles([["Mon", "07:00", "Strength", "12:15", "Mobility", "18:30", "Boxing"], ["Tue", "06:30", "Spin", "17:30", "Yoga", "19:00", "Strength"], ["Wed", "07:00", "Boxing", "12:15", "Core", "18:30", "Spin"], ["Thu", "06:30", "Yoga", "17:30", "Strength", "19:00", "Mobility"], ["Fri", "07:00", "Spin", "12:15", "Yoga", "17:00", "Open gym"]].map(([d, ...x]) => panel([flow("heading", h(d, "h3", { size: 28 })), flow("divider", { thickness: 2, style: { bg: "theme:accent" } }), ...[0, 2, 4].flatMap((k) => [flow("text", t(`${x[k]}\n**${x[k + 1]}**`, "md", { color: "theme:text", lh: 1.5 })), ...(k < 4 ? [flow("divider", { thickness: 1 })] : [])])], { bg: "theme:background", pad: 20, gap: 14 })), 5, 2, 5, 16, 5, { gap: 10, tablet: 3 }),
    ]), "Fitness", "Education"),
  s("events-speakers", "Speakers", "Four speakers with their talk, for a conference or a festival", () =>
    band("theme:dark", 10, [
      ...title("On stage", "Four voices worth hearing", { ground: "dark", rows: 1, w: 16 }),
      tiles([["Clara Voss", "Why small wins"], ["Ben Adeyemi", "Designing for the long run"], ["Ivy Chen", "Cities after dark"], ["Omar Haddad", "What we get wrong about time"]].map(([a, b]) => group([pic(`Portrait of ${a}`, 330, fx("tone")), flow("heading", h(a, "h3", { size: 26 })), flow("text", t(b, "md"))], 8)), 4, 2, 5, 16, 5, { mobile: 2 }),
    ]), "Events"),
  s("events-venue", "Private events", "Your place for weddings and parties, with sizes and an enquiry button", () =>
    section(10, [
      photo("A long table set for a party", 2, 2, 9, 8, { fx: fx("slowzoom") }),
      at("text", label("Private events"), 12, 2, 6, 1, { motion: fade() }),
      at("heading", h("The whole place,\njust for you", "h2", { size: 48 }), 12, 3, 6, 2, { motion: rise() }),
      ...[["Garden", "up to 120 guests"], ["Dining room", "up to 60 guests"], ["Chef's table", "up to 12 guests"]].map(([a, b], i) => at("stack", { gap: 12 }, 12, 5 + i, 6, 1, { motion: rise(i * 60), children: [flow("divider", { thickness: 1 }), part("text", t(`**${a}**`, "md", { color: "theme:text" }), 5), part("text", t(b, "md", { align: "end" }), 7)] })),
      at("button", btn("Plan your event", "#"), 12, 8, 4, 1, { motion: fade(200) }),
    ]), "Events", "Restaurant", "Hotel"),
];
