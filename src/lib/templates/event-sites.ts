import { conference } from "./conference";
import { palette, template } from "./design";
import type { SiteTemplate } from "./kit";

const MAIL = "hello@example.com";
const PHONE = "+00 000 000 000";

const festival = template(
  {
    id: "music-festival",
    name: "Loud Meadow",
    kind: "Music festival",
    hint: "A running line of band words over hot coral and lime, huge type and a line-up by day.",
    theme: palette("Loud Meadow", ["#ff6a4d", "#ff8a6f", "#24070f", "#4a1520", "#24070f", "#e4ff6b", "#24070f", "#ffe9df"], ["Anton", "Work Sans"], { size: 17, extra: { lime: "#e4ff6b", pink: "#ffb3d1", sky: "#8fd8f0" } }),
    look: { weight: 400, caps: true, label: "tag", move: "slide", picture: "hoverzoom", headline: "words", button: 0, tones: ["swatch:lime", "swatch:pink", "swatch:sky"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Line-up", "/lineup"], ["Camping", "/camping"], ["Info", "/info"]], ["Tickets", "/tickets"], { pin: true }),
    footer: () => foot.giant("Loud", [["When", "2 to 4 July 2027"], ["Where", "Lower Meadow\nnear Tilburg"], ["Write", MAIL]], "© Loud Meadow. Bring earplugs.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.ticker({ l: "2 to 4 July 2027, near Tilburg", h: "Three days.\nOne field", t: "Forty-four bands, one lake and a cow who's seen more headliners than you.", b: ["Get tickets", "/tickets"], words: ["Guitars", "Mud", "Sunburn", "Encore"], size: 220, pics: ["Crowd with arms up, orange dust", "Singer upside down on a speaker", "Tents at sunrise"], max: 260 }),
        part.tabs({ h: "Who's playing", items: [["Friday", "Glass Garden, Mother Tongue, The Late Trains\nand eleven more until 2 am."], ["Saturday", "Salt Choir, Nina Bruno, Heavy Weather\nand fourteen more until 3 am."], ["Sunday", "Old Friends, Paper Tigers, one secret\nand twelve more until midnight."]], pills: true }),
        part.stats([["44", "bands"], ["3", "stages"], ["1", "cow"]], { bg: "swatch:lime", size: 150 }),
        part.split({ l: "Camping", h: "Sleep?\nMaybe", t: "Quiet field, loud field, family field. The lake opens at seven and it's as cold as you think.", b: ["Pick a field", "/camping"], pic: "Friends in sleeping bags laughing", edge: true, height: 11 }),
        part.quote({ h: "“I lost a shoe and found a drummer.”", who: "Lotte, 2026", bg: "theme:dark" }),
      ]],
      ["Line-up", "/lineup", () => [intro.plain("Line-up", "All of it", "Times come out in June. Clashes are your problem."), part.grid({ items: [["Salt Choir", "Saturday, big stage", "23:00"], ["Nina Bruno", "Saturday, lake stage", "20:30"], ["Mother Tongue", "Friday, big stage", "22:15"], ["Heavy Weather", "Saturday, barn", "00:30"], ["Old Friends", "Sunday, big stage", "21:00"], ["The Late Trains", "Friday, barn", "Late"]], cols: 3, tall: 6 })]],
      ["Camping", "/camping", () => [intro.beside("Camping", "Pick your\nneighbours", "All fields have showers. Some have queues."), part.cards({ items: [["Field 1", "Loud", "Guitars at five in the morning. You were warned."], ["Field 2", "Quiet", "Whispering after midnight, coffee at eight."], ["Field 3", "Family", "Ear defenders, pancakes, a puppet show."]], fills: ["swatch:lime", "swatch:sky", "swatch:pink"], tall: 6 })]],
      ["Info", "/info", () => [part.faq({ l: "Info", h: "Read me", items: [["How do I get there?", "Train to Tilburg, then our bus. Every ten minutes, all night."], ["Can I bring food?", "Yes. No glass, no barbecues."], ["Dogs?", "They hate it. Leave them with grandma."], ["What if it rains?", "Then it rains. Bring boots."]] })]],
      ["Tickets", "/tickets", () => [intro.center("Tickets", "Get in", "Prices go up on 1 March."), part.tiers({ items: [["One day", "€69", "a person", ["Any day", "Bus from Tilburg"]], ["Weekend", "€149", "a person", ["All three days", "Camping", "Bus both ways"], true], ["Weekend, posh", "€289", "a person", ["A real bed", "Hot showers", "Nobody has to know"]]], b: ["Buy by email", `mailto:${MAIL}`] })]],
    ],
  }),
);

const wedding = template(
  {
    id: "wedding",
    name: "Clara & Joon",
    kind: "Wedding website",
    hint: "One big picture with a paper card over it, soft sage and a serif: a couple's own site.",
    theme: palette("Clara & Joon", ["#fbf9f4", "#eceadd", "#2f352c", "#67705f", "#5d6f4c", "#ffffff", "#2f352c", "#fbf9f4"], ["Cormorant Garamond", "Figtree"], { size: 17, extra: { sage: "#c3ccb1", blush: "#ecd2c4", butter: "#f0e2b3" } }),
    look: { weight: 500, label: "serif", move: "fade", picture: "slowzoom", button: 99, tones: ["swatch:sage", "swatch:blush", "swatch:butter"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["The day", "/day"], ["Getting there", "/travel"], ["Questions", "/ask"], ["Reply", "/reply"]], {}),
    footer: () => foot.giant("Yes", [["When", "Saturday\n12 June 2027"], ["Where", "Villa Ortensia\nLake Orta"], ["Write", MAIL]], "With love, C & J", { bg: "swatch:sage" }),
    pages: [
      ["Home", "/", () => [
        hero.overlap({ l: "12 June 2027, Lake Orta", h: "We're\ngetting\nmarried", t: "It only took nine years and one very patient cat.", b: ["Will you come?", "/reply"], pics: ["Clara and Joon laughing on a jetty"], height: 12 }),
        part.manifesto({ h: "Come early, stay late, dance badly. That's all we want.", max: 76 }),
        part.timeline({ h: "How it\nhappened", items: [["2018", "A wrong seat", "He was in 14A. So was she."], ["2021", "A cat", "Named Fourteen."], ["2025", "A question", "On the same train. In the right seats."]], bg: "theme:surface" }),
        part.wide("Lake at dusk with one lit window", 9),
        part.nudge({ h: "Tell us by April", t: "The cook would like to know. So would we.", b: ["Reply", "/reply"] }),
      ]],
      ["The day", "/day", () => [intro.center("The day", "Saturday", "Shoes you can dance in. The garden's gravel."), part.specs({ h: "Hour by\nhour", items: [["15:00", "Lemonade under the plane tree"], ["16:00", "The ceremony. Twenty minutes, bring tissues"], ["17:00", "Swimming, for the brave"], ["19:30", "Dinner at one long table"], ["22:00", "Joon's uncle's band. We're sorry, and we're not"]] })]],
      ["Getting there", "/travel", () => [intro.picture("Getting there", "Trains, boats\nand a hill", "Fly to Milan, take the train to Orta, then a small boat. We've booked the boat.", "Wooden boat at a stone jetty"), part.listing({ items: [["Hotel Santa Rita", "Pink, creaky, lovely breakfast.", "€120, 5 minutes away", ["Ask us", "/reply"]], ["The campsite", "For the cousins.", "€18, by the water", ["Ask us", "/reply"]]] })]],
      ["Questions", "/ask", () => [part.faq({ l: "Questions", h: "You asked", items: [["Can I bring someone?", "If their name's on the invitation. If you've just fallen in love, write to us."], ["Children?", "Yes please. There's a tent, a film and two brave teenagers."], ["What should I wear?", "Colour. Not white, Aunt Margot."], ["Presents?", "You, there. If you insist, the honeymoon jar."]] })]],
      ["Reply", "/reply", () => [part.invite({ h: "Are you coming?", t: "Write us your names, what you don't eat and one song.", b: ["Yes, we're coming", `mailto:${MAIL}`], bg: "theme:accent" })]],
    ],
  }),
);

