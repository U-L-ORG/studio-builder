import { palette, template } from "./design";
import { hotel } from "./hotel";
import type { SiteTemplate } from "./kit";

const MAIL = "hello@example.com";
const PHONE = "+00 000 000 000";
const MAPS = "https://maps.google.com";

const boutique = template(
  {
    id: "boutique-hotel",
    name: "Casa Lumen",
    kind: "Boutique hotel",
    hint: "Terracotta and shade, with a framed first screen and rooms you leaf through.",
    theme: palette("Casa Lumen", ["#f8efe6", "#efdfcf", "#3a221b", "#785c50", "#a4452a", "#ffffff", "#3a221b", "#f8efe6"], ["Playfair Display", "Figtree"], { size: 17, extra: { clay: "#cf8a66", olive: "#8a8f62", shade: "#d9c3ae" } }),
    look: { weight: 500, label: "caps", move: "blur", picture: "slowzoom", headline: "words", button: 0, tones: ["swatch:clay", "swatch:shade", "swatch:olive"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Rooms", "/rooms"], ["House", "/house"], ["Lisbon", "/lisbon"]], ["Book", "/book"], { plain: true }),
    footer: () => foot.invite("Stay a night\nlonger", ["Check dates", "/book"], [["Address", "Rua da Rosa 44\nLisbon"], ["Reception", "Always someone,\nusually Tomás"], ["Call", PHONE]], "© Casa Lumen", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.overlap({ l: "Eleven rooms in Bairro Alto", h: "A house that\nkeeps the\nlight", t: "Thick walls, tall shutters and a courtyard with one lemon tree. The city is outside, whenever you want it.", b: ["See the rooms", "/rooms"], pics: ["Sunlit courtyard with a lemon tree"], height: 11 }),
        part.manifesto({ h: "There's no lobby music, no key card and no buffet. There's a bell, a real key and breakfast until noon.", max: 58 }),
        part.slider({ h: "Eleven rooms, no two alike", pics: ["Room with blue tiles", "Bed under an arched window", "Bath by an open shutter", "Attic room with a small balcony"], go: ["All rooms →", "/rooms"] }),
        part.split({ l: "Breakfast", h: "Until noon,\nin the shade", t: "Fresh bread, eggs from Alentejo, figs in September. Tomás makes the coffee and has views on how you take it.", pic: "Courtyard table with coffee, figs and bread", bg: "swatch:shade", b: ["The house", "/house"] }),
        part.quote({ h: "“We had a list for Lisbon. We did two things on it. It was perfect.”", who: "Ida and Marcus" }),
      ]],
      ["Rooms", "/rooms", () => [intro.plain("Rooms", "Pick a\nwindow", "All rooms have linen sheets, a deep bath and thick walls. Breakfast is included."), part.grid({ items: [["Courtyard", "18 m², over the lemon tree", "€160"], ["Tile", "24 m², blue walls from 1790", "€195"], ["Balcony", "26 m², river view if you lean", "€220"], ["Attic", "38 m², two windows, one ladder", "€280"]], cols: 2, tall: 8 }), part.facts(["Breakfast until noon", "Check-in from 15:00", "Free to cancel for 5 days"], { bg: "theme:surface" })]],
      ["House", "/house", () => [intro.picture("House", "Built in 1790,\nmended since", "It's been a printer's, a school and a very quiet ballet studio. We took out walls, never doors.", "Stone stairs with worn steps"), part.bento({ h: "Downstairs", items: [["Courtyard", "Lemon tree", "Reading, mostly."], ["Kitchen", "Open", "Come and look."], ["Bar", "Honesty", "Write it down."], ["Roof", "Sunset", "Room for nine."]], pic: "Kitchen with copper pans" })]],
      ["Lisbon", "/lisbon", () => [intro.center("Lisbon", "Tomás knows\na place", "Six of his, all on foot."), part.specs({ h: "Walk to", items: [["Coffee, 3 minutes", "The one with no sign"], ["Swim, 25 minutes", "Take the small ferry"], ["Fado, 6 minutes", "Tuesdays, never the front row"], ["Sardines, 9 minutes", "June only"], ["A view, 4 minutes", "Go at seven"]] })]],
      ["Book", "/book", () => [part.contact({ l: "Book", h: "Tell us\nyour dates", t: "Write or call and you'll get a person. We answer the same day, with the room we'd pick for you.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Arrive", "From 15:00, bags any time"], ["Leave", "By noon, slowly"], ["Call", PHONE]], pic: "Brass key on a wooden counter" })]],
    ],
  }),
);

const alpine = template(
  {
    id: "alpine-lodge",
    name: "Fjell House",
    kind: "Mountain lodge",
    hint: "Pine green and snow with one tall headline over the peaks and facts about the slope.",
    theme: palette("Fjell House", ["#eef2f0", "#dde5e1", "#14261f", "#51655c", "#25583f", "#ffffff", "#14261f", "#eef2f0"], ["Archivo", "Work Sans"], { size: 17, extra: { pine: "#5d8069", ice: "#bcd3da", rust: "#c4714a" } }),
    look: { weight: 700, label: "mono", move: "rise", picture: "drift", button: 4, tones: ["swatch:pine", "swatch:ice", "swatch:rust"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Rooms", "/rooms"], ["Winter", "/winter"], ["Summer", "/summer"]], ["Check dates", "/stay"], { pin: true }),
    footer: () => foot.giant("Go higher", [["Lodge", "At 1,740 metres\nTyrol"], ["Lift", "120 steps from the door"], ["Call", PHONE]], "© Fjell House", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.photo({ l: "Mountain lodge at 1,740 m", h: "Wake up\nabove it", t: "Twenty-two rooms, two saunas and the first lift 120 steps from the boot room.", b: ["Check dates", "/stay"], facts: [["1,740 m", "above everything"], ["94 km", "of slopes"], ["2 saunas", "one very hot"]], rows: 12, fx: { bg: { id: "parallax" } }, max: 200 }),
        part.cards({ h: "Two mountains in one", items: [["December to April", "Snow", "Fresh tracks before breakfast, if you're quick."], ["June to October", "Grass", "Ridges, lakes and cows with bells."]], cols: 2, fills: ["swatch:ice", "swatch:pine"], tall: 5 }),
        part.feature({ l: "After the slopes", h: "Boots off,\nfire on", pic: "Wood stove with steaming socks", items: [["16:00", "Cake. Always cake."], ["17:00", "Sauna with a view of the ridge"], ["19:30", "Four courses, one long table"]], b: ["See the rooms", "/rooms"] }),
        part.wide("Lodge lit up at dusk under snowy peaks", 10),
        part.quote({ h: "“My phone had no signal. I found out I like chess.”", who: "Guest, room 12" }),
      ]],
      ["Rooms", "/rooms", () => [intro.beside("Rooms", "Wood, wool,\nwindow", "Old larch, new beds. All of them face the mountain, none of them has a television."), part.listing({ items: [["Small", "16 m², a big window and hooks for everything.", "For 1 or 2", ["€140", "/stay"]], ["Corner", "28 m² with two views and a bench to take boots off.", "For 2 or 3", ["€210", "/stay"]], ["Family loft", "46 m², four bunks upstairs, a door that closes.", "For 6", ["€320", "/stay"]]] })]],
      ["Winter", "/winter", () => [intro.picture("Winter", "First tracks", "The lift opens at 8:30. We open the side door at 8:10.", "Skier in deep snow at sunrise"), part.stats([["94 km", "of slopes"], ["31", "lifts"], ["6 m", "of snow, most years"]]), part.columns({ items: [["Ski room", "Warm boots every morning. Rental next door."], ["Guide", "Resi leaves Tuesdays and Fridays at seven."], ["Children", "Ski school picks up at the door."]] })]],
      ["Summer", "/summer", () => [intro.plain("Summer", "Same view,\nmore cows", "Forty kilometres of path start behind the woodshed."), part.rows({ items: [["Black Lake", "Easy, swim at the end", "2 h"], ["The Ridge", "For steady feet", "5 h"], ["Hut to hut", "Two nights, we carry the bags", "3 days"]], href: "/stay" }), part.mosaic({ pics: ["Hikers on a ridge", "Cow with a bell", "Cold lake", "Hut with red shutters", "Wild flowers"] })]],
      ["Stay", "/stay", () => [part.contact({ l: "Stay", h: "When do you\nwant snow?", t: "Write with your dates and how many you are. Half board is included, and so is cake.", b: ["Write to us", `mailto:${MAIL}`], cols: [["By train", "To the valley,\nwe pick you up"], ["By car", "Chains from December"], ["Call", PHONE]] })]],
    ],
  }),
);

