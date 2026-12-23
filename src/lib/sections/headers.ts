import { makeBlock } from "../blocks";
import { moveLinksToMenu } from "../mobile-menu";
import { band, btn, link, nav, section } from "../templates/kit";
import { at, cta, flow, h, of, t, type LibrarySection } from "./parts";

const kind = "Headers" as const;
const s = of(kind);

/** Links in a row on desktop; three to a row on phones, from row `m`. */
const links = (names: string[], col: number, row: number, m: number, w = 2) =>
  names.map((n, i) => at("button", link(n, "#"), col + i * w, row, w, 1, { m: { col: 1 + (i % 3) * 2, row: m + Math.floor(i / 3), w: 2, h: 1 } }));

export const HEADERS: LibrarySection[] = [
  {
    id: "header-classic",
    kind,
    label: "Classic",
    hint: "Logo left, links and a button on the right",
    build: () => nav([["Services", "#"], ["About", "#"], ["Contact", "#"]], ["Book now", "#"]),
  },
  {
    id: "header-split",
    kind,
    label: "Logo in the middle",
    hint: "Links on both sides of a centred logo",
    build: () =>
      section(1, [
        ...links(["Shop", "About", "Journal"], 2, 1, 2),
        at("logo", { height: 34, align: "center" }, 8, 1, 4, 1, { m: { col: 1, row: 1, w: 3, h: 1 } }),
        at("button", btn("Get in touch", "#", "secondary"), 15, 1, 3, 1, { m: { col: 4, row: 1, w: 3, h: 1 } }),
      ]),
  },
  {
    id: "header-sticky",
    kind,
    label: "Dark bar that stays",
    hint: "Four links on a dark bar that follows the visitor down the page",
    build: () =>
      band(
        "theme:dark",
        1,
        [
          at("logo", { height: 30, version: "dark" }, 2, 1, 4, 1, { m: { col: 1, row: 1, w: 3, h: 1 } }),
          ...["Work", "Services", "Studio"].map((n, i) => at("button", link(n, "#"), 8 + i * 2, 1, 2, 1, { m: { col: 1 + i * 2, row: 2, w: 2, h: 1 } })),
          at("button", cta("Let's talk", "dark"), 15, 1, 3, 1, { m: { col: 4, row: 1, w: 3, h: 1 } }),
        ],
        { pin: "top", pinShadow: true },
      ),
  },
  {
    id: "header-stacked",
    kind,
    label: "Big centred logo",
    hint: "A large logo with a row of links under it",
    build: () =>
      section(2, [
        at("logo", { height: 52, align: "center" }, 5, 1, 10, 1, { m: { col: 1, row: 1, w: 6, h: 1 } }),
        ...links(["Home", "Menu", "Events", "Gallery", "About", "Contact"], 4, 2, 2),
      ]),
  },
  {
    id: "header-contact",
    kind,
    label: "With phone and hours",
    hint: "Contact details next to the logo and a row of links, for local businesses",
    build: () => {
      const detail = (small: string, big: string, col: number, m: number) =>
        at("text", t(`${small}\n**${big}**`, "sm", { lh: 1.5 }), col, 1, 3, 1, { m: { col: m, row: 2, w: 3, h: 1 } });
      return section(
        2,
        [
          at("logo", { height: 36 }, 2, 1, 5, 1, { m: { col: 1, row: 1, w: 3, h: 1 } }),
          detail("Call us", "+1 000 000 0000", 8, 1),
          detail("Mon to Sat", "9:00 to 18:00", 11, 4),
          at("button", btn("Book a visit", "#"), 15, 1, 3, 1, { m: { col: 4, row: 1, w: 3, h: 1 } }),
          ...links(["Services", "Prices", "Our team", "Reviews", "FAQ", "Contact"], 4, 2, 3),
        ],
        { fullBleed: true, style: { bg: "theme:surface" } },
      );
    },
  },
  s("header-dropdowns", "Menu in dropdowns", "Two dropdown menus, two links and a button, for sites with many pages", () =>
    section(1, [
      at("logo", { height: 32 }, 2, 1, 4, 1, { m: { col: 1, row: 1, w: 3, h: 1 } }),
      ...[["Services", ["Overview", "Prices", "Questions"]], ["Company", ["About us", "Our team", "Jobs"]]].map(([n, list], i) => at("dropdown", { label: n, options: (list as string[]).map((label) => ({ label, href: "#", newTab: false })), style: { weight: 500 } }, 7 + i * 2, 1, 2, 1, { m: { col: 1 + i * 3, row: 2, w: 3, h: 1 } })),
      ...links(["Work", "Contact"], 11, 1, 3),
      at("button", btn("Get a quote", "#"), 15, 1, 3, 1, { m: { col: 4, row: 1, w: 3, h: 1 } }),
    ])),
  s("header-phone-menu", "Full-screen menu on phones", "Links and a button on big screens; on phones a menu button that opens them over the whole screen", () => {
    const bar = nav([["Services", "#"], ["About", "#"], ["Contact", "#"]], ["Book now", "#"]);
    return moveLinksToMenu(bar, makeBlock("mobileMenu"), false) ?? bar;
  }),
  s("header-menu-only", "Logo and a menu button", "The links open over the whole screen on every device, for a calm first impression", () =>
    section(1, [
      at("logo", { height: 34 }, 2, 1, 6, 1, { m: { col: 1, row: 1, w: 4, h: 1 } }),
      at("mobileMenu", { label: "Menu", icon: "two", look: "dark", align: "end", ctaLabel: "Get in touch", items: ["Work", "Studio", "Journal", "Contact"].map((label) => ({ label, href: "#", newTab: false, sub: false })) }, 15, 1, 3, 1, { m: { col: 5, row: 1, w: 2, h: 1 } }),
    ]), "Creative"),
  s("header-minimal", "Logo and one button", "Nothing but your logo and one button, for a single page with one goal", () => section(1, [at("logo", { height: 34 }, 2, 1, 6, 1, { m: { col: 1, row: 1, w: 3, h: 1 } }), at("button", btn("Book now", "#"), 15, 1, 3, 1, { m: { col: 4, row: 1, w: 3, h: 1 } })])),
  s("header-offer", "Offer line on top", "A thin line in your accent colour over the logo and links, stays at the top", () =>
    section(2, [
      at("card", { padding: 24, gap: 0, style: { bg: "theme:accent", radius: 0 } }, 1, 1, 18, 1, { children: [flow("text", t("Free delivery on orders over €50 until Sunday", "sm", { align: "center", weight: 600, color: "theme:onAccent" }))], m: { col: 1, row: 1, w: 6, h: 1 } }),
      at("logo", { height: 32, align: "center" }, 8, 2, 4, 1, { m: { col: 1, row: 2, w: 6, h: 1 } }),
      ...["New", "Women", "Men"].map((n, i) => at("button", link(n, "#"), 2 + i * 2, 2, 2, 1, { m: { col: 1 + i * 2, row: 3, w: 2, h: 1 } })),
      ...["Search", "Account", "Bag"].map((n, i) => at("button", link(n, "#"), 12 + i * 2, 2, 2, 1, { m: { col: 1 + i * 2, row: 4, w: 2, h: 1 } })),
    ], { pin: "top", pinHide: true }), "Shop"),
  s("header-accent", "In your colour", "Logo, links and a button on a bar in your accent colour", () =>
    band("theme:accent", 1, [
      at("logo", { height: 30, version: "dark" }, 2, 1, 5, 1, { m: { col: 1, row: 1, w: 3, h: 1 } }),
      ...["Classes", "Coaches", "Prices"].map((n, i) => at("button", link(n, "#"), 8 + i * 2, 1, 2, 1, { m: { col: 1 + i * 2, row: 2, w: 2, h: 1 } })),
      at("button", btn("Join now", "#"), 15, 1, 3, 1, { m: { col: 4, row: 1, w: 3, h: 1 } }),
    ], { pin: "top" }), "Fitness"),
  s("header-floating", "Rounded bar", "Logo, links and a round button on a soft, fully rounded bar", () =>
    section(1, [
      at("card", { padding: 0, gap: 0, style: { bg: "theme:surface", radius: 999 } }, 2, 1, 16, 1, { m: { col: 1, row: 1, w: 6, h: 1 } }),
      at("logo", { height: 28 }, 3, 1, 4, 1, { m: { col: 2, row: 1, w: 3, h: 1 } }),
      ...["Product", "Prices", "Help"].map((n, i) => at("button", link(n, "#"), 8 + i * 2, 1, 2, 1, { m: { col: 1 + i * 2, row: 2, w: 2, h: 1 } })),
      at("button", btn("Try it", "#", "primary", { radius: 999 }), 15, 1, 2, 1, { m: { col: 5, row: 1, w: 2, h: 1 } }),
    ], { layered: true }), "Software"),
  s("header-social", "With social icons", "Social icons on the left, logo in the middle, a phone button on the right", () =>
    section(2, [
      at("socialLinks", { links: [{ href: "https://www.instagram.com/", name: "" }, { href: "https://www.facebook.com/", name: "" }, { href: "https://www.tiktok.com/", name: "" }], align: "start", size: 20, gap: 14 }, 2, 1, 4, 1, { m: { col: 1, row: 2, w: 6, h: 1 } }),
      at("logo", { height: 46, align: "center" }, 7, 1, 6, 1, { m: { col: 1, row: 1, w: 3, h: 1 } }),
      at("contactButton", { channel: "call", phone: "+10000000000", label: "Call us", variant: "secondary", fullWidth: true }, 15, 1, 3, 1, { m: { col: 4, row: 1, w: 3, h: 1 } }),
      ...links(["Treatments", "Prices", "Gallery", "Team", "Visit"], 5, 2, 3),
    ]), "Beauty", "Restaurant"),
  s("header-editorial", "Large name and small links", "Your name in large type with the links stacked beside it", () =>
    section(3, [
      at("heading", h("Your brand", "h2", { size: 96 }), 2, 1, 10, 2, { m: { col: 1, row: 1, w: 6, h: 1 } }),
      at("text", t("[Work](#)\n[Studio](#)\n[Contact](#)", "md", { lh: 1.7 }), 13, 1, 2, 2, { m: { col: 1, row: 2, w: 3, h: 1 } }),
      at("text", t("[Write to us](mailto:hello@example.com)\nOld Town", "md", { lh: 1.7, align: "end" }), 15, 1, 3, 2, { m: { col: 4, row: 2, w: 3, h: 1 } }),
      at("divider", { thickness: 1 }, 2, 3, 16, 1, { m: { col: 1, row: 3, w: 6, h: 1 } }),
    ]), "Creative"),
];