const planner = template(
  {
    id: "wedding-planner",
    name: "Something New",
    kind: "Wedding planner",
    hint: "Arched pictures beside a centred line, champagne and plum, for planners with taste.",
    theme: palette("Something New", ["#f7f1ea", "#ebdfd2", "#35202c", "#745f69", "#7b3558", "#ffffff", "#35202c", "#f7f1ea"], ["Italiana", "DM Sans"], { size: 17, radius: 120, extra: { champagne: "#e2cba6", plum: "#a8768d", petal: "#ecc9cb" } }),
    look: { weight: 400, label: "dash", move: "blur", picture: "drift", headline: "focus", button: 99, corner: 120, tones: ["swatch:champagne", "swatch:petal", "swatch:plum"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Weddings", "/weddings"], ["How", "/how"], ["Prices", "/prices"]], ["Meet us", "/meet"], {}),
    footer: () => foot.invite("Shall we\ncelebrate?", ["Meet us", "/meet"], [["Studio", "Rue Haute 90\nBrussels"], ["Call", PHONE], ["Write", MAIL]], "© Something New", { bg: "swatch:champagne" }),
    pages: [
      ["Home", "/", () => [
        hero.triptych({ l: "Weddings, planned in Brussels", h: "You say yes.\nWe say when,\nwhere, how", t: "Eighteen weddings a year, none of them alike, all of them on time.", b: ["See weddings", "/weddings"], pics: ["Bride running with a bouquet", "Table with candles and figs"], max: 92 }),
        part.stagger({ items: [["Ada & Milo", "A greenhouse in the rain", "Ghent"], ["Rosa & Ines", "Lunch for thirty, then the sea", "Ostend"], ["Tom & Aiko", "A cinema, after closing", "Brussels"], ["Lea & Sam", "Snow, soup and a brass band", "Ardennes"]] }),
        part.quote({ h: "“I cried at the right moments only.”", who: "Rosa", bg: "theme:surface" }),
        part.columns({ h: "What we carry", items: [["The list", "All 214 lines of it."], ["The weather", "There's always a plan B, and it's pretty."], ["Your mother", "Gently, and with tea."]] }),
      ]],
      ["Weddings", "/weddings", () => [intro.plain("Weddings", "A few we\nstill talk about", "Pictures by people we love working with."), part.mosaic({ pics: ["First dance in a greenhouse", "Long table on a beach", "Couple in red cinema seats", "Brass band in the snow", "Cake with one slice missing"] })]],
      ["How", "/how", () => [intro.beside("How", "From yes\nto cake", "Most couples come a year before. Some come in March for June. Hello, you."), part.steps({ items: [["Talk", "What you want, and what you really don't."], ["Find", "Place, food, music, somebody with a camera."], ["Draw", "The whole day on one sheet."], ["Be there", "From the first chair to the last taxi."]], h: "Four steps" })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Clear before\nyou start", "No percentages, no surprises."), part.tiers({ items: [["The day itself", "€1,900", "from", ["We take over a month before"]], ["All of it", "€5,800", "from", ["From the first talk to the last taxi", "Every supplier", "Plan B included"], true], ["Tiny", "€1,200", "from", ["Up to twenty people", "Eight weeks is enough"]]], b: ["Meet us", "/meet"] })]],
      ["Meet us", "/meet", () => [part.contact({ l: "Meet us", h: "Come for\ncake", t: "An hour, two forks, no sales talk.", b: ["Pick a day", `mailto:${MAIL}`], cols: [["Studio", "Rue Haute 90\nBrussels"], ["Call", PHONE], ["Free dates", "Four left\nthis year"]], pic: "Two forks and half a cake" })]],
    ],
  }),
);

const marathon = template(
  {
    id: "marathon",
    name: "Harbour 42",
    kind: "Running event",
    hint: "One giant number, race-day orange on cool white, start times, route and finish photos.",
    theme: palette("Harbour 42", ["#f4f7f8", "#dfe7ea", "#0d1f2b", "#4c606c", "#c43b00", "#ffffff", "#0d1f2b", "#f4f7f8"], ["Archivo", "Inter"], { size: 16, extra: { orange: "#ff8a4a", sea: "#a3cddb", vest: "#dcf046" } }),
    look: { weight: 900, caps: true, label: "mono", move: "slide", picture: "wipe", button: 0, tones: ["swatch:sea", "swatch:orange", "swatch:vest"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => [nav.notice("9 May 2027. 3,200 places left.", "swatch:vest"), nav.bar([["Races", "/races"], ["Route", "/route"], ["Race day", "/day"]], ["Sign up", "/join"], {})],
    footer: () => foot.giant("Run", [["When", "Sunday\n9 May 2027"], ["Start", "Fish Quay\nAarhus"], ["Write", MAIL]], "© Harbour 42", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.number({ l: "Aarhus, 9 May 2027", figure: "42.2", h: "Kilometres along the water. The last one is downhill. You're welcome.", t: "Twelve thousand runners, nine bands and one grandmother with oranges at kilometre 31.", b: ["Sign up", "/join"], pics: ["Runners crossing a harbour bridge at sunrise"] }),
        part.rows({ h: "Choose yours", items: [["Marathon", "42.2 km, start 8:30", "€85"], ["Half", "21.1 km, start 9:15", "€55"], ["Ten", "10 km, start 10:45", "€35"], ["Little one", "1 km, start 12:00", "Free"]], href: "/races" }),
        part.compare({ h: "Kilometre 1, kilometre 42", before: "Runner smiling at the start", after: "Same runner, salty, still smiling", tags: ["8:31", "12:46"] }),
        part.stats([["12,000", "runners"], ["9", "bands"], ["4,300", "oranges"]], { bg: "swatch:vest" }),
        part.quote({ h: "“I said never again. That was in 2019, 2022 and 2025.”", who: "Henrik, 54" }),
      ]],
      ["Races", "/races", () => [intro.plain("Races", "Four ways\nto suffer", "One of them is actually fun."), part.cards({ items: [["42.2 km", "Marathon", "Five and a half hours. Medal, soup, bragging."], ["21.1 km", "Half", "Three hours. All of the view."], ["10 km", "Ten", "Bring your boss."]], fills: ["swatch:orange", "swatch:sea", "swatch:vest"], tall: 6 })]],
      ["Route", "/route", () => [intro.beside("Route", "Flat, windy,\nbeautiful", "Out by the harbour, home through the old town."), part.timeline({ h: "What's where", items: [["Km 5", "The lighthouse", "Band number one: brass."], ["Km 18", "The forest", "Shade. Enjoy it."], ["Km 31", "Oranges", "Her name is Inge. Say thanks."], ["Km 41", "Downhill", "Told you."]] }), part.wide("Aerial view of runners along a coast road", 9)]],
      ["Race day", "/day", () => [part.specs({ l: "Race day", h: "The morning", items: [["6:30", "Trains run early, free with your number"], ["7:00", "Bag drop opens"], ["8:00", "Silence, then nerves"], ["8:30", "Go"], ["14:00", "Course closes. Nobody's last alone"]] }), part.faq({ h: "Nervous?", bg: "theme:surface", items: [["Is there water?", "Every four kilometres, and food from 15."], ["Can friends watch?", "Best spots are km 12, 27 and the finish."], ["What if I can't run?", "Swap with a friend until 1 May, for free."]] })]],
      ["Sign up", "/join", () => [part.invite({ h: "Future you will be proud", t: "Legs may disagree.", b: ["Sign me up", `mailto:${MAIL}`], bg: "theme:dark", max: 120 })]],
    ],
  }),
);

const filmfest = template(
  {
    id: "film-festival",
    name: "Dark Room",
    kind: "Film festival",
    hint: "A big moving picture first, ink black and signal red, with a programme you can scan.",
    theme: palette("Dark Room", ["#0c0b0c", "#191718", "#f4efe8", "#a39c97", "#ff5340", "#0c0b0c", "#050505", "#f4efe8"], ["Bricolage Grotesque", "Inter"], { size: 16, extra: { red: "#c43a2b", silver: "#77757a", cream: "#e4d9c4" } }),
    look: { weight: 700, label: "mono", move: "fade", picture: "unzoom", button: 0, tones: ["swatch:red", "swatch:silver", "swatch:cream"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Films", "/films"], ["Days", "/days"], ["Cinemas", "/cinemas"]], ["Passes", "/passes"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("The end", [["When", "14 to 23 October 2027"], ["Where", "Five cinemas\nin Porto"], ["Write", MAIL]], "© Dark Room", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.video({ l: "Porto, 14 to 23 October 2027", h: "Phones off. Lights off", t: "Ten nights, sixty-one films, and nobody eating crisps. We check.", b: ["See the films", "/films"] }),
        part.grid({ h: "Not to miss", items: [["The Salt Man", "Portugal, 94 min", "Opening"], ["Room 9", "South Korea, 112 min", "Thriller"], ["My Mother's Van", "Ireland, 81 min", "Will make you call her"]], cols: 3, tall: 8 }),
        part.statement({ l: "Why", h: "A film's different when two hundred strangers hold their breath with you.", bg: "theme:surface" }),
        part.rows({ h: "Also on", items: [["Films in the dark", "No picture, only sound", "16 Oct"], ["Bring your own", "Three minutes, any phone", "19 Oct"], ["All-night horror", "Breakfast for survivors", "22 Oct"]], href: "/days" }),
      ]],
      ["Films", "/films", () => [intro.plain("Films", "Sixty-one,\nno sequels", "Chosen by four people who no longer speak to each other."), part.listing({ items: [["The Salt Man", "A man, a boat, one word every ten minutes.", "Portugal, 94 min", ["Get a pass", "/passes"]], ["Room 9", "A hotel with eight rooms. That's the problem.", "South Korea, 112 min", ["Get a pass", "/passes"]], ["My Mother's Van", "Two sisters, one engine, no heating.", "Ireland, 81 min", ["Get a pass", "/passes"]], ["Small Hours", "A night bus, and everyone on it.", "Chile, 88 min", ["Get a pass", "/passes"]]] })]],
      ["Days", "/days", () => [intro.beside("Days", "Ten nights", "Films at 17:00, 19:30 and 22:00. Talks are free."), part.timeline({ h: "First days", items: [["14 Oct", "Opening", "The Salt Man, with the director and too much wine."], ["15 Oct", "Shorts", "Eleven films in one hour and a half."], ["16 Oct", "In the dark", "Only sound. Bring someone's hand."], ["17 Oct", "Sunday matinee", "For children, and for the hungover."]] })]],
      ["Cinemas", "/cinemas", () => [intro.picture("Cinemas", "Five old\nladies", "The youngest opened in 1938. She still smells of popcorn.", "Empty cinema with red seats"), part.specs({ h: "Where", items: [["Luz", "420 seats, the big one"], ["Aurora", "Best sound"], ["Passeio", "Best bar"], ["Little One", "Forty seats, book early"], ["The garden", "Blankets provided"]] })]],
      ["Passes", "/passes", () => [intro.center("Passes", "Pick a seat", "Under 25s pay half, always."), part.tiers({ items: [["One film", "€7", "a ticket", ["Any seat", "Any night"]], ["Five films", "€28", "a pass", ["Share it", "Choose later"], true], ["Everything", "€95", "a pass", ["All 61, if you can", "Opening night"]]], b: ["Buy by email", `mailto:${MAIL}`] })]],
    ],
  }),
);

