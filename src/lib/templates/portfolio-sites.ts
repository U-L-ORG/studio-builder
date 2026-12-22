import { palette, template, type Item } from "./design";
import type { SiteTemplate } from "./kit";
import { portfolio } from "./portfolio";

const MAIL = "hello@example.com";

const photographer = template(
  {
    id: "photographer",
    name: "Nils Aberg",
    kind: "Photographer",
    hint: "A wall of pictures from edge to edge, the words tucked in as one tile.",
    theme: palette("Nils Aberg", ["#f4f3f0", "#e6e4de", "#161616", "#605e59", "#161616", "#ffffff", "#161616", "#f4f3f0"], ["Red Hat Display", "Inter"], { extra: { slate: "#8d959b", dune: "#cdbfa9", night: "#2e343b", rust: "#a8644a" } }),
    look: { weight: 500, label: "plain", move: "fade", picture: "slowzoom", button: 0, tones: ["swatch:slate", "swatch:dune", "swatch:night", "swatch:rust"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Photographer, Stockholm\nand wherever", [["Work", "/work"], ["Prints", "/prints"], ["About", "/about"]]),
    footer: () => foot.mail("For assignments", MAIL, "© Nils Aberg"),
    pages: [
      ["Home", "/", () => [
        hero.wall({ l: "Photographer", h: "People, light,\nbad weather", t: "Portraits and reportage for magazines and brands who don't mind waiting for the right cloud.", b: ["See the work", "/work"], pics: ["Fisherman squinting into the wind", "Hands holding a net", "Harbour at dawn", "Girl on a ferry", "Snow on a windscreen"] }),
        part.statement({ l: "Approach", h: "I arrive early, carry little and talk too much. By the time the camera comes out, nobody notices it.", max: 56 }),
        part.project({ name: "North Sea, February", line: "Reportage for a travel magazine, 24 pages.", pic: "Trawler in heavy sea", go: ["View story →", "/work"], height: 9 }),
        part.project({ name: "Night shift", line: "Forty portraits of people who work while we sleep.", pic: "Baker lit by an oven", go: ["View story →", "/work"], flip: true, height: 9 }),
        part.nudge({ h: "Have a story?", t: "I'm travelling until May and home after that. Both are good times to write.", b: ["Write to me", `mailto:${MAIL}`] }),
      ]],
      ["Work", "/work", () => [intro.beside("Work", "Selected", "2019 to now. Click a picture to see it large.", { max: 200 }), part.wall({ pics: ["Trawler deck", "Ship's cook", "Rope and rust", "Empty canteen", "Portrait in oilskins", "Seagulls and a mast", "Night baker", "Cleaner on a tram", "First train"], edge: true })]],
      ["Prints", "/prints", () => [intro.plain("Prints", "On paper", "Signed, numbered, printed by the same person since 2016."), part.grid({ items: [["Ferry girl", "50 x 70 cm, edition of 25", "€420"], ["Trawler", "70 x 100 cm, edition of 15", "€780"], ["Windscreen", "30 x 40 cm, edition of 50", "€190"]], cols: 3, tall: 6 }), part.facts(["Ships flat, in a crate", "Framing on request", "30 days to change your mind"], { bg: "theme:surface" })]],
      ["About", "/about", () => [intro.picture("About", "Born by\nthe harbour", "I assisted for six years, then someone was ill and I took the picture myself. I've been at it ever since.", "Self-portrait in a shop window"), part.specs({ h: "Good company", items: [["Editorial", "Travel, food and news magazines in eight countries"], ["Brands", "Outdoor, shipping, one very patient bank"], ["Books", "North, 2021. Night shift, 2025"], ["Teaching", "Two workshops a year, by the sea"]] })]],
    ],
  }),
);

const illustrator = template(
  {
    id: "illustrator",
    name: "Bibi Falk",
    kind: "Illustrator",
    hint: "Floating pictures scattered round a chunky headline, in crayon colours.",
    theme: palette("Bibi Falk", ["#fff8e9", "#ffe9c4", "#2a1a4a", "#64577f", "#d6336c", "#ffffff", "#2a1a4a", "#fff8e9"], ["Fraunces", "Outfit"], { size: 18, radius: 30, extra: { sun: "#ffc83d", leaf: "#5fbf8f", sky: "#8cc7f2", peach: "#ff9e7a" } }),
    look: { weight: 700, label: "plain", move: "rise", picture: "unzoom", button: 99, corner: 30, tones: ["swatch:sun", "swatch:sky", "swatch:peach", "swatch:leaf"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Drawings", "/drawings"], ["Books", "/books"], ["Hello", "/hello"]], ["Hire me", "/hello"]),
    footer: () => foot.giant("Bye bye!", [["Write", MAIL], ["Look", "Instagram\nTwo sketchbooks"], ["Agent", "Lina at Pencil & Co\nfor big scary jobs"]], "© Bibi Falk. No robots were used.", { bg: "swatch:sun" }),
    pages: [
      ["Home", "/", () => [
        hero.scatter({ l: "Hello, I'm Bibi", h: "I draw animals\nwith opinions", t: "Picture books, packaging and murals from a small, messy studio in Malmö.", b: ["See drawings", "/drawings"], pics: ["Bear reading a newspaper", "Grumpy pear", "Fox on a bicycle", "Cat judging a cake", "Whale in a bathtub", "Snail with a suitcase"], max: 160 }),
        part.strip(["Bears", "Pears", "Foxes in socks", "One whale"], { bg: "theme:accent", size: 64 }),
        part.stagger({ h: "Lately", go: ["All drawings →", "/drawings"], items: [["The Bear Who Read", "Picture book, 32 pages"], ["Oat milk, but nice", "Packaging"], ["School wall, 40 metres", "Mural with 200 helpers"], ["December every day", "Advent calendar"]] }),
        part.cards({ h: "What I do for people", items: [["Books", "I read it four times", "Then I draw the bear wrong eleven times, then right."], ["Brands", "A character for your thing", "Friendly enough for a carton, good enough for a tattoo."], ["Walls", "Big brushes", "Schools, hospitals and one brave dentist."]], fills: ["swatch:sky", "swatch:peach", "swatch:leaf"] }),
        part.quote({ h: "“My son now says goodnight to the oat milk.”", who: "A customer of a client", max: 80, bg: "swatch:sky" }),
      ]],
      ["Drawings", "/drawings", () => [intro.center("Drawings", "Everybody\nin one place", "They don't all get along."), part.wall({ pics: ["Bear reading", "Fox cycling", "Cake cat", "Bathtub whale", "Snail traveller", "Pear, still grumpy", "Goose parade", "Moon and mouse", "Elephant in a lift"] })]],
      ["Books", "/books", () => [intro.plain("Books", "For reading\nin bed", "Four so far, in seventeen languages, which I can't check."), part.feature({ h: "On the shelf", pic: "Four picture books standing up", items: [["The Bear Who Read", "From 4 years", "2025"], ["Where Is Pear?", "From 2 years", "2023"], ["Goose Parade", "From 3 years", "2021"], ["Goodnight, Lift", "From 5 years", "2019"]], b: ["Ask for a signed one", `mailto:${MAIL}`] })]],
      ["Hello", "/hello", () => [part.contact({ l: "Hello", h: "Tell me\neverything", t: "What it's for, when you need it and which animal you had in mind. I answer on Fridays with a scribble.", b: ["Write to Bibi", `mailto:${MAIL}`], cols: [["Studio", "Möllan 6, third door\nMalmö"], ["Good to know", "I need 3 weeks\nfor most things"], ["Also", "School visits\nin May"]], pic: "Bibi at her desk with a cat on the paper" })]],
    ],
  }),
);

const productdesigner = template(
  {
    id: "product-designer",
    name: "Yuna Park",
    kind: "Product designer",
    hint: "Case studies first: a clean index, then problem, process and result.",
    theme: palette("Yuna Park", ["#ffffff", "#f3f4f6", "#10131a", "#5c6370", "#3451ff", "#ffffff", "#10131a", "#f5f6fa"], ["Figtree", "Figtree"], { size: 17, radius: 18, extra: { ice: "#d6defc", mint: "#cdeee0", sand: "#f2e4cf" } }),
    look: { weight: 600, label: "plain", move: "rise", picture: "hoverzoom", button: 99, tones: ["swatch:ice", "swatch:sand", "swatch:mint"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Work", "/work/ward"], ["About", "/about"]], ["Say hi", `mailto:${MAIL}`], { pin: true, outline: true }),
    footer: () => foot.invite("Working on\nsomething tricky?", ["Say hi", `mailto:${MAIL}`], [["Now", "Lead designer\nat a health startup"], ["Open to", "Advising, talks\none project at a time"], ["Online", "LinkedIn\nRead.cv"]], "© Yuna Park, Seoul and Berlin", { bg: "theme:surface" }),
    pages: [
      ["Home", "/", () => [
        hero.index({ l: "Product designer", h: "Making hard things feel obvious", t: "I'm Yuna. For eleven years I've designed tools for nurses, pilots and people filling in tax forms.", items: [["Ward", "A calmer screen for night nurses", "Case"], ["Clearance", "Flight plans without paper", "Case"], ["Form 27", "Tax, in eleven questions", "Case"]], href: "/work/ward", max: 92 }),
        part.split({ l: "Featured", h: "Ward, for\nnight nurses", t: "Nurses were reading 340 numbers a shift. We found the nineteen that matter, and made the rest wait politely.", b: ["Read the case", "/work/ward"], pic: "Tablet by a hospital bed, dimmed screen", bg: "swatch:ice", height: 10 }),
        part.columns({ h: "How I work", items: [["Sit next to people", "Before any drawing, I spend a week where the work happens."], ["Make it early", "A rough version on day four beats a perfect one in month four."], ["Stay for launch", "The most useful design happens after the first support ticket."]] }),
        part.quotes({ h: "Colleagues", items: [["She asks the question everybody was avoiding.", "Head of engineering"], ["Our error rate halved. Yuna said thank the nurses.", "Hospital director"], ["The only designer who ever read our regulations.", "Air traffic lead"]] }),
      ]],
      ["Ward", "/work/ward", () => [
        intro.plain("Case study, 2025", "Ward", "A monitoring screen for night nurses. Research, interaction design and testing over nine months.", { max: 260 }),
        part.wide("Nurse station at night with one glowing screen", 9),
        part.specs({ h: "In short", items: [["Role", "Lead designer, with two engineers and a nurse"], ["Time", "Nine months"], ["Used by", "41 wards"], ["Result", "Alarms down by 38 percent"]] }),
        part.split({ l: "Problem", h: "Everything\nblinked", t: "When every number is urgent, none of them are. Nurses had learned to ignore the screen and trust the sound of footsteps.", pic: "Old monitor covered in warnings", bg: "theme:surface" }),
        part.compare({ h: "Before and after", before: "Old dashboard full of red numbers", after: "New dashboard with one clear line per patient", tags: ["2024", "2025"] }),
        part.quote({ h: "“For the first time, I can see at a glance who needs me.”", who: "Ward nurse, week two", bg: "swatch:mint" }),
      ]],
      ["About", "/about", () => [intro.picture("About", "Half curious,\nhalf stubborn", "I studied industrial design in Seoul and moved to screens because they're easier to correct.", "Yuna laughing in a workshop"), part.timeline({ h: "So far", items: [["2022", "Health startup, Berlin", "First designer, now a team of seven."], ["2018", "Airline software", "Tools for pilots and planners."], ["2015", "Public service lab", "Forms, forms, forms."]] })]],
    ],
  }),
);

const developer = template(
  {
    id: "developer",
    name: "ivo.dev",
    kind: "Web developer",
    hint: "Terminal green on black, typed out letter by letter over a moving grid.",
    theme: palette("ivo.dev", ["#0b0f0c", "#141b16", "#e4f2e7", "#93a698", "#5df08a", "#0b0f0c", "#060907", "#e4f2e7"], ["JetBrains Mono", "Inter"], { extra: { moss: "#1f3a29", amber: "#e6c06a", steel: "#33413a" } }),
    look: { weight: 500, label: "mono", move: "slide", picture: "hoverzoom", headline: "typewriter", button: 2, tones: ["swatch:moss", "swatch:steel", "swatch:amber"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["projects", "/projects"], ["notes", "/notes"], ["about", "/about"]], ["hire me", `mailto:${MAIL}`], { outline: true }),
    footer: () => foot.desk("Built by hand, loads in 0.4 seconds, no cookies. View source, you're welcome.", [["Site", "[projects](/projects)\n[notes](/notes)"], ["Elsewhere", `GitHub, Mastodon\n${MAIL}`]], "© Ivo Marek", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.words({ l: "~/ivo $ whoami", h: "I build fast\nwebsites", t: "Freelance front-end developer in Prague. Ten years of shipping, two of them awake.", b: ["see projects", "/projects"], b2: ["hire me", `mailto:${MAIL}`], fx: { bg: { id: "lines", amount: 45 } }, max: 150 }),
        part.stats([["0.4 s", "typical load time"], ["100", "accessibility score I aim for"], ["61", "sites still running"]]),
        part.rows({ h: "// projects", items: [["ticket-machine", "Festival sales, 40,000 in an hour", "open"], ["slow-maps", "Hiking maps that work offline", "open"], ["paperboy", "A newsroom's whole front end", "open"], ["tiny-chart", "2 kB chart library, open source", "open"]], href: "/projects" }),
        part.tabs({ h: "// what I use", items: [["daily", "TypeScript, React, Next.js, plain CSS and a paper notebook."], ["often", "Svelte, Three.js, Playwright, PostgreSQL."], ["never again", "Carousels that move by themselves. Pop-ups. Fonts in 14 weights."]] }),
        part.nudge({ h: "slots open:\nMarch", t: "I take one project at a time, so yours doesn't have to queue.", b: ["hire me", `mailto:${MAIL}`], bg: "theme:surface" }),
      ]],
      ["Projects", "/projects", () => [intro.plain("ls ./projects", "projects", "Four I'm proud of, one I learned from."), part.listing({ items: [["ticket-machine", "Queue, seat map and checkout for a music festival. Nobody waited longer than nine seconds.", "Next.js, 2026", ["Ask about it", `mailto:${MAIL}`]], ["slow-maps", "Maps for hikers, stored on the phone. Works in a tent.", "Svelte, 2025", ["Ask about it", `mailto:${MAIL}`]], ["paperboy", "Editors publish a story in three clicks. It used to be nineteen.", "React, 2024", ["Ask about it", `mailto:${MAIL}`]], ["the one that failed", "A social network for plants. We don't talk about it, except in this case study.", "2019", ["Ask about it", `mailto:${MAIL}`]]] })]],
      ["Notes", "/notes", () => [intro.beside("cat ./notes", "notes", "Short, technical, occasionally wrong and then corrected."), part.rows({ items: [["Fonts, faster", "Three lines that saved 300 ms", "4 min"], ["Forms are fine", "You may not need a library", "6 min"], ["On deleting code", "The best pull request I ever made", "3 min"]], href: "/notes" }), part.join({ h: "one note a month", t: "No tracking pixel. I'll never know if you read it.", b: "subscribe", bg: "theme:surface" })]],
      ["About", "/about", () => [intro.picture("man ivo", "about", "I started with a school website in 2009. It had a guestbook and a visitor counter, and I still miss both.", "Ivo at a standing desk with too many plants"), part.columns({ items: [["good at", "Performance, animation, explaining things to clients."], ["learning", "WebGPU, sourdough."], ["not for me", "Crypto, gambling, meetings before ten."]], numbers: true })]],
    ],
  }),
);