const surf = template(
  {
    id: "surf-hostel",
    name: "Salty Dog",
    kind: "Surf hostel",
    hint: "Sun-bleached pink and turquoise, four tall pictures, a cheeky voice and bunk prices.",
    theme: palette("Salty Dog", ["#fff6ec", "#ffe3cf", "#17364a", "#4f6b7a", "#d63b52", "#ffffff", "#17364a", "#fff6ec"], ["Bricolage Grotesque", "Outfit"], { size: 18, radius: 22, extra: { lagoon: "#64c9c4", sun: "#ffc963", shell: "#ffb1a3" } }),
    look: { weight: 800, label: "tag", move: "rise", picture: "hoverzoom", button: 99, corner: 22, tones: ["swatch:lagoon", "swatch:sun", "swatch:shell"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Beds", "/beds"], ["Surf", "/surf"], ["Week", "/week"]], ["Book a bed", "/beds"], { pin: true }),
    footer: () => foot.giant("Paddle!", [["Find us", "Praia Norte 3\nEriceira"], ["Reception", "8 to 22, sandy"], ["Say hi", `${MAIL}\nInstagram`]], "© Salty Dog. Yes, there's a dog.", { bg: "swatch:lagoon" }),
    pages: [
      ["Home", "/", () => [
        hero.skyline({ l: "Surf hostel, Ericeira", h: "Bed, board,\nbad jokes.", t: "Thirty beds, eighty boards and a wave for every level. The dog is called Pickles.", b: ["Book a bed", "/beds"], pics: ["Surfer running into the sea", "Bunk beds with bright blankets", "Wet dog on a surfboard", "Friends on a wall at sunset"] }),
        part.cards({ h: "Pick your wave", items: [["Never tried", "The Foam", "Soft board, warm teacher, white water."], ["Getting there", "The Green", "Your first real wave. You'll shout."], ["Quite good", "The Reef", "Low tide, seven o'clock, no talking."]], fills: ["swatch:sun", "swatch:lagoon", "swatch:shell"], tall: 4, go: ["Surf lessons →", "/surf"] }),
        part.stats([["320", "days with waves"], ["2 min", "barefoot to the beach"], ["1", "dog"]], { size: 140 }),
        part.split({ l: "Evenings", h: "Taco Tuesday\nis on Friday", t: "Someone always cooks, someone always has a guitar. We've hidden the bongos.", b: ["What's on", "/week"], pic: "Long table with people eating in hoodies", bg: "swatch:sun", flip: true }),
        part.quotes({ items: [["Came for three nights. That was in May.", "Joost"], ["I stood up! For two seconds! Someone filmed it!", "Clara"], ["Pickles stole my towel. Five stars.", "Mats"]] }),
      ]],
      ["Beds", "/beds", () => [intro.plain("Beds", "Sleep like\na log", "Breakfast, board racks and hot showers for everyone."), part.tiers({ items: [["Bunk", "€26", "a night", ["Six to a room", "Curtain and lamp", "Big locker"]], ["Double", "€72", "a night", ["Own bathroom", "Sea sounds"], true], ["Van spot", "€15", "a night", ["Kitchen and shower", "Pickles visits"]]], b: ["Write to us", `mailto:${MAIL}`] })]],
      ["Surf", "/surf", () => [intro.center("Surf", "Out twice\na day", "We drive to wherever it's good."), part.steps({ h: "A lesson", items: [["Look", "Ten minutes on the sand."], ["Paddle", "Harder than it looks."], ["Stand", "Knees. Knees! Good."], ["Again", "You won't want to stop."]] }), part.specs({ h: "Prices", items: [["One lesson, 2 hours", "€35 with board and suit"], ["Five lessons", "€150"], ["Board for a day", "€15"], ["Guided session", "€40, for the good ones"]], bg: "theme:surface" })]],
      ["Week", "/week", () => [intro.beside("Week", "What's on", "Nothing is compulsory. Except the quiz."), part.timeline({ h: "This week", items: [["Monday", "Skate bowl", "Helmets in the shed."], ["Wednesday", "Yoga on the roof", "Slow, stiff, funny."], ["Friday", "Taco Tuesday", "Don't ask."], ["Sunday", "Quiz", "Pickles has won twice."]] })]],
    ],
  }),
);

const ryokan = template(
  {
    id: "ryokan",
    name: "Mizu",
    kind: "Hot spring inn",
    hint: "Rice paper, ink and cedar: two tall pictures, much empty space, a day told slowly.",
    theme: palette("Mizu", ["#f4f1e8", "#e8e3d4", "#25272a", "#66665f", "#6f4a35", "#ffffff", "#25272a", "#f4f1e8"], ["Cormorant Garamond", "Work Sans"], { size: 17, extra: { ink: "#5a6468", cedar: "#b0896a", moss: "#9aa585" } }),
    look: { weight: 500, label: "plain", move: "blur", picture: "drift", headline: "focus", button: 0, tones: ["swatch:moss", "swatch:cedar", "swatch:ink"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Rooms", "/rooms"], ["Baths", "/baths"], ["Reserve", "/reserve"]], { size: 50 }),
    footer: () => foot.small([["Rooms", "/rooms"], ["Baths", "/baths"], ["Reserve", "/reserve"]], "© Mizu, Hakone", { bg: "theme:surface" }),
    pages: [
      ["Home", "/", () => [
        hero.triptych({ l: "Hot spring inn", h: "Only water,\nand time", t: "Nine rooms by a river in the hills. Bathe, eat, sleep, bathe.", b: ["Reserve", "/reserve"], pics: ["Steam over a stone bath in the woods", "Paper screen with a branch's shadow"], max: 100 }),
        part.story([["15:00", "You take off your shoes, then your watch."], ["17:00", "The outdoor bath. Forty-one degrees, and rain on the cedar."], ["19:00", "Eleven small dishes in your room, one at a time."], ["22:00", "While you bathe again, someone makes the bed."]], { bg: "theme:surface", side: true }),
        part.wide("River between mossy stones", 9),
        part.manifesto({ h: "Guests ask what there is to do here. We bow, and point at the bath.", max: 60 }),
      ]],
      ["Rooms", "/rooms", () => [intro.center("Rooms", "Nine", "Each one is named after the tree outside it. Dinner and breakfast are included."), part.stagger({ items: [["Maple", "Tatami, river side", "¥48,000"], ["Pine", "Tatami, garden", "¥44,000"], ["Plum", "With its own bath", "¥72,000"], ["Bamboo", "For four", "¥86,000"]] })]],
      ["Baths", "/baths", () => [intro.picture("Baths", "The spring\nis 900\nyears old", "It rises at 62 degrees. We only cool it, with patience.", "Cedar bath filled to the brim"), part.columns({ items: [["Wash first", "Sit, rinse, take your time."], ["Leave the towel", "On your head is fine. In the water isn't."], ["Stay quiet", "The river's doing the talking."]], numbers: true })]],
      ["Reserve", "/reserve", () => [part.contact({ l: "Reserve", h: "Two nights\nare better", t: "Write in English or Japanese. We'll ask about your arrival, your allergies and how you like your pillow.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Arrive", "From 15:00"], ["Leave", "By 11:00"], ["Reach us", "90 minutes from Tokyo,\nthen our small bus"]] })]],
    ],
  }),
);

const glamping = template(
  {
    id: "glamping",
    name: "Under Canvas Co.",
    kind: "Glamping site",
    hint: "Dusk colours and campfire: pictures around the headline, soft shapes and tent choices.",
    theme: palette("Under Canvas Co.", ["#2a2438", "#393049", "#fbeede", "#c2b3c6", "#f2a65e", "#2a2438", "#1c1828", "#fbeede"], ["Fraunces", "Outfit"], { size: 18, radius: 26, extra: { ember: "#c4573b", dusk: "#7d6a9c", moss: "#6f8560" } }),
    look: { weight: 600, label: "dot", move: "rise", picture: "unzoom", button: 99, corner: 26, tones: ["swatch:dusk", "swatch:ember", "swatch:moss"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Tents", "/tents"], ["Around", "/around"], ["Questions", "/questions"]], ["Book a tent", "/tents"]),
    footer: () => foot.invite("Bring socks.\nWe've got\nthe rest.", ["Choose a tent", "/tents"], [["Where", "Lower Meadow\nWales"], ["When", "April to October"], ["Write", MAIL]], "© Under Canvas Co.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.scatter({ l: "Twelve tents and a lot of sky", h: "Camping, for people\nwho like beds", t: "Real mattresses, wood stoves and a field so dark you'll finally see the Milky Way.", b: ["Choose a tent", "/tents"], pics: ["Bell tent glowing at night", "Marshmallow on a stick", "Child in a big blanket", "Outdoor bath with steam", "Boots by a tent flap", "Stars above trees"], max: 130 }),
        part.feature({ l: "In every tent", h: "Not really\ncamping", pic: "Inside a bell tent with a proper bed and rug", items: [["A real bed", "With a real duvet"], ["Wood stove", "And someone to light it"], ["Hot shower", "Forty steps, with slippers"], ["No signal", "You're welcome"]] }),
        part.timeline({ h: "One evening", items: [["18:00", "Light the fire", "Third match, usually."], ["19:00", "Dinner in a box", "You cook, we chopped."], ["21:30", "Stars", "Lie down. That's all."], ["23:00", "An owl", "She's harmless."]], bg: "theme:surface" }),
        part.quote({ h: "“The children asked if we could live here. I checked. We can't.”", who: "Rhys, family of five", max: 60 }),
      ]],
      ["Tents", "/tents", () => [intro.plain("Tents", "Choose your\ncanvas", "Two nights minimum. Firewood is included."), part.cards({ items: [["£95 a night", "Bell", "Round, cosy, sleeps two."], ["£145 a night", "Safari", "Deck, kitchen, sleeps five."], ["£170 a night", "Treetop", "Up a ladder, with a bath. Sleeps two."]], fills: ["swatch:ember", "swatch:dusk", "swatch:moss"], tall: 6 }), part.nudge({ h: "Got dates?", t: "Tell us how many, and whether anyone's afraid of owls.", b: ["Write to us", `mailto:${MAIL}`] })]],
      ["Around", "/around", () => [intro.center("Around", "Go for\na wander", "Boots and maps by the gate."), part.grid({ items: [["The waterfall", "Forty minutes, cold", "On foot"], ["The Lamb", "Pies and a dartboard", "On foot"], ["Long beach", "Empty before ten", "20 min drive"]], cols: 3, tall: 6 })]],
      ["Questions", "/questions", () => [part.faq({ l: "Questions", h: "What if\nit rains?", items: [["What if it rains?", "It will. It sounds wonderful on canvas and the stove's on."], ["Are the toilets real?", "Real, warm and forty steps away."], ["Can we bring the dog?", "Yes, on a lead near the sheep."], ["Is there power?", "In the barn. Charge your phone, then forget it there."]] })]],
    ],
  }),
);

