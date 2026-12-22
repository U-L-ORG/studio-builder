import { band, btn, footer, link, section } from "../templates/kit";
import { at, cta, fade, flow, fx, group, h, label, of, photo, rise, spot, t, tiles, type Ground, type LibrarySection } from "./parts";

const kind = "Footers" as const;
const s = of(kind);
const social = (align: string) => ({ links: [{ href: "https://www.instagram.com/", name: "" }, { href: "https://www.facebook.com/", name: "" }, { href: "https://www.linkedin.com/", name: "" }], align, size: 24, gap: 16 });
const fine = "© 2026 Your company. All rights reserved.";

/** A column: small label with lines of text or links under it. */
const column = (small: string, body: string, col: number, row: number, w: number, ground: Ground, rows = 2, m?: ReturnType<typeof spot>) => [
  at("text", label(small, ground), col, row, w, 1, { m }),
  at("text", t(body, "md", { lh: 1.9 }), col, row + 1, w, rows, { m: m && { ...m, row: m.row + 1, h: 2 } }),
];

export const FOOTERS: LibrarySection[] = [
  {
    id: "footer-columns",
    kind,
    label: "Columns and huge name",
    hint: "Three columns of details over your name in very large type",
    build: () =>
      footer(
        "Your brand",
        [
          ["Visit", "12 Harbour Street\nOld Town"],
          ["Hours", "Mon to Fri 9:00 to 18:00\nSat 10:00 to 14:00"],
          ["Contact", "[hello@example.com](mailto:hello@example.com)\n+1 000 000 0000"],
        ],
        fine,
        { weight: 700 },
      ),
  },
  {
    id: "footer-links",
    kind,
    label: "Logo and link columns",
    hint: "Logo with a line about you, and three columns of links",
    build: () =>
      band("theme:surface", 7, [
        at("logo", { height: 36 }, 2, 2, 5, 1, { m: spot(1, 2, 6, 1) }),
        at("text", t("One sentence on what you do and where people can find you.", "md"), 2, 3, 5, 2, { m: spot(1, 3, 6, 1) }),
        ...column("Company", "[About](#)\n[Our team](#)\n[Careers](#)", 9, 2, 3, "page", 2, spot(1, 5, 2, 1)),
        ...column("Services", "[Overview](#)\n[Prices](#)\n[Questions](#)", 12, 2, 3, "page", 2, spot(3, 5, 2, 1)),
        ...column("Follow us", "[Instagram](#)\n[Facebook](#)\n[LinkedIn](#)", 15, 2, 3, "page", 2, spot(5, 5, 2, 1)),
        at("divider", { thickness: 1 }, 2, 5, 16, 1, { m: spot(1, 8, 6, 1) }),
        at("text", t(fine, "sm"), 2, 6, 9, 1, { m: spot(1, 9, 6, 1) }),
        at("text", t("[Privacy](#)   [Terms](#)", "sm"), 15, 6, 3, 1, { m: spot(1, 10, 6, 1) }),
      ]),
  },
  {
    id: "footer-cta",
    kind,
    label: "Closing call to action",
    hint: "A big last invitation in your accent colour, with contact details under it",
    build: () =>
      band("theme:accent", 10, [
        at("heading", h("Let’s make\nsomething good.", "h2", { size: 104 }), 2, 2, 12, 3, { motion: rise() }),
        at("button", btn("Get in touch", "#"), 14, 4, 4, 1, { motion: rise(120) }),
        at("divider", { thickness: 1 }, 2, 5, 16, 1),
        ...column("Email", "[hello@example.com](mailto:hello@example.com)", 2, 6, 5, "accent", 1),
        ...column("Phone", "+1 000 000 0000", 7, 6, 5, "accent", 1),
        ...column("Studio", "12 Harbour Street, Old Town", 12, 6, 6, "accent", 1),
        at("text", t(fine, "sm"), 2, 9, 9, 1),
        at("text", t("[Privacy](#)   [Terms](#)", "sm"), 12, 9, 6, 1),
      ]),
  },
  {
    id: "footer-contact",
    kind,
    label: "Phone and email first",
    hint: "Large phone number and email on a dark band, with hours and address",
    build: () =>
      band("theme:dark", 9, [
        at("text", label("Talk to us", "dark"), 2, 2, 8, 1, { motion: fade() }),
        at("heading", h("+1 000 000 0000", "h2", { size: 48 }), 2, 3, 10, 1, { motion: rise() }),
        at("heading", h("hello@example.com", "h3", { size: 40, weight: 500 }), 2, 4, 10, 1, { motion: rise(80) }),
        at("button", cta("Book a visit", "dark"), 2, 5, 3, 1, { motion: rise(140) }),
        ...column("Address", "12 Harbour Street\nOld Town", 13, 2, 5, "dark", 1),
        ...column("Hours", "Mon to Fri 9:00 to 18:00\nSat 10:00 to 14:00", 13, 4, 5, "dark", 1),
        at("divider", { thickness: 1 }, 2, 7, 16, 1),
        at("text", t(fine, "sm"), 2, 8, 9, 1),
        at("text", t("[Instagram](#)   [Facebook](#)   [Privacy](#)", "sm"), 13, 8, 5, 1),
      ]),
  },
  {
    id: "footer-centred",
    kind,
    label: "Small and centred",
    hint: "Logo, one row of links and the fine print",
    build: () =>
      band("theme:surface", 5, [
        at("logo", { height: 44, align: "center" }, 5, 2, 10, 1, { m: spot(1, 2, 6, 1) }),
        ...["About", "Services", "Prices", "Journal", "Contact"].map((n, i) => at("button", link(n, "#"), 5 + i * 2, 3, 2, 1, { m: { col: 1 + (i % 3) * 2, row: 3 + Math.floor(i / 3), w: 2, h: 1 } })),
        at("text", t(fine, "sm", { align: "center" }), 5, 4, 10, 1),
      ]),
  },
  s("footer-reveal", "Uncovered by the page", "The page lifts to uncover a dark footer with very large words", () =>
    band("theme:dark", 10, [
      at("text", label("Next step", "dark"), 2, 2, 8, 1),
      at("heading", h("Let's talk", "h2", { size: 210 }), 2, 3, 16, 3),
      at("button", cta("hello@example.com", "dark"), 2, 6, 5, 1),
      at("socialLinks", social("end"), 12, 6, 6, 1),
      at("divider", { thickness: 1 }, 2, 8, 16, 1),
      at("text", t(fine, "sm"), 2, 9, 9, 1),
      at("text", t("[Privacy](#)   [Terms](#)", "sm", { align: "end" }), 12, 9, 6, 1),
    ], fx("reveal")), "Creative"),
  s("footer-hours", "With opening hours", "Address, opening hours, contact and social icons in four columns", () =>
    band("theme:dark", 8, [
      at("logo", { height: 40, version: "dark" }, 2, 2, 4, 1, { m: spot(1, 2, 6, 1) }),
      at("text", t("Good food and good company since 1998.", "md"), 2, 3, 4, 1, { m: spot(1, 3, 6, 1) }),
      at("socialLinks", social("start"), 2, 4, 4, 1, { m: spot(1, 4, 6, 1) }),
      ...column("Visit", "12 Harbour Street\nOld Town", 7, 2, 3, "dark", 1, spot(1, 5, 3, 1)),
      ...column("Contact", "[+1 000 000 0000](tel:+10000000000)\n[hello@example.com](mailto:hello@example.com)", 10, 2, 4, "dark", 1, spot(4, 5, 3, 1)),
      at("text", label("Hours", "dark"), 14, 2, 4, 1, { m: spot(1, 8, 6, 1) }),
      at("openingHours", { show: "table" }, 14, 3, 4, 2, { m: spot(1, 9, 6, 2) }),
      at("divider", { thickness: 1 }, 2, 6, 16, 1, { m: spot(1, 11, 6, 1) }),
      at("text", t(fine, "sm"), 2, 7, 9, 1, { m: spot(1, 12, 6, 1) }),
      at("text", t("[Privacy](#)   [Menu as PDF](#)", "sm", { align: "end" }), 12, 7, 6, 1, { m: spot(1, 13, 6, 1) }),
    ]), "Restaurant", "Beauty", "Health"),
  s("footer-map", "With a map", "A map on the left, address, hours and contact on the right", () =>
    band("theme:surface", 9, [
      at("mapEmbed", { address: "", style: { radius: 0 } }, 1, 1, 9, 9, { m: spot(1, 1, 6, 5) }),
      at("logo", { height: 40 }, 11, 2, 7, 1, { m: spot(1, 7, 6, 1) }),
      at("text", t("12 Harbour Street, Old Town\n[+1 000 000 0000](tel:+10000000000)\n[hello@example.com](mailto:hello@example.com)", "lg", { lh: 1.8, color: "theme:text" }), 11, 3, 7, 2, { m: spot(1, 8, 6, 2) }),
      at("openingHours", { show: "both" }, 11, 5, 5, 3, { m: spot(1, 10, 6, 2) }),
      at("text", t(fine, "sm"), 11, 8, 7, 1, { m: spot(1, 12, 6, 1) }),
    ])),
  s("footer-shop", "Shop footer", "Promises on top, four columns of links and payment notes under them", () =>
    band("theme:surface", 9, [
      tiles([["Free delivery", "over €50"], ["30-day returns", "free of charge"], ["2-year guarantee", "on everything"], ["Real people", "every day until 20:00"]].map(([a, b]) => group([flow("heading", h(a, "h4", { weight: 700 })), flow("text", t(b, "sm"))], 2)), 4, 2, 2, 16, 1, { mobile: 2, m: spot(1, 2, 6, 1) }),
      at("divider", { thickness: 1 }, 2, 3, 16, 1, { m: spot(1, 3, 6, 1) }),
      ...[["Shop", "[New in](#)\n[Bestsellers](#)\n[Sale](#)"], ["Help", "[Delivery](#)\n[Returns](#)\n[Size guide](#)"], ["About", "[Our story](#)\n[Materials](#)\n[Journal](#)"], ["Follow", "[Instagram](#)\n[Pinterest](#)\n[TikTok](#)"]].flatMap(([a, b], i) => column(a, b, 2 + i * 4, 4, 4, "page", 2, spot(1 + (i % 2) * 3, 4 + Math.floor(i / 2) * 3, 3, 1))),
      at("divider", { thickness: 1 }, 2, 7, 16, 1, { m: spot(1, 10, 6, 1) }),
      at("text", t(fine, "sm"), 2, 8, 8, 1, { m: spot(1, 11, 6, 1) }),
      at("text", t("Visa, Mastercard, PayPal, bank transfer", "sm", { align: "end" }), 10, 8, 8, 1, { m: spot(1, 12, 6, 1) }),
    ]), "Shop"),
  s("footer-line", "One line", "Everything on a single line, for small sites", () => section(2, [at("divider", { thickness: 1 }, 2, 1, 16, 1), at("text", t(fine, "sm"), 2, 2, 8, 1), at("text", t("[Privacy](#)   [Contact](#)   [Instagram](#)", "sm", { align: "end" }), 10, 2, 8, 1)])),
  s("footer-photo", "Goodbye with a picture", "A wide picture, a friendly last line and the details under it", () =>
    band("theme:dark", 14, [
      photo("The view when you leave", 1, 1, 18, 7, { style: { radius: 0 }, fx: fx("drift"), m: spot(1, 1, 6, 4) }),
      at("heading", h("See you soon", "h2", { size: 120, weight: 500 }), 2, 8, 12, 2, { motion: rise(), m: spot(1, 6, 6, 1) }),
      at("button", cta("Book a room", "dark"), 14, 8, 4, 2, { motion: fade(100), m: spot(1, 7, 6, 1) }),
      ...column("Address", "12 Harbour Street\nOld Town", 2, 10, 5, "dark", 1, spot(1, 9, 3, 1)),
      ...column("Contact", "[+1 000 000 0000](tel:+10000000000)\n[Write to us](mailto:hello@example.com)", 7, 10, 5, "dark", 1, spot(4, 9, 3, 1)),
      ...column("Good to know", "Check-in from 15:00\nBreakfast until noon", 12, 10, 6, "dark", 1, spot(1, 12, 6, 1)),
      at("divider", { thickness: 1 }, 2, 12, 16, 1, { m: spot(1, 15, 6, 1) }),
      at("text", t(fine, "sm"), 2, 13, 9, 1, { m: spot(1, 16, 6, 1) }),
    ]), "Hotel"),
  s("footer-legal", "For firms", "Offices, contact and legal lines in quiet columns", () =>
    section(9, [
      at("divider", { thickness: 1 }, 2, 1, 16, 1, { m: spot(1, 1, 6, 1) }),
      at("heading", h("Your company", "h2", { size: 52, weight: 500 }), 2, 2, 7, 2, { m: spot(1, 2, 6, 1) }),
      ...column("Old Town", "12 Harbour Street\n[+1 000 000 0001](tel:+10000000001)", 10, 2, 4, "page", 1, spot(1, 3, 6, 1)),
      ...column("Riverside", "48 Mill Lane\n[+1 000 000 0002](tel:+10000000002)", 14, 2, 4, "page", 1, spot(1, 6, 6, 1)),
      at("text", t("[Practice areas](#)\n[Partners](#)\n[Contact](#)", "md", { lh: 1.9 }), 2, 4, 5, 2, { m: spot(1, 9, 6, 1) }),
      at("text", t("Registered office: 12 Harbour Street. Company number 000000. Professional indemnity insurance on request.", "sm"), 10, 5, 8, 1, { m: spot(1, 10, 6, 1) }),
      at("divider", { thickness: 1 }, 2, 7, 16, 1, { m: spot(1, 11, 6, 1) }),
      at("text", t(fine, "sm"), 2, 8, 9, 1, { m: spot(1, 12, 6, 1) }),
      at("text", t("[Privacy](#)   [Legal notice](#)", "sm", { align: "end" }), 12, 8, 6, 1, { m: spot(1, 13, 6, 1) }),
    ]), "Law"),
];
