import { band, btn, footer, link } from "../templates/kit";
import { at, cta, fade, h, label, rise, spot, t, type Ground, type LibrarySection } from "./parts";

const kind = "Footers" as const;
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
];