const safari = template(
  {
    id: "safari",
    name: "Longgrass",
    kind: "Safari camp",
    hint: "Dry-season gold with full-screen slides and the day laid out hour by hour.",
    theme: palette("Longgrass", ["#f3e9d2", "#e6d7b4", "#2d2417", "#6b5b42", "#8a4b1f", "#ffffff", "#2d2417", "#f3e9d2"], ["Marcellus", "Figtree"], { size: 17, extra: { gold: "#d3a24c", acacia: "#7d7c4a", dust: "#c08a62" } }),
    look: { weight: 400, label: "caps", move: "fade", picture: "slowzoom", button: 0, tones: ["swatch:gold", "swatch:acacia", "swatch:dust"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Camps", "/camps"], ["A day", "/day"], ["Seasons", "/seasons"]], ["Enquire", "/enquire"]),
    footer: () => foot.giant("Longgrass", [["Camps", "Luangwa Valley\nZambia"], ["Season", "June to November"], ["Write", MAIL]], "© Longgrass. We leave nothing but tyre marks.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.slides({ l: "Walking safaris, South Luangwa", h: "Listen first.\nThen look.", t: "Two small camps, six tents each, and guides who grew up on this river.", b: ["See the camps", "/camps"], pics: ["Elephants crossing a river at dawn", "Leopard asleep on a branch", "Guide and guests walking in tall grass"], max: 160 }),
        part.statement({ l: "On foot", h: "From a car you see animals. On foot, they see you. It changes how you breathe.", max: 60 }),
        part.feature({ l: "Your guides", h: "They read\nthe sand", pic: "Guide kneeling by a paw print", items: [["Joseph Banda", "28 years, hears lions first"], ["Mercy Phiri", "Birds, all 400 of them"], ["Elias Zulu", "Knows every hippo by its mood"]], b: ["A day in camp", "/day"], bg: "theme:surface" }),
        part.stats([["12", "tents in all"], ["9,050", "square kilometres"], ["0", "fences"]]),
        part.quote({ h: "“An elephant walked past my bath. We both pretended it was normal.”", who: "Guest, River Camp", bg: "swatch:gold" }),
      ]],
      ["Camps", "/camps", () => [intro.center("Camps", "Two, and\nboth small", "All meals, walks and drives are included."), part.project({ name: "River Camp", line: "Six canvas tents above a bend where everything comes to drink. From $620 a night.", pic: "Tents under big trees by a river", go: ["Enquire", "/enquire"] }), part.project({ name: "Star Camp", line: "Built each June, gone by November. Beds under nets, no walls. From $480 a night.", pic: "Bed with a mosquito net under the stars", go: ["Enquire", "/enquire"], flip: true })]],
      ["A day", "/day", () => [intro.plain("A day", "Up before\nthe birds", "It sounds early. You'll be awake anyway."), part.timeline({ h: "Hour by hour", items: [["05:30", "Tea by the fire", "And toast on a stick."], ["06:00", "Walk", "Four hours, single file, whispering."], ["11:00", "Brunch, then nothing", "The heat decides."], ["16:00", "Drive", "Until the torches come on."], ["20:00", "Dinner", "One table, many stories."]] })]],
      ["Seasons", "/seasons", () => [intro.beside("Seasons", "When to\ncome", "There's no wrong month, only different boots."), part.cards({ items: [["June to August", "Cool", "Green edges, cold mornings, clear skies."], ["September, October", "Hot", "Everything gathers at the river."], ["November", "First rain", "Drama above, babies below."]], fills: ["swatch:acacia", "swatch:gold", "swatch:dust"], tall: 5 })]],
      ["Enquire", "/enquire", () => [part.contact({ l: "Enquire", h: "Tell us who's\ncoming", t: "We'll suggest a route, flights and the right week. Children from twelve on walking safaris.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Fly to", "Mfuwe,\nwe'll be waiting"], ["Stay", "Five nights is right"], ["Call", PHONE]], pic: "Small plane on a dirt strip" })]],
    ],
  }),
);

