import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, group, h, label, of, panel, photo, rise, rule, spot, t, tiles, title, type LibrarySection } from "./parts";

const s = of("Contact");
const PHONE = "+10000000000";
const hours = (props = {}) => ({ show: "table", ...props });
const social = (props = {}) => ({ links: [{ href: "https://www.instagram.com/", name: "" }, { href: "https://www.facebook.com/", name: "" }, { href: "https://www.linkedin.com/", name: "" }], align: "start", size: 24, gap: 16, ...props });

export const CONTACT: LibrarySection[] = [
  s("contact-form", "Contact form", "A form visitors write in, beside your phone, email and hours", () =>
    section(11, [
      at("text", label("Contact"), 2, 2, 6, 1, { motion: fade() }),
      at("heading", h("Tell us what you need", "h2", { size: 60 }), 2, 3, 6, 3, { motion: rise() }),
      at("text", t("Write a few lines and we answer within one working day.", "lg"), 2, 6, 6, 1, { motion: rise(80) }),
      at("text", t(`[+1 000 000 0000](tel:${PHONE})\n[hello@example.com](mailto:hello@example.com)`, "lg", { color: "theme:text", lh: 1.8 }), 2, 7, 6, 1, { motion: rise(120) }),
      at("openingHours", hours({ show: "status" }), 2, 9, 6, 1, { motion: fade(160) }),
      at("contactForm", {}, 9, 2, 9, 8, { motion: fade(100) }),
    ])),
  s("contact-form-card", "Form on a card", "A form on a raised card under a large, centred title", () =>
    band("theme:surface", 11, [
      at("heading", h("Let's talk", "h2", { size: 84, align: "center" }), 3, 2, 14, 2, { motion: rise() }),
      at("card", { padding: 40, gap: 16, style: { bg: "theme:background", shadow: "lg" } }, 4, 4, 12, 7, { motion: rise(100), children: [flow("text", t("Leave your details and we call you back.", "lg", { align: "center" })), flow("contactForm", {})] }),
    ])),
  s("contact-form-photo", "Form beside a picture", "A picture of your place on one half, the form on the other", () =>
    band("theme:surface", 13, [
      photo("Your team, or the front of your building", 1, 1, 9, 13, { style: { radius: 0 }, fx: fx("drift") }),
      at("text", label("Write to us"), 11, 2, 7, 1, { motion: fade() }),
      at("heading", h("We read every message", "h2", { size: 52 }), 11, 3, 7, 2, { motion: rise() }),
      at("text", t("Questions, ideas or a booking: it all lands with us.", "md"), 11, 5, 7, 1, { motion: rise(80) }),
      at("contactForm", {}, 11, 6, 7, 7, { motion: fade(100) }),
    ])),
  s("contact-map", "Map and details", "A large map with address, hours and buttons to call or write", () =>
    section(10, [
      at("text", label("Find us"), 2, 2, 6, 1, { motion: fade() }),
      at("heading", h("Drop by any time", "h2", { size: 56 }), 2, 3, 6, 2, { motion: rise() }),
      at("text", t("12 Harbour Street, Old Town\nTram 2 and 5, stop Harbour", "lg", { color: "theme:text" }), 2, 5, 6, 1, { motion: rise(80) }),
      at("openingHours", hours({ show: "both" }), 2, 6, 5, 2, { motion: rise(120) }),
      at("contactButton", { channel: "call", phone: PHONE, label: "Call us", fullWidth: true }, 2, 9, 3, 1, { motion: fade(160) }),
      at("contactButton", { channel: "whatsapp", phone: PHONE, label: "WhatsApp", variant: "secondary", fullWidth: true }, 5, 9, 3, 1, { motion: fade(200) }),
      at("mapEmbed", { address: "" }, 9, 2, 9, 8, { motion: fade(100) }),
    ])),
  s("contact-large", "Large phone and email", "Phone and email in very large type, nothing else", () =>
    section(10, [
      at("text", label("Contact"), 2, 2, 8, 1, { motion: fade() }),
      at("heading", h("+1 000 000 0000", "h2", { size: 116 }), 2, 3, 16, 2, { motion: rise() }),
      rule(5),
      at("heading", h("hello@\nexample.com", "h2", { size: 116 }), 2, 6, 16, 3, { motion: rise(80) }),
      at("text", t("We answer within one working day.", "md"), 2, 9, 8, 1, { motion: fade(140) }),
      at("socialLinks", social({ align: "end" }), 12, 9, 6, 1, { motion: fade(180) }),
    ])),
  s("contact-cards", "Three ways to reach you", "Cards to call, write or visit, each with its own button", () =>
    band("theme:surface", 9, [
      ...title("Get in touch", "Choose what suits you", { rows: 1, w: 16, align: "center" }),
      tiles(
        [
          panel([flow("text", label("Call")), flow("heading", h("+1 000 000 0000", "h3", { size: 28 })), flow("text", t("Monday to Friday, 8:00 to 18:00", "md")), flow("spacer", { height: 12 }), flow("contactButton", { channel: "call", phone: PHONE, label: "Call now", fullWidth: true })], { bg: "theme:background", pad: 32 }),
          panel([flow("text", label("Write")), flow("heading", h("hello@example.com", "h3", { size: 28 })), flow("text", t("You hear from us the same day", "md")), flow("spacer", { height: 12 }), flow("contactButton", { channel: "email", email: "hello@example.com", label: "Send an email", fullWidth: true })], { bg: "theme:background", pad: 32 }),
          panel([flow("text", label("Chat")), flow("heading", h("WhatsApp", "h3", { size: 28 })), flow("text", t("Send a picture, get an answer", "md")), flow("spacer", { height: 12 }), flow("contactButton", { channel: "whatsapp", phone: PHONE, label: "Start a chat", fullWidth: true })], { bg: "theme:background", pad: 32 }),
        ],
        3, 2, 5, 16, 4, { tablet: 1 },
      ),
    ])),
  s("contact-hours", "Opening hours", "Your week in a neat list beside a picture, with “Open now” that is always right", () =>
    band("theme:dark", 9, [
      photo("Your door, or the view through the window", 1, 1, 9, 9, { style: { radius: 0 }, fx: fx("drift") }),
      at("text", label("Opening hours", "dark"), 11, 2, 7, 1, { motion: fade() }),
      at("heading", h("When we are here", "h2", { size: 56 }), 11, 3, 7, 1, { motion: rise() }),
      at("openingHours", { show: "both", group: false, style: { size: 18 } }, 11, 4, 7, 4, { motion: rise(80) }),
      at("button", cta("Book ahead", "dark"), 11, 8, 4, 1, { motion: fade(140) }),
    ])),
  s("contact-mapwide", "Wide map with a card", "A map from edge to edge with your address on a card over it", () =>
    section(9, [
      at("mapEmbed", { address: "", style: { radius: 0 } }, 1, 1, 18, 9, { motion: fade(), m: spot(1, 1, 6, 6) }),
      at("card", { padding: 36, gap: 14, style: { bg: "theme:background", shadow: "lg" } }, 2, 2, 6, 7, { motion: rise(100), m: spot(1, 6, 6, 5), children: [flow("text", label("Visit us")), flow("heading", h("12 Harbour Street", "h3", { size: 32 })), flow("text", t("Old Town, second courtyard on the left. Parking behind the building.", "md")), flow("divider", { thickness: 1 }), flow("openingHours", hours()), flow("button", btn("Get directions", "#"))] }),
    ], { layered: true, fullBleed: true })),
  s("contact-places", "Several locations", "Three branches with address, phone and a picture each", () =>
    section(12, [
      ...title("Our locations", "There is one near you", { rows: 1, w: 16 }),
      tiles([["Old Town", "12 Harbour Street"], ["Riverside", "48 Mill Lane"], ["North Gate", "3 Station Square"]].map(([a, b]) => group([flow("image", { src: "", alt: `The ${a} branch from the street`, fit: false, height: 300, ...fx("hoverzoom") }), flow("heading", h(a, "h3", { size: 30 })), flow("text", t(`${b}\n[+1 000 000 0000](tel:${PHONE})`, "md", { lh: 1.8 })), flow("openingHours", { show: "status" })], 12)), 3, 2, 5, 16, 7, { gap: 24 }),
    ])),
  s("contact-departments", "Who to call", "Departments with their phone and email in a clear list", () =>
    section(12, [
      ...title("Contact", "Straight to the\nright person", { rows: 2, w: 6, size: 48, phone: true }),
      ...[["Appointments", "+1 000 000 0001", "booking@example.com"], ["Billing", "+1 000 000 0002", "billing@example.com"], ["Press", "+1 000 000 0003", "press@example.com"], ["Everything else", "+1 000 000 0000", "hello@example.com"]].flatMap(([a, p, e], i) => [
        rule(2 + i * 2, 9, 9, spot(1, 5 + i * 3, 6, 1)),
        at("heading", h(a, "h3", { size: 26, weight: 500 }), 9, 3 + i * 2, 4, 1, { motion: rise(i * 60), m: spot(1, 6 + i * 3, 6, 1) }),
        at("text", t(`[${p}](tel:${p.replace(/ /g, "")})\n[${e}](mailto:${e})`, "md", { align: "start" }), 13, 3 + i * 2, 5, 1, { motion: fade(i * 60 + 60), m: spot(1, 7 + i * 3, 6, 1) }),
      ]),
    ]), "Health", "Law"),
  s("contact-photo", "Picture and visit details", "A wide picture of your place, with address, hours and transport in three columns", () =>
    section(12, [
      photo("Your place from the outside", 2, 2, 16, 6, { fx: fx("wipe") }),
      tiles(
        [
          group([flow("text", label("Address")), flow("text", t("12 Harbour Street\nOld Town", "lg", { color: "theme:text" })), flow("button", { ...btn("Open in Maps →", "#", "text"), fullWidth: false })], 10),
          group([flow("text", label("Hours")), flow("openingHours", hours())], 10),
          group([flow("text", label("Getting here")), flow("text", t("Tram 2 and 5, stop Harbour\nParking behind the building\nStep-free entrance", "lg", { color: "theme:text" }))], 10),
        ],
        3, 2, 9, 16, 3, { gap: 40 },
      ),
    ]), "Restaurant", "Hotel", "Events"),
  s("contact-book", "Book by message", "Four short lines on how to book, with WhatsApp, Viber and phone buttons", () =>
    band("theme:accent", 8, [
      at("text", label("Bookings", "accent"), 2, 2, 9, 1, { motion: fade() }),
      at("heading", h("One message\nand you're in", "h2", { size: 92 }), 2, 3, 10, 3, { motion: rise() }),
      at("text", t("Send us your name, the day and the time that suit you. We confirm within the hour.", "lg"), 2, 6, 8, 1, { motion: rise(80) }),
      at("contactButton", { channel: "whatsapp", phone: PHONE, message: "Hi! I'd like to book.", label: "WhatsApp", fullWidth: true }, 13, 3, 5, 1, { motion: rise(100) }),
      at("contactButton", { channel: "viber", phone: PHONE, label: "Viber", fullWidth: true }, 13, 4, 5, 1, { motion: rise(140) }),
      at("contactButton", { channel: "call", phone: PHONE, label: "Call us", fullWidth: true }, 13, 5, 5, 1, { motion: rise(180) }),
    ]), "Beauty", "Fitness", "Health"),
  s("contact-calendar", "Pick a time", "A headline beside a booking calendar from Calendly or a similar service", () =>
    section(11, [
      at("text", label("Bookings"), 2, 2, 6, 1, { motion: fade() }),
      at("heading", h("Pick a time that suits you", "h2", { size: 60 }), 2, 3, 6, 3, { motion: rise() }),
      at("text", t("Choose a day and an hour. You get a confirmation by email, and you can move it if something comes up.", "lg"), 2, 6, 6, 2, { motion: rise(80) }),
      at("contactButton", { channel: "call", phone: PHONE, label: "Or call us", variant: "secondary" }, 2, 8, 6, 1, { motion: fade(120) }),
      at("booking", {}, 9, 2, 9, 9, { motion: fade(100) }),
    ]), "Beauty", "Fitness", "Law", "Health"),
  s("contact-social", "Follow along", "Large social icons with a headline and four square pictures", () =>
    band("theme:surface", 9, [
      at("heading", h("Follow along", "h2", { size: 72, align: "center" }), 2, 2, 16, 1, { motion: rise(), m: spot(1, 2, 6, 1) }),
      at("socialLinks", social({ align: "center", size: 34, gap: 28 }), 5, 3, 10, 1, { motion: fade(80), m: spot(1, 3, 6, 1) }),
      ...["Morning light", "In the workshop", "A detail", "The team"].map((x, i) => photo(x, 2 + i * 4, 5, 4, 4, { fx: fx("hoverzoom"), motion: rise(i * 60), m: spot(1 + (i % 2) * 3, 5 + Math.floor(i / 2) * 3, 3, 3) })),
    ])),
];
