import { palette, template, type Item } from "./design";
import type { SiteTemplate } from "./kit";
import { shop } from "./shop";

const MAIL = "hello@example.com";

const streetwear = template(
  {
    id: "streetwear",
    name: "NOCTURN",
    kind: "Streetwear drops",
    hint: "Black and acid green, giant moving words and numbered drops.",
    theme: palette("NOCTURN", ["#0b0b0b", "#181818", "#f3f3ee", "#a3a39c", "#c8ff2e", "#0b0b0b", "#000000", "#f3f3ee"], ["Anton", "Archivo"], { extra: { ash: "#2a2a28", bone: "#d9d8cf" } }),
    look: { weight: 400, caps: true, label: "mono", move: "slide", picture: "hoverzoom", tones: ["swatch:ash", "theme:surface", "swatch:bone"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Curfew hoodie", "480 g loopback", "€140"], ["Night shift cargo", "Ripstop, 8 pockets", "€165"], ["Static tee", "Boxy, washed black", "€55"], ["Tunnel jacket", "Waxed shell", "€290"], ["Low sun cap", "Six panel", "€45"], ["Concrete crew", "Garment dyed", "€120"], ["Signal beanie", "Merino rib", "€40"], ["Exit bag", "18 litre", "€95"]];
    return {
      nav: () => [nav.notice("Drop 014 lands Friday 20:00. 300 pieces, then it's gone.", "theme:accent"), nav.bar([["Shop", "/shop"], ["Lookbook", "/lookbook"]], ["Cart", "/shop"], { pin: true })],
      footer: () => foot.giant("NOCTURN", [["Shop", "New drop\nArchive\nGift cards"], ["Help", "Sizing\nShipping\nReturns, 14 days"], ["Follow", "Instagram\nTikTok\nDiscord"]], "© Nocturn. Made in Porto."),
      pages: [
        ["Home", "/", () => [
          hero.ticker({ l: "Drop 014 / Night shift", h: "Made after\ndark", t: "Heavyweight cotton, cut and sewn in Porto in runs of 300. No restocks, ever.", b: ["Shop the drop", "/shop"], b2: ["Lookbook", "/lookbook"], words: ["Drop 014", "No restocks", "300 pieces", "Friday 20:00"], size: 170, pics: ["Model in the Curfew hoodie under a street lamp", "Group shot on a night bus", "Close-up of the Tunnel jacket zip"], max: 170 }),
          part.grid({ l: "Drop 014", h: "The pieces", go: ["See all →", "/shop"], items: items.slice(0, 4), cols: 4, tall: 5 }),
          part.statement({ l: "Why so few", h: "We cut one roll of fabric per piece. When the roll is finished, so is the drop. You won't see it on sale and you won't see it on everyone.", fill: true, max: 52 }),
          part.wide("Three models walking through an underpass, flash photography", 9),
          part.columns({ items: [["480 g cotton", "Knitted for us in Barcelos. Heavy enough to stand up by itself."], ["Numbered", "Every piece carries its own number, 001 to 300, stitched at the hem."], ["Repaired free", "Send it back worn out and we'll fix it for as long as you own it."]], numbers: true }),
          part.join({ h: "Get the\npassword", t: "Members shop each drop one hour early. One message per drop, nothing else.", b: "Join the list", bg: "theme:accent" }),
        ]],
        ["Shop", "/shop", () => [intro.beside("Shop", "Drop 014", "Eight pieces, 300 of each. Ships within two days from Porto.", { max: 220 }), part.grid({ items, cols: 4, tall: 5 }), part.facts(["Free EU shipping over €150", "14-day returns", "Free repairs"], { bg: "theme:surface" })]],
        ["Curfew hoodie", "/shop/curfew-hoodie", () => [part.buy({ l: "Drop 014 / 300 pieces", h: "Curfew\nhoodie", price: "€140", t: "Our heaviest hoodie. 480 g loopback cotton, double-lined hood, no drawcord. Boxy and slightly cropped; take your usual size.", b: ["Add to cart", "#"], pics: ["Hoodie front, flat on concrete", "Hood detail", "Worn, seen from behind"], details: [["Sizing", "Model is 186 cm and wears L. Chest is 62 cm in M, 65 cm in L."], ["Fabric and care", "100% cotton. Wash cold, hang dry."], ["Shipping", "Two days in the EU, five elsewhere."]] }), part.grid({ h: "Wear it with", items: items.slice(1, 4), cols: 3 })]],
        ["Lookbook", "/lookbook", () => [intro.plain("Lookbook 014", "Last train", "Shot between 23:40 and 05:10 on the Porto metro, with friends of the brand.", { max: 240 }), part.mosaic({ pics: ["Two friends on an empty platform", "Boots on yellow line", "Reflection in train window", "Hood up under neon", "Sunrise over the depot"] }), part.wide("Empty carriage at dawn", 8), part.nudge({ h: "Seen enough?", t: "The pieces are waiting. For now.", b: ["Shop the drop", "/shop"] })]],
      ],
    };
  },
);

const skincare = template(
  {
    id: "skincare",
    name: "Sève",
    kind: "Skincare",
    hint: "Soft botanical calm: centred serif, tall pictures and a routine that unfolds on scroll.",
    theme: palette("Sève", ["#f6f4ee", "#e9eadf", "#2b3129", "#626a5d", "#56694a", "#ffffff", "#2b3a2c", "#f1f1e6"], ["Cormorant Garamond", "Figtree"], { size: 17, extra: { petal: "#ecd9cf", moss: "#b9c3a5" } }),
    look: { weight: 500, label: "caps", move: "fade", picture: "drift", button: 99, corner: 0, headline: "words", tones: ["swatch:moss", "swatch:petal", "theme:surface"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Morning oil", "Rosehip, squalane", "€48"], ["Quiet cream", "Oat, ceramides", "€56"], ["Dew mist", "Rose water, aloe", "€28"], ["Clay hour", "Weekly mask", "€34"], ["Soft wash", "Milk cleanser", "€26"], ["Night balm", "Bakuchiol", "€62"]];
    return {
      nav: () => nav.middle([["Shop", "/shop"], ["Ritual", "/ritual"]], ["Bag", "/shop"], { plain: true, pin: true }),
      footer: () => foot.small([["Shop", "/shop"], ["Ritual", "/ritual"], ["Contact", `mailto:${MAIL}`]], "© Sève Botanique, Lyon. Cruelty free.", { bg: "theme:surface" }),
      pages: [
        ["Home", "/", () => [
          hero.triptych({ l: "Botanical skincare", h: "Skin, given\ntime.", t: "Six formulas from cold-pressed plants, made in small batches near Lyon. Nothing to rush, nothing to hide.", b: ["Find your ritual", "/shop"], pics: ["Hand holding a glass dropper bottle", "Profile of a woman in window light"], max: 120 }),
          part.facts(["98% natural origin", "Refillable glass", "Dermatologist tested", "Made in France"], { bg: "theme:surface" }),
          part.grid({ h: "The essentials", t: "Start with one. Add another when your skin asks for it.", items: items.slice(0, 3), cols: 3, tall: 6 }),
          part.story([["Cleanse", "Massage Soft wash into dry skin for a full minute. Rinse with warm water."], ["Feed", "Three drops of Morning oil, pressed in with your palms while the skin is still damp."], ["Seal", "A small amount of Quiet cream, from the centre of the face outwards."]], { bg: "swatch:petal", left: true }),
          part.split({ l: "What's inside", h: "Pressed,\nnot processed", t: "We buy rosehip from two growers in the Drôme and press it within a day of harvest. The oil keeps its colour, its scent and most of its vitamins.", b: ["Our ingredients", "/ritual"], pic: "Rosehips drying on linen", edge: true, height: 10 }),
          part.quote({ h: "“My shelf used to hold fourteen things. Now it holds three, and my skin has never been calmer.”", who: "Camille, Marseille" }),
        ]],
        ["Shop", "/shop", () => [intro.center("Shop", "All formulas", "Six products that work alone or together. Every bottle can be refilled."), part.grid({ items, cols: 3, tall: 6 })]],
        ["Morning oil", "/shop/morning-oil", () => [part.buy({ l: "Face oil", h: "Morning oil", price: "€48 for 30 ml, €36 refill", t: "A light oil that sinks in quickly and leaves a soft glow. Good for dry, normal and tired skin.", b: ["Add to bag", "#"], pics: ["Bottle on stone with shadow", "Oil drop on skin"], details: [["Ingredients", "Rosehip seed oil, squalane, vitamin E, neroli."], ["How to use", "Three drops on damp skin, morning or evening."], ["Refills", "Send the bottle back or order a pouch."]], flip: true }), part.quotes({ h: "Loved for years", items: [["The only oil that doesn't sit on top of my skin.", "Inès"], ["I finish a bottle every two months and refill it.", "Paul"], ["Smells like a garden after rain.", "Lotte"]] })]],
        ["Ritual", "/ritual", () => [intro.picture("The ritual", "Five slow\nminutes", "A routine should be the calmest part of the day. Here is ours, morning and evening.", "Linen towel and three bottles by a sink"), part.steps({ h: "Morning", items: [["Rinse", "Lukewarm water only."], ["Mist", "Two sprays of Dew mist."], ["Oil", "Three drops, pressed in."], ["Protect", "Your favourite SPF on top."]] }), part.faq({ h: "Good to know", items: [["Is it safe during pregnancy?", "All products except Night balm. When in doubt, ask your doctor."], ["How long does a bottle last?", "About two months with daily use."], ["Do you test on animals?", "Never, and neither do our suppliers."]], center: true, bg: "theme:surface" })]],
      ],
    };
  },
);

const coffee = template(
  {
    id: "coffee",
    name: "Halfmoon",
    kind: "Coffee roaster",
    hint: "Bold orange and espresso brown, with tasting notes and a subscription.",
    theme: palette("Halfmoon", ["#fbf3e4", "#f3e2c4", "#2a1710", "#6f5345", "#c8451b", "#ffffff", "#2a1710", "#fbf3e4"], ["Bricolage Grotesque", "DM Sans"], { size: 17, radius: 20, extra: { sky: "#a9cbd6", butter: "#f4c25b" } }),
    look: { weight: 700, label: "plain", picture: "unzoom", button: 99, tones: ["swatch:butter", "swatch:sky", "theme:surface"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Lunar", "Chocolate, plum, hazelnut", "€13"], ["Tide", "Peach, honey, black tea", "€15"], ["Eclipse", "Dark cocoa, molasses", "€12"], ["Halo", "Jasmine, bergamot", "€18"], ["Low light", "Decaf, caramel", "€14"], ["Orbit", "Espresso blend", "€13"]];
    return {
      nav: () => nav.bar([["Coffee", "/coffee"], ["Subscribe", "/subscribe"], ["Cafés", "/cafes"]], ["Order", "/coffee"]),
      footer: () => foot.invite("Good mornings,\ndelivered.", ["Start a subscription", "/subscribe"], [["Roastery", "Mlinska 14, Novi Sad\nMon to Fri, 8 to 16"], ["Shop", "Beans\nEquipment\nGifts"], ["Say hello", `${MAIL}\nInstagram`]], "© Halfmoon Coffee"),
      pages: [
        ["Home", "/", () => [
          hero.split({ l: "Roasted every Tuesday", h: "Wake up\nto better\ncoffee.", t: "We roast on Tuesday, post on Wednesday, and you drink it on Thursday. It really does taste different.", b: ["Shop beans", "/coffee"], b2: ["Subscribe", "/subscribe"], pics: ["Coffee pouring into a cup, steam in sunlight"], flip: true, bg: "swatch:butter", height: 10 }),
          part.strip(["Roasted Tuesday", "Posted Wednesday", "Poured Thursday"], { bg: "theme:accent", size: 40 }),
          part.cards({ l: "What do you like?", h: "Pick by taste, not by country", items: [["Comforting", "Chocolate and nuts", "Low acidity, lovely with milk. Start with Lunar."], ["Bright", "Fruit and honey", "Light roast, best as filter. Start with Tide."], ["Strong", "Dark and deep", "For the moka pot and long mornings. Start with Eclipse."]], fills: ["theme:surface", "swatch:sky", "theme:dark"], go: ["All coffee →", "/coffee"] }),
          part.feature({ l: "This week", h: "On the roaster", pic: "Coffee bags on a wooden counter", items: items.slice(0, 5), b: ["Order beans", "/coffee"] }),
          part.stats([["9", "farms we visit ourselves"], ["48 h", "from roaster to door"], ["€2.10", "above the fair trade price, per kilo"]], { bg: "theme:dark" }),
          part.split({ l: "Our cafés", h: "Come in,\nwe're open", t: "Two small bars in Novi Sad with fresh pastry, loud records and the beans of the week on filter.", b: ["Find a café", "/cafes"], pic: "Barista laughing behind the counter", flip: true }),
        ]],
        ["Coffee", "/coffee", () => [intro.plain("Coffee", "Fresh beans", "250 g bags, whole or ground to order. Free delivery from three bags."), part.grid({ items, cols: 3 }), part.faq({ h: "Brewing\nhelp", items: [["Which grind do I choose?", "Tell us your brewer at checkout and we'll match it."], ["How long do beans stay fresh?", "Best within six weeks of the roast date on the bag."], ["Do you sell to cafés?", "Yes. Write to us and we'll bring samples."]], bg: "theme:surface" })]],
        ["Subscribe", "/subscribe", () => [intro.center("Subscription", "Never run out", "Skip, swap or stop whenever you like. Every plan ships free."), part.tiers({ items: [["Solo", "€24", "two bags a month", ["Roaster's choice", "Free delivery"]], ["Household", "€44", "four bags a month", ["Pick your own coffees", "Free delivery", "10% off equipment"], true], ["Office", "€98", "ten bags a month", ["Any mix", "Free grinder loan", "Monthly invoice"]]], b: ["Subscribe", `mailto:${MAIL}`] })]],
        ["Cafés", "/cafes", () => [part.visit({ l: "Café and roastery", h: "See it\nroasting", address: "Mlinska 14, Novi Sad, Serbia", t: "Mlinska 14, Novi Sad. The roaster runs on Tuesdays; come and smell it.", b: ["Get directions", "https://maps.google.com"] }), part.mosaic({ pics: ["Bar seats by the window", "Croissant on blue plate", "Record player", "Barista pouring", "Terrace in the sun"] })]],
      ],
    };
  },
);

const furniture = template(
  {
    id: "furniture",
    name: "Norr",
    kind: "Furniture",
    hint: "Quiet Scandinavian grid with one enormous word and lots of air.",
    theme: palette("Norr", ["#efeeeb", "#e2e0da", "#1b1c1a", "#66665f", "#1b1c1a", "#ffffff", "#1b1c1a", "#efeeeb"], ["Manrope", "Manrope"], { extra: { oak: "#c9ac86", fog: "#c8ccc9" } }),
    look: { weight: 500, label: "plain", move: "fade", picture: "drift", tones: ["swatch:fog", "swatch:oak", "theme:surface"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Ro lounge chair", "Oiled oak, wool", "€890"], ["Lav sofa", "Three seats, linen", "€2,400"], ["Bord table", "Solid oak, 220 cm", "€1,650"], ["Stig stool", "Stacks to six", "€180"], ["Hylle shelf", "Modular, ash", "€640"], ["Lys lamp", "Paper and brass", "€260"]];
    return {
      nav: () => nav.line("Furniture for\nsmaller homes", [["Collection", "/collection"], ["Materials", "/materials"], ["Showroom", "/showroom"]]),
      footer: () => foot.desk("Designed in Aarhus and built in two family workshops. Delivered flat, assembled in minutes.", [["Shop", "[Collection](/collection)\n[Materials](/materials)"], ["Visit", "[Showroom](/showroom)\nBy appointment"]], "© Norr ApS"),
      pages: [
        ["Home", "/", () => [
          hero.poster({ l: "Collection 06", h: "Less, longer.", t: "Seating, tables and shelves for people who would rather buy once. Solid wood, removable covers and spare parts for thirty years.", b: ["View collection", "/collection"], pics: ["Lounge chair alone in a bright empty room"], height: 9 }),
          part.stagger({ items: items.slice(0, 4) }),
          part.statement({ l: "The idea", h: "A chair should outlive its fashion. So we draw it slowly, test it for years and keep every screw in stock.", b: ["Our materials", "/materials"] }),
          part.wide("Oak boards stacked in a workshop", 8),
          part.specs({ l: "Promises", h: "In writing", items: [["Warranty", "Thirty years on all wooden frames."], ["Covers", "Removable, washable, replaceable."], ["Parts", "Any part, any year, sent within a week."], ["Returns", "Live with it for 100 days first."]] }),
        ]],
        ["Collection", "/collection", () => [intro.beside("06", "Collection", "Six pieces. Each comes in oak, ash or black-stained ash.", { max: 150 }), part.grid({ items, cols: 2, tall: 7 })]],
        ["Ro lounge chair", "/collection/ro", () => [part.buy({ l: "Seating", h: "Ro lounge\nchair", price: "From €890", t: "A low chair with a wide seat, made for reading and for falling asleep while reading. The frame is held by joints, not glue.", b: ["Order", "#"], pics: ["Chair three-quarter view", "Joint detail", "Chair by a window"], details: [["Dimensions", "72 wide, 78 deep, 74 high, seat at 38 cm."], ["Materials", "Oiled oak and wool from Gotland."], ["Delivery", "Four to six weeks, carried into the room."]] }), part.wide("The chair in a small reading corner", 8)]],
        ["Materials", "/materials", () => [intro.plain("Materials", "Wood, wool,\nlinen", "Three materials that get better with use. We don't work with anything else."), part.listing({ items: [["Oak", "From managed forests in Jutland. Oiled, never varnished, so scratches can be sanded away.", "Frames", ["See pieces", "/collection"]], ["Wool", "Woven in Gotland from undyed yarn. Naturally hard to stain.", "Covers", ["See pieces", "/collection"]], ["Linen", "Heavy Belgian linen that softens each summer.", "Covers", ["See pieces", "/collection"]]] })]],
        ["Showroom", "/showroom", () => [part.contact({ l: "Showroom", h: "Come and\nsit down", t: "The best way to choose a chair is to stay in it for an hour. We'll make coffee.", b: ["Book a visit", `mailto:${MAIL}`], cols: [["Address", "Mejlgade 48\nAarhus"], ["Hours", "Thu to Sat\n11 to 17"], ["Call", "+45 00 00 00 00"]], pic: "Showroom with chairs in morning light" })]],
      ],
    };
  },
);

const jewellery = template(
  {
    id: "jewellery",
    name: "Ondine",
    kind: "Fine jewellery",
    hint: "Deep green and warm gold, with a card laid over a wide picture.",
    theme: palette("Ondine", ["#f8f5ee", "#ece5d6", "#16302a", "#5c6b64", "#17453a", "#f7edd8", "#0e2620", "#f0e6d0"], ["Italiana", "Work Sans"], { extra: { gold: "#c9a96a", shell: "#e7d6c6" } }),
    look: { weight: 400, label: "caps", move: "blur", picture: "slowzoom", headline: "focus", tones: ["swatch:shell", "swatch:gold", "theme:accent"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Tidal ring", "18k gold, sapphire", "€1,450"], ["Reed earrings", "Recycled gold", "€680"], ["Moonwake pendant", "Baroque pearl", "€540"], ["Kelp bracelet", "Hand-forged", "€920"], ["Harbour signet", "Engraved to order", "€1,100"], ["Drift studs", "Grey diamonds", "€760"]];
    return {
      nav: () => nav.masthead([["Collections", "/collections"], ["Bespoke", "/bespoke"], ["Atelier", "/atelier"]], { size: 72 }),
      footer: () => foot.giant("Ondine", [["Atelier", "Rua das Flores 21\nLisbon"], ["Appointments", `${MAIL}\n+351 000 000 000`], ["Care", "Resizing, polishing\nand repairs for life"]], "© Ondine Jewellery"),
      pages: [
        ["Home", "/", () => [
          hero.overlap({ l: "The Tidal collection", h: "Shaped by\nwater,\nheld in gold", t: "Rings and pendants cast from forms we find on the Atlantic shore. Each one is finished by hand in Lisbon.", b: ["See the collection", "/collections"], pics: ["Gold ring on wet stone"], height: 11 }),
          part.manifesto({ h: "We make about two hundred pieces a year. That is as many as five pairs of hands can finish well.", max: 56 }),
          part.grid({ items: items.slice(0, 3), cols: 3, tall: 6 }),
          part.split({ l: "Bespoke", h: "A ring that\nstarts with you", t: "Bring a stone, a sketch or only a feeling. We draw it, cast it in silver so you can wear it for a week, then make it in gold.", b: ["Begin a commission", "/bespoke"], pic: "Jeweller sketching a ring", bg: "theme:dark", flip: true, edge: true }),
          part.mosaic({ l: "From the bench", h: "Made in Rua das Flores", pics: ["Bench with files and tweezers", "Molten gold", "Pearls sorted by colour", "Hands setting a stone", "Finished rings on velvet"] }),
        ]],
        ["Collections", "/collections", () => [intro.center("Collections", "Tidal", "Six pieces in recycled 18k gold, in stock or made in four weeks."), part.grid({ items, cols: 3, tall: 6 })]],
        ["Bespoke", "/bespoke", () => [intro.picture("Bespoke", "Yours\nalone", "Engagement rings, heirlooms made new, and gifts with a story. Commissions start at €1,800.", "Ring sketch with gemstones beside it"), part.timeline({ l: "How it goes", h: "Eight weeks,\nfour meetings", items: [["Week 1", "We talk", "An hour in the atelier or on a call. No fee, no pressure."], ["Week 2", "You choose", "Three drawings and a selection of stones."], ["Week 4", "You try", "A silver version to wear at home."], ["Week 8", "It's yours", "Collected in person or sent insured."]] }), part.nudge({ h: "Begin a\ncommission", t: "Tell us the occasion and the date you need it by.", b: ["Book an appointment", `mailto:${MAIL}`], bg: "theme:accent" })]],
        ["Atelier", "/atelier", () => [intro.plain("Atelier", "Five pairs\nof hands", "Ondine is a goldsmith's workshop first and a shop second."), part.team({ items: [["Marta Reis", "Founder, goldsmith"], ["Tomás Lima", "Stone setter"], ["Clara Dias", "Designer"], ["Rui Costa", "Caster"]] }), part.quote({ h: "“They remade my grandmother's brooch into three rings, one for each sister. We all cried.”", who: "Helena, Cascais", bg: "swatch:shell" })]],
      ],
    };
  },
);

const sneakers = template(
  {
    id: "sneakers",
    name: "STRIDE",
    kind: "Sneaker brand",
    hint: "One shoe in front of a giant word, tech specs and a colourway grid.",
    theme: palette("STRIDE", ["#f2f2f2", "#e3e3e3", "#111111", "#5d5d5d", "#d92414", "#ffffff", "#111111", "#ffffff"], ["Archivo", "Archivo"], { radius: 6, extra: { ice: "#c9dbe6", volt: "#e6ff3f" } }),
    look: { weight: 700, caps: true, label: "tag", move: "slide", picture: "hoverzoom", tones: ["swatch:ice", "theme:surface", "swatch:volt"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Stride 3 Ice", "Daily trainer", "$150"], ["Stride 3 Volt", "Daily trainer", "$150"], ["Stride Race", "Carbon plate", "$240"], ["Stride Trail", "Lugged sole", "$170"], ["Stride Slip", "Recovery", "$80"], ["Stride Kids", "Sizes 28 to 35", "$90"]];
    return {
      nav: () => nav.bar([["Shoes", "/shoes"], ["Technology", "/technology"]], ["Shop now", "/shoes"], { pin: true }),
      footer: () => foot.giant("STRIDE", [["Shop", "Daily\nRace\nTrail"], ["Support", "Find your size\n60-day trial\nReturns"], ["Club", "Runs every Thursday\nStrava"]], "© Stride Running Co.", { bg: "theme:accent" }),
      pages: [
        ["Home", "/", () => [
          hero.product({ l: "New", h: "Stride 3", word: "FASTER", t: "Out now in five colours. Free 60-day trial, muddy or not.", b: ["Shop Stride 3", "/shoes"], left: ["218 grams", "Lighter than the phone in your pocket plus its case."], right: ["39 mm", "Of soft foam that gives back what you put in."], pics: ["Stride 3 shoe, side view, floating"] }),
          part.strip(["Run easy", "Run long", "Run it again"], { bg: "theme:dark", size: 64 }),
          part.grid({ l: "Line-up", h: "Pick your pace", go: ["All shoes →", "/shoes"], items: items.slice(0, 4), cols: 2, tall: 5 }),
          part.bento({ l: "Technology", h: "What's under you", items: [["Foam", "82% energy return", "Measured after 500 km, when most foams have given up."], ["Upper", "One piece", "Knitted without seams, so nothing rubs."], ["Outsole", "Wet grip", "Rubber from bike tyres."], ["Fit", "Two widths in every size", "Because feet aren't all the same shape, and never were."]], pic: "Shoe cut in half to show the layers", fills: ["theme:accent", "swatch:ice", "theme:surface", "theme:dark"] }),
          part.quotes({ items: [["Took nine minutes off my marathon. Fine, the training helped too.", "Dana, 3:21"], ["First shoe my physio didn't argue with.", "Oskar, 42 km a week"], ["I bought the second pair before the first wore out.", "Mei, trail runner"]] }),
        ]],
        ["Shoes", "/shoes", () => [intro.plain("Shoes", "All shoes", "Run in them for 60 days. If they're not right, send them back dirty.", { max: 230 }), part.grid({ items, cols: 3 })]],
        ["Stride 3", "/shoes/stride-3", () => [part.buy({ l: "Daily trainer", h: "Stride 3", price: "$150", t: "The one shoe for easy days, long days and the odd fast one. Soft at the heel, quick at the toe.", b: ["Add to cart", "#"], pics: ["Side view", "Outsole", "On foot, mid-stride"], details: [["Weight and drop", "218 g in EU 42, 8 mm drop."], ["Sizing", "True to size. Wide feet: choose the W fit."], ["Trial", "60 days, free returns, no questions."]] }), part.specs({ h: "The numbers", items: [["Heel", "39 mm"], ["Toe", "31 mm"], ["Foam", "Supercritical nylon"], ["Life", "700 to 900 km"]] })]],
        ["Technology", "/technology", () => [intro.beside("Lab", "Built on\nthe run", "Forty testers, two years and 61,000 km before the first pair went on sale."), part.story([["The foam", "Nitrogen blown into nylon beads under pressure. Light, springy and slow to wear out."], ["The shape", "A gentle curve from heel to toe that rolls you forward."], ["The knit", "Open where you sweat, tight where you need hold."]], { bg: "theme:dark" }), part.stats([["61,000", "test kilometres"], ["40", "runners"], ["17", "prototypes"]])]],
      ],
    };
  },
);

const toys = template(
  {
    id: "toys",
    name: "Pip & Moss",
    kind: "Toys and kids",
    hint: "Rounded, colourful tiles with floating shapes and shopping by age.",
    theme: palette("Pip & Moss", ["#fffaf0", "#ffeccc", "#26324b", "#5b6680", "#e4572e", "#1b1411", "#26324b", "#fffaf0"], ["Outfit", "Outfit"], { size: 18, radius: 32, extra: { mint: "#a8dcc4", sky: "#a9d2f3", sun: "#ffce54", pink: "#ffc2cc" } }),
    look: { weight: 700, label: "plain", picture: "unzoom", button: 99, corner: 32, tones: ["swatch:mint", "swatch:sun", "swatch:sky", "swatch:pink"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Stacking hills", "From 1 year", "€32"], ["Post office", "From 3 years", "€58"], ["Bear on wheels", "From 1 year", "€44"], ["Forest memory", "From 4 years", "€18"], ["Little orchestra", "From 2 years", "€49"], ["Marble mountain", "From 5 years", "€75"], ["Shadow puppets", "From 3 years", "€22"], ["Big blocks", "From 1 year", "€64"]];
    return {
      nav: () => nav.middle([["Toys", "/toys"], ["Gifts", "/gifts"], ["About", "/about"]], ["Shop toys", "/toys"], { bg: "swatch:sun" }),
      footer: () => foot.invite("Go on,\nplay a bit.", ["Shop toys", "/toys"], [["Shop", "By age\nGifts\nSpare parts"], ["Help", "Delivery\nReturns, 60 days\nSafety"], ["Hello", MAIL]], "© Pip & Moss"),
      pages: [
        ["Home", "/", () => [
          hero.bento({ l: "Wooden toys", h: "Toys that\ndon't need\ncharging", t: "Made from beech, painted with food-safe colour and tested by real, very strict children.", b: ["Shop by age", "/toys"], fact: ["0", "batteries, screens or sounds you can't turn off"], note: ["Free gift wrap in October", "Early birds get the good paper."], pics: ["Child stacking wooden hills", "Wooden bear", "Toys on a striped rug"], tiles: ["theme:accent", "swatch:mint", "swatch:sky"] }),
          part.cards({ h: "How old are they?", items: [["1 to 2", "Grab and stack", "Big shapes for small hands."], ["3 to 4", "Pretend and tell", "Post offices, shops and puppets."], ["5 to 7", "Build and solve", "Marble runs that actually run."], ["8 and up", "Think and beat dad", "Games with proper rules."]], cols: 4, fills: ["swatch:pink", "swatch:sun", "swatch:mint", "swatch:sky"], go: ["All toys →", "/toys"] }),
          part.grid({ h: "Current favourites", items: items.slice(0, 4), cols: 4, tall: 4 }),
          part.split({ l: "Built to be thrown", h: "Handed down,\nnot thrown out", t: "Lost a wheel? We sell every part. Outgrown it? Send it back and we'll give it to a nursery and you a discount.", list: ["Spare parts for ten years", "Beech from Slovenia", "Tested to EN 71"], pic: "Two siblings sharing a toy train", bg: "swatch:sky" }),
          part.quotes({ h: "Reviews from the floor", items: [["My son sleeps with the bear. The wheels are not comfortable. He doesn't care.", "Ana, mother of two"], ["Survived three children and a flight of stairs.", "Marko"], ["The only toy I don't hide after bedtime.", "Jelena"]], fills: ["swatch:sun", "swatch:pink", "swatch:mint"] }),
        ]],
        ["Toys", "/toys", () => [intro.center("All toys", "What shall\nwe play?", "Everything here ships in two days, wrapped if you ask nicely.", { bg: "swatch:mint" }), part.grid({ items, cols: 4, tall: 4 })]],
        ["Marble mountain", "/toys/marble-mountain", () => [part.buy({ l: "From 5 years", h: "Marble\nmountain", price: "€75", t: "Forty-two pieces, twelve marbles and endless ways to go wrong before it goes right.", b: ["Add to basket", "#"], pics: ["Marble run set up on a table", "Child watching a marble", "All pieces laid out"], details: [["In the box", "42 beech pieces, 12 glass marbles, a booklet with ten builds."], ["Safety", "Small parts, not for under 3."], ["Delivery", "Two days. Gift wrap €3."]] }), part.grid({ h: "Goes well with", items: items.slice(3, 6), cols: 3 })]],
        ["Gifts", "/gifts", () => [intro.plain("Gifts", "Be the fun\nauntie", "Three bundles, wrapped, with a card in your own words."), part.tiers({ items: [["Little one", "€35", "for a first birthday", ["One toy", "Wrapping", "Card"]], ["Big fuss", "€70", "for the favourite", ["Two toys", "Wrapping", "Card", "Name burned in the wood"], true], ["Whole class", "€120", "for a nursery", ["Five toys", "Spare parts", "Invoice"]]], b: ["Choose this", "/toys"] })]],
        ["About", "/about", () => [intro.picture("About", "A small\nworkshop", "Pip is a carpenter. Moss is the dog. The rest of us sand, paint and pack.", "Workshop with toys on a shelf and a dog"), part.columns({ items: [["Wood", "Beech from forests that are replanted."], ["Paint", "Water based, safe to chew."], ["People", "Eleven of us, all paid properly."]], numbers: true })]],
      ],
    };
  },
);

const perfume = template(
  {
    id: "perfume",
    name: "Vesper",
    kind: "Perfume house",
    hint: "Dark and slow: a moody first screen, scents listed by hour and rising dust.",
    theme: palette("Vesper", ["#1a1118", "#271a24", "#f1e6e4", "#b7a2a9", "#d9a78b", "#1a1118", "#0f090e", "#f1e6e4"], ["Cinzel", "EB Garamond"], { size: 19, extra: { plum: "#4a2a40", rust: "#7b3f34" } }),
    look: { weight: 400, label: "serif", move: "blur", picture: "slowzoom", headline: "letters", tones: ["swatch:plum", "swatch:rust", "theme:surface"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Scents", "/scents"], ["Samples", "/samples"], ["House", "/house"]], ["Bag", "/scents"], { plain: true }),
    footer: () => foot.small([["Scents", "/scents"], ["Samples", "/samples"], ["House", "/house"], ["Contact", `mailto:${MAIL}`]], "© Vesper Parfums, Grasse"),
    pages: [
      ["Home", "/", () => [
        hero.photo({ l: "Seven scents for seven hours", h: "The evening\nhas a scent", t: "Extraits composed in Grasse, each around a single hour between dusk and dawn.", b: ["Discover the hours", "/scents"], facts: [["30%", "perfume oil"], ["12 h", "on skin"], ["50 ml", "refillable flacon"]], rows: 12, fx: { bg: { id: "dust" } } }),
        part.rows({ l: "The hours", h: "From dusk to dawn", items: [["Seven", "Fig, dust, warm stone", "€145"], ["Nine", "Tobacco, honey", "€145"], ["Eleven", "Black tea, leather", "€160"], ["Three", "Iris, cold smoke", "€160"]], href: "/scents" }),
        part.split({ l: "Eleven", h: "Leather, tea\nand rain", t: "A coat left by the door. It opens with bergamot, settles into black tea and stays on the collar until morning.", b: ["Try a sample", "/samples"], pic: "Perfume bottle beside a teacup, low light", edge: true, height: 10, bg: "swatch:plum" }),
        part.quote({ h: "“People don't ask what I'm wearing. They ask where I've been.”", who: "Léa, wears Nine", max: 56 }),
        part.nudge({ h: "Start with\nthe samples", t: "All seven in 2 ml vials. The price comes off your first bottle.", b: ["Order samples", "/samples"], bg: "theme:surface" }),
      ]],
      ["Scents", "/scents", () => [intro.center("Scents", "Seven hours", "Wear one, or change as the night does."), part.grid({ items: [["Seven", "Fig, dust, warm stone", "€145"], ["Eight", "Fig leaf, salt", "€145"], ["Nine", "Tobacco, honey", "€145"], ["Eleven", "Black tea, leather", "€160"], ["One", "Saffron, skin", "€160"], ["Three", "Iris, cold smoke", "€160"]], cols: 3, tall: 6 })]],
      ["Eleven", "/scents/eleven", () => [part.buy({ l: "Extrait de parfum", h: "Eleven", price: "€160, 50 ml", t: "Black tea, wet leather, a little birch smoke. For the hour when guests leave and the good conversation starts.", b: ["Add to bag", "#"], pics: ["Dark glass flacon", "Leather and tea leaves"], details: [["Top", "Bergamot, pink pepper."], ["Heart", "Black tea, iris root."], ["Base", "Leather, birch, musk."]], flip: true })]],
      ["Samples", "/samples", () => [intro.picture("Samples", "Wear before\nyou choose", "Skin changes everything. Take a week with each hour.", "Seven small vials in a dark box"), part.steps({ h: "How it works", items: [["Order", "Seven vials for €28, posted free."], ["Wear", "One a day, on clean skin."], ["Choose", "€28 off your first bottle."]] })]],
      ["House", "/house", () => [intro.plain("The house", "Made at\nnight", "Perfumer Anouk Vidal worked nights for years. She says the nose is more honest when the city is quiet."), part.wide("Perfumer's organ with hundreds of small bottles", 8), part.columns({ items: [["Grasse", "Composed, blended and aged in our own cellar for ten weeks."], ["Refills", "Bring the flacon back, or order a pouch for half the price."], ["Nothing hidden", "Every ingredient is printed on the box."]] })]],
    ],
  }),
);

const plants = template(
  {
    id: "plants",
    name: "Fernweh",
    kind: "Plant shop",
    hint: "Fresh greens, a collage of leaves and plants sorted by light.",
    theme: palette("Fernweh", ["#f3f6ec", "#dfe8d1", "#173322", "#557060", "#256b43", "#ffffff", "#143021", "#eaf3df"], ["Fraunces", "Figtree"], { size: 17, radius: 18, extra: { lime: "#c8e08a", clay: "#d98f68" } }),
    look: { weight: 500, label: "dot", picture: "drift", button: 99, tones: ["swatch:lime", "theme:accent", "swatch:clay"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Monstera", "Bright, no direct sun", "€39"], ["Boston fern", "Bathroom friendly", "€19"], ["Rubber plant", "Hard to kill", "€45"], ["String of pearls", "Sunny shelf", "€16"], ["Calathea", "Low light", "€29"], ["Olive tree", "Balcony", "€85"], ["Snake plant", "Any corner", "€24"], ["Peace lily", "Shade", "€22"]];
    return {
      nav: () => nav.bar([["Plants", "/plants"], ["Care", "/care"], ["Visit", "/visit"]], ["Shop plants", "/plants"]),
      footer: () => foot.desk("A greenhouse on the edge of town that also happens to deliver.", [["Shop", "[Plants](/plants)\n[Plant care](/care)"], ["Greenhouse", "[Visit us](/visit)\nOpen every day"]], "© Fernweh Plants", { bg: "theme:dark" }),
      pages: [
        ["Home", "/", () => [
          hero.collage({ l: "Grown here, not shipped in", h: "Bring the\noutside in.", t: "Two hundred kinds of houseplant, raised in our own greenhouse and delivered in reusable pots.", b: ["Shop plants", "/plants"], b2: ["Plant care", "/care"], pics: ["Tall monstera against a green wall", "Hands repotting a fern", "Small plants on a windowsill"], bg: "theme:surface" }),
          part.cards({ h: "How much light have you got?", items: [["Plenty", "Sunny window", "Olive trees, succulents and string of pearls."], ["Some", "Bright, no direct sun", "Monstera, rubber plants and most ferns."], ["Hardly any", "Dark corner", "Snake plant, peace lily and patience."]], fills: ["swatch:lime", "theme:accent", "theme:dark"] }),
          part.grid({ h: "Doing well right now", go: ["All plants →", "/plants"], items: items.slice(0, 4), cols: 4, tall: 5 }),
          part.split({ l: "The greenhouse promise", h: "Alive in 30 days,\nor we replace it", t: "Every plant rests with us for two weeks before it travels. If it sulks within a month, we send a new one.", list: ["Care card in every box", "Advice by message, for good", "Pots we take back"], pic: "Greenhouse aisle in morning mist", flip: true }),
          part.faq({ l: "Plant care", h: "Is it\ndying?", items: [["Yellow leaves", "Usually too much water. Let the top two centimetres dry out first."], ["Brown tips", "Dry air. Move it to the bathroom or mist it now and then."], ["Leaning over", "It's looking for light. Turn the pot a quarter each week."], ["No new leaves", "In winter that's normal. In summer, feed it."]], bg: "theme:surface", b: ["Ask us", `mailto:${MAIL}`] }),
        ]],
        ["Plants", "/plants", () => [intro.plain("Plants", "Find your\nplant", "Delivered in two days, in a box made for the trip."), part.grid({ items, cols: 4, tall: 5 })]],
        ["Monstera", "/plants/monstera", () => [part.buy({ l: "Bright, no direct sun", h: "Monstera", price: "€39, about 60 cm tall", t: "The plant that started the whole thing. Grows fast, forgives a lot and gets better leaves every year.", b: ["Add to basket", "#"], pics: ["Whole plant in a clay pot", "Leaf close-up", "In a living room"], details: [["Water", "Once a week in summer, half as often in winter."], ["Pets", "Not for nibbling. Keep it out of reach."], ["Pot", "Ships in a nursery pot, 17 cm."]] })]],
        ["Care", "/care", () => [intro.beside("Care", "Keep it\nalive", "Four habits cover nine plants out of ten."), part.steps({ h: "The basics", items: [["Look", "Check the soil with a finger before watering."], ["Water", "A lot, but rarely."], ["Turn", "A quarter turn every week."], ["Feed", "Once a month from March to September."]] })]],
        ["Visit", "/visit", () => [part.visit({ l: "Greenhouse", h: "Come and\nbreathe", address: "Zemunska 88, Belgrade, Serbia", t: "Zemunska 88, Belgrade. Bring a photo of your window and we'll find something for it.", b: ["Write to us", `mailto:${MAIL}`] })]],
      ],
    };
  },
);

const audio = template(
  {
    id: "audio",
    name: "Aural",
    kind: "Single tech product",
    hint: "A dark launch page for one product: scroll story, tech tiles and a comparison.",
    theme: palette("Aural", ["#08090c", "#14161c", "#f2f4f8", "#9aa1ae", "#8f7bff", "#0a0816", "#000000", "#f2f4f8"], ["Sora", "Inter"], { radius: 24, extra: { steel: "#2b303b", dusk: "#352c66" } }),
    look: { weight: 600, label: "plain", move: "blur", picture: "unzoom", button: 99, tones: ["swatch:steel", "swatch:dusk"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Overview", "/"], ["Sound", "/sound"], ["Specs", "/specs"]], ["Pre-order", "/buy"], { pin: true }),
    footer: () => foot.small([["Sound", "/sound"], ["Specs", "/specs"], ["Pre-order", "/buy"]], "© Aural Audio"),
    pages: [
      ["Home", "/", () => [
        hero.center({ l: "Aural One", h: "Hear the room.\nOr don't.", t: "Wireless headphones that learn the places you go, and quiet only the parts you'd rather skip.", b: ["Pre-order", "/buy"], b2: ["Listen closer", "/sound"], pics: ["Headphones in profile, lit from behind"], fx: { bg: { id: "aurora", amount: 45 } }, height: 8 }),
        part.stats([["60 h", "of battery"], ["248 g", "with everything in"], ["11 ms", "of delay"]]),
        part.story([["On the train", "The rumble goes. Announcements stay, because you'll need one of them."], ["At your desk", "Keyboard clatter fades to nothing. Your name still gets through."], ["At home", "Take them off and the music pauses. Put them on and it picks up mid-bar."]], { bg: "theme:surface" }),
        part.bento({ l: "Inside", h: "Small parts, big difference", items: [["Drivers", "40 mm, carbon", "Stiffer than steel at a fifth of the weight, so quiet details stay clear."], ["Mics", "Eight", "Six listen out, two listen in."], ["Charge", "5 min = 6 h", "Enough for a long flight."], ["Repair", "Every part can be replaced", "Cushions, battery and headband come off without tools."]], pic: "Exploded view of the headphone", fills: ["theme:accent", "theme:surface", "swatch:steel", "swatch:dusk"] }),
        part.compare({ h: "Noise, before and after", before: "Loud city crossing", after: "The same crossing, calm", tags: ["Street", "Aural"] }),
        part.invite({ h: "In your ears\nby March.", t: "€349. Pre-orders ship first, and you pay when they do.", b: ["Pre-order", "/buy"], fx: { bg: { id: "gradient", amount: 30 } }, bg: "theme:dark" }),
      ]],
      ["Sound", "/sound", () => [intro.center("Sound", "Tuned by\nmusicians", "Three engineers, two cellists and a drummer who complained about everything."), part.wide("Musician in a studio wearing the headphones", 8), part.columns({ items: [["Honest bass", "Deep when it's in the recording. Absent when it isn't."], ["Clear voices", "Podcasts at low volume, without leaning in."], ["Room to breathe", "Open-sounding, even with everything shut out."]] })]],
      ["Specs", "/specs", () => [intro.plain("Specs", "Every detail", "For people who scroll straight to this page. We see you."), part.specs({ h: "Aural One", items: [["Drivers", "40 mm carbon, 4 Hz to 40 kHz"], ["Battery", "60 h with noise control on"], ["Charging", "USB-C, 5 min for 6 h"], ["Bluetooth", "5.4, two devices at once"], ["Weight", "248 g"], ["In the box", "Case, USB-C cable, 3.5 mm cable"]] })]],
      ["Pre-order", "/buy", () => [part.buy({ l: "Ships in March", h: "Aural One", price: "€349", t: "Reserve a pair now. We charge your card only when it leaves the warehouse.", b: ["Pre-order", "#"], pics: ["Black pair", "Sand pair", "Folded in its case"], details: [["Colours", "Black, sand and night blue."], ["Trial", "100 days. Free returns."], ["Warranty", "Three years, battery included."]] }), part.faq({ h: "Before you order", items: [["When does it ship?", "First week of March, in order of reservation."], ["Can I cancel?", "Any time before it ships, with one click."], ["Do they work with cables?", "Yes, even when the battery is empty."]], center: true })]],
    ],
  }),
);

const books = template(
  {
    id: "books",
    name: "Marginalia",
    kind: "Bookshop",
    hint: "A paper-coloured shop that opens on this month's list in large serif type.",
    theme: palette("Marginalia", ["#f7f1e3", "#ece2cb", "#221c15", "#6b5f4e", "#a3261c", "#fff8ea", "#221c15", "#f7f1e3"], ["EB Garamond", "EB Garamond"], { size: 20, extra: { ink: "#2f4858", moss: "#7c8a5a", rose: "#d8a59a" } }),
    look: { weight: 500, label: "serif", move: "fade", picture: "tone", tones: ["swatch:ink", "swatch:rose", "swatch:moss", "theme:surface"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["The Salt Road", "Ivana Petrović", "€18"], ["Notes on Rain", "Thomas Hale", "€14"], ["A House of Keys", "Noor Amiri", "€21"], ["Slow Maps", "Erik Lund", "€16"], ["The Orchard Year", "Beatriz Sol", "€19"], ["Night Ferries", "Jun Okada", "€17"], ["Small Weather", "Ada Finch", "€13"], ["Letters Unsent", "Marek Zima", "€15"]];
    return {
      nav: () => nav.masthead([["Books", "/books"], ["Events", "/events"], ["Book club", "/club"], ["The shop", "/shop"]], { size: 84 }),
      footer: () => foot.desk("An independent bookshop with creaking floors, a cat and strong opinions.", [["Browse", "[Books](/books)\n[Book club](/club)"], ["Come in", "[The shop](/shop)\nTuesday to Sunday"]], "© Marginalia Books"),
      pages: [
        ["Home", "/", () => [
          hero.index({ l: "December", h: "What we're reading", t: "Four books our staff wouldn't stop talking about this month. Hand-picked, hand-wrapped, hand-delivered if you live nearby.", items: [["The Salt Road", "Ivana Petrović", "€18"], ["Notes on Rain", "Thomas Hale", "€14"], ["A House of Keys", "Noor Amiri", "€21"], ["Slow Maps", "Erik Lund", "€16"]], href: "/books", max: 120 }),
          part.split({ l: "The shop", h: "Three rooms,\nnine thousand\nbooks", t: "Fiction by the door, history up the stairs and poetry in the room with the good chair. Nobody will ask if you need help, unless you look like you do.", b: ["Plan a visit", "/shop"], pic: "Reader in an armchair between tall shelves", bg: "theme:surface" }),
          part.grid({ h: "New on the front table", go: ["All books →", "/books"], items: items.slice(4, 8), cols: 4, tall: 6 }),
          part.quote({ h: "“I came in for a birthday card and left with four novels and a dinner invitation.”", who: "Overheard at the till", max: 60 }),
          part.timeline({ l: "Events", h: "Evenings at\nthe shop", items: [["8 Jan", "Ivana Petrović reads", "From The Salt Road, with questions and wine. Free, but save a chair."], ["15 Jan", "Poetry, out loud", "Bring one poem. Yours or anyone's."], ["22 Jan", "Children's hour", "Stories at ten in the morning. Biscuits involved."]] }),
          part.nudge({ h: "A book a month,\nchosen for you", t: "Tell us three you loved. We'll post you the fourth.", b: ["Join the club", "/club"], bg: "theme:accent" }),
        ]],
        ["Books", "/books", () => [intro.center("Books", "On our shelves", "A small selection of what's in. Ask for anything else and we'll have it in two days."), part.grid({ items, cols: 4, tall: 6 })]],
        ["Events", "/events", () => [intro.plain("Events", "Come and\nlisten", "Thirty chairs, one lamp and a different voice each week."), part.rows({ items: [["Ivana Petrović", "Reading, 8 January", "Save a chair"], ["Poetry, out loud", "Open evening, 15 January", "Save a chair"], ["Children's hour", "Stories, 22 January", "Save a chair"], ["Translators' night", "Talk, 29 January", "Save a chair"]], href: `mailto:${MAIL}` })]],
        ["Book club", "/club", () => [intro.picture("Book club", "One book,\nevery month", "Chosen by a person who read your letter, not by a machine that read your clicks.", "Wrapped book with a handwritten note"), part.tiers({ items: [["Three months", "€54", "a good gift", ["Three books", "A note with each"]], ["A year", "€198", "best value", ["Twelve books", "A note with each", "Free events"], true], ["Children", "€42", "three months", ["Three picture books", "Ages 2 to 9"]]], b: ["Choose this", `mailto:${MAIL}`] })]],
        ["The shop", "/shop", () => [part.visit({ l: "The shop", h: "Mind\nthe cat", address: "Dositejeva 12, Belgrade, Serbia", t: "Dositejeva 12, Belgrade. The bell is broken, just push.", b: ["Write to us", `mailto:${MAIL}`] }), part.mosaic({ pics: ["Shop window at dusk", "Cat asleep on atlases", "Staircase lined with books", "Handwritten shelf labels", "Armchair and lamp"] })]],
      ],
    };
  },
);

const wine = template(
  {
    id: "wine",
    name: "Côte & Fils",
    kind: "Wine estate",
    hint: "One vintage as a giant figure, burgundy bands and a cellar timeline.",
    theme: palette("Côte & Fils", ["#faf6f1", "#efe5da", "#2a1218", "#6f565a", "#7a1730", "#ffffff", "#360c18", "#f6e9e1"], ["Playfair Display", "Lora"], { size: 17, extra: { slate: "#8b8f8a", grape: "#4d1a2f", straw: "#e2cc94" } }),
    look: { weight: 400, label: "dash", move: "fade", picture: "slowzoom", tones: ["swatch:grape", "swatch:straw", "swatch:slate"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Les Pierres 2019", "Pinot noir", "€48"], ["Clos du Vent 2021", "Chardonnay", "€36"], ["Vieilles Vignes 2018", "Pinot noir, 60-year vines", "€72"], ["Rosé de Mai 2024", "Gamay", "€18"], ["Blanc de Côte", "Sparkling", "€32"], ["Marc 2009", "Aged brandy", "€64"]];
    return {
      nav: () => nav.middle([["Wines", "/wines"], ["Estate", "/estate"], ["Tastings", "/tastings"]], ["Order", "/wines"], { bg: "theme:dark" }),
      footer: () => foot.giant("Côte & Fils", [["Estate", "Route des Crêtes 9\nBeaune"], ["Cellar door", "Thursday to Sunday\n10 to 18"], ["Write", MAIL]], "Drink in good company and in good measure.", { bg: "theme:accent" }),
      pages: [
        ["Home", "/", () => [
          hero.number({ l: "The vintage in the glass", figure: "2019", h: "A dry summer, a late harvest and the best wine my father ever made.", t: "Les Pierres 2019 is ready now, and will be better in ten years.", b: ["Order a case", "/wines"], pics: ["Rows of vines on a stony slope at sunset"] }),
          part.grid({ l: "From the cellar", h: "Six wines, one hillside", items: items.slice(0, 3), cols: 3, tall: 7, go: ["All wines →", "/wines"] }),
          part.timeline({ l: "Since 1894", h: "Five\ngenerations", items: [["1894", "Eleven rows", "Jules Côte buys a slope nobody wants. Too many stones."], ["1951", "The cellar", "His grandson digs forty metres into the hill by hand."], ["2004", "No more sprays", "We stop using chemicals. The neighbours are doubtful."], ["Today", "Eleven hectares", "Anne and Luc make 38,000 bottles a year."]], bg: "theme:surface" }),
          part.split({ l: "Tastings", h: "Taste it\nwhere it grew", t: "An hour in the vines, an hour in the cellar and a long table with cheese. Twelve people at most.", b: ["Book a tasting", "/tastings"], pic: "Long table set between barrels", edge: true, flip: true, bg: "theme:dark" }),
          part.quote({ h: "“Stone, cherry and patience. The bottle to open when nobody has to drive.”", who: "La Revue des Caves, 95 points" }),
        ]],
        ["Wines", "/wines", () => [intro.plain("Wines", "The cellar", "Sold by the bottle or in cases of six. Delivery across Europe in four days."), part.grid({ items, cols: 3, tall: 7 })]],
        ["Les Pierres 2019", "/wines/les-pierres-2019", () => [part.buy({ l: "Pinot noir, Burgundy", h: "Les Pierres\n2019", price: "€48, case of six €270", t: "Dark cherry, wet stone and a little smoke. Fine tannins, long finish. Decant for an hour if you're impatient.", b: ["Add to order", "#"], pics: ["Bottle on limestone", "Label close-up"], details: [["Serve", "At 16 degrees, with duck, mushrooms or an old Comté."], ["Keep", "Until 2035, lying down."], ["Making", "Wild yeast, 18 months in oak, a fifth of it new."]] })]],
        ["Estate", "/estate", () => [intro.picture("The estate", "Mostly\nstones", "Limestone, clay and wind. The vines have to work, and you can taste it.", "Hands holding limestone soil"), part.columns({ items: [["The slope", "Facing south-east, so the morning sun dries the leaves and the evening stays cool."], ["The work", "Everything is picked by hand, over eleven days in September."], ["The cellar", "Twelve degrees all year without a single machine."]], numbers: true }), part.wide("Forty-metre cellar lined with barrels", 8)]],
        ["Tastings", "/tastings", () => [intro.center("Tastings", "Pull up a chair", "Thursday to Sunday, by reservation."), part.tiers({ items: [["The hour", "€25", "per person", ["Four wines", "Cellar visit"]], ["The long table", "€65", "per person", ["Seven wines", "Vineyard walk", "Cheese and bread"], true], ["Harvest day", "€110", "in September", ["Pick with us", "Lunch in the vines", "A bottle to take home"]]], b: ["Reserve", `mailto:${MAIL}`] })]],
      ],
    };
  },
);

const bikes = template(
  {
    id: "bikes",
    name: "Velo Nord",
    kind: "Bikes",
    hint: "Technical and bright, with a fact column, spec rows and a test ride page.",
    theme: palette("Velo Nord", ["#ffffff", "#edf0f4", "#0c1a2b", "#55637a", "#0f5bff", "#ffffff", "#0c1a2b", "#eef3fa"], ["Space Grotesk", "Inter"], { radius: 4, extra: { flare: "#ff6a3d", mist: "#c7d3e2" } }),
    look: { weight: 600, label: "mono", move: "slide", picture: "wipe", tones: ["swatch:mist", "swatch:flare", "theme:surface"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["City 7", "Belt drive, 13.2 kg", "€1,290"], ["Cargo L", "Carries 200 kg", "€3,900"], ["Gravel 2", "Steel, 10.4 kg", "€2,150"], ["Fold", "Fits under a desk", "€980"], ["City 7e", "Electric, 90 km", "€2,690"], ["Kid 20", "From 6 years", "€420"]];
    return {
      nav: () => [nav.notice("Test ride any bike for a full weekend, free.", "theme:accent"), nav.bar([["Bikes", "/bikes"], ["Service", "/service"]], ["Test ride", "/test-ride"], { pin: true })],
      footer: () => foot.invite("Take one\nfor a spin.", ["Book a test ride", "/test-ride"], [["Workshop", "Dunavska 31\nNovi Sad"], ["Hours", "Mon to Sat\n9 to 19"], ["Contact", `${MAIL}\n+381 00 000 000`]], "© Velo Nord"),
      pages: [
        ["Home", "/", () => [
          hero.facts({ l: "Model year 2027", h: "Built for the\nway to work.", t: "Light, quiet city bikes with belts instead of chains. No oil, no rust, almost no maintenance.", b: ["See the bikes", "/bikes"], b2: ["Test ride", "/test-ride"], facts: [["13.2 kg", "complete, with lights"], ["30,000 km", "on one belt"], ["10 years", "frame warranty"], ["1 weekend", "to try it, free"]], pics: ["City 7 leaning on a concrete wall", "Belt drive close-up"] }),
          part.listing({ l: "Range", h: "Three to start with", go: ["All bikes →", "/bikes"], items: [["City 7", "Seven gears, a carbon belt and lights that never need charging. The one most people ride home on.", "Commuting", ["From €1,290", "/bikes/city-7"]], ["Cargo L", "Two children, a week of shopping or one very large dog. Steers like a normal bike.", "Carrying", ["From €3,900", "/bikes"]], ["Gravel 2", "For the days you leave the road on purpose.", "Wandering", ["From €2,150", "/bikes"]]] }),
          part.stats([["4,100", "bikes on the road"], ["2 h", "average repair time"], ["98%", "still ridden after five years"]], { bg: "theme:accent" }),
          part.split({ l: "Service", h: "We fix\nwhat we sell", t: "Free check-ups for two years, a loan bike while yours is in, and a workshop you can look into from the street.", list: ["Book online, drop off on the way to work", "Fixed price list", "All brands welcome"], b: ["Workshop prices", "/service"], pic: "Mechanic truing a wheel", flip: true }),
          part.quote({ h: "“Fourteen months, every single day, one flat tyre. I sold the car in month three.”", who: "Nikola, City 7", pic: "Commuter with bike at a crossing" }),
        ]],
        ["Bikes", "/bikes", () => [intro.beside("2027", "All bikes", "Built to order in Novi Sad. Ready in two weeks.", { max: 170 }), part.grid({ items, cols: 3, tall: 4 })]],
        ["City 7", "/bikes/city-7", () => [part.buy({ l: "Commuting", h: "City 7", price: "From €1,290", t: "A bike you can ride in good clothes. The belt is clean, the gears live inside the hub and the lights run off the front wheel.", b: ["Book a test ride", "/test-ride"], pics: ["Side view, deep blue", "Handlebar and light", "Riding through the city"], details: [["Sizes", "S to XL, for riders from 155 to 200 cm."], ["Colours", "Deep blue, chalk and signal orange."], ["Included", "Mudguards, rack, lights and a lock."]], flip: true }), part.specs({ h: "Specs", items: [["Frame", "Aluminium 6061"], ["Gears", "Seven-speed hub"], ["Drive", "Carbon belt"], ["Brakes", "Hydraulic disc"], ["Weight", "13.2 kg"]], bg: "theme:surface" })]],
        ["Service", "/service", () => [intro.plain("Workshop", "Fixed prices,\nfixed bikes", "Drop off before nine and it's usually ready the same day."), part.prices({ h: "Price list", groups: [["Check-ups", [["Basic", "€35", "Brakes, gears, bolts, tyres"], ["Full service", "€85", "Everything stripped, cleaned, rebuilt"], ["E-bike", "€55", "Basic plus battery test"]]], ["Repairs", [["Puncture", "€12", "While you wait"], ["Brake pads", "€18", "Per wheel, parts extra"], ["Wheel truing", "€20", "Per wheel"]]]] })]],
        ["Test ride", "/test-ride", () => [part.contact({ l: "Test ride", h: "Keep it for\na weekend", t: "Pick it up on Friday, bring it back on Monday. We only need an ID.", b: ["Reserve by email", `mailto:${MAIL}`], b2: ["Call the shop", "tel:+381000000000"], cols: [["Where", "Dunavska 31, Novi Sad"], ["Pick-up", "Friday, 12 to 19"], ["Return", "Monday before 10"]] })]],
      ],
    };
  },
);

const swimwear = template(
  {
    id: "swimwear",
    name: "Solana",
    kind: "Swimwear",
    hint: "Sun-bleached coral and sand with a skyline of pictures at different heights.",
    theme: palette("Solana", ["#fff6ec", "#ffe3cc", "#3b1f1a", "#7d5a50", "#c93a2b", "#ffffff", "#3b1f1a", "#fff6ec"], ["Syne", "DM Sans"], { size: 17, extra: { coral: "#ff8f6b", lagoon: "#7ecbc4", sand: "#f1cf9f", sun: "#ffc145" } }),
    look: { weight: 700, label: "plain", picture: "drift", button: 99, tones: ["swatch:coral", "swatch:lagoon", "swatch:sun", "swatch:sand"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Playa top", "Square neck", "€62"], ["Playa bottom", "High waist", "€54"], ["Ola one-piece", "Low back", "€118"], ["Brisa shorts", "Quick dry", "€70"], ["Sal shirt", "Linen cover-up", "€95"], ["Duna towel", "Turkish cotton", "€48"]];
    return {
      nav: () => nav.line("Swimwear from\nold fishing nets", [["Shop", "/shop"], ["Fit guide", "/fit"], ["Our story", "/story"]]),
      footer: () => foot.giant("Solana", [["Shop", "Women\nMen\nTowels"], ["Help", "Fit guide\nFree exchanges\nShipping"], ["Postcards", `${MAIL}\nInstagram`]], "© Solana. Wear sunscreen.", { bg: "swatch:sun" }),
      pages: [
        ["Home", "/", () => [
          hero.skyline({ l: "Summer", h: "Swim now,\ndry later.", t: "Soft, quick-drying swimwear made in Valencia from recovered fishing nets.", b: ["Shop swimwear", "/shop"], pics: ["Woman floating on her back, seen from above", "Friends jumping off a pier", "Close-up of ribbed coral fabric", "Shadow of a palm on sand"] }),
          part.strip(["Salt on skin", "Sand in shoes", "Nowhere to be"], { bg: "swatch:lagoon", size: 54 }),
          part.grid({ h: "Most packed", go: ["Shop all →", "/shop"], items: items.slice(0, 3), cols: 3, tall: 7 }),
          part.columns({ items: [["78% nets", "Every suit keeps about 60 grams of old net out of the sea."], ["Dry in 20", "Twenty minutes in the sun, forty in the shade."], ["Holds its shape", "Tested through 200 swims in chlorine and salt."]] }),
          part.split({ l: "Fit guide", h: "Made for\nbodies, plural", t: "Nine sizes, two cup options and exchanges that cost you nothing. Try them on at home with your own mirror.", b: ["Find your fit", "/fit"], pic: "Three women of different sizes laughing on a boat", bg: "swatch:coral", edge: true }),
          part.join({ h: "First in\nthe water", t: "New colours, a week before everyone else.", b: "Sign me up" }),
        ]],
        ["Shop", "/shop", () => [intro.center("Shop", "Pack light", "Mix sizes and colours however you like."), part.grid({ items, cols: 3, tall: 7 })]],
        ["Ola one-piece", "/shop/ola", () => [part.buy({ l: "Women", h: "Ola\none-piece", price: "€118", t: "A clean front, a low back and straps that stay where you put them. Fully lined, no wires, no fuss.", b: ["Add to bag", "#"], pics: ["Front, on the beach", "Back detail", "Fabric close-up"], details: [["Size and fit", "True to size. Between two? Take the smaller."], ["Fabric", "78% recovered nylon, 22% elastane."], ["Care", "Rinse in cold water, dry in the shade."]] })]],
        ["Fit guide", "/fit", () => [intro.plain("Fit guide", "Two minutes,\none tape", "Measure over underwear, standing relaxed. Nobody holds their breath at the beach."), part.steps({ h: "How to measure", items: [["Bust", "Around the fullest part, tape level."], ["Waist", "Where you bend to the side."], ["Hips", "Feet together, widest point."]] }), part.faq({ h: "Still not\nsure?", items: [["Can I exchange?", "Yes, free, for 60 days."], ["What if I'm between sizes?", "Take the smaller one. The fabric gives a little."], ["Do you make longer torsos?", "Ola comes in a tall version."]], bg: "theme:surface" })]],
        ["Our story", "/story", () => [intro.picture("Our story", "From the\nseabed up", "Two sisters, one diving accident and a very large net. That's the short version.", "Two sisters on a harbour wall"), part.manifesto({ h: "Each year half a million tonnes of net are lost at sea. We'd like to run out of material.", bg: "swatch:lagoon" })]],
      ],
    };
  },
);

const petfood = template(
  {
    id: "pets",
    name: "Good Bowl",
    kind: "Pet food",
    hint: "Cheerful yellow panel, a plan in three steps and honest ingredient lists.",
    theme: palette("Good Bowl", ["#fffdf5", "#fdf0c4", "#20180a", "#665a42", "#1f6f54", "#ffffff", "#20180a", "#fffdf5"], ["Unbounded", "Figtree"], { size: 17, radius: 28, extra: { yolk: "#ffcb2e", carrot: "#ff8a4c", blush: "#ffd3c2" } }),
    look: { weight: 600, label: "plain", picture: "unzoom", button: 99, corner: 28, tones: ["swatch:carrot", "swatch:blush", "swatch:yolk"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Recipes", "/recipes"], ["How it works", "/how"]], ["Build a plan", "/plans"]),
    footer: () => foot.invite("Tails\ndon't lie.", ["Build a plan", "/plans"], [["Eat", "Recipes\nPlans\nTreats"], ["Ask", "Our vet, Mila\nevery weekday"], ["Bark", MAIL]], "© Good Bowl"),
    pages: [
      ["Home", "/", () => [
        hero.panel({ l: "Fresh food for dogs", h: "Dinner is\nserved. Sit.", t: "Real meat and vegetables, cooked gently, portioned for your dog and delivered cold every two weeks.", b: ["Build a plan", "/plans"], panel: "swatch:yolk", pics: ["Dog looking up at a bowl", "Chopped carrots and beef", "Delivery box with a paw print"] }),
        part.steps({ h: "Three steps to\nan empty bowl", items: [["Tell us", "Age, weight, and how much they pretend to be starving."], ["We cook", "Recipes from our vet, in small batches."], ["They eat", "Open, pour, step back."]] }),
        part.grid({ h: "On the menu", go: ["All recipes →", "/recipes"], items: [["Beef and carrot", "Grass-fed, with parsley", "€2.40"], ["Chicken and rice", "Easy on the tummy", "€2.10"], ["Salmon and pea", "For shiny coats", "€2.70"]], cols: 3, tall: 5 }),
        part.split({ l: "What's in it", h: "You could\neat it too", t: "We don't recommend it. But every ingredient comes from the same suppliers restaurants use.", list: ["60% meat, always named", "No fillers, no sugar", "Cooked at 85 degrees"], pic: "Ingredients laid out on a yellow table", bg: "theme:accent", flip: true }),
        part.quotes({ h: "Five stars,\nfour paws", items: [["He used to walk away from his bowl. Now he carries it to me.", "Vera and Bruno"], ["Less scratching after three weeks.", "Milan and Luna"], ["She waits at the door on delivery days.", "Sara and Pepper"]], fills: ["swatch:blush", "swatch:yolk", "swatch:carrot"] }),
      ]],
      ["Recipes", "/recipes", () => [intro.center("Recipes", "Good stuff\nonly", "Six recipes. The full list of ingredients fits on a sticky note."), part.grid({ items: [["Beef and carrot", "Grass-fed, with parsley", "€2.40"], ["Chicken and rice", "Easy on the tummy", "€2.10"], ["Salmon and pea", "For shiny coats", "€2.70"], ["Turkey and pumpkin", "Light", "€2.20"], ["Lamb and potato", "For fussy ones", "€2.80"], ["Duck and apple", "Winter special", "€2.90"]], cols: 3 })]],
      ["How it works", "/how", () => [intro.plain("How it works", "Easier than\nthe postman", "Set it up once. Change it whenever your dog does."), part.story([["Meet your dog", "Eight questions about size, age, energy and allergies."], ["We do the maths", "Our vet sets the portion to the gram."], ["The box arrives", "Cold, recyclable, and exactly two weeks' worth."]], { bg: "theme:surface" }), part.faq({ h: "Fair questions", items: [["How do I switch foods?", "Slowly, over seven days. The first box has a chart."], ["How long does it keep?", "Four days in the fridge, a year in the freezer."], ["Puppies?", "From eight weeks, with their own portions."]], center: true })]],
      ["Plans", "/plans", () => [intro.center("Plans", "Pick a size", "By body, not by ego. Free delivery on all of them."), part.tiers({ items: [["Small", "€29", "every two weeks, up to 10 kg", ["Choose two recipes", "Free delivery", "Pause any time"]], ["Medium", "€49", "every two weeks, 10 to 25 kg", ["Choose three recipes", "Free delivery", "Vet chat"], true], ["Large", "€79", "every two weeks, over 25 kg", ["Choose four recipes", "Free delivery", "Vet chat"]]], b: ["Start", `mailto:${MAIL}`] })]],
    ],
  }),
);

const ceramics = template(
  {
    id: "ceramics",
    name: "Kiln Row",
    kind: "Handmade ceramics",
    hint: "Earthy and quiet, with an offset picture and a maker's process.",
    theme: palette("Kiln Row", ["#ece6dc", "#ddd4c5", "#2c2620", "#665b4f", "#8a4526", "#ffffff", "#2c2620", "#ece6dc"], ["Newsreader", "Work Sans"], { extra: { glaze: "#8fa39b", bisque: "#d2a888", iron: "#5a4336" } }),
    look: { weight: 400, label: "plain", move: "fade", picture: "wipe", tones: ["swatch:bisque", "swatch:glaze", "swatch:iron"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Breakfast bowl", "Oat glaze", "€28"], ["Tall mug", "Iron speckle", "€32"], ["Serving plate", "30 cm, celadon", "€64"], ["Bud vase", "Raw clay outside", "€38"], ["Pour jug", "0.8 litre", "€56"], ["Salt cellar", "With oak lid", "€42"]];
    return {
      nav: () => nav.middle([["Pots", "/pots"], ["Studio", "/studio"], ["Classes", "/classes"]], ["Basket", "/pots"], { plain: true }),
      footer: () => foot.mail("Write to the studio", MAIL, "© Kiln Row. Second kiln on the left.", { bg: "theme:dark" }),
      pages: [
        ["Home", "/", () => [
          hero.offset({ l: "Kiln 41", h: "Pots for\nplain food", t: "Bowls, plates and mugs thrown by hand in batches of sixty. When the kiln is empty, the shop is full.", b: ["See kiln 41", "/pots"], pics: ["Stack of speckled bowls on a workbench"] }),
          part.grid({ items: items.slice(0, 3), cols: 3, tall: 5 }),
          part.story([["Throw", "Four hundred grams of clay, two minutes, wet hands."], ["Wait", "A week on the shelf until it's dry enough to trim."], ["Glaze", "One dip. Whatever drips, stays."], ["Fire", "Eleven hours up, a day and a half down. Then we open the door and hope."]], { side: true, bg: "theme:surface" }),
          part.quote({ h: "“Nothing tastes different out of them. You just sit longer.”", who: "Miriam, eight bowls", max: 64 }),
          part.nudge({ h: "Get your\nhands dirty", t: "Six people, one evening, one pot each to take home.", b: ["Join a class", "/classes"], bg: "swatch:bisque" }),
        ]],
        ["Pots", "/pots", () => [intro.beside("Kiln 41", "Fresh from\nthe kiln", "Sixty pieces, each a little different. Dishwasher safe, microwave safe, not floor safe."), part.stagger({ items })]],
        ["Tall mug", "/pots/tall-mug", () => [part.buy({ l: "Iron speckle", h: "Tall mug", price: "€32", t: "Holds 350 ml and fits a whole hand through the handle. The speckles are iron in the clay; no two land the same.", b: ["Add to basket", "#"], pics: ["Mug with steam", "Handle and thumb rest"], details: [["Size", "9 cm wide, 11 cm tall."], ["Care", "Dishwasher and microwave are fine."], ["Seconds", "Slight wobbles are €20. Ask us."]], flip: true })]],
        ["Studio", "/studio", () => [intro.picture("Studio", "Two wheels,\none kiln", "Ruth throws, Sam glazes, and the radio is always on.", "Potter at the wheel, seen from behind"), part.mosaic({ pics: ["Drying shelves", "Glaze buckets", "Hands centring clay", "Kiln door open", "Finished plates"] })]],
        ["Classes", "/classes", () => [intro.plain("Classes", "Thursday\nevenings", "No experience needed. An apron helps."), part.tiers({ items: [["One evening", "€45", "three hours", ["Clay and firing", "One pot to keep"]], ["Six weeks", "€220", "Thursdays, 18 to 21", ["Clay and firing", "Studio time", "Up to eight pots"], true]], b: ["Reserve a wheel", `mailto:${MAIL}`] })]],
      ],
    };
  },
);

const watches = template(
  {
    id: "watches",
    name: "Meridian",
    kind: "Watches",
    hint: "Navy and steel, a stepped headline and a movement explained part by part.",
    theme: palette("Meridian", ["#0d1626", "#16233a", "#edf1f7", "#9fb0c8", "#e0b973", "#0d1626", "#070d18", "#edf1f7"], ["Red Hat Display", "Red Hat Display"], { extra: { steel: "#5b6f8c", brass: "#6d5a37" } }),
    look: { weight: 500, label: "caps", move: "blur", picture: "slowzoom", tones: ["swatch:steel", "theme:surface", "swatch:brass"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Watches", "/watches"], ["Movement", "/movement"], ["Service", "/service"]], ["Find a dealer", "/service"], { outline: true }),
    footer: () => foot.desk("Forty people in Glashütte, making nine hundred watches a year.", [["Watches", "[Collection](/watches)\n[The movement](/movement)"], ["Owners", "[Service](/service)\n[Email](mailto:hello@example.com)"]], "© Meridian Uhren", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Reference 7", h: "Time,\ntaken\nseriously", t: "A hand-wound watch with one job. It loses two seconds a day and nothing else.", b: ["Reference 7", "/watches/reference-7"], pics: ["Watch on dark leather, side light", "Crown close-up"] }),
        part.stats([["187", "parts"], ["2 s", "a day, at most"], ["72 h", "power reserve"], ["900", "made each year"]]),
        part.feature({ l: "Collection", h: "Three\nreferences", pic: "Three watches in a row on slate", items: [["Reference 3", "38 mm, small seconds", "€4,200"], ["Reference 7", "39 mm, sector dial", "€5,600"], ["Reference 11", "40 mm, moon phase", "€9,800"]], b: ["View watches", "/watches"], bg: "theme:surface" }),
        part.wide("Balance wheel at rest, extreme close-up", 9),
        part.statement({ l: "Our rule", h: "If a part can't be seen, we finish it anyway. Somebody will open this watch in 2090 and we'd like them to nod.", fill: true, max: 52 }),
        part.nudge({ h: "Hold one", t: "Eleven dealers in six countries, and one very small showroom at the workshop.", b: ["Find a dealer", "/service"], bg: "theme:accent" }),
      ]],
      ["Watches", "/watches", () => [intro.beside("Collection", "Watches", "Every reference comes in steel. Gold is made to order.", { max: 170 }), part.grid({ items: [["Reference 3", "38 mm, small seconds", "€4,200"], ["Reference 7", "39 mm, sector dial", "€5,600"], ["Reference 11", "40 mm, moon phase", "€9,800"], ["Reference 7 Night", "39 mm, black dial", "€5,900"]], cols: 2, tall: 7 })]],
      ["Reference 7", "/watches/reference-7", () => [part.buy({ l: "39 mm, steel", h: "Reference 7", price: "€5,600", t: "A sector dial in two greys, blued hands and a case thin enough to forget. Wound by hand, every third morning.", b: ["Request this watch", `mailto:${MAIL}`], pics: ["Dial, straight on", "Case back with movement", "On the wrist"], details: [["Case", "39 mm steel, 8.4 mm thin, sapphire on both sides."], ["Movement", "Calibre M2, hand wound, 72 hours."], ["Strap", "Calf leather, made in the next village."]] })]],
      ["Movement", "/movement", () => [intro.plain("Calibre M2", "Inside", "One hundred and eighty-seven parts, made and finished under one roof."), part.story([["The barrel", "Holds three days of power in a spring thinner than paper."], ["The train", "Four wheels turn that power into even steps."], ["The balance", "Swings eight times a second. This is the sound you hear."]], { bg: "theme:surface" }), part.specs({ h: "Calibre M2", items: [["Parts", "187"], ["Jewels", "23"], ["Beat", "28,800 per hour"], ["Reserve", "72 hours"], ["Finish", "Glashütte ribbing, blued screws"]] })]],
      ["Service", "/service", () => [part.contact({ l: "Service and dealers", h: "We'll take\ncare of it", t: "A full service every seven years. We send a loan watch and a photo of yours, opened.", b: ["Arrange a service", `mailto:${MAIL}`], cols: [["Workshop", "Altenberger Str. 4\nGlashütte"], ["Hours", "Mon to Fri\n9 to 16"], ["Dealers", "Berlin, Vienna, Zürich,\nMilan, Paris, Oslo"]], pic: "Watchmaker at the bench" })]],
    ],
  }),
);

const chocolate = template(
  {
    id: "chocolate",
    name: "Cacao 72",
    kind: "Chocolate and sweets",
    hint: "Name in letters as wide as the page, pastel wrappers and gift boxes.",
    theme: palette("CACAO 72", ["#f9ece6", "#f3d6cb", "#33130f", "#7a4c43", "#8c2f39", "#ffffff", "#33130f", "#f9ece6"], ["Bebas Neue", "Poppins"], { extra: { pistachio: "#b9cf9d", lilac: "#cbb6e3", caramel: "#e2a45c" } }),
    look: { weight: 400, caps: true, label: "caps", picture: "hoverzoom", tones: ["swatch:caramel", "swatch:pistachio", "swatch:lilac", "theme:accent"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Pistachio salt", "Milk, 48%", "€8"], ["Plain 72", "Dark, single farm", "€7"], ["Burnt caramel", "Milk, 45%", "€8"], ["Violet", "White, blueberry", "€9"], ["Rye crumb", "Dark, 65%", "€8"], ["Orange peel", "Dark, 70%", "€8"], ["Hazelnut slab", "300 g", "€19"], ["Hot chocolate", "Flakes, 250 g", "€14"]];
    return {
      nav: () => nav.bar([["Bars", "/bars"], ["Gift boxes", "/gifts"], ["Factory", "/factory"]], ["Basket", "/bars"], { bg: "swatch:pistachio" }),
      footer: () => foot.giant("Cacao 72", [["Factory shop", "Karađorđeva 5\nBelgrade"], ["Open", "Every day\n10 to 20"], ["Talk to us", MAIL]], "© Cacao 72. Share at least one square.", { bg: "theme:accent" }),
      pages: [
        ["Home", "/", () => [
          hero.wordmark({ l: "Bean to bar", word: "Cacao 72", h: "Chocolate with\na short label", t: "Cacao, sugar, and sometimes one more thing. Roasted, ground and wrapped by nine people in Belgrade.", b: ["Shop the bars", "/bars"], pics: ["Broken chocolate bars on pink paper"] }),
          part.grid({ h: "Eight flavours", go: ["All bars →", "/bars"], items: items.slice(0, 4), cols: 4, tall: 6 }),
          part.split({ l: "One farm", h: "We know\nthe trees", t: "All our cacao comes from the Ramos family in Piura. We pay twice the market price and visit every spring, mostly for the lunch.", b: ["See the factory", "/factory"], pic: "Open cacao pod in a farmer's hands", bg: "theme:dark", edge: true, height: 10 }),
          part.cards({ h: "Gift boxes", items: [["€24", "The taster", "Six small bars in a box that fits a letterbox."], ["€39", "The apology", "Twelve bars and a card that says sorry properly."], ["€75", "The office", "Forty pieces. Label your own."]], fills: ["swatch:lilac", "swatch:pistachio", "swatch:caramel"], go: ["Gift boxes →", "/gifts"] }),
          part.strip(["Snap it", "Share it", "Hide the rest"], { size: 96, bg: "theme:surface" }),
        ]],
        ["Bars", "/bars", () => [intro.plain("Bars", "All the bars", "80 grams each, wrapped in paper you'll want to keep.", { max: 220 }), part.grid({ items, cols: 4, tall: 6 })]],
        ["Pistachio salt", "/bars/pistachio-salt", () => [part.buy({ l: "Milk, 48%", h: "Pistachio\nsalt", price: "€8, 80 g", t: "Roasted pistachios, a little sea salt and milk chocolate dark enough for grown-ups. Our best seller four years running.", b: ["Add to basket", "#"], pics: ["Bar in green wrapper", "Squares with pistachios"], details: [["Ingredients", "Cacao, sugar, milk, pistachio, salt."], ["Allergens", "Milk and nuts. Made where sesame is used."], ["Keep it", "Cool and dry, away from flatmates."]] })]],
        ["Gift boxes", "/gifts", () => [intro.center("Gifts", "Say it\nwith squares", "Write the card in your own words. We'll copy it by hand."), part.tiers({ items: [["The taster", "€24", "six bars", ["Letterbox size", "Handwritten card"]], ["The apology", "€39", "twelve bars", ["Ribbon", "Handwritten card", "Next-day delivery"], true], ["The office", "€75", "forty pieces", ["Your logo on the lid", "Invoice"]]], b: ["Order", `mailto:${MAIL}`] })]],
        ["Factory", "/factory", () => [intro.picture("Factory", "Smells\nlike this", "Nine people, two grinders and a window onto the street.", "Chocolate pouring from a grinder"), part.steps({ h: "Four days per bar", items: [["Sort", "By hand, bean by bean."], ["Roast", "Low and slow, 25 minutes."], ["Grind", "Seventy hours between stones."], ["Wrap", "Folded by Dragica since 2016."]] })]],
      ],
    };
  },
);

const outdoor = template(
  {
    id: "outdoor",
    name: "Ridge Supply",
    kind: "Outdoor gear",
    hint: "Sliding full-width pictures, condensed capitals and gear lists by trip.",
    theme: palette("RIDGE SUPPLY", ["#e8e7dd", "#d6d5c6", "#1d231b", "#565d4f", "#b34a12", "#ffffff", "#1d231b", "#e8e7dd"], ["Barlow Condensed", "Archivo"], { radius: 2, extra: { pine: "#46543c", sky: "#a8bcc2", lichen: "#b9b46a" } }),
    look: { weight: 700, caps: true, label: "mono", move: "slide", picture: "drift", tones: ["swatch:pine", "swatch:sky", "swatch:lichen"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Crest shell", "3-layer, 390 g", "€320"], ["Haul 40 pack", "Waxed canvas", "€180"], ["Camp stove", "Boils in 2:40", "€65"], ["Merino base", "190 g", "€75"], ["Two-pole tent", "1.6 kg", "€420"], ["Trail socks", "Darned free", "€18"]];
    return {
      nav: () => nav.bar([["Gear", "/gear"], ["Trips", "/trips"], ["Repairs", "/repairs"]], ["Shop gear", "/gear"], { bg: "theme:dark", pin: true }),
      footer: () => foot.invite("Weather's\nturning.", ["Get the shell", "/gear"], [["Base camp", "Trg slobode 2\nBled"], ["Radio", MAIL], ["Trail notes", "Instagram\nStrava"]], "© Ridge Supply. Leave nothing behind.", { bg: "swatch:pine" }),
      pages: [
        ["Home", "/", () => [
          hero.slides({ l: "Autumn", h: "Go up.\nStay out.", t: "Jackets, packs and tents built in the Julian Alps by people who test them on days off.", b: ["Shop gear", "/gear"], pics: ["Two hikers on a ridge in cloud", "Tent glowing at blue hour", "Boots crossing a stream"], max: 180 }),
          part.rows({ l: "Pack for", h: "Where are you going?", items: [["One day", "Shell, water, snack, map", "Gear list"], ["One night", "Add tent, stove, wool", "Gear list"], ["One week", "Add patience and dry socks", "Gear list"]], href: "/trips" }),
          part.grid({ items: items.slice(0, 3), cols: 3, tall: 6, bg: "theme:surface" }),
          part.bento({ h: "Why it lasts", items: [["Canvas", "Waxed, not coated", "Rub it with a warm bar once a year and it stays waterproof for twenty."], ["Zips", "One size", "So any zip fixes any bag."], ["Seams", "Taped twice", "The first tape is for you. The second is for us."], ["Repairs", "Free, for life", "Even if it was the dog. Send it in and we'll stitch it."]], pic: "Stitching a pack in the workshop", fills: ["swatch:lichen", "theme:surface", "swatch:sky", "swatch:pine"] }),
          part.quote({ h: "“Nine days of rain in Norway. The jacket was fine. I was less fine.”", who: "Jakob, Crest shell", pic: "Hiker in the rain, grinning" }),
        ]],
        ["Gear", "/gear", () => [intro.plain("Gear", "The whole kit", "Six things. If we make a seventh, it'll be because we needed it.", { max: 220 }), part.grid({ items, cols: 3, tall: 6 })]],
        ["Crest shell", "/gear/crest-shell", () => [part.buy({ l: "3-layer, 390 g", h: "Crest shell", price: "€320", t: "The jacket that lives at the top of the pack. Waterproof to 20 metres of pressure, quiet to walk in and cut long at the back.", b: ["Add to pack", "#"], pics: ["Front, rust", "Hood up in wind", "Packed to a fist"], details: [["Sizes", "XS to XXL, room for one warm layer."], ["Fabric", "Recycled nylon face, no PFAS."], ["Repairs", "Free for as long as you own it."]] })]],
        ["Trips", "/trips", () => [intro.beside("Trips", "Lists that\nwork", "Written on the way down, when we knew what we'd forgotten."), part.tabs({ h: "What to pack", items: [["One day", "Shell, warm layer, 1.5 litres of water, food for two stops, paper map, headlamp."], ["One night", "Everything for a day, plus tent, sleeping bag, mat, stove, dry socks."], ["One week", "Everything for a night, plus second base layer, repair kit, water filter, a book."]], pills: true }), part.wide("Gear laid out on a wooden floor", 7)]],
        ["Repairs", "/repairs", () => [intro.picture("Repairs", "Break it.\nWe'll fix it.", "Last year we repaired 1,214 things and replaced nine.", "Patched jacket elbow"), part.steps({ h: "Send it in", items: [["Wash it", "Please."], ["Post it", "The label is free."], ["Wait", "Ten days, usually less."]] })]],
      ],
    };
  },
);

const stationery = template(
  {
    id: "stationery",
    name: "Folio",
    kind: "Paper and stationery",
    hint: "Words first on a moving grid, blue ink on white and notebooks in a row.",
    theme: palette("Folio", ["#fbfbf9", "#eef0f6", "#1c2a78", "#59639a", "#1c2a78", "#ffffff", "#131c52", "#f4f5fb"], ["Instrument Serif", "Inter"], { extra: { blush: "#f6c9c0", lemon: "#f5e27a", sage: "#bcd2c0" } }),
    look: { weight: 400, label: "mono", move: "fade", picture: "wipe", headline: "typewriter", tones: ["swatch:blush", "swatch:lemon", "swatch:sage", "theme:surface"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const items: Item[] = [["Field notebook", "A6, dotted", "€12"], ["Desk diary", "One week a spread", "€34"], ["Letter set", "20 sheets, 20 envelopes", "€22"], ["Ink pen", "Refillable", "€28"], ["Sketchbook", "160 g, sewn", "€26"], ["Pencil dozen", "HB to 4B", "€18"], ["Wall planner", "A1, folds flat", "€16"], ["Stickers", "For grown-ups", "€6"]];
    return {
      nav: () => nav.line("Paper goods,\nsewn in Turin", [["Shop", "/shop"], ["Paper", "/paper"], ["Custom", "/custom"]]),
      footer: () => foot.mail("Letters welcome", MAIL, "© Folio, Turin"),
      pages: [
        ["Home", "/", () => [
          hero.words({ l: "Paper goods since 1987", h: "Write it down\nbefore it\ngets away.", t: "Notebooks, diaries and pens for lists, letters and the idea you'll have at four in the morning.", b: ["Shop paper", "/shop"], b2: ["Make it yours", "/custom"], fx: { bg: { id: "lines", amount: 40 } }, max: 220 }),
          part.grid({ items: items.slice(0, 4), cols: 4, tall: 6 }),
          part.split({ l: "Our paper", h: "Takes ink,\nkeeps secrets", t: "A smooth 100-gram sheet from a mill in Fabriano. Fountain pens don't bleed, pencils don't smudge.", b: ["About the paper", "/paper"], pic: "Blue ink drying on cream paper", bg: "swatch:lemon", flip: true }),
          part.facts(["Sewn, not glued", "Opens flat", "Numbered pages", "Fits a coat pocket"], { bg: "theme:accent" }),
          part.columns({ h: "Made to be used up", items: [["Refill", "Covers last years. Order only the inside."], ["Send back", "Full notebooks go to be recycled into boxes."], ["Start again", "The best page is still the first."]], numbers: true }),
        ]],
        ["Shop", "/shop", () => [intro.plain("Shop", "Blank pages", "Eight things for desks, pockets and bags."), part.grid({ items, cols: 4, tall: 6 })]],
        ["Field notebook", "/shop/field-notebook", () => [part.buy({ l: "A6, dotted", h: "Field\nnotebook", price: "€12", t: "Goes everywhere, opens flat and survives a wash if you're unlucky. 96 numbered pages.", b: ["Add to basket", "#"], pics: ["Notebook with pen", "Open spread", "Three colours"], details: [["Paper", "100 g, cream, dotted at 5 mm."], ["Cover", "Linen over board."], ["Refill", "€6, slides into the same cover."]] })]],
        ["Paper", "/paper", () => [intro.center("Paper", "One good sheet", "We tried forty-one papers. This is the one."), part.wide("Stacks of paper at the mill", 8), part.specs({ h: "The sheet", items: [["Weight", "100 grams"], ["Colour", "Warm white"], ["Finish", "Smooth, uncoated"], ["Made in", "Fabriano, Italy"]] })]],
        ["Custom", "/custom", () => [intro.picture("Custom", "Your name\non the cover", "For teams, weddings and people who lose things. From 25 pieces.", "Gold foil stamp on blue linen"), part.steps({ h: "How to order", items: [["Choose", "A size and a cover colour."], ["Send", "Your logo or a few words."], ["Approve", "A real sample by post."]] }), part.nudge({ h: "Ask for\na sample", t: "Free, posted the same day.", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:blush" })]],
      ],
    };
  },
);

/** E-commerce: shops of every kind. */
export const TEMPLATES: SiteTemplate[] = [shop, streetwear, skincare, coffee, furniture, jewellery, sneakers, toys, perfume, plants, audio, books, wine, bikes, swimwear, petfood, ceramics, watches, chocolate, outdoor, stationery];
