import { at, band, btn, eyebrow, fade, flow, footer, h, img, nav, page, pageHero, quote, rise, section, settle, t, theme, titled, type SiteTemplate } from "./kit";

const PROMO = () =>
  band("theme:dark", 1, [at("text", t("Free shipping over $150 · 30-day home trial · Lifetime warranty", "sm", { align: "center", weight: 500 }), 2, 1, 16, 1)]);
const NAV = () => nav([["Shop", "/shop"], ["The pan", "/shop/everyday-pan"], ["Our story", "/story"]], ["Shop now", "/shop"]);
const FOOT = () =>
  footer(
    "Terra",
    [
      ["Shop", "Cookware · Knives\nGift cards · Bundles"],
      ["Help", "Shipping & returns\nCare guide · Warranty"],
      ["Join us", "10% off your first order\nhello@example.com"],
    ],
    "© Terra Cookware · Privacy · Terms",
    { cta: ["Cook like it matters.", "Shop the collection", "/shop"], weight: 400, size: 150 },
  );

/** A product tile: photo, name and price, and a shop link. */
const product = (name: string, line: string, price: string, col: number, row: number, w = 5, hgt = 5, delay = 0) => [
  at("image", img(`${name} on a plain linen background`, { radius: 12 }), col, row, w, hgt, { motion: settle(delay) }),
  titled(name, line, col, row + hgt, w - 1, 1, { delay: delay + 80 }),
  at("text", t(price, "md", { align: "end", weight: 600 }), col + w - 1, row + hgt, 1, 1, { motion: fade(delay + 80) }),
];

