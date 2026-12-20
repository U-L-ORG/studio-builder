import { at, band, btn, card, eyebrow, fade, flow, footer, h, img, nameRow, nav, page, pageHero, quote, rise, section, settle, stats, t, theme, titled, type SiteTemplate } from "./kit";

const NAV = () => nav([["Platform", "/platform"], ["Pricing", "/pricing"], ["Contact", "mailto:sales@example.com"]], ["Start free trial", "/pricing"]);
const FOOT = () =>
  footer(
    "Vaultline",
    [
      ["Product", "Platform · Pricing\nSecurity · Status"],
      ["Company", "About · Careers\nPress · Contact"],
      ["Trust", "SOC 2 Type II · ISO 27001\nGDPR · HIPAA ready"],
    ],
    "© Vaultline Inc. · Privacy · Terms",
    { cta: ["Got five minutes? See it work.", "Take the tour", "/platform"], weight: 700, size: 140, bg: "theme:surface" },
  );

/** A pricing plan as a card: name, price, line, features and a button. */
const plan = (name: string, price: string, line: string, features: string, col: number, featured = false, delay = 0) =>
  at("card", { padding: 36, gap: 14, style: { bg: featured ? "theme:accent" : "theme:surface", radius: 20, ...(featured ? {} : { borderWidth: 1, borderColor: "theme:muted" }) } }, col, 2, 5, 8, {
    motion: rise(delay),
    children: [
      flow("text", eyebrow(name, { color: featured ? "theme:onAccent" : "theme:accent" })),
      flow("heading", h(price, "h2", { size: 56, weight: 700 })),
      flow("text", t(line, "md")),
      flow("divider", { thickness: 1 }),
      flow("text", t(features, "sm", { lh: 2 })),
      flow("button", btn(featured ? "Start free trial" : "Talk to sales", "/pricing", featured ? "secondary" : "primary")),
    ],
  });

