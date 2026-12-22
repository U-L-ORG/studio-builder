import { band, btn, link, nav, section } from "../templates/kit";
import { at, cta, t, type LibrarySection } from "./parts";

const kind = "Headers" as const;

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
];
