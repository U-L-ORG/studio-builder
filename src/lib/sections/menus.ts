import { band, btn, section } from "../templates/kit";
import { at, fade, flow, h, label, part, photo, priced, rise, t, title, type LibrarySection } from "./parts";

const kind = "Menus" as const;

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
];