export const saas: SiteTemplate = {
  id: "saas",
  name: "Vaultline",
  kind: "B2B tech",
  hint: "Confident dark site for a software company: product pillars, proof, pricing and FAQ.",
  theme: theme(
    "Vaultline",
    { background: "#070b14", surface: "#0f1626", text: "#eef2ff", muted: "#93a0bd", accent: "#4f7cff", onAccent: "#ffffff", dark: "#03060c", onDark: "#eef2ff" },
    "Plus Jakarta Sans",
    "Inter",
    16,
    14,
  ),
  pages: [
    {
      name: "Home",
      route: "/",
      build: () =>
        page(
          NAV(),
          section(9, [
            at("text", eyebrow("The resilience cloud", { align: "center" }), 4, 2, 12, 1, { motion: fade(0, true) }),
            at("heading", h("Your data,\nunbreakable.", "h1", { size: 128, weight: 700, align: "center" }), 2, 3, 16, 3, { motion: rise(100, true) }),
            at("text", t("Back up, recover and defend everything your business runs on, from one platform. Your worst day is ours to handle.", "lg", { align: "center" }), 5, 6, 10, 1, { motion: rise(200, true) }),
            at("button", btn("Start free trial", "/pricing"), 6, 8, 3, 1, { motion: rise(300, true) }),
            at("button", btn("Take the tour", "/platform", "secondary"), 10, 8, 3, 1, { motion: rise(350, true) }),
          ]),
          section(10, [at("image", img("Product dashboard showing backups, threats and recovery status", { radius: 24, borderWidth: 1, borderColor: "theme:muted" }), 2, 1, 16, 9, { motion: settle(200, true) })]),
          section(4, [at("text", eyebrow("Trusted by 6,000+ teams", { align: "center", color: "theme:muted" }), 2, 2, 16, 1), ...nameRow(["NORTHSTAR", "HELIX", "MERIDIAN", "ARCLIGHT", "QUANTA", "OSPREY"], 3)]),
          section(11, [
            at("text", eyebrow("One platform"), 2, 2, 4, 1, { motion: fade() }),
            at("heading", h("Four kinds of resilience.\nNo silos, no drama.", "h2", { size: 60, weight: 700 }), 2, 3, 14, 2, { motion: rise() }),
            card("AI", "Recover", "Roll back any file, mailbox or database to a clean point in minutes.", 2, 6, 4, 5, { radius: 20 }),
            card("Identity", "Govern", "Protect user accounts and access, and undo changes nobody meant.", 6, 6, 4, 5, { radius: 20 }, 100),
            card("Cyber", "Defend", "Spot ransomware early and keep a copy attackers can't touch.", 10, 6, 4, 5, { radius: 20 }, 200),
            card("Data", "Accelerate", "Move faster with backups that also feed analytics and AI.", 14, 6, 4, 5, { radius: 20 }, 300),
          ]),
          band("theme:surface", 6, [
            ...stats([["4bn+", "backups a year"], ["$10m", "resilience guarantee"], ["+87", "net promoter score"], ["21", "cloud regions"]], 2, { size: 72, color: "theme:accent" }),
            at("text", t("Across all customers, 2026.", "sm", { color: "theme:muted" }), 2, 5, 10, 1),
          ]),
          section(10, [
            at("text", eyebrow("Recovery time"), 2, 2, 4, 1, { motion: fade() }),
            at("heading", h("Back online in minutes, not days.", "h2", { size: 56, weight: 700 }), 2, 3, 7, 2, { motion: rise() }),
            at("text", t("Average hours to restore a full environment after an incident, compared with traditional backup tools.", "md"), 2, 5, 6, 2, { motion: rise(100) }),
            at("button", btn("Calculate your savings", "/pricing", "secondary"), 2, 8, 4, 1),
            at("chart", { chartType: "bar", title: "", data: [{ label: "Legacy tools", value: 72 }, { label: "Cloud backup", value: 24 }, { label: "Vaultline", value: 2 }], suffix: "h", showValues: true, height: 360 }, 10, 2, 8, 7, { motion: rise(150) }),
          ]),
          section(8, [...quote("“We restored 40 terabytes after a ransomware attack before lunch. Our board still talks about it.”", "Dana Okafor — CISO, Meridian Health", 2, { size: 44, weight: 600 })], { fullBleed: true }),
          section(9, [
            at("text", eyebrow("Built for every team"), 2, 2, 5, 1),
            at("heading", h("One platform, three happy teams.", "h2", { size: 56, weight: 700 }), 2, 3, 8, 2),
            at("tabs", { items: [{ title: "IT", text: "Set policies once and forget them. Backups run on their own and report only when something needs you." }, { title: "Security", text: "Immutable copies, anomaly alerts and a clean-room restore when the worst happens." }, { title: "Compliance", text: "Retention rules, legal hold and audit reports that are ready before anyone asks." }], variant: "pills" }, 11, 3, 7, 4),
          ]),
          FOOT(),
        ),
    },
    {
      name: "Platform",
      route: "/platform",
      build: () =>
        page(
          NAV(),
          pageHero("Platform", "Everything\nyour business runs on.", "SaaS apps, endpoints, cloud workloads and databases, protected by one console and one bill.", { size: 104, weight: 700 }),
          section(10, [
            at("image", img("Console view: one timeline of every backup across apps", { radius: 20 }), 2, 2, 9, 7, { motion: settle() }),
            titled("Simplicity", "No hardware, no agents to babysit. Live in an afternoon.", 12, 2, 6, 2, { level: "h3", size: "md" }),
            titled("Security", "Zero-trust by design, with an air-gapped copy of every backup.", 12, 4, 6, 2, { level: "h3", size: "md", delay: 100 }),
            titled("Savings", "Pay for what you protect. Customers cut costs by 40% on average.", 12, 6, 6, 2, { level: "h3", size: "md", delay: 200 }),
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
          pageHero("Pricing", "Simple plans.\nSerious protection.", "Start free for 30 days. No credit card, no sales call unless you want one.", { size: 104, weight: 700 }),
          section(10, [
            plan("Team", "$4", "per user, per month", "Microsoft 365 & Google Workspace\nDaily backups\n30-day restore window", 2),
            plan("Business", "$9", "per user, per month", "Everything in Team\nEndpoints & cloud apps\nRansomware detection", 7, true, 100),
            plan("Enterprise", "Custom", "for large and regulated teams", "Everything in Business\nDedicated region\n$10m guarantee", 12, false, 200),
          ]),
          section(9, [
            at("heading", h("Questions, answered.", "h2", { size: 56, weight: 700 }), 2, 2, 6, 2),
            at("accordion", { items: [{ title: "How long does setup take?", text: "Most teams are protected the same day. Connect your apps, pick a policy and you're done." }, { title: "Where is my data stored?", text: "In the region you choose, encrypted at rest and in transit, with keys you can manage." }, { title: "Can I cancel any time?", text: "Yes. Monthly plans can be cancelled from the console, and we'll help you export." }, { title: "Do you offer discounts?", text: "Yes, for non-profits, schools and annual plans. Ask our team." }], single: true, openFirst: true }, 9, 2, 9, 6),
          ]),
          FOOT(),
        ),
    },
  ],
};
