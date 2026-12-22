import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, h, label, photo, rise, spot, t, title, type LibrarySection } from "./parts";

const kind = "FAQs" as const;

const QUESTIONS = [
  { title: "How do I book?", text: "Online, by phone or by email. You get a confirmation the same day." },
  { title: "Can I change or cancel?", text: "Yes, free of charge up to 24 hours before." },
  { title: "How long does it take?", text: "Most visits take about an hour. We tell you beforehand if yours needs more." },
  { title: "How can I pay?", text: "By card, cash or bank transfer. Larger amounts can be split." },
  { title: "Where can I park?", text: "There is free parking behind the building and a bus stop at the door." },
];
const accordion = (n: number, props = {}) => ({ items: QUESTIONS.slice(0, n), single: true, openFirst: true, ...props });

export const FAQS: LibrarySection[] = [
  {
    id: "faq-side",
    kind,
    label: "Title beside the questions",
    hint: "Title and a contact button on the left, questions on the right",
    build: () =>
      section(9, [
        ...title("FAQ", "Good to know\nbefore you book", { w: 6, size: 52 }),
        at("text", t("Can't find your answer? Ask us, we usually reply within a day.", "md"), 2, 5, 5, 1, { motion: rise(80) }),
        at("button", btn("Ask a question", "#", "secondary"), 2, 6, 4, 1, { motion: fade(120) }),
        at("accordion", accordion(5), 9, 2, 9, 7, { motion: rise(100) }),
      ]),
  },
  {
    id: "faq-centred",
    kind,
    label: "Centred",
    hint: "A centred title with the questions under it",
    build: () =>
      band("theme:surface", 10, [
        ...title("Questions", "Frequently asked", { rows: 1, col: 2, w: 16, align: "center" }),
        at("accordion", accordion(5), 4, 5, 12, 5, { motion: rise(100) }),
      ]),
  },
  {
    id: "faq-photo",
    kind,
    label: "With a picture",
    hint: "Questions on a dark band beside a tall picture",
    build: () =>
      band("theme:dark", 9, [
        ...title("Before you visit", "Your questions, answered", { ground: "dark", w: 9, size: 52, rows: 1 }),
        at("accordion", accordion(4), 2, 4, 9, 4, { motion: rise(100) }),
        at("button", cta("Contact us", "dark"), 2, 8, 3, 1, { motion: fade(150) }),
        photo("Your entrance or reception", 12, 2, 6, 7),
      ]),
  },
  {
    id: "faq-open",
    kind,
    label: "All answers open",
    hint: "Six short answers in a grid, nothing to click",
    build: () => {
      const qa = (q: string, a: string, i: number) =>
        at("stack", { gap: 8 }, 2 + (i % 3) * 6, 5 + Math.floor(i / 3) * 2, 4, 2, { motion: rise(i * 60), m: spot(1, 5 + i * 2, 6, 2), children: [flow("heading", h(q, "h3", { size: 21, weight: 600 })), flow("text", t(a, "md"))] });
      return section(9, [
        ...title("FAQ", "Quick answers", { rows: 1, w: 16, phone: true }),
        ...[...QUESTIONS, { title: "Do you have gift cards?", text: "Yes, for any amount. Pick one up or have it sent by email." }].map((x, i) => qa(x.title, x.text, i)),
      ]);
    },
  },
];
