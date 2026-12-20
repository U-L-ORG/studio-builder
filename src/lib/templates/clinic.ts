import { at, band, btn, card, eyebrow, fade, footer, h, img, nav, page, pageHero, quote, rise, section, settle, stats, t, theme, titled, type SiteTemplate } from "./kit";

const NAV = () => nav([["Treatments", "/treatments"], ["Our team", "/team"], ["Visit", "/visit"]], ["Book online", "/visit"]);
const FOOT = () =>
  footer(
    "Alba Clinic",
    [
      ["Clinic", "27 Linden Avenue, 2nd floor\nStep-free access"],
      ["Hours", "Mon – Fri 8am – 7pm\nSat 9am – 2pm"],
      ["Contact", "care@example.com\n+1 000 000 0000"],
    ],
    "© Alba Clinic · Privacy · Patient terms",
    { cta: ["Feel at ease from the first visit.", "Book online", "/visit"], weight: 500, size: 120, bg: "theme:accent" },
  );

export const clinic: SiteTemplate = {
  id: "clinic",
  name: "Alba Clinic",
  kind: "Clinic",
  hint: "Calm, reassuring clinic site with treatments, team, reviews and booking.",
  theme: theme(
    "Alba Clinic",
    { background: "#f6f8f7", surface: "#e7eeeb", text: "#16302b", muted: "#5a6e69", accent: "#2f7a6c", onAccent: "#ffffff", dark: "#123029", onDark: "#eef5f2" },
    "DM Sans",
    "DM Sans",
    17,
    20,
  ),
  pages: [
    {
      name: "Home",
      route: "/",
      build: () =>
        page(
          NAV(),
          section(10, [
            at("text", eyebrow("Modern dentistry · Gentle care"), 2, 2, 7, 1, { motion: fade(0, true) }),
            at("heading", h("Healthy smiles,\nwithout the\nnerves.", "h1", { size: 104, weight: 500 }), 2, 3, 9, 4, { motion: rise(100, true) }),
            at("text", t("A calm, light-filled clinic where every appointment runs on time and nothing happens without your say-so.", "lg"), 2, 7, 6, 1, { motion: rise(200, true) }),
            at("button", btn("Book online", "/visit"), 2, 9, 3, 1, { motion: rise(300, true) }),
            at("button", btn("Our treatments", "/treatments", "secondary"), 5, 9, 3, 1, { motion: rise(350, true) }),
            at("image", img("Bright treatment room with plants and soft daylight", { radius: 32 }), 11, 2, 7, 8, { motion: settle(150, true) }),
          ]),
          band("theme:surface", 4, [...stats([["4.9★", "from 1,800 patient reviews"], ["15 min", "average wait, or less"], ["0%", "finance on treatment plans"], ["7", "days a week emergency line"]], 2, { size: 56, color: "theme:accent" })]),
          section(11, [
            at("text", eyebrow("Treatments"), 2, 2, 4, 1, { motion: fade() }),
            at("heading", h("Care for every stage", "h2", { size: 60, weight: 500 }), 2, 3, 9, 1, { motion: rise() }),
            at("button", btn("All treatments →", "/treatments", "text", { underline: false }), 14, 3, 4, 1),
            card("General", "Check-ups & hygiene", "Thorough, unhurried check-ups with digital X-rays and a hygienist who explains everything.", 2, 5, 5, 5, { radius: 24 }),
            card("Cosmetic", "Whitening & veneers", "Natural-looking results planned on a 3D preview before we begin.", 7, 5, 5, 5, { radius: 24 }, 100),
            card("Orthodontics", "Clear aligners", "Straighter teeth with nearly invisible aligners and fewer visits.", 12, 5, 6, 5, { radius: 24 }, 200),
          ]),
          section(10, [
            at("image", img("Dentist chatting with a relaxed patient", { radius: 32 }), 2, 2, 7, 7, { motion: settle() }),
            at("text", eyebrow("Nervous? You're not alone"), 10, 2, 6, 1, { motion: fade() }),
            at("heading", h("We go at your pace.", "h2", { size: 60, weight: 500 }), 10, 3, 8, 1, { motion: rise() }),
            at("text", t("Headphones, a blanket, a hand signal to pause at any time, and sedation if you'd like it. Most of our nervous patients say it's the first time they've looked forward to the dentist.", "lg"), 10, 4, 7, 3, { motion: rise(100) }),
            at("button", btn("Meet the team", "/team", "secondary"), 10, 8, 3, 1),
          ]),
          section(7, [...quote("“I hadn't been to a dentist in eight years. They made it easy, explained everything and never once made me feel judged.”", "— Sam, patient since 2024", 2, { size: 40, weight: 500 })]),
          FOOT(),
        ),
    },
    {
      name: "Treatments",
      route: "/treatments",
      build: () =>
        page(
          NAV(),
          pageHero("Treatments", "Everything,\nunder one roof.", "Clear prices before we start, and a written plan you can take home and think about.", { size: 104, weight: 500, image: "Close-up of modern dental tools laid out on a tray" }),
          section(9, [
            at("accordion", {
              items: [
                { title: "Check-up & clean · from $95", text: "Exam, digital X-rays, hygiene and a plan if anything needs doing." },
                { title: "Whitening · from $350", text: "In-clinic or take-home trays, with sensitivity care built in." },
                { title: "Clear aligners · from $2,900", text: "3D scan, preview of your results and check-ins every eight weeks." },
                { title: "Implants · from $2,400", text: "A permanent, natural-looking replacement for a missing tooth." },
                { title: "Emergency appointments", text: "Same-day slots kept free every morning. Call us first thing." },
              ],
              single: true,
              openFirst: true,
            }, 2, 2, 16, 7),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Our team",
      route: "/team",
      build: () =>
        page(
          NAV(),
          pageHero("Our team", "Friendly faces,\nexpert hands.", "Dentists, hygienists and a front desk team who will remember your name.", { size: 104, weight: 500 }),
          section(9, [
            ...[
              ["Dr. Elena Ruiz", "Clinical director"],
              ["Dr. Kwame Mensah", "Orthodontist"],
              ["Dr. Hana Sato", "Cosmetic dentist"],
              ["Priya Nair", "Hygienist"],
            ].flatMap(([name, role], i) => [
              at("image", img(`Portrait of ${name} smiling`, { radius: 24 }), 2 + i * 4, 2, 4, 5, { motion: settle(i * 100) }),
              titled(name, role, 2 + i * 4, 7, 4, 1, { delay: i * 100 + 80 }),
            ]),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Visit",
      route: "/visit",
      build: () =>
        page(
          NAV(),
          section(9, [
            at("text", eyebrow("Book & visit"), 2, 2, 5, 1, { motion: fade(0, true) }),
            at("heading", h("Book in\nunder a minute.", "h1", { size: 104, weight: 500 }), 2, 3, 9, 3, { motion: rise(100, true) }),
            at("text", t("New patients welcome. Choose a time online or give us a call and we'll find one that suits you.", "lg"), 2, 6, 7, 1, { motion: rise(200, true) }),
            at("button", btn("Book online", "https://example.com/booking"), 2, 8, 3, 1, { motion: rise(300, true) }),
            at("button", btn("Call the clinic", "tel:+10000000000", "secondary"), 5, 8, 4, 1, { motion: rise(350, true) }),
            card("Find us", "27 Linden Avenue", "2nd floor, lift and step-free access.\nParking on Elm Street.", 12, 3, 6, 4, { radius: 24 }, 200),
          ]),
          FOOT(),
        ),
    },
  ],
};
