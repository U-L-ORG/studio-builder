import { at, band, btn, card, eyebrow, fade, flow, footer, h, img, nav, page, pageHero, quote, rise, section, settle, stats, t, theme, type SiteTemplate } from "./kit";

const NAV = () => nav([["Classes", "/classes"], ["Pricing", "/pricing"], ["Contact", "mailto:hello@example.com"]], ["Book a class", "/classes"]);
const FOOT = () =>
  footer(
    "PULSE",
    [
      ["Studio", "88 Mill Street\nOpen daily 6am – 10pm"],
      ["Contact", "hello@example.com\n+1 000 000 0000"],
      ["Follow", "Instagram · TikTok\nStrava club"],
    ],
    "© Pulse Studio",
    { cta: ["First class is on us.", "Claim your free class", "/pricing"], weight: 800, size: 160, bg: "theme:dark" },
  );

const tier = (name: string, price: string, per: string, perks: string, col: number, featured = false, delay = 0) =>
  at("card", { padding: 36, gap: 14, style: { bg: featured ? "theme:accent" : "theme:surface", radius: 28 } }, col, 2, 5, 7, {
    motion: rise(delay),
    children: [
      flow("text", eyebrow(name, { color: featured ? "theme:onAccent" : "theme:accent" })),
      flow("heading", h(price, "h2", { size: 72, weight: 800 })),
      flow("text", t(per, "sm")),
      flow("text", t(perks, "md", { lh: 1.9 })),
      flow("button", btn("Join now", "/pricing", featured ? "secondary" : "primary")),
    ],
  });

export const fitness: SiteTemplate = {
  id: "fitness",
  name: "Pulse",
  kind: "Fitness",
  hint: "High-energy gym or studio site with classes by day, memberships and coaches.",
  theme: theme(
    "PULSE",
    { background: "#f4f4ef", surface: "#e6e6de", text: "#0d0d0d", muted: "#5f5f58", accent: "#3a2cff", onAccent: "#ffffff", dark: "#0d0d0d", onDark: "#f4f4ef" },
    "Outfit",
    "Outfit",
    17,
    24,
  ),
  pages: [
    {
      name: "Home",
      route: "/",
      build: () =>
        page(
          NAV(),
          section(10, [
            at("text", eyebrow("Strength · Ride · Box · Flow"), 2, 2, 8, 1, { motion: fade(0, true) }),
            at("heading", h("Sweat now.\nGlow later.", "h1", { size: 168, weight: 800, caps: true }), 2, 3, 16, 4, { motion: rise(100, true) }),
            at("text", t("45-minute classes led by coaches who know your name. Every level welcome, no egos allowed.", "lg"), 2, 7, 6, 2, { motion: rise(250, true) }),
            at("button", btn("Book a free class", "/pricing"), 10, 7, 4, 1, { motion: rise(350, true) }),
            at("button", btn("See the timetable", "/classes", "secondary"), 14, 7, 4, 1, { motion: rise(400, true) }),
          ]),
          section(9, [
            at("image", img("A packed ride class under blue lights", { radius: 28 }), 2, 1, 10, 8, { motion: settle() }),
            at("image", img("Coach spotting a deadlift", { radius: 28 }), 12, 1, 6, 4, { motion: settle(120) }),
            at("image", img("Boxing gloves hitting pads", { radius: 28 }), 12, 5, 6, 4, { motion: settle(240) }),
          ]),
          section(5, [...stats([["40+", "classes a week"], ["12", "expert coaches"], ["4.9★", "on 2,300 reviews"], ["6am", "first class daily"]], 2, { size: 80 })]),
          band("theme:dark", 10, [
            at("text", eyebrow("Classes"), 2, 2, 4, 1),
            at("heading", h("Find your thing", "h2", { size: 80, weight: 800, caps: true }), 2, 3, 10, 1, { motion: rise() }),
            card("Strength", "Lift", "Barbells, kettlebells and coaching on form.", 2, 5, 4, 4, { radius: 28, color: "theme:text" }),
            card("Cardio", "Ride", "Rhythm rides in the dark with a big sound system.", 6, 5, 4, 4, { radius: 28, color: "theme:text" }, 100),
            card("Combat", "Box", "Pads, bags and footwork. Stress leaves the building.", 10, 5, 4, 4, { radius: 28, color: "theme:text" }, 200),
            card("Recovery", "Flow", "Mobility and yoga to undo the week.", 14, 5, 4, 4, { radius: 28, bg: "theme:accent" }, 300),
          ]),
          section(7, [...quote("“I've tried every gym in town. Pulse is the first one I actually miss when I'm away.”", "— Jordan, member since 2023", 2, { size: 48, weight: 600 })]),
          FOOT(),
        ),
    },
    {
      name: "Classes",
      route: "/classes",
      build: () =>
        page(
          NAV(),
          pageHero("Timetable", "This week", "Book up to seven days ahead in the app. Late cancellations free up a spot for someone else.", { size: 152, weight: 800, caps: true }),
          section(8, [
            at("tabs", {
              items: [
                { title: "Mon", text: "06:30 Ride · 07:30 Lift · 12:15 Box · 18:00 Lift · 19:00 Flow" },
                { title: "Tue", text: "06:30 Box · 07:30 Ride · 12:15 Flow · 18:00 Ride · 19:00 Box" },
                { title: "Wed", text: "06:30 Lift · 07:30 Flow · 12:15 Ride · 18:00 Box · 19:00 Lift" },
                { title: "Thu", text: "06:30 Ride · 07:30 Box · 12:15 Lift · 18:00 Flow · 19:00 Ride" },
                { title: "Fri", text: "06:30 Lift · 07:30 Ride · 12:15 Box · 17:30 Party ride" },
                { title: "Weekend", text: "Sat 09:00 Lift · 10:00 Ride · 11:00 Box\nSun 10:00 Flow · 11:00 Ride" },
              ],
              variant: "pills",
            }, 2, 2, 16, 5),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Pricing",
      route: "/pricing",
      build: () =>
        page(
          NAV(),
          pageHero("Memberships", "Pick your pace", "No joining fee. Pause or cancel any time from the app.", { size: 140, weight: 800, caps: true }),
          section(10, [
            tier("Drop in", "$28", "one class", "Any class\nTowel & shower\nValid 30 days", 2),
            tier("Unlimited", "$149", "per month", "Every class, every day\nBring a friend monthly\nApp booking 7 days ahead", 7, true, 100),
            tier("Ten pack", "$220", "ten classes", "Share with a partner\nValid 6 months\nFree mat rental", 12, false, 200),
          ]),
          FOOT(),
        ),
    },
  ],
};