const foodfest = template(
  {
    id: "food-festival",
    name: "Big Table",
    kind: "Food festival",
    hint: "Six tilted pictures scattered around a loud headline in tomato, basil and butter.",
    theme: palette("Big Table", ["#fff6de", "#ffe8b0", "#3a150c", "#7a4c3c", "#b8301a", "#ffffff", "#3a150c", "#fff6de"], ["Bricolage Grotesque", "Work Sans"], { size: 17, radius: 24, extra: { tomato: "#ff8569", basil: "#a9cf87", butter: "#ffd35c" } }),
    look: { weight: 800, label: "tag", move: "rise", picture: "hoverzoom", button: 99, corner: 24, tones: ["swatch:tomato", "swatch:basil", "swatch:butter"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Cooks", "/cooks"], ["Weekend", "/weekend"], ["Visit", "/visit"]], ["Tickets", "/tickets"], { pin: true }),
    footer: () => foot.giant("Burp", [["When", "28 and 29 August"], ["Where", "Old tram depot\nZagreb"], ["Write", MAIL]], "© Big Table. Pardon us.", { bg: "swatch:butter" }),
    pages: [
      ["Home", "/", () => [
        hero.scatter({ l: "Zagreb, 28 and 29 August", h: "Come hungry.\nLeave sideways", t: "Fifty cooks, one table two hundred metres long, and nobody counting anything.", b: ["Get tickets", "/tickets"], pics: ["Dumpling close-up", "Hand squeezing a lemon", "Grill with peppers", "Child with noodles", "Stack of flatbread", "Ice cream dripping"], max: 116 }),
        part.stats([["50", "cooks"], ["200 m", "of table"], ["1", "pudding fight, planned"]]),
        part.bento({ h: "What to eat\nfirst", items: [["Stand 4", "Grandma's štrukli", "Queue. It moves."], ["Stand 12", "Fire corn", "Butter."], ["Stand 27", "Raw things", "Lemon."], ["Stand 41", "Everything on a stick", "The stick's the only part you don't eat."]], pic: "Tray of dumplings from above", fills: ["swatch:basil", "swatch:tomato", "swatch:butter", "theme:surface"] }),
        part.quotes({ items: [["I proposed to a sausage.", "Marko"], ["My children ate a vegetable. There are photos.", "Ana"], ["I came for an hour. That was Saturday.", "Finn"]] }),
      ]],
      ["Cooks", "/cooks", () => [intro.plain("Cooks", "Fifty people\nwith opinions", "Restaurants, grandmothers and one dentist."), part.team({ items: [["Baka Ruža", "Štrukli, since 1961"], ["Idris", "Fire, mostly"], ["Mei", "Dumplings, 900 a day"], ["Dr. Kovač", "The dentist. Caramel"]] }), part.nudge({ h: "Do you cook?", t: "Three stands are still free.", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:tomato" })]],
      ["Weekend", "/weekend", () => [intro.beside("Weekend", "Two days,\nsix meals", "Pace yourself. Or don't."), part.timeline({ h: "Saturday", items: [["10:00", "Second breakfast", "Bread straight from the oven."], ["13:00", "The long lunch", "Everyone sits. Two hundred metres of you."], ["17:00", "Cook-off", "Grandmothers against chefs. The chefs are scared."], ["21:00", "Pudding", "Wear something old."]] })]],
      ["Tickets", "/tickets", () => [intro.center("Tickets", "Eat now,\npay before", "Children under ten eat free."), part.tiers({ items: [["Look in", "€8", "a day", ["Entry", "One plate"]], ["Hungry", "€32", "a day", ["Entry", "Six plates", "A seat at the long table"], true], ["Both days", "€55", "a weekend", ["Twelve plates", "An apron"]]], b: ["Buy by email", `mailto:${MAIL}`] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Follow\nyour nose", address: "Tresnjevka, Zagreb, Croatia", t: `The old tram depot. Come by tram, naturally. Lost? ${PHONE}.`, b: ["Write to us", `mailto:${MAIL}`] })]],
    ],
  }),
);

const theatre = template(
  {
    id: "theatre",
    name: "The Small Stage",
    kind: "Theatre",
    hint: "Velvet red and one very big line on black, a season told in acts. Dramatic, of course.",
    theme: palette("The Small Stage", ["#1a0a0d", "#2a1217", "#f6eadf", "#b9a099", "#f0b45c", "#1a0a0d", "#100507", "#f6eadf"], ["Playfair Display", "DM Sans"], { size: 17, extra: { velvet: "#8f2433", gilt: "#c79345", dust: "#8d7470" } }),
    look: { weight: 500, label: "serif", move: "blur", picture: "tone", headline: "focus", button: 0, tones: ["swatch:velvet", "swatch:gilt", "swatch:dust"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Season", "/season"], ["House", "/house"], ["Join in", "/join"], ["Tickets", "/tickets"]], { bg: "theme:dark" }),
    footer: () => foot.small([["Season", "/season"], ["House", "/house"], ["Join in", "/join"], ["Tickets", "/tickets"]], "© The Small Stage, Edinburgh", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.words({ l: "Autumn season", h: "Ninety-two seats.\nNo bad ones", t: "New plays, old plays, and one with no words at all. Six metres from your face.", b: ["See the season", "/season"], b2: ["Tickets", "/tickets"], fx: { bg: { id: "dust", amount: 50 } }, max: 130 }),
        part.project({ name: "The Lodger", line: "A room to let, a knock at the door. Until 14 November.", pic: "Actor in a doorway, light behind", go: ["The season", "/season"], height: 11 }),
        part.manifesto({ h: "Somebody forgets a line about once a week. That's how you know we're real.", bg: "swatch:velvet", max: 64 }),
        part.specs({ h: "This week", items: [["Tuesday", "The Lodger, 19:30"], ["Thursday", "The Lodger, 19:30, talk after"], ["Friday", "Late jazz in the bar, 22:00"], ["Saturday", "The Lodger, 14:30 and 19:30"]] }),
        part.quote({ h: "“I forgot I had knees.”", who: "The Evening Post" }),
      ]],
      ["Season", "/season", () => [intro.plain("Season", "Four plays", "One for every kind of weather."), part.listing({ items: [["The Lodger", "He's paid for a year. Nobody's asked his name.", "Until 14 Nov", ["Tickets", "/tickets"]], ["Mute", "No words, eleven doors.", "20 Nov to 19 Dec", ["Tickets", "/tickets"]], ["Three Sisters, Two Chairs", "The old one, with less furniture.", "14 Jan to 20 Feb", ["Tickets", "/tickets"]], ["Kettle", "A comedy about grief. Yes.", "3 to 28 March", ["Tickets", "/tickets"]]] })]],
      ["House", "/house", () => [intro.picture("House", "It used to\nbe a bank", "The bar's in the vault. It's the safest gin in Edinburgh.", "Small auditorium with red seats"), part.columns({ items: [["Step-free", "Lift to every floor, four wheelchair places."], ["Hear better", "Headsets free at the desk."], ["Come early", "The bar opens at six."]] })]],
      ["Join in", "/join", () => [intro.beside("Join in", "Come on\nstage", "Monday nights, no experience, no tights."), part.rows({ items: [["Adult beginners", "Mondays, ten weeks", "£120"], ["Youth theatre", "Saturdays, 11 to 17 years", "£60"], ["Lights and ropes", "Learn backstage", "Free"]], href: "/tickets" })]],
      ["Tickets", "/tickets", () => [part.contact({ l: "Tickets", h: "Sit down,\nplease", t: "From £9. The box office is one person called Moira, and she's lovely.", b: ["Write to Moira", `mailto:${MAIL}`], cols: [["Box office", "Tue to Sat\n12 to 20"], ["Call", PHONE], ["Where", "Candlemaker Row 7\nEdinburgh"]], pic: "Old ticket roll and a brass bell" })]],
    ],
  }),
);

const artfair = template(
  {
    id: "art-fair",
    name: "White Tent",
    kind: "Art fair",
    hint: "A gallery wall in the first screen, black on paper with one pink, artists listed like a catalogue.",
    theme: palette("White Tent", ["#f7f7f4", "#e8e8e2", "#111111", "#5c5c58", "#c2185b", "#ffffff", "#111111", "#f7f7f4"], ["Instrument Serif", "Inter"], { size: 16, extra: { pink: "#f7a8c4", putty: "#cfcabd", blue: "#a9b9e6" } }),
    look: { weight: 400, label: "plain", move: "fade", picture: "hoverzoom", button: 0, tones: ["swatch:putty", "swatch:pink", "swatch:blue"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Fifty artists, no galleries in between.", [["Artists", "/artists"], ["Plan", "/plan"], ["Tickets", "/tickets"]]),
    footer: () => foot.giant("Look", [["When", "18 to 21 March 2027"], ["Where", "Parc Montjuïc\nBarcelona"], ["Write", MAIL]], "© White Tent", { bg: "swatch:pink" }),
    pages: [
      ["Home", "/", () => [
        hero.wall({ l: "Barcelona, 18 to 21 March 2027", h: "Buy it\nfrom the\nperson who\nmade it", t: "Fifty artists stand next to their work and answer questions.", b: ["Meet the artists", "/artists"], pics: ["Large pink abstract painting", "Bronze hand on a plinth", "Photograph of a swimming pool", "Woven blue textile", "Tiny ink drawing"], max: 96 }),
        part.stats([["50", "artists"], ["€60", "the cheapest piece"], ["0%", "commission"]]),
        part.stagger({ h: "On the walls", items: [["Marta Coll", "Oil, mostly pink", "Stand 4"], ["Owusu Badu", "Bronze hands", "Stand 11"], ["Lin Hagen", "Pools at night", "Stand 23"], ["Teo Riba", "Very small ink", "Stand 38"]] }),
        part.quote({ h: "“I asked what it meant. She said, 'Tuesday.' I bought it.”", who: "Visitor, 2026", bg: "theme:surface" }),
      ]],
      ["Artists", "/artists", () => [intro.plain("Artists", "Fifty names", "Chosen by last year's fifty."), part.rows({ items: [["Marta Coll", "Painting", "Stand 4"], ["Owusu Badu", "Sculpture", "Stand 11"], ["Lin Hagen", "Photography", "Stand 23"], ["Teo Riba", "Drawing", "Stand 38"], ["Ama Sol", "Textile", "Stand 40"], ["Ferran Pi", "Things that hum", "Stand 50"]], href: "/tickets" }), part.wall({ pics: ["Studio floor with paint", "Hands with clay", "Print drying on a line", "Loom from above", "Artist asleep on a sofa", "Stack of frames"] })]],
      ["Plan", "/plan", () => [intro.beside("Plan", "Four days\nin a tent", "Go on Thursday for quiet, on Saturday for gossip."), part.tabs({ h: "Day by day", items: [["Thursday", "Doors at 12.\nThe artists still have energy."], ["Friday", "Open until 22, with wine."], ["Saturday", "Drawing with children at 11.\nTalks at 15."], ["Sunday", "Last chance. Some prices drop at 16.\nWe didn't say that."]] })]],
      ["Tickets", "/tickets", () => [part.visit({ l: "Tickets", h: "€12 at\nthe door", address: "Montjuic, Barcelona, Spain", t: "€9 if you write first. Free under 18, and for anyone who brings a drawing.", b: ["Write first", `mailto:${MAIL}`] })]],
    ],
  }),
);

const bookfair = template(
  {
    id: "book-festival",
    name: "Dog-Eared",
    kind: "Book festival",
    hint: "Opens with a sentence instead of a slogan, warm paper, ink blue and a reading list.",
    theme: palette("Dog-Eared", ["#f8f2e4", "#ebe0c6", "#1d2740", "#5b627a", "#2f4a94", "#ffffff", "#1d2740", "#f8f2e4"], ["Newsreader", "Work Sans"], { size: 17, extra: { ink: "#93a5d6", brick: "#e6a78c", paper: "#e0cf9f" } }),
    look: { weight: 500, label: "serif", move: "rise", picture: "drift", button: 0, tones: ["swatch:ink", "swatch:paper", "swatch:brick"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Authors", "/authors"], ["Days", "/days"], ["Children", "/children"]], ["Come along", "/visit"], { outline: true }),
    footer: () => foot.desk("Four days of reading, arguing and tea in Hay-by-the-River.", [["Festival", "[Authors](/authors)\n[Days](/days)"], ["Visit", "[Children](/children)\n[Come along](/visit)"]], "© Dog-Eared. Please bend the corners.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.quote({ l: "20 to 23 May 2027", h: "She closed the book, looked up, and found she had missed her stop, her lunch and most of June.", who: "From 'The Slow Line' by Orla Finch, opening night", t: "Four days, seventy writers, and a tent that only sells second-hand.", b: ["See the authors", "/authors"], b2: ["Plan your days", "/days"], pics: ["Woman reading on a train platform"], max: 60 }),
        part.cards({ h: "Three tents", items: [["Tent one", "Talks", "Writers, one microphone, your awkward question."], ["Tent two", "Quiet", "Sofas. No talking. Heaven."], ["Tent three", "Bargains", "Nine thousand old books at two pounds."]], fills: ["swatch:brick", "swatch:ink", "swatch:paper"], tall: 5 }),
        part.split({ l: "Book doctor", h: "Tell her\nwhat hurts", t: "Ten minutes with Agnes. You leave with a prescription for three novels and possibly a poem.", b: ["When she's in", "/days"], pic: "Woman in a white coat among bookshelves", bg: "theme:surface" }),
        part.stats([["70", "writers"], ["9,000", "old books"], ["41", "kinds of tea"]]),
      ]],
      ["Authors", "/authors", () => [intro.plain("Authors", "They're nicer\nthan their\nvillains", "All of them sign. Some draw."), part.grid({ items: [["Orla Finch", "The Slow Line", "Thu 19:00"], ["Dele Okoro", "Nine Ways to Lie", "Fri 14:00"], ["Signe Holm", "Snow, Again", "Sat 11:00"], ["P. J. Marsh", "Murder at the Allotment", "Sun 15:00"]], cols: 4, tall: 6 })]],
      ["Days", "/days", () => [intro.beside("Days", "Thursday to\nSunday", "Everything lasts an hour. Except poets."), part.timeline({ h: "Saturday", items: [["11:00", "Signe Holm", "On writing about snow in a hot country."], ["13:00", "Book doctor", "Agnes takes patients until four."], ["16:00", "The argument", "Two critics, one novel, no winners."], ["20:00", "Read aloud", "You. Two minutes. Any page."]] })]],
      ["Children", "/children", () => [intro.center("Children", "Small readers", "And the ones who say they don't like books."), part.steps({ h: "On Sunday", items: [["Make", "A book, with a stapler."], ["Meet", "The man who draws the bear."], ["Hide", "In the reading cave."], ["Take", "One home, free."]] })]],
      ["Visit", "/visit", () => [part.contact({ l: "Visit", h: "Bring a\nbigger bag", t: "A day is £12. Children, students and librarians come free.", b: ["Reserve a day", `mailto:${MAIL}`], cols: [["Dates", "20 to 23 May 2027"], ["Hours", "10 to 21"], ["Call", PHONE]], pic: "Tote bag that's too full" })]],
    ],
  }),
);

const nightclub = template(
  {
    id: "nightclub",
    name: "Basement 3",
    kind: "Nightclub",
    hint: "Acid green on near-black, the nights listed like a flyer, rough, fast and loud.",
    theme: palette("Basement 3", ["#0a0a0f", "#15151e", "#eef0f5", "#8e91a3", "#b6ff2e", "#0a0a0f", "#050508", "#eef0f5"], ["Unbounded", "JetBrains Mono"], { size: 15, extra: { acid: "#5f8a12", ultra: "#4b32b8", smoke: "#4b4e5e" } }),
    look: { weight: 700, caps: true, label: "mono", move: "blur", picture: "tone", headline: "letters", button: 0, tones: ["swatch:ultra", "swatch:smoke", "swatch:acid"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Nights", "/nights"], ["Rules", "/rules"], ["Rooms", "/rooms"]], ["Get in", "/in"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("6 AM", [["Where", "Under the print works\nLeipzig"], ["When", "Fri and Sat\n23:00 to 6:00"], ["Write", MAIL]], "© Basement 3", { bg: "swatch:ultra" }),
    pages: [
      ["Home", "/", () => [
        hero.index({ l: "Leipzig, three floors down", h: "No signal", t: "No phones on the floor, no tables, no guest list for your cousin. Just the sound.", items: [["Fri 05", "Vanta, Mira K, Ohm", "Techno"], ["Sat 06", "Slow Riot, all night", "House"], ["Fri 12", "Drum school", "Jungle"], ["Sat 13", "Nobody knows", "Come and see"]], href: "/nights", max: 150 }),
        part.strip(["Sweat", "Bass", "Water", "Bass"], { bg: "theme:accent", size: 110 }),
        part.stats([["3", "floors down"], ["18 kW", "of sound"], ["0", "photos"]], { size: 90 }),
        part.split({ l: "Rooms", h: "One loud,\none less", t: "The big room holds four hundred. The small one holds sixty, and a sofa from 1974.", b: ["See the rooms", "/rooms"], pic: "Concrete room, one green laser", edge: true, height: 11 }),
      ]],
      ["Nights", "/nights", () => [intro.plain("Nights", "December", "Doors at 23:00. Best after two.", { max: 100 }), part.listing({ items: [["Vanta, Mira K, Ohm", "Hard, dark, fast. Bring water.", "Fri 05, €15", ["Get in", "/in"]], ["Slow Riot", "One DJ, seven hours.", "Sat 06, €15", ["Get in", "/in"]], ["Drum school", "You'll learn.", "Fri 12, €12", ["Get in", "/in"]]] })]],
      ["Rules", "/rules", () => [intro.beside("Rules", "Few, but\nserious", "Break one and you'll meet Gudrun.", { max: 100 }), part.columns({ items: [["No phones", "We put a sticker on the camera."], ["No creeps", "Tell any of us. They leave, you stay."], ["No rush", "Water's free, all night, at both bars."]], numbers: true })]],
      ["Rooms", "/rooms", () => [part.mosaic({ l: "Rooms", h: "Down there", pics: ["Stairwell with a red bulb", "Speaker stack from below", "Silhouettes in fog", "Old sofa", "Bar with one lamp"] }), part.specs({ h: "Hire it", bg: "theme:surface", items: [["Big room", "400 people, 18 kW"], ["Small room", "60 people, one sofa"], ["Days", "Sunday to Thursday"], ["Price", "From €900"]] })]],
      ["Get in", "/in", () => [part.contact({ l: "Get in", h: "Say when", t: "Write the night and how many. Or just come, and queue like everyone else.", b: ["Write us", `mailto:${MAIL}`], cols: [["Doors", "23:00"], ["Age", "18, bring ID"], ["Lost it?", "Mondays\n14 to 16"]], max: 110 })]],
    ],
  }),
);

const jazz = template(
  {
    id: "concert-hall",
    name: "Blue Hour Hall",
    kind: "Concert hall",
    hint: "Slides across the full width, midnight blue and brass, evenings listed with care.",
    theme: palette("Blue Hour Hall", ["#0e1730", "#18233f", "#f3ecdd", "#a5adc2", "#e3b25f", "#0e1730", "#080e20", "#f3ecdd"], ["Marcellus", "Figtree"], { size: 17, extra: { brass: "#a97a35", night: "#34487e", rosewood: "#7c4438" } }),
    look: { weight: 400, label: "dash", move: "fade", picture: "slowzoom", headline: "words", button: 99, tones: ["swatch:night", "swatch:brass", "swatch:rosewood"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Concerts", "/concerts"], ["Hall", "/hall"], ["Friends", "/friends"]], ["Tickets", "/tickets"], { bg: "theme:dark" }),
    footer: () => foot.desk("Music six nights a week since 1911.", [["Listen", "[Concerts](/concerts)\n[Tickets](/tickets)"], ["Stay", "[The hall](/hall)\n[Friends](/friends)"]], "© Blue Hour Hall, Vienna", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.slides({ l: "Winter season, Vienna", h: "Then the\nlights go down", t: "Quartets, trios, big bands and a pianist who hums. Six nights a week.", b: ["See the concerts", "/concerts"], pics: ["Pianist lit from above", "Empty hall with gold balconies", "Trumpet player in blue light"], max: 170 }),
        part.rows({ h: "This week", items: [["Lena Vogt Trio", "Piano, bass, brushes", "Tue"], ["Schubert, by candle", "Two cellos, no lights", "Thu"], ["The Big Late Band", "Nineteen people, one tempo", "Sat"]], href: "/concerts" }),
        part.quote({ h: "“You can hear someone unwrap a sweet in row nineteen.”", who: "Our sound engineer, sadly", bg: "theme:surface", max: 76 }),
        part.split({ l: "The hall", h: "Built for\none violin", t: "Lime wood, horsehair and a ceiling shaped like a boat. No microphones needed.", b: ["About the hall", "/hall"], pic: "Curved wooden ceiling", edge: true, height: 11 }),
        part.stats([["1911", "first concert"], ["640", "seats"], ["2.1 s", "of echo"]]),
      ]],
      ["Concerts", "/concerts", () => [intro.plain("Concerts", "Coming up", "Doors at seven, music at half past."), part.listing({ items: [["Lena Vogt Trio", "New songs, and one of her father's.", "Tuesday, from €18", ["Tickets", "/tickets"]], ["Schubert, by candle", "Two cellos and four hundred candles.", "Thursday, from €24", ["Tickets", "/tickets"]], ["The Big Late Band", "Bring shoes for dancing.", "Saturday, from €16", ["Tickets", "/tickets"]], ["Children's Sunday", "Sit under the piano.", "Sunday 11:00, €6", ["Tickets", "/tickets"]]] })]],
      ["Hall", "/hall", () => [intro.picture("Hall", "A wooden ear", "People come for the music and photograph the ceiling.", "View from the top balcony"), part.timeline({ h: "Its life\nso far", items: [["1911", "Opens", "The mayor falls asleep in the second half."], ["1946", "Again", "Concerts in coats. The roof came later."], ["2019", "New seats", "Same creak, by request."]] })]],
      ["Friends", "/friends", () => [intro.center("Friends", "Come more\noften", "Friends book a week early and know the barman."), part.tiers({ items: [["Friend", "€45", "a year", ["Book a week early", "10% off"]], ["Good friend", "€120", "a year", ["Two free concerts", "Rehearsals", "Your coat first"], true], ["Old friend", "€600", "a year", ["Your name on a seat", "Dinner with a quartet"]]], b: ["Join by email", `mailto:${MAIL}`] })]],
      ["Tickets", "/tickets", () => [part.contact({ l: "Tickets", h: "Where would\nyou like to sit?", t: "Row nine is the best. We don't tell everyone.", b: ["Reserve seats", `mailto:${MAIL}`], cols: [["Box office", "Mon to Sat\n14 to 19"], ["Call", PHONE], ["Under 26", "€10, any seat"]] })]],
    ],
  }),
);

const comedy = template(
  {
    id: "comedy-club",
    name: "Tough Crowd",
    kind: "Comedy club",
    hint: "A coloured panel with a punchline, yellow and ink like a warning sign, very dry copy.",
    theme: palette("Tough Crowd", ["#ffd935", "#ffe573", "#17130a", "#4f4520", "#17130a", "#ffd935", "#17130a", "#ffd935"], ["Archivo", "Inter"], { size: 17, radius: 8, extra: { red: "#ff8d74", cream: "#fff6d6", grey: "#5a5344" } }),
    look: { weight: 900, label: "plain", move: "slide", picture: "tone", headline: "typewriter", button: 8, corner: 8, tones: ["swatch:cream", "swatch:red", "swatch:grey"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Shows", "/shows"], ["Open mic", "/mic"], ["Venue", "/venue"]], ["Book", "/book"], { pin: true }),
    footer: () => foot.giant("Thanks, bye", [["Where", "Under the chip shop\nLeeds"], ["When", "Wed to Sun\nfrom 19:00"], ["Write", MAIL]], "© Tough Crowd", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.panel({ l: "Comedy, five nights a week", h: "We're funnier\nthan your\nboss", t: "Four comedians, eighty chairs and a drinks list with one good wine on it.", b: ["Book a table", "/book"], b2: ["See the shows", "/shows"], panel: "theme:dark", pics: ["Comedian mid-shout", "Man in the front row regretting it", "Microphone and a brick wall"] }),
        part.rows({ h: "This week", items: [["Wednesday", "New jokes, some good", "£5"], ["Friday", "Priya Dunn and three others", "£14"], ["Saturday", "Same, louder", "£16"]], href: "/shows" }),
        part.quotes({ items: [["I laughed so hard I had to apologise to a stranger.", "Beth"], ["He asked what I do. I'm an accountant. It went on for nine minutes.", "Colin, row one"], ["The wine is indeed fine.", "Local paper"]], fills: ["swatch:cream", "swatch:cream", "swatch:cream"] }),
        part.nudge({ h: "Don't sit in\nthe front row", t: "Or do. It's cheaper.", b: ["Book", "/book"], bg: "swatch:red" }),
      ]],
      ["Shows", "/shows", () => [intro.plain("Shows", "Who's on", "Two hours, two breaks, one bar."), part.grid({ items: [["Priya Dunn", "Angry about birds", "Fri and Sat"], ["Gareth Lowe", "Very slow, very funny", "Fri"], ["The Improv Six", "There are five of them", "Sun"]], cols: 3, tall: 7 })]],
      ["Open mic", "/mic", () => [intro.beside("Open mic", "Your turn", "Five minutes on Wednesday. Nobody's died. Well."), part.steps({ h: "How it goes", items: [["Write in", "Your name, and whether you swear."], ["Turn up", "At six. Be nervous with the others."], ["Five minutes", "A red light at four."], ["Chips", "On us, however it went."]] })]],
      ["Venue", "/venue", () => [part.faq({ l: "Venue", h: "Asked and\nanswered", items: [["Will I get picked on?", "Only in row one. Or if you're late."], ["Can I bring kids?", "16 and over. They'll be embarrassed by you, not us."], ["Is there food?", "There's a chip shop above us."], ["Can I hire it?", "Mondays and Tuesdays, from £300."]] })]],
      ["Book", "/book", () => [part.contact({ l: "Book", h: "How many\nof you?", t: "Tell us the night and the number. We'll save you chairs that match.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Doors", "19:00"], ["Call", PHONE], ["Where", "Call Lane 12\nLeeds"]] })]],
    ],
  }),
);

const venue = template(
  {
    id: "event-venue",
    name: "Long Barn",
    kind: "Venue for hire",
    hint: "An availability card in the first screen, oak and linen, rooms, numbers and honest prices.",
    theme: palette("Long Barn", ["#f5f1e8", "#e4dccb", "#29261d", "#6a6352", "#7a4e1e", "#ffffff", "#29261d", "#f5f1e8"], ["Epilogue", "DM Sans"], { size: 17, extra: { oak: "#dcbf94", linen: "#ddd2bb", field: "#a9b38a" } }),
    look: { weight: 500, label: "dash", move: "rise", picture: "slowzoom", button: 0, tones: ["swatch:oak", "swatch:field", "swatch:linen"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Spaces", "/spaces"], ["Prices", "/prices"], ["Find us", "/visit"]], ["Check a date", "/date"], { outline: true }),
    footer: () => foot.invite("Come and\nstand in it", ["Book a visit", "/date"], [["Barn", "Mill Lane\nSuffolk"], ["Call", PHONE], ["Write", MAIL]], "© Long Barn", { bg: "swatch:field" }),
    pages: [
      ["Home", "/", () => [
        hero.booking({ l: "A barn for up to 180 people", h: "Big enough\nfor all your\ncousins", t: "Weddings, birthdays, company days and one llama show. Yours from nine till late.", b: ["See the spaces", "/spaces"], card: { title: "Still free", lines: [["May", "8, 22"], ["June", "19"], ["July", "3, 10, 31"]], b: ["Check a date", "/date"] }, pics: ["Oak barn with long tables, evening light"], panel: "swatch:oak" }),
        part.stats([["180", "seated"], ["31 m", "from door to door"], ["1", "party a day, only yours"]]),
        part.feature({ l: "Included", h: "Already\nthere", pic: "Stacked wooden chairs by a wall", items: [["Tables and chairs", "Oak, not plastic"], ["A kitchen", "Your cook or ours"], ["Lights", "The warm kind"], ["Field", "Parking and football"]], b: ["Prices", "/prices"], bg: "theme:surface" }),
        part.compare({ h: "Morning, evening", before: "Empty barn with sun through the slats", after: "Same barn full of people and candles", tags: ["9:00", "21:00"] }),
        part.quote({ h: "“Even my father danced. There's no film of it, sadly.”", who: "Hannah, June" }),
      ]],
      ["Spaces", "/spaces", () => [intro.plain("Spaces", "One big,\ntwo small", "Use them all. It's the same price."), part.grid({ items: [["The barn", "180 seated, 250 standing", "31 × 9 m"], ["The stable", "A bar, or a quiet room", "40 people"], ["The orchard", "For the ceremony", "Under the pears"]], cols: 3, tall: 7 })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Three\nnumbers", "Cleaning's included. We've seen it all."), part.tiers({ items: [["Weekday", "£950", "a day", ["9 to 23", "Tables and chairs"]], ["Weekend", "£3,400", "Fri to Sun", ["Set up on Friday", "Sleep in on Sunday", "Everything included"], true], ["Winter", "£1,900", "a weekend", ["November to March", "Two wood stoves"]]], b: ["Check a date", "/date"] })]],
      ["Find us", "/visit", () => [part.visit({ l: "Find us", h: "Left at\nthe oak", address: "Lavenham, Suffolk, UK", t: "Ninety minutes from London, five from a very good pub with rooms.", b: ["Book a visit", "/date"] })]],
      ["Check a date", "/date", () => [part.contact({ l: "Dates", h: "When's the\nparty?", t: "Give us two dates and a number of people. You'll hear back the same day.", b: ["Ask about a date", `mailto:${MAIL}`], cols: [["Visits", "Sundays, 10 to 14"], ["Call", PHONE], ["Holding a date", "Free for a week"]], pic: "Key on a nail" })]],
    ],
  }),
);

const kids = template(
  {
    id: "kids-parties",
    name: "Hip Hip",
    kind: "Children's parties",
    hint: "Colour tiles like building blocks, very round corners and parties sorted by obsession.",
    theme: palette("Hip Hip", ["#fef7ff", "#f1dcfa", "#2a1245", "#695580", "#8322b8", "#ffffff", "#2a1245", "#fef7ff"], ["Urbanist", "Figtree"], { size: 18, radius: 34, extra: { sun: "#ffd64f", bubble: "#ff9fc8", pool: "#85dbe8" } }),
    look: { weight: 900, label: "dot", move: "rise", picture: "hoverzoom", button: 99, corner: 34, tones: ["swatch:bubble", "swatch:sun", "swatch:pool"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Parties", "/parties"], ["Prices", "/prices"], ["Parents", "/parents"]], ["Book", "/book"], { pin: true }),
    footer: () => foot.giant("Hooray", [["Where", "All over Dublin"], ["Call", PHONE], ["Write", MAIL]], "© Hip Hip", { bg: "swatch:pool" }),
    pages: [
      ["Home", "/", () => [
        hero.bento({ l: "Children's parties in Dublin", h: "Cake.\nChaos.\nHome by six", t: "We bring the games, the grown-ups and the glue remover. You bring the child.", b: ["See the parties", "/parties"], fact: ["1,140", "parties survived"], note: ["We tidy up", "Even the slime."], pics: ["Child with a cake moustache", "Pirate hat on a dog", "Balloons against a ceiling"], tiles: ["theme:accent", "swatch:sun", "swatch:pool"], max: 100 }),
        part.cards({ h: "What are they\ninto?", items: [["Ages 4 to 6", "Dinosaurs", "Eggs to dig up. Roaring lessons."], ["Ages 6 to 9", "Spies", "Lasers made of wool. A traitor."], ["Ages 8 to 12", "Slime lab", "Goggles on. Curtains down."]], fills: ["swatch:pool", "swatch:bubble", "swatch:sun"], tall: 6, go: ["All parties →", "/parties"] }),
        part.steps({ h: "Two hours", items: [["Arrive", "We come an hour early."], ["Play", "One hour, full speed."], ["Cake", "You light it, we film it."], ["Sweep", "You sit. We sweep."]], bg: "theme:surface" }),
        part.quotes({ items: [["The slime came out of the sofa. All of it.", "Aoife, mum"], ["Best day of my LIFE.", "Tadhg, 6"], ["I had a coffee. Hot.", "Dad"]] }),
      ]],
      ["Parties", "/parties", () => [intro.plain("Parties", "Pick an\nobsession", "Something else? Try us. We once did 'bins'."), part.grid({ items: [["Dinosaurs", "Dig, roar, repeat", "4 to 6"], ["Spies", "Wool lasers, one traitor", "6 to 9"], ["Slime lab", "Science, sort of", "8 to 12"], ["Pirates", "A real plank", "4 to 8"], ["Tiny disco", "Fog, lights, juice", "3 to 6"], ["Bake-off", "Flour everywhere", "7 to 12"]], cols: 3, tall: 5 })]],
      ["Prices", "/prices", () => [intro.center("Prices", "All in", "Even the party bags."), part.tiers({ items: [["Small", "€190", "10 children", ["Two hours", "One host"]], ["Class", "€290", "20 children", ["Two hours", "Two hosts", "Party bags"], true], ["Whole street", "€450", "35 children", ["Three hours", "Four hosts", "A brave face"]]], b: ["Book", "/book"] })]],
      ["Parents", "/parents", () => [part.faq({ l: "Parents", h: "For the\ngrown-ups", items: [["Are your people checked?", "All of them, by the police and by our own children."], ["Allergies?", "Tell us, and we'll bring nothing that worries you."], ["Do we need space?", "A living room will do. A garden's better."], ["What if they're sick?", "Move the date, free, even that morning."]] })]],
      ["Book", "/book", () => [part.contact({ l: "Book", h: "How old, and\nhow wild?", t: "Tell us the date, the age and the obsession.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Call", PHONE], ["Reply", "Today"], ["Saturdays", "Book four weeks\nahead"]], pic: "Party hat on a cat" })]],
    ],
  }),
);

const hackathon = template(
  {
    id: "hackathon",
    name: "48 Hours",
    kind: "Hackathon",
    hint: "Three lines stepping down the screen in cobalt and mint, sleepless energy, clear rules.",
    theme: palette("48 Hours", ["#1a2be0", "#3344ec", "#ffffff", "#ccd3ff", "#9dffcf", "#0c1460", "#0c1460", "#ffffff"], ["Space Grotesk", "Space Grotesk"], { size: 16, radius: 6, extra: { mint: "#9dffcf", violet: "#8c84ff", orange: "#ffb27a" } }),
    look: { weight: 700, label: "mono", move: "slide", picture: "wipe", button: 6, corner: 6, tones: ["swatch:violet", "swatch:mint", "swatch:orange"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Topics", "/topics"], ["Hours", "/hours"], ["Rules", "/rules"]], ["Join", "/join"], { pin: true }),
    footer: () => foot.giant("Ship it", [["When", "5 to 7 March 2027\nstarts 18:00"], ["Where", "Old post office\nTallinn"], ["Write", MAIL]], "© 48 Hours. Go to bed.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Tallinn, 5 to 7 March 2027", h: "Friday, an idea.\nSaturday, panic.\nSunday, it runs", t: "Two hundred people build something useful for their city in one weekend.", b: ["Join in", "/join"], pics: ["Team around one laptop at 3 am", "Person asleep under a desk"] }),
        part.stats([["200", "people"], ["48", "hours"], ["640", "pizzas, so far"]], { bg: "theme:dark" }),
        part.columns({ h: "Who should\ncome", items: [["You code", "Any language. Even that one."], ["You draw", "Teams fight over you."], ["You talk", "Somebody has to ask what it's for."]], numbers: true }),
        part.quote({ h: "“We built a map of every working lift in town. The city uses it now.”", who: "Team Ground Floor, 2026", bg: "theme:surface", max: 68 }),
        part.nudge({ h: "Alone? Good.", t: "Six in ten arrive alone and leave with a team.", b: ["Join in", "/join"], bg: "swatch:violet" }),
      ]],
      ["Topics", "/topics", () => [intro.plain("Topics", "Pick a\nproblem", "All of them come from real people at the city."), part.rows({ items: [["Lost buses", "Where's number 17, really?", "Transport"], ["Warm rooms", "Find the leaking buildings", "Energy"], ["Hello, neighbour", "Nobody should eat alone", "People"], ["Open question", "Bring your own", "Anything"]], href: "/join" })]],
      ["Hours", "/hours", () => [intro.beside("Hours", "The whole\nweekend", "Showers are on the second floor. Please use them."), part.timeline({ h: "Fri to Sun", items: [["Fri 18:00", "Start", "Ideas on a wall, teams by nine."], ["Sat 03:00", "Soup", "It tastes better at three."], ["Sat 15:00", "Panic", "Mentors come round. They've seen worse."], ["Sun 18:00", "Show", "Three minutes each. It has to run."]] })]],
      ["Rules", "/rules", () => [part.faq({ l: "Rules", h: "Short ones", items: [["Who owns what we make?", "You do."], ["What does it cost?", "Nothing. Food, floor and wifi are on us."], ["Can I start early?", "Think early. Build from Friday, 18:00."], ["What do we win?", "€5,000, and a meeting with someone who can say yes."]] })]],
      ["Join", "/join", () => [part.invite({ h: "Bring a laptop and socks", t: "Tell us your name and one thing you're good at.", b: ["Join in", `mailto:${MAIL}`], bg: "theme:dark", max: 116 })]],
    ],
  }),
);

const retreat = template(
  {
    id: "wellness-retreat",
    name: "Slow Week",
    kind: "Retreat",
    hint: "A single picture set off-centre beside quiet type, clay and fog, with a lot of white space.",
    theme: palette("Slow Week", ["#f3f1ec", "#e2ded4", "#33332d", "#6b6a60", "#76573f", "#ffffff", "#33332d", "#f3f1ec"], ["Spectral", "Figtree"], { size: 18, extra: { fog: "#c6cdc9", clay: "#cfa98c", moss: "#a7ad90" } }),
    look: { weight: 400, label: "plain", move: "blur", picture: "drift", button: 99, tones: ["swatch:fog", "swatch:clay", "swatch:moss"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Seven days with nothing on them.", [["Days", "/days"], ["House", "/house"], ["Come", "/come"]]),
    footer: () => foot.mail("Write slowly to", MAIL, "© Slow Week, Alentejo"),
    pages: [
      ["Home", "/", () => [
        hero.offset({ l: "Seven days in the Alentejo", h: "Do less.\nThen a bit\nless", t: "Twelve guests, one white house and a bell that rings only for food.", b: ["See a day", "/days"], pics: ["White wall, one chair, long shadow"] }),
        part.manifesto({ h: "You won't find yourself here. You'll probably just sleep, and that's plenty.", max: 72 }),
        part.story([["Morning", "Stretching on the roof, if you like. Nobody takes names."], ["Noon", "Soup, bread, tomatoes. Then the shutters close."], ["Afternoon", "Walk to the cork trees. Or don't."], ["Night", "No lamps outside. You'll see why."]], { bg: "theme:surface", side: true }),
        part.quote({ h: "“On day four I noticed a bird.”", who: "Philippa, surgeon" }),
      ]],
      ["Days", "/days", () => [intro.center("Days", "One of\nthem", "They're all about the same. That's the idea."), part.specs({ h: "Roughly", items: [["8:00", "Tea, roof, silence"], ["10:00", "Breakfast, long"], ["13:00", "Soup"], ["14:00", "Shutters"], ["18:00", "A walk or a massage"], ["20:00", "Dinner at one table"]] })]],
      ["House", "/house", () => [intro.picture("House", "Eight rooms,\nno television", "Lime walls, linen sheets, a pool the colour of tea.", "Courtyard with a fig tree"), part.mosaic({ pics: ["Linen bed by a window", "Pool with one leaf", "Bread on a board", "Corridor of arches", "Dog on warm stone"] })]],
      ["Come", "/come", () => [part.tiers({ l: "Come", h: "Four weeks\na year", items: [["Shared room", "€980", "a week", ["All food", "All walks"]], ["Your own room", "€1,380", "a week", ["All food", "All walks", "One massage"], true]], b: ["Ask for a week", `mailto:${MAIL}`] }), part.facts(["March", "May", "September", "November"], { bg: "swatch:fog" })]],
    ],
  }),
);

const museum = template(
  {
    id: "museum",
    name: "Odds & Ends",
    kind: "Museum",
    hint: "A split first screen with a strange object, cobalt on chalk, tours, hours and wit.",
    theme: palette("Odds & Ends", ["#f2f3ee", "#dfe2d8", "#161a2b", "#575c70", "#2440c4", "#ffffff", "#161a2b", "#f2f3ee"], ["Syne", "Inter"], { size: 16, extra: { cobalt: "#8fa2f2", mustard: "#e3bf4d", brick: "#d98368" } }),
    look: { weight: 700, label: "mono", move: "fade", picture: "unzoom", button: 0, tones: ["swatch:mustard", "swatch:cobalt", "swatch:brick"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Open today", "10 to 18"], ["Call", PHONE]], [["On now", "/now"], ["Things", "/things"], ["Schools", "/schools"]], ["Visit", "/visit"], { bg: "theme:dark" }),
    footer: () => foot.giant("Oddly", [["Open", "Tue to Sun\n10 to 18"], ["Where", "Herengracht 300\nAmsterdam"], ["Write", MAIL]], "© Odds & Ends", { bg: "swatch:mustard" }),
    pages: [
      ["Home", "/", () => [
        hero.split({ l: "Museum in Amsterdam", h: "Everything\nin here was\nonce normal", t: "Fourteen thousand objects nobody thought to keep. We did.", b: ["What's on", "/now"], b2: ["Plan a visit", "/visit"], pics: ["Orange telephone on a blue plinth"] }),
        part.feature({ l: "On now", h: "The queue", pic: "Row of worn shoes on a line", items: [["What", "Four hundred years of waiting"], ["Until", "6 June"], ["Where", "Second floor"], ["Warning", "There's a queue"]], b: ["Read more", "/now"], bg: "theme:surface" }),
        part.slider({ h: "Thing of\nthe week", pics: ["Egg slicer, 1931", "Bus ticket, 1974", "Key without a lock", "Half a comb", "Remote control, unknown"] }),
        part.stats([["14,000", "things"], ["1", "we can't explain"], ["€0", "under 18"]], { size: 84 }),
      ]],
      ["On now", "/now", () => [intro.plain("On now", "Three shows", "One's closing, one's new, one never ends."), part.listing({ items: [["The Queue", "Four hundred years of standing behind someone.", "Until 6 June", ["Visit", "/visit"]], ["Lost Property", "Everything left on trams since 1950.", "New", ["Visit", "/visit"]], ["Drawers", "Open any of the 900. Please close them.", "Always", ["Visit", "/visit"]]] })]],
      ["Things", "/things", () => [intro.beside("Things", "A few of the\n14,000", "Each one has a card. Each card has a mistake somewhere."), part.grid({ items: [["Egg slicer", "Gift of Mrs. de Boer", "1931"], ["Bus ticket", "Line 7, never used", "1974"], ["Half a comb", "Looking for the rest", "1908"], ["Unknown", "Ideas welcome", "?"]], cols: 4, tall: 6 })]],
      ["Schools", "/schools", () => [intro.center("Schools", "Please touch", "On Wednesdays, with gloves."), part.steps({ h: "A class visit", items: [["Guess", "What is it?"], ["Hold", "Carefully."], ["Draw", "Badly is fine."], ["Leave one", "For the future."]] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Come and\npoke about", address: "Herengracht, Amsterdam, Netherlands", t: "€14, or bring us an object and tell us its story. We might let you in for that.", b: ["Write to us", `mailto:${MAIL}`] })]],
    ],
  }),
);

const lights = template(
  {
    id: "light-festival",
    name: "After Dark",
    kind: "Light festival",
    hint: "Tall pictures like a skyline at night, violet and amber glow, a map of one walk.",
    theme: palette("After Dark", ["#120c24", "#1f1639", "#f5efff", "#aba0c8", "#ffb45c", "#120c24", "#0a0616", "#f5efff"], ["Outfit", "Outfit"], { size: 17, radius: 18, extra: { violet: "#6a45c4", ember: "#b8582f", glow: "#c74a8e" } }),
    look: { weight: 600, label: "dot", move: "blur", picture: "slowzoom", headline: "letters", button: 99, corner: 18, tones: ["swatch:violet", "swatch:ember", "swatch:glow"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Lights", "/lights"], ["Walk", "/walk"], ["Info", "/info"]], ["Plan a night", "/walk"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("Glow", [["When", "26 Nov to 12 Dec\n17 to 23"], ["Where", "Old town, Bergen"], ["Write", MAIL]], "© After Dark", { bg: "swatch:violet" }),
    pages: [
      ["Home", "/", () => [
        hero.skyline({ l: "Bergen, 26 November to 12 December", h: "It gets dark\nat four. Good", t: "Thirty-one artworks made of light, on one walk through the old town. Free, every night.", b: ["See the lights", "/lights"], pics: ["Alley filled with violet light", "Glowing whale over a harbour", "Child touching a lit wall", "Church with amber windows"] }),
        part.statement({ l: "Why", h: "Winter's long up here. You can complain about it, or you can plug something in.", bg: "swatch:ember" }),
        part.grid({ h: "Start with\nthese", items: [["Whale", "Breathes when you do", "Harbour"], ["Nine Lamps", "They know you're there", "Stairs"], ["Your Shadow, Later", "Wait ten seconds", "Tunnel"]], cols: 3, tall: 7 }),
        part.stats([["31", "artworks"], ["3.4 km", "on foot"], ["€0", "all of it"]]),
      ]],
      ["Lights", "/lights", () => [intro.plain("Lights", "Thirty-one", "Best seen with gloves on."), part.rows({ items: [["Whale", "Ingrid Moe, steel and breath", "Harbour"], ["Nine Lamps", "Studio Halb, old street lamps", "Stairs"], ["Your Shadow, Later", "Kofi Mann, one projector", "Tunnel"], ["Snow Radio", "Aya Lund, 200 bulbs", "Park"]], href: "/walk" }), part.wide("Harbour full of reflected colour", 10)]],
      ["Walk", "/walk", () => [intro.beside("Walk", "One loop", "About ninety minutes, or three hours with hot chocolate."), part.timeline({ h: "The route", items: [["Start", "The harbour", "Say hello to the whale."], ["20 min", "The stairs", "Ninety-one of them. There's a lift."], ["50 min", "The tunnel", "Wait for yourself."], ["90 min", "The park", "Cocoa, fire, radio."]] })]],
      ["Info", "/info", () => [part.faq({ l: "Info", h: "Wrap up", items: [["Do I need a ticket?", "No. Just come."], ["What if it snows?", "Even better."], ["Can wheelchairs do the walk?", "Yes, all of it. Ask for the flat route."], ["When's it quietest?", "Monday to Wednesday, after nine."]] }), part.nudge({ h: "Want to help?", t: "We need sixty people who can carry cables and smile.", b: ["Volunteer", `mailto:${MAIL}`], bg: "swatch:ember" })]],
    ],
  }),
);

const gala = template(
  {
    id: "charity-gala",
    name: "One Good Night",
    kind: "Charity evening",
    hint: "Facts beside a warm headline, evergreen and gold, where every number is somebody helped.",
    theme: palette("One Good Night", ["#fbf7ee", "#ebe3cf", "#123028", "#556b62", "#17604a", "#ffffff", "#123028", "#fbf7ee"], ["DM Serif Display", "DM Sans"], { size: 17, radius: 16, extra: { gold: "#dfb963", pine: "#7fae98", rose: "#e8b9a6" } }),
    look: { weight: 400, label: "dash", move: "rise", picture: "unzoom", button: 99, corner: 16, tones: ["swatch:gold", "swatch:pine", "swatch:rose"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Evening", "/evening"], ["Where it goes", "/impact"], ["Tables", "/tables"]], ["Give", "/give"], {}),
    footer: () => foot.invite("Come. Eat.\nGive a little", ["Reserve a table", "/tables"], [["When", "Saturday\n20 November"], ["Where", "Winter Garden\nCopenhagen"], ["Write", MAIL]], "© One Good Night", { bg: "swatch:gold" }),
    pages: [
      ["Home", "/", () => [
        hero.facts({ l: "20 November, Copenhagen", h: "Dress up.\nPay for\nsomeone's\nwinter", t: "One dinner a year. Every krone goes to people who'd otherwise sleep outside.", b: ["Reserve a table", "/tables"], b2: ["Where it goes", "/impact"], facts: [["412", "warm beds last winter"], ["100%", "of your ticket"], ["11", "years running"], ["1", "terrible raffle"]], pics: ["Long candlelit table with guests", "Hands holding a mug"] }),
        part.split({ l: "Last year", h: "This is\nOskar's key", t: "He got it in January. He sent us a photo of it, and then one of his curtains.", b: ["What we did", "/impact"], pic: "Hand holding a single key", bg: "theme:surface", flip: true }),
        part.stats([["2.1 M", "kroner last year"], ["38", "new front doors"], ["0", "spent on flowers"]]),
        part.quote({ h: "“I've never enjoyed losing a raffle so much.”", who: "Guest, table nine" }),
      ]],
      ["Evening", "/evening", () => [intro.plain("Evening", "How it\ngoes", "Black tie, or your best jumper."), part.timeline({ h: "From six\nto late", items: [["18:00", "Bubbles", "In the palm house."], ["19:00", "Dinner", "Five cooks give their Saturday."], ["21:00", "The raffle", "First prize is a goose. A live one."], ["22:00", "Dancing", "Until the goose complains."]] })]],
      ["Where it goes", "/impact", () => [intro.beside("Where it goes", "Every\nkrone", "The hall, the food and the band are gifts. So the money stays money."), part.specs({ h: "Last year", items: [["Beds", "412 people, 151 nights"], ["Front doors", "38 flats"], ["Dentist", "Tuesdays, for anyone"], ["Office costs", "Paid by three quiet companies"]] }), part.wide("Bunk room with folded blankets", 9)]],
      ["Tables", "/tables", () => [intro.center("Tables", "Sit with us", "Come alone and we'll seat you well."), part.tiers({ items: [["One chair", "€180", "a person", ["Dinner and dancing", "One warm week for someone"]], ["A table", "€1,700", "ten people", ["Dinner and dancing", "A bed for a whole winter"], true], ["From afar", "€50", "a gift", ["Stay home", "Still count"]]], b: ["Reserve", `mailto:${MAIL}`] })]],
      ["Give", "/give", () => [part.invite({ h: "Can't come? Still can", t: "Fifty euros is a warm week.", b: ["Give by email", `mailto:${MAIL}`], bg: "theme:accent" })]],
    ],
  }),
);

const market = template(
  {
    id: "christmas-market",
    name: "Cinnamon Lane",
    kind: "Christmas market",
    hint: "Collage of close-ups, cranberry and cream, a notice bar on top, stalls and opening times.",
    theme: palette("Cinnamon Lane", ["#fdf6ec", "#f4e3cd", "#3b1216", "#7a5350", "#a3212e", "#ffffff", "#3b1216", "#fdf6ec"], ["Fraunces", "Work Sans"], { size: 17, radius: 20, extra: { berry: "#d9757c", pine: "#8fae90", ginger: "#e2a868" } }),
    look: { weight: 600, label: "tag", move: "fade", picture: "slowzoom", button: 99, corner: 20, tones: ["swatch:ginger", "swatch:pine", "swatch:berry"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => [nav.notice("Open from 27 November, every day until 23 December", "theme:accent"), nav.bar([["Stalls", "/stalls"], ["Evenings", "/evenings"], ["Families", "/family"]], ["Visit", "/visit"], {})],
    footer: () => foot.giant("Mmm", [["Open", "27 Nov to 23 Dec\n11 to 21"], ["Where", "Cathedral Square\nStrasbourg"], ["Write", MAIL]], "© Cinnamon Lane", { bg: "swatch:ginger" }),
    pages: [
      ["Home", "/", () => [
        hero.collage({ l: "Strasbourg, until 23 December", h: "Smells like\nyou're seven\nagain", t: "Sixty wooden stalls, no plastic, no pop songs. We checked every one of them.", b: ["See the stalls", "/stalls"], b2: ["When to come", "/visit"], pics: ["Gingerbread hearts on ribbons", "Steaming mug in mittens", "Wooden stars on a string"] }),
        part.cards({ h: "Three things\nto do first", items: [["Stall 8", "Hot apple", "With or without."], ["Stall 21", "Wooden birds", "Carved while you wait."], ["Stall 44", "Fried dough", "Sugar on your coat till March."]], fills: ["swatch:pine", "swatch:ginger", "swatch:berry"], tall: 5 }),
        part.stats([["60", "stalls"], ["0", "plastic"], ["1", "choir a night"]]),
        part.quote({ h: "“We came for ten minutes and bought a sheep.”", who: "Wooden, luckily", bg: "theme:surface" }),
      ]],
      ["Stalls", "/stalls", () => [intro.plain("Stalls", "Made by\nthe seller", "That's the only rule for getting a stall."), part.grid({ items: [["Hugo's birds", "Lime wood, one knife", "Stall 21"], ["Candle sisters", "Beeswax, no perfume", "Stall 30"], ["Fried dough", "You'll smell it", "Stall 44"], ["Wool", "From sheep called Yvette", "Stall 12"], ["Glass", "Blown on the spot", "Stall 50"], ["Hot apple", "Since 1988", "Stall 8"]], cols: 3, tall: 5 })]],
      ["Evenings", "/evenings", () => [intro.beside("Evenings", "One choir\na night", "At seven, on the cathedral steps. Bring a scarf."), part.specs({ h: "This week", items: [["Monday", "The bakers' choir"], ["Wednesday", "Four trombones"], ["Friday", "Everyone. Song sheets provided"], ["Sunday", "Children, loud and proud"]] })]],
      ["Families", "/family", () => [intro.center("Families", "Small hands", "Mornings are calm. Evenings are magic."), part.columns({ items: [["Star workshop", "Saw, sand, glue. Free, 11 to 15."], ["Lost children", "They wait at stall 1, with cocoa."], ["Pushchairs", "Come before four."]], numbers: true })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Follow the\ncinnamon", address: "Place de la Cathedrale, Strasbourg, France", t: "Tuesday mornings are quiet. Saturdays at six are not. Come by tram.", b: ["Write to us", `mailto:${MAIL}`] })]],
    ],
  }),
);

const tournament = template(
  {
    id: "sports-tournament",
    name: "Cup of Dust",
    kind: "Sports tournament",
    hint: "One line across the top and a wide action picture, clay and turquoise, matches and teams.",
    theme: palette("Cup of Dust", ["#f6e9dc", "#ead2bb", "#2b1a12", "#6d5344", "#0b6b6b", "#ffffff", "#2b1a12", "#f6e9dc"], ["Barlow Condensed", "Inter"], { size: 17, extra: { clay: "#d9895c", teal: "#6fc0b8", chalk: "#f3dfa6" } }),
    look: { weight: 700, caps: true, label: "dash", move: "slide", picture: "hoverzoom", button: 0, tones: ["swatch:clay", "swatch:teal", "swatch:chalk"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Matches", "/matches"], ["Teams", "/teams"], ["Rules", "/rules"]], ["Enter a team", "/enter"], { pin: true }),
    footer: () => foot.giant("One more", [["When", "10 to 12 September"], ["Where", "The dry field\nSeville"], ["Write", MAIL]], "© Cup of Dust", { bg: "swatch:clay" }),
    pages: [
      ["Home", "/", () => [
        hero.poster({ l: "Five-a-side, 10 to 12 September", h: "No grass, no mercy", t: "Thirty-two amateur teams, one dusty field and a trophy made from a teapot.", b: ["Enter a team", "/enter"], pics: ["Player sliding in a cloud of orange dust"], height: 11 }),
        part.stats([["32", "teams"], ["63", "matches"], ["1", "teapot"]], { size: 150 }),
        part.rows({ h: "Last year's\nfinal four", items: [["The Bakers", "Up since four, still quick", "Winners"], ["Real Sofa", "Better than they look", "2nd"], ["Nurses United", "Fouls treated on the spot", "3rd"], ["FC Tuesday", "Came on a Friday", "4th"]], href: "/teams" }),
        part.split({ l: "The teapot", h: "It still\npours", t: "Won by the Bakers three times. They make tea in it at half-time, just to annoy people.", b: ["The rules", "/rules"], pic: "Dented silver teapot on a wall", bg: "theme:dark", edge: true, height: 10 }),
        part.quote({ h: "“I'm forty-six. I scored. I've told everyone.”", who: "Paco, Real Sofa" }),
      ]],
      ["Matches", "/matches", () => [intro.plain("Matches", "Three days", "Twenty minutes each, no extra time, we've got jobs."), part.tabs({ h: "Fixtures", items: [["Friday", "Groups A to D, from 17:00.\nThe Bakers open."], ["Saturday", "Groups E to H, from 9:00.\nLast sixteen at dusk."], ["Sunday", "Quarters 10:00, semis 13:00.\nThe final at 18:00, then dinner."]] })]],
      ["Teams", "/teams", () => [intro.beside("Teams", "Thirty-two\ngreat names", "And some football."), part.grid({ items: [["The Bakers", "Three teapots", "Group A"], ["Real Sofa", "Zero training", "Group B"], ["Nurses United", "Fast, kind, ruthless", "Group C"]], cols: 3, tall: 7 })]],
      ["Rules", "/rules", () => [part.faq({ l: "Rules", h: "Be nice,\nrun hard", items: [["Who can play?", "Anyone over 16 who isn't paid for it."], ["How many players?", "Five on, three off, as many fans as you like."], ["Mixed teams?", "Always. At least two of each on the field."], ["What if we argue?", "The referee's a primary school teacher. Good luck."]] })]],
      ["Enter", "/enter", () => [part.contact({ l: "Enter", h: "Got five\nfriends?", t: "€120 a team, with shirts, water and Sunday dinner. Nine places left.", b: ["Enter a team", `mailto:${MAIL}`], cols: [["Until", "1 August"], ["Call", PHONE], ["Where", "The dry field\nSeville"]] })]],
    ],
  }),
);

/** 22 event templates; each opens with a different first screen. */
export const TEMPLATES: SiteTemplate[] = [conference, festival, wedding, planner, marathon, filmfest, foodfest, theatre, artfair, bookfair, nightclub, jazz, comedy, venue, kids, hackathon, retreat, museum, lights, gala, market, tournament];
