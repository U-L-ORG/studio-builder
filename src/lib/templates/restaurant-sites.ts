import { palette, template, type Item } from "./design";
import type { SiteTemplate } from "./kit";
import { restaurant } from "./restaurant";

const MAIL = "hello@example.com";
const PHONE = "+00 000 000 000";
const MAPS = "https://maps.google.com";
/** Opening hours by day, Monday first. */
const daily = (from: string, to: string, closed: number[] = []): [string, string][][] => Array.from({ length: 7 }, (_, d) => (closed.includes(d) ? [] : [[from, to]]));

const ramen = template(
  {
    id: "ramen",
    name: "Kaze Ramen",
    kind: "Ramen bar",
    hint: "One steaming bowl in front of a giant word, in broth yellow and chilli red.",
    theme: palette("Kaze Ramen", ["#fff3d6", "#ffe4ab", "#2a120c", "#7a5140", "#c22a14", "#ffffff", "#2a120c", "#fff3d6"], ["Anton", "Work Sans"], { size: 17, radius: 12, extra: { broth: "#f2b233", nori: "#2f4a3a", egg: "#ffcf6b" } }),
    look: { weight: 400, caps: true, label: "tag", move: "rise", picture: "unzoom", button: 99, tones: ["swatch:broth", "swatch:nori", "swatch:egg"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Menu", "/menu"], ["Our broth", "/broth"], ["Find us", "/visit"]], ["Order", "/menu"], { pin: true }),
    footer: () => foot.giant("Slurp", [["Bar", "Torstrasse 88\nBerlin"], ["Open", "Every day\n12 to 23"], ["Line", "No bookings\nIt moves fast"]], "© Kaze Ramen", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.product({ l: "Ramen bar", h: "Kaze Ramen", word: "Eighteen hours", t: "That's how long the broth has been on. Come in, it's ready now.", b: ["See the menu", "/menu"], left: ["Tonkotsu", "Pork broth, thin noodles, black garlic."], right: ["€13.50", "with an egg. Always take the egg."], pics: ["Bowl of ramen from above with steam"] }),
        part.strip(["Slurp loudly", "Drink the broth", "Leave happy"], { bg: "theme:dark", size: 60 }),
        part.grid({ h: "The five bowls", go: ["Whole menu →", "/menu"], items: [["Tonkotsu", "Pork, black garlic", "€13.50"], ["Shoyu", "Chicken, soy, yuzu", "€12.50"], ["Miso corn", "Butter, corn, chilli", "€13"], ["Green", "Kale broth, tofu", "€12"], ["Tantan", "Sesame, minced pork", "€14"], ["Cold one", "Summer only", "€12"]], cols: 3 }),
        part.split({ l: "The broth", h: "Bones, water,\npatience", t: "We start at four in the afternoon and turn it off at ten the next morning. Someone sleeps next to it. It's usually Kenji.", b: ["How we make it", "/broth"], pic: "Huge steel pot with a ladle", bg: "swatch:broth", flip: true }),
        part.quote({ h: "“I don't speak while I eat here. Nobody does. It's lovely.”", who: "Regular, seat 4", max: 64 }),
      ]],
      ["Menu", "/menu", () => [intro.plain("Menu", "Eat this", "Short on purpose. Tell us about allergies before the noodles go in.", { max: 260 }), part.prices({ h: "From the pot", groups: [["Ramen", [["Tonkotsu", "€13.50", "Pork broth, chashu, black garlic, spring onion"], ["Shoyu", "€12.50", "Chicken broth, soy, bamboo, yuzu"], ["Miso corn", "€13", "Miso, sweetcorn, butter, chilli oil"], ["Green", "€12", "Kale broth, smoked tofu, all vegan"]]], ["On the side", [["Gyoza, five", "€6.50", "Pork or cabbage"], ["Karaage", "€7", "Chicken thigh, lemon, mayo"], ["Pickles", "€4", "Whatever's in the jar"]]], ["To drink", [["Cold beer", "€4.50", ""], ["Yuzu soda", "€4", "Made here"], ["Sake, 10 cl", "€6", "Ask which one"]]], ["Extras", [["Egg", "€2", "Soft, soaked overnight"], ["More noodles", "€1.50", "Shout 'kaedama'"]]]] })]],
      ["Our broth", "/broth", () => [intro.center("Our broth", "Eighteen\nhours", "Nothing secret about it, just very few shortcuts."), part.story([["16:00", "Forty kilos of bones go into cold water. The windows go open."], ["20:00", "It boils, hard. This is what makes it creamy."], ["02:00", "Kenji skims, stirs and reads detective novels."], ["10:00", "We strain it twice. Then we taste it, all of us, in silence."]], { bg: "swatch:egg", side: true }), part.stats([["40 kg", "of bones a day"], ["320", "bowls"], ["1", "folding bed"]])]],
      ["Find us", "/visit", () => [part.visit({ l: "Find us", h: "Look for\nthe steam", address: "Torstrasse, Berlin, Germany", t: "Torstrasse 88. No bookings, sixteen seats, about twenty minutes of waiting on Fridays.", b: ["Get directions", MAPS], hours: daily("12:00", "23:00") }), part.wide("Narrow bar with sixteen stools and lanterns", 8)]],
    ],
  }),
);

const pizzeria = template(
  {
    id: "pizzeria",
    name: "Forno Gigi",
    kind: "Pizzeria",
    hint: "Tomato, basil and flour, with a headline that walks across the page.",
    theme: palette("Forno Gigi", ["#fffaf0", "#f7ead2", "#33211a", "#75594b", "#c9301c", "#ffffff", "#33211a", "#fffaf0"], ["DM Serif Display", "Outfit"], { size: 18, radius: 10, extra: { basil: "#5d8a4a", crust: "#e2a968", tomato: "#e8604a" } }),
    look: { weight: 400, label: "plain", move: "slide", picture: "hoverzoom", button: 8, tones: ["swatch:tomato", "swatch:crust", "swatch:basil"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Pizza", "/menu"], ["Family", "/family"], ["Visit", "/visit"]], ["Book", "/visit"]),
    footer: () => foot.invite("Table for\nfour?", ["Book a table", "/visit"], [["Address", "Via Pre 21\nGenoa"], ["Kitchen", "Tue to Sun\n18 to 23"], ["Call Gigi", PHONE]], "© Forno Gigi. Pineapple on request, quietly.", { bg: "swatch:basil" }),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Pizzeria since 1978", h: "Flour,\nwater,\nmy mother", t: "Slow dough, a wood oven and recipes nobody's allowed to change.", b: ["Book a table", "/visit"], pics: ["Pizza coming out of a wood oven", "Basil in a tomato tin"] }),
        part.feature({ l: "Tonight", h: "Everyone orders these", pic: "Margherita with blistered crust, half eaten", items: [["Margherita", "Tomato, fior di latte, basil", "€8"], ["Gigi", "Anchovy, olives, capers", "€10"], ["Quattro mani", "Four cheeses, honey", "€12"], ["Nonna", "Potato, rosemary, lard", "€11"]], b: ["Whole menu", "/menu"] }),
        part.statement({ l: "The rule", h: "Dough rests for two days. If we run out, we close. My mother says that's how you know it's good.", bg: "swatch:crust", max: 56 }),
        part.mosaic({ pics: ["Hands stretching dough", "Oven fire", "Red checked tablecloth", "Gigi shouting", "Children with tomato faces"] }),
        part.quotes({ items: [["We drove from Milan. We'd do it again tomorrow.", "Franca and Ugo"], ["He told me I was holding it wrong. He was right.", "Sebastian, Germany"], ["I proposed here. She said yes after the tiramisù.", "Davide"]] }),
      ]],
      ["Pizza", "/menu", () => [intro.beside("Menu", "Pizza", "One size. Yours. Sharing is allowed but not encouraged.", { max: 220 }), part.prices({ h: "From the oven", groups: [["Red", [["Marinara", "€6.50", "Tomato, garlic, oregano"], ["Margherita", "€8", "Tomato, fior di latte, basil"], ["Gigi", "€10", "Anchovy, olives, capers"], ["Diavola", "€10.50", "Spicy salami, chilli honey"]]], ["White", [["Quattro mani", "€12", "Four cheeses, honey"], ["Nonna", "€11", "Potato, rosemary, lard"], ["Bosco", "€12.50", "Mushrooms, thyme"]]], ["After", [["Tiramisù", "€6", "Made at noon"], ["Lemon ice", "€4", ""]]], ["Wine", [["House red, litre", "€14", "It's good, trust us"], ["House white, litre", "€14", ""]]]] })]],
      ["Family", "/family", () => [intro.picture("Family", "Three\ngenerations,\none oven", "Teresa built it, Gigi runs it, Sofia wants an Instagram account. We're discussing it.", "Three generations in aprons before an oven"), part.timeline({ h: "Since then", items: [["1978", "Teresa opens", "Four tables and a borrowed oven."], ["1996", "Gigi takes over", "He changes one recipe. He changes it back."], ["2019", "A bigger room", "Same oven, carried in pieces."], ["Today", "Sofia's dough", "It's better. Nobody tells Gigi."]] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Come\nhungry", address: "Via Pre, Genoa, Italy", t: `Call ${PHONE} for a table. If we don't answer, the oven's busy.`, b: ["Write instead", `mailto:${MAIL}`], hours: daily("18:00", "23:00", [0]) })]],
    ],
  }),
);

const omakase = template(
  {
    id: "omakase",
    name: "Hoshi",
    kind: "Sushi counter",
    hint: "Black lacquer and cedar: two tall pictures, few words, twelve courses told on scroll.",
    theme: palette("Hoshi", ["#141311", "#211f1b", "#efe8da", "#aca290", "#d6ae78", "#141311", "#0b0a09", "#efe8da"], ["Marcellus", "Work Sans"], { size: 16, extra: { cedar: "#9c6b42", stone: "#4a4740", rice: "#e6dcc6" } }),
    look: { weight: 400, label: "caps", move: "blur", picture: "slowzoom", headline: "focus", button: 0, tones: ["swatch:stone", "swatch:cedar", "swatch:rice"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["The counter", "/counter"], ["Evening", "/evening"], ["Reserve", "/reserve"]], { size: 48 }),
    footer: () => foot.small([["The counter", "/counter"], ["Evening", "/evening"], ["Reserve", "/reserve"]], "© Hoshi. Eight seats, two seatings.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.triptych({ l: "Omakase", h: "Eight seats,\none chef", t: "Fourteen courses from this morning's market. You sit, he decides.", b: ["Reserve a seat", "/reserve"], pics: ["Chef's hands shaping rice", "Tuna on black slate"], max: 96 }),
        part.manifesto({ h: "Eat each piece within ten seconds. It took all day to get to you.", max: 64 }),
        part.story([["Morning", "The market at five. If the mackerel isn't perfect, there's no mackerel."], ["Noon", "Rice is washed seven times and cooked in small pots, one per seating."], ["Evening", "The door opens at six. Nobody hurries after that."]], { bg: "theme:surface", left: true }),
        part.wide("Long cedar counter with eight places set", 10),
        part.quote({ h: "“I've forgotten what I paid. I still remember the third piece.”", who: "Guest, November" }),
      ]],
      ["The counter", "/counter", () => [intro.picture("The counter", "Kenta\nHoshino", "Fifteen years in Tokyo, five in Copenhagen, one counter of his own. He'll talk if you do.", "Portrait of the chef in white, half smile"), part.columns({ items: [["Rice", "From one farm in Niigata, aged a year."], ["Fish", "Line-caught, mostly from the North Sea."], ["Wood", "A single cedar plank, sanded every night."]] }), part.wall({ pics: ["Knife on wet stone", "Sea urchin", "Steam from rice", "Sake cups", "Grated wasabi", "Empty stool"], edge: true })]],
      ["Evening", "/evening", () => [intro.center("The evening", "Fourteen\ncourses", "It changes daily. This is roughly how it goes."), part.specs({ h: "Tonight,\nperhaps", items: [["To begin", "Broth, oyster, pickled plum"], ["Seven pieces", "From light to rich, tuna last"], ["Warm", "Grilled collar, steamed egg"], ["Hand roll", "Passed across the counter"], ["To end", "Melon, green tea"], ["Price", "€165, sake pairing €80"]] })]],
      ["Reserve", "/reserve", () => [part.contact({ l: "Reserve", h: "A seat for\nyou", t: "We open the book on the first of each month for the month after. Write to us with your date and anything you don't eat.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Seatings", "18:00 and 20:45\nWed to Sat"], ["Address", "Vesterbrogade 60\nCopenhagen"], ["Please", "No perfume\nPhones off"]], max: 130 })]],
    ],
  }),
);