const motion = template(
  {
    id: "motion-designer",
    name: "Lukas Frame",
    kind: "Motion designer",
    hint: "The reel opens the site on deep violet, with giant moving words between projects.",
    theme: palette("Lukas Frame", ["#120c24", "#20173c", "#f3efff", "#aea3cf", "#ff7a3d", "#120c24", "#0a0616", "#f3efff"], ["Syne", "Outfit"], { size: 17, radius: 12, extra: { ultra: "#5b36e0", pink: "#ff8fc7", aqua: "#66dfe0" } }),
    look: { weight: 700, label: "dot", move: "blur", picture: "unzoom", headline: "letters", button: 99, tones: ["swatch:ultra", "swatch:pink", "swatch:aqua"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Motion design\nand title sequences", [["Work", "/work"], ["About", "/about"], ["Contact", "/contact"]]),
    footer: () => foot.giant("Cut.", [["Book", MAIL], ["Watch", "Vimeo\nInstagram"], ["Studio", "Karlsplatz 4\nVienna"]], "© Lukas Frame", { bg: "swatch:ultra" }),
    pages: [
      ["Home", "/", () => [
        hero.video({ l: "Showreel, 1:12", h: "Things that move", t: "Titles, explainers and brand films. Sound on, please.", b: ["Book me", "/contact"] }),
        part.strip(["Titles", "Loops", "Explainers", "Launch films"], { size: 130 }),
        part.stagger({ items: [["The Long Winter", "Title sequence, 8 episodes"], ["Volt", "Launch film for an e-bike"], ["How rain works", "Explainer for a museum"], ["Halva radio", "Forty loops for a music app"]] }),
        part.story([["Sketch", "Thumbnails on paper, sixty or so. Most are terrible, which is useful."], ["Animatic", "Rough timing with music. This is when we argue."], ["Animate", "Two to five weeks, one curve at a time."], ["Sound", "Half of what you see is what you hear."]], { bg: "theme:surface", side: true }),
        part.invite({ h: "Ready to\nroll?", b: ["Book me", "/contact"], fx: { bg: { id: "aurora", amount: 60 } } }),
      ]],
      ["Work", "/work", () => [intro.plain("Work", "Frame by\nframe", "Twenty-four of them a second, all chosen on purpose."), part.project({ name: "The Long Winter", line: "Title sequence made with real ice and a macro lens.", pic: "Letters frozen in ice", go: ["Watch →", "/contact"], height: 8 }), part.project({ name: "Volt", line: "Launch film, 45 seconds, 3 million views.", pic: "E-bike in a tunnel of light", go: ["Watch →", "/contact"], flip: true, height: 8 }), part.project({ name: "How rain works", line: "Explainer for children and their embarrassed parents.", pic: "Paper clouds on strings", go: ["Watch →", "/contact"], height: 8 })]],
      ["About", "/about", () => [intro.picture("About", "Flipbooks\nfirst", "I ruined every school book I had. The corner of the maths one is still my best work.", "Lukas with a flipbook"), part.stats([["12", "years"], ["2", "festival prizes"], ["1", "very fast computer"]]), part.specs({ h: "Tools and\npeople", items: [["2D", "After Effects, pencil, scanner"], ["3D", "Blender, Houdini"], ["Sound", "Always with Mira Holub"], ["Speaks", "German, English, some Czech"]], bg: "theme:surface" })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Action!", t: "Send a script, a mood or a badly drawn storyboard. I'll send back a price and three questions.", b: ["Write to me", `mailto:${MAIL}`], cols: [["Next free", "From April"], ["Budget", "Films from €6,000\nLoops from €600"], ["Phone", "+00 000 000 000"]], max: 260 })]],
    ],
  }),
);

const stylist = template(
  {
    id: "fashion-stylist",
    name: "Odette Marlowe",
    kind: "Fashion stylist",
    hint: "Magazine cover elegance: two tall pictures, thin capitals and lots of ivory.",
    theme: palette("Odette Marlowe", ["#f8f4ee", "#ece4d9", "#1d1815", "#695f57", "#8d3b2a", "#ffffff", "#1d1815", "#f8f4ee"], ["Italiana", "Work Sans"], { size: 16, extra: { camel: "#c6a27c", ink: "#3a3a42", blush: "#e3c2b5" } }),
    look: { weight: 400, caps: true, label: "caps", move: "fade", picture: "drift", headline: "focus", button: 0, tones: ["swatch:camel", "swatch:ink", "swatch:blush"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Editorial", "/editorial"], ["Private", "/private"], ["Contact", "/contact"]], { size: 70 }),
    footer: () => foot.small([["Editorial", "/editorial"], ["Private", "/private"], ["Contact", "/contact"]], "© Odette Marlowe, Paris"),
    pages: [
      ["Home", "/", () => [
        hero.triptych({ l: "Stylist, Paris", h: "Dressed,\nnever\ncostumed", t: "I style magazine stories, campaigns and a few private clients who hate shopping.", b: ["Editorial work", "/editorial"], pics: ["Model in a camel coat, full length", "Detail of a leather glove"], max: 120 }),
        part.manifesto({ h: "Take one thing off. Then stand up straight.", max: 88 }),
        part.wall({ pics: ["Linen suit on a balcony", "Silk scarf in the wind", "Shoes on wet cobbles", "Coat, seen from behind", "Hat and cigarette smoke", "Mirror in a hotel room"], edge: true }),
        part.split({ l: "Private clients", h: "Your wardrobe,\nedited", t: "One afternoon, your own clothes, three piles. Most people need five new things, not fifty.", b: ["How it works", "/private"], pic: "Clothes rail with seven pieces", bg: "theme:surface" }),
        part.quote({ h: "“She made me look like myself, on a very good day.”", who: "Actress, before a premiere" }),
      ]],
      ["Editorial", "/editorial", () => [intro.center("Editorial", "Stories", "2020 to now."), part.stagger({ items: [["Salt", "Swimwear, Brittany"], ["The last tram", "Evening wear, Lisbon"], ["Sunday uniform", "Knitwear, at my aunt's"], ["Borrowed", "Menswear on women"]] }), part.slider({ h: "Covers", pics: ["Spring cover, green dress", "Men's issue, white shirt", "Winter cover, wool and snow"] })]],
      ["Private", "/private", () => [intro.picture("Private", "Fewer,\nbetter", "For weddings, new jobs, new decades and plain boredom.", "Odette holding a jacket against the light"), part.steps({ h: "An afternoon", items: [["Coffee", "You tell me about your week, not your size."], ["Closet", "Keep, mend, give away."], ["List", "Five pieces, with shops and prices."], ["Fit", "We go together, or I send them to you."]] }), part.prices({ h: "Prices", groups: [["At home", [["Wardrobe edit", "€380", "One afternoon"], ["Edit and shopping", "€690", "Two days"]]], ["Occasions", [["One event", "€290", "From shoes to coat"], ["Wedding", "€900", "Both of you"]]]], bg: "theme:surface" })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Write to me", t: "For shoots, please include dates and the photographer. For wardrobes, just hello is enough.", b: ["Send a message", `mailto:${MAIL}`], cols: [["Agent", "Studio Lenoir\nParis"], ["Travels to", "Milan, London\nand the sea"], ["Phone", "+00 000 000 000"]], pic: "Portrait of Odette in a doorway" })]],
    ],
  }),
);

const model = template(
  {
    id: "model",
    name: "Amara Diallo",
    kind: "Model",
    hint: "The name fills the page with a portrait in front of it. Measurements, book and bookings.",
    theme: palette("Amara Diallo", ["#e9e4dc", "#d9d1c5", "#1c1410", "#5e524a", "#b3400f", "#ffffff", "#1c1410", "#f1ebe2"], ["Anton", "Figtree"], { size: 16, extra: { clay: "#b87650", cocoa: "#5b3a29", bone: "#f3ece1" } }),
    look: { weight: 400, caps: true, label: "mono", move: "slide", picture: "tone", button: 0, tones: ["swatch:cocoa", "swatch:clay", "swatch:bone"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Book", "/book"], ["Digitals", "/digitals"]], ["Bookings", "/bookings"]),
    footer: () => foot.giant("Diallo", [["Paris", "Agence Rive"], ["London", "Kin Models"], ["Direct", MAIL]], "© Amara Diallo", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.product({ l: "Model", h: "Amara Diallo", word: "Amara", t: "Represented in Paris, London and Dakar. Available from 3 February.", b: ["Book Amara", "/bookings"], left: ["178 cm", "Shoe 40, hair black, eyes brown."], right: ["9 years", "of runway, campaigns and one music video."], pics: ["Full-length portrait on a plain wall"] }),
        part.wall({ l: "Book", h: "Recent", go: ["Full book →", "/book"], pics: ["Runway, white suit", "Beauty close-up, gold", "Campaign on a dune", "Backstage, laughing", "Magazine cover", "Jumping, studio"] }),
        part.statement({ l: "Also", h: "I speak four languages, ride horses, swim badly and never arrive late.", fill: true, max: 76 }),
        part.stats([["61", "shows"], ["14", "covers"], ["0", "missed flights"]], { size: 150, bg: "theme:dark" }),
      ]],
      ["Book", "/book", () => [intro.beside("Book", "The book", "Editorial, runway and commercial.", { max: 230 }), part.wall({ pics: ["Red dress, blue wall", "Hands and rings", "Profile in sunlight", "Knitwear in fog", "Runway finale", "Sportswear, mid-jump", "Fragrance campaign", "Denim, back view", "Portrait without make-up"], edge: true })]],
      ["Digitals", "/digitals", () => [intro.plain("Digitals", "No make-up,\nno tricks", "Taken in January, by the window."), part.grid({ items: [["Front", "January"], ["Profile", "January"], ["Full length", "January"], ["Smile", "January"]], cols: 4, tall: 6 }), part.specs({ h: "The numbers", items: [["Height", "178 cm"], ["Bust, waist, hips", "81, 61, 89 cm"], ["Shoe", "40"], ["Hair and eyes", "Black, brown"], ["Based in", "Paris"]], bg: "theme:surface" })]],
      ["Bookings", "/bookings", () => [part.contact({ l: "Bookings", h: "Dates,\nplease", t: "For Europe and Asia, write to the agency. For Dakar and good causes, write to me.", b: ["Write to Amara", `mailto:${MAIL}`], cols: [["Paris", "Agence Rive\n+00 000 000 000"], ["London", "Kin Models\n+00 000 000 000"], ["Next free", "3 February"]], pic: "Polaroid of Amara holding a call sheet", max: 200 })]],
    ],
  }),
);

const writer = template(
  {
    id: "writer",
    name: "Tomas Reyes",
    kind: "Writer and journalist",
    hint: "Paper, ink and a single red: made for reading, with a portrait and a first sentence.",
    theme: palette("Tomas Reyes", ["#fbf7ee", "#f1e9d8", "#1f1b16", "#675d50", "#a8231b", "#ffffff", "#1f1b16", "#fbf7ee"], ["Newsreader", "Newsreader"], { size: 19, extra: { page: "#e6d9bd", smoke: "#a39c90" } }),
    look: { weight: 400, label: "serif", move: "fade", picture: "tone", button: 0, tones: ["swatch:smoke", "swatch:page"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Articles", "/articles"], ["Books", "/books"], ["Letter", "/letter"]], ["Contact", `mailto:${MAIL}`], { plain: true }),
    footer: () => foot.mail("Corrections and compliments", MAIL, "© Tomas Reyes. Set in Newsreader."),
    pages: [
      ["Home", "/", () => [
        hero.quote({ l: "Writer", h: "The village had one road, two bakers and nobody who would say what had happened to the bridge.", who: "First sentence of The Bridge at Orla, 2025", t: "I write long articles and short books about small places where something large took place.", b: ["Read an article", "/articles"], b2: ["The books", "/books"], pics: ["Portrait of Tomas at a kitchen table"], max: 60 }),
        part.rows({ l: "Articles", h: "Recently", items: [["Salt people", "Three generations on a drying lake", "18 min"], ["The last operator", "She still knows every number", "12 min"], ["Who feeds the ferry cats?", "An investigation", "7 min"]], href: "/articles" }),
        part.split({ l: "New book", h: "The Bridge\nat Orla", t: "In 1964 a bridge disappeared overnight. Sixty years later, I rented a room above the bakery and asked everyone about it, twice.", b: ["About the book", "/books"], pic: "Book cover with a drawn bridge", bg: "theme:surface", flip: true }),
        part.quotes({ items: [["A book you finish slowly, on purpose.", "A Sunday newspaper"], ["Reyes listens the way other people talk.", "A literary magazine"], ["I'm in chapter four. He got the soup right.", "The baker"]], fills: ["swatch:page"] }),
      ]],
      ["Articles", "/articles", () => [intro.plain("Articles", "Long reads", "Some for magazines, some that nobody ordered."), part.listing({ items: [["Salt people", "A lake is drying, and a family has to decide who stays with it.", "Magazine, 2026", ["Read", "/articles"]], ["The last operator", "In a valley with no signal, one woman connects every call.", "Newspaper, 2025", ["Read", "/articles"]], ["Who feeds the ferry cats?", "Seven cats, two shifts, one suspicious cook.", "Radio, 2025", ["Listen", "/articles"]]] })]],
      ["Books", "/books", () => [intro.center("Books", "Three so far", "Ask your bookshop. They like being asked."), part.grid({ items: [["The Bridge at Orla", "Reportage, 2025", "€24"], ["Two Bakers", "Stories, 2021", "€18"], ["Quiet Hours", "Essays, 2017", "€16"]], cols: 3, tall: 7 }), part.timeline({ h: "Reading\naloud", items: [["12 March", "Porto", "City library, 19:00, free."], ["20 March", "Vigo", "Bookshop on the corner, bring a chair."], ["4 April", "Orla", "At the bakery, obviously."]] })]],
      ["Letter", "/letter", () => [intro.beside("Letter", "A letter,\nmonthly", "What I'm working on, what I'm reading and one sentence I had to cut."), part.join({ h: "Send it to me", t: "About 4,000 people read it. You can always stop.", b: "Subscribe", bg: "theme:surface" }), part.quote({ h: "“I'd cut this line three times. It keeps coming back, like the cat.”", who: "From letter 38" })]],
    ],
  }),
);

const musician = template(
  {
    id: "musician",
    name: "Paloma Vega",
    kind: "Musician",
    hint: "Hot pink poster with running tour cities, releases and dates.",
    theme: palette("Paloma Vega", ["#ff5d8f", "#ff86ab", "#2b0312", "#4f0b25", "#2b0312", "#ffe4ec", "#2b0312", "#ffe4ec"], ["Unbounded", "Outfit"], { size: 17, radius: 0, extra: { lemon: "#fff07a", wine: "#8e1140", ice: "#ffe4ec" } }),
    look: { weight: 700, label: "tag", move: "slide", picture: "hoverzoom", button: 99, tones: ["swatch:wine", "swatch:lemon", "swatch:ice"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => [nav.notice("New single Fiebre is out on Friday", "swatch:lemon"), nav.bar([["Music", "/music"], ["Tour", "/tour"], ["Press", "/press"]], ["Tickets", "/tour"], { pin: true })],
    footer: () => foot.giant("Paloma", [["Management", "Casa Norte\nMexico City"], ["Booking", MAIL], ["Listen", "Spotify, Bandcamp\nYouTube"]], "© Paloma Vega"),
    pages: [
      ["Home", "/", () => [
        hero.ticker({ l: "Second album out now", h: "Dance like\nyou're late", t: "Cumbia, synths and a trumpet that never knows when to stop.", b: ["Listen", "/music"], b2: ["Tour dates", "/tour"], words: ["Mexico City", "Bogotá", "Madrid", "Berlin", "Lisbon"], size: 110, pics: ["Paloma on stage, arm up", "Crowd in pink light", "Trumpet and sequins"] }),
        part.split({ l: "New album", h: "Calor y\npaciencia", t: "Eleven songs recorded in nine nights with the windows open. You can hear a dog on track four.", b: ["All releases", "/music"], pic: "Album cover, a melting ice cream", bg: "swatch:lemon", flip: true }),
        part.rows({ h: "Next shows", items: [["Madrid", "14 May, La Riviera", "Tickets"], ["Lisbon", "16 May, outdoors", "Tickets"], ["Berlin", "21 May, almost sold out", "Tickets"]], href: "/tour", bg: "theme:dark" }),
        part.wide("Crowd from the stage, confetti", 9),
        part.join({ h: "Hear it first", t: "Songs, dates and the occasional recipe.", b: "Join the list", bg: "swatch:lemon" }),
      ]],
      ["Music", "/music", () => [intro.plain("Music", "Play it\nloud", "Or quietly, in the kitchen. Both work."), part.grid({ items: [["Calor y paciencia", "Album, 2026"], ["Fiebre", "Single, 2026"], ["Nadie duerme", "Album, 2023"], ["Demo de cocina", "EP, 2020"]], cols: 2, tall: 7 }), part.quote({ h: "“If your knees are still, check your pulse.”", who: "A radio host", bg: "theme:dark", max: 80 })]],
      ["Tour", "/tour", () => [intro.center("Tour", "Come sweat\nwith us", "Doors at eight, trumpet at nine."), part.specs({ h: "Spring", items: [["14 May", "Madrid, La Riviera"], ["16 May", "Lisbon, Jardim do Torel, outdoors"], ["19 May", "Lyon, Le Sucre"], ["21 May", "Berlin, Festsaal, few left"], ["24 May", "Copenhagen, Vega"]] }), part.nudge({ h: "No date\nnear you?", t: "Tell us your city. We do count.", b: ["Ask for a show", `mailto:${MAIL}`], bg: "swatch:lemon" })]],
      ["Press", "/press", () => [intro.beside("Press", "Take what\nyou need", "Photos, a short text and a long one."), part.columns({ items: [["In one line", "Paloma Vega makes dance music for people who think too much."], ["In three", "Born in Puebla, raised on her uncle's cumbia records and her sister's synthesizer. Two albums, 140 shows."], ["Contact", MAIL]] }), part.mosaic({ pics: ["Portrait, pink wall", "Live, trumpet solo", "Band backstage", "Portrait with sunglasses", "Hands on synthesizer"] })]],
    ],
  }),
);

const tattoo = template(
  {
    id: "tattoo",
    name: "Black Heron",
    kind: "Tattoo artist",
    hint: "Ink black and bone with staggered flash sheets, fine lines and a careful booking page.",
    theme: palette("Black Heron", ["#11100f", "#1f1d1b", "#ece5d8", "#a89f91", "#c9a27a", "#11100f", "#090808", "#ece5d8"], ["Cinzel", "Work Sans"], { size: 16, extra: { bone: "#d8cdb9", ash: "#3d3935", blood: "#6e2a22" } }),
    look: { weight: 500, label: "caps", move: "blur", picture: "tone", button: 0, tones: ["swatch:ash", "swatch:bone", "swatch:blood"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Work", "/work"], ["Flash", "/flash"], ["Aftercare", "/aftercare"]], ["Book", "/booking"], { pin: true }),
    footer: () => foot.small([["Work", "/work"], ["Aftercare", "/aftercare"], ["Booking", "/booking"]], "© Black Heron Tattoo, Antwerp. Over 18 only.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.collage({ l: "Fine line and blackwork", h: "Drawn once,\nworn for life", t: "Birds, botanicals and quiet geometry by Mies Claes. One client a day, no rush.", b: ["Ask for a date", "/booking"], b2: ["See the work", "/work"], pics: ["Heron tattoo on a forearm", "Needle and ink cap", "Fern on a collarbone"], max: 92 }),
        part.manifesto({ h: "If you're not sure, wait. I'll still be here, and so will your skin.", max: 58, bg: "theme:surface" }),
        part.grid({ l: "Flash", h: "Ready to wear", go: ["All flash →", "/flash"], items: [["Moth no. 4", "8 cm", "€220"], ["Thistle", "12 cm", "€280"], ["Two swallows", "10 cm", "€260"], ["Small moon", "4 cm", "€120"]], cols: 4, tall: 5 }),
        part.steps({ h: "How a day goes", items: [["Tea", "We look at the drawing again."], ["Stencil", "Three positions, one mirror."], ["Needle", "Two to five hours, with breaks."], ["Wrap", "And a page of instructions."]] }),
        part.quote({ h: "“It hurt less than the parking fee.”", who: "Jef, heron on calf", max: 64 }),
      ]],
      ["Work", "/work", () => [intro.center("Work", "On skin", "Healed pictures where I have them. That's the honest version."), part.wall({ pics: ["Heron, forearm", "Fern, collarbone", "Geometric band", "Moth, sternum", "Oak branch, ribs", "Swallows, ankles", "Snake, thigh", "Moon phases, spine", "Tiny whale, wrist"] })]],
      ["Flash", "/flash", () => [intro.beside("Flash", "Pick one", "Each design is tattooed once, then it's retired."), part.grid({ items: [["Moth no. 4", "8 cm", "€220"], ["Thistle", "12 cm", "€280"], ["Two swallows", "10 cm", "€260"], ["Small moon", "4 cm", "€120"], ["Poppy, dry", "11 cm", "€270"], ["Key with teeth", "7 cm", "€200"]], cols: 3, tall: 5 })]],
      ["Aftercare", "/aftercare", () => [intro.plain("Aftercare", "The next\ntwo weeks", "I do half of the work. This is your half."), part.timeline({ h: "Day by day", items: [["Day 1", "Leave it wrapped", "Then wash with lukewarm water and plain soap."], ["Days 2 to 5", "Thin layer of cream", "Three times a day. Thin!"], ["Days 6 to 14", "Don't scratch", "It will flake. That's fine."], ["After that", "Sunscreen, for ever", "The best thing you can do for a tattoo."]] })]],
      ["Booking", "/booking", () => [part.contact({ l: "Booking", h: "Tell me\nwhat and where", t: "Size, place on the body and a picture or two you like. Not a tattoo you want copied, please.", b: ["Ask for a date", `mailto:${MAIL}`], cols: [["Studio", "Kloosterstraat 55\nAntwerp"], ["Books open", "First Monday\nof the month"], ["Deposit", "€80\ncounts towards the price"]], pic: "Studio with one chair and a big window" }), part.faq({ h: "Before\nyou write", items: [["Do you do cover-ups?", "Sometimes. Send a photo in daylight."], ["Does it hurt?", "Yes. Less than people say, more than I say."], ["Colour?", "Black, and now and then a very dark red."]], bg: "theme:surface" })]],
    ],
  }),
);

const painter = template(
  {
    id: "painter",
    name: "Agnes Roth",
    kind: "Painter",
    hint: "Gallery-quiet cream with an off-centre picture, exhibitions by year and works for sale.",
    theme: palette("Agnes Roth", ["#f5f1e8", "#e8e1d1", "#23211c", "#666053", "#1f4d63", "#ffffff", "#23211c", "#f5f1e8"], ["EB Garamond", "Figtree"], { size: 17, extra: { cobalt: "#4f77a8", ochre: "#d3a14c", madder: "#a7483b", olive: "#8b8c5a" } }),
    look: { weight: 400, label: "serif", move: "fade", picture: "slowzoom", tones: ["swatch:cobalt", "swatch:ochre", "swatch:madder", "swatch:olive"] },
  },
  ({ nav, hero, part, intro, foot }) => {
    const works: Item[] = [["Lake, late", "Oil on linen, 140 x 120 cm", "€4,800"], ["Orchard I", "Oil on board, 60 x 50 cm", "€1,600"], ["Orchard II", "Oil on board, 60 x 50 cm", "Sold"], ["Kitchen window", "Oil on linen, 100 x 80 cm", "€3,200"], ["Blue field", "Oil on linen, 180 x 150 cm", "€6,900"], ["After rain", "Gouache, 30 x 40 cm", "€680"]];
    return {
      nav: () => nav.line("Painter, born 1971,\nlives by Lake Constance", [["Works", "/works"], ["Shows", "/exhibitions"], ["Studio", "/studio"]]),
      footer: () => foot.desk("Paintings of water, fruit trees and rooms with the light left on.", [["See", "[Works](/works)\n[Shows](/exhibitions)"], ["Visit", `[Studio](/studio)\n${MAIL}`]], "© Agnes Roth", { bg: "theme:surface" }),
      pages: [
        ["Home", "/", () => [
          hero.offset({ l: "New paintings", h: "Water, mostly", t: "Twenty-two works made between two winters, on view in Zurich until 30 April.", b: ["See the works", "/works"], pics: ["Large blue painting of a lake at dusk"], max: 170 }),
          part.stagger({ items: works.slice(0, 4) }),
          part.manifesto({ h: "I paint the same lake every year. It has never once been the same lake.", max: 64 }),
          part.wide("Painting hung in an empty white room with a bench", 9),
          part.nudge({ h: "Come and see\nthem properly", t: "Screens are bad at blue.", b: ["Visit the studio", "/studio"], bg: "swatch:ochre" }),
        ]],
        ["Works", "/works", () => [intro.beside("Works", "2024 to 2026", "Prices include framing. Ask me about anything marked sold; there may be a sister.", { max: 110 }), part.grid({ items: works, cols: 2, tall: 8 })]],
        ["Shows", "/exhibitions", () => [intro.plain("Exhibitions", "On the wall", "Current, next and before."), part.timeline({ h: "Selected", items: [["2026", "Water, mostly", "Galerie Seefeld, Zurich. Until 30 April."], ["2024", "Rooms with the light on", "Kunstverein, Konstanz."], ["2022", "Orchards", "Two-person show, Vienna."], ["2019", "Slow blue", "Museum am See, Bregenz."]] }), part.quote({ h: "“Roth paints the minute before you turn on the lamp.”", who: "Exhibition text, 2024", bg: "theme:accent" })]],
        ["Studio", "/studio", () => [part.contact({ l: "Studio", h: "Knock loudly", t: "Visits on Saturdays, or whenever the lamp is on. I'll show you what I'm stuck on.", b: ["Announce yourself", `mailto:${MAIL}`], cols: [["Address", "Hafenweg 3, old boat hall\nRomanshorn"], ["Gallery", "Galerie Seefeld\nZurich"], ["By train", "One hour\nfrom Zurich"]], pic: "Studio with north light and canvases facing the wall" })]],
      ],
    };
  },
);

const artist3d = template(
  {
    id: "3d-artist",
    name: "Softform",
    kind: "3D artist",
    hint: "Liquid gradients behind a big rounded panel, playful and shiny.",
    theme: palette("Softform", ["#f3f0fb", "#e4def6", "#1b1433", "#5d5478", "#6b34e8", "#ffffff", "#1b1433", "#f3f0fb"], ["Outfit", "Outfit"], { size: 18, radius: 40, extra: { candy: "#ff9bc9", mint: "#a4ecd4", butter: "#ffdf8a", sky: "#a8c8ff" } }),
    look: { weight: 600, label: "dot", move: "blur", picture: "unzoom", button: 99, corner: 40, tones: ["swatch:candy", "swatch:sky", "swatch:butter", "swatch:mint"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Renders", "/renders"], ["Process", "/process"], ["Shop", "/shop"]], ["Work with me", `mailto:${MAIL}`]),
    footer: () => foot.giant("Softform", [["Work", MAIL], ["See more", "Instagram\nBehance"], ["Files", "Models and textures\nin the shop"]], "© Softform, Tallinn", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.panel({ l: "3D and still life", h: "Squishy\nthings", t: "I make objects that don't exist but that you'd like to press with one finger.", b: ["See renders", "/renders"], pics: ["Inflated chrome cherry", "Jelly cube with bubbles", "Pillow shaped like a cloud"], panel: "swatch:candy", max: 220 }),
        part.wall({ h: "Fresh out of the oven", go: ["All renders →", "/renders"], pics: ["Glass banana", "Velvet cactus", "Balloon letter R", "Soap bubble city", "Clay sneakers", "Ice cream mountain"] }),
        part.bento({ h: "What people hire me for", items: [["Brands", "Product stills without a photographer, a studio or gravity", "Shampoo that floats. Headphones that melt."], ["Music", "Covers", "And the loops for the screens behind."], ["Apps", "Icons", "With a bit of belly."], ["Type", "Letters you want to eat", "Alphabets in dough, chrome and jelly."]], pic: "Headphones melting on a shelf", fills: ["theme:accent", "swatch:mint", "swatch:butter", "swatch:sky"] }),
        part.invite({ h: "Poke me", t: "Two weeks for a still, four for a loop.", b: ["Write to me", `mailto:${MAIL}`], fx: { bg: { id: "aurora", amount: 45 } } }),
      ]],
      ["Renders", "/renders", () => [intro.center("Renders", "Please\ntouch", "They're only pictures, so you can."), part.wall({ pics: ["Chrome cherry", "Jelly cube", "Cloud pillow", "Glass banana", "Velvet cactus", "Bubble city", "Dough alphabet", "Rubber duck, gold", "Marble marshmallow"] })]],
      ["Process", "/process", () => [intro.plain("Process", "From sketch\nto squish", "People often ask how long it takes. Longer than it looks, shorter than a cake."), part.story([["Sketch", "Paper and a biro. If it isn't funny here, it won't be later."], ["Sculpt", "Simple shapes, inflated until they look happy."], ["Light", "One big window, one small lamp. Like in a kitchen."], ["Render", "I go for a walk. The computer sweats."]], { bg: "swatch:sky", side: true }), part.compare({ h: "Clay to candy", before: "Grey untextured model of a cherry", after: "Finished chrome cherry on pink", tags: ["Model", "Render"] })]],
      ["Shop", "/shop", () => [intro.beside("Shop", "Bits to\nplay with", "Models, textures and prints. Use them for work, too."), part.grid({ items: [["Fruit pack", "12 models", "€28"], ["Soft shaders", "30 materials", "€35"], ["Jelly alphabet", "26 letters", "€42"], ["Cherry print", "50 x 50 cm", "€60"]], cols: 4, tall: 4 })]],
    ],
  }),
);

const typedesigner = template(
  {
    id: "type-designer",
    name: "Grotto Type",
    kind: "Type designer",
    hint: "Letters as the picture: an enormous Aa, specimens in rows and licences.",
    theme: palette("Grotto Type", ["#e8ff66", "#d8f04a", "#111111", "#45482c", "#111111", "#e8ff66", "#111111", "#e8ff66"], ["Epilogue", "Epilogue"], { size: 17, extra: { paper: "#fbffe4", moss: "#7e8a2d" } }),
    look: { weight: 700, label: "mono", move: "rise", picture: "tone", button: 0, tones: ["swatch:paper", "theme:dark", "swatch:moss"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Fonts", "/fonts"], ["Custom", "/custom"], ["Licences", "/licences"]], ["Try free", "/licences"]),
    footer: () => foot.giant("Qwerty", [["Foundry", "Grotto Type\nThe Hague"], ["Write", MAIL], ["Follow", "Instagram\nFonts In Use"]], "© Grotto Type"),
    pages: [
      ["Home", "/", () => [
        hero.number({ l: "Type foundry", figure: "Aa", h: "Fonts with a low voice and good posture.", t: "Six families, drawn slowly by one person. Free to try, fair to buy.", b: ["See the fonts", "/fonts"], max: 48 }),
        part.strip(["ÆØÅ", "Čačak", "Straße", "¿Qué?", "Łódź", "fjord"], { size: 150, bg: "theme:dark" }),
        part.rows({ h: "The library", items: [["Basalt", "Sans, 18 styles", "Specimen"], ["Marrow", "Soft serif, 12 styles", "Specimen"], ["Tunnel", "Condensed, 9 styles", "Specimen"], ["Pebble Mono", "For code and receipts", "Specimen"]], href: "/fonts" }),
        part.statement({ l: "How I draw", h: "The letter n takes a week. After that, the h, m and u nearly draw themselves. The s will hate you to the end.", max: 60 }),
        part.columns({ numbers: true, items: [["380 languages", "Including yours, probably. Write to me if it's not."], ["Variable", "Every family comes as one small file."], ["No tricks", "One price, no page views to count."]] }),
      ]],
      ["Fonts", "/fonts", () => [intro.plain("Fonts", "Six families", "Each of them started as a mistake in the one before."), part.cards({ items: [["18 styles", "Basalt", "A sturdy sans for signs, apps and shouting politely."], ["12 styles", "Marrow", "A warm serif for books, menus and bad news."], ["9 styles", "Tunnel", "Tall and narrow. Fits long words in small places."], ["4 styles", "Pebble Mono", "Every letter the same width, none of them bored."], ["2 styles", "Lantern", "Display. Use it big or not at all."], ["6 styles", "Gravel", "A bit rough. Good for beer."]], cols: 3, fills: ["swatch:paper", "theme:dark", "theme:surface"], tall: 4 })]],
      ["Custom", "/custom", () => [intro.beside("Custom", "Your own\nletters", "For brands that are tired of looking like each other."), part.timeline({ h: "Three to\nnine months", items: [["Weeks 1 to 3", "Looking", "At your old logos, your signs and your handwriting."], ["Weeks 4 to 8", "Sketches", "Three directions, eleven letters each."], ["Months 3 to 8", "Drawing", "All 900 of them."], ["Month 9", "Party", "You type your name. It's quite a moment."]] }), part.wide("Printed proofs covered in red corrections", 8)]],
      ["Licences", "/licences", () => [intro.center("Licences", "One simple\nprice", "Desktop, web and app in one licence, by company size."), part.tiers({ items: [["Trial", "€0", "for ever", ["All fonts", "Sketches and pitches"]], ["Studio", "€180", "per family, up to 10 people", ["Desktop, web, app", "Any client"], true], ["Company", "€900", "per family, any size", ["Everything", "A call if something breaks"]]], b: ["Get it", `mailto:${MAIL}`] })]],
    ],
  }),
);

const wedding = template(
  {
    id: "wedding-photographer",
    name: "Golden Hour",
    kind: "Wedding photographer",
    hint: "Slides across the whole screen first, then champagne tones, real weddings and prices.",
    theme: palette("Golden Hour", ["#fdf9f3", "#f5ebdd", "#33291f", "#75675a", "#8a5a2b", "#ffffff", "#33291f", "#fbf2e4"], ["Cormorant Garamond", "Figtree"], { size: 18, radius: 4, extra: { champagne: "#ead3b0", petal: "#e9c7bd", sage: "#bfc8b2" } }),
    look: { weight: 500, label: "caps", move: "fade", picture: "drift", button: 99, tones: ["swatch:champagne", "swatch:petal", "swatch:sage"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Weddings", "/weddings"], ["Prices", "/prices"], ["About us", "/about"], ["Dates", "/dates"]], { size: 60 }),
    footer: () => foot.invite("Is your date\nstill free?", ["Ask us", "/dates"], [["Based in", "Lake Bled, Slovenia\nWe travel happily"], ["Write", MAIL], ["See more", "Instagram\nPinterest"]], "© Golden Hour Weddings", { bg: "swatch:champagne" }),
    pages: [
      ["Home", "/", () => [
        hero.slides({ l: "Wedding photography", h: "The day, as\nit felt", t: "We're Ana and Rok. We photograph weddings together, quietly, and we always stay for the dancing.", b: ["See weddings", "/weddings"], pics: ["Couple running through a meadow at sunset", "Grandfather wiping his eye", "First dance from above", "Rain, one umbrella, much laughter"], height: 9 }),
        part.stagger({ h: "Lately", go: ["All weddings →", "/weddings"], items: [["Eva and Luka", "Vineyard, September"], ["Tom and Jan", "City hall, a Tuesday"], ["Mei and Peter", "Mountain hut, snow"], ["Sara and Ilija", "Three hundred guests, one trumpet"]] }),
        part.columns({ items: [["We don't pose you", "We might ask you to walk to the big tree. That's as far as it goes."], ["We're two", "One of us sees you, the other sees your mother seeing you."], ["You'll wait three weeks", "Not three months. Then a box arrives."]] }),
        part.quote({ h: "“We didn't notice you all day. Then we saw the pictures and realised you'd noticed everything.”", who: "Eva and Luka", bg: "swatch:petal", max: 62 }),
      ]],
      ["Weddings", "/weddings", () => [intro.center("Weddings", "Eva and Luka", "A vineyard in September, 80 guests, one runaway dog."), part.wide("Long table under fairy lights between vines", 9), part.wall({ pics: ["Dress on a hanger", "Buttonhole, shaky hands", "Dog with a bow tie", "Vows, seen from the back", "Confetti", "Shoes off, dancing", "Cake, before", "Cake, after", "Two people in the last light"] })]],
      ["Prices", "/prices", () => [intro.plain("Prices", "What it costs", "Travel within 200 km is included. Beyond that, we share the petrol."), part.tiers({ items: [["Small", "€1,200", "up to 4 hours", ["One of us", "200 pictures"]], ["The whole day", "€2,600", "up to 12 hours", ["Both of us", "600 pictures", "A box of prints"], true], ["Weekend", "€3,900", "two days", ["Both of us", "900 pictures", "Album, 80 pages"]]], b: ["Check your date", "/dates"] }), part.faq({ h: "You might\nwonder", items: [["What if it rains?", "Then you get rain pictures. They're our favourite."], ["Do we need to feed you?", "Yes please."], ["Black and white too?", "Always a few."]], bg: "theme:surface" })]],
      ["About us", "/about", () => [intro.picture("About us", "Ana and Rok", "We met at a wedding. She was the photographer, he was the photographer. It was a booking mistake.", "Ana and Rok holding cameras, wind in hair"), part.stats([["214", "weddings"], ["11", "years"], ["9 kg", "of cake, roughly"]])]],
      ["Dates", "/dates", () => [part.contact({ l: "Dates", h: "Tell us\nthe date", t: "We take twenty weddings a year. Write early, and tell us how you met.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Free in 2027", "9 May, 20 June\nmost of October"], ["Reply", "Within two days"], ["Call", "+00 000 000 000"]], pic: "Polaroid pinned to a calendar" })]],
    ],
  }),
);

const makeup = template(
  {
    id: "makeup-artist",
    name: "Rouge by Inès",
    kind: "Make-up artist",
    hint: "Lipstick red card over a wide close-up, glossy and confident.",
    theme: palette("Rouge by Inès", ["#fff6f4", "#ffe5df", "#2a0f12", "#76525a", "#c0142f", "#ffffff", "#2a0f12", "#fff0ec"], ["DM Serif Display", "DM Sans"], { size: 17, radius: 6, extra: { nude: "#e9bfa8", rose: "#f08c9b", plum: "#6b1c36" } }),
    look: { weight: 400, label: "caps", move: "rise", picture: "slowzoom", button: 99, tones: ["swatch:nude", "swatch:rose", "swatch:plum"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Faces", "/faces"], ["Services", "/services"], ["Lessons", "/lessons"]], ["Book Inès", `mailto:${MAIL}`]),
    footer: () => foot.mail("Bookings", MAIL, "© Rouge by Inès, Brussels", { bg: "swatch:nude" }),
    pages: [
      ["Home", "/", () => [
        hero.overlap({ l: "Make-up artist", h: "Your face,\nturned up\na little", t: "For cameras, weddings and Tuesday nights. Cruelty free, waterproof where it matters.", b: ["See faces", "/faces"], pics: ["Close-up of red lips and freckles"], height: 11, max: 92 }),
        part.grid({ h: "Three moods", items: [["Barely there", "Skin, but rested"], ["Red lip", "Everything else can wait"], ["Full drama", "Bring sunglasses for the way home"]], cols: 3, tall: 6 }),
        part.statement({ l: "My rule", h: "If your friends say 'nice make-up', I did too much. If they say 'you look well', we're done.", fill: true }),
        part.prices({ h: "Popular", groups: [["On you", [["Evening", "€75", "45 minutes"], ["Bridal", "€240", "With trial"], ["Photo shoot", "€190", "Half a day"]]], ["With you", [["Lesson", "€95", "90 minutes"], ["With a friend", "€150", "Two hours, bubbles"]]]], bg: "theme:surface" }),
        part.quotes({ items: [["I cried at noon and it held until four in the morning.", "Laure, bride"], ["She made me look awake. I have twins.", "Sofie"], ["Our go-to for every campaign.", "Producer"]], fills: ["swatch:nude", "swatch:rose", "theme:surface"] }),
      ]],
      ["Faces", "/faces", () => [intro.beside("Faces", "Faces", "No filters. The light helped a bit.", { max: 220 }), part.wall({ pics: ["Glitter tear", "Bare skin, wet hair", "Graphic liner", "Bride, laughing", "Gold lids", "Seventy and radiant", "Red lip, black hat", "Editorial blue", "Man with powder brush"], edge: true })]],
      ["Services", "/services", () => [intro.center("Services", "Where are\nyou going?", "I come to you within Brussels, and further for good coffee."), part.cards({ items: [["Weddings", "You, your mum and the friend who cries", "Trial, the day itself and touch-ups until dinner."], ["Camera", "Shoots and films", "I read the call sheet and bring my own chair."], ["Evenings", "Out tonight", "Forty-five minutes, at your place."]], fills: ["swatch:rose", "swatch:plum", "swatch:nude"], tall: 4 })]],
      ["Lessons", "/lessons", () => [intro.picture("Lessons", "Bring your\nown bag", "We tip it on the table, throw half of it away and learn to use the rest.", "Open make-up bag on a white table"), part.steps({ h: "Ninety minutes", items: [["Sort", "What's old, what's gold."], ["Skin", "The part most people skip."], ["Eyes", "You do one, I do one."], ["Lips", "Finding your red."]] })]],
    ],
  }),
);

const interiorstylist = template(
  {
    id: "interior-stylist",
    name: "Casa Quieta",
    kind: "Interior stylist",
    hint: "Clay and lime plaster: one quiet line across the page and rooms shown large.",
    theme: palette("Casa Quieta", ["#efe9df", "#e0d6c6", "#2e2721", "#6a5e52", "#7b4a2d", "#ffffff", "#2e2721", "#efe9df"], ["Marcellus", "Work Sans"], { size: 17, radius: 2, extra: { clay: "#c08e6c", lime: "#d8d2bf", olive: "#8d8a62" } }),
    look: { weight: 400, label: "dash", move: "fade", picture: "drift", tones: ["swatch:lime", "swatch:clay", "swatch:olive"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Rooms", "/rooms"], ["Services", "/services"]], ["Get in touch", `mailto:${MAIL}`], { plain: true }),
    footer: () => foot.giant("Quieta", [["Studio", "Carrer de la Mar 14\nPalma"], ["Write", MAIL], ["Follow", "Instagram\nPinterest"]], "© Casa Quieta", { bg: "swatch:clay" }),
    pages: [
      ["Home", "/", () => [
        hero.poster({ l: "Interior styling, Mallorca", h: "Rooms that exhale", t: "I style homes, small hotels and shoots with old things, natural light and a lot of leaving out.", b: ["See rooms", "/rooms"], pics: ["Plastered room with one linen armchair"], height: 10 }),
        part.columns({ items: [["Homes", "From one corner to the whole house."], ["Hotels", "Twelve rooms, twelve moods, one laundry list."], ["Shoots", "Props, sets and flowers that last until wrap."]] }),
        part.project({ name: "Finca Olivera", line: "An old farmhouse, five bedrooms, no television.", pic: "Kitchen with stone sink and copper pans", go: ["See rooms →", "/rooms"], height: 9 }),
        part.project({ name: "Hotel Mar i Pi", line: "Twelve rooms above a very small harbour.", pic: "Bed with white linen and a sea view", go: ["See rooms →", "/rooms"], flip: true, height: 9 }),
        part.manifesto({ h: "Most rooms don't need more. They need the wrong lamp to leave.", bg: "swatch:lime", max: 64 }),
      ]],
      ["Rooms", "/rooms", () => [intro.plain("Rooms", "Quiet corners", "Photographed on ordinary days, with the beds made for once."), part.wall({ pics: ["Reading chair by a window", "Shelf with three bowls", "Bathtub under a beam", "Hallway in afternoon light", "Table for ten", "Terrace, shade"] }), part.slider({ h: "Finca Olivera", pics: ["Entrance", "Kitchen", "Main bedroom", "Courtyard at night"] })]],
      ["Services", "/services", () => [intro.picture("Services", "How we could\nwork together", "Always starting with a visit, a tape measure and an honest question about how you live.", "Material samples on a stone table"), part.steps({ h: "A project", items: [["Visit", "Two hours in your home. €150."], ["Plan", "A board, a budget, a shopping list."], ["Hunt", "Markets, workshops, your own attic."], ["Style", "Three days. You go to the beach."]] }), part.faq({ h: "Good to\nknow", items: [["Do we have to buy everything new?", "Please don't."], ["Do you work outside Mallorca?", "Yes, with boats, trains and patience."], ["What does it cost?", "Rooms start at €1,800, with furniture on top."]], bg: "theme:surface" })]],
    ],
  }),
);

const gamedesigner = template(
  {
    id: "game-designer",
    name: "Dragonet",
    kind: "Game designer",
    hint: "A dashboard of bright tiles, levels instead of a CV, and a dragon somewhere.",
    theme: palette("Dragonet", ["#1d2145", "#2b3066", "#f5f3ff", "#b3b6dd", "#ffcc33", "#1d2145", "#12152f", "#f5f3ff"], ["Unbounded", "Outfit"], { size: 17, radius: 20, extra: { slime: "#7fe0a0", lava: "#ff7f5e", berry: "#b48cff" } }),
    look: { weight: 700, label: "tag", move: "rise", picture: "hoverzoom", button: 14, corner: 20, tones: ["swatch:berry", "swatch:lava", "swatch:slime"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Games", "/games"], ["Levels", "/levels"]], ["New game", `mailto:${MAIL}`]),
    footer: () => foot.invite("Continue?", ["Insert coin", `mailto:${MAIL}`], [["Play", "Steam\nitch.io"], ["Talk", `${MAIL}\nDiscord`], ["Based in", "Kraków\n(save point nearby)"]], "© Dragonet Games", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.bento({ l: "Game designer", h: "I make small\ngames about\nbig feelings", t: "Puzzles, stories and one farming game where the cows are in charge.", b: ["Play something", "/games"], fact: ["6", "games out, two that my mum finished"], note: ["Now building: Moth Post", "You deliver letters. At night. As a moth."], pics: ["Screenshot of a glowing forest", "Cow with a clipboard", "Moth carrying a letter"], tiles: ["swatch:berry", "swatch:slime", "swatch:lava"], max: 72 }),
        part.stats([["410k", "players"], ["96%", "positive reviews"], ["1", "dragon, hidden"]]),
        part.rows({ h: "Pick a game", items: [["Moth Post", "Story, coming in autumn", "Wishlist"], ["Cow Boss", "Farming, upside down", "Play"], ["Lighthouse Keeper", "Puzzles in fog", "Play"]], href: "/games" }),
        part.cards({ h: "Player classes I team up with", items: [["Studios", "Level design", "I make rooms people want to stay in."], ["Museums", "Playful exhibits", "Learn something by accident."], ["Schools", "Workshops", "A class makes a game in a day."]], fills: ["swatch:slime", "swatch:berry", "swatch:lava"] }),
      ]],
      ["Games", "/games", () => [intro.center("Games", "Choose\nyour quest", "All playable in an evening. I respect your bedtime."), part.grid({ items: [["Moth Post", "Story, autumn 2027"], ["Cow Boss", "Farming, 2025"], ["Lighthouse Keeper", "Puzzle, 2023"], ["Sock Golem", "Platformer, 2021"], ["Tiny Trial", "Courtroom, 2020"], ["Untitled Pigeon", "Jam game, 48 hours"]], cols: 3, tall: 4 }), part.quote({ h: "“I got emotional about a sock.”", who: "Player review", max: 72 })]],
      ["Levels", "/levels", () => [intro.plain("Levels", "Level 34", "Also known as my CV."), part.timeline({ h: "Progress", items: [["Level 34", "Dragonet", "My own studio. Two people, one plant."], ["Level 28", "Senior level designer", "Big studio, bigger dragons."], ["Level 22", "Junior", "I placed 4,000 barrels."], ["Level 9", "First game", "On graph paper. Unbeatable, by mistake."]] }), part.specs({ h: "Inventory", items: [["Engines", "Unity, Godot"], ["Languages", "Polish, English, basic Orc"], ["Weakness", "Deadlines with boss music"]], bg: "theme:surface" })]],
    ],
  }),
);

const landscape = template(
  {
    id: "landscape-photographer",
    name: "Far Weather",
    kind: "Landscape photographer",
    hint: "A slow, dark first screen for one huge picture, with places, prints and workshops.",
    theme: palette("Far Weather", ["#10181c", "#1b272d", "#e8eef0", "#9fb0b7", "#9ed0d9", "#10181c", "#0a1013", "#e8eef0"], ["Spectral", "Figtree"], { size: 17, extra: { fjord: "#365661", glacier: "#a9c3ca", moss: "#5b6b4a" } }),
    look: { weight: 400, label: "caps", move: "blur", picture: "slowzoom", headline: "focus", button: 0, tones: ["swatch:fjord", "swatch:glacier", "swatch:moss"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Places", "/places"], ["Prints", "/prints"], ["Workshops", "/workshops"]], ["Contact", `mailto:${MAIL}`], { pin: true, outline: true, bg: "theme:dark" }),
    footer: () => foot.giant("Far Weather", [["Write", MAIL], ["Follow", "Instagram\nMonthly letter"], ["Usually", "Somewhere without signal"]], "© Far Weather, Ísold Jónsdóttir"),
    pages: [
      ["Home", "/", () => [
        hero.photo({ l: "Landscape photography", h: "Waiting for\nthe light", t: "Pictures from cold places, made slowly and on foot. By Ísold Jónsdóttir.", b: ["See places", "/places"], facts: [["64° N", "home"], ["38", "winters"], ["1 in 400", "pictures I keep"]], rows: 12, fx: { bg: { id: "grain" } } }),
        part.wide("Black beach with one line of white surf", 10),
        part.statement({ l: "Field notes", h: "Eleven days in a tent, ten of them grey. On the last morning the fog opened for four minutes. That's the picture.", fill: true }),
        part.wide("Fog opening over a valley", 10),
        part.grid({ h: "Prints", go: ["All prints →", "/prints"], items: [["Four minutes", "100 x 70 cm", "€690"], ["Surf line", "120 x 60 cm", "€740"], ["Moss study 3", "50 x 50 cm", "€280"]], cols: 3, tall: 5 }),
      ]],
      ["Places", "/places", () => [intro.plain("Places", "North, and\nnorth of that", "Three long projects. None of them is finished."), part.project({ name: "Highlands", line: "2015 to now, always in autumn.", pic: "Red hills under low cloud", go: ["Prints →", "/prints"], height: 9 }), part.project({ name: "Ice edge", line: "Eastern Greenland, spring.", pic: "Broken ice from above", go: ["Prints →", "/prints"], flip: true, height: 9 })]],
      ["Prints", "/prints", () => [intro.beside("Prints", "For a\nquiet wall", "Printed on cotton paper, signed, in editions of 30."), part.grid({ items: [["Four minutes", "100 x 70 cm", "€690"], ["Surf line", "120 x 60 cm", "€740"], ["Moss study 3", "50 x 50 cm", "€280"], ["Red hill", "90 x 60 cm", "€560"]], cols: 2, tall: 6 }), part.facts(["Worldwide shipping, insured", "Framing in oak", "Certificate included"], { bg: "theme:surface" })]],
      ["Workshops", "/workshops", () => [intro.picture("Workshops", "Come and be\ncold with me", "Five days, six people, early mornings and good soup.", "Six people with tripods on a ridge"), part.specs({ h: "Next dates", items: [["2 to 6 March", "Ice caves, two places left"], ["12 to 16 June", "Midnight sun, full"], ["20 to 24 September", "Autumn highlands"], ["Price", "€1,450 with bed and soup"]] }), part.nudge({ h: "Save a place", t: "You need warm boots and any camera at all.", b: ["Write to Ísold", `mailto:${MAIL}`], bg: "swatch:fjord" })]],
    ],
  }),
);

const researcher = template(
  {
    id: "ux-researcher",
    name: "Ask Mirela",
    kind: "UX researcher",
    hint: "Notebook grid, highlighter colours and facts beside the headline. Smart and approachable.",
    theme: palette("Ask Mirela", ["#fdfdf8", "#f0f1e4", "#202427", "#5d6468", "#17654f", "#ffffff", "#202427", "#fdfdf8"], ["Space Grotesk", "Work Sans"], { size: 17, radius: 8, extra: { marker: "#f6f07a", note: "#ffd3c4", chart: "#bfe0d4" } }),
    look: { weight: 500, label: "dash", move: "slide", picture: "wipe", tones: ["swatch:chart", "swatch:marker", "swatch:note"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("User research for teams\nwho like being wrong early", [["Studies", "/studies"], ["Methods", "/methods"], ["About", "/about"]]),
    footer: () => foot.mail("Ask me anything", MAIL, "© Mirela Stan, Bucharest", { bg: "swatch:marker" }),
    pages: [
      ["Home", "/", () => [
        hero.facts({ l: "UX researcher", h: "Have you\nasked them?", t: "I talk to the people who use your product, and come back with answers you can build on Monday.", b: ["See studies", "/studies"], b2: ["Write to me", `mailto:${MAIL}`], facts: [["1,140", "interviews"], ["9", "years"], ["17", "countries"], ["83%", "of ideas changed"]], pics: ["Two people talking over a paper prototype", "Wall of sticky notes"], fx: { bg: { id: "lines", amount: 25 } } }),
        part.cards({ h: "Things I've heard", items: [["Bank app", "“I just press the blue one and pray.”", "They changed the blue one."], ["Pharmacy", "“I take a photo of the screen, for my son.”", "Now there's a share button."], ["Bus tickets", "“I never knew you could scroll.”", "Neither did forty percent of users."]], fills: ["swatch:marker", "swatch:note", "swatch:chart"], tall: 4 }),
        part.timeline({ h: "Three weeks,\nstart to end", items: [["Days 1 to 3", "Agree on the question", "One question. Not eleven."], ["Days 4 to 10", "Talk to people", "Eight to twelve is usually enough."], ["Days 11 to 13", "Make sense", "Patterns, quotes, surprises."], ["Day 15", "Tell the story", "In the room, with clips. No 80-page report."]], bg: "theme:surface" }),
        part.quote({ h: "“We saved six months by finding out in week two that nobody wanted it.”", who: "Head of product" }),
      ]],
      ["Studies", "/studies", () => [intro.plain("Studies", "Questions I've\nanswered", "Shared with permission, and with names removed."), part.listing({ items: [["Why do people quit at step three?", "Because step three asks for a number nobody carries around.", "Insurance, 2026", ["Ask for the story", `mailto:${MAIL}`]], ["Who's the app for, really?", "Not for patients. For their daughters.", "Health, 2025", ["Ask for the story", `mailto:${MAIL}`]], ["Do they trust the map?", "Yes, until it's wrong once.", "Transport, 2024", ["Ask for the story", `mailto:${MAIL}`]]] })]],
      ["Methods", "/methods", () => [intro.beside("Methods", "The right\nquestion,\nthe right way", "Small, quick and close to real life."), part.tabs({ h: "When to use what", items: [["Interviews", "When you don't know what you don't know.\nEight to twelve people, one hour each."], ["Usability tests", "When you have something to click.\nFive people find most of it."], ["Diary studies", "When it happens over weeks.\nPeople send you photos of their fridge. It's wonderful."], ["Surveys", "When you already know the answers and need to know how many."]] })]],
      ["About", "/about", () => [intro.picture("About", "Professionally\nnosy", "I studied sociology, waited tables for years, and learned more about people from the second.", "Mirela with a notebook in a café"), part.columns({ items: [["I speak", "Romanian, English, French, and fluent silence."], ["I teach", "Your team, so that you need me less."], ["I don't", "Write reports nobody reads."]], numbers: true })]],
    ],
  }),
);

const actor = template(
  {
    id: "actor",
    name: "Jonas Wilde",
    kind: "Actor",
    hint: "Theatre-curtain green with a stepped title, reel, credits and dates on stage.",
    theme: palette("Jonas Wilde", ["#0f2b25", "#183a32", "#f4ecd9", "#b1bfae", "#e6b85c", "#0f2b25", "#091c18", "#f4ecd9"], ["Playfair Display", "Work Sans"], { size: 17, extra: { velvet: "#8a2b2b", lamp: "#f0d9a0", sage: "#5e7f72" } }),
    look: { weight: 500, label: "serif", move: "rise", picture: "tone", button: 0, tones: ["swatch:sage", "swatch:velvet", "swatch:lamp"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Reel", "/reel"], ["Credits", "/credits"], ["On stage", "/stage"]], ["Agent", "/contact"]),
    footer: () => foot.small([["Reel", "/reel"], ["Credits", "/credits"], ["Contact", "/contact"]], "© Jonas Wilde. Please switch off your phones.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Actor, Copenhagen and London", h: "Villains,\nfathers,\none ghost", t: "Stage and screen for eighteen years. Equally happy with four hundred lines or none.", b: ["Watch the reel", "/reel"], pics: ["Portrait, half in shadow", "On stage with a lantern"] }),
        part.rows({ h: "Now and next", items: [["Hamlet's Ghost", "Royal Theatre, until 2 May", "Tickets"], ["The Harbour", "Series, second season in autumn", "Watch"], ["Small Bones", "Film, in post-production", "Soon"]], href: "/stage" }),
        part.quotes({ items: [["He does more with a pause than most do with a page.", "A daily newspaper"], ["Terrifying. My grandmother loved him.", "Audience member"], ["Wilde makes the villain the only one you'd invite to dinner.", "A film magazine"]] }),
        part.wide("Empty theatre seen from the stage", 9),
      ]],
      ["Reel", "/reel", () => [intro.center("Reel", "Two minutes", "Drama first, comedy after, dying at the end."), part.wide("Showreel still", 9), part.grid({ h: "Headshots", items: [["Serious", "For the drama"], ["Less serious", "For everything else"], ["With beard", "Six weeks' notice"]], cols: 3, tall: 6 })]],
      ["Credits", "/credits", () => [intro.plain("Credits", "Who I've been", "Selected. The tree in the school play isn't listed."), part.specs({ h: "Screen", items: [["The Harbour", "Detective Holm, two seasons"], ["Small Bones", "The father"], ["Winter Bank", "The man who opens the safe"]] }), part.specs({ h: "Stage", items: [["Hamlet's Ghost", "The ghost, naturally"], ["The Seagull", "Trigorin"], ["Twelfth Night", "Malvolio, in the stockings"]], bg: "theme:surface" }), part.specs({ h: "Useful", items: [["Languages", "Danish, English, German"], ["Skills", "Fencing, cello, falling down stairs"], ["Height", "187 cm"]] })]],
      ["On stage", "/stage", () => [intro.beside("On stage", "Come and\nwatch", "Tickets are sold by the theatres. I'll be the pale one."), part.timeline({ h: "This spring", items: [["12 April", "Hamlet's Ghost", "Royal Theatre, 19:30"], ["19 April", "Hamlet's Ghost", "Royal Theatre, 19:30, with a talk after"], ["2 May", "Last night", "Bring flowers, or don't."], ["8 June", "Reading", "Library garden, free"]] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Ask for me", t: "For film and stage, please talk to Karen. For readings, weddings and ghosts, write to me.", b: ["Write to Jonas", `mailto:${MAIL}`], cols: [["Agent", "Karen Lund\nLund & Partners"], ["Phone", "+00 000 000 000"], ["Based in", "Copenhagen\nand London"]], pic: "Dressing room mirror with bulbs" })]],
    ],
  }),
);

/** Portfolio: one person's work, from photographers to actors. */
export const TEMPLATES: SiteTemplate[] = [portfolio, photographer, illustrator, productdesigner, developer, motion, stylist, model, writer, musician, tattoo, painter, artist3d, typedesigner, wedding, makeup, interiorstylist, gamedesigner, landscape, researcher, actor];