const citybreaks = template(
  {
    id: "city-tours",
    name: "Wrong Turn Walks",
    kind: "City walking tours",
    hint: "Loud running words, map colours and walks with odd names, times and prices.",
    theme: palette("Wrong Turn Walks", ["#f4f0ff", "#e3dbff", "#1b1440", "#575078", "#4a2fd0", "#ffffff", "#1b1440", "#f4f0ff"], ["Space Grotesk", "Work Sans"], { size: 17, radius: 16, extra: { signal: "#ff7a4f", park: "#8fd6a4", metro: "#ffd84f" } }),
    look: { weight: 700, label: "tag", move: "slide", picture: "hoverzoom", button: 8, corner: 16, tones: ["swatch:metro", "swatch:signal", "swatch:park"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Walks", "/walks"], ["Guides", "/guides"], ["Private", "/private"]], ["Join a walk", "/walks"], { pin: true }),
    footer: () => foot.giant("Get lost", [["Meet", "Under the clock,\nBudapest Keleti"], ["Every day", "10:00 and 17:00"], ["Write", MAIL]], "© Wrong Turn Walks", { bg: "swatch:metro" }),
    pages: [
      ["Home", "/", () => [
        hero.ticker({ l: "City walks", h: "Skip the\ncathedral", t: "Two hours, eight people and the streets the bus doesn't fit into.", b: ["See the walks", "/walks"], words: ["Left", "Left again", "Through the door", "Up the stairs"], size: 130, pics: ["Courtyard with laundry", "Guide telling a story with both hands", "Tiny bakery window"], max: 170 }),
        part.listing({ h: "This week's walks", go: ["All walks →", "/walks"], items: [["Doors you may open", "Eleven courtyards behind eleven ordinary doors.", "Daily, 2 h", ["€18", "/walks"]], ["Bad ideas of great men", "Failed inventions and one very wrong bridge.", "Tue and Sat, 2 h", ["€18", "/walks"]], ["Breakfast is a direction", "Five bites before eleven. Come hungry.", "Sundays, 3 h", ["€42", "/walks"]]] }),
        part.columns({ h: "House rules", items: [["Eight people", "So you can hear, and ask."], ["No umbrella", "Your guide is the loud one."], ["No shops", "Nobody pays us to stop."]], numbers: true, bg: "theme:surface" }),
        part.quotes({ items: [["I've lived here thirty years. I'd never seen that staircase.", "Judit, local"], ["Our teenager put the phone away.", "The Morgans"], ["We took a wrong turn on the wrong turn tour.", "Emil"]], fills: ["swatch:park", "swatch:metro", "swatch:signal"] }),
      ]],
      ["Walks", "/walks", () => [intro.plain("Walks", "Choose a\nwrong turn", "In English, rain or shine. Good shoes help."), part.grid({ items: [["Doors you may open", "Courtyards, 2 h", "€18"], ["Bad ideas of great men", "Stories, 2 h", "€18"], ["Breakfast is a direction", "Food, 3 h", "€42"], ["After the last tram", "Night, 2 h", "€22"], ["Stairs only", "For good knees", "€18"], ["Small and slow", "For prams and grandparents", "€15"]], cols: 3 })]],
      ["Guides", "/guides", () => [intro.center("Guides", "They live here", "An architect, a baker, a historian and Zoli."), part.team({ items: [["Réka", "Architect, opens doors"], ["Bence", "Baker, knows ovens"], ["Dóra", "Historian, dark humour"], ["Zoli", "Nobody's sure"]] })]],
      ["Private", "/private", () => [intro.picture("Private", "Just your\nlot", "Families, teams, one very specific interest in tram wires. We'll build it.", "Small group laughing in a narrow street"), part.steps({ h: "Easy", items: [["Write", "How many, when, what you like."], ["We plan", "A route, by tomorrow."], ["Walk", "From €160 for up to eight."]] }), part.invite({ h: "What are you into?", b: ["Write to us", `mailto:${MAIL}`], bg: "theme:accent" })]],
    ],
  }),
);

const island = template(
  {
    id: "island-resort",
    name: "Atoll Nine",
    kind: "Island resort",
    hint: "Water colours moving behind centred type, round corners, villas and one wide lagoon.",
    theme: palette("Atoll Nine", ["#eefaf8", "#d3f0ec", "#0d3440", "#476a72", "#0a7285", "#ffffff", "#0d3440", "#eefaf8"], ["Italiana", "Manrope"], { size: 17, radius: 30, extra: { lagoon: "#7fd6d0", sand: "#f2dfb9", hibiscus: "#f29b8e" } }),
    look: { weight: 400, label: "caps", move: "blur", picture: "drift", headline: "letters", button: 99, corner: 30, tones: ["swatch:lagoon", "swatch:sand", "swatch:hibiscus"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Villas", "/villas"], ["Water", "/water"], ["Arrive", "/arrive"]], { size: 52 }),
    footer: () => foot.giant("Atoll Nine", [["Where", "Baa Atoll\nMaldives"], ["Season", "All year,\ndriest January to April"], ["Write", MAIL]], "© Atoll Nine", { bg: "swatch:lagoon" }),
    pages: [
      ["Home", "/", () => [
        hero.center({ l: "Sixteen villas on one small island", h: "Shoes are\nfor the plane", t: "You can walk around the whole island in eleven minutes. Most people take an hour.", b: ["See the villas", "/villas"], b2: ["How to get here", "/arrive"], pics: ["Island from above, ringed with pale water"], fx: { bg: { id: "aurora", amount: 40 } }, height: 9 }),
        part.columns({ h: "What's here", items: [["A reef", "Twelve strokes from your steps."], ["A kitchen", "Fish, fruit, fire, and a very good bakery."], ["A library", "Paperbacks with sand in them."]] }),
        part.wall({ pics: ["Jetty over clear water", "Hammock between two palms", "Grilled fish on leaves", "Turtle seen from above", "Bath open to the sky", "Footprints at low tide"], edge: true }),
        part.quote({ h: "“On day three I forgot which day it was. That was the holiday.”", who: "Sana and Will" }),
      ]],
      ["Villas", "/villas", () => [intro.center("Villas", "Sand or\nwater?", "Ten on the beach, six over the lagoon. Breakfast arrives by canoe if you ask."), part.buy({ l: "On the sand", h: "Beach villa", price: "From $540 a night", t: "Your own door to the sea, a garden bath and a hammock that's exactly the right height.", b: ["Ask for dates", `mailto:${MAIL}`], pics: ["Villa hidden behind palms", "Garden bath with petals"], details: [["Size", "90 m²"], ["Sleeps", "Two, and two small ones"]] }), part.buy({ l: "Over the lagoon", h: "Water villa", price: "From $780 a night", t: "Glass in the floor, a ladder to the reef and no neighbours you can hear.", b: ["Ask for dates", `mailto:${MAIL}`], pics: ["Villa on stilts at sunset", "Glass floor with fish"], details: [["Size", "110 m²"], ["Sleeps", "Two"]], flip: true, bg: "theme:surface" })]],
      ["Water", "/water", () => [intro.picture("Water", "Mostly, you'll\nfloat", "Masks and fins are in your villa. Ibrahim knows where the turtles sleep.", "Snorkeller above a turtle"), part.cards({ items: [["Every morning", "Reef swim", "With Ibrahim, at the slow hour."], ["June to November", "Mantas", "Boat, silence, disbelief."], ["Full moon", "Night snorkel", "The water glows. Really."]], fills: ["swatch:lagoon", "swatch:sand", "swatch:hibiscus"], tall: 5 })]],
      ["Arrive", "/arrive", () => [intro.beside("Arrive", "Two planes,\none tiny", "The second one lands on water. Sit on the left."), part.steps({ h: "From Malé", items: [["Land", "Someone with a sign and cold towels."], ["Fly", "Thirty-five minutes, all windows."], ["Step off", "Leave your shoes in the box."]] }), part.nudge({ h: "When are you\nfree?", t: "Tell us your dates and we'll plan the planes too.", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:sand" })]],
    ],
  }),
);

const nighttrain = template(
  {
    id: "night-train",
    name: "Nocturne Rail",
    kind: "Night trains",
    hint: "Midnight and brass: departures as a big timetable, then cabins and the dining car.",
    theme: palette("Nocturne Rail", ["#101626", "#1b2438", "#f1e9d6", "#a6acbb", "#dcb060", "#101626", "#090d18", "#f1e9d6"], ["Oswald", "IBM Plex Sans"], { size: 16, extra: { velvet: "#5e2433", brass: "#a8823f", steel: "#46536e" } }),
    look: { weight: 500, caps: true, label: "mono", move: "slide", picture: "wipe", button: 4, tones: ["swatch:steel", "swatch:velvet", "swatch:brass"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Routes", "/routes"], ["Cabins", "/cabins"], ["On board", "/onboard"]], ["Tickets", "/routes"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("Good night", [["Tickets", "[All routes](/routes)"], ["Help", `${PHONE}\nuntil 23:00`], ["Write", MAIL]], "© Nocturne Rail", { bg: "swatch:velvet" }),
    pages: [
      ["Home", "/", () => [
        hero.index({ l: "Night trains", h: "Departing tonight", t: "Go to bed in one city and have breakfast in another. No queue, no liquids, no window you can't open.", items: [["Vienna to Rome", "Arrives 09:10", "19:23"], ["Berlin to Paris", "Arrives 08:24", "20:18"], ["Zurich to Zagreb", "Arrives 10:43", "20:40"], ["Munich to Venice", "Arrives 08:24", "23:20"]], href: "/routes", max: 120 }),
        part.wide("Train curving through mountains at blue hour", 9),
        part.split({ l: "Dining car", h: "Dinner at\n160 km/h", t: "White cloths, a short menu and the lights of small towns passing your soup.", b: ["On board", "/onboard"], pic: "Dining car table with a small brass lamp", edge: true, bg: "theme:surface", height: 10 }),
        part.stats([["31", "cities"], ["−92%", "carbon against flying"], ["7 h", "of sleep, on average"]], { size: 130 }),
        part.quote({ h: "“I fell asleep in Austria and woke up next to the sea.”", who: "Passenger, cabin 14" }),
      ]],
      ["Routes", "/routes", () => [intro.plain("Routes", "Where to?", "Book up to six months ahead. Cheapest on Tuesdays."), part.rows({ items: [["Vienna to Rome", "Every night, 13 h 47", "€59"], ["Berlin to Paris", "Mon, Wed, Fri", "€69"], ["Zurich to Zagreb", "Every night, 14 h 03", "€49"], ["Munich to Venice", "Every night, 9 h 04", "€49"], ["Hamburg to Vienna", "Every night", "€59"]], href: "/cabins" })]],
      ["Cabins", "/cabins", () => [intro.beside("Cabins", "How will\nyou sleep?", "Sheets, water and breakfast for everyone. Snorers go in the last carriage. Not really."), part.tiers({ items: [["Seat", "€49", "a person", ["Reclines, a bit", "Blanket"]], ["Couchette", "€79", "a person", ["Four to a cabin", "Pillow and sheet", "Breakfast"], true], ["Sleeper", "€159", "a person", ["Your own door", "Shower", "Wake-up knock"]]], b: ["Buy a ticket", `mailto:${MAIL}`] }), part.wide("Made-up bunk with a reading lamp", 7)]],
      ["On board", "/onboard", () => [intro.picture("On board", "What to\nexpect", "A conductor with a waistcoat, a rocking bed and at least one good conversation.", "Conductor on a platform at night"), part.timeline({ h: "The night", items: [["20:00", "Board", "Find your cabin, meet your neighbours."], ["21:00", "Dinner", "Two sittings. Take the second."], ["23:00", "Lights low", "The rails do the rest."], ["07:30", "Knock, knock", "Coffee, and a new country."]] })]],
    ],
  }),
);

const farmstay = template(
  {
    id: "farm-stay",
    name: "Podere Quercia",
    kind: "Farm stay",
    hint: "Olive, straw and wine on warm paper, a stepped headline and the farm's own calendar.",
    theme: palette("Podere Quercia", ["#fbf7e9", "#f0e9cb", "#343218", "#6b6845", "#6d6a1e", "#ffffff", "#343218", "#fbf7e9"], ["Newsreader", "Work Sans"], { size: 18, radius: 8, extra: { straw: "#e8cd7c", grape: "#8c4a5c", sage: "#b3bd92" } }),
    look: { weight: 500, label: "serif", move: "fade", picture: "tone", button: 8, tones: ["swatch:sage", "swatch:straw", "swatch:grape"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Six rooms, 900 olive trees\nand a donkey", [["Rooms", "/rooms"], ["Farm", "/farm"], ["Come", "/come"]]),
    footer: () => foot.mail("Write to Paola", MAIL, "© Podere Quercia, Tuscany"),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Farm stay in Tuscany", h: "Pick,\npress,\npass the bread", t: "We make oil, a little wine and very long lunches. There are six rooms for people who'd like to help, or watch.", b: ["See the rooms", "/rooms"], pics: ["Olive grove in evening light", "Bread and green oil"] }),
        part.timeline({ h: "The year here", items: [["Spring", "Beans and lambs", "Mud, wild asparagus, new kids."], ["Summer", "Pool and shade", "Work stops at eleven."], ["Autumn", "Harvest", "Grapes first, then olives. Bring gloves."], ["Winter", "Fire", "Pruning, soup, card games."]], bg: "theme:surface" }),
        part.split({ l: "Lunch", h: "One table,\nat one", t: "Paola cooks what the garden gives her. There's no menu, no wifi at the table and no reason to be anywhere at three.", pic: "Long table under a pergola", bg: "swatch:straw", flip: true }),
        part.quote({ h: "“Our son now introduces himself as a farmer. He's six.”", who: "Hannah" }),
      ]],
      ["Rooms", "/rooms", () => [intro.plain("Rooms", "Old stone,\ngood beds", "Named after what used to be kept in them."), part.stagger({ items: [["The Hay", "High ceiling, sleeps four", "€170"], ["The Wine", "Cool in August, sleeps two", "€120"], ["The Donkey", "He's moved out. Sleeps two", "€110"], ["The Oil", "With a kitchen, sleeps five", "€210"]] })]],
      ["Farm", "/farm", () => [intro.picture("Farm", "It's a real\none", "It starts at six and it's sometimes loud. You're welcome to join, and equally welcome to sleep.", "Woman carrying a crate of olives"), part.cards({ items: [["Mornings", "Feed Ettore", "The donkey. He prefers carrots and women."], ["October", "Pick olives", "Four hours, then lunch. You'll earn it."], ["Thursdays", "Make pasta", "Paola's kitchen, Paola's rules."]], fills: ["swatch:sage", "swatch:straw", "swatch:grape"], tall: 5 })]],
      ["Come", "/come", () => [part.visit({ l: "Come", h: "After the\nthird cypress", address: "Montepulciano, Tuscany, Italy", t: "Forty minutes from Siena. The last kilometre is gravel, so drive like you've got eggs.", b: ["Write to Paola", `mailto:${MAIL}`] })]],
    ],
  }),
);

const sailing = template(
  {
    id: "sailing",
    name: "Windward",
    kind: "Sailing holidays",
    hint: "Crisp white and navy with one signal red, a sea-wide picture and routes day by day.",
    theme: palette("Windward", ["#f7f9fb", "#e4ebf1", "#10233f", "#52637b", "#c5283d", "#ffffff", "#10233f", "#f7f9fb"], ["Red Hat Display", "Manrope"], { size: 17, extra: { sea: "#4f86ad", sail: "#e9dfca", buoy: "#f1b04c" } }),
    look: { weight: 800, label: "mono", move: "slide", picture: "wipe", button: 0, tones: ["swatch:sea", "swatch:sail", "swatch:buoy"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Routes", "/routes"], ["Boats", "/boats"], ["Crew", "/crew"]], ["Find a week", "/routes"], { pin: true }),
    footer: () => foot.giant("Windward", [["Harbour", "Marina Kaštela\nCroatia"], ["Season", "May to October,\nSaturday to Saturday"], ["Call", PHONE]], "© Windward", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.poster({ l: "Skippered weeks in the Adriatic", h: "No plan but wind", t: "Eight guests, one skipper and a new bay every night. You can steer, or you can nap. Both are sailing.", b: ["Find a week", "/routes"], pics: ["White sailboat heeling on deep blue water"], height: 10 }),
        part.rows({ h: "Three ways out", items: [["The outer islands", "Vis, Lastovo, few people", "7 days"], ["Slow and shallow", "Short hops, good for children", "7 days"], ["North on the bora", "For people who like it wet", "7 days"]], href: "/routes" }),
        part.split({ l: "No experience", h: "You'll learn\nfour words", t: "Pull, let go, duck and lunch. The skipper knows the rest. By Wednesday you'll be correcting your friends.", b: ["Meet the crew", "/crew"], pic: "Guest at the wheel, hair everywhere", bg: "swatch:sail" }),
        part.mosaic({ pics: ["Jumping off the bow", "Anchor in clear water", "Dinner in the cockpit", "Rope, close", "Boats in a small bay at dusk"] }),
        part.quote({ h: "“We didn't put on shoes until Friday.”", who: "Eight friends, June", max: 88 }),
      ]],
      ["Routes", "/routes", () => [intro.plain("Routes", "Seven days,\nroughly", "The wind has the last word. That's the good part."), part.timeline({ h: "The outer\nislands", items: [["Saturday", "Kaštela", "Bags, bread, briefing."], ["Sunday", "Šolta", "First swim, first knots."], ["Tuesday", "Vis", "Blue cave before the others wake."], ["Thursday", "Lastovo", "The darkest sky in the Adriatic."], ["Saturday", "Home", "You'll sway for a day."]] }), part.nudge({ h: "From €690\na person", t: "Boat, skipper and linen. Food is shared, and so is washing up.", b: ["Ask for a week", `mailto:${MAIL}`], bg: "swatch:buoy" })]],
      ["Boats", "/boats", () => [intro.beside("Boats", "Four of them", "Checked every Saturday by Luka, who trusts nobody."), part.grid({ items: [["Bura", "46 ft, four cabins", "From €690"], ["Maestral", "46 ft, four cabins", "From €690"], ["Jugo", "50 ft, five cabins", "From €760"], ["Levant", "40 ft catamaran", "From €880"]], cols: 2, tall: 7 })]],
      ["Crew", "/crew", () => [intro.center("Crew", "People you'd\nshare a boat with", "Licensed, patient, good cooks."), part.team({ items: [["Luka", "Skipper, 24 seasons"], ["Mia", "Skipper, races in winter"], ["Toni", "Skipper, finds octopus"], ["Sara", "Hostess, saves dinners"]] }), part.faq({ h: "Fair questions", items: [["Will I be seasick?", "Perhaps on Sunday. Ginger, horizon, and it passes."], ["Can I come alone?", "Yes. Half our guests do."], ["What do I pack?", "Less. In a soft bag."]] })]],
    ],
  }),
);

const planner = template(
  {
    id: "travel-planner",
    name: "Odd Miles",
    kind: "Travel designer",
    hint: "Warm, chatty and personal: overlapping pictures, sample trips and a clear planning fee.",
    theme: palette("Odd Miles", ["#fdf4ee", "#f8dfd2", "#2f2140", "#6b5a78", "#6a35a3", "#ffffff", "#2f2140", "#fdf4ee"], ["Instrument Serif", "Outfit"], { size: 18, radius: 18, extra: { papaya: "#f79a6b", lilac: "#c9b3e6", lagoon: "#8fcfc7" } }),
    look: { weight: 400, label: "serif", move: "rise", picture: "unzoom", button: 99, corner: 18, tones: ["swatch:papaya", "swatch:lilac", "swatch:lagoon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Trips", "/trips"], ["How it works", "/how"], ["Nour", "/nour"]], ["Start", "/how"]),
    footer: () => foot.invite("Where shall\nwe not take\nyou?", ["Start planning", "/how"], [["Write", MAIL], ["Call", `${PHONE}\nweekdays`], ["Follow", "Instagram"]], "© Odd Miles", { bg: "swatch:lilac" }),
    pages: [
      ["Home", "/", () => [
        hero.collage({ l: "Trips designed by a person", h: "Travel like\nyou know\nsomeone there", t: "You tell me what you love. I call the people I know, and you get a trip that nobody else has taken.", b: ["Start planning", "/how"], b2: ["See trips", "/trips"], pics: ["Woman on a night market bench", "Mountain road with a small bus", "Tea being poured from high up"], max: 104 }),
        part.stagger({ items: [["Georgia, by table", "Nine dinners, one mountain", "10 days"], ["Oman, slowly", "Dunes, dates, turtles", "12 days"], ["Japan, no cities", "Trains, baths, paper", "14 days"], ["Sicily with children", "Volcano and ice cream", "8 days"]] }),
        part.steps({ h: "Three calls\nand you're off", bg: "theme:surface", items: [["We talk", "Thirty minutes, free, usually funny."], ["I draw", "A route with reasons, in five days."], ["You go", "My number works at 3 am too."]] }),
        part.quotes({ items: [["She sent us to her friend's uncle. We still write to him.", "Leo and Ana"], ["Not one minute in a queue.", "Birgit"], ["My husband hates holidays. He's asking about the next one.", "Name withheld"]] }),
      ]],
      ["Trips", "/trips", () => [intro.plain("Trips", "Taken\nbefore", "Not packages. Just examples, to borrow from."), part.project({ name: "Georgia, by table", line: "Ten days, nine dinners in nine homes and a horse that chose its rider.", pic: "Long table with bread and wine in a garden", go: ["Plan one like it", "/how"] }), part.project({ name: "Oman, slowly", line: "Twelve days with Salim, who knows which dune is quiet.", pic: "Single tent between huge dunes", go: ["Plan one like it", "/how"], flip: true })]],
      ["How it works", "/how", () => [intro.beside("How it works", "Clear and\nsmall", "I charge for planning, so I never earn from sending you anywhere."), part.tiers({ items: [["A long weekend", "€150", "per trip", ["Route and bookings", "One round of changes"]], ["A real journey", "€390", "per trip", ["Up to three weeks", "All bookings", "Help on the road"], true], ["The big one", "€780", "per trip", ["Months, not weeks", "Visas and schools", "A call every Sunday"]]], b: ["Start with an email", `mailto:${MAIL}`] })]],
      ["Nour", "/nour", () => [intro.picture("Nour", "Hello, it's\njust me", "I'm Nour Aziz. Sixty-one countries, two lost suitcases and a very large address book.", "Portrait of Nour on a train, laughing"), part.columns({ items: [["I go first", "I don't recommend a bed I haven't slept in."], ["I say no", "If a place is having a bad year, I'll tell you."], ["I pick up", "At any hour. Try me, but please don't."]], numbers: true })]],
    ],
  }),
);

const desert = template(
  {
    id: "desert-hotel",
    name: "Oasis Zero",
    kind: "Desert hotel",
    hint: "Film first: a moving opening picture, burnt sand on near-black, enormous numbers.",
    theme: palette("Oasis Zero", ["#231813", "#35251d", "#f7e4cf", "#c9ab93", "#f0a36b", "#231813", "#150d0a", "#f7e4cf"], ["Unbounded", "Figtree"], { size: 16, extra: { dune: "#b8683e", sky: "#5b7089", salt: "#e9d6bf" } }),
    look: { weight: 400, label: "dash", move: "fade", picture: "slowzoom", button: 99, tones: ["swatch:dune", "swatch:salt", "swatch:sky"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Domes", "/domes"], ["Nights", "/nights"]], ["Reserve", "/reserve"], { bg: "theme:dark" }),
    footer: () => foot.giant("Nothing", [["Where", "Agafay\nMorocco"], ["Sky", "300 clear nights"], ["Write", MAIL]], "© Oasis Zero", { bg: "swatch:dune" }),
    pages: [
      ["Home", "/", () => [
        hero.video({ l: "Ten domes in the desert", h: "Nothing for miles", t: "That's what you're paying for, and it's worth every bit of it.", b: ["See the domes", "/domes"] }),
        part.stats([["42 °C", "at two o'clock"], ["9 °C", "at two in the night"], ["0", "street lights"]], { size: 110 }),
        part.split({ l: "The dome", h: "A window\nthe size of\nthe sky", t: "Lie in bed and look up. In the morning there are fox tracks around the door, and none of them are yours.", b: ["The domes", "/domes"], pic: "White dome glowing between dunes", bg: "theme:surface", edge: true, height: 10 }),
        part.manifesto({ h: "On the first night the silence is strange. On the second it's the reason you came.", max: 50 }),
        part.wide("Dunes in evening light, one line of footprints", 10),
      ]],
      ["Domes", "/domes", () => [intro.center("Domes", "Ten, far\napart", "Cool by day, warm by night, run on sun."), part.grid({ items: [["Star", "Glass above the bed", "€240"], ["Fire", "Stove and terrace", "€260"], ["Family", "Two domes, one tunnel", "€390"]], cols: 3, tall: 7 }), part.specs({ h: "Always\nincluded", items: [["Transfer", "One hour from Marrakech"], ["Dinner", "Tagine, fire, stars"], ["Breakfast", "Pancakes with holes in them"], ["Pool", "Small, cold, unbelievable"]] })]],
      ["Nights", "/nights", () => [intro.plain("Nights", "After dark", "Most of what happens here happens then."), part.story([["Sunset", "Mint tea on the big dune. Climb early, it's steeper than it looks."], ["Fire", "Hassan plays, badly at first, then very well."], ["Sky", "A telescope and Amina, who can find Saturn in four seconds."]], { bg: "theme:dark" })]],
      ["Reserve", "/reserve", () => [part.contact({ l: "Reserve", h: "Come and\nsee nothing", t: "Two nights at least. October to May is kindest.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Fly to", "Marrakech"], ["Drive", "One hour, we fetch you"], ["Bring", "A jumper. Really."]] })]],
    ],
  }),
);

const capsule = template(
  {
    id: "capsule-hotel",
    name: "Podpod",
    kind: "Capsule hotel",
    hint: "Neon lime on graphite, a pod floating over a giant word, prices by the hour.",
    theme: palette("Podpod", ["#1a1c20", "#282b31", "#f2f4f0", "#a7acb3", "#c6f24e", "#1a1c20", "#0f1013", "#f2f4f0"], ["Sora", "Inter"], { size: 16, radius: 24, extra: { glow: "#8f7bff", mint: "#5fd3b5", fog: "#565c67" } }),
    look: { weight: 700, label: "mono", move: "rise", picture: "unzoom", button: 99, corner: 24, tones: ["swatch:glow", "swatch:fog", "swatch:mint"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Pods", "/pods"], ["Places", "/places"], ["Help", "/help"]], ["Get a pod", "/pods"], { pin: true }),
    footer: () => foot.giant("Zzzzz", [["Places", "[Airport, station, centre](/places)"], ["Help", "[Questions](/help)"], ["Write", MAIL]], "© Podpod", { bg: "swatch:glow" }),
    pages: [
      ["Home", "/", () => [
        hero.product({ l: "Capsule hotel", h: "Sleep by\nthe hour", word: "Power nap", t: "A quiet pod, a real mattress and a shower, from one hour to all night.", b: ["Get a pod", "/pods"], left: ["€9", "the first hour, linen included"], right: ["24 / 7", "walk in whenever you're tired"], pics: ["Glowing sleep pod, door half open"] }),
        part.bento({ h: "Inside the pod", items: [["22 dB", "Quiet", "Quieter than a library."], ["200 cm", "Long", "Feet welcome."], ["18 °C", "Cool", "Or whatever you like."], ["2", "Sockets", "And a hook for your coat."]], pic: "Pod interior with soft purple light", fills: ["swatch:glow", "theme:accent", "theme:surface", "swatch:mint"] }),
        part.steps({ h: "In bed in\nthree minutes", items: [["Scan", "Your phone is the key."], ["Shower", "Towel's in the locker."], ["Sleep", "The light wakes you gently."]] }),
        part.quote({ h: "“Best six hours of my eleven-hour layover.”", who: "Mei, on the way to Oslo" }),
      ]],
      ["Pods", "/pods", () => [intro.plain("Pods", "How long\nhave you got?", "Change your mind any time. You only pay for what you sleep."), part.tiers({ items: [["Nap", "€9", "an hour", ["Pod and linen", "Locker"]], ["Night", "€49", "until 11:00", ["Shower and towel", "Breakfast bag", "Late out, €5"], true], ["Double", "€79", "until 11:00", ["Wide pod for two", "Everything in Night"]]], b: ["Book by email", `mailto:${MAIL}`] })]],
      ["Places", "/places", () => [intro.center("Places", "Close to\nyour gate", "Three so far."), part.listing({ items: [["Airport", "Terminal 2, after security. Flight times on the ceiling.", "64 pods, always open", ["Directions", MAPS]], ["Central station", "Under platform 9. You can't hear a thing.", "48 pods, always open", ["Directions", MAPS]], ["Old town", "Above a bakery. That's your alarm.", "30 pods, always open", ["Directions", MAPS]]] })]],
      ["Help", "/help", () => [part.faq({ l: "Help", h: "Before you\nlie down", items: [["Is it small?", "It's a bed with walls. You can sit up, stretch and roll over."], ["Is it safe?", "Pods lock from the inside. Someone's at the desk all night."], ["What about snorers?", "The walls are thicker than you think."], ["Can children stay?", "From twelve, or in a double with you."]], b: ["Ask something else", `mailto:${MAIL}`] })]],
    ],
  }),
);

const thermal = template(
  {
    id: "thermal-spa",
    name: "Terme Alba",
    kind: "Thermal hotel",
    hint: "Marble, steam and pale stone, with an off-centre picture and a treatment list.",
    theme: palette("Terme Alba", ["#f5f4f1", "#e6e5e0", "#2b3336", "#646d70", "#3f6a70", "#ffffff", "#2b3336", "#f5f4f1"], ["Spectral", "Red Hat Display"], { size: 16, extra: { steam: "#c9d4d5", marble: "#dad3c8", copper: "#bd8a6b" } }),
    look: { weight: 400, label: "caps", move: "blur", picture: "drift", button: 0, tones: ["swatch:steam", "swatch:marble", "swatch:copper"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["The baths", "/baths"], ["Treatments", "/treatments"], ["Stay", "/stay"]], { size: 46 }),
    footer: () => foot.desk("Warm since the Romans. Closed two weeks in January, for the tiles.", [["Come", "[The baths](/baths)\n[Treatments](/treatments)"], ["Stay", "[Rooms](/stay)\nViale delle Terme 1"]], "© Terme Alba"),
    pages: [
      ["Home", "/", () => [
        hero.offset({ l: "Thermal hotel", h: "Thirty-eight\ndegrees,\nalways", t: "Seven pools, forty rooms and water that's been underground for three thousand years. It can wait for you a little longer.", b: ["The baths", "/baths"], pics: ["Marble pool with steam and one swimmer"] }),
        part.columns({ h: "A slow circle", items: [["Warm", "Twenty minutes, up to your shoulders."], ["Cold", "One minute. Breathe out."], ["Rest", "A bed, a blanket, linden tea."]], numbers: true }),
        part.wide("Row of white loungers facing tall windows", 9),
        part.feature({ l: "Hands", h: "Someone else\ndoes the work", pic: "Therapist's hands with warm stones", items: [["Mud, warm", "45 minutes", "€70"], ["Long strokes", "60 minutes", "€95"], ["Salt and oil", "50 minutes", "€85"]], b: ["All treatments", "/treatments"], flip: true, bg: "theme:surface" }),
        part.quote({ h: "“I arrived with a stiff neck and three phones. I left with neither.”", who: "Weekend guest", max: 60 }),
      ]],
      ["The baths", "/baths", () => [intro.center("The baths", "Seven pools", "Included with your room, or €39 for the day."), part.specs({ h: "From warm\nto brave", items: [["The Hall", "38 °C, marble, echo"], ["The Garden", "36 °C, outdoors, best in snow"], ["The Dark", "37 °C, salt, no light"], ["The River", "33 °C, it carries you"], ["The Well", "8 °C, for one minute"]] }), part.facts(["Open 8 to 22", "Phones stay in the locker", "From 14 years"], { bg: "swatch:steam" })]],
      ["Treatments", "/treatments", () => [intro.beside("Treatments", "Forty-five\nminutes of\nnobody asking", "Book when you arrive, or before if you're the planning kind."), part.prices({ h: "By need", groups: [["Tired", [["Warm mud", "€70", "45 minutes"], ["Long strokes", "€95", "60 minutes"]]], ["Stiff", [["Deep and slow", "€105", "60 minutes"], ["Back only", "€60", "30 minutes"]]], ["Dry", [["Salt and oil", "€85", "50 minutes"], ["Face, quietly", "€80", "50 minutes"]]], ["Two of you", [["Side by side", "€180", "60 minutes"]]]] })]],
      ["Stay", "/stay", () => [intro.picture("Stay", "In a robe\nall day", "Forty rooms, a corridor to the pools and a dining room where slippers are fine.", "Robe on a hook in a pale room"), part.tiers({ items: [["One night", "€140", "per person", ["Half board", "All pools"]], ["Three nights", "€390", "per person", ["Half board", "Two treatments"], true], ["A week", "€840", "per person", ["Half board", "Five treatments", "A doctor's plan"]]], b: ["Ask for dates", `mailto:${MAIL}`] })]],
    ],
  }),
);

const campervan = template(
  {
    id: "campervan",
    name: "Vanilla Vans",
    kind: "Campervan hire",
    hint: "Seventies stripes in cream, orange and brown, with van specs beside the headline.",
    theme: palette("Vanilla Vans", ["#fff3dc", "#fde3b3", "#3b1f14", "#765343", "#b8430f", "#ffffff", "#3b1f14", "#fff3dc"], ["Syne", "Work Sans"], { size: 18, radius: 20, extra: { orange: "#f28c38", mustard: "#e5b13c", teal: "#4f9a94" } }),
    look: { weight: 800, label: "plain", move: "slide", picture: "hoverzoom", button: 99, corner: 20, tones: ["swatch:orange", "swatch:teal", "swatch:mustard"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Vans", "/vans"], ["Routes", "/routes"], ["Good to know", "/know"]], ["Hire a van", "/vans"], { pin: true }),
    footer: () => foot.giant("Beep beep", [["Pick up", "Unit 6, Dock Road\nLeith"], ["Hours", "9 to 18, not Sundays"], ["Call", PHONE]], "© Vanilla Vans", { bg: "swatch:orange" }),
    pages: [
      ["Home", "/", () => [
        hero.facts({ l: "Campervan hire in Scotland", h: "Take your\nbed for\na drive", t: "Six restored vans with new engines, old souls and a kettle that whistles.", b: ["See the vans", "/vans"], b2: ["Borrow a route", "/routes"], facts: [["6 vans", "all with names"], ["€85", "a day, no small print"], ["No limit", "on miles"], ["1 kettle", "per van, essential"]], pics: ["Orange van by a loch at sunrise", "Breakfast on a fold-out table"] }),
        part.strip(["Left at the sheep", "Park", "Kettle on"], { bg: "swatch:mustard", size: 60 }),
        part.grid({ h: "Choose a friend", items: [["Doris", "1978, sleeps two", "€85"], ["Big Alan", "1989, sleeps four", "€105"], ["Peaches", "1974, sleeps two", "€95"]], cols: 3, tall: 6, go: ["All vans →", "/vans"] }),
        part.split({ l: "Slow roads", h: "The map\nis drawn\nby hand", t: "Every van comes with our own map. It shows swims, pies, good lay-bys and one pub we argue about.", b: ["See the routes", "/routes"], pic: "Hand-drawn map on a dashboard", bg: "swatch:teal" }),
        part.quote({ h: "“Doris overheated once. So did we. We're all fine now.”", who: "Cal and Priya, 9 days", max: 60 }),
      ]],
      ["Vans", "/vans", () => [intro.plain("Vans", "All six", "Bedding, stove, plates and a corkscrew are on board."), part.grid({ items: [["Doris", "1978, sleeps two", "€85"], ["Big Alan", "1989, sleeps four", "€105"], ["Peaches", "1974, sleeps two", "€95"], ["Hamish", "1991, four and a dog", "€110"], ["Mrs Blue", "1982, sleeps two", "€85"], ["Turbo", "1990. He isn't", "€90"]], cols: 3 }), part.nudge({ h: "Got dates?", t: "Three days minimum. Summer weekends go in March.", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:mustard" })]],
      ["Routes", "/routes", () => [intro.beside("Routes", "Borrow\none", "Or ignore them all and follow a cloud."), part.rows({ items: [["The Top Bit", "Beaches you won't believe are here", "7 days"], ["Whisky and Waterfalls", "Decide who drives first", "4 days"], ["Islands by Ferry", "Van goes on, van comes off", "9 days"]], href: "/vans" })]],
      ["Good to know", "/know", () => [part.faq({ l: "Good to know", h: "Things people\nask at the\ncounter", items: [["Are they hard to drive?", "Slow, not hard. We go round the block together first."], ["Who's insured?", "Two drivers over 23, included."], ["Can we take a dog?", "In Hamish. He's used to it."], ["What if it breaks down?", "Call. Rab comes, often with cake."]], b: ["Ask Rab", `mailto:${MAIL}`] })]],
    ],
  }),
);

const castle = template(
  {
    id: "castle-hotel",
    name: "Hartmoor Hall",
    kind: "Castle hotel",
    hint: "Oxblood and parchment, opens on a line from the guest book, formal and a bit funny.",
    theme: palette("Hartmoor Hall", ["#f6efe2", "#e9ddc6", "#34171a", "#73534f", "#7c1f2a", "#ffffff", "#34171a", "#f6efe2"], ["Cinzel", "EB Garamond"], { size: 19, extra: { oxblood: "#8f3a3f", brass: "#c3a05a", ivy: "#66775a" } }),
    look: { weight: 500, label: "serif", move: "fade", picture: "tone", button: 0, tones: ["swatch:ivy", "swatch:brass", "swatch:oxblood"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Chambers", "/chambers"], ["Weddings", "/weddings"], ["The estate", "/estate"]], { size: 40 }),
    footer: () => foot.invite("The bridge\nis down", ["Write to us", `mailto:${MAIL}`], [["Address", "Hartmoor\nNorthumberland"], ["Gate", "Opens at eight,\ncreaks at nine"], ["Call", PHONE]], "© Hartmoor Hall, since 1382", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.quote({ l: "Guest book, 1911", h: "The beds are soft, the soup is hot, and the ghost has excellent manners.", who: "Lady Ashcombe, who stayed nine weeks", t: "Fourteen chambers in a working castle, four hundred acres and a fire in every room.", b: ["See the chambers", "/chambers"], b2: ["Weddings", "/weddings"], pics: ["Castle towers in morning mist"], max: 58 }),
        part.stagger({ items: [["The Tower", "Sixty-one steps, worth it", "£390"], ["The Library", "Bed behind a bookcase", "£340"], ["The Falconer", "Low doors, big bath", "£260"], ["The Nursery", "Rocking horse, sleeps five", "£420"]] }),
        part.split({ l: "Dinner", h: "Eight o'clock,\nby candle", t: "Venison from the estate, vegetables from behind the wall and pudding that nobody has ever refused.", pic: "Long dark table with forty candles", bg: "swatch:brass", b: ["The estate", "/estate"] }),
        part.timeline({ h: "Briefly", items: [["1382", "Built", "For defence, badly."], ["1644", "Besieged", "Nine days. They ran out of wine."], ["1923", "A hotel", "The first guest never paid."], ["Today", "Still here", "The roof is nearly done."]] }),
      ]],
      ["Chambers", "/chambers", () => [intro.center("Chambers", "Fourteen", "All with a fire, a deep bath and a good excuse to stay in."), part.listing({ items: [["The Tower", "Round room, four windows, sixty-one steps. We carry the bags.", "For two", ["£390", `mailto:${MAIL}`]], ["The Library", "Pull the third book on the left.", "For two", ["£340", `mailto:${MAIL}`]], ["The Nursery", "Five beds, one rocking horse, thick walls.", "For five", ["£420", `mailto:${MAIL}`]]] })]],
      ["Weddings", "/weddings", () => [intro.picture("Weddings", "Say it in\nthe chapel", "For twelve or for two hundred. The dog can carry the rings.", "Couple under a stone arch in the rain, laughing"), part.tiers({ items: [["Quiet", "£2,400", "for up to 12", ["Chapel", "Lunch by the fire"]], ["Proper", "£9,800", "for up to 80", ["Chapel and Great Hall", "Dinner", "Four chambers"], true], ["The castle", "£19,500", "for up to 200", ["Everything", "All fourteen chambers", "Two days"]]], b: ["Ask for a date", `mailto:${MAIL}`] })]],
      ["The estate", "/estate", () => [intro.plain("The estate", "Four hundred\nacres", "Boots in the hall, all sizes, some matching."), part.cards({ items: [["Mornings", "Hawks", "With Edwin and a bird called Susan."], ["Any time", "The maze", "Average time, forty minutes. Record, two days."], ["Evenings", "The ghost", "Not guaranteed. Very polite."]], fills: ["swatch:ivy", "swatch:brass", "swatch:oxblood"], tall: 5 })]],
    ],
  }),
);

const trekking = template(
  {
    id: "trekking",
    name: "Base & Beyond",
    kind: "Trekking company",
    hint: "Altitude as the hero in huge figures, blaze orange on cold grey, routes and kit lists.",
    theme: palette("Base & Beyond", ["#e9ecee", "#d8dde0", "#14191d", "#525c64", "#b83a06", "#ffffff", "#14191d", "#e9ecee"], ["Barlow Condensed", "Inter"], { size: 16, extra: { blaze: "#f0662b", glacier: "#a5bfcb", scree: "#858f96" } }),
    look: { weight: 700, caps: true, label: "mono", move: "rise", picture: "wipe", button: 0, tones: ["swatch:glacier", "swatch:scree", "swatch:blaze"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Treks", "/treks"], ["Safety", "/safety"], ["Kit", "/kit"]], ["Join one", "/treks"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("Keep going", [["Office", "Thamel\nKathmandu"], ["Season", "March to May,\nOctober, November"], ["Write", MAIL]], "© Base & Beyond", { bg: "swatch:blaze" }),
    pages: [
      ["Home", "/", () => [
        hero.number({ l: "Metres above your inbox", figure: "5,364", h: "Everest Base Camp in fourteen days, at a pace your lungs agree with.", t: "Ten trekkers, two Sherpa guides and no heroes.", b: ["See the treks", "/treks"], pics: ["Trekkers crossing a bridge with prayer flags"] }),
        part.rows({ h: "Next to leave", items: [["Everest Base Camp", "5,364 m, 14 days", "3 Oct"], ["Annapurna Circuit", "5,416 m, 16 days", "11 Oct"], ["Langtang Valley", "4,984 m, 9 days", "20 Oct"]], href: "/treks" }),
        part.columns({ h: "How we walk", items: [["Slowly", "Two rest days more than most. That's why 96% arrive."], ["Fairly", "Porters carry 15 kg at most, insured and well paid."], ["Together", "The slowest person sets the pace. It'll be you one day."]], numbers: true, bg: "theme:surface" }),
        part.wide("Line of small figures under an enormous white face", 10),
        part.quote({ h: "“I cried at 5,000 metres. Then someone handed me soup.”", who: "Renata, 58" }),
      ]],
      ["Treks", "/treks", () => [intro.plain("Treks", "Pick a\nheight", "Flights within Nepal, permits, beds and food are included."), part.listing({ items: [["Everest Base Camp", "The famous one. It's famous for a reason.", "14 days, hard", ["€1,690", "/safety"]], ["Annapurna Circuit", "Rice fields to ice and back down again.", "16 days, hard", ["€1,540", "/safety"]], ["Langtang Valley", "Quiet, green, close to Kathmandu.", "9 days, medium", ["€980", "/safety"]]] })]],
      ["Safety", "/safety", () => [intro.beside("Safety", "We turn\nback", "Mountains stay. We've cancelled summits for a headache and never regretted it."), part.stats([["96%", "reach the top"], ["2 a day", "oxygen checks"], ["19", "years, no losses"]], { size: 130 }), part.faq({ h: "Asked before\nevery trek", items: [["Am I fit enough?", "If you can walk six hours two days in a row, yes. We'll send a plan."], ["What about altitude?", "We climb high, sleep low and check you twice a day."], ["Can I go alone?", "Most of our guests do. Nobody stays alone for long."]] })]],
      ["Kit", "/kit", () => [intro.center("Kit", "Pack light", "Seven kilos, no more. We'll check, and laugh kindly."), part.specs({ h: "Bring", items: [["Boots", "Worn for at least 50 km"], ["Layers", "Wool, fleece, shell"], ["Sleeping bag", "To −15 °C, or rent ours"], ["Head torch", "And batteries"], ["Chocolate", "Double what you think"]] }), part.invite({ h: "Still in?", t: "Tell us your month and your worst fear.", b: ["Write to us", `mailto:${MAIL}`], bg: "theme:accent" })]],
    ],
  }),
);

const aparthotel = template(
  {
    id: "aparthotel",
    name: "Longstay",
    kind: "Serviced apartments",
    hint: "Clean and practical in sky and butter, booking card up front, floor by floor choices.",
    theme: palette("Longstay", ["#f7fafc", "#e2ecf4", "#1c2b3a", "#5a6b7c", "#1b5fae", "#ffffff", "#1c2b3a", "#f7fafc"], ["Plus Jakarta Sans", "Inter"], { size: 16, radius: 16, extra: { sky: "#a9cdea", butter: "#f7dc8d", brick: "#d98a6c" } }),
    look: { weight: 700, label: "dot", move: "rise", picture: "hoverzoom", button: 10, corner: 16, tones: ["swatch:sky", "swatch:butter", "swatch:brick"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Reception", "8 to 20"], ["Call", PHONE]], [["Apartments", "/apartments"], ["For companies", "/companies"], ["Area", "/area"]], ["Check dates", "/apartments"]),
    footer: () => foot.desk("Furnished apartments in Rotterdam for a week, a month or a year.", [["Stay", "[Apartments](/apartments)\n[For companies](/companies)"], ["Around", "[The area](/area)\nWijnhaven 80"]], "© Longstay", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.booking({ l: "Apartments by the week", h: "More than\na hotel, less\nthan a lease", t: "Your own door, kitchen and washing machine, with somebody downstairs when the boiler gets ideas.", b: ["See apartments", "/apartments"], card: { title: "Next free", lines: [["Studio", "Monday, €590 a week"], ["One bedroom", "12 May, €760 a week"], ["Family", "1 June, €980 a week"]], b: ["Ask for dates", "/apartments"] }, pics: ["Bright living room above a harbour"], panel: "swatch:butter" }),
        part.facts(["Cleaned weekly", "Fast wifi", "Desk in every home", "Leave with 7 days' notice"], { bg: "swatch:sky" }),
        part.grid({ h: "Four sizes", items: [["Studio", "28 m²", "€590"], ["One bedroom", "44 m²", "€760"], ["Corner", "58 m², two views", "€870"], ["Family", "82 m², two bedrooms", "€980"]], cols: 4, tall: 5, go: ["Details →", "/apartments"] }),
        part.tabs({ h: "Who stays here", items: [["New in town", "A soft landing while you look for your own place.\nWe'll register your address and tell you which bakery."], ["On a project", "A desk, a door and one invoice a month.\nYour company will like us."], ["Between homes", "The renovation always takes longer.\nWe extend by the week."]], pills: true, bg: "theme:surface" }),
        part.quotes({ items: [["Booked two weeks, stayed five months.", "Ingrid"], ["The invoice was correct. The first time!", "Accounts, a large firm"], ["They lent us a cot in ten minutes.", "Sam and Jo"]] }),
      ]],
      ["Apartments", "/apartments", () => [intro.plain("Apartments", "Move in\nwith a\nsuitcase", "Prices per week. After four weeks, 15% less."), part.listing({ items: [["Studio", "28 m² with a proper bed, not a sofa pretending.", "For 1 or 2", ["€590", `mailto:${MAIL}`]], ["One bedroom", "44 m², a table for four and a balcony.", "For 2", ["€760", `mailto:${MAIL}`]], ["Corner", "58 m² with harbour on one side, city on the other.", "For 2 or 3", ["€870", `mailto:${MAIL}`]], ["Family", "82 m², two bedrooms, bath, toy box.", "For 4 or 5", ["€980", `mailto:${MAIL}`]]] })]],
      ["For companies", "/companies", () => [intro.beside("For companies", "One contact,\none invoice", "We house teams from two to forty."), part.steps({ h: "How it works", items: [["Tell us", "Names, dates, budget."], ["We set up", "Keys, wifi, groceries for day one."], ["You extend", "Or don't. A week's notice."]] }), part.stats([["48 h", "from email to keys"], ["140", "apartments"], ["4.8 / 5", "from guests"]])]],
      ["Area", "/area", () => [part.visit({ l: "Area", h: "By the\nharbour", address: "Wijnhaven, Rotterdam, Netherlands", t: "Seven minutes to the station, three to the market hall, one to the water.", b: ["Directions", MAPS] }), part.wide("Harbour basin with old boats and new towers", 8)]],
    ],
  }),
);

const arthotel = template(
  {
    id: "art-hotel",
    name: "Hotel Kobalt",
    kind: "Art hotel",
    hint: "One cobalt word across the page, white walls, artists' rooms shown like an exhibition.",
    theme: palette("Hotel Kobalt", ["#ffffff", "#eef0f7", "#10122b", "#5a5d78", "#1c2fd6", "#ffffff", "#1c2fd6", "#ffffff"], ["Epilogue", "Inter"], { size: 16, extra: { signal: "#ff5a36", lemon: "#ffe45c", grey: "#c6c9d8" } }),
    look: { weight: 800, label: "dash", move: "slide", picture: "wipe", button: 0, tones: ["swatch:grey", "swatch:signal", "swatch:lemon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Rooms", "/rooms"], ["Artists", "/artists"], ["Bar", "/bar"]], ["Book", "/rooms"]),
    footer: () => foot.giant("Kobalt", [["Address", "Oranienstrasse 118\nBerlin"], ["Desk", "Day and night"], ["Write", MAIL]], "© Hotel Kobalt", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.wordmark({ l: "Hotel and gallery", word: "Kobalt", h: "Sleep inside\nthe artwork", t: "Thirty rooms, each handed to one artist with a budget, a key and no instructions.", b: ["See the rooms", "/rooms"], pics: ["Hotel room painted entirely blue"] }),
        part.project({ name: "Room 7, Loud", line: "Ana Pavlović painted every surface, including the phone.", pic: "Room covered in orange brush strokes", go: ["All rooms", "/rooms"] }),
        part.project({ name: "Room 19, Quiet", line: "Jun Sato removed everything except the bed. Then he thought about the bed.", pic: "White room, single mattress, one shadow", go: ["All rooms", "/rooms"], flip: true }),
        part.strip(["Please touch", "Please sleep", "Please don't paint"], { bg: "swatch:lemon", size: 72 }),
        part.columns({ h: "Also", items: [["The bar", "Opens at six, new show each month."], ["The roof", "Films in summer, blankets in autumn."], ["The shop", "You can buy the lamp. Ask at the desk."]] }),
      ]],
      ["Rooms", "/rooms", () => [intro.plain("Rooms", "Thirty\nshows", "You can choose, or let us. Letting us is more fun."), part.grid({ items: [["7, Loud", "Ana Pavlović", "€140"], ["19, Quiet", "Jun Sato", "€140"], ["22, Upside down", "Lotte Beck", "€160"], ["11, Postcards", "Omar Diallo", "€130"], ["3, Pool", "Nina Rey", "€180"], ["30, Unfinished", "Still working", "€90"]], cols: 3, tall: 6 }), part.nudge({ h: "Surprise me", t: "We pick the room, you save €20.", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:signal" })]],
      ["Artists", "/artists", () => [intro.beside("Artists", "Stay for\nthree months", "Two studios on the first floor, free, in exchange for one room."), part.timeline({ h: "This year", items: [["January", "Nina Rey", "Turned room 3 into water."], ["April", "Omar Diallo", "9,000 postcards, one ceiling."], ["September", "You?", "Send ten pictures and one bad idea."]] })]],
      ["Bar", "/bar", () => [intro.picture("Bar", "Blue drinks,\nno shame", "Open to everybody from six until the last argument about art.", "Glowing blue bar with mirrors"), part.prices({ h: "On the list", groups: [["Blue", [["Kobalt", "€12", "Gin, violet, lemon"], ["Yves", "€13", "Rum, something secret"]]], ["Not blue", [["Negroni", "€11", ""], ["Beer", "€5", "Small, cold"]]]] })]],
    ],
  }),
);

/** Hotels and travel: places to sleep, and ways to get there. */
export const TEMPLATES: SiteTemplate[] = [hotel, boutique, alpine, surf, ryokan, glamping, safari, citybreaks, island, nighttrain, farmstay, sailing, planner, desert, capsule, thermal, campervan, castle, trekking, aparthotel, arthotel];
