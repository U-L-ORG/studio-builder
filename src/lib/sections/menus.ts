import { band, btn, section } from "../templates/kit";
import { at, cta, fade, filtered, flow, fx, group, h, label, of, part, photo, priced, rise, spot, t, tiles, title, under, type LibrarySection } from "./parts";

const kind = "Menus" as const;
const s = of(kind);

/** A dish as a card: picture on top, name and price on one line, what is in it below. */
const dishCard = (alt: string, name: string, price: string, about: string, col: number, w: number, delay: number) =>
  at("card", { padding: 16, gap: 8, hover: { lift: 6, ms: 240 } }, col, 5, w, 5, {
    motion: rise(delay),
    children: [
      part("image", { src: "", alt, fit: false, height: 260 }, 12),
      part("heading", h(name, "h3", { size: 22, weight: 600 }), 9),
      part("text", t(price, "md", { align: "end", weight: 600 }), 3),
      part("text", t(about, "sm"), 12),
    ],
  });

export const MENUS: LibrarySection[] = [
  s("menu-filter", "Menu with a filter", "Dishes on cards; visitors pick starters, mains, desserts or vegetarian", () =>
    section(15, [
      ...title("The kitchen", "What are you in the mood for?", { rows: 1, w: 16, align: "center", size: 52 }),
      tiles([["Burrata", "14", "Blood orange, chilli, mint", "Starters, Vegetarian"], ["Whole sea bream", "29", "Herbs, lemon, new potatoes", "Mains"], ["Lemon tart", "9", "Crème fraîche, thyme", "Desserts, Vegetarian"], ["Charred leeks", "11", "Hazelnut, brown butter", "Starters, Vegetarian"], ["Slow lamb shoulder", "32", "White beans, salsa verde", "Mains"], ["Dark chocolate mousse", "10", "Olive oil, sea salt", "Desserts"]].map(([a, p, about, c]) =>
        under(c, group([part("image", { src: "", alt: `${a}, seen from above`, fit: false, height: 240, ...fx("hoverzoom") }, 12), part("heading", h(a, "h3", { size: 22, weight: 600 }), 9), part("text", t(p, "md", { align: "end", weight: 600, color: "theme:text" }), 3), flow("text", t(about, "sm"))], 8))), 3, 2, 5, 16, 10, { tablet: 2, gap: 28, filter: filtered({ filterAlign: "center" }) }),
    ]), "Restaurant"),
  {
    id: "menu-classic",
    kind,
    label: "Two-column menu",
    hint: "Starters and mains side by side, with a centred title",
    build: () =>
      section(10, [
        ...title("Lunch and dinner", "Our menu", { rows: 1, size: 72, col: 2, w: 16, align: "center" }),
        at("heading", h("To start", "h3", { size: 30 }), 2, 5, 7, 1, { motion: rise() }),
        priced("Warm flatbread", "7", "Olive oil, rosemary, sea salt", 2, 6, 7),
        priced("Burrata", "14", "Blood orange, chilli, mint", 2, 7, 7, { delay: 60 }),
        priced("Charred leeks", "11", "Hazelnut, brown butter", 2, 8, 7, { delay: 120 }),
        priced("Soup of the day", "8", "Ask us what is in the pot", 2, 9, 7, { delay: 180 }),
        at("heading", h("Mains", "h3", { size: 30 }), 11, 5, 7, 1, { motion: rise(100) }),
        priced("Whole sea bream", "29", "Herbs, lemon, new potatoes", 11, 6, 7, { delay: 100 }),
        priced("Slow lamb shoulder", "32", "White beans, salsa verde", 11, 7, 7, { delay: 160 }),
        priced("Roasted squash", "21", "Labneh, dukkah, burnt honey", 11, 8, 7, { delay: 220 }),
        priced("Hand-rolled pasta", "19", "Tomato, basil, aged cheese", 11, 9, 7, { delay: 280 }),
      ]),
  },
  {
    id: "menu-photo",
    kind,
    label: "Dark menu with a picture",
    hint: "A picture to the page edge and tonight's dishes on a dark band",
    build: () =>
      band("theme:dark", 10, [
        photo("A signature dish, shot from above", 1, 1, 8, 10, { style: { radius: 0 } }),
        at("text", label("Tonight", "dark"), 10, 2, 8, 1, { motion: fade() }),
        at("heading", h("From the kitchen", "h2", { size: 60 }), 10, 3, 8, 1, { motion: rise() }),
        priced("Grilled octopus", "18", "Smoked paprika, potato, parsley", 10, 5, 8, { delay: 60 }),
        priced("Dry-aged ribeye", "38", "Bone marrow butter, watercress", 10, 6, 8, { delay: 120 }),
        priced("Wild mushroom risotto", "22", "Aged parmesan, thyme", 10, 7, 8, { delay: 180 }),
        priced("Dark chocolate tart", "10", "Sea salt, crème fraîche", 10, 8, 8, { delay: 240 }),
        at("button", btn("See the full menu", "#", "secondary"), 10, 9, 4, 1, { motion: rise(300) }),
      ]),
  },
  {
    id: "menu-cards",
    kind,
    label: "Dishes with pictures",
    hint: "Three favourites, each with a large picture and its price",
    build: () =>
      section(10, [
        ...title("Guest favourites", "What to order first", { rows: 1, w: 12 }),
        at("button", btn("Full menu", "#", "secondary"), 15, 3, 3, 1, { motion: fade(100) }),
        dishCard("Smash burger with melted cheese", "House burger", "15", "Dry-aged beef, pickles, brown butter bun", 2, 5, 0),
        dishCard("Bowl with grains and vegetables", "Green bowl", "13", "Grains, avocado, herbs, soft egg", 7, 6, 100),
        dishCard("Slice of cheesecake", "Baked cheesecake", "8", "Vanilla, sour cherry", 13, 5, 200),
      ]),
  },
  {
    id: "menu-tasting",
    kind,
    label: "Tasting menu",
    hint: "Centred courses with one price, for set menus and events",
    build: () => {
      const course = (name: string, about: string, row: number) =>
        at("stack", { gap: 2 }, 5, row, 10, 1, { motion: rise((row - 5) * 60), children: [flow("heading", h(name, "h3", { size: 28, weight: 500, align: "center" })), flow("text", t(about, "md", { align: "center" }))] });
      return band("theme:surface", 12, [
        ...title("Friday and Saturday", "Five courses", { rows: 1, size: 80, col: 2, w: 16, align: "center" }),
        at("divider", { thickness: 1 }, 9, 4, 2, 1),
        course("Oyster", "Cucumber, dill, horseradish", 5),
        course("Beetroot", "Smoked curd, walnut", 6),
        course("Turbot", "Champagne, sea herbs", 7),
        course("Duck", "Cherry, endive, pepper", 8),
        course("Honey", "Chamomile, buttermilk", 9),
        at("heading", h("€75 per person", "h3", { align: "center" }), 5, 10, 10, 1, { motion: fade() }),
        at("button", btn("Book a table", "#"), 8, 11, 4, 1, { motion: rise() }),
      ]);
    },
  },
  {
    id: "menu-three",
    kind,
    label: "Three short lists",
    hint: "Coffee, food and sweets in three columns, for cafés and bars",
    build: () => {
      const list = (name: string, items: [string, string][], col: number, w: number, delay: number) =>
        at("card", { padding: 28, gap: 14 }, col, 5, w, 4, {
          motion: rise(delay),
          children: [
            flow("heading", h(name, "h3")),
            flow("divider", { thickness: 1 }),
            ...items.flatMap(([n, p]) => [part("text", t(n, "md"), 9), part("text", t(p, "md", { align: "end", weight: 600 }), 3)]),
          ],
        });
      return section(9, [
        ...title("Open from seven", "Coffee, plates and cake", { rows: 1, w: 16 }),
        list("Coffee", [["Espresso", "2.2"], ["Flat white", "3.4"], ["Filter of the day", "3.0"], ["Cold brew", "3.8"], ["Hot chocolate", "3.6"]], 2, 5, 0),
        list("All-day plates", [["Eggs on sourdough", "8.5"], ["Avocado and feta", "9.0"], ["Granola and yoghurt", "6.5"], ["Grilled cheese", "7.5"], ["Soup and bread", "7.0"]], 7, 6, 100),
        list("Sweet things", [["Butter croissant", "2.6"], ["Cinnamon bun", "3.2"], ["Banana bread", "3.4"], ["Carrot cake", "4.2"], ["Cookie", "2.4"]], 13, 5, 200),
      ]);
    },
  },
  s("menu-tabs", "Menu in tabs", "Breakfast, lunch and dinner behind tabs, beside a tall picture", () =>
    band("theme:dark", 9, [
      photo("A full table from above", 2, 2, 7, 7, { fx: fx("slowzoom") }),
      ...title("All day", "What would\nyou like?", { ground: "dark", rows: 2, w: 8, col: 10, size: 64 }),
      at("tabs", { variant: "pills", items: [{ title: "Breakfast", text: "Eggs on sourdough **8.5**, granola with yoghurt **6.5**, buckwheat pancakes **9**, and the big plate for two **19**." }, { title: "Lunch", text: "Soup and bread **7**, grain bowl **13**, chicken sandwich **12**, and the dish of the day **14**." }, { title: "Dinner", text: "Whole sea bream **29**, slow lamb **32**, roasted squash **21**, and hand-rolled pasta **19**." }, { title: "Drinks", text: "House wine **5**, local beer **4**, homemade lemonade **4**, and coffee from **2.2**." }], }, 10, 5, 8, 3, { motion: rise(80) }),
    ])),
  s("menu-wine", "Wine list", "Wines by colour with grape, place and price, in a quiet two-column list", () =>
    band("theme:surface", 11, [
      ...title("The cellar", "Wine by the glass", { rows: 1, w: 16, size: 64 }),
      ...[["White", 2, [["Riesling, dry", "Slate hills, 2023", "6.5"], ["Pinot blanc", "Old vines, 2022", "7"], ["Orange blend", "Six weeks on skins", "8"]]], ["Red", 11, [["Pinot noir", "Light and cool, 2022", "7.5"], ["Blaufränkisch", "Pepper and cherry, 2021", "7"], ["Syrah", "Big and slow, 2020", "9"]]]].flatMap(([name, col, list], i) => [
        at("heading", h(name as string, "h3", { size: 34, weight: 500, italic: true }), col as number, 5, 7, 1, { motion: rise(i * 100) }),
        ...(list as [string, string, string][]).map(([a, b, p], k) => priced(a, p, b, col as number, 6 + k, 7, { delay: i * 100 + k * 60 })),
      ]),
      at("text", t("Bottles to take home from 14. Ask us, we love to talk about it.", "md", { align: "center" }), 2, 10, 16, 1, { motion: fade(100) }),
    ])),
  s("menu-gallery", "Dishes in pictures", "Six dishes with a picture, name and price, in two rows", () =>
    section(15, [
      ...title("The menu", "Eat with your eyes first", { rows: 1, w: 16, align: "center" }),
      tiles([["Tomato and burrata", "14"], ["Grilled octopus", "18"], ["Mushroom risotto", "22"], ["Dry-aged ribeye", "38"], ["Lemon tart", "9"], ["Chocolate and salt", "10"]].map(([a, p]) => group([flow("image", { src: "", alt: a, fit: false, height: 300, ...fx("hoverzoom") }), part("heading", h(a, "h3", { size: 23, weight: 600 }), 9), part("text", t(p, "lg", { align: "end", weight: 600, color: "theme:accent" }), 3)], 10)), 3, 2, 5, 16, 10, { gap: 24, tablet: 2 }),
    ])),
  s("menu-lunch", "Lunch this week", "One dish a day from Monday to Friday, with one price", () =>
    band("theme:accent", 8, [
      ...title("11:30 to 14:30", "Lunch this week", { ground: "accent", rows: 1, w: 10, size: 72 }),
      at("heading", h("€11.50", "h3", { size: 64, align: "end" }), 13, 2, 5, 2, { motion: fade(100) }),
      tiles([["Mon", "Lentil stew, yoghurt"], ["Tue", "Chicken, rice, herbs"], ["Wed", "Pasta with greens"], ["Thu", "Beef goulash, dumplings"], ["Fri", "Fish, potatoes, lemon"]].map(([d, x]) => group([flow("heading", h(d, "h3", { size: 34 })), flow("divider", { thickness: 1 }), flow("text", t(x, "lg"))], 14)), 5, 2, 5, 16, 3, { gap: 20, tablet: 3 }),
    ])),
  s("menu-special", "Dish of the day", "One dish with a very large picture, its price and what goes with it", () =>
    band("theme:dark", 10, [
      photo("The dish, close and from the side", 8, 1, 11, 10, { style: { radius: 0 }, fx: fx("slowzoom"), m: spot(1, 1, 6, 6) }),
      at("text", label("Today only", "dark"), 2, 2, 6, 1, { motion: fade(), m: spot(1, 8, 6, 1) }),
      at("heading", h("Duck, sour cherry, endive", "h2", { size: 64 }), 2, 3, 6, 4, { motion: rise(), m: spot(1, 9, 6, 1) }),
      at("text", t("Roasted on the bone. We suggest the Pinot noir with it.", "md"), 2, 7, 5, 1, { motion: rise(80), m: spot(1, 10, 6, 1) }),
      at("heading", h("€27", "h3", { size: 48, weight: 500 }), 2, 8, 2, 1, { motion: fade(120), m: spot(1, 11, 2, 1) }),
      at("button", cta("Save a plate", "dark"), 4, 8, 3, 1, { motion: rise(160), m: spot(3, 11, 4, 1) }),
    ])),
];
