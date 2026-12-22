import { band, btn, section } from "../templates/kit";
import { at, fade, h, label, photo, rise, spot, t, title, type LibrarySection } from "./parts";

const kind = "Teams" as const;

/** A portrait with the name and role under it. */
const person = (name: string, role: string, col: number, row: number, w: number, tall: number, delay: number, m?: ReturnType<typeof spot>) => [
  photo(`Portrait of ${name}`, col, row, w, tall, { m }),
  at("text", t(`**${name}**\n${role}`, "md", { lh: 1.45 }), col, row + tall, w, 1, { motion: rise(delay), m: m && { ...m, row: m.row + m.h, h: 1 } }),
];

export const TEAMS: LibrarySection[] = [
  {
    id: "team-four",
    kind,
    label: "Four portraits",
    hint: "Four people in a row; two by two on phones",
    build: () =>
      section(10, [
        ...title("Our team", "The people you will meet", { rows: 1, w: 16 }),
        ...person("Mila Petrović", "Founder", 2, 5, 4, 4, 0),
        ...person("Jonas Weber", "Head of design", 6, 5, 4, 4, 80),
        ...person("Aisha Khan", "Client care", 10, 5, 4, 4, 160),
        ...person("Luca Romano", "Operations", 14, 5, 4, 4, 240),
      ]),
  },
  {
    id: "team-staggered",
    kind,
    label: "Staggered portraits",
    hint: "A title on the left and three tall portraits at different heights",
    build: () =>
      band("theme:surface", 10, [
        ...title("Who we are", "Small team,\nbig care", { w: 5, size: 48, phone: true }),
        at("text", t("A sentence or two on how you work together and what you care about.", "md"), 2, 5, 4, 2, { motion: rise(100), m: spot(1, 5, 6, 1) }),
        at("button", btn("Join us", "#", "secondary"), 2, 7, 3, 1, { motion: fade(150), m: spot(1, 6, 6, 1) }),
        ...person("Clara Voss", "Partner", 7, 2, 4, 5, 0, spot(1, 8, 3, 4)),
        ...person("Ben Adeyemi", "Partner", 11, 4, 4, 5, 100, spot(4, 8, 3, 4)),
        ...person("Ivy Chen", "Studio lead", 15, 3, 3, 5, 200, spot(1, 14, 6, 6)),
      ]),
  },
  {
    id: "team-founder",
    kind,
    label: "Meet the founder",
    hint: "One large portrait with a personal note",
    build: () =>
      section(10, [
        photo("Portrait of the founder at work", 2, 2, 7, 8),
        at("text", label("Meet the founder"), 10, 2, 8, 1, { motion: fade() }),
        at("heading", h("“I started this because I couldn't find it anywhere else.”", "h2", { size: 52, weight: 500 }), 10, 3, 8, 3, { motion: rise() }),
        at("text", t("Write two or three sentences here in the founder's own voice: how it began, what they still do themselves, and what every client can count on.", "lg"), 10, 6, 7, 2, { motion: rise(100) }),
        at("text", t("**Elena Marin**\nFounder", "md"), 10, 8, 5, 1, { motion: fade(150) }),
        at("button", btn("Read our story", "#"), 10, 9, 4, 1, { motion: rise(200) }),
      ]),
  },
  {
    id: "team-round",
    kind,
    label: "Round portraits",
    hint: "Three large round portraits with the names centred under them",
    build: () => {
      const round = (name: string, role: string, i: number) => [
        photo(`Portrait of ${name}`, 2 + i * 6, 5, 4, 4, { style: { radius: 999 }, m: spot(1 + i * 2, 5, 2, 2) }),
        at("text", t(`**${name}**\n${role}`, "md", { align: "center", lh: 1.45 }), 2 + i * 6, 9, 4, 1, { motion: rise(i * 80), m: spot(1 + i * 2, 7, 2, 1) }),
      ];
      return section(10, [
        ...title("The team", "Say hello", { rows: 1, col: 2, w: 16, align: "center", phone: true }),
        ...round("Sara Lind", "Dentist", 0),
        ...round("Noah Stein", "Dentist", 1),
        ...round("Maya Ortiz", "Hygienist", 2),
      ]);
    },
  },
  {
    id: "team-list",
    kind,
    label: "List of names",
    hint: "Names in large type with role and contact, no pictures needed",
    build: () => {
      const row = (name: string, role: string, r: number, i: number) => [
        at("divider", { thickness: 1 }, 2, r, 16, 1, { m: spot(1, 5 + i * 3, 6, 1) }),
        at("heading", h(name, "h3", { size: 34 }), 2, r + 1, 7, 1, { motion: rise(i * 60), m: spot(1, 6 + i * 3, 6, 1) }),
        at("text", t(role, "md"), 9, r + 1, 5, 1, { motion: rise(i * 60 + 40), m: spot(1, 7 + i * 3, 4, 1) }),
        at("text", t("[Email](mailto:hello@example.com)", "md", { align: "end" }), 14, r + 1, 4, 1, { motion: fade(i * 60 + 80), m: spot(5, 7 + i * 3, 2, 1) }),
      ];
      return band("theme:dark", 12, [
        ...title("People", "Who does what", { ground: "dark", rows: 1, w: 14, size: 64, phone: true }),
        ...row("Anna Whitlock", "Managing partner", 4, 0),
        ...row("Samuel Hale", "Property and planning", 6, 1),
        ...row("Ruth Okafor", "Family and estates", 8, 2),
        ...row("Peter Lang", "Business and tax", 10, 3),
      ]);
    },
  },
];
