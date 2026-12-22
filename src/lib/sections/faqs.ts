import { band, btn, section } from "../templates/kit";
import { at, cta, fade, flow, fx, h, label, of, photo, rise, spot, t, title, type LibrarySection } from "./parts";

const kind = "FAQs" as const;
const s = of(kind);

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
  s("faq-two", "Two columns", "Two columns of questions under one title, for longer lists", () =>
    section(10, [
      ...title("Questions", "Everything people ask us", { rows: 1, w: 16 }),
      at("accordion", accordion(5, { openFirst: false, single: false }), 2, 5, 7, 5, { motion: rise() }),
      at("accordion", { items: [{ title: "Do you offer gift cards?", text: "Yes, for any amount, printed or by email." }, { title: "Do you speak English?", text: "Yes, and Serbian and German too." }, { title: "Is there a lift?", text: "Yes. The entrance and all rooms are step-free." }, { title: "Can I bring my dog?", text: "Friendly dogs are welcome." }, { title: "Do you work on holidays?", text: "We post holiday hours a week before." }], single: false, openFirst: false }, 11, 5, 7, 5, { motion: rise(100) }),
    ])),
  s("faq-tabs", "Questions by topic", "Topics behind tabs with a short answer in each", () =>
    band("theme:surface", 6, [
      ...title("Help", "How can\nwe help?", { rows: 2, w: 7, size: 64 }),
      at("tabs", { variant: "pills", items: [{ title: "Orders", text: "You can change or cancel an order until it leaves our workshop, usually the same afternoon. Write to us with your order number." }, { title: "Delivery", text: "Two to three working days within the country, up to a week abroad. You get a link to follow the parcel." }, { title: "Returns", text: "Send anything back within 30 days, unused and in its box. We pay for the way back." }, { title: "Payment", text: "Card, PayPal or bank transfer. Orders over €300 can be split into three parts." }], }, 10, 2, 8, 3, { motion: rise(80) }),
    ]), "Shop"),
  s("faq-accent", "On your colour", "A few questions on your accent colour with a call button", () =>
    band("theme:accent", 10, [
      ...title("Good questions", "Before you call,\nhave a look", { ground: "accent", w: 7, size: 56 }),
      at("contactButton", { channel: "call", phone: "+10000000000", label: "Call us", fullWidth: true }, 2, 5, 4, 1, { motion: fade(120) }),
      at("accordion", { items: [{ title: "How fast can you be here?", text: "Usually within the hour, day and night." }, { title: "What does a call-out cost?", text: "€45, and nothing if we can't help." }, { title: "Do you give a guarantee?", text: "Two years on parts and labour." }, { title: "Do you take cards?", text: "Yes, on the spot, or by invoice." }], single: true, openFirst: true }, 10, 2, 8, 7, { motion: rise(100) }),
    ]), "Trades"),
  s("faq-person", "Answered by a person", "Questions next to the portrait of the person who answers them", () =>
    section(10, [
      photo("Portrait of the person who answers", 2, 2, 5, 6, { fx: fx("tone") }),
      at("text", t("**Mila answers**\nMonday to Friday, 9:00 to 17:00", "md"), 2, 8, 5, 1, { motion: fade(80) }),
      at("button", btn("Write to Mila", "#"), 2, 9, 4, 1, { motion: rise(120) }),
      at("heading", h("“Ask me anything. Really.”", "h2", { size: 56, weight: 500 }), 9, 2, 9, 2, { motion: rise() }),
      at("accordion", accordion(5), 9, 4, 9, 6, { motion: rise(100) }),
    ])),
];