const steakhouse = template(
  {
    id: "steakhouse",
    name: "Oak & Iron",
    kind: "Steakhouse",
    hint: "Smoke and embers behind a full dark first screen, with cuts, weights and prices.",
    theme: palette("Oak & Iron", ["#1a1412", "#2a201c", "#f3e7da", "#bba595", "#e0813c", "#1a1412", "#0f0b09", "#f3e7da"], ["Oswald", "Work Sans"], { size: 17, extra: { ember: "#7c2f16", oak: "#6b4a33", smoke: "#4b443f" } }),
    look: { weight: 600, caps: true, label: "dash", move: "rise", picture: "slowzoom", button: 0, tones: ["swatch:ember", "swatch:oak", "swatch:smoke"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Cuts", "/cuts"], ["The fire", "/fire"], ["Private room", "/private"]], ["Book a table", "/book"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("Oak & Iron", [["Address", "Quai des Bouchers 4\nStrasbourg"], ["Kitchen", "Tue to Sat\n18 to 22:30"], ["Call", PHONE]], "© Oak & Iron", { bg: "swatch:ember" }),
    pages: [
      ["Home", "/", () => [
        hero.photo({ l: "Steakhouse and wood grill", h: "Meat, salt,\nfire", t: "Dry-aged beef from three farms, cooked over oak in front of you.", b: ["Book a table", "/book"], facts: [["45 days", "dry-aged"], ["800 °C", "at the grate"], ["3 farms", "all within 90 km"]], rows: 12, fx: { bg: { id: "dust" } }, max: 210 }),
        part.rows({ h: "Tonight's cuts", items: [["Ribeye", "400 g, on the bone", "€46"], ["Hanger", "250 g, for people who know", "€29"], ["Côte de bœuf", "1.1 kg, for two brave ones", "€98"]], href: "/cuts" }),
        part.split({ l: "The fire", h: "No gas.\nNo timer.", t: "Marc has cooked on this grill for eleven years. He listens to it. We've stopped asking.", b: ["Meet the fire", "/fire"], pic: "Cook turning a steak over open flames", bg: "theme:surface", edge: true, flip: true, height: 10 }),
        part.cards({ h: "Also worth it", items: [["Side", "Bone marrow", "With toast and too much parsley."], ["Side", "Burnt cabbage", "Our vegetarian friends drive here for it."], ["Glass", "A red with shoulders", "Forty bottles under €40."]], fills: ["swatch:oak", "theme:accent", "theme:surface"] }),
      ]],
      ["Cuts", "/cuts", () => [intro.plain("Cuts", "Pick your\ncut", "Weights are raw. Ask for medium rare unless you have a good reason."), part.prices({ h: "On the board", groups: [["Beef", [["Hanger", "€29", "250 g"], ["Ribeye", "€46", "400 g, on the bone"], ["Fillet", "€42", "200 g"], ["Côte de bœuf", "€98", "1.1 kg, for two"]]], ["Not beef", [["Pork chop", "€24", "Apple mustard"], ["Whole trout", "€26", "Brown butter"], ["Burnt cabbage", "€17", "Hazelnut, sour cream"]]], ["Sides, all €6", [["Chips in beef fat", "€6", ""], ["Bone marrow", "€6", ""], ["Green salad", "€6", "For balance"]]]] })]],
      ["The fire", "/fire", () => [intro.beside("The fire", "Oak only", "Split in winter, dried for two summers, burned in one evening."), part.stats([["11", "years, same grill"], ["2 t", "of oak a month"], ["4 min", "each side"]], { size: 130 }), part.wide("Embers and a cast-iron grate, very close", 9)]],
      ["Private room", "/private", () => [intro.picture("Private room", "The room at\nthe back", "One long table for eight to eighteen. A door that closes. Your own cook.", "Long dark table with candles"), part.tiers({ items: [["Lunch", "€55", "per person", ["Three courses", "Until 16:00"]], ["Dinner", "€85", "per person", ["Four courses", "Carving at the table"], true], ["Whole animal", "€120", "per person", ["Six courses", "Order a week ahead"]]], b: ["Ask for a date", `mailto:${MAIL}`] })]],
      ["Book", "/book", () => [part.visit({ l: "Book", h: "Sit by\nthe fire", address: "Quai des Bateliers, Strasbourg, France", t: `Call ${PHONE} or write. The six seats at the grill are the best ones.`, b: ["Write to us", `mailto:${MAIL}`], hours: daily("18:00", "22:30", [0, 6]) })]],
    ],
  }),
);

const bakery = template(
  {
    id: "bakery",
    name: "Crumb & Co.",
    kind: "Bakery",
    hint: "Butter, flour and blue stripes with staggered pictures and what's in the oven right now.",
    theme: palette("Crumb & Co.", ["#fdf6e9", "#f6e6c8", "#2c3355", "#666a86", "#2f4bb0", "#ffffff", "#2c3355", "#fdf6e9"], ["Fraunces", "Figtree"], { size: 18, radius: 18, extra: { butter: "#f8d77e", crust: "#d99a57", milk: "#dfe6f7" } }),
    look: { weight: 600, label: "serif", move: "rise", picture: "unzoom", button: 99, corner: 18, tones: ["swatch:crust", "swatch:butter", "swatch:milk"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Country loaf", "Rye and wheat, 1 kg", "€6.20"], ["Butter croissant", "27 layers", "€2.60"], ["Cinnamon knot", "Weekends only", "€3.40"], ["Seeded rye", "Dense, dark, good", "€5.80"], ["Lemon tart", "Slice or whole", "€4.50"], ["Baguette", "Every two hours", "€2"]];
    return {
      nav: () => nav.bar([["Bread", "/bread"], ["Cakes", "/cakes"], ["Visit", "/visit"]], ["Order a cake", "/cakes"]),
      footer: () => foot.desk("Real bread since 2012. We close when it's gone.", [["Eat", "[Bread](/bread)\n[Cakes](/cakes)"], ["Come by", "[Visit](/visit)\nFrom 7 in the morning"]], "© Crumb & Co.", { bg: "swatch:butter" }),
      pages: [
        ["Home", "/", () => [
          hero.collage({ l: "Good morning", h: "Up since\ntwo, so you\ndon't have to be", t: "Sourdough, croissants and cakes with actual butter, baked behind the counter.", b: ["What we bake", "/bread"], b2: ["Order a cake", "/cakes"], pics: ["Baker with a tray of loaves", "Croissant torn in half", "Flour in the air"], max: 100 }),
          part.timeline({ h: "In the oven", bg: "theme:surface", items: [["7:00", "Croissants", "First tray. They're gone by eight."], ["9:00", "Country loaf", "Still too hot to slice. You'll do it anyway."], ["11:00", "Focaccia", "With whatever the market had."], ["15:00", "Baguettes, again", "For dinner. Or for the walk home."]] }),
          part.grid({ h: "The regulars", items: items.slice(0, 3), cols: 3, go: ["All bread →", "/bread"] }),
          part.split({ l: "Why it tastes like that", h: "Four things\nand time", t: "Flour, water, salt and a starter called Bertha, who's older than our oldest child. She rests for thirty hours. We don't.", pic: "Jar of bubbling starter with a name tag", bg: "swatch:milk" }),
          part.quote({ h: "“I moved flat to be closer. I told my wife it was the schools.”", who: "Peter, one baguette, daily", max: 60 }),
        ]],
        ["Bread", "/bread", () => [intro.center("Bread", "Every day", "Except Monday, when even Bertha rests."), part.grid({ items, cols: 3 }), part.facts(["Organic flour", "No additives", "Yesterday's bread, half price"], { bg: "swatch:milk" })]],
        ["Cakes", "/cakes", () => [intro.plain("Cakes", "For when bread\nwon't do", "Order two days ahead. Five if it has to look like a dinosaur."), part.cards({ items: [["From €32", "Lemon and almond", "Sharp, soft, good with fizz. Serves eight."], ["From €36", "Dark chocolate", "No flour, no regrets. Serves ten."], ["From €45", "Birthday", "Your idea, our nerves. Serves twelve."]], fills: ["swatch:butter", "theme:accent", "swatch:milk"], tall: 4 }), part.nudge({ h: "Order a cake", t: "Tell us how many people, what day and whose fault it is.", b: ["Write to us", `mailto:${MAIL}`] })]],
        ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Follow\nyour nose", address: "Zmaj Jovina, Novi Sad, Serbia", t: "Zmaj Jovina 12, blue door. Two tables outside, always taken by the same people.", hours: daily("07:00", "18:00", [0]) })]],
      ],
    };
  },
);

const cafe = template(
  {
    id: "cafe",
    name: "Slow Pour",
    kind: "Specialty café",
    hint: "Pale pink, espresso and a window seat: relaxed, with music and opening hours up front.",
    theme: palette("Slow Pour", ["#fbeeea", "#f4dcd4", "#33211f", "#785b56", "#8a3f31", "#ffffff", "#33211f", "#fbeeea"], ["Bricolage Grotesque", "Work Sans"], { size: 17, radius: 24, extra: { oat: "#e8d2b4", sage: "#b9c7ae", mocha: "#9b6b56" } }),
    look: { weight: 600, label: "dot", move: "fade", picture: "drift", button: 99, tones: ["swatch:mocha", "swatch:oat", "swatch:sage"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Coffee, toast\nand a window seat", [["Menu", "/menu"], ["Events", "/events"], ["Visit", "/visit"]]),
    footer: () => foot.giant("Slow Pour", [["Café", "Rua do Sol 7\nPorto"], ["Open", "Every day\n8 to 18"], ["Say hi", `${MAIL}\nInstagram`]], "Dogs welcome. Laptops until noon.", { bg: "swatch:sage" }),
    pages: [
      ["Home", "/", () => [
        hero.split({ l: "Open now, probably", h: "Sit down.\nIt's only\nTuesday.", t: "Filter coffee, thick toast and records on both sides. Nobody will ask you to move.", b: ["See the menu", "/menu"], b2: ["Find us", "/visit"], pics: ["Person reading in a sunny window seat"], height: 11 }),
        part.facts(["Coffee from three roasters", "Bread from next door", "Laptops until noon", "Dogs any time"], { bg: "swatch:oat" }),
        part.grid({ h: "Usually", items: [["Flat white", "Double, silky", "€3.20"], ["Eggs on toast", "Chilli butter", "€8"], ["Banana bread", "Grilled", "€4"], ["Batch brew", "Free refill", "€2.80"]], cols: 4, go: ["Menu →", "/menu"] }),
        part.split({ l: "Records", h: "You pick\nside B", t: "There are 400 records by the till. Choose one, hand it over, and we'll play it. Except the one with the pan pipes.", pic: "Record player on a wooden shelf", bg: "theme:surface", flip: true }),
        part.wall({ pics: ["Coffee in morning light", "Dog under a table", "Handwritten menu", "Two friends laughing", "Toast, close", "Plants in the window"] }),
      ]],
      ["Menu", "/menu", () => [intro.beside("Menu", "Small and\ngood", "Kitchen closes at three. Cake doesn't."), part.prices({ h: "What there is", groups: [["Coffee", [["Espresso", "€1.80", ""], ["Flat white", "€3.20", "Oat milk, same price"], ["Batch brew", "€2.80", "Free refill"], ["Pour over", "€4.50", "Takes five minutes. That's the idea."]]], ["Food", [["Eggs on toast", "€8", "Chilli butter, herbs"], ["Granola", "€6.50", "Yoghurt, whatever fruit is good"], ["Cheese toastie", "€7", "Three cheeses, one pickle"]]], ["Sweet", [["Banana bread", "€4", "Grilled, salted butter"], ["Cookie", "€2.50", "Warm at eleven"]]], ["Not coffee", [["Hot chocolate", "€3.80", ""], ["Lemonade", "€3.50", "Pink on Fridays"]]]] })]],
      ["Events", "/events", () => [intro.center("Events", "After six", "Now and then, we move the tables."), part.rows({ items: [["Listening night", "One album, start to finish", "Thu 5"], ["Beginner's cupping", "Taste six coffees, €12", "Sat 14"], ["Drawing club", "Bring a pencil", "Wed 25"]], href: "/visit" }), part.join({ h: "One message a month", t: "What's on, and when the new beans arrive.", b: "Tell me", bg: "swatch:oat" })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "The one with\nthe pink door", address: "Rua do Sol, Porto, Portugal", t: "Rua do Sol 7. The window seat can't be booked, only earned.", hours: daily("08:00", "18:00") })]],
    ],
  }),
);

const vegan = template(
  {
    id: "vegan",
    name: "Beet Street",
    kind: "Plant-based kitchen",
    hint: "Beetroot, carrot and kale as bold tiles, with bowls to build and a lot of energy.",
    theme: palette("Beet Street", ["#f6fbe9", "#e5f2c6", "#33102a", "#6d4a63", "#9c1c5c", "#ffffff", "#33102a", "#f6fbe9"], ["Unbounded", "Outfit"], { size: 17, radius: 30, extra: { carrot: "#ff9a4d", kale: "#8fc46a", chick: "#ffd96b" } }),
    look: { weight: 700, label: "plain", move: "rise", picture: "unzoom", button: 99, corner: 30, tones: ["swatch:carrot", "swatch:kale", "swatch:chick"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Menu", "/menu"], ["Office lunch", "/office"], ["Places", "/places"]], ["Order now", "/menu"], { bg: "swatch:kale", pin: true }),
    footer: () => foot.invite("Eat your\ncolours.", ["Order now", "/menu"], [["Kitchens", "Mitte\nKreuzberg\nHauptbahnhof"], ["Hours", "Every day\n11 to 21"], ["Talk", MAIL]], "© Beet Street. No animals were bothered."),
    pages: [
      ["Home", "/", () => [
        hero.bento({ l: "Plants, but loud", h: "Vegetables\nwith an\nattitude", t: "Bowls, wraps and one very serious burger. All plants, ready in four minutes.", b: ["Order now", "/menu"], fact: ["€9.90", "for any bowl, with bread"], note: ["Bring your own box", "Get a euro off and our eternal respect."], pics: ["Pink bowl with roasted beetroot", "Carrot, close and dramatic", "Wrap cut in half"], tiles: ["theme:accent", "swatch:carrot", "swatch:chick"], max: 74 }),
        part.cards({ h: "Pick a mood", items: [["Green", "The Good Cousin", "Kale, avocado, seeds, lemon."], ["Orange", "Hot Carrot", "Roasted carrot, harissa, chickpeas."], ["Pink", "Queen Beet", "Beetroot, walnut, dill, horseradish."]], fills: ["swatch:kale", "swatch:carrot", "theme:accent"], tall: 4, go: ["Menu →", "/menu"] }),
        part.strip(["Kale yes", "Beet it", "Lettuce begin"], { bg: "swatch:chick", size: 70 }),
        part.stats([["4 min", "from order to lunch"], ["31", "vegetables a week"], ["72%", "of guests aren't vegan"]]),
        part.quote({ h: "“I'm a butcher. I come on Wednesdays. Don't print my name.”", who: "A butcher", max: 56 }),
      ]],
      ["Menu", "/menu", () => [intro.plain("Menu", "Build or\nbe told", "Our bowls, or yours. Allergens are on the wall and online."), part.grid({ items: [["The Good Cousin", "Kale, avocado, seeds", "€9.90"], ["Hot Carrot", "Harissa, chickpeas", "€9.90"], ["Queen Beet", "Walnut, dill", "€9.90"], ["Big Bean Burger", "Smoky, messy", "€11.50"], ["Falafel wrap", "Pickles, tahini", "€8.50"], ["Sweet thing", "Date and cocoa", "€3.50"]], cols: 3 }), part.steps({ h: "Or build one", items: [["Base", "Rice, lentils or leaves."], ["Three veg", "Roasted, raw, pickled."], ["Crunch", "Seeds, nuts, onions."], ["Sauce", "Don't skip the sauce."]] })]],
      ["Office lunch", "/office", () => [intro.picture("Office lunch", "Feed the\nwhole floor", "From ten people up. Delivered by bike, warm, with names on the boxes.", "Bike courier with a tower of boxes"), part.tiers({ items: [["Snack", "€7", "per person", ["Wraps", "Fruit"]], ["Lunch", "€11", "per person", ["Bowls with names", "Bread", "Something sweet"], true], ["Feast", "€18", "per person", ["Buffet", "Two mains, five sides", "We clean up"]]], b: ["Ask for a date", `mailto:${MAIL}`] })]],
      ["Places", "/places", () => [intro.center("Places", "Three\nkitchens", "All with outdoor seats and a cargo bike."), part.listing({ items: [["Mitte", "The first one. Eleven seats and a line.", "Every day, 11 to 21", ["Directions", MAPS]], ["Kreuzberg", "The big one, with a garden.", "Every day, 11 to 22", ["Directions", MAPS]], ["Hauptbahnhof", "The fast one. Platform to bowl in six minutes.", "Every day, 7 to 21", ["Directions", MAPS]]] })]],
    ],
  }),
);

const taqueria = template(
  {
    id: "taqueria",
    name: "La Chispa",
    kind: "Taqueria",
    hint: "Hot orange street poster with running words, tacos by the piece and salsa warnings.",
    theme: palette("La Chispa", ["#ff8a1f", "#ffa64d", "#2b1005", "#4a1f0c", "#2b1005", "#fff2dc", "#2b1005", "#fff2dc"], ["Bebas Neue", "Figtree"], { size: 18, extra: { lime: "#cfe84a", rosa: "#ff5f8a", masa: "#fff2dc" } }),
    look: { weight: 400, caps: true, label: "tag", move: "slide", picture: "hoverzoom", button: 0, tones: ["swatch:rosa", "swatch:masa", "swatch:lime"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => [nav.notice("Two for one on Tuesdays, obviously", "swatch:lime"), nav.bar([["Tacos", "/tacos"], ["Salsas", "/salsas"], ["Where", "/where"]], ["Order", "/tacos"])],
    footer: () => foot.giant("Otro taco", [["Stand", "Plaza Mercado, stand 14\nValencia"], ["Hours", "Until the meat's gone"], ["Hola", `${MAIL}\nInstagram`]], "© La Chispa"),
    pages: [
      ["Home", "/", () => [
        hero.ticker({ l: "Taqueria", h: "Two bites.\nNext one.", t: "Corn tortillas pressed by hand, pork that's been turning since noon, and four salsas with opinions.", b: ["See the tacos", "/tacos"], words: ["Al pastor", "Carnitas", "Suadero", "Rajas"], size: 170, pics: ["Taquero slicing pork from the spit", "Row of tacos on a steel tray", "Lime being squeezed"], max: 190 }),
        part.cards({ h: "How hot are you?", items: [["1 of 4", "Verde", "Tomatillo, coriander. Friendly."], ["2 of 4", "Roja", "Smoky. Grows on you."], ["3 of 4", "Habanera", "Fruity, then not."], ["4 of 4", "La Suegra", "We need to see some ID."]], cols: 4, fills: ["swatch:lime", "swatch:masa", "swatch:rosa", "theme:dark"], go: ["The salsas →", "/salsas"] }),
        part.split({ l: "The corn", h: "Blue, white,\nground at six", t: "Our corn comes from Oaxaca, gets cooked with lime overnight and becomes a tortilla about forty seconds before you eat it.", pic: "Blue corn dough on a press", bg: "theme:dark", edge: true, flip: true }),
        part.stats([["40 s", "from press to plate"], ["1,100", "tacos on a Saturday"], ["€3", "each"]], { size: 150 }),
      ]],
      ["Tacos", "/tacos", () => [intro.plain("Tacos", "By the piece", "Three is polite, five is honest.", { max: 260 }), part.prices({ h: "On the board", groups: [["Meat", [["Al pastor", "€3", "Pork, pineapple, achiote"], ["Carnitas", "€3", "Slow pork, crispy edges"], ["Suadero", "€3.50", "Beef, onions"]]], ["No meat", [["Rajas", "€3", "Poblano, cream, corn"], ["Hongos", "€3", "Mushroom, epazote"], ["Nopal", "€3", "Cactus. Really."]]], ["Also", [["Guacamole", "€6", "Made when you order"], ["Elote", "€4", "Corn, cheese, chilli"]]], ["Cold", [["Agua de jamaica", "€2.50", ""], ["Michelada", "€5", "Beer with ambitions"]]]] })]],
      ["Salsas", "/salsas", () => [intro.beside("Salsas", "Start\nleft", "They're lined up by danger. Please don't be a hero in front of your date."), part.story([["Verde", "Raw tomatillo, coriander, lime. Put it on everything."], ["Roja", "Dried chillies, toasted. It takes its time."], ["Habanera", "Mango at first. Then silence."], ["La Suegra", "Made by Doña Carmen, who won't say what's in it."]], { bg: "swatch:masa" }), part.nudge({ h: "Take one\nhome", t: "Jars, €6. Keep away from children and cousins.", b: ["Order jars", `mailto:${MAIL}`], bg: "swatch:lime" })]],
      ["Where", "/where", () => [part.visit({ l: "Where", h: "Stand 14,\nby the fish", address: "Mercado Central, Valencia, Spain", t: "In the market hall. Follow the smoke and the queue.", hours: daily("12:00", "22:00", [0]) })]],
    ],
  }),
);

const winebar = template(
  {
    id: "wine-bar",
    name: "Sotto",
    kind: "Wine bar",
    hint: "Cellar dark with the wines as a large list, small plates and quiet serif type.",
    theme: palette("Sotto", ["#1c0f14", "#2c1a21", "#f3e6df", "#bfa3a3", "#e39a7b", "#1c0f14", "#12080c", "#f3e6df"], ["Cormorant Garamond", "Work Sans"], { size: 17, extra: { plum: "#5a2236", straw: "#dcc47e", cork: "#a47a55" } }),
    look: { weight: 500, label: "serif", move: "blur", picture: "drift", headline: "words", tones: ["swatch:plum", "swatch:cork", "swatch:straw"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["By the glass", "/wine"], ["Plates", "/plates"]], ["Visit", "/visit"], { plain: true, pin: true }),
    footer: () => foot.small([["By the glass", "/wine"], ["Plates", "/plates"], ["Visit", "/visit"]], "© Sotto, Trieste. Down the stairs, mind your head.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.index({ l: "Wine bar", h: "Open tonight", t: "Forty bottles from people we've met, in a cellar with twenty-six seats. These are the ones we've just opened.", items: [["Vitovska, 2022", "White, salt and stone", "€7"], ["Ribolla, on skins", "Orange, a bit wild", "€8"], ["Refosco, 2020", "Red, dark cherry", "€6"], ["Terrano", "Red, sharp, for the ham", "€6"]], href: "/wine", max: 110 }),
        part.wide("Vaulted cellar with candles and full glasses", 9),
        part.statement({ l: "For beginners", h: "You don't need to know anything. Say 'something red, not too serious', and we'll know what you mean.", fill: true }),
        part.grid({ h: "Something with it", items: [["Ham from the Karst", "Cut by hand", "€12"], ["Sardines, soured", "Onion, raisins", "€9"], ["Hard cheese, honey", "Three kinds", "€11"]], cols: 3, tall: 5, go: ["All plates →", "/plates"] }),
        part.quote({ h: "“I came down for one glass. That was at seven.”", who: "Written on a coaster, 01:20", bg: "swatch:plum" }),
      ]],
      ["By the glass", "/wine", () => [intro.center("By the glass", "What's open", "Changes when the bottle's empty. Ten centilitres, or ask for a taste."), part.prices({ h: "This week", groups: [["White and orange", [["Vitovska, 2022", "€7", "Karst, salt and stone"], ["Malvasia", "€6", "Istria, apricot"], ["Ribolla, on skins", "€8", "Collio, seven months"]]], ["Red", [["Refosco, 2020", "€6", "Friuli, dark cherry"], ["Terrano", "€6", "Karst, sharp"], ["Schioppettino", "€9", "Pepper, violets"]]], ["Bubbles", [["Col fondo", "€6", "Cloudy, dry, cheerful"]]], ["No alcohol", [["Verjus and soda", "€5", ""], ["Red grape, chilled", "€5", ""]]]] })]],
      ["Plates", "/plates", () => [intro.picture("Plates", "Small, cold,\nenough", "There's no kitchen, only a very good knife and a small oven.", "Wooden board with ham and cheese"), part.specs({ h: "On the board", items: [["Ham from the Karst", "Cut by hand, €12"], ["Sardines, soured", "Onion, raisins, pine nuts, €9"], ["Three cheeses", "With honey and walnuts, €11"], ["Beans on toast", "Better than it sounds, €7"], ["Chocolate, salt, oil", "€5"]] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Eleven steps\ndown", address: "Via Cavana, Trieste, Italy", t: "Via Cavana 11. Tables for six or more, please write first.", b: ["Write to us", `mailto:${MAIL}`], hours: daily("17:00", "24:00", [0]) })]],
    ],
  }),
);

const cocktailbar = template(
  {
    id: "cocktail-bar",
    name: "The Understudy",
    kind: "Cocktail bar",
    hint: "Midnight blue with a moving spotlight: words only, then drinks as a cast list.",
    theme: palette("The Understudy", ["#0d1330", "#192147", "#f4ead2", "#a9aecb", "#f0b94a", "#0d1330", "#070b20", "#f4ead2"], ["Playfair Display", "Outfit"], { size: 17, extra: { velvet: "#7b2140", absinthe: "#a9c98a", dusk: "#3c477d" } }),
    look: { weight: 500, label: "caps", move: "rise", picture: "slowzoom", headline: "letters", button: 99, tones: ["swatch:velvet", "swatch:dusk", "swatch:absinthe"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Drinks", "/drinks"], ["The room", "/room"], ["Reserve", "/reserve"]], { size: 46 }),
    footer: () => foot.giant("Encore?", [["Stage door", "Dorottya 3\nBudapest"], ["Curtain", "Every night\n19 to 02"], ["Box office", MAIL]], "© The Understudy", { bg: "swatch:velvet" }),
    pages: [
      ["Home", "/", () => [
        hero.words({ l: "Cocktails behind the theatre", h: "The night has\na second act", t: "Forty seats, twelve drinks and a bartender who used to play Mercutio.", b: ["Tonight's drinks", "/drinks"], b2: ["Reserve", "/reserve"], fx: { bg: { id: "spotlight" } }, max: 170 }),
        part.cards({ h: "The cast", items: [["The lead", "Ophelia", "Gin, elderflower, something from the garden."], ["The villain", "Iago", "Mezcal, bitter chocolate, a smile."], ["The clown", "Bottom", "Rum, banana, no apologies."]], fills: ["swatch:absinthe", "swatch:velvet", "theme:accent"], tall: 4, go: ["Full cast →", "/drinks"] }),
        part.split({ l: "The room", h: "Velvet from\nthe old stage", t: "When the theatre across the street changed its curtains, we carried the old ones home. They still smell of applause.", b: ["See the room", "/room"], pic: "Red velvet booth with a small lamp", flip: true }),
        part.quote({ h: "“Exit, pursued by a taxi.”", who: "Guest book", max: 88 }),
      ]],
      ["Drinks", "/drinks", () => [intro.center("Drinks", "In order of\nappearance", "All €12, except the last one, which is €9 because it's mostly courage."), part.specs({ h: "Act one", items: [["Ophelia", "Gin, elderflower, cucumber, garden herbs"], ["Puck", "Vodka, pear, ginger, mischief"], ["Cordelia", "Vermouth, grapefruit, honesty"]] }), part.specs({ h: "Act two", items: [["Iago", "Mezcal, cocoa bitters, orange"], ["Lady M", "Rye, blackberry, a drop of red"], ["Bottom", "Rum, banana, lime"]], bg: "theme:surface" }), part.specs({ h: "Sober roles", items: [["Horatio", "Garden peas, tonic, rosemary"], ["The Prompter", "Cold tea, peach, smoke"]] })]],
      ["The room", "/room", () => [intro.plain("The room", "Forty seats,\nno bad ones", "Booths for four, a bar for ten and one table behind the curtain. Ask."), part.mosaic({ pics: ["Bar with brass lamps", "Velvet curtain table", "Bartender stirring", "Playbills on the wall", "Coupe glass, backlit"] }), part.nudge({ h: "Take the\nwhole house", t: "Private evenings for up to sixty, with or without a sword fight.", b: ["Ask about dates", `mailto:${MAIL}`], bg: "swatch:dusk" })]],
      ["Reserve", "/reserve", () => [part.contact({ l: "Reserve", h: "Two seats,\nnine o'clock?", t: "We hold tables for fifteen minutes. Half of the room is always kept for people who just walk in.", b: ["Reserve", `mailto:${MAIL}`], cols: [["Address", "Dorottya 3\nBudapest"], ["Hours", "Every night\n19 to 02"], ["Call", PHONE]], pic: "Neon sign over a small door" })]],
    ],
  }),
);

const bistro = template(
  {
    id: "bistro",
    name: "Chez Odile",
    kind: "French bistro",
    hint: "Zinc bar, mustard and green tiles: a wall of pictures and a menu that reads like a letter.",
    theme: palette("Chez Odile", ["#faf5e4", "#eee5c8", "#1f3128", "#5b6b5f", "#1f5a42", "#ffffff", "#1f3128", "#faf5e4"], ["Playfair Display", "Lora"], { size: 18, extra: { mustard: "#e0b040", wine: "#8a2b3a", zinc: "#c3cbc4" } }),
    look: { weight: 700, label: "serif", move: "fade", picture: "tone", button: 0, tones: ["swatch:zinc", "swatch:mustard", "swatch:wine"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["La carte", "/carte"], ["Odile", "/odile"], ["Réserver", "/reserver"]], { size: 54 }),
    footer: () => foot.giant("À demain", [["Adresse", "Rue Mercière 30\nLyon"], ["Service", "Tue to Sat\n12 to 14, 19 to 22"], ["Phone", PHONE]], "© Chez Odile", { bg: "swatch:wine" }),
    pages: [
      ["Home", "/", () => [
        hero.wall({ l: "Bistro in Lyon", h: "Butter first,\nquestions later", t: "Eleven tables, a chalkboard and a cook who has never owned a microwave.", b: ["La carte", "/carte"], pics: ["Zinc bar with carafes", "Steak frites", "Odile at the chalkboard", "Oeuf mayonnaise", "Couple by the window"], max: 120 }),
        part.specs({ l: "Aujourd'hui", h: "On the\nchalkboard", items: [["Starter", "Leeks, vinaigrette, a proper egg"], ["Main", "Chicken in vinegar, rice pilaf"], ["Sweet", "Prune tart. It's better than you think."], ["The lot", "€29 at lunch, coffee included"]] }),
        part.split({ l: "The house", h: "It was a\nhat shop", t: "Odile's grandmother sold hats here until 1961. The mirrors stayed, the shelves hold wine now, and one hat is still waiting for its owner.", b: ["About Odile", "/odile"], pic: "Mirrored room with old shelves full of bottles", bg: "swatch:mustard" }),
        part.quotes({ items: [["The waiter told me what I wanted. He was right.", "Henrik"], ["I've stopped cooking chicken at home.", "Amandine"], ["They brought a second spoon without asking.", "Paul and Inès"]] }),
      ]],
      ["La carte", "/carte", () => [intro.center("La carte", "Eat like\nit's Sunday", "It changes with the market, but these stay."), part.prices({ h: "Every day", groups: [["To start", [["Oeuf mayonnaise", "€7", "Three halves, one is a gift"], ["Leeks vinaigrette", "€9", "Mustard, chives"], ["Terrine", "€11", "Pork, pistachio, pickles"]]], ["Mains", [["Steak frites", "€24", "Hanger steak, shallots"], ["Quenelle", "€22", "Pike, crayfish sauce"], ["Chicken in vinegar", "€21", "For two days in the making"]]], ["Cheese", [["Saint-Marcellin", "€8", "Runny, on purpose"]]], ["Sweet", [["Île flottante", "€8", "Big enough for two"], ["Prune tart", "€8", ""]]]] })]],
      ["Odile", "/odile", () => [intro.picture("Odile", "She doesn't\nmeasure", "Twenty years in other people's kitchens, twelve in her own. She tastes everything, including your leftovers, out of professional interest.", "Portrait of the cook, arms folded, laughing"), part.columns({ items: [["Market", "Every morning, on a bicycle that needs oil."], ["Wine", "From growers who answer their own phone."], ["Butter", "Eleven kilos a week. We counted once."]], numbers: true })]],
      ["Réserver", "/reserver", () => [part.visit({ l: "Réserver", h: "Eleven\ntables", address: "Rue Mercière, Lyon, France", t: `Call ${PHONE} between services. Fridays fill up a week ahead.`, b: ["Write to us", `mailto:${MAIL}`], hours: daily("19:00", "22:00", [0, 6]) })]],
    ],
  }),
);

const burger = template(
  {
    id: "burger",
    name: "Big Dumb Burger",
    kind: "Burger joint",
    hint: "One word as wide as the screen in red on mustard, with loud, silly copy.",
    theme: palette("Big Dumb Burger", ["#ffc629", "#ffd866", "#1d1208", "#4d3a18", "#c81e1e", "#ffffff", "#1d1208", "#ffc629"], ["Archivo", "Figtree"], { size: 18, radius: 14, extra: { bun: "#e9a34f", pickle: "#7bb04b", cream: "#fff6df" } }),
    look: { weight: 900, caps: true, label: "tag", move: "slide", picture: "unzoom", button: 14, tones: ["swatch:cream", "swatch:bun", "swatch:pickle"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Burgers", "/burgers"], ["Challenge", "/challenge"], ["Places", "/places"]], ["Get one", "/burgers"], { pin: true }),
    footer: () => foot.giant("Burp", [["Eat", "Every day\n11 to late"], ["Complain", MAIL], ["Follow", "Instagram\nTikTok"]], "© Big Dumb Burger. Napkins are free, take nine.", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.wordmark({ l: "Two patties, no thoughts", word: "Big & dumb", h: "It's just a burger.\nA perfect one.", t: "Beef, cheese, pickle, bun. We could explain more, but it's getting cold.", b: ["See burgers", "/burgers"], pics: ["Double cheeseburger dripping on red paper"] }),
        part.strip(["No truffle", "No gold leaf", "No fork"], { bg: "theme:dark", size: 76 }),
        part.cards({ h: "Choose badly,\nit's fine", items: [["€8", "The Dumb", "One patty, cheese, pickle."], ["€10.50", "The Dumber", "Two patties. You see the pattern."], ["€13", "The Dumbest", "Three. Tell someone where you are."]], fills: ["swatch:cream", "swatch:bun", "theme:accent"], tall: 5, go: ["Everything →", "/burgers"] }),
        part.stats([["90 s", "on the grill"], ["2", "patties, usually"], ["0", "foams"]], { size: 160 }),
        part.nudge({ h: "Finish the\nDumbest?", t: "Do it in four minutes and your photo goes on the wall. You'll look terrible.", b: ["The challenge", "/challenge"], bg: "swatch:pickle" }),
      ]],
      ["Burgers", "/burgers", () => [intro.plain("Burgers", "Point at\none", "All of them come with pickles. All of them."), part.grid({ items: [["The Dumb", "Beef, cheese, pickle", "€8"], ["The Dumber", "Twice that", "€10.50"], ["The Dumbest", "Three times that", "€13"], ["Clucky", "Fried chicken, slaw", "€9.50"], ["Not Beef", "Bean patty, same mess", "€8.50"], ["Chips", "Salt. Lots.", "€3.50"]], cols: 3 }), part.facts(["Beef from one farm", "Buns baked daily", "Gluten-free bun, €1"], { bg: "swatch:cream" })]],
      ["Challenge", "/challenge", () => [intro.beside("Challenge", "Four\nminutes", "Three patties, chips and a milkshake. No standing, no crying."), part.timeline({ h: "How it goes", items: [["Minute 1", "Confidence", "You wave at friends."], ["Minute 2", "Doubt", "The bun gets bigger."], ["Minute 3", "Silence", "You think about your mother."], ["Minute 4", "The wall", "Or the other wall, for losers."]] }), part.quote({ h: "“I made it. I haven't been the same person since.”", who: "Oskar, on the wall since March" })]],
      ["Places", "/places", () => [intro.center("Places", "Three\ngrills", "No bookings. Bring patience and dark trousers."), part.listing({ items: [["Harbour", "The first. It smells like it.", "Every day, 11 to 23", ["Directions", MAPS]], ["Station", "For people with trains to miss.", "Every day, 10 to 24", ["Directions", MAPS]], ["Stadium", "Match days only. Loud.", "Two hours before kick-off", ["Directions", MAPS]]] })]],
    ],
  }),
);

const gelato = template(
  {
    id: "gelato",
    name: "Nuvola",
    kind: "Gelateria",
    hint: "Four tall pictures like scoops in pistachio, strawberry and lemon, soft and round.",
    theme: palette("Nuvola", ["#fff7f3", "#ffe3e0", "#4a2338", "#805a6e", "#b8315f", "#ffffff", "#4a2338", "#fff7f3"], ["Sora", "Outfit"], { size: 17, radius: 40, extra: { pistachio: "#c8dc9c", lemon: "#fbe98f", fragola: "#f7a5b2", sky: "#bfe0ee" } }),
    look: { weight: 700, label: "plain", move: "rise", picture: "drift", button: 99, corner: 36, tones: ["swatch:fragola", "swatch:pistachio", "swatch:lemon", "swatch:sky"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Flavours", "/flavours"], ["Made here", "/made"], ["Carts", "/carts"]], ["Find us", "/find"]),
    footer: () => foot.invite("One scoop\nor three?", ["Find us", "/find"], [["Shop", "Piazza Vecchia 2\nBergamo"], ["Open", "Until eleven,\nlater if it's warm"], ["Ciao", MAIL]], "© Nuvola", { bg: "swatch:sky" }),
    pages: [
      ["Home", "/", () => [
        hero.skyline({ l: "Made this morning", h: "Lick fast.\nIt's July.", t: "Sixteen flavours, all made before you woke up, all gone before you sleep.", b: ["Today's flavours", "/flavours"], pics: ["Pistachio cone against a green wall", "Two scoops of strawberry", "Child with lemon ice on the nose", "Spoon in hazelnut gelato"] }),
        part.cards({ h: "Today", items: [["Nutty", "Pistachio", "From Bronte. It isn't bright green, that's the point."], ["Fruity", "Strawberry", "Seventy percent strawberry, some sugar, a lemon."], ["Creamy", "Fior di latte", "Just milk. The hardest one."], ["Odd", "Basil and lime", "Try it. We'll wait."]], cols: 2, fills: ["swatch:pistachio", "swatch:fragola", "swatch:lemon", "swatch:sky"], tall: 5, go: ["All sixteen →", "/flavours"] }),
        part.split({ l: "No mountains", h: "Flat is\nfresh", t: "If gelato stands up like the Alps, there's air and vegetable fat in it. Ours lies down in the tub, covered, and behaves.", b: ["How it's made", "/made"], pic: "Steel tubs with lids, one being opened", bg: "swatch:lemon", flip: true }),
        part.quote({ h: "“We came for a walk. The walk is now just an excuse.”", who: "Anna and Luca, evenings" }),
      ]],
      ["Flavours", "/flavours", () => [intro.center("Flavours", "Sixteen\ntoday", "They follow the fruit, so ask."), part.grid({ items: [["Pistachio", "Bronte, salted"], ["Hazelnut", "Piedmont, dark roast"], ["Strawberry", "No milk"], ["Lemon", "No milk, sharp"], ["Stracciatella", "Invented up the road"], ["Fior di latte", "Only milk"], ["Dark chocolate", "No milk, 70%"], ["Basil and lime", "Trust us"]], cols: 4, tall: 5 }), part.facts(["Small €3", "Medium €4", "Large €5", "Brioche + €1"], { bg: "swatch:pistachio" })]],
      ["Made here", "/made", () => [intro.picture("Made here", "Seven\no'clock", "Milk arrives from the valley, fruit from the market, and Marta puts on loud music.", "Woman pouring milk into a machine"), part.steps({ h: "Four steps", items: [["Warm", "Milk, cream, sugar, slowly."], ["Rest", "One night in the cold."], ["Churn", "Eleven minutes, little air."], ["Eat", "The same day. That's a rule."]] })]],
      ["Carts", "/carts", () => [intro.beside("Carts", "We come\nto you", "Weddings, birthdays, offices that hit their numbers."), part.tiers({ items: [["Small cart", "€390", "for 60 people", ["Four flavours", "Two hours"]], ["Big cart", "€690", "for 120 people", ["Six flavours", "Three hours", "Marta, singing"], true], ["Whole piazza", "€1,400", "for 300 people", ["Two carts", "All evening"]]], b: ["Ask for a date", `mailto:${MAIL}`] })]],
      ["Find us", "/find", () => [part.visit({ l: "Find us", h: "Look for\nthe cloud", address: "Piazza Vecchia, Bergamo, Italy", t: "Piazza Vecchia 2, under the blue cloud. The line's quick.", hours: daily("11:00", "23:00") })]],
    ],
  }),
);

const roaster = template(
  {
    id: "coffee-roaster",
    name: "Meridian Roasters",
    kind: "Coffee roastery",
    hint: "Precise and technical: a data panel, mono labels and beans shown like instruments.",
    theme: palette("Meridian Roasters", ["#eceae4", "#dedbd1", "#17191a", "#555a59", "#b3390f", "#ffffff", "#17191a", "#eceae4"], ["Space Grotesk", "IBM Plex Sans"], { size: 16, extra: { cherry: "#c9553a", leaf: "#6f8a76", slate: "#a9b2b3" } }),
    look: { weight: 500, label: "mono", move: "fade", picture: "wipe", button: 4, tones: ["swatch:slate", "swatch:cherry", "swatch:leaf"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const coffees: Item[] = [["Huila, Colombia", "Red apple, caramel", "€14"], ["Guji, Ethiopia", "Peach, jasmine", "€16"], ["Nyeri, Kenya", "Blackcurrant, tomato", "€17"], ["Cerrado, Brazil", "Hazelnut, cocoa", "€12"], ["Decaf, Colombia", "Honestly good", "€14"], ["House espresso", "Dark cherry, nougat", "€13"]];
    return {
      nav: () => nav.bar([["Coffee", "/coffee"], ["Roasting", "/roasting"], ["Wholesale", "/wholesale"]], ["Shop", "/coffee"], { outline: true }),
      footer: () => foot.desk("Roasted Mondays and Thursdays in Antwerp.", [["Coffee", "[Beans](/coffee)\n[Roasting](/roasting)"], ["Trade", "[Wholesale](/wholesale)\n[Write to us](mailto:hello@example.com)"]], "© Meridian Roasters", { bg: "theme:dark" }),
      pages: [
        ["Home", "/", () => [
          hero.facts({ l: "Lot 214, on the shelf now", h: "Coffee, with\nits working\nshown", t: "We print everything on the bag: farm, altitude, price paid, roast curve. Then we try to make it delicious.", b: ["Shop coffee", "/coffee"], b2: ["How we roast", "/roasting"], facts: [["1,840 m", "altitude, Huila"], ["11:20", "minutes in the drum"], ["€7.90", "paid per kilo, green"], ["87.5", "cup score"]], pics: ["Coffee bag on a steel table", "Beans cooling, seen from above"] }),
          part.grid({ h: "On the shelf", items: coffees.slice(0, 4), cols: 4, tall: 6, go: ["All coffee →", "/coffee"] }),
          part.project({ name: "Finca El Mirador", line: "Eleven hectares in Huila, run by Rosa Quintero. We've bought her whole harvest since 2017.", pic: "Woman picking coffee on a steep green slope", go: ["More about buying", "/roasting"] }),
          part.specs({ h: "Brew it\nlike us", items: [["Dose", "18 g coffee, 300 g water"], ["Water", "94 °C, soft"], ["Time", "2:45, give or take"], ["Result", "Sweet first, sharp last"]], bg: "theme:surface" }),
          part.quote({ h: "“The only bag I read before breakfast.”", who: "Subscriber since 2019" }),
        ]],
        ["Coffee", "/coffee", () => [intro.plain("Coffee", "Six beans", "250 g bags. Roasted twice a week and posted the same day."), part.grid({ items: coffees, cols: 3 }), part.nudge({ h: "Every two weeks", t: "A subscription without a trick. Pause it by email.", b: ["Subscribe", `mailto:${MAIL}`], bg: "swatch:slate" })]],
        ["Roasting", "/roasting", () => [intro.beside("Roasting", "Light, but\nnot sour", "A twelve-kilo drum from 1959 with a very modern thermometer."), part.timeline({ h: "One batch", items: [["0:00", "Charge, 200 °C", "Green beans in. They smell of hay."], ["4:50", "Yellow", "Now it smells of toast."], ["9:30", "First crack", "It sounds like popcorn in another room."], ["11:20", "Drop", "Out, cooled, tasted the next day."]] }), part.wide("Vintage drum roaster in a white workshop", 8)]],
        ["Wholesale", "/wholesale", () => [intro.picture("Wholesale", "For cafés who\nweigh things", "Beans, grinders, training and a phone number that someone answers.", "Barista levelling coffee in a basket"), part.columns({ items: [["Beans", "From 5 kg a week. Your own blend from 20."], ["Machines", "To rent or buy, installed and serviced."], ["Training", "Two days in Antwerp, lunch included."]] }), part.invite({ h: "Taste first?", t: "We'll send three samples and a tiny lecture.", b: ["Ask for samples", `mailto:${MAIL}`], bg: "theme:accent" })]],
      ],
    };
  },
);

const foodtruck = template(
  {
    id: "food-truck",
    name: "Hey Betty",
    kind: "Food truck",
    hint: "Pictures thrown around the headline, sticker colours and this week's route.",
    theme: palette("Hey Betty", ["#e6f0ff", "#cfe0fb", "#14204a", "#4a5680", "#1f45d8", "#ffffff", "#14204a", "#e6f0ff"], ["Syne", "Outfit"], { size: 18, radius: 20, extra: { chilli: "#ff6a4d", soy: "#8a5a3c", bun: "#ffe39e", spring: "#9ed8a8" } }),
    look: { weight: 800, label: "tag", move: "rise", picture: "hoverzoom", button: 99, corner: 20, tones: ["swatch:bun", "swatch:chilli", "swatch:spring"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Dumplings", "/dumplings"], ["This week", "/route"]], ["Hire us", "/hire"], { pin: true }),
    footer: () => foot.giant("Honk honk", [["Today", "[See the route](/route)"], ["Parties", "[Hire the truck](/hire)"], ["Say hi", `${MAIL}\nInstagram`]], "© Hey Betty", { bg: "swatch:chilli" }),
    pages: [
      ["Home", "/", () => [
        hero.scatter({ l: "Food truck", h: "Hot, folded,\nand parked near you", t: "Handmade dumplings from a blue van called Betty. Follow the steam.", b: ["Where's Betty?", "/route"], pics: ["Blue van with a hatch open", "Basket of dumplings", "Hands pleating dough", "Chilli oil dripping", "People eating on a kerb", "Neon dumpling sign"], max: 150 }),
        part.rows({ h: "This week", items: [["Tuesday", "Science park, gate 3", "11 to 14"], ["Thursday", "Old harbour, by the crane", "17 to 21"], ["Saturday", "Flea market, north side", "10 to 16"]], href: "/route" }),
        part.cards({ h: "Six for €8", items: [["Pork", "The classic", "Pork, cabbage, ginger."], ["Prawn", "The fancy one", "Prawn, chive, sesame."], ["Green", "The surprise", "Mushroom, tofu, kale."]], fills: ["swatch:chilli", "swatch:bun", "swatch:spring"], tall: 4, go: ["All fillings →", "/dumplings"] }),
        part.split({ l: "Betty", h: "1986, two\nowners, one\nengine", t: "She was a library bus. Now she carries 2,000 dumplings and one very small sink. She does 70 on a good road.", pic: "Portrait of an old blue van, front on", bg: "theme:accent" }),
      ]],
      ["Dumplings", "/dumplings", () => [intro.plain("Dumplings", "Steamed or\nfried", "Fried takes three minutes longer. It's worth it."), part.prices({ h: "On the hatch", groups: [["Six pieces", [["Pork, cabbage", "€8", "Ginger, soy"], ["Prawn, chive", "€9.50", "Sesame oil"], ["Mushroom, tofu", "€8", "Vegan"]]], ["With it", [["Smashed cucumber", "€4", "Garlic, vinegar"], ["Chilli oil, jar", "€7", "Take it home"], ["Cold tea", "€3", ""]]]] })]],
      ["This week", "/route", () => [intro.center("This week", "Where's\nBetty?", "If it rains sideways, we stay home. Instagram knows first."), part.listing({ items: [["Tuesday", "Science park, gate 3. Fast line, clever people.", "11 to 14", ["Map", MAPS]], ["Thursday", "Old harbour, by the crane. Bring a jumper.", "17 to 21", ["Map", MAPS]], ["Saturday", "Flea market, north side, next to the lamps.", "10 to 16", ["Map", MAPS]]] })]],
      ["Hire us", "/hire", () => [intro.beside("Hire us", "Betty does\nweddings", "She needs four flat metres and one normal socket."), part.steps({ h: "How it works", items: [["Write", "Date, place, how many people."], ["Choose", "Three fillings, two sides."], ["Relax", "We bring plates and take them away."]] }), part.nudge({ h: "From €14\na person", t: "Minimum 50 people. Dogs eat free, within reason.", b: ["Ask for a date", `mailto:${MAIL}`], bg: "swatch:bun" })]],
    ],
  }),
);

const brewery = template(
  {
    id: "brewery",
    name: "Lost Barrel",
    kind: "Craft brewery",
    hint: "A huge number, copper on dark green and beers listed with bitterness and strength.",
    theme: palette("Lost Barrel", ["#12231d", "#1c332b", "#f1ead6", "#a9b8a8", "#e2954a", "#12231d", "#0a1612", "#f1ead6"], ["Barlow Condensed", "Work Sans"], { size: 17, radius: 6, extra: { hop: "#5f8a4c", copper: "#a5552a", foam: "#e9dfc3" } }),
    look: { weight: 700, caps: true, label: "mono", move: "rise", picture: "unzoom", button: 6, tones: ["swatch:copper", "swatch:hop", "swatch:foam"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Beers", "/beers"], ["Taproom", "/taproom"], ["Tours", "/tours"]], ["Visit", "/taproom"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("One more", [["Brewery", "Kanálska 14\nBratislava"], ["Taproom", "Wed to Sun\nfrom 16"], ["Write", MAIL]], "© Lost Barrel. Please don't drink and drive.", { bg: "swatch:copper" }),
    pages: [
      ["Home", "/", () => [
        hero.number({ l: "Batch on tap", figure: "417", h: "A red ale we lost for nine months and found behind the boiler.", t: "It's the best thing we've ever done, and we can't do it again.", b: ["See the beers", "/beers"], pics: ["Copper-red beer in a glass, backlit"] }),
        part.grid({ h: "Pouring now", items: [["Batch 417", "Red ale, 6.2%", "€4.80"], ["Small Talk", "Pale ale, 4.1%", "€3.90"], ["Night Bus", "Stout, 5.8%", "€4.50"]], cols: 3, tall: 6, go: ["All beers →", "/beers"] }),
        part.bento({ h: "Under one roof", items: [["2,000 l", "The kettle", "Second-hand, from a dairy."], ["9", "People", "And a cat with keys."], ["16", "Taps", "Two are always a surprise."], ["0", "Televisions", "Talk to each other."]], pic: "Steel tanks in an old rail depot", fills: ["swatch:hop", "swatch:copper", "theme:surface", "swatch:foam"] }),
        part.quote({ h: "“Tastes like the good part of autumn.”", who: "Beer Weekly" }),
      ]],
      ["Beers", "/beers", () => [intro.plain("Beers", "On tap", "Four that stay, and a few that won't."), part.specs({ h: "Always here", items: [["Small Talk", "Pale ale, 4.1%, grapefruit and bread"], ["Night Bus", "Stout, 5.8%, coffee and burnt toast"], ["Field Day", "Wheat, 4.8%, banana, clove, sun"], ["Clear Head", "Pilsner, 0.4%, still a proper beer"]] }), part.specs({ h: "Until it's gone", items: [["Batch 417", "Red ale, 6.2%, cherry and oak"], ["Plum Job", "Sour, 5%, local plums"], ["Long Winter", "Barley wine, 10%, for sharing"]], bg: "theme:surface" })]],
      ["Taproom", "/taproom", () => [part.visit({ l: "Taproom", h: "Behind the\nold depot", address: "Stará Tržnica, Bratislava, Slovakia", t: "Long tables, warm pretzels, a stove in winter. Dogs and prams both fit.", hours: daily("16:00", "23:00", [0, 1]) }), part.mosaic({ pics: ["Long tables in warm light", "Sixteen taps", "The cat on a keg", "Pretzels on hooks", "Friends mid-laugh"] })]],
      ["Tours", "/tours", () => [intro.picture("Tours", "See where\nit gets lost", "An hour with whoever's least busy. They'll tell you too much.", "Brewer climbing a ladder on a tank"), part.tiers({ items: [["Quick", "€12", "per person", ["40 minutes", "Two beers"]], ["Proper", "€24", "per person", ["Ninety minutes", "Five beers", "Pretzel"], true], ["Brew day", "€140", "per person", ["A whole Saturday", "Lunch", "Twelve bottles later"]]], b: ["Book a tour", `mailto:${MAIL}`] })]],
    ],
  }),
);

const indian = template(
  {
    id: "indian-kitchen",
    name: "Marigold Room",
    kind: "Indian restaurant",
    hint: "Marigold and deep pink around round-cornered pictures, with thalis explained plate by plate.",
    theme: palette("Marigold Room", ["#fff5e2", "#ffe5b8", "#4a1230", "#7d4a62", "#a81458", "#ffffff", "#4a1230", "#fff5e2"], ["Urbanist", "Figtree"], { size: 18, radius: 28, extra: { marigold: "#f9b233", peacock: "#1f8a8a", mint: "#bfe3c4" } }),
    look: { weight: 800, label: "dot", move: "rise", picture: "slowzoom", button: 99, corner: 28, tones: ["swatch:marigold", "swatch:peacock", "swatch:mint"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Food", "/food"], ["Spices", "/spices"], ["Banquets", "/banquets"]], ["Book", "/book"]),
    footer: () => foot.invite("Room for\none more naan?", ["Book a table", "/book"], [["Address", "Curzon Lane 9\nBirmingham"], ["Open", "Tue to Sun\n12 to 22:30"], ["Call", PHONE]], "© Marigold Room", { bg: "swatch:peacock" }),
    pages: [
      ["Home", "/", () => [
        hero.panel({ l: "Kitchens of Gujarat and Kerala", h: "Home food,\nwith better\nlighting", t: "The dishes our aunties make, in a room full of marigolds. They've checked. They approve, mostly.", b: ["See the food", "/food"], panel: "swatch:marigold", pics: ["Thali on a brass plate", "Marigolds hanging from the ceiling", "Dosa longer than its plate"] }),
        part.feature({ l: "The thali", h: "One plate,\nnine opinions", pic: "Brass thali seen from above, nine small bowls", items: [["Dal", "Slow, smoky, the boss"], ["Pickle", "Green mango, be careful"], ["Kadhi", "Yoghurt, sweet and sour"], ["Something fried", "Always gone first"]], b: ["Order a thali", "/food"] }),
        part.strip(["Eat with your hands", "Ask for more", "Nobody's counting"], { bg: "theme:accent", size: 58 }),
        part.wall({ pics: ["Tandoor glowing", "Auntie tasting from a spoon", "Mango lassi", "Pink corner booth", "Fresh curry leaves", "Naan being slapped on clay"], edge: true }),
        part.quote({ h: "“My grandmother cried, then asked for the recipe, then said hers was better.”", who: "Priya, regular", max: 56 }),
      ]],
      ["Food", "/food", () => [intro.center("Food", "Share\neverything", "Mild unless we warn you. Vegan dishes everywhere."), part.prices({ h: "From both coasts", groups: [["Small", [["Pani puri", "£7", "Six, eat in one go"], ["Gunpowder prawns", "£11", "It's in the name"], ["Onion bhaji", "£6", "Crisp, enormous"]]], ["Big", [["Kerala fish curry", "£17", "Coconut, tamarind"], ["Lamb, slow", "£18", "Eight hours, bay leaf"], ["Paneer, tomato", "£14", "The one children steal"]]], ["Thali", [["Vegetable", "£19", "Nine bowls"], ["With meat", "£23", "Nine bowls, one with lamb"]]], ["Bread and rice", [["Butter naan", "£3.50", ""], ["Masala dosa", "£12", "Longer than its plate"]]]] })]],
      ["Spices", "/spices", () => [intro.picture("Spices", "Toasted\nevery morning", "The smell reaches the bus stop. People get off early.", "Round tin of spices, open, on a stone counter"), part.columns({ items: [["Cardamom", "Green, from Idukki. In the tea and the lamb."], ["Mustard seed", "It pops. That's when you start."], ["Asafoetida", "Smells awful, does wonders."]], numbers: true })]],
      ["Banquets", "/banquets", () => [intro.beside("Banquets", "Bring the\ncousins", "The long room seats seventy, with its own door and dancing until one."), part.tiers({ items: [["Lunch", "£28", "per person", ["Six dishes", "Lassi"]], ["Dinner", "£42", "per person", ["Ten dishes", "Dessert table"], true], ["Wedding", "£68", "per person", ["Everything", "Marigolds included", "Late-night dosa"]]], b: ["Ask for a date", `mailto:${MAIL}`] })]],
      ["Book", "/book", () => [part.visit({ l: "Book", h: "Come early,\nstay late", address: "Digbeth, Birmingham, United Kingdom", t: `Call ${PHONE} or just turn up. The bar has mango things.`, b: ["Write to us", `mailto:${MAIL}`], hours: daily("12:00", "22:30", [0]) })]],
    ],
  }),
);

const catering = template(
  {
    id: "catering",
    name: "Table & Field",
    kind: "Catering",
    hint: "Calm sage and peach with a quote card up front, menus by occasion and clear prices.",
    theme: palette("Table & Field", ["#f5f3ec", "#e6e8da", "#2b3528", "#616b5c", "#4a6b3c", "#ffffff", "#2b3528", "#f5f3ec"], ["Newsreader", "Red Hat Display"], { size: 17, radius: 14, extra: { peach: "#f3c5a5", sage: "#a9bb97", butter: "#f1e0a4" } }),
    look: { weight: 500, label: "dash", move: "fade", picture: "unzoom", button: 99, corner: 14, tones: ["swatch:sage", "swatch:peach", "swatch:butter"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Menus", "/menus"], ["Events", "/events"], ["Kitchen", "/kitchen"]], ["Get a quote", "/quote"]),
    footer: () => foot.mail("Tell us about your day", MAIL, "© Table & Field, Ghent"),
    pages: [
      ["Home", "/", () => [
        hero.booking({ l: "Catering for 20 to 400", h: "You host.\nWe'll do the\ndishes.", t: "Seasonal food for weddings, offices and long birthdays, cooked on site and cleared away before you notice.", b: ["See the menus", "/menus"], card: { title: "A quick idea of cost", lines: [["Lunch", "from €19 a head"], ["Dinner", "from €48 a head"], ["Answer", "within one day"]], b: ["Get a quote", "/quote"] }, pics: ["Long table in an orchard at dusk"], panel: "swatch:peach" }),
        part.cards({ h: "What's the occasion?", items: [["Weddings", "The long table", "Shared plates, real plates, late-night toasties."], ["Offices", "The good meeting", "Food that doesn't need a nap after."], ["At home", "The lazy host", "We arrive at four. You open the door."]], fills: ["swatch:butter", "swatch:sage", "swatch:peach"], tall: 5, go: ["Events →", "/events"] }),
        part.steps({ h: "How it goes", items: [["Talk", "Twenty minutes on the phone."], ["Taste", "Four dishes in our kitchen."], ["Eat", "We cook, serve, clear and leave."]] }),
        part.quotes({ items: [["My mother-in-law asked for their number. She doesn't like anyone.", "Lotte, married in June"], ["Two hundred lunches, warm, at 12:00 exactly.", "Facility team, Brussels"], ["They found the missing cake knife. It was theirs, but still.", "Jeroen"]] }),
      ]],
      ["Menus", "/menus", () => [intro.plain("Menus", "By season,\nmostly", "Examples from this month. Allergies are never a problem, only a list."), part.tabs({ h: "Pick a table", items: [["Shared", "Roast carrots, whipped feta\nWhole trout, green sauce\nNew potatoes, too much butter\nStrawberries, cream, crumble"], ["Buffet", "Tomatoes, peach, basil\nChicken with lemon and olives\nTwo salads that aren't sad\nLemon tart"], ["Standing", "Gougères, still warm\nTiny crab rolls\nPea fritters, mint\nChocolate, salt, spoon"]], pills: true }), part.tiers({ items: [["Standing", "€32", "per person", ["Eight bites", "Two hours"]], ["Shared", "€48", "per person", ["Three courses", "Plates and glasses"], true], ["All day", "€85", "per person", ["Welcome, dinner, late snack", "Whole team"]]], b: ["Get a quote", "/quote"] })]],
      ["Events", "/events", () => [intro.center("Events", "Lately", "A few tables we were happy to set."), part.project({ name: "Orchard wedding", line: "140 guests, one long table and a thunderstorm that waited until dessert.", pic: "Lanterns over a long table between apple trees", go: ["Plan yours", "/quote"] }), part.project({ name: "Museum opening", line: "400 people, no crumbs near the paintings.", pic: "Trays of small bites in a white gallery", go: ["Plan yours", "/quote"], flip: true })]],
      ["Kitchen", "/kitchen", () => [intro.beside("Kitchen", "Twelve cooks,\none farm", "Most vegetables come from the field next door. We know the farmer. He's strict."), part.team({ items: [["Mieke", "Runs the kitchen"], ["Youssef", "Fire and fish"], ["Hanne", "Pastry"], ["Bram", "Knows where everything is"]] })]],
      ["Quote", "/quote", () => [part.contact({ l: "Quote", h: "When, where,\nhow many?", t: "Three facts are enough to start. You'll have a price tomorrow.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Call", PHONE], ["Kitchen", "Dok Noord 4\nGhent"], ["Busy", "June to September,\nask early"]] })]],
    ],
  }),
);

const seafood = template(
  {
    id: "seafood",
    name: "Low Tide",
    kind: "Seafood restaurant",
    hint: "A wide sea picture under one huge line, salt white and deep blue, very calm.",
    theme: palette("Low Tide", ["#f2f6f5", "#dfe9e8", "#0f2f3f", "#4f6a75", "#0b6478", "#ffffff", "#0f2f3f", "#f2f6f5"], ["Instrument Serif", "Manrope"], { size: 17, extra: { foam: "#c5dcdd", coral: "#ee9478", sand: "#e7d9bd" } }),
    look: { weight: 400, label: "caps", move: "blur", picture: "drift", headline: "words", button: 0, tones: ["swatch:foam", "swatch:sand", "swatch:coral"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Today's catch", "/catch"], ["The boat", "/boat"], ["Rooms", "/rooms"]], ["Book", "/book"], { plain: true }),
    footer: () => foot.giant("Low Tide", [["Address", "Harbour wall\nZadar"], ["Kitchen", "April to October\n13 to 23"], ["Call", PHONE]], "© Low Tide", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.poster({ l: "Restaurant on the harbour wall", h: "Whatever the sea says", t: "There's no printed menu. Ante goes out at four, comes back at nine, and that's lunch.", b: ["Today's catch", "/catch"], pics: ["Tables on a stone quay, sea behind, late light"], height: 9 }),
        part.columns({ h: "This morning", items: [["Red mullet", "Grilled whole, lemon, nothing more."], ["Squid", "Charred, with chard and potatoes."], ["Clams", "White wine, garlic, a lot of bread."]] }),
        part.split({ l: "The boat", h: "Seven metres,\nfour generations", t: "Marija is wood, blue, and older than the restaurant. She brings back what fits in six crates. When they're full, we go home.", b: ["Meet Marija", "/boat"], pic: "Small blue fishing boat at sunrise", bg: "swatch:sand", edge: true, height: 10 }),
        part.manifesto({ h: "We cook with fire, oil, salt and lemon. If you need a sauce, we'll be polite about it.", max: 60 }),
        part.wide("Grilled fish on a steel plate, sea in the background", 9),
      ]],
      ["Today's catch", "/catch", () => [intro.center("Today's catch", "Six crates", "Sold by weight. We bring it to the table first, so you can meet."), part.specs({ h: "Most days", items: [["White fish", "Sea bass, bream, dentex, €65 a kilo"], ["Blue fish", "Sardines, mackerel, €14 a plate"], ["Squid", "Grilled, €22"], ["Clams and mussels", "€18 a pan"], ["Side", "Chard and potatoes, €5"], ["If you don't eat fish", "Handmade pasta, tomatoes, €13"]] })]],
      ["The boat", "/boat", () => [intro.picture("The boat", "Marija", "Built in 1954. Painted every spring in a blue nobody else can mix.", "Blue wooden bow, paint cracking"), part.story([["04:00", "Ante starts the engine. The town pretends to sleep."], ["06:30", "The nets come up. Small ones go back."], ["09:00", "Crates on the wall. The cook decides, loudly."], ["13:00", "You sit down."]], { bg: "theme:surface" })]],
      ["Rooms", "/rooms", () => [intro.beside("Rooms", "Three rooms\nabove", "White walls, blue shutters and the sound of ropes. Breakfast is late."), part.grid({ items: [["Bura", "Faces the open sea", "€120"], ["Jugo", "Faces the harbour", "€110"], ["Maestral", "Has the balcony", "€145"]], cols: 3, tall: 7 })]],
      ["Book", "/book", () => [part.visit({ l: "Book", h: "Ask for\nthe wall", address: "Zadar Harbour, Croatia", t: `Twelve tables right on the water. Call ${PHONE}, the signal's better in the evening.`, b: ["Write to us", `mailto:${MAIL}`], hours: daily("13:00", "23:00") })]],
    ],
  }),
);

const teahouse = template(
  {
    id: "tea-house",
    name: "Morning Leaf",
    kind: "Tea house",
    hint: "Lots of air, off-centre pictures and soft greens, made for slow reading.",
    theme: palette("Morning Leaf", ["#f3f4ea", "#e4e8d3", "#2d3a2a", "#66735f", "#566b32", "#ffffff", "#2d3a2a", "#f3f4ea"], ["Spectral", "Work Sans"], { size: 17, extra: { matcha: "#b4c77f", clay: "#c99b7a", mist: "#cfd9d2" } }),
    look: { weight: 400, label: "dash", move: "blur", picture: "slowzoom", button: 0, tones: ["swatch:mist", "swatch:matcha", "swatch:clay"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Tea house\nand small garden", [["Teas", "/teas"], ["Ceremony", "/ceremony"], ["Visit", "/visit"]]),
    footer: () => foot.small([["Teas", "/teas"], ["Ceremony", "/ceremony"], ["Visit", "/visit"]], "© Morning Leaf, Ljubljana", { bg: "swatch:matcha" }),
    pages: [
      ["Home", "/", () => [
        hero.offset({ l: "Tea house", h: "Water,\nleaves,\nan hour", t: "Forty teas, nine cushions and no wifi. We'll tell you if someone important calls.", b: ["See the teas", "/teas"], pics: ["Steam rising from a clay teapot by a window"] }),
        part.manifesto({ h: "The first cup is for thirst. The second is for the taste. The third is why you came.", max: 60 }),
        part.stagger({ items: [["Sencha", "Grass, sea, early spring", "€4.50"], ["Oolong", "Milk and orchids", "€5.50"], ["Pu-erh, 2009", "Forest floor, in a good way", "€7"], ["Mountain herbs", "From the ridge we can see", "€4"]] }),
        part.split({ l: "The garden", h: "Moss takes\nits time", t: "We planted it eleven years ago. It's nearly ready. Two benches, one maple, a frog.", pic: "Small moss garden after rain", bg: "swatch:mist", flip: true }),
        part.quote({ h: "“I forgot my phone here. I came back for it a week later.”", who: "Nika" }),
      ]],
      ["Teas", "/teas", () => [intro.beside("Teas", "Forty,\ngive or take", "Served in a pot, with hot water until you've had enough."), part.prices({ h: "By colour", groups: [["Green", [["Sencha", "€4.50", "Grass, sea"], ["Gyokuro", "€8", "Shaded, sweet, thick"], ["Matcha", "€6", "Whisked at the table"]]], ["Blue", [["Milk oolong", "€5.50", "Orchids"], ["Rock oolong", "€6.50", "Smoke, stone fruit"]]], ["Dark", [["Darjeeling, first flush", "€5", "Grapes, air"], ["Pu-erh, 2009", "€7", "Earth, wood"]]], ["No caffeine", [["Mountain herbs", "€4", "From the ridge"], ["Buckwheat", "€4", "Toast, honestly"]]]] })]],
      ["Ceremony", "/ceremony", () => [intro.picture("Ceremony", "Four guests,\none bowl", "Saturdays at ten with Aiko Mori, who studied in Uji and has never once hurried.", "Hands turning a tea bowl"), part.steps({ h: "What happens", items: [["Arrive", "Shoes off, voice down."], ["Sweet", "Something small, made that morning."], ["Tea", "Thick, then thin."], ["Quiet", "It isn't awkward. Wait."]] }), part.nudge({ h: "A seat on\nSaturday", t: "€35 each, ninety minutes, four guests at most.", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:mist" })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Through the\nsmall gate", address: "Krakovo, Ljubljana, Slovenia", t: "Behind the vegetable gardens. If you've reached the river, turn around.", hours: daily("10:00", "19:00", [0, 1]) })]],
    ],
  }),
);

/** Restaurants and cafés: from a ramen counter to a tea house. */
export const TEMPLATES: SiteTemplate[] = [restaurant, ramen, pizzeria, omakase, steakhouse, bakery, cafe, vegan, taqueria, winebar, cocktailbar, bistro, burger, gelato, roaster, foodtruck, brewery, indian, catering, seafood, teahouse];