export const shop: SiteTemplate = {
  id: "shop",
  name: "Terra",
  kind: "Product shop",
  hint: "Calm, premium product brand with a shop grid, a product page and reviews.",
  theme: theme(
    "Terra",
    { background: "#faf8f4", surface: "#efeadf", text: "#1f1d18", muted: "#6e6a60", accent: "#4a5a2b", onAccent: "#ffffff", dark: "#1f1d18", onDark: "#f4f1ea" },
    "Fraunces",
    "Inter",
    16,
    12,
  ),
  pages: [
    {
      name: "Home",
      route: "/",
      build: () =>
        page(
          PROMO(),
          NAV(),
          section(10, [
            at("text", eyebrow("New · The Everyday Pan"), 2, 2, 6, 1, { motion: fade(0, true) }),
            at("heading", h("Your kitchen,\n_reimagined._", "h1", { size: 116, weight: 400 }), 2, 3, 9, 3, { motion: rise(100, true) }),
            at("text", t("Clay-fired ceramic cookware that heats evenly, cleans in seconds and lasts a lifetime. No coatings, no compromises.", "lg"), 2, 6, 6, 2, { motion: rise(200, true) }),
            at("button", btn("Shop cookware", "/shop"), 2, 8, 3, 1, { motion: rise(300, true) }),
            at("button", btn("Meet the pan", "/shop/everyday-pan", "secondary"), 5, 8, 3, 1, { motion: rise(350, true) }),
            at("image", img("The Everyday Pan on a stone counter in morning light", { radius: 16 }), 11, 2, 7, 8, { motion: settle(150, true) }),
          ]),
          band("theme:surface", 3, [
            at("text", t("★★★★★  4.9 from 12,000+ reviews", "md", { align: "center", weight: 600 }), 2, 2, 5, 1),
            at("text", t("Lifetime warranty", "md", { align: "center", weight: 600 }), 7, 2, 5, 1),
            at("text", t("30-day home trial", "md", { align: "center", weight: 600 }), 12, 2, 6, 1),
          ]),
          section(10, [
            at("heading", h("The collection", "h2", { size: 64, weight: 400 }), 2, 2, 8, 1, { motion: rise() }),
            at("button", btn("Shop all →", "/shop", "text", { underline: false }), 15, 2, 3, 1),
            ...product("The Everyday Pan", "26 cm · five colours", "$145", 2, 4),
            ...product("The Dutch Oven", "5.5 litre · lid included", "$220", 7, 4, 5, 5, 100),
            ...product("The Saucier", "2 litre · pour spout", "$120", 12, 4, 6, 5, 200),
          ]),
          section(10, [
            at("image", img("Hands lifting a pan from a wood-fired kiln", { radius: 16 }), 2, 2, 8, 8, { motion: settle() }),
            at("text", eyebrow("What's inside"), 11, 2, 5, 1, { motion: fade() }),
            at("heading", h("Made from clay,\nfired to last.", "h2", { size: 64, weight: 400 }), 11, 3, 7, 2, { motion: rise() }),
            at("text", t("Each piece is shaped by hand in a family workshop and fired twice at 1,200°C. The result is naturally non-stick, oven-safe to 260°C and free of PFAS, PFOA and lead.", "lg"), 11, 5, 6, 2, { motion: rise(100) }),
            at("button", btn("Our story", "/story", "secondary"), 11, 8, 3, 1),
          ]),
          section(9, [
            at("heading", h("Loved in 40,000 kitchens", "h2", { size: 56, weight: 400, align: "center" }), 3, 2, 14, 1, { motion: rise() }),
            ...[
              ["“The only pan I reach for. Eggs slide right off and it still looks new after a year.”", "Amira K. · The Everyday Pan"],
              ["“Heavy in the best way. Braises come out better than in my old cast iron.”", "Tom R. · The Dutch Oven"],
              ["“Beautiful enough to leave on the stove. Customer service was wonderful too.”", "Lena M. · The Saucier"],
            ].map(([q, who], i) =>
              at("card", { padding: 32, gap: 16, style: { bg: "theme:surface", radius: 16 } }, [2, 7, 12][i], 4, [5, 5, 6][i], 4, {
                motion: rise(i * 100),
                children: [flow("text", t("★★★★★", "md", { color: "theme:accent" })), flow("heading", h(q, "h4", { weight: 400 })), flow("text", t(who, "sm", { color: "theme:muted" }))],
              }),
            ),
          ]),
          section(6, [
            at("heading", h("Get 10% off your first order", "h2", { size: 48, weight: 400 }), 2, 2, 9, 2),
            at("text", t("Recipes, care tips and early access to new colours. One email a month.", "md"), 2, 4, 7, 1),
            at("popup", { opens: "click", label: "Join the list", variant: "primary", title: "Welcome to the kitchen", text: "Sign up and we'll send your 10% code straight away.", ctaLabel: "Sign up", ctaHref: "mailto:hello@example.com?subject=Join%20the%20list" }, 14, 3, 4, 1),
          ], { fullBleed: true, style: { bg: "theme:surface" } }),
          FOOT(),
        ),
    },
    {
      name: "Shop",
      route: "/shop",
      build: () =>
        page(
          PROMO(),
          NAV(),
          pageHero("Shop", "Cookware", "Six pieces that cover everything from a weekday omelette to a Sunday roast.", { size: 132, weight: 400 }),
          section(15, [
            ...product("The Everyday Pan", "26 cm", "$145", 2, 2),
            ...product("The Dutch Oven", "5.5 litre", "$220", 7, 2, 5, 5, 100),
            ...product("The Saucier", "2 litre", "$120", 12, 2, 6, 5, 200),
            ...product("The Wok", "32 cm", "$165", 2, 9),
            ...product("The Grill Pan", "28 cm", "$150", 7, 9, 5, 5, 100),
            ...product("The Full Set", "Five pieces · save $160", "$640", 12, 9, 6, 5, 200),
          ]),
          FOOT(),
        ),
    },
    {
      name: "The Everyday Pan",
      route: "/shop/everyday-pan",
      build: () =>
        page(
          PROMO(),
          NAV(),
          section(11, [
            at("carousel", { slides: [{ src: "", alt: "The Everyday Pan from above", caption: "" }, { src: "", alt: "Searing salmon in the pan", caption: "" }, { src: "", alt: "The five colours side by side", caption: "" }], height: 640, arrows: true, dots: true, style: { radius: 16 } }, 2, 2, 9, 9, { motion: settle(0, true) }),
            at("text", eyebrow("Best seller"), 12, 2, 5, 1, { motion: fade(0, true) }),
            at("heading", h("The Everyday Pan", "h1", { size: 64, weight: 400 }), 12, 3, 6, 1, { motion: rise(100, true) }),
            at("text", t("$145  ·  ★★★★★ 4.9 (6,214 reviews)", "lg", { weight: 600 }), 12, 4, 6, 1, { motion: rise(150, true) }),
            at("text", t("The one pan that does it all: sears, sautés, bakes and serves. Clay-fired ceramic heats evenly and releases food without any coating.", "md"), 12, 5, 6, 2, { motion: rise(200, true) }),
            at("button", btn("Add to cart", "#"), 12, 7, 6, 1, { motion: rise(250, true) }),
            at("accordion", { items: [{ title: "Materials", text: "Natural clay body, mineral glaze, stainless steel handle. Free of PFAS, PFOA and lead." }, { title: "Care", text: "Dishwasher safe, but a quick rinse is all it needs. Oven safe to 260°C." }, { title: "Shipping & returns", text: "Free shipping over $150. Try it for 30 days, return it free if it's not for you." }], single: true, openFirst: false }, 12, 8, 6, 3),
          ]),
          section(7, [...quote("“I've owned pans that cost three times as much. This is the one I'd save in a fire.”", "Chef Marco Ruiz", 2, { size: 44, italic: true })], { fullBleed: true, style: { bg: "theme:surface" } }),
          FOOT(),
        ),
    },
    {
      name: "Our story",
      route: "/story",
      build: () =>
        page(
          PROMO(),
          NAV(),
          pageHero("Our story", "Three generations\nof clay.", "Terra began in a small family workshop where cookware was always made the slow way. We just made it for more kitchens.", { size: 96, weight: 400, image: "The workshop with shelves of drying pans" }),
          band("theme:surface", 8, [
            titled("Made by hand", "Every piece is shaped and finished by a person, not a press.", 2, 2, 5, 2, { level: "h3", weight: 400, size: "md" }),
            titled("Fired twice", "1,200°C for strength, then again for the glaze.", 7, 2, 5, 2, { level: "h3", weight: 400, size: "md", delay: 100 }),
            titled("Built to last", "A lifetime warranty, because we'd rather you never replace it.", 12, 2, 5, 2, { level: "h3", weight: 400, size: "md", delay: 200 }),
            at("button", btn("Shop the collection", "/shop"), 2, 6, 4, 1),
          ]),
          FOOT(),
        ),
    },
  ],
};
