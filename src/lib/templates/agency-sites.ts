import { agency } from "./agency";
import { palette, template } from "./design";
import { film } from "./film";
import type { SiteTemplate } from "./kit";

const MAIL = "hello@example.com";
const PHONE = "+00 000 000 000";

const branding = template(
  {
    id: "branding-studio",
    name: "Loudhouse",
    kind: "Branding studio",
    hint: "The name fills the page in tomato on pale pink, then cases as wide as the screen.",
    theme: palette("Loudhouse", ["#ffe9e4", "#ffd3c9", "#2a0f0b", "#734c45", "#d3301a", "#ffffff", "#2a0f0b", "#ffe9e4"], ["Archivo", "Inter"], { size: 16, extra: { tomato: "#ff5a3d", cobalt: "#3d56e0", butter: "#ffdc73" } }),
    look: { weight: 900, label: "mono", move: "slide", picture: "wipe", button: 0, tones: ["swatch:tomato", "swatch:cobalt", "swatch:butter"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Work", "/work"], ["Services", "/services"], ["People", "/people"]], ["Talk", "/contact"]),
    footer: () => foot.giant("Say it louder", [["Studio", "Rua Augusta 120\nLisbon"], ["New business", MAIL], ["Follow", "Instagram\nLinkedIn"]], "© Loudhouse", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.wordmark({ l: "Branding studio", word: "Loudhouse", h: "Brands that\ndon't whisper", t: "Names, logos, voices and everything after. For companies that would rather be loved by some than ignored by all.", b: ["See the work", "/work"], pics: ["Giant tomato on a pink plinth"] }),
        part.project({ name: "Bonk", line: "Bicycle helmets nobody's ashamed to wear. Name, logo, 14 stickers.", pic: "Red helmet on a cobalt background", go: ["All work", "/work"], height: 10 }),
        part.project({ name: "Oma's Bank", line: "A bank that writes letters like a grandmother. Deposits doubled.", pic: "Handwritten letter on yellow", go: ["All work", "/work"], flip: true, height: 10 }),
        part.strip(["Name", "Logo", "Voice", "Noise"], { bg: "swatch:butter", size: 90 }),
        part.columns({ h: "What we\nbelieve", items: [["Taste is a decision", "Someone has to make it. We'd like it to be you."], ["Three ideas", "Not thirty. And we'll tell you which one's right."], ["Rules you'll use", "Nine pages. The last one's a joke."]], numbers: true }),
      ]],
      ["Work", "/work", () => [intro.plain("Work", "Eleven\nnoises", "Here are four of them.", { max: 230 }), part.project({ name: "Bonk", line: "Helmets. 40% more heads.", pic: "Row of coloured helmets", go: ["Talk to us", "/contact"] }), part.project({ name: "Oma's Bank", line: "Savings with manners.", pic: "Bank branch with a knitted sign", go: ["Talk to us", "/contact"], flip: true }), part.project({ name: "Grit", line: "Mustard. It's in the name.", pic: "Mustard jar, close", go: ["Talk to us", "/contact"] }), part.project({ name: "Nightbus", line: "A radio station for people who are still up.", pic: "Poster on a bus shelter at night", go: ["Talk to us", "/contact"], flip: true })]],
      ["Services", "/services", () => [intro.beside("Services", "What you\nget", "Fixed price, eight to twelve weeks."), part.specs({ h: "The menu", items: [["Name", "Six candidates, one winner, checked by lawyers"], ["Look", "Logo, colours, type, motion"], ["Voice", "How you write, and how you don't"], ["Launch", "Site, posters, the first ten posts"]] }), part.tiers({ items: [["Name only", "€9,000", "3 weeks", ["Research", "Six names", "Legal check"]], ["The brand", "€34,000", "10 weeks", ["Look and voice", "Rules", "Templates"], true], ["All of it", "€58,000", "14 weeks", ["Name, brand, site", "Launch campaign"]]], b: ["Talk", "/contact"], bg: "theme:surface" })]],
      ["People", "/people", () => [intro.center("People", "Nine loud\nintroverts", "One of us barks. She's a terrier."), part.team({ items: [["Inês Matos", "Creative direction"], ["Theo Lang", "Strategy"], ["Nkechi Obi", "Words"], ["Biscuit", "Terrier"]] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Who should\nhear you?", t: "Tell us in one sentence. If it takes three, that's what we'll fix first.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Studio", "Rua Augusta 120\nLisbon"], ["Call", PHONE], ["Free from", "September"]] })]],
    ],
  }),
);

const advertising = template(
  {
    id: "ad-agency",
    name: "Third Rail",
    kind: "Advertising agency",
    hint: "Black and electric lime with lines running across, campaigns told in one sentence each.",
    theme: palette("Third Rail", ["#0f0f10", "#1d1d1f", "#f4f4ee", "#a8a8a2", "#d4ff3a", "#0f0f10", "#050505", "#f4f4ee"], ["Bebas Neue", "Inter"], { size: 16, extra: { lime: "#d4ff3a", violet: "#7f5cff", ash: "#55555a" } }),
    look: { weight: 400, caps: true, label: "tag", move: "slide", picture: "hoverzoom", button: 0, tones: ["swatch:violet", "swatch:ash", "swatch:lime"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Campaigns", "/campaigns"], ["How", "/how"]], ["Brief us", "/brief"], { pin: true }),
    footer: () => foot.giant("Mind the gap", [["Agency", "Torstrasse 200\nBerlin"], ["Briefs", MAIL], ["Awards", "In the kitchen,\nholding spoons"]], "© Third Rail", { bg: "swatch:violet" }),
    pages: [
      ["Home", "/", () => [
        hero.ticker({ l: "Advertising agency", h: "Ads people\nsteal", t: "Off walls, off screens, off each other. That's the only award we count.", b: ["See campaigns", "/campaigns"], words: ["Posters", "Film", "Radio", "Trouble"], size: 220, pics: ["Empty frame on a brick wall", "Woman laughing at a bus stop", "Radio in a bathtub"], max: 230 }),
        part.rows({ h: "In one sentence", items: [["Milk that's late", "A dairy apologised on 900 posters", "+22%"], ["Don't call us", "A phone company told people to visit", "+31%"], ["The quiet ad", "Thirty seconds of silence, prime time", "+18%"]], href: "/campaigns" }),
        part.statement({ l: "Position", h: "Nobody wakes up hoping to see an ad. We begin with that, and work very hard.", fill: true, max: 92 }),
        part.wall({ pics: ["Poster torn at one corner", "Film set with a cow", "Neon arrow pointing nowhere", "Billboard in a field", "Sticker on a lamp post", "Crowd filming a wall"], edge: true }),
        part.quote({ h: "“They talked us out of the first idea. It was ours.”", who: "Marketing director, dairy", bg: "swatch:ash" }),
      ]],
      ["Campaigns", "/campaigns", () => [intro.plain("Campaigns", "Stolen\nlately", "By count, not by jury.", { max: 260 }), part.project({ name: "Milk that's late", line: "900 apologies, one per street. The dairy sold out for a week.", pic: "Poster with one line of text and a milk bottle", go: ["Brief us", "/brief"] }), part.project({ name: "The quiet ad", line: "Thirty seconds of nothing for a headphone brand. People turned the volume up.", pic: "Family staring at a silent television", go: ["Brief us", "/brief"], flip: true })]],
      ["How", "/how", () => [intro.center("How", "Four weeks,\none idea", "We only show you what we'd bet on."), part.steps({ h: "The line", items: [["Dig", "Talk to people who don't like you."], ["Write", "Two hundred lines on a wall."], ["Kill", "One hundred and ninety-nine of them."], ["Make", "Fast, and slightly nervous."]] }), part.stats([["23", "people"], ["1", "idea per campaign"], ["4", "clients at a time"]])]],
      ["Brief us", "/brief", () => [part.contact({ l: "Brief", h: "What's the\nproblem?", t: "Not the solution, please. The problem. One page is great, one line is better.", b: ["Send the brief", `mailto:${MAIL}`], cols: [["Agency", "Torstrasse 200\nBerlin"], ["Call", PHONE], ["Answer", "Within two days,\nalso if it's no"]] })]],
    ],
  }),
);

const pr = template(
  {
    id: "pr-agency",
    name: "Off the Record",
    kind: "PR agency",
    hint: "Newsprint and ink, opening on a quote, set like a paper with headlines that land.",
    theme: palette("Off the Record", ["#f6f3ea", "#e8e3d3", "#191816", "#625e54", "#a3241b", "#ffffff", "#191816", "#f6f3ea"], ["Playfair Display", "IBM Plex Sans"], { size: 16, extra: { newsprint: "#d8d2bf", ink: "#4b4d52", pinkpaper: "#f0cdb6" } }),
    look: { weight: 700, label: "caps", move: "fade", picture: "tone", button: 0, tones: ["swatch:newsprint", "swatch:ink", "swatch:pinkpaper"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Stories", "/stories"], ["Services", "/services"], ["Contact", "/contact"]], { size: 52 }),
    footer: () => foot.giant("No comment", [["Office", "Fleet Lane 11\nLondon"], ["Press desk", `${PHONE}\nday and night`], ["Write", MAIL]], "© Off the Record", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.quote({ l: "Public relations", h: "If you want it in the paper, make it worth reading. That's the whole trade.", who: "Harriet Boyle, founder, former night editor", t: "We used to be journalists. Now we tell companies what journalists really think.", b: ["Read our stories", "/stories"], b2: ["What we do", "/services"], pics: ["Portrait of Harriet with a newspaper"], max: 64 }),
        part.stats([["214", "front pages"], ["6 h", "to calm a storm"], ["0", "exclamation marks"]]),
        part.listing({ h: "This month's\nstories", go: ["All stories →", "/stories"], items: [["A shoemaker, aged 91", "One letter to one reporter became a queue around the block.", "Culture", ["Read", "/stories"]], ["The recall that went well", "We said sorry on a Sunday. By Tuesday it was over.", "Business", ["Read", "/stories"]], ["Potatoes on the news", "Eleven minutes. On potatoes.", "Food", ["Read", "/stories"]]] }),
        part.columns({ h: "House style", items: [["Short", "Four lines, then the phone number."], ["True", "If it isn't, we won't send it."], ["Rare", "We don't write unless there's news."]], bg: "theme:surface" }),
      ]],
      ["Stories", "/stories", () => [intro.plain("Stories", "Printed", "Every one of these began with a phone call."), part.project({ name: "A shoemaker, aged 91", line: "He asked for nothing. We asked for one good photo.", pic: "Old hands stitching a shoe", go: ["Your story?", "/contact"] }), part.project({ name: "Potatoes on the news", line: "A farmer, a drone and very unusual fields.", pic: "Potato field from above in stripes", go: ["Your story?", "/contact"], flip: true })]],
      ["Services", "/services", () => [intro.beside("Services", "On a good day,\non a bad day", "Monthly, no minimum term. Good relations don't need a contract."), part.tabs({ h: "Today is...", items: [["A good day", "You've made something and nobody knows.\nWe find the story, the angle and the right five people."], ["A normal day", "Interviews, speeches, questions you hoped nobody would ask.\nWe practise until it's boring."], ["A bad day", "Call. We'll be there in an hour with coffee.\nFirst facts, then sorry, then silence."]], pills: true }), part.wide("Printing press at full speed, blurred", 8)]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Between us:\nwhat's going\non?", t: "Everything you tell us stays here, whether we end up working together or not.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Fleet Lane 11\nLondon"], ["Crisis line", PHONE], ["Journalists", "Always welcome,\nthere's cake"]] })]],
    ],
  }),
);

const webstudio = template(
  {
    id: "web-studio",
    name: "Hover State",
    kind: "Web design studio",
    hint: "Grid lines, periwinkle and a big list of launches, precise and playful in small details.",
    theme: palette("Hover State", ["#f2f3fd", "#dfe2fb", "#15163a", "#55577d", "#3b3fe0", "#ffffff", "#15163a", "#f2f3fd"], ["Space Grotesk", "Inter"], { size: 16, radius: 12, extra: { peri: "#a5abf8", mint: "#a8ecd0", apricot: "#ffc79c" } }),
    look: { weight: 600, label: "mono", move: "rise", picture: "unzoom", headline: "typewriter", button: 10, corner: 12, tones: ["swatch:peri", "swatch:mint", "swatch:apricot"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Launches", "/launches"], ["Process", "/process"], ["Prices", "/prices"]], ["Start", "/start"], { pin: true }),
    footer: () => foot.invite("Got a slow,\nsad site?", ["Start", "/start"], [["Studio", "Karlín 14\nPrague"], ["Write", MAIL], ["Hours", "9 to 17,\nfour days a week"]], "© Hover State. This page weighs 214 KB.", { bg: "swatch:peri" }),
    pages: [
      ["Home", "/", () => [
        hero.index({ l: "Web design studio", h: "Recently launched", t: "Six people who design and build websites that load before you've finished blinking.", items: [["Nordlys", "Ferry tickets in three taps", "2025"], ["Museum of Salt", "A site you can scroll through by taste", "2025"], ["Fold", "Shop for paper planes", "2024"], ["Dr. Weiss", "A clinic without a cookie wall", "2024"]], href: "/launches", max: 120 }),
        part.bento({ h: "How we build", items: [["0.8 s", "Fast", "On an old phone, on a train."], ["AA", "Clear", "For all."], ["1", "Team", "One table."], ["∞", "Yours", "You edit it. You own it. No lock-in."]], pic: "Screen with a page made of paper", fills: ["swatch:mint", "swatch:apricot", "theme:surface", "swatch:peri"] }),
        part.project({ name: "Museum of Salt", line: "Visitors spend seven minutes on it. Then they buy a ticket.", pic: "Salt crystals on a blue screen", go: ["Launches", "/launches"] }),
        part.quote({ h: "“Our support calls halved. Janet's learning Spanish.”", who: "Nordlys Ferries" }),
      ]],
      ["Launches", "/launches", () => [intro.plain("Launches", "Out in the\nworld", "All still online, which we're proud of."), part.grid({ items: [["Nordlys", "Ferries", "2025"], ["Museum of Salt", "Culture", "2025"], ["Fold", "Shop", "2024"], ["Dr. Weiss", "Health", "2024"], ["Ovum", "Eggs, artisanal", "2023"], ["Tramline", "City transport", "2023"]], cols: 3, tall: 6 })]],
      ["Process", "/process", () => [intro.beside("Process", "Seven weeks,\nno mystery", "You see it in the browser from week two."), part.timeline({ h: "The weeks", items: [["Week 1", "Listen", "We read your emails from customers. All of them."], ["Weeks 2 and 3", "Sketch", "In the browser, with real words."], ["Weeks 4 to 6", "Build", "A new link every Friday."], ["Week 7", "Launch", "On a Tuesday. Never on a Friday."]] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Real\nnumbers", "Because you were going to ask."), part.tiers({ items: [["One pager", "€4,900", "2 weeks", ["One strong page", "Words included"]], ["Website", "€16,500", "7 weeks", ["Up to 12 pages", "You edit everything", "A year of care"], true], ["Shop", "€29,000", "10 weeks", ["Payments and stock", "Training"]]], b: ["Start", "/start"] }), part.faq({ h: "Also asked", items: [["Do you do logos?", "No, but we know three people who do it beautifully."], ["Who writes the text?", "We do, with you. It's half of the design."], ["What happens after launch?", "A month of small fixes, then care from €140 a month if you like."]] })]],
      ["Start", "/start", () => [part.contact({ l: "Start", h: "Paste your\nlink", t: "Send us the site you've got and one thing you hate about it. We'll reply with a short video.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Next start", "First week of March"], ["Call", PHONE], ["Studio", "Karlín 14\nPrague"]] })]],
    ],
  }),
);

const production = template(
  {
    id: "photo-production",
    name: "Daylight Dept.",
    kind: "Photo and set production",
    hint: "A tiled wall of shots right away, studio white with hot colour paper, crew and rental list.",
    theme: palette("Daylight Dept.", ["#fafafa", "#ececec", "#161616", "#5f5f5f", "#d42462", "#ffffff", "#161616", "#fafafa"], ["Syne", "Inter"], { size: 16, extra: { paper: "#ffa8c2", sky: "#9ccbf5", sun: "#ffd95e" } }),
    look: { weight: 700, label: "dash", move: "fade", picture: "unzoom", button: 0, tones: ["swatch:paper", "swatch:sun", "swatch:sky"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Shoots", "/shoots"], ["Studios", "/studios"], ["Crew", "/crew"]], ["Call sheet", "/contact"]),
    footer: () => foot.giant("That's lunch", [["Studios", "Noordkaai 5\nAntwerp"], ["Bookings", PHONE], ["Write", MAIL]], "© Daylight Dept.", { bg: "swatch:sun" }),
    pages: [
      ["Home", "/", () => [
        hero.wall({ l: "Photo and set production", h: "We'll find\nthe goat", t: "Studios, sets, crews, permits, and animals that take direction.", b: ["See shoots", "/shoots"], pics: ["Goat on pink paper", "Set builder with a ladder", "Model jumping on a trampoline", "Table of fake fruit", "Lamp behind a silk screen"], max: 110 }),
        part.facts(["Three daylight studios", "Set workshop next door", "Lunch at one, always", "Goat on call"], { bg: "swatch:sun" }),
        part.steps({ h: "From mood board\nto wrap", items: [["Send it", "Even if it's a napkin."], ["Budget", "In two days, line by line."], ["Build", "Paint, foam, forty chairs."], ["Shoot", "We worry, you look."]] }),
        part.split({ l: "Set workshop", h: "Yes, it's\nfoam", t: "Our carpenters have built a kitchen for a giant, a dentist for dolls and the moon, twice.", pic: "Half-painted moon in a workshop", bg: "swatch:sky", b: ["The studios", "/studios"] }),
        part.quotes({ items: [["They had a second goat. Just in case.", "Art director, Paris"], ["The only shoot I've ever left early.", "Photographer"], ["Lunch. I still think about lunch.", "Everyone"]] }),
      ]],
      ["Shoots", "/shoots", () => [intro.plain("Shoots", "In the can", "Client names on request, goat names freely."), part.mosaic({ pics: ["Giant spoon in a tiny kitchen", "Trainers in jelly", "Watch on a snail", "Perfume in snow", "Forty people in yellow"] }), part.slider({ h: "Behind it", pics: ["Crew holding up a wall", "Rain machine", "Hairdresser on a ladder"] })]],
      ["Studios", "/studios", () => [intro.beside("Studios", "Three rooms\nof light", "North light, black-out in forty seconds, floors you can drive on."), part.listing({ items: [["Studio 1", "340 m² with an infinity cove. A van fits.", "€890 a day", ["Book", `mailto:${MAIL}`]], ["Studio 2", "160 m², windows on two sides.", "€520 a day", ["Book", `mailto:${MAIL}`]], ["Kitchen", "Everything works, also the oven.", "€480 a day", ["Book", `mailto:${MAIL}`]]] })]],
      ["Crew", "/crew", () => [intro.center("Crew", "Calm people", "It's the only thing we test for."), part.team({ items: [["Fien", "Producer, never runs"], ["Moussa", "Sets"], ["Katja", "Casting, animals"], ["Bert", "Lunch"]] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Call sheet", h: "When do\nwe shoot?", t: "Dates, idea, budget if you've got one. We'll call you back the same day.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Studios", "Noordkaai 5\nAntwerp"], ["Bookings", PHONE], ["Loading", "Big door, blue"]] })]],
    ],
  }),
);

const animation = template(
  {
    id: "animation-studio",
    name: "Wobble",
    kind: "Animation studio",
    hint: "Round, bouncy and bright with characters scattered around the title and a daft sense of humour.",
    theme: palette("Wobble", ["#eafaff", "#cdf0fb", "#122345", "#4c5c7d", "#5b32d6", "#ffffff", "#122345", "#eafaff"], ["Bricolage Grotesque", "Outfit"], { size: 18, radius: 34, extra: { bubble: "#ff8fc0", sun: "#ffd448", leaf: "#7ddc94", sky: "#7cc8ff" } }),
    look: { weight: 800, label: "dot", move: "rise", picture: "hoverzoom", button: 99, corner: 34, tones: ["swatch:bubble", "swatch:sun", "swatch:leaf", "swatch:sky"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Films", "/films"], ["The cast", "/cast"], ["Make one", "/make"]], ["Say hi", "/hi"], { pin: true }),
    footer: () => foot.giant("Boing", [["Studio", "Stokes Croft 60\nBristol"], ["Post", MAIL], ["Watch", "YouTube\nInstagram"]], "© Wobble", { bg: "swatch:bubble" }),
    pages: [
      ["Home", "/", () => [
        hero.scatter({ l: "Animation studio", h: "We make things\nmove that shouldn't", t: "Short films, titles and characters for people who still press replay.", b: ["Watch films", "/films"], pics: ["Potato with legs", "Worried cloud", "Lamp doing yoga", "Very small king", "Toast on a skateboard", "Whale in a teacup"], max: 116 }),
        part.cards({ h: "Three ways to\nwobble", items: [["2D", "Drawn", "Pencil, then pixels, then more pencil."], ["3D", "Squishy", "You'll want to touch it. Please don't."], ["Stop motion", "Slow", "Four seconds a day. We love it."]], fills: ["swatch:sky", "swatch:sun", "swatch:leaf"], tall: 5 }),
        part.stats([["24", "drawings a second"], ["9", "people"], ["1", "worried cloud"]]),
        part.quote({ h: "“My daughter has named her fish after your potato.”", who: "Viewer, by letter", bg: "swatch:sun" }),
      ]],
      ["Films", "/films", () => [intro.plain("Films", "Press play", "Short ones. You've got things to do."), part.project({ name: "Potato Walks Home", line: "Six minutes, no words, one hill. Shown at eleven festivals.", pic: "Potato looking up at a hill", go: ["Make one", "/make"] }), part.project({ name: "Weather with Feelings", line: "Titles for a kids' show. The cloud got its own series.", pic: "Cloud holding an umbrella", go: ["Make one", "/make"], flip: true })]],
      ["Characters", "/cast", () => [intro.center("Characters", "The cast", "Available for hire. Some of them have agents."), part.grid({ items: [["Spud", "Brave, starchy"], ["Nimbus", "Cries easily"], ["King Tim", "Eleven centimetres"], ["Lampy", "Flexible"]], cols: 4, tall: 6 })]],
      ["Make one", "/make", () => [intro.beside("Make one", "From scribble\nto screen", "A thirty-second film takes about eight weeks and costs from €14,000."), part.steps({ h: "The wobble\nway", items: [["Write", "One page, read out loud."], ["Draw", "You meet the character first."], ["Move", "Rough, then smooth."], ["Sound", "Mostly made with our mouths."]] })]],
      ["Hi", "/hi", () => [part.contact({ l: "Hi", h: "What should\nmove?", t: "Your logo, your product, your grandmother's recipe. Send it over.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Studio", "Stokes Croft 60\nBristol"], ["Call", PHONE], ["Biscuits", "On Thursdays"]], pic: "Animator's desk with clay figures" })]],
    ],
  }),
);

const social = template(
  {
    id: "social-agency",
    name: "Ninety Seconds",
    kind: "Social media agency",
    hint: "Phone-like tiles in hot orange and violet, short sentences and shorter meetings.",
    theme: palette("Ninety Seconds", ["#fff4ea", "#ffe0c7", "#26123a", "#675578", "#c4350c", "#ffffff", "#26123a", "#fff4ea"], ["Sora", "Figtree"], { size: 17, radius: 32, extra: { orange: "#ff8a4c", violet: "#b79bff", lemon: "#ffe066" } }),
    look: { weight: 800, label: "tag", move: "rise", picture: "unzoom", button: 99, corner: 32, tones: ["swatch:orange", "swatch:violet", "swatch:lemon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Hits", "/hits"], ["Plans", "/plans"], ["Us", "/us"]], ["DM us", "/dm"], { pin: true }),
    footer: () => foot.giant("Swipe up", [["Studio", "Carrer Pallars 85\nBarcelona"], ["DM", "Instagram\nTikTok"], ["Email, fine", MAIL]], "© Ninety Seconds", { bg: "swatch:violet" }),
    pages: [
      ["Home", "/", () => [
        hero.bento({ l: "Social media agency", h: "Stop the\nthumb", t: "We plan, film and post things people send to their friends.", b: ["See hits", "/hits"], fact: ["41 M", "views last month, for a cheese shop"], note: ["No dancing", "Unless you really want to. Do you?"], pics: ["Cheese pulled in slow motion", "Phone on a tripod in a kitchen", "Creator laughing at a take"], tiles: ["theme:accent", "swatch:violet", "swatch:lemon"], max: 150 }),
        part.rows({ h: "Recent hits", items: [["Cheese vs. gravity", "A shop in Girona, 12 seconds", "11 M"], ["The honest hotel", "One-star reviews, read by the owner", "8.2 M"], ["Socks, explained", "Someone's grandad", "6 M"]], href: "/hits" }),
        part.columns({ h: "The rules", items: [["First second", "If it's boring, there's no second one."], ["Real people", "Your baker is better than any actor."], ["Every week", "Not every day. We've got lives."]], numbers: true, bg: "swatch:lemon" }),
        part.quotes({ items: [["We ran out of cheese.", "Owner, Girona"], ["My grandad has fans now. He's unbearable.", "Socks, explained"], ["They film on Mondays. We sell till Sunday.", "Clara, bakery"]] }),
      ]],
      ["Hits", "/hits", () => [intro.plain("Hits", "Sent to\na friend", "The number we look at isn't views, it's shares."), part.grid({ items: [["Cheese vs. gravity", "Food", "11 M"], ["The honest hotel", "Travel", "8.2 M"], ["Socks, explained", "Fashion", "6 M"], ["Plumber answers", "Local", "3.1 M"], ["Slow bread", "Food", "2.4 M"], ["Dog reviews sofas", "Home", "9 M"]], cols: 3, tall: 7 })]],
      ["Plans", "/plans", () => [intro.center("Plans", "Pick a\npace", "Month by month. Leave when you're famous."), part.tiers({ items: [["Warm up", "€900", "a month", ["Four posts", "One filming day every two months"]], ["In form", "€1,900", "a month", ["Eight posts", "One filming day a month", "Replies, too"], true], ["Everywhere", "€3,800", "a month", ["Sixteen posts", "Creators and ads", "A person of your own"]]], b: ["DM us", "/dm"] })]],
      ["Us", "/us", () => [intro.beside("Us", "Chronically\nonline, so you\ndon't have to", "Average age: secret. Average screen time: also."), part.team({ items: [["Mar", "Ideas"], ["Jordi", "Camera"], ["Aya", "Edits"], ["Pol", "Replies in 4 minutes"]] })]],
      ["DM", "/dm", () => [part.contact({ l: "DM", h: "Say it in\nninety seconds", t: "Record a voice note or write three lines. What do you sell, and what's weird about it?", b: ["Write to us", `mailto:${MAIL}`], cols: [["Studio", "Carrer Pallars 85\nBarcelona"], ["Call", PHONE], ["Reply", "Today, probably"]] })]],
    ],
  }),
);

const performance = template(
  {
    id: "performance-marketing",
    name: "Plus Eleven",
    kind: "Performance marketing",
    hint: "One result as the hero, spreadsheet green and navy, charts in words and no jargon.",
    theme: palette("Plus Eleven", ["#f1f8f3", "#d9eee0", "#0e2a24", "#4d675f", "#0b6b4a", "#ffffff", "#0e2a24", "#f1f8f3"], ["Epilogue", "IBM Plex Sans"], { size: 16, radius: 10, extra: { cell: "#8ed3ae", amber: "#f3c25b", slate: "#7b93a0" } }),
    look: { weight: 800, label: "mono", move: "slide", picture: "wipe", button: 8, corner: 10, tones: ["swatch:cell", "swatch:slate", "swatch:amber"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Results", "/results"], ["Services", "/services"], ["Prices", "/prices"]], ["Free audit", "/audit"], { pin: true }),
    footer: () => foot.invite("What's your\nnumber?", ["Get a free audit", "/audit"], [["Office", "Bulevar Oslobođenja 88\nNovi Sad"], ["Write", MAIL], ["Call", PHONE]], "© Plus Eleven", { bg: "swatch:cell" }),
    pages: [
      ["Home", "/", () => [
        hero.number({ l: "Average sales growth, first year", figure: "+11%", h: "Not +1,100%. Those agencies are lying. Eleven is real, and it adds up.", t: "Search, ads and landing pages, measured in money and not in likes.", b: ["See results", "/results"], pics: ["Wall of sticky notes with one arrow going up"] }),
        part.columns({ h: "Where it\ncomes from", items: [["Search", "People already looking for you. Let's be there."], ["Ads", "Fewer, better, switched off when they don't earn."], ["Pages", "One clear page beats ten clever ones."]], numbers: true }),
        part.specs({ h: "A monthly\nreport", bg: "theme:surface", items: [["Money in", "€48,200, up 9%"], ["Money spent on ads", "€6,100, down 12%"], ["What worked", "The page with the dog"], ["What didn't", "Everything on Fridays"], ["What's next", "More dog"]] }),
        part.quote({ h: "“They told us to spend less. I checked twice who was paying them.”", who: "Owner, garden furniture", max: 64 }),
      ]],
      ["Results", "/results", () => [intro.plain("Results", "Three honest\ncharts", "In words, because you'd skip the chart."), part.listing({ items: [["Garden furniture", "Ad spend down by a third, orders up by a fifth. We turned off 41 ads.", "12 months", ["+19%", "/audit"]], ["Dental practice", "One page per treatment, written like a person. Bookings doubled.", "8 months", ["+104%", "/audit"]], ["Bike shop", "It didn't work for five months. Then it did.", "14 months", ["+11%", "/audit"]]] })]],
      ["Services", "/services", () => [intro.beside("Services", "Four things,\ndone daily", "We don't do logos, films or miracles."), part.bento({ h: "Daily bread", items: [["01", "Search", "Be found by the right hundred."], ["02", "Ads", "Watched daily."], ["03", "Pages", "Tested."], ["04", "Emails", "To people who actually asked for them."]], pic: "Analyst circling a figure", fills: ["swatch:cell", "swatch:amber", "theme:surface", "swatch:slate"] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Flat fee", "Never a share of your ad budget. That's how it gets big for no reason."), part.tiers({ items: [["Small", "€690", "a month", ["One channel", "Monthly call"]], ["Steady", "€1,490", "a month", ["Three channels", "New pages", "A call every two weeks"], true], ["Serious", "€2,900", "a month", ["Everything", "Tests every week"]]], b: ["Free audit", "/audit"] })]],
      ["Audit", "/audit", () => [part.contact({ l: "Free audit", h: "We'll tell you\nwhat to\nswitch off", t: "Three pages, in five days, yours to keep. Even if you take it to somebody else.", b: ["Ask for the audit", `mailto:${MAIL}`], cols: [["We need", "Your link\nand one goal"], ["You get", "Three things to stop,\nthree to start"], ["Call", PHONE]] })]],
    ],
  }),
);

const packaging = template(
  {
    id: "packaging-design",
    name: "Box Cutter",
    kind: "Packaging design",
    hint: "One pack in front of a giant word, supermarket colours and shelves of work.",
    theme: palette("Box Cutter", ["#fff6e0", "#ffe7ad", "#231a10", "#6a5a44", "#d1290f", "#ffffff", "#231a10", "#fff6e0"], ["Outfit", "Work Sans"], { size: 17, radius: 10, extra: { ketchup: "#ee4a2e", pea: "#8fc25a", tin: "#8fb4c9" } }),
    look: { weight: 900, label: "tag", move: "rise", picture: "hoverzoom", button: 6, corner: 10, tones: ["swatch:ketchup", "swatch:pea", "swatch:tin"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Shelf", "/shelf"], ["How", "/how"], ["Materials", "/materials"]], ["Ship us one", "/contact"], { pin: true }),
    footer: () => foot.giant("Open here", [["Studio", "Via Savona 97\nMilan"], ["Parcels", "Yes please"], ["Write", MAIL]], "© Box Cutter. Best before: always.", { bg: "swatch:pea" }),
    pages: [
      ["Home", "/", () => [
        hero.product({ l: "Packaging design", h: "Pick me,\npick me", word: "Shelf life", t: "You've got two seconds between the peas and the pasta. We design for those.", b: ["Walk the shelf", "/shelf"], left: ["2 sec", "that's all you get"], right: ["+34%", "for a tin of beans"], pics: ["Bright red tin, floating, slightly dented"] }),
        part.grid({ h: "From aisle 4", items: [["Bean Machine", "Tins", "2025"], ["Oh, Crumbs", "Biscuits", "2025"], ["Plain Jane", "Oats", "2024"], ["Hot Mess", "Chilli sauce", "2024"]], cols: 4, tall: 7, go: ["The whole shelf →", "/shelf"] }),
        part.strip(["Tear here", "Shake well", "Serve loud"], { bg: "swatch:ketchup", size: 74 }),
        part.split({ l: "Testing", h: "We've built\na fake\nsupermarket", t: "In our cellar. Strangers walk through with a basket and we watch what they pick up. It's science, with snacks.", b: ["How we work", "/how"], pic: "Mock supermarket aisle in a cellar", bg: "theme:surface" }),
      ]],
      ["Shelf", "/shelf", () => [intro.plain("Shelf", "Aisle 1\nto 6", "Please don't squeeze the bread."), part.grid({ items: [["Bean Machine", "Tins", "2025"], ["Oh, Crumbs", "Biscuits", "2025"], ["Plain Jane", "Oats", "2024"], ["Hot Mess", "Sauce", "2024"], ["Moon Milk", "Cartons", "2023"], ["Clean Slate", "Soap", "2023"]], cols: 3, tall: 6 })]],
      ["How", "/how", () => [intro.center("How", "In and out\nof the box", "Eight weeks from bag to shelf."), part.steps({ h: "Along the belt", items: [["Shop", "We buy all your rivals."], ["Draw", "Three routes, printed at real size."], ["Test", "Strangers, basket, cellar."], ["Print", "We stand at the press."]] })]],
      ["Materials", "/materials", () => [intro.beside("Materials", "Less of it", "The best packaging is the bit you can leave out."), part.specs({ h: "We like", items: [["Card", "One layer, one colour of ink"], ["Glass", "If it gets used again"], ["Tin", "Recycled forever"], ["Plant film", "When it's true, and we check"]] }), part.stats([["−41%", "material per pack"], ["1", "ink, if we can"], ["0", "plastic windows"]], { bg: "swatch:tin" })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Send us\nthe thing", t: "In the post, if you can. We'll weigh it, shake it and probably eat it.", b: ["Write first", `mailto:${MAIL}`], cols: [["Parcels", "Via Savona 97\nMilan"], ["Call", PHONE], ["Quote", "Within a week"]], pic: "Stack of parcels on a desk" })]],
    ],
  }),
);

const recruiting = template(
  {
    id: "recruitment",
    name: "Good Fit",
    kind: "Recruitment agency",
    hint: "Warm teal and peach with open jobs in a card, honest job ads and both sides served.",
    theme: palette("Good Fit", ["#f3faf9", "#d6ecea", "#153437", "#4f696b", "#0f6d73", "#ffffff", "#153437", "#f3faf9"], ["Figtree", "Figtree"], { size: 17, radius: 20, extra: { peach: "#ffc2a1", teal: "#8fcfcb", sun: "#fbdf8a" } }),
    look: { weight: 800, label: "dot", move: "rise", picture: "drift", button: 99, corner: 20, tones: ["swatch:teal", "swatch:peach", "swatch:sun"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Jobs", "/jobs"], ["Hiring?", "/hiring"], ["Us", "/us"]], ["Send a CV", "/hello"], { pin: true }),
    footer: () => foot.invite("Mondays can\nbe fine.", ["Say hello", "/hello"], [["Office", "Grafton Street 40\nDublin"], ["Talk", PHONE], ["Write", MAIL]], "© Good Fit", { bg: "swatch:peach" }),
    pages: [
      ["Home", "/", () => [
        hero.booking({ l: "Recruitment for small companies", h: "Jobs with\nnormal people\nin them", t: "We visit every company before we send you there. We check the coffee, the boss and the door to the toilet.", b: ["See the jobs", "/jobs"], card: { title: "New today", lines: [["Bookkeeper", "4 days, €46k"], ["Shop manager", "Full time, €41k"], ["Carpenter", "Own van, €48k"]], b: ["See all jobs", "/jobs"] }, pics: ["Three colleagues laughing by a van"], panel: "swatch:sun" }),
        part.cards({ h: "Which side\nare you on?", items: [["Looking", "I need a job", "One talk, three real offers, no portal."], ["Hiring", "I need a person", "Five good people, not fifty CVs."]], cols: 2, fills: ["swatch:teal", "swatch:peach"], tall: 5 }),
        part.stats([["91%", "still there after a year"], ["19 days", "to fill a job"], ["3", "people you'll meet, not 30"]]),
        part.quote({ h: "“They told me not to take the first one. They were right.”", who: "Aisling, now a happy bookkeeper" }),
      ]],
      ["Jobs", "/jobs", () => [intro.plain("Jobs", "Open now", "With the salary on it. Always."), part.listing({ items: [["Bookkeeper", "Family firm, eleven people, one dog. Quiet, except in March.", "Dublin, 4 days, €46k", ["Apply", "/hello"]], ["Shop manager", "Bikes. Busy Saturdays, long lunches in winter.", "Galway, full time, €41k", ["Apply", "/hello"]], ["Carpenter", "Kitchens. You'll get your own van and a radio.", "Cork, full time, €48k", ["Apply", "/hello"]], ["Junior designer", "First job? They remember theirs.", "Dublin, full time, €32k", ["Apply", "/hello"]]] })]],
      ["Hiring?", "/hiring", () => [intro.beside("Hiring?", "Five, not\nfifty", "You pay when they start, and get it back if they leave within six months."), part.steps({ h: "How we find\nthem", items: [["Visit", "We spend a morning with you."], ["Write", "An ad that sounds like you."], ["Meet", "We talk to forty, you meet five."], ["Stay", "We call after 1, 3 and 6 months."]] })]],
      ["Us", "/us", () => [intro.center("Us", "Ex-everything", "A chef, a teacher, a nurse and someone who's always done this."), part.team({ items: [["Siobhán", "Ran a kitchen"], ["Peter", "Taught maths"], ["Ola", "Was a nurse"], ["Grace", "Born recruiter"]] })]],
      ["Hello", "/hello", () => [part.contact({ l: "Hello", h: "Tell us what\nyou'd rather\nbe doing", t: "A CV's fine, but a few honest lines are better. We never pass on anything without asking you.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Grafton Street 40\nDublin"], ["Call", `${PHONE}\nlunchtime's fine`], ["It costs", "Nothing for you"]] })]],
    ],
  }),
);

const consultancy = template(
  {
    id: "consultancy",
    name: "Plainly",
    kind: "Management consultancy",
    hint: "Paper white and deep plum, a stepped headline and advice that fits on one page.",
    theme: palette("Plainly", ["#faf8f5", "#eee7e4", "#2b1526", "#6d5866", "#6b1f52", "#ffffff", "#2b1526", "#faf8f5"], ["Instrument Serif", "Manrope"], { size: 17, extra: { plum: "#a0668b", sand: "#e3d2b4", mist: "#c6cdd6" } }),
    look: { weight: 400, label: "dash", move: "fade", picture: "drift", button: 0, tones: ["swatch:mist", "swatch:plum", "swatch:sand"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Cases", "/cases"], ["Method", "/method"], ["Partners", "/partners"]], ["Talk to us", "/contact"], { outline: true }),
    footer: () => foot.desk("Advice for companies between ten and a thousand people.", [["Firm", "[Cases](/cases)\n[Method](/method)"], ["Contact", "[Partners](/partners)\n[Talk to us](/contact)"]], "© Plainly", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Management consultancy", h: "Fewer slides,\nfewer meetings,\nbetter decisions", t: "We help owners and boards decide the thing they've been putting off, and then actually do it.", b: ["See the cases", "/cases"], pics: ["Two people at a table with one sheet of paper", "Hand crossing out a line"] }),
        part.statement({ l: "Our product", h: "One page. What's wrong, what to do, who does it, by when. If it needs forty slides, we haven't understood it yet.", max: 58 }),
        part.columns({ h: "People call\nus when", items: [["It's stuck", "Good people, full calendars, nothing moving."], ["It's growing", "What worked with twenty doesn't with eighty."], ["It's changing hands", "Parents to children, founder to manager."]], bg: "theme:surface" }),
        part.quote({ h: "“They asked one question. We didn't speak for a minute. Then we closed a department.”", who: "Managing director, tools, 240 people", max: 56 }),
      ]],
      ["Cases", "/cases", () => [intro.plain("Cases", "Three\none-pagers", "Shared with permission, names left out."), part.listing({ items: [["The factory with two bosses", "Brothers. We drew one line on the floor plan. Profits followed.", "Family firm, 130 people", ["+3 points margin", "/contact"]], ["The meeting that ate Tuesday", "Eleven people, four hours, every week. Now it's fifteen minutes.", "Software, 60 people", ["2,100 hours back", "/contact"]], ["The shop that said no", "They cut half of their range. Customers thanked them.", "Retail, 400 people", ["+12% sales", "/contact"]]] })]],
      ["Method", "/method", () => [intro.beside("Method", "Six weeks", "Two of us, on site, with a fixed fee."), part.timeline({ h: "What we do", items: [["Week 1", "Listen", "To everyone, starting with reception."], ["Weeks 2 and 3", "Look", "At numbers, calendars, corridors."], ["Week 4", "One page", "You'll disagree. Good."], ["Weeks 5 and 6", "Start", "We stay until the first thing's done."]] })]],
      ["Partners", "/partners", () => [intro.center("Partners", "Two people,\nboth of them\ncome", "You won't get a junior with a template. We don't have any. Either."), part.team({ items: [["Helene Roth", "Ran a hospital"], ["Samuel Osei", "Sold two companies"]], cols: 2, tall: 8 })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "What have\nyou been\nputting off?", t: "Write it in one line. We'll call you within the day, and the first hour's on us.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Neuer Wall 50\nHamburg"], ["Call", PHONE], ["Fee", "Fixed, agreed\nup front"]] })]],
    ],
  }),
);

const accountants = template(
  {
    id: "accountants",
    name: "Ledger & Lemon",
    kind: "Accountants",
    hint: "Lemon yellow and ink with clear facts beside the headline and a calendar of deadlines.",
    theme: palette("Ledger & Lemon", ["#fffde9", "#fdf5b0", "#1c2331", "#5b6271", "#1c2331", "#ffe94d", "#1c2331", "#fffde9"], ["Red Hat Display", "Work Sans"], { size: 17, radius: 16, extra: { lemon: "#ffe94d", leaf: "#a9d69a", sky: "#b9d7f2" } }),
    look: { weight: 800, label: "plain", move: "rise", picture: "unzoom", button: 99, corner: 16, tones: ["swatch:lemon", "swatch:sky", "swatch:leaf"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["What we do", "/services"], ["Prices", "/prices"], ["Dates", "/dates"]], ["Switch to us", "/switch"], { pin: true }),
    footer: () => foot.giant("It adds up", [["Office", "Kongens gate 9\nOslo"], ["Hours", "Mon to Fri\n8 to 16"], ["Call", PHONE]], "© Ledger & Lemon", { bg: "swatch:lemon" }),
    pages: [
      ["Home", "/", () => [
        hero.facts({ l: "Accountants for small companies", h: "Hand us the\nshoebox", t: "Receipts, wages, tax and the letters you haven't opened. We'll sort it, then explain it in plain words.", b: ["What we do", "/services"], b2: ["Prices", "/prices"], facts: [["1 day", "until we answer"], ["€0", "for phone calls"], ["310", "small companies"], ["0", "late returns, ever"]], pics: ["Shoebox overflowing with receipts", "Lemon on a calculator"] }),
        part.cards({ h: "Choose your\nheadache", items: [["Weekly", "Receipts", "Take a photo. Forget about it."], ["Monthly", "Wages", "Right amount, right day."], ["Yearly", "Tax", "On time, with no surprises in it."]], fills: ["swatch:lemon", "swatch:sky", "swatch:leaf"], tall: 5, go: ["All of it →", "/services"] }),
        part.split({ l: "One person", h: "You'll get\nIngrid", t: "Or Lars, or Amal. One of them, always the same one, with a direct number and a memory for your kids' names.", pic: "Woman with a mug behind a tidy desk", bg: "swatch:sky", b: ["Switch to us", "/switch"] }),
        part.quote({ h: "“I opened a letter from the tax office with one hand. I was eating with the other.”", who: "Owner, bike repair", max: 56 }),
      ]],
      ["What we do", "/services", () => [intro.plain("What we do", "Boring things,\nbeautifully", "So you don't have to think about them on a Sunday."), part.specs({ h: "The whole\nlist", items: [["The books", "From photos of your receipts"], ["Wages", "Payslips, holidays, sick days"], ["VAT and tax", "Filed, checked, explained"], ["Year end", "With a one-page summary"], ["Starting up", "Which form, which name, which bank"]] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Same every\nmonth", "No clock on the phone. No bill for a question."), part.tiers({ items: [["Just me", "€79", "a month", ["Up to 30 receipts", "Yearly tax"]], ["Small team", "€249", "a month", ["Up to 5 people's wages", "VAT", "A call every quarter"], true], ["Growing", "€590", "a month", ["Up to 25 people", "Monthly numbers", "Budget, together"]]], b: ["Switch to us", "/switch"] })]],
      ["Dates", "/dates", () => [intro.beside("Dates", "Deadlines you\ncan forget", "We won't. But in case you like to know."), part.timeline({ h: "The year", items: [["31 January", "Yearly wage reports", "Done by the 20th."], ["10 April", "VAT, first round", "Done by the 1st."], ["31 May", "Company tax", "Done by Easter."], ["December", "Party", "You're invited. Bring the last receipts."]] })]],
      ["Switch", "/switch", () => [part.steps({ h: "Switching takes\na week", items: [["Say yes", "Sign one page."], ["We call them", "Your old accountant. Politely."], ["We tidy", "The last year, for free."], ["Coffee", "And meet your person."]] }), part.invite({ h: "Bring the shoebox.", b: ["Write to us", `mailto:${MAIL}`], bg: "theme:accent" })]],
    ],
  }),
);

const translation = template(
  {
    id: "translation-agency",
    name: "Other Words",
    kind: "Translation agency",
    hint: "One sentence as the whole first screen, soft blue-green paper and words in many languages.",
    theme: palette("Other Words", ["#eef6f3", "#d6e8e2", "#18302c", "#546b66", "#2a5fa8", "#ffffff", "#18302c", "#eef6f3"], ["Newsreader", "Inter"], { size: 17, extra: { sea: "#92c4bb", ink: "#6f86b8", rose: "#e8b9b0" } }),
    look: { weight: 500, label: "serif", move: "blur", picture: "slowzoom", headline: "typewriter", button: 99, tones: ["swatch:sea", "swatch:rose", "swatch:ink"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["What we do", "/services"], ["Which ones", "/languages"], ["People", "/people"]], ["Get a quote", "/quote"]),
    footer: () => foot.giant("Au revoir", [["Office", "Rue de Flandre 78\nBrussels"], ["Write", `${MAIL}\nin any language`], ["Call", PHONE]], "© Other Words", { bg: "swatch:sea" }),
    pages: [
      ["Home", "/", () => [
        hero.words({ l: "Translation, by people", h: "It loses nothing in\ntranslation", t: "Websites, books, contracts and jokes, moved into 38 languages by people who dream in them.", b: ["Get a quote", "/quote"], b2: ["Languages", "/languages"], fx: { bg: { id: "aurora", amount: 40 } }, max: 130 }),
        part.strip(["Hvala", "Merci", "ありがとう", "Takk", "Grazie", "Dziękuję"], { bg: "swatch:rose", size: 60 }),
        part.columns({ h: "Three ways\nto say it", items: [["Exactly", "Contracts, manuals, medicine. Stamped if you need it."], ["Naturally", "Websites and shops that don't sound foreign."], ["Differently", "Slogans and jokes. We rewrite until someone laughs."]], numbers: true }),
        part.split({ l: "A true story", h: "The chicken\nwasn't\n'excited'", t: "A menu we were asked to fix last spring. We kept the original on the wall, for motivation.", pic: "Framed menu with a circled mistake", bg: "theme:surface" }),
        part.quote({ h: "“Our Polish customers asked if we'd moved to Kraków.”", who: "Furniture shop, Ghent", max: 72 }),
      ]],
      ["What we do", "/services", () => [intro.plain("What we do", "Two people\nper text", "One translates, one reads it as if they'd paid for it."), part.specs({ h: "Per word", items: [["Everyday texts", "from €0.12"], ["Legal and medical", "from €0.18, sworn if needed"], ["Slogans and names", "by the hour, €95"], ["Subtitles", "€9 a minute"], ["Tomorrow morning", "plus 30%, and coffee"]] })]],
      ["Languages", "/languages", () => [intro.center("Languages", "Thirty-eight", "And four dialects we argue about."), part.cards({ items: [["19", "Western Europe", "From Icelandic to Maltese."], ["11", "Central and Eastern Europe", "All seven cases included."], ["8", "Further away", "Arabic, Japanese, Swahili and friends."]], fills: ["swatch:sea", "swatch:rose", "swatch:ink"], tall: 6 })]],
      ["People", "/people", () => [intro.beside("People", "Native, and\nfussy", "Sixty translators. Average argument about a comma: eleven minutes."), part.team({ items: [["Mireille", "French, contracts"], ["Kenji", "Japanese, games"], ["Dorota", "Polish, novels"], ["Luca", "Italian, food only"]] })]],
      ["Quote", "/quote", () => [part.contact({ l: "Quote", h: "Send the\ntext", t: "Any format, any language. You'll get a price and a date within two hours on weekdays.", b: ["Send it", `mailto:${MAIL}`], cols: [["We need", "The text, the languages,\nthe deadline"], ["Private?", "We'll sign first"], ["Call", PHONE]] })]],
    ],
  }),
);

const podcast = template(
  {
    id: "podcast-studio",
    name: "Second Mic",
    kind: "Podcast studio",
    hint: "Dim red light, two tall pictures and thick type, with shows, rooms and simple packages.",
    theme: palette("Second Mic", ["#1d0f10", "#2e191a", "#fbeade", "#c9a69c", "#ff6b4a", "#1d0f10", "#110707", "#fbeade"], ["Bricolage Grotesque", "Inter"], { size: 16, radius: 18, extra: { lamp: "#c23b2a", foam: "#5c4644", brass: "#d9a553" } }),
    look: { weight: 800, label: "dot", move: "fade", picture: "slowzoom", button: 99, corner: 18, tones: ["swatch:lamp", "swatch:foam", "swatch:brass"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Shows", "/shows"], ["Studio", "/studio"], ["Prices", "/prices"]], ["Book a slot", "/book"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("On air", [["Studio", "Rosenthaler 33\nBerlin"], ["Sessions", "Every day\n9 to 23"], ["Write", MAIL]], "© Second Mic", { bg: "swatch:lamp" }),
    pages: [
      ["Home", "/", () => [
        hero.triptych({ l: "Podcast studio", h: "You talk.\nWe do the\nrest", t: "Recording, editing, music and that awkward first episode nobody will ever hear.", b: ["Book a slot", "/book"], pics: ["Two people at microphones, red light", "Hand on a mixing desk"], max: 92 }),
        part.stats([["61", "shows"], ["2,400", "episodes"], ["14 min", "until you forget the mic"]]),
        part.grid({ h: "Made here", items: [["Overheard in Aisle 3", "Comedy, weekly", "S4"], ["Slow Crime", "True crime, for sleeping", "S2"], ["Dear Accountant", "Money, painfully funny", "S6"], ["Two Vets", "It's about animals. Mostly.", "S3"]], cols: 4, tall: 4, go: ["All shows →", "/shows"] }),
        part.feature({ l: "What happens", h: "One hour,\none episode", pic: "Engineer with headphones, thumbs up", items: [["10 minutes", "Tea and nerves"], ["40 minutes", "Talking"], ["10 minutes", "The good bit, after the end"], ["Two days", "Edited, in your inbox"]], b: ["Prices", "/prices"], bg: "theme:surface", flip: true }),
        part.quote({ h: "“They cut out every 'um'. I sound like someone I'd listen to.”", who: "Host, Dear Accountant" }),
      ]],
      ["Shows", "/shows", () => [intro.plain("Shows", "Put one on", "Free, wherever you listen to things."), part.listing({ items: [["Overheard in Aisle 3", "Two comedians read out things people really said by the bread.", "Every Tuesday", ["Listen", "/shows"]], ["Slow Crime", "Murders, very softly spoken. People fall asleep. It's meant that way.", "Every Sunday", ["Listen", "/shows"]], ["Dear Accountant", "Listeners' money problems, solved with shame and love.", "Every Friday", ["Listen", "/shows"]]] })]],
      ["Studio", "/studio", () => [intro.beside("Studio", "Three rooms,\nno echo", "Soft walls, good chairs, water without bubbles."), part.wall({ pics: ["Red room with two chairs", "Round table for four", "Tiny booth", "Lamp and headphones", "Shelf with records", "Sofa, for after"] }), part.facts(["Video from three cameras", "Remote guests", "Up to six microphones"], { bg: "swatch:brass" })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Per episode", "First visit's half price, because everyone's terrible at first."), part.tiers({ items: [["Room only", "€90", "an hour", ["Engineer included", "Files the same day"]], ["Finished", "€290", "an episode", ["Recording", "Edit and music", "Show notes"], true], ["With video", "€540", "an episode", ["Three cameras", "Six short clips"]]], b: ["Book a slot", "/book"] })]],
      ["Book", "/book", () => [part.contact({ l: "Book", h: "Got a voice?\nCome by", t: "Tell us who's talking and about what. You don't need a name yet, or a jingle.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Studio", "Rosenthaler 33\nBerlin"], ["Call", PHONE], ["Next free", "Usually this week"]] })]],
    ],
  }),
);

const exhibition = template(
  {
    id: "exhibition-design",
    name: "Room Temperature",
    kind: "Exhibition design",
    hint: "Gallery grey and signal pink: a card laid over the room, projects shown wall to wall.",
    theme: palette("Room Temperature", ["#f3f3f1", "#e2e2de", "#1b1b1c", "#5f5f60", "#c21c58", "#ffffff", "#1b1b1c", "#f3f3f1"], ["Epilogue", "IBM Plex Sans"], { size: 15, extra: { wall: "#c9c9c4", pink: "#f08bb0", lead: "#7d8288" } }),
    look: { weight: 500, label: "mono", move: "fade", picture: "drift", button: 0, tones: ["swatch:wall", "swatch:lead", "swatch:pink"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Exhibitions, museums\nand rooms with a point", [["Rooms", "/rooms"], ["Office", "/office"], ["Contact", "/contact"]]),
    footer: () => foot.mail("Tell us about a room", MAIL, "© Room Temperature, Basel"),
    pages: [
      ["Home", "/", () => [
        hero.overlap({ l: "Exhibition design", h: "Please do\ntouch", t: "We design exhibitions people walk through twice: once to look, once to show a friend.", b: ["See rooms", "/rooms"], pics: ["Visitor alone in a pink room with one object"], height: 12 }),
        part.project({ name: "The Weight of Paper", line: "Eleven tonnes of books hanging over one bench.", pic: "Books suspended from a ceiling", go: ["Rooms", "/rooms"], height: 10 }),
        part.project({ name: "Hello, Mould", line: "A science show children had to be carried out of.", pic: "Giant fuzzy green sculpture", go: ["Rooms", "/rooms"], flip: true, height: 10 }),
        part.manifesto({ h: "If the label needs a second paragraph, the room hasn't done its job.", max: 56 }),
        part.stats([["34", "exhibitions"], ["1.9 M", "visitors"], ["52 min", "average stay"]]),
      ]],
      ["Rooms", "/rooms", () => [intro.plain("Rooms", "Open\nand closed", "Most of our work lives for four months. That's part of it."), part.stagger({ items: [["The Weight of Paper", "Library, Basel", "2025"], ["Hello, Mould", "Science centre, Turin", "2025"], ["Nine Chairs", "Design museum, Ghent", "2024"], ["Salt Road", "Town museum, Hallein", "2023"]] }), part.slider({ h: "While we build", pics: ["Scaffold in an empty hall", "Model with paper figures", "Hanging the last book"] })]],
      ["Office", "/office", () => [intro.beside("Office", "Architects,\nwriters, one\nmagician", "Really. He helps with where people look."), part.specs({ h: "We do", items: [["Story", "What should they tell at dinner?"], ["Space", "Walls, light, sound, smell"], ["Objects", "Cases, mounts, things to press"], ["Opening", "And taking it all down again"]] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "What's in\nyour cellar?", t: "Every museum has a shelf nobody shows. Tell us about yours.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Dornacher 192\nBasel"], ["Call", PHONE], ["Lead time", "Nine months is good,\nfour is exciting"]] })]],
    ],
  }),
);

const naming = template(
  {
    id: "naming-agency",
    name: "Call It",
    kind: "Naming agency",
    hint: "Centred, quick and bright with colours moving behind the words, and names on show like jewels.",
    theme: palette("Call It", ["#f7f0ff", "#e8d8ff", "#24103f", "#665282", "#7a22d6", "#ffffff", "#24103f", "#f7f0ff"], ["Unbounded", "Inter"], { size: 16, radius: 28, extra: { grape: "#b48af2", lime: "#d6f26a", blush: "#ffb3cf" } }),
    look: { weight: 700, label: "tag", move: "rise", picture: "hoverzoom", headline: "letters", button: 99, corner: 28, tones: ["swatch:grape", "swatch:lime", "swatch:blush"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Names", "/names"], ["How", "/how"], ["Prices", "/prices"]], ["Name mine", "/start"], { pin: true }),
    footer: () => foot.giant("TBD", [["Office", "Skånegatan 71\nStockholm"], ["Write", MAIL], ["Call it", PHONE]], "© Call It", { bg: "swatch:lime" }),
    pages: [
      ["Home", "/", () => [
        hero.center({ l: "Naming agency", h: "You can't call\nit 'Project X'\nforever", t: "We find names that are short, free and still sound good when shouted across a street.", b: ["Name mine", "/start"], b2: ["See names", "/names"], pics: ["Neon sign with one letter missing"], fx: { bg: { id: "aurora", amount: 40 } }, height: 7, max: 120 }),
        part.strip(["Bonk", "Nordlys", "Oomph", "Fold", "Grit", "Pling"], { bg: "swatch:lime", size: 80 }),
        part.cards({ h: "Three tests", items: [["Test 1", "The phone", "Say it once. Can they spell it?"], ["Test 2", "The street", "Shout it. Did anyone laugh? Good or bad?"], ["Test 3", "The lawyer", "Is it free in every country you need?"]], fills: ["swatch:grape", "swatch:blush", "theme:surface"], tall: 5, go: ["How →", "/how"] }),
        part.quote({ h: "“Our old name had two hyphens. I don't want to talk about it.”", who: "Founder, now 'Fold'", max: 52 }),
      ]],
      ["Names", "/names", () => [intro.plain("Names", "Out there\nnow", "All ours, all registered, all missed by their second-placed rivals."), part.specs({ h: "Said aloud", items: [["Bonk", "Bicycle helmets"], ["Pling", "Doorbells"], ["Oomph", "Coffee for nurses"], ["Nordlys", "Ferries"], ["Grit", "Mustard"], ["Aunt", "Household insurance"]] })]],
      ["How", "/how", () => [intro.beside("How", "A thousand\nto one", "Literally. We write about a thousand."), part.steps({ h: "Three weeks", items: [["Ask", "What it is, and what it isn't."], ["Write", "A thousand, on cards."], ["Check", "Languages, lawyers, web address."], ["Six", "You sleep on them. One stays."]] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "One name,\none price", "If none of the six is right, we do another six. It's happened twice."), part.tiers({ items: [["A product", "€4,500", "2 weeks", ["Six names", "Quick legal check"]], ["A company", "€9,500", "3 weeks", ["Six names", "Full check, 30 countries", "Line underneath"], true], ["A family", "€16,000", "5 weeks", ["One system", "Up to 20 names"]]], b: ["Name mine", "/start"] })]],
      ["Start", "/start", () => [part.contact({ l: "Start", h: "What's it\ncalled now?", t: "Be honest. We've seen 'Final-Final-2'.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Skånegatan 71\nStockholm"], ["Call", PHONE], ["Secret?", "We sign first"]] })]],
    ],
  }),
);

const printshop = template(
  {
    id: "print-shop",
    name: "Heavy Ink",
    kind: "Print shop",
    hint: "Cyan, magenta, yellow and black used raw, with a poster-sized line and paper samples.",
    theme: palette("Heavy Ink", ["#f7f4ec", "#e9e4d5", "#141414", "#5a5750", "#d0106e", "#ffffff", "#141414", "#f7f4ec"], ["Anton", "Work Sans"], { size: 17, extra: { cyan: "#29b5e8", magenta: "#f04a98", yellow: "#ffe03a" } }),
    look: { weight: 400, caps: true, label: "mono", move: "slide", picture: "wipe", button: 0, tones: ["swatch:cyan", "swatch:magenta", "swatch:yellow"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Shop", "Mon to Fri, 8 to 18"], ["Call", PHONE]], [["We print", "/print"], ["Paper", "/paper"], ["Prices", "/prices"]], ["Send a file", "/send"]),
    footer: () => foot.giant("Still wet", [["Shop", "Kopernikusgasse 8\nGraz"], ["Files", MAIL], ["Pick up", "Until 18:00"]], "© Heavy Ink", { bg: "swatch:yellow" }),
    pages: [
      ["Home", "/", () => [
        hero.poster({ l: "Print shop", h: "Smells like ink", t: "Posters, books, cards and boxes, on three old presses and one very new one.", b: ["Send a file", "/send"], pics: ["Fresh poster coming off a press, wet ink"], height: 9 }),
        part.cards({ h: "What we print", items: [["From 1", "Posters", "Up to A0, colours that shout."], ["From 25", "Books", "Sewn, glued or stapled."], ["From 50", "Cards", "So thick they stand up."], ["From 100", "Boxes", "Cut, creased, folded."]], cols: 4, fills: ["swatch:cyan", "swatch:yellow", "swatch:magenta", "theme:dark"], tall: 5, go: ["All of it →", "/print"] }),
        part.split({ l: "Hilde", h: "Four tonnes,\n1962, never\nlate", t: "Our oldest press is called Hilde. She prints two colours at a time and needs a warm-up, like the rest of us.", pic: "Old letterpress machine, black and steel", bg: "swatch:yellow", b: ["The paper", "/paper"] }),
        part.quote({ h: "“I frame the invoices.”", who: "Illustrator, regular" }),
      ]],
      ["We print", "/print", () => [intro.plain("We print", "Anything flat", "And a few things that aren't, once folded."), part.specs({ h: "The presses", items: [["Hilde", "Letterpress, two colours, dents you can feel"], ["Offset", "From 500 sheets, perfect tints"], ["Risograph", "Loud colours, slightly off on purpose"], ["Digital", "One copy, today"]] }), part.wall({ pics: ["Stack of cyan posters", "Book spines", "Magenta overprint", "Cards on edge", "Folded box flat", "Ink tins"], edge: true })]],
      ["Paper", "/paper", () => [intro.beside("Paper", "Come and\nfeel it", "We've got 140 kinds on the wall. People stay for hours."), part.columns({ items: [["Rough", "Cotton, felt-marked, for invitations that mean it."], ["Smooth", "For photos and very straight lines."], ["Recycled", "Grey, warm, honest. Our favourite."]] }), part.nudge({ h: "Sample box", t: "Forty papers, posted for free. You'll touch all of them.", b: ["Ask for a box", `mailto:${MAIL}`], bg: "swatch:cyan" })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Per piece,\nroughly", "Exact price within two hours."), part.prices({ h: "For example", groups: [["Posters, A2", [["1", "€14", ""], ["50", "€145", ""], ["500", "€390", ""]]], ["Cards", [["100, thick", "€58", ""], ["250, letterpress", "€190", "With Hilde"]]], ["Books, 96 pages", [["25", "€425", ""], ["250", "€1,900", ""]]], ["In a hurry", [["Tomorrow", "+25%", ""], ["Today", "+50%", "If Hilde agrees"]]]] })]],
      ["Send a file", "/send", () => [part.contact({ l: "Send a file", h: "PDF. 3 mm.\nThank you.", t: "If that means nothing to you, send what you've got. We'll fix it and call if it's strange.", b: ["Send it", `mailto:${MAIL}`], cols: [["Shop", "Kopernikusgasse 8\nGraz"], ["Call", PHONE], ["Usually ready", "In three days"]] })]],
    ],
  }),
);

const talent = template(
  {
    id: "talent-agency",
    name: "Main Character",
    kind: "Talent agency",
    hint: "Faces first: four tall portraits, chocolate and baby blue, a roster you can browse.",
    theme: palette("Main Character", ["#e6f1fb", "#cfe3f6", "#2f1a12", "#6b5348", "#7a3a1d", "#ffffff", "#2f1a12", "#e6f1fb"], ["DM Serif Display", "Outfit"], { size: 17, radius: 6, extra: { cocoa: "#a56a49", baby: "#9cc7ee", cream: "#fbf1dc" } }),
    look: { weight: 400, label: "caps", move: "blur", picture: "slowzoom", button: 99, corner: 6, tones: ["swatch:cocoa", "swatch:baby", "swatch:cream"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Roster", "/roster"], ["Brands", "/brands"], ["Join", "/join"]], { size: 50 }),
    footer: () => foot.giant("And scene", [["Office", "Shoreditch High St 88\nLondon"], ["Bookings", PHONE], ["Write", MAIL]], "© Main Character", { bg: "swatch:baby" }),
    pages: [
      ["Home", "/", () => [
        hero.skyline({ l: "Talent and creators", h: "Someone's\nabout to be\nfamous", t: "We look after forty people with something to say, and the brands clever enough to listen.", b: ["Meet the roster", "/roster"], pics: ["Portrait, woman with short curls", "Portrait, older man in a pink suit", "Portrait, boxer smiling", "Portrait, girl with a trumpet"] }),
        part.stats([["40", "people"], ["96 M", "followers, not that we count"], ["1", "trumpet"]]),
        part.project({ name: "Baba Marta", line: "Seventy-eight, cooks, swears. Eleven million people make her soup.", pic: "Old woman pointing a wooden spoon", go: ["Roster", "/roster"] }),
        part.columns({ h: "How we\ndeal", bg: "swatch:cream", items: [["Fewer deals", "Ten good ones beat fifty quick ones."], ["Real fits", "She has to use it already, or she won't."], ["Long lines", "Most of our contracts run for years."]] }),
      ]],
      ["Roster", "/roster", () => [intro.plain("Roster", "Forty,\nhere's six", "The rest are on set, asleep or both."), part.grid({ items: [["Baba Marta", "Food, 11 M"], ["Kit Osborne", "Boxing, 2.1 M"], ["Lulu Ray", "Trumpet, 890 K"], ["Mr. Pinkerton", "Style, 3.4 M"], ["Noor K.", "Science, 1.7 M"], ["The Twins", "Chaos, 6 M"]], cols: 3, tall: 9 })]],
      ["Brands", "/brands", () => [intro.beside("Brands", "Tell us who\nyou're not", "It helps us say no for you, early."), part.steps({ h: "Working\ntogether", items: [["Brief", "One page, honest budget."], ["Three people", "Who already like you."], ["Make it", "They write it. That's why it works."], ["Learn", "What sold, what didn't."]] })]],
      ["Join", "/join", () => [part.contact({ l: "Join", h: "Is it you?", t: "Send three links and tell us what you'd never do for money. We read every one, on Fridays, with snacks.", b: ["Write to us", `mailto:${MAIL}`], cols: [["We take", "20%, after you're paid"], ["You keep", "The final word"], ["Under 18", "With a parent,\nplease"]], pic: "Empty director's chair in a spotlight" })]],
    ],
  }),
);

const illustrators = template(
  {
    id: "illustration-agency",
    name: "Pencil Case",
    kind: "Illustration agency",
    hint: "A big colour panel with artwork spilling out below, crayon colours and an artist list.",
    theme: palette("Pencil Case", ["#fffdf6", "#f3edda", "#22253d", "#62647a", "#cf3a24", "#ffffff", "#22253d", "#fffdf6"], ["Fraunces", "Figtree"], { size: 18, radius: 22, extra: { crayon: "#ffb52e", teal: "#3fb8a8", lilac: "#c7b5f4", coral: "#ff8d78" } }),
    look: { weight: 700, label: "plain", move: "rise", picture: "unzoom", button: 99, corner: 22, tones: ["swatch:teal", "swatch:coral", "swatch:lilac", "swatch:crayon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Artists", "/artists"], ["Jobs", "/jobs"], ["About", "/about"]], ["Find one", "/contact"]),
    footer: () => foot.giant("Sharpen up", [["Office", "Lindengasse 27\nVienna"], ["Jobs", MAIL], ["Call", PHONE]], "© Pencil Case", { bg: "swatch:lilac" }),
    pages: [
      ["Home", "/", () => [
        hero.panel({ l: "Illustration agency", h: "Twenty-six\npeople who\nstill draw", t: "By hand, by tablet, once on a cow. Tell us the job and we'll find the right pencil.", b: ["Meet the artists", "/artists"], panel: "swatch:crayon", pics: ["Ink drawing of a crowded tram", "Gouache still life with fish", "Tiny astronaut in coloured pencil"] }),
        part.stagger({ items: [["Hana Kovář", "Crowds, trams, noise", "Ink"], ["Tobi Mensah", "Food you'll want to lick", "Gouache"], ["Ros Whelan", "Children's books, bears", "Pencil"], ["Yuki Abe", "Maps that tell stories", "Digital"]] }),
        part.facts(["Books", "Magazines", "Packaging", "Murals", "One cow"], { bg: "swatch:teal" }),
        part.quote({ h: "“The drawing arrived early. It was better than the article.”", who: "Magazine editor, Zurich", max: 64 }),
      ]],
      ["Artists", "/artists", () => [intro.plain("Artists", "Browse the\ncase", "Click with your heart, we'll check their calendar."), part.grid({ items: [["Hana Kovář", "Ink"], ["Tobi Mensah", "Gouache"], ["Ros Whelan", "Pencil"], ["Yuki Abe", "Digital maps"], ["Ola Lind", "Paper cut"], ["Emre Tan", "Portraits"], ["Zoe Marsh", "Plants"], ["Ivo Petrov", "Murals"]], cols: 4, tall: 6 })]],
      ["Jobs", "/jobs", () => [intro.center("Jobs", "Drawn lately", "Where the pencils went."), part.project({ name: "The Night Tram", line: "Forty pages for a children's book, by Hana.", pic: "Spread with a tram full of animals", go: ["Find an artist", "/contact"] }), part.project({ name: "Tinned Fish, Six Ways", line: "Labels by Tobi. People keep the tins.", pic: "Six illustrated sardine tins", go: ["Find an artist", "/contact"], flip: true })]],
      ["About", "/about", () => [intro.beside("About", "We do the\nboring half", "Contracts, invoices, deadlines and the hard conversation about 'exposure'."), part.columns({ items: [["Paid on time", "Artists get their money in fourteen days, always."], ["Fair rights", "You pay for what you use."], ["No machines", "Everything's made by a person with a name."]], numbers: true })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "What needs\ndrawing?", t: "Size, deadline, budget, mood. We'll suggest three artists by tomorrow.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Lindengasse 27\nVienna"], ["Call", PHONE], ["Rush job?", "Say so, Tobi's quick"]], pic: "Jar of worn-down pencils" })]],
    ],
  }),
);

/** Agencies and studios: people who make things for other companies. */
export const TEMPLATES: SiteTemplate[] = [agency, film, branding, advertising, pr, webstudio, production, animation, social, performance, packaging, recruiting, consultancy, accountants, translation, podcast, exhibition, naming, printshop, talent, illustrators];
