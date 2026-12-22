import { architecture } from "./architecture";
import { palette, template } from "./design";
import type { SiteTemplate } from "./kit";

const MAIL = "hello@example.com";
const PHONE = "+00 000 000 000";
/** Opening hours by day, Monday first. */
const daily = (from: string, to: string, closed: number[] = []): [string, string][][] => Array.from({ length: 7 }, (_, d) => (closed.includes(d) ? [] : [[from, to]]));

const officefor = template(
  {
    id: "architects-index",
    name: "Office for Walls",
    kind: "Architects",
    hint: "The projects are the page: a large numbered index in black, white and one cold blue.",
    theme: palette("Office for Walls", ["#f4f5f5", "#e4e7e8", "#111415", "#5c6467", "#1a4fd0", "#ffffff", "#111415", "#f4f5f5"], ["Space Grotesk", "Inter"], { size: 15, extra: { concrete: "#b5babb", zinc: "#8a9499", cobalt: "#7c9be8" } }),
    look: { weight: 500, label: "mono", move: "slide", picture: "wipe", button: 0, tones: ["swatch:concrete", "swatch:zinc", "swatch:cobalt"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Architects in Rotterdam\nEleven people, one saw", [["Work", "/work"], ["Office", "/office"], ["Contact", "/contact"]]),
    footer: () => foot.giant("Walls", [["Office", "Coolhaven 100\nRotterdam"], ["New work", MAIL], ["Jobs", "None now,\nwrite anyway"]], "© Office for Walls", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.index({ l: "Architects", h: "Built, mostly", t: "Houses, schools and one very serious bus shelter. We draw little, test a lot and stay until the roof's on.", items: [["House on a slope", "Private house, 2025", "Read"], ["Room for sixty", "Primary school, 2024", "Read"], ["Long barn", "Archive, 2023", "Read"], ["Shelter 14", "Bus stop, 2022", "Read"]], href: "/work", max: 130 }),
        part.wide("Concrete house stepping down a green slope", 10),
        part.statement({ l: "Position", h: "A wall decides what you hear, who you meet and where the light ends. So we take our time with walls.", max: 58 }),
        part.stats([["48", "projects built"], ["11", "people"], ["1", "prize we understood"]]),
        part.project({ name: "Room for sixty", line: "A school without corridors. The children noticed first.", pic: "Bright school hall with a wide wooden stair", go: ["All work", "/work"], flip: true }),
      ]],
      ["Work", "/work", () => [intro.plain("Work", "Forty-eight,\nand counting", "The ones we still like to visit."), part.project({ name: "House on a slope", line: "Four floors, no stairs longer than nine steps.", pic: "House of raw concrete at dusk", go: ["Ask about it", "/contact"] }), part.project({ name: "Long barn", line: "Ninety metres of archive behind one door.", pic: "Very long dark timber building in a field", go: ["Ask about it", "/contact"], flip: true }), part.project({ name: "Shelter 14", line: "It keeps the rain off. That was the brief.", pic: "Small steel bus shelter with one lamp", go: ["Ask about it", "/contact"] })]],
      ["Office", "/office", () => [intro.beside("Office", "Drawings on\nthe floor", "We share one long table and make models of everything, also the bad ideas."), part.team({ items: [["Femke Vos", "Partner"], ["Adil Rahimi", "Partner"], ["Joris Maas", "Models, saw"], ["Petra Lund", "Details"]] }), part.specs({ h: "How we\nwork", items: [["First talk", "Free, on site if we can"], ["Sketch", "Four weeks, fixed price"], ["Building", "We're there every week"]] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Got a\nplot?", t: "Or a barn, a roof, a problem. Send a photo and a rough budget.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Coolhaven 100\nRotterdam"], ["Call", PHONE], ["Visit", "Fridays, with cake"]] })]],
    ],
  }),
);

const interiorarch = template(
  {
    id: "interior-architects",
    name: "Soft Corners",
    kind: "Interior architecture",
    hint: "Plaster, walnut and moss with a card over the picture and rooms described like characters.",
    theme: palette("Soft Corners", ["#f5efe8", "#e9dfd3", "#2f2722", "#72645a", "#5c6b46", "#ffffff", "#2f2722", "#f5efe8"], ["Fraunces", "Manrope"], { size: 16, radius: 20, extra: { plaster: "#ddc7b4", walnut: "#8c634a", moss: "#9ba585" } }),
    look: { weight: 400, label: "plain", move: "fade", picture: "slowzoom", button: 99, corner: 20, tones: ["swatch:plaster", "swatch:moss", "swatch:walnut"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Rooms", "/rooms"], ["Approach", "/approach"], ["Studio", "/studio"]], ["Begin", "/begin"]),
    footer: () => foot.invite("Which room\nbothers you?", ["Tell us", "/begin"], [["Studio", "Grønnegade 12\nCopenhagen"], ["Write", MAIL], ["See", "Instagram"]], "© Soft Corners", { bg: "swatch:moss" }),
    pages: [
      ["Home", "/", () => [
        hero.overlap({ l: "Interior architecture", h: "Rooms that\nput an arm\naround you", t: "Homes and small hotels, planned from the inside out. We begin with where you drop your keys.", b: ["See rooms", "/rooms"], pics: ["Curved plaster wall with a built-in bench"], height: 11 }),
        part.stagger({ items: [["A kitchen for fighting", "Room for two cooks", "2025"], ["The long hallway", "Now it's a library", "2025"], ["Seven doors less", "A flat that breathes", "2024"], ["Hotel, quiet side", "Nine rooms", "2024"]] }),
        part.split({ l: "Materials", h: "Touch it\nfirst", t: "Every material spends a week on our own table, with coffee and children. If it survives, you'll get to choose it.", b: ["Our approach", "/approach"], pic: "Samples of wood, wool and clay on a table", bg: "swatch:plaster" }),
        part.quote({ h: "“We've stopped going out so much. It's become a problem.”", who: "Family Holm, Frederiksberg", max: 60 }),
      ]],
      ["Rooms", "/rooms", () => [intro.center("Rooms", "Recent\nones", "Lived in, not styled."), part.project({ name: "A kitchen for fighting", line: "Two sinks, two stoves, one island as a border.", pic: "Oak kitchen with a long island", go: ["Begin yours", "/begin"] }), part.project({ name: "The long hallway", line: "Fourteen metres of nothing, now with 900 books and a bench.", pic: "Narrow corridor lined with shelves", go: ["Begin yours", "/begin"], flip: true })]],
      ["Approach", "/approach", () => [intro.plain("Approach", "First we\nwatch", "One of us spends a morning in your home. We promise to look away from the laundry."), part.timeline({ h: "Then", items: [["Weeks 1 to 3", "Plan", "Where things go, and why they never did."], ["Weeks 4 to 9", "Design", "Drawings, samples, a model you can take apart."], ["After that", "Build", "Our joiners, our eyes, your key."]] })]],
      ["Studio", "/studio", () => [intro.picture("Studio", "Two sisters\nand a joiner", "Astrid draws, Maja argues and Henrik tells us what wood can really do.", "Two women and a man around a workbench"), part.columns({ items: [["Small on purpose", "Eight projects a year, no more."], ["Fixed prices", "Agreed before we lift a pencil."], ["Local hands", "Everything's made within forty kilometres."]] })]],
      ["Begin", "/begin", () => [part.contact({ l: "Begin", h: "Send us\nan honest\nphoto", t: "Don't tidy up. The mess tells us more than the floor plan does.", b: ["Write to us", `mailto:${MAIL}`], cols: [["First visit", "€180, taken off later"], ["Usual wait", "Two months"], ["Call", PHONE]], pic: "Untidy living room in afternoon light" })]],
    ],
  }),
);

const agency = template(
  {
    id: "estate-agent",
    name: "Keyhole",
    kind: "Estate agent",
    hint: "Fresh and direct in green and cream, with this week's viewings up front and honest listings.",
    theme: palette("Keyhole", ["#fbfaf2", "#edf0dc", "#16301f", "#566a5b", "#17643a", "#ffffff", "#16301f", "#fbfaf2"], ["Bricolage Grotesque", "Work Sans"], { size: 17, radius: 16, extra: { door: "#ee7b54", mint: "#bfe0c4", brass: "#e6c46b" } }),
    look: { weight: 700, label: "dot", move: "rise", picture: "hoverzoom", button: 99, corner: 16, tones: ["swatch:mint", "swatch:door", "swatch:brass"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Homes", "/homes"], ["Sell", "/sell"], ["Agents", "/agents"]], ["Value my home", "/sell"], { pin: true }),
    footer: () => foot.giant("Come in", [["Office", "Bath Street 70\nBristol"], ["Open", "Mon to Sat\n9 to 18"], ["Call", PHONE]], "© Keyhole", { bg: "swatch:mint" }),
    pages: [
      ["Home", "/", () => [
        hero.booking({ l: "Estate agents in Bristol", h: "Small kitchen.\nWe'll say so.", t: "We describe homes the way a friend would. You'll waste fewer Saturdays.", b: ["See homes", "/homes"], card: { title: "Viewings this week", lines: [["Thu 17:30", "Terrace in Bedminster"], ["Sat 10:00", "Flat with harbour view"], ["Sat 11:30", "Odd house, Totterdown"]], b: ["Book a viewing", "/homes"] }, pics: ["Colourful terraced houses on a hill"], panel: "swatch:brass" }),
        part.listing({ h: "Just in", go: ["All homes →", "/homes"], items: [["Terrace with a fig tree", "Three bedrooms, lovely light, stairs like a ladder.", "Bedminster, 94 m²", ["£425,000", "/homes"]], ["Flat, harbour side", "One bedroom, big view, gulls at five in the morning.", "Harbourside, 51 m²", ["£310,000", "/homes"]], ["The odd one", "Five levels, no right angles. You'll love it or leave.", "Totterdown, 122 m²", ["£540,000", "/homes"]]] }),
        part.stats([["23 days", "from photo to offer"], ["98.6%", "of the asking price"], ["1%", "is our fee"]], { bg: "swatch:mint" }),
        part.quotes({ items: [["The listing said 'needs love'. It did. It got it.", "Tara and Joe"], ["They told us to wait two months. We made £20,000 more.", "Mr. Adeyemi"], ["I laughed at a floor plan.", "Beth"]] }),
      ]],
      ["Homes", "/homes", () => [intro.plain("Homes", "With flaws\nand all", "Every one visited, measured and gossiped about by us."), part.grid({ items: [["Terrace with a fig tree", "Bedminster, 3 bed", "£425k"], ["Flat, harbour side", "Harbourside, 1 bed", "£310k"], ["The odd one", "Totterdown, 4 bed", "£540k"], ["Quiet semi", "Horfield, 3 bed", "£465k"], ["Top floor, no lift", "Clifton, 2 bed", "£395k"], ["Needs everything", "Fishponds, 3 bed", "£285k"]], cols: 3 }), part.nudge({ h: "Hear first", t: "Tell us what you're after and we'll call before it goes online.", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:brass" })]],
      ["Sell", "/sell", () => [intro.beside("Sell", "What's it\nworth?", "A real person, half an hour, a real number. Free, and no calls for a month after."), part.steps({ h: "Selling, briefly", items: [["Value", "We visit and tell you what we see."], ["Prepare", "What to paint. What to leave."], ["Show", "We do the viewings, you have lunch."], ["Sign", "And we chase the solicitors."]] }), part.invite({ h: "Shall we\ncome round?", b: ["Ask for a valuation", `mailto:${MAIL}`], bg: "theme:accent" })]],
      ["Agents", "/agents", () => [intro.center("Agents", "Four people\nwith keys", "All of them live here. None of them says 'deceptively spacious'."), part.team({ items: [["Nell", "Knows every street"], ["Omar", "Knows every price"], ["Fran", "Knows every solicitor"], ["Dai", "Knows every plumber"]] })]],
    ],
  }),
);

const villas = template(
  {
    id: "luxury-homes",
    name: "Costa & Vale",
    kind: "Luxury property",
    hint: "Full-width slides, sea light and very few words, with villas presented one at a time.",
    theme: palette("Costa & Vale", ["#f9f7f3", "#ece7dd", "#1d2328", "#69707a", "#7a5a34", "#ffffff", "#1d2328", "#f9f7f3"], ["Cormorant Garamond", "Manrope"], { size: 16, extra: { limestone: "#d6cab5", aegean: "#7f9db0", olive: "#a3a382" } }),
    look: { weight: 500, label: "caps", move: "blur", picture: "drift", headline: "words", button: 0, tones: ["swatch:aegean", "swatch:limestone", "swatch:olive"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Villas", "/villas"], ["Selling", "/selling"], ["Contact", "/contact"]], { size: 50 }),
    footer: () => foot.small([["Villas", "/villas"], ["Selling", "/selling"], ["Contact", "/contact"]], "© Costa & Vale, Mallorca. Prices on request, answers within the hour.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.slides({ l: "Private homes on the Balearics", h: "Twelve houses.\nNo more.", t: "We represent a dozen homes at a time, so we know where the light falls in each of them.", b: ["See the villas", "/villas"], pics: ["White villa above a turquoise bay", "Stone terrace with an old olive tree", "Pool at dusk, lights on the hill"], max: 130 }),
        part.project({ name: "Son Real", line: "Six bedrooms, a private path to the sea and a fig orchard nobody has photographed.", pic: "Limestone house among fig trees", go: ["More", "/villas"], height: 10 }),
        part.project({ name: "Casa Vent", line: "Glass on three sides, built in 1971 and restored by the same architect.", pic: "Modernist glass house on a cliff", go: ["More", "/villas"], flip: true, height: 10 }),
        part.manifesto({ h: "Half of our homes are never advertised. If you're looking for quiet, start with a conversation.", max: 60 }),
      ]],
      ["Villas", "/villas", () => [intro.center("Villas", "Available\nnow", "And a few we can only tell you about in person."), part.stagger({ items: [["Son Real", "Artà, 6 bedrooms, 4 ha", "€8.4 M"], ["Casa Vent", "Deià, 4 bedrooms, sea", "€6.9 M"], ["The Mill", "Pollença, 5 bedrooms", "€4.2 M"], ["Harbour House", "Port de Sóller, 4 bedrooms", "€5.1 M"]] })]],
      ["Selling", "/selling", () => [intro.picture("Selling", "Quietly,\nif you like", "No sign, no portal, no strangers on Sunday. We call the four people who should see it.", "Closed wooden gate in a stone wall"), part.columns({ items: [["We stay a night", "To hear the house before we describe it."], ["We photograph once", "In the right week, not the next one."], ["We qualify first", "Nobody visits without a reason."]], numbers: true })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Let us\nshow you\nthe island", t: "Tell us what a perfect morning looks like. We'll suggest three houses, not thirty.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Carrer de Sant Feliu 8\nPalma"], ["Private line", PHONE], ["Languages", "ES, EN, DE, FR"]], pic: "View from a car along a coastal road" })]],
    ],
  }),
);

const newbuild = template(
  {
    id: "new-development",
    name: "Orchard Works",
    kind: "New development",
    hint: "One huge number of homes, brick and leaf colours, floor plans in tabs and a build timeline.",
    theme: palette("Orchard Works", ["#f7f3ec", "#eadfce", "#2c1f1a", "#6e5d54", "#a63d22", "#ffffff", "#2c1f1a", "#f7f3ec"], ["Archivo", "Work Sans"], { size: 16, radius: 6, extra: { brick: "#cb7353", leaf: "#90a878", sky: "#bcd0d8" } }),
    look: { weight: 800, label: "mono", move: "rise", picture: "unzoom", button: 6, corner: 6, tones: ["swatch:leaf", "swatch:brick", "swatch:sky"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Homes", "/homes"], ["Place", "/place"], ["Progress", "/progress"]], ["Register", "/register"], { pin: true }),
    footer: () => foot.giant("Move in", [["Show flat", "Cider Lane 2\nLeeds"], ["Open", "Thu to Sun\n11 to 17"], ["Call", PHONE]], "© Orchard Works. Pictures show the plan, details may change.", { bg: "swatch:brick" }),
    pages: [
      ["Home", "/", () => [
        hero.number({ l: "Homes left", figure: "31", h: "Brick homes around an old orchard, ready from next spring.", t: "One to four bedrooms, thick walls, warm floors and forty-two apple trees that were here first.", b: ["See the homes", "/homes"], pics: ["Brick courtyard with apple trees, drawing"] }),
        part.bento({ h: "In the yard", items: [["42", "Apple trees", "Pick your own. Literally."], ["1", "Tool shed", "Shared."], ["A", "Energy", "Low bills."], ["180", "Bike spots", "And a lift that fits a cargo bike."]], pic: "Children under an apple tree", fills: ["swatch:leaf", "swatch:sky", "theme:surface", "swatch:brick"] }),
        part.split({ l: "The old factory", h: "It used to\nmake cider", t: "We kept the chimney, the brick and the smell in September. Everything else is new and well insulated.", b: ["The place", "/place"], pic: "Old brick factory with a chimney", bg: "theme:surface" }),
        part.nudge({ h: "Come and\nstand in it", t: "The show flat is open Thursday to Sunday. There's cider.", b: ["Register", "/register"], bg: "swatch:leaf" }),
      ]],
      ["Homes", "/homes", () => [intro.plain("Homes", "From one\nto four", "Every home has a balcony or a garden. No exceptions."), part.tiers({ items: [["One bedroom", "£215k", "from 46 m²", ["Balcony", "9 left"]], ["Two bedrooms", "£295k", "from 68 m²", ["Two sides of light", "14 left"], true], ["House", "£445k", "from 112 m²", ["Garden and roof terrace", "8 left"]]], b: ["Ask for the plans", `mailto:${MAIL}`] }), part.tabs({ h: "What's inside", items: [["Walls", "Brick outside, clay plaster inside.\nYou can hang a shelf wherever you like."], ["Heat", "Warm floors, fresh air without opening a window.\nAbout £35 a month for a two-bedroom."], ["Kitchen", "Birch and steel, with proper drawers.\nLeave it out and pay less if you've got your own."]], bg: "theme:surface" })]],
      ["Place", "/place", () => [part.visit({ l: "Place", h: "Eleven\nminutes from\nthe station", address: "Holbeck, Leeds, United Kingdom", t: "On foot, along the canal. School, bakery and a pub with a piano on the way.", b: ["Register", "/register"], hours: daily("11:00", "17:00", [0, 1, 2]) })]],
      ["Progress", "/progress", () => [intro.beside("Progress", "Where we\nare now", "We post a photo every Friday, also when it's only mud."), part.timeline({ h: "The build", items: [["Done", "Ground and walls", "All four blocks are up."], ["This autumn", "Roofs and windows", "Then it gets quiet."], ["Winter", "Inside", "Floors, kitchens, paint."], ["Spring", "Keys", "And blossom, with luck."]] }), part.wide("Building site with cranes at sunrise", 8)]],
      ["Register", "/register", () => [part.contact({ l: "Register", h: "Get the plans\nbefore they're\nonline", t: "Tell us how many rooms and when you'd like to move.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Deposit", "£1,000, refundable\nfor 30 days"], ["First-time buyers", "Ask for Priya"], ["Call", PHONE]] })]],
    ],
  }),
);

const tiny = template(
  {
    id: "tiny-houses",
    name: "Nook Homes",
    kind: "Tiny house maker",
    hint: "Specs next to the headline, cheerful pine and sky colours, small houses with small names.",
    theme: palette("Nook Homes", ["#f2f8f6", "#d8ebe5", "#17302f", "#52696a", "#b0461d", "#ffffff", "#17302f", "#f2f8f6"], ["Outfit", "Figtree"], { size: 17, radius: 22, extra: { pine: "#7fb09a", sun: "#f5cf6e", sky: "#a9d3e6" } }),
    look: { weight: 700, label: "tag", move: "rise", picture: "hoverzoom", button: 99, corner: 22, tones: ["swatch:sky", "swatch:sun", "swatch:pine"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Models", "/models"], ["Living small", "/living"], ["Rules", "/rules"]], ["Try a night", "/try"], { pin: true }),
    footer: () => foot.invite("Less floor.\nMore door.", ["Try a night", "/try"], [["Workshop", "Old Sawmill\nKaunas"], ["Visits", "Fridays"], ["Write", MAIL]], "© Nook Homes", { bg: "swatch:sun" }),
    pages: [
      ["Home", "/", () => [
        hero.facts({ l: "Tiny houses, built by hand", h: "Everything you\nneed is four\nsteps away", t: "Real houses on wheels with a full kitchen, a proper bed and room for exactly the right number of guests.", b: ["See the models", "/models"], b2: ["Try a night", "/try"], facts: [["24 m²", "the biggest one"], ["14 weeks", "from order to door"], ["€49,000", "starting price"], ["2", "guests at a time"]], pics: ["Small wooden house in a meadow at dusk", "Loft bed under a round window"] }),
        part.cards({ h: "Three sizes of\nsmall", items: [["14 m²", "Wren", "For one, or two in love."], ["19 m²", "Robin", "With a desk and a real shower."], ["24 m²", "Owl", "Two lofts, one child, no arguments."]], fills: ["swatch:sun", "swatch:sky", "swatch:pine"], tall: 6, go: ["Models →", "/models"] }),
        part.feature({ l: "How it fits", h: "Everything\nis two things", pic: "Kitchen worktop folding into a table", items: [["The stairs", "Are drawers"], ["The table", "Is a wall"], ["The sofa", "Is your sister's bed"], ["The bath", "Is under the floor. Yes."]], b: ["Living small", "/living"], bg: "theme:surface" }),
        part.quote({ h: "“We own one good pan now. It's enough.”", who: "Rūta and Tom, in a Robin", max: 80 }),
      ]],
      ["Models", "/models", () => [intro.plain("Models", "Pick a bird", "All of them insulated for −25 °C and ready for the road."), part.buy({ l: "For one or two", h: "Robin", price: "From €62,000", t: "Our favourite. A desk by the window, a shower you can turn around in and a loft with a view.", b: ["Ask about Robin", `mailto:${MAIL}`], pics: ["Timber house with a red door", "Desk by a window", "Loft with a round window"], details: [["Size", "19 m² plus loft"], ["Weight", "3.4 t, with papers"], ["Ready in", "14 weeks"]] }), part.grid({ items: [["Wren", "14 m²", "€49,000"], ["Robin", "19 m²", "€62,000"], ["Owl", "24 m²", "€78,000"]], cols: 3 })]],
      ["Living small", "/living", () => [intro.beside("Living small", "What to\nkeep", "Most owners halve their things and miss about three of them."), part.compare({ h: "Same people", before: "Crowded living room full of boxes", after: "Calm small room with a sofa and a plant", tags: ["Before", "In a Nook"] })]],
      ["Rules", "/rules", () => [part.faq({ l: "Rules", h: "May I put it\nthere?", items: [["On my own land?", "Often yes, but every town differs. We check it for you before you pay anything."], ["Can I tow it?", "Wren and Robin with a big car. Owl needs a friend with a truck."], ["Water and power?", "One hose and one plug. Or go off-grid with panels and a tank."], ["In winter?", "It's warm in ten minutes. There isn't much to heat."]], b: ["Ask us", `mailto:${MAIL}`] })]],
      ["Try a night", "/try", () => [part.contact({ l: "Try a night", h: "Sleep on it", t: "A Robin stands by the lake behind our workshop. €80 a night, taken off if you order.", b: ["Pick a date", `mailto:${MAIL}`], cols: [["Where", "Old Sawmill\nKaunas"], ["Bring", "Slippers"], ["Call", PHONE]], pic: "Tiny house by a misty lake" })]],
    ],
  }),
);

const builder = template(
  {
    id: "construction",
    name: "Granite & Daughters",
    kind: "Construction company",
    hint: "Safety orange on asphalt, heavy condensed type and a straight talk about price and dates.",
    theme: palette("Granite & Daughters", ["#1e2022", "#2b2e31", "#f3f1ec", "#adb0b1", "#ff8b3d", "#1e2022", "#121314", "#f3f1ec"], ["Barlow Condensed", "Work Sans"], { size: 17, extra: { steel: "#64707a", brick: "#a4482b", sand: "#d8c6a1" } }),
    look: { weight: 700, caps: true, label: "tag", move: "slide", picture: "wipe", button: 0, tones: ["swatch:steel", "swatch:brick", "swatch:sand"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Work", "/work"], ["Services", "/services"], ["Crew", "/crew"]], ["Get a price", "/price"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("On time", [["Yard", "Dockside 40\nAberdeen"], ["Office", "Mon to Fri\n7 to 16"], ["Call", PHONE]], "© Granite & Daughters", { bg: "swatch:brick" }),
    pages: [
      ["Home", "/", () => [
        hero.poster({ l: "Builders since 1989", h: "We build it straight", t: "Homes, extensions and halls. A fixed price, a real date and boots off at the door.", b: ["Get a price", "/price"], pics: ["Two women in helmets on a steel frame"], height: 10 }),
        part.stats([["612", "jobs finished"], ["9 in 10", "on the promised day"], ["10 years", "guarantee"]], { size: 140 }),
        part.rows({ h: "On site now", items: [["Harbour Street 12", "Four flats, roof on", "May"], ["Farm hall, Echt", "900 m², steel up", "June"], ["Kitchen extension", "Mrs. Reid, very patient", "April"]], href: "/work" }),
        part.split({ l: "The daughters", h: "Dad retired.\nWe didn't", t: "Isla runs the sites, Morag runs the numbers. He still comes by on Fridays to check the mortar.", b: ["The crew", "/crew"], pic: "Two sisters in work jackets, arms folded", bg: "theme:surface", edge: true, height: 10 }),
      ]],
      ["Work", "/work", () => [intro.plain("Work", "Still\nstanding", "All of it. We drive past to check."), part.grid({ items: [["Harbour flats", "Twelve homes", "2024"], ["Stone extension", "Matched by hand", "2024"], ["School gym", "In one summer", "2023"], ["Grain hall", "1,400 m²", "2023"]], cols: 2, tall: 7 })]],
      ["Services", "/services", () => [intro.beside("Services", "What we do", "And what we don't: swimming pools. We tried once."), part.specs({ h: "We build", items: [["New homes", "From drawing to doorbell"], ["Extensions", "Usually twelve weeks"], ["Farm and industry", "Steel, concrete, big doors"], ["Repairs", "Roofs, walls, storm damage"]] }), part.facts(["Insured to £5 million", "Own crew, no strangers", "Weekly photo report"], { bg: "swatch:sand" })]],
      ["Crew", "/crew", () => [intro.center("Crew", "Twenty-six\npairs of boots", "Average time with us: eleven years."), part.team({ items: [["Isla Grant", "Sites"], ["Morag Grant", "Numbers"], ["Big Stu", "Concrete"], ["Little Stu", "Also concrete"]] })]],
      ["Price", "/price", () => [part.steps({ h: "How you get\na price", items: [["Send it", "A drawing, a sketch or a photo."], ["We visit", "Within a week, with a tape measure."], ["Fixed price", "On paper, line by line."], ["Start date", "And we mean it."]] }), part.invite({ h: "What are we building?", b: ["Write to us", `mailto:${MAIL}`], bg: "theme:accent" })]],
    ],
  }),
);

const renovation = template(
  {
    id: "renovation",
    name: "Second Coat",
    kind: "Renovation",
    hint: "Opens with a before and after you drag yourself, in paint-tin colours.",
    theme: palette("Second Coat", ["#fffaf0", "#f8ebcd", "#2a2b45", "#64657c", "#3d4ea8", "#ffffff", "#2a2b45", "#fffaf0"], ["Sora", "Outfit"], { size: 17, radius: 18, extra: { primer: "#f2b8a0", mustard: "#edc254", sage: "#a9c4a0" } }),
    look: { weight: 700, label: "dash", move: "rise", picture: "unzoom", button: 12, corner: 18, tones: ["swatch:primer", "swatch:sage", "swatch:mustard"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Before, after", "/work"], ["Prices", "/prices"], ["How", "/how"]], ["Ask for a visit", "/visit"], { pin: true }),
    footer: () => foot.giant("Ta-da", [["Workshop", "Gumpendorfer 88\nVienna"], ["Hours", "Mon to Fri\n8 to 17"], ["Call", PHONE]], "© Second Coat", { bg: "swatch:mustard" }),
    pages: [
      ["Home", "/", () => [
        hero.compare({ l: "Renovation, room by room", h: "Same room.\nHonest.", t: "Kitchens, bathrooms and whole flats, done by one crew that cleans up every evening.", b: ["Ask for a visit", "/visit"], before: "Dark old kitchen with brown tiles", after: "Bright kitchen with open shelves", tags: ["March", "May"] }),
        part.cards({ h: "Where does it\nhurt?", items: [["From 3 weeks", "Bathroom", "One shower free at our workshop. Really."], ["From 4 weeks", "Kitchen", "We set up a small one in your hallway."], ["From 8 weeks", "Everything", "Go on holiday. A long one."]], fills: ["swatch:sage", "swatch:primer", "swatch:mustard"], tall: 5, go: ["Prices →", "/prices"] }),
        part.columns({ h: "House rules", bg: "theme:surface", items: [["We sweep daily", "You'll find your home, not a site."], ["One person to call", "Eva. She picks up."], ["No extras by surprise", "If something's behind the wall, you decide."]], numbers: true }),
        part.quotes({ items: [["They found a window. Behind a cupboard.", "Lena"], ["On time. I'd planned to complain.", "Herr Novak"], ["Eva is a saint in work boots.", "Family Hofer"]] }),
      ]],
      ["Before, after", "/work", () => [intro.center("Before, after", "Drag it", "Go on, it's satisfying."), part.compare({ h: "Bathroom,\n4 m²", before: "Pink bathroom from 1974", after: "Green tiled bathroom with a walk-in shower", tags: ["1974", "Now"] }), part.compare({ h: "Attic,\nfull of boxes", before: "Dusty attic with boxes", after: "White attic bedroom with a skylight", tags: ["Boxes", "Bedroom"], bg: "theme:surface" })]],
      ["Prices", "/prices", () => [intro.plain("Prices", "Roughly,\nbut honestly", "The final price comes after a visit, and then it stays."), part.tiers({ items: [["Bathroom", "€11,000", "from, 3 weeks", ["Tiles and pipes", "Shower or bath"]], ["Kitchen", "€16,000", "from, 4 weeks", ["Walls, floor, power", "Your cabinets or ours"], true], ["Whole flat", "€690", "per m², from", ["Everything", "One contract"]]], b: ["Ask for a visit", "/visit"] })]],
      ["How", "/how", () => [intro.beside("How", "Dust, with\na schedule", "You'll get a calendar, and we'll stick to it."), part.timeline({ h: "A bathroom", items: [["Days 1 to 3", "Out", "Loud. Go and have a coffee."], ["Days 4 to 8", "Pipes", "The part nobody photographs."], ["Days 9 to 15", "Tiles", "Slow and very straight."], ["Day 16", "Shower", "First one's yours."]] })]],
      ["Visit", "/visit", () => [part.contact({ l: "Visit", h: "Show us the\nugly one", t: "Send two photos and a rough size. Eva will call you within two days.", b: ["Write to Eva", `mailto:${MAIL}`], cols: [["Visit", "Free in Vienna"], ["Next start", "In about six weeks"], ["Call", PHONE]], pic: "Paint-stained hands holding a colour card" })]],
    ],
  }),
);

const cowork = template(
  {
    id: "coworking",
    name: "Desk & Dawn",
    kind: "Coworking space",
    hint: "Sunrise tiles in coral and violet with desks, prices and a floor you can picture.",
    theme: palette("Desk & Dawn", ["#fff5f0", "#ffe1d6", "#2b1a42", "#66587c", "#6a37c9", "#ffffff", "#2b1a42", "#fff5f0"], ["Plus Jakarta Sans", "Outfit"], { size: 17, radius: 26, extra: { coral: "#ff947a", lilac: "#c9b2f5", sun: "#ffd27a" } }),
    look: { weight: 800, label: "dot", move: "rise", picture: "hoverzoom", button: 99, corner: 26, tones: ["swatch:coral", "swatch:lilac", "swatch:sun"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Space", "/space"], ["Prices", "/prices"], ["Events", "/events"]], ["Free day", "/try"], { pin: true }),
    footer: () => foot.giant("Hello, you", [["Space", "Rue Oberkampf 91\nParis"], ["Open", "Day and night\nfor members"], ["Write", MAIL]], "© Desk & Dawn", { bg: "swatch:lilac" }),
    pages: [
      ["Home", "/", () => [
        hero.bento({ l: "Coworking in Paris", h: "Work next to\npeople who\nsay good morning", t: "Ninety desks, one roof and a very fair coffee rota.", b: ["Try a free day", "/try"], fact: ["€19", "for a day, coffee included"], note: ["Quiet floor", "No calls. Not even that one."], pics: ["Sunny room with long desks", "Two people at a coffee bar", "Phone booth in coral"], tiles: ["theme:accent", "swatch:coral", "swatch:sun"], max: 74 }),
        part.feature({ l: "The house", h: "Four floors,\nfour moods", pic: "Staircase with plants and people", items: [["Roof", "Lunch, sun, bad ideas"], ["Third", "Silent, truly"], ["Second", "Teams and whiteboards"], ["Ground", "Coffee, noise, strangers"]], b: ["See the space", "/space"] }),
        part.stats([["212", "members"], ["31", "companies started here"], ["1", "wedding"]], { bg: "swatch:sun" }),
        part.quotes({ items: [["I came for the wifi. I met my co-founder.", "Amara"], ["At home I had a fridge. Here I have a deadline.", "Louis"], ["Someone always knows a lawyer.", "Inès"]] }),
      ]],
      ["Space", "/space", () => [intro.plain("Space", "Take a seat", "Good chairs, big windows, plugs where you need them."), part.wall({ pics: ["Long oak desks", "Roof with parasols", "Meeting room in violet", "Library corner", "Coffee bar", "Phone booths"] }), part.facts(["Fast wifi, twice", "Six meeting rooms", "Showers for cyclists", "Dogs on Fridays"], { bg: "swatch:sun" })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Come as\noften as\nyou like", "Monthly, no deposit. Pause it in August like everyone else."), part.tiers({ items: [["Now and then", "€19", "a day", ["Any free desk", "Coffee"]], ["Most days", "€219", "a month", ["Any desk, any hour", "Five room hours"], true], ["My desk", "€349", "a month", ["Yours alone", "Locker and post box"]]], b: ["Try a free day", "/try"] })]],
      ["Events", "/events", () => [intro.beside("Events", "After six", "Members run them, so they're short."), part.rows({ items: [["Pitch and pasta", "Five minutes each, then food", "Tue 4"], ["Ask a tax person", "Bring the letter you haven't opened", "Thu 13"], ["Roof cinema", "Blankets provided", "Fri 21"]], href: "/try" })]],
      ["Free day", "/try", () => [part.contact({ l: "Free day", h: "Come on\na Tuesday", t: "It's our best day. Tell us your name and we'll save you a window.", b: ["Save me a desk", `mailto:${MAIL}`], cols: [["Address", "Rue Oberkampf 91\nParis"], ["Desk team", "Mon to Fri\n8 to 19"], ["Metro", "Parmentier, 3 minutes"]], pic: "Empty desk by a window, morning" })]],
    ],
  }),
);

const management = template(
  {
    id: "property-management",
    name: "Stairwell",
    kind: "Property management",
    hint: "Friendly navy and butter with overlapping pictures, for owners and for tenants with a leak.",
    theme: palette("Stairwell", ["#f6f8ff", "#e1e8fb", "#1a2450", "#5a648a", "#2b4acb", "#ffffff", "#1a2450", "#f6f8ff"], ["Red Hat Display", "Figtree"], { size: 17, radius: 14, extra: { butter: "#fbe08c", brick: "#e39478", mint: "#b5e0cf" } }),
    look: { weight: 800, label: "plain", move: "fade", picture: "drift", button: 10, corner: 14, tones: ["swatch:butter", "swatch:brick", "swatch:mint"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Something broken?", PHONE], ["Office", "Mon to Fri, 8 to 17"]], [["Owners", "/owners"], ["Tenants", "/tenants"], ["Prices", "/prices"]], ["Get an offer", "/prices"]),
    footer: () => foot.desk("We look after 74 buildings in Zagreb, from the cellar to the gutters.", [["For", "[Owners](/owners)\n[Tenants](/tenants)"], ["Office", "Ilica 140, Zagreb\n[hello@example.com](mailto:hello@example.com)"]], "© Stairwell", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.collage({ l: "Property management", h: "The lift\nworks. You're\nwelcome.", t: "We run buildings so quietly that people forget somebody does. Until February, when the heating's on.", b: ["For owners", "/owners"], b2: ["Report a problem", "/tenants"], pics: ["Old stairwell with morning light", "Caretaker changing a bulb", "Row of brass doorbells"] }),
        part.stats([["74", "buildings"], ["3 h", "until someone's at the door"], ["−14%", "running costs in year one"]]),
        part.cards({ h: "What we do", items: [["Every day", "Keep it running", "Lifts, lights, roofs, boilers."], ["Every month", "Keep it fair", "Bills you can read in two minutes."], ["Every year", "Keep it up", "A plan, so nothing's a surprise."]], fills: ["swatch:butter", "swatch:mint", "swatch:brick"], tall: 5 }),
        part.quote({ h: "“The last manager sent letters. These people send a plumber.”", who: "Owners' council, Ilica 82", max: 60 }),
      ]],
      ["Owners", "/owners", () => [intro.plain("Owners", "Fewer\nmeetings", "One yearly meeting, ninety minutes, with a list and an end."), part.columns({ items: [["Open books", "Every invoice online, every day."], ["Three offers", "For any repair over €500."], ["One manager", "Who knows your building and its moods."]], numbers: true }), part.steps({ h: "Switching to us", items: [["Meet", "We walk the building together."], ["Vote", "We bring the paperwork."], ["Hand over", "We talk to the old manager, so you don't."]], bg: "theme:surface" })]],
      ["Tenants", "/tenants", () => [intro.beside("Tenants", "Something's\ndripping?", `Call ${PHONE}, day and night. For small things, an email's fine.`), part.faq({ h: "Try this\nfirst", items: [["No heating", "Check the valve, then the fuse. Still cold? Call us, also at night."], ["Water where it shouldn't be", "Turn the main tap off, under the sink or in the hall. Then call."], ["Locked out", "Call. If it's you, bring some ID."], ["Noisy neighbour", "Knock first, kindly. Write to us if it goes on."]], b: ["Report by email", `mailto:${MAIL}`] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Per flat,\nper month", "Everything's in it. There's no fee for picking up the phone."), part.tiers({ items: [["Small house", "€12", "per flat", ["Up to 8 flats", "Everything included"]], ["Most houses", "€9", "per flat", ["9 to 40 flats", "Caretaker once a week"], true], ["Big ones", "€7", "per flat", ["Over 40 flats", "Caretaker on site"]]], b: ["Get an offer", `mailto:${MAIL}`] })]],
    ],
  }),
);

const planners = template(
  {
    id: "urban-planners",
    name: "Commonground",
    kind: "Urban planners",
    hint: "A thought in very large type over drifting lines, then streets, numbers and long reads.",
    theme: palette("Commonground", ["#eef3ea", "#dbe5d3", "#152318", "#566554", "#2d6a3a", "#ffffff", "#152318", "#eef3ea"], ["Syne", "IBM Plex Sans"], { size: 17, extra: { park: "#94bf8b", asphalt: "#8f9a97", signal: "#f0b95a" } }),
    look: { weight: 700, label: "mono", move: "rise", picture: "drift", headline: "words", button: 0, tones: ["swatch:park", "swatch:asphalt", "swatch:signal"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Places", "/places"], ["Method", "/method"], ["People", "/people"]], ["Talk to us", "/contact"], { outline: true }),
    footer: () => foot.giant("Cross here", [["Studio", "Sluseholmen 4\nCopenhagen"], ["Write", MAIL], ["Walks", "First Sunday,\nfree"]], "© Commonground", { bg: "swatch:park" }),
    pages: [
      ["Home", "/", () => [
        hero.words({ l: "Planning for towns and cities", h: "A good street is\none where nobody\nis in a hurry", t: "We plan squares, streets and neighbourhoods with the people who already know every shortcut.", b: ["See places", "/places"], b2: ["Our method", "/method"], fx: { bg: { id: "lines" } }, max: 120 }),
        part.wide("Children playing on a car-free street", 9),
        part.stats([["19", "towns"], ["3.4 km", "of parking turned into trees"], ["11,000", "conversations"]]),
        part.listing({ h: "Lately", go: ["All places →", "/places"], items: [["Station Square", "Fourteen lanes became four, and a market.", "Aarhus, 2025", ["Read", "/places"]], ["The School Mile", "Every child can now walk there alone.", "Malmö, 2024", ["Read", "/places"]], ["River Steps", "Eighty metres of nothing to do but sit.", "Ghent, 2024", ["Read", "/places"]]] }),
        part.manifesto({ h: "Count benches, not cars. You'll learn more about a city.", max: 72, bg: "swatch:signal" }),
      ]],
      ["Places", "/places", () => [intro.plain("Places", "Nineteen\ntowns", "Before, during, and five years later, which is when it counts."), part.compare({ h: "Station Square,\nAarhus", before: "Wide grey junction full of cars", after: "Tree-lined square with market stalls", tags: ["2021", "2025"] }), part.project({ name: "River Steps", line: "The cheapest thing we ever built, and the fullest.", pic: "People sitting on wide steps by a river", go: ["Talk to us", "/contact"] })]],
      ["Method", "/method", () => [intro.beside("Method", "First,\nwe sit", "On a bench, for a day, with a notebook. In the rain as well."), part.steps({ h: "Then", items: [["Ask", "At the bakery, not in the town hall."], ["Try", "Paint, chairs, one summer."], ["Measure", "Who came? Who stopped coming?"], ["Build", "Only what worked."]] })]],
      ["People", "/people", () => [intro.center("People", "Planners who\nwalk", "Two architects, a sociologist, a former bus driver."), part.team({ items: [["Signe Holt", "Architect"], ["Tariq Aziz", "Architect"], ["Bodil Ny", "Sociologist"], ["Kaj", "Drove line 5A"]] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Which corner\nis broken?", t: "Towns, schools, neighbours: write to us. A photo and a street name are plenty.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Studio", "Sluseholmen 4\nCopenhagen"], ["Call", PHONE], ["Sunday walk", "Meet at the kiosk\n11:00"]] })]],
    ],
  }),
);

const engineers = template(
  {
    id: "structural-engineers",
    name: "Load & Span",
    kind: "Structural engineers",
    hint: "Blueprint blue with a headline that steps down like a stair, and proof in numbers.",
    theme: palette("Load & Span", ["#10264a", "#19345f", "#eaf1fb", "#a6bad6", "#ffd15c", "#10264a", "#0a1a35", "#eaf1fb"], ["IBM Plex Sans", "IBM Plex Sans"], { size: 16, extra: { blueprint: "#3f6fb0", steel: "#8da0b8", rust: "#b9603c" } }),
    look: { weight: 600, label: "mono", move: "slide", picture: "wipe", button: 0, tones: ["swatch:blueprint", "swatch:steel", "swatch:rust"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Projects", "/projects"], ["Services", "/services"], ["Contact", "/contact"]], ["Send drawings", "/contact"], { bg: "theme:dark" }),
    footer: () => foot.mail("Send drawings", MAIL, "© Load & Span, Zurich"),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Structural engineers", h: "It holds,\nit's light,\nit's checked", t: "We make buildings stand up with less concrete, less steel and fewer long phone calls.", b: ["See projects", "/projects"], pics: ["Timber roof structure seen from below", "Steel joint, close"] }),
        part.stats([["−31%", "concrete, on average"], ["64 m", "longest timber span"], ["0", "surprises on site, last year"]], { size: 130 }),
        part.columns({ h: "When to call", items: [["Early", "Before the first drawing. It saves the most."], ["Stuck", "When the wall has to go and nobody dares."], ["Worried", "Cracks, sagging, strange noises. We'll come and look."]], numbers: true, bg: "theme:surface" }),
        part.project({ name: "Market Hall, Winterthur", line: "Sixty-four metres of timber without a single column.", pic: "Wide timber hall full of market stalls", go: ["Projects", "/projects"] }),
        part.quote({ h: "“They removed two columns and one of my worst fears.”", who: "Architect, Basel" }),
      ]],
      ["Projects", "/projects", () => [intro.plain("Projects", "What's\nholding", "You usually can't see our best work. That's fine."), part.specs({ h: "Selected", items: [["Market Hall, Winterthur", "Timber, 64 m span"], ["Footbridge, Chur", "Steel, 41 tonnes less"], ["School, Aarau", "Clay floors, no cement"], ["Tower, Oerlikon", "Two storeys added, no new footings"]] }), part.mosaic({ pics: ["Bridge from below", "Timber nodes", "Crane at dawn", "Model on a scale", "Engineer with a torch"] })]],
      ["Services", "/services", () => [intro.beside("Services", "Numbers with\nmanners", "You'll get drawings your builder can read, and a person who explains them."), part.bento({ h: "What we do", items: [["01", "New buildings", "From sketch to site."], ["02", "Reuse", "Add, open up."], ["03", "Checks", "Second opinions."], ["04", "Timber", "Our favourite, and we'll say why."]], pic: "Hand sketch of a truss", fills: ["swatch:blueprint", "theme:accent", "theme:surface", "swatch:rust"] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "What has to\nstay up?", t: "PDFs, sketches or a photo with a red circle. We answer within two days.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Hardstrasse 201\nZurich"], ["Call", PHONE], ["Cracks?", "Call, don't write"]] })]],
    ],
  }),
);

const prefab = template(
  {
    id: "prefab-homes",
    name: "Flatpack Villa",
    kind: "Prefab houses",
    hint: "One house in front of a giant word, sunny mint and tomato, sold like a product.",
    theme: palette("Flatpack Villa", ["#e9f7ef", "#cfeedd", "#132b22", "#4d685c", "#cf3a24", "#ffffff", "#132b22", "#e9f7ef"], ["Epilogue", "Inter"], { size: 16, radius: 8, extra: { tomato: "#ff7d63", butter: "#fbe08a", spruce: "#5f9a80" } }),
    look: { weight: 800, label: "tag", move: "rise", picture: "unzoom", button: 8, corner: 8, tones: ["swatch:tomato", "swatch:butter", "swatch:spruce"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Houses", "/houses"], ["Factory", "/factory"], ["Costs", "/costs"]], ["Visit one", "/visit"], { pin: true }),
    footer: () => foot.giant("Home soon", [["Factory", "Industrivägen 9\nVäxjö"], ["Show house", "Sat and Sun\n10 to 16"], ["Write", MAIL]], "© Flatpack Villa", { bg: "swatch:tomato" }),
    pages: [
      ["Home", "/", () => [
        hero.product({ l: "Prefab timber houses", h: "Up in\nnine days", word: "One house", t: "Built indoors, dry and precise. Delivered on four trucks. No Allen key required.", b: ["See the houses", "/houses"], left: ["98 m²", "three bedrooms, one big table"], right: ["€214,000", "delivered and closed"], pics: ["White timber house with a red door, cut out"] }),
        part.steps({ h: "How a house\narrives", items: [["Choose", "Size, front, colour of the door."], ["Pour", "Your local builder does the slab."], ["Build", "Eleven weeks in our hall."], ["Nine days", "Trucks, crane, neighbours with coffee."]], bg: "theme:surface" }),
        part.bento({ h: "Inside the walls", items: [["36 cm", "Wood fibre", "Warm, quiet, no plastic."], ["A+", "Energy", "Low bills."], ["3", "Layers of glass", "Hear nothing."], ["100", "Years", "That's the plan, with paint."]], pic: "Cut through a timber wall", fills: ["swatch:butter", "swatch:tomato", "swatch:spruce", "theme:surface"] }),
        part.quote({ h: "“On Monday it was a field. On Thursday we argued about the sofa.”", who: "Elin and Per", max: 60 }),
      ]],
      ["Houses", "/houses", () => [intro.plain("Houses", "Four,\nwell thought\nthrough", "You can mirror them, stretch them and paint them any colour. Even that one."), part.grid({ items: [["Lilla", "72 m², 2 bedrooms", "€168,000"], ["Mellan", "98 m², 3 bedrooms", "€214,000"], ["Stora", "134 m², 4 bedrooms", "€279,000"], ["Dubbel", "Two families, one roof", "€362,000"]], cols: 2, tall: 7 })]],
      ["Factory", "/factory", () => [intro.picture("Factory", "It never rains\nin here", "Forty people, one warm hall and wood from within a hundred kilometres.", "Large timber wall hanging from a crane indoors"), part.stats([["11 weeks", "per house"], ["2%", "waste"], ["40", "people"]])]],
      ["Costs", "/costs", () => [intro.beside("Costs", "What's in,\nwhat isn't", "We'd rather say it now."), part.specs({ h: "Included", items: [["The house", "Walls, roof, windows, doors"], ["Inside", "Floors, bathroom, warm water"], ["Transport", "Up to 500 km"], ["Crane and crew", "Nine days"]] }), part.specs({ h: "Not included", bg: "theme:surface", items: [["Ground", "Land, permit, slab"], ["Connections", "Water, power, internet"], ["Kitchen", "Ours from €8,500, or yours"]] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Walk around\nin Mellan", address: "Växjö, Sweden", t: "The show house is open at weekends. Lie on the bed, everyone does.", b: ["Tell us you're coming", `mailto:${MAIL}`], hours: daily("10:00", "16:00", [0, 1, 2, 3, 4]) })]],
    ],
  }),
);

const roofer = template(
  {
    id: "roofers",
    name: "Topside",
    kind: "Roofers",
    hint: "Storm grey sky and signal yellow, phone number first, quick answers when it's leaking.",
    theme: palette("Topside", ["#f4f6f7", "#e0e6e9", "#1c262c", "#5a6a73", "#1c262c", "#ffd23f", "#1c262c", "#f4f6f7"], ["Anton", "Work Sans"], { size: 17, extra: { slate: "#75868f", clay: "#c9684a", yellow: "#ffd23f" } }),
    look: { weight: 400, caps: true, label: "dash", move: "rise", picture: "slowzoom", button: 4, tones: ["swatch:slate", "swatch:clay", "swatch:yellow"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => [nav.notice(`Leaking right now? Call ${PHONE}`, "swatch:yellow"), nav.bar([["Roofs", "/roofs"], ["Prices", "/prices"], ["Leaks", "/leaks"]], ["Free check", "/check"], { pin: true })],
    footer: () => foot.giant("Stay dry", [["Yard", "Moorside 3\nManchester"], ["Hours", "Mon to Sat\n7 to 17"], ["Storm line", `${PHONE}\nday and night`]], "© Topside", { bg: "swatch:yellow" }),
    pages: [
      ["Home", "/", () => [
        hero.photo({ l: "Roofers in Manchester", h: "It rains here.\nWe noticed.", t: "New roofs, old roofs and that one tile that's been driving you mad.", b: ["Free roof check", "/check"], facts: [["24 h", "for storm damage"], ["20 years", "guarantee on new roofs"], ["2,300", "dry attics"]], rows: 11, fx: { bg: { id: "bgzoom" } }, max: 180 }),
        part.cards({ h: "What's up there?", items: [["Slate", "The old one", "We match colour and shape by hand."], ["Tile", "The usual one", "Swapped in a day or two."], ["Flat", "The tricky one", "Sealed so water has nowhere to think."]], fills: ["swatch:slate", "swatch:clay", "swatch:yellow"], tall: 5, go: ["Roofs →", "/roofs"] }),
        part.split({ l: "Proof", h: "Photos of\nyour own roof", t: "You can't see it, so we film it. Before, during and after, with a voice telling you what you're looking at.", pic: "Drone view of a half-finished slate roof", bg: "theme:surface", b: ["Free check", "/check"], flip: true }),
        part.quote({ h: "“They told me it didn't need a new roof. It needed one nail.”", who: "Mrs. Whitaker, Chorlton" }),
      ]],
      ["Roofs", "/roofs", () => [intro.plain("Roofs", "All sorts", "Pitched, flat, green, and one shaped like a boat."), part.listing({ items: [["New roof", "Old one off, new one on, usually within a week.", "From £6,800", ["Free check", "/check"]], ["Repair", "Tiles, flashing, gutters, chimneys.", "From £140", ["Free check", "/check"]], ["Green roof", "Plants on top. The bees are free.", "From £110 per m²", ["Free check", "/check"]]] })]],
      ["Prices", "/prices", () => [intro.beside("Prices", "By the\nsquare metre", "Scaffold, skip and sweeping up included."), part.specs({ h: "Guide prices", items: [["Tiles", "from £95 per m²"], ["Slate", "from £140 per m²"], ["Flat roof", "from £85 per m²"], ["Gutters", "from £32 per metre"], ["Loose tile", "£140, once we're up there"]] })]],
      ["Leaks", "/leaks", () => [part.faq({ l: "Leaks", h: "While you\nwait for us", items: [["Water's coming through", "Bucket under it, move the furniture, switch off power near it. Then call."], ["The ceiling is bulging", "Stay out from underneath. Tell us on the phone, we'll come first to you."], ["Should I go up and look?", "No. Please don't. That's our job, and we've got ropes."], ["Will insurance pay?", "Often, after a storm. We write the report with photos."]] }), part.wide("Rain running off a new slate roof", 8)]],
      ["Free check", "/check", () => [part.contact({ l: "Free check", h: "Ten minutes,\none ladder", t: "Send your address and what worries you. We'll look, film it and tell you the truth.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Usual wait", "Three days"], ["Area", "Greater Manchester"], ["Call", PHONE]] })]],
    ],
  }),
);

const kitchens = template(
  {
    id: "kitchen-maker",
    name: "Anvil & Oak",
    kind: "Kitchen maker",
    hint: "Workshop warmth in tobacco and cream, off-centre pictures and joints shown up close.",
    theme: palette("Anvil & Oak", ["#f6f1e7", "#e9dfcb", "#2a211a", "#6f6153", "#7a4d22", "#ffffff", "#2a211a", "#f6f1e7"], ["Newsreader", "Figtree"], { size: 17, extra: { oak: "#c99f6c", ink: "#4d5b60", linen: "#d9cfbb" } }),
    look: { weight: 500, label: "serif", move: "fade", picture: "unzoom", button: 0, tones: ["swatch:oak", "swatch:linen", "swatch:ink"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Kitchens", "/kitchens"], ["Workshop", "/workshop"], ["Process", "/process"]], ["Visit", "/visit"]),
    footer: () => foot.invite("Come and\nopen a\ndrawer", ["Visit the workshop", "/visit"], [["Workshop", "Mill Yard 6\nBath"], ["Open", "Tue to Fri\n9 to 16"], ["Call", PHONE]], "© Anvil & Oak", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.offset({ l: "Kitchens made by hand", h: "The sound of\na drawer\nthat fits", t: "Twelve kitchens a year, each made by one maker from the first cut to the last handle.", b: ["See the kitchens", "/kitchens"], pics: ["Oak drawer with dovetail joints, half open"] }),
        part.feature({ l: "Details", h: "Look closer", pic: "Dovetail joint, very close", items: [["Dovetails", "Cut by hand, on every drawer"], ["Handles", "Forged by our neighbour"], ["Oil", "Linseed, three coats, no plastic"], ["A signature", "Under the sink"]], b: ["The workshop", "/workshop"] }),
        part.stagger({ items: [["Kitchen for a baker", "Marble, low worktop", "2025"], ["Kitchen for five", "One bench, no chairs", "2025"], ["The blue pantry", "And the kitchen around it", "2024"], ["Two-person galley", "Nine metres long", "2024"]] }),
        part.manifesto({ h: "Your grandchildren will argue about who gets it.", max: 80, bg: "swatch:linen" }),
      ]],
      ["Kitchens", "/kitchens", () => [intro.center("Kitchens", "Twelve\na year", "Each has the name of the people who cook in it."), part.project({ name: "Kitchen for a baker", line: "The worktop is eight centimetres lower. Try it, you'll understand bread.", pic: "Marble worktop with flour on it", go: ["How we work", "/process"] }), part.project({ name: "Kitchen for five", line: "One bench along the wall, one drawer for each child.", pic: "Family kitchen with a long bench", go: ["How we work", "/process"], flip: true })]],
      ["Workshop", "/workshop", () => [intro.picture("Workshop", "Five makers,\none stove", "The mill gave us its beams, its floor and a very stubborn door.", "Light-filled joiner's workshop"), part.team({ items: [["Edie", "Drawers"], ["Tom", "Everything curved"], ["Ravi", "Finishes"], ["Wren", "Apprentice, already better"]] })]],
      ["Process", "/process", () => [intro.plain("Process", "Eight months,\nworth it", "Kitchens from £28,000. We'll tell you early if we're not the right people."), part.timeline({ h: "What happens", items: [["Month 1", "Cook with us", "We watch how you move."], ["Months 2 and 3", "Draw", "And tape the plan on your floor."], ["Months 4 to 7", "Make", "Visit whenever you like."], ["Month 8", "Fit", "Two weeks, one maker, yours."]] })]],
      ["Visit", "/visit", () => [part.contact({ l: "Visit", h: "The kettle's\nby the lathe", t: "Come and see how it's made. Bring a drawing, or just your favourite knife.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Workshop", "Mill Yard 6\nBath"], ["Next free start", "Early spring"], ["Call", PHONE]], pic: "Two mugs on a workbench" })]],
    ],
  }),
);

const student = template(
  {
    id: "student-housing",
    name: "Bunk Club",
    kind: "Student housing",
    hint: "Loud stickers of pictures around the title, neon and navy, rooms with everything included.",
    theme: palette("Bunk Club", ["#fff7d6", "#ffec9e", "#1b1d4d", "#5b5c80", "#e0245e", "#ffffff", "#1b1d4d", "#fff7d6"], ["Unbounded", "Outfit"], { size: 17, radius: 24, extra: { pink: "#ff86ad", blue: "#8bb8ff", lime: "#c5e86c" } }),
    look: { weight: 800, label: "tag", move: "slide", picture: "hoverzoom", button: 99, corner: 24, tones: ["swatch:blue", "swatch:pink", "swatch:lime"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Rooms", "/rooms"], ["Houses", "/houses"], ["Ask", "/ask"]], ["Get a room", "/rooms"], { pin: true }),
    footer: () => foot.giant("Call mum", [["Houses", "[Three in Leuven](/houses)"], ["Office", "Mon to Fri\n10 to 18"], ["Write", MAIL]], "© Bunk Club", { bg: "swatch:pink" }),
    pages: [
      ["Home", "/", () => [
        hero.scatter({ l: "Student rooms in Leuven", h: "Move in. Meet\neverybody.", t: "One price with wifi, heating and a washing machine that actually works.", b: ["See rooms", "/rooms"], pics: ["Friends cooking pasta", "Small tidy room with a desk", "Bike chaos by the door", "Roof party at sunset", "Person asleep on a book", "Plant called Kevin"], max: 100 }),
        part.cards({ h: "All in one price", items: [["€495", "Room", "Yours, with a lock and a sink."], ["€595", "Studio", "Own shower. Total luxury."], ["€420", "Shared", "For best friends. Stay best friends."]], fills: ["swatch:lime", "swatch:blue", "swatch:pink"], tall: 5, go: ["Rooms →", "/rooms"] }),
        part.timeline({ h: "A normal week", items: [["Monday", "Laundry", "Everybody at once, sadly."], ["Midweek", "Soup night", "House 2 cooks, everyone eats."], ["Friday", "Roof", "Until eleven. The neighbours are nice."], ["Sunday", "Silence", "Exams, or regrets."]], bg: "theme:surface" }),
        part.quotes({ items: [["I came with two bags and no friends. I still have the bags.", "Lotte, year 2"], ["Heating's included. My mother cried.", "Matteo"], ["Kevin is thriving.", "Floor 3"]] }),
      ]],
      ["Rooms", "/rooms", () => [intro.plain("Rooms", "Pick a door", "From ten months. Leave in summer, come back in autumn."), part.tiers({ items: [["Shared", "€420", "a month", ["Two beds, 22 m²", "Everything included"]], ["Room", "€495", "a month", ["12 m², sink, desk", "Everything included"], true], ["Studio", "€595", "a month", ["18 m², own shower", "Tiny kitchen"]]], b: ["Get a room", `mailto:${MAIL}`] }), part.facts(["Wifi", "Heating and water", "Contents insurance", "Bike spot"], { bg: "swatch:lime" })]],
      ["Houses", "/houses", () => [intro.center("Houses", "Three, all\nnear class", "Ten minutes by bike at most, twelve if it's Monday."), part.listing({ items: [["House 1", "The quiet one. Law and medicine, mostly.", "44 rooms", ["Get a room", "/rooms"]], ["House 2", "The one with the big kitchen.", "61 rooms", ["Get a room", "/rooms"]], ["House 3", "The one with the roof.", "52 rooms", ["Get a room", "/rooms"]]] })]],
      ["Ask", "/ask", () => [part.faq({ l: "Ask", h: "Your parents\nwill want\nto know", items: [["Is there a deposit?", "One month. It comes back within two weeks if the room does too."], ["Who fixes things?", "Jef. He lives in house 1 and he's quick."], ["Can friends stay over?", "Sure. If they stay for three weeks, they pay rent."], ["Can I leave early?", "Yes, with two months' notice, or if you find someone nice."]], b: ["Ask Jef", `mailto:${MAIL}`] })]],
    ],
  }),
);

const rentals = template(
  {
    id: "city-rentals",
    name: "Keys, Please",
    kind: "City rentals",
    hint: "Pink and forest green with districts running past, flats by area and no agency talk.",
    theme: palette("Keys, Please", ["#ffe6e9", "#ffd0d6", "#17352b", "#4f6a60", "#17352b", "#ffe6e9", "#17352b", "#ffe6e9"], ["DM Serif Display", "DM Sans"], { size: 17, radius: 14, extra: { forest: "#4c8a72", rose: "#f58ea0", cream: "#fff8ec" } }),
    look: { weight: 400, label: "plain", move: "rise", picture: "slowzoom", button: 99, corner: 14, tones: ["swatch:rose", "swatch:cream", "swatch:forest"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Flats", "/flats"], ["Areas", "/areas"], ["Landlords", "/landlords"]], ["Find a flat", "/flats"]),
    footer: () => foot.giant("Got them", [["Office", "Fredrikinkatu 30\nHelsinki"], ["Open", "Mon to Fri\n9 to 17"], ["Write", MAIL]], "© Keys, Please", { bg: "swatch:rose" }),
    pages: [
      ["Home", "/", () => [
        hero.ticker({ l: "Flats to rent, no fees for tenants", h: "One city.\nYour street.", t: "Real photos, real rents and a viewing within three days.", b: ["Find a flat", "/flats"], words: ["Kallio", "Punavuori", "Töölö", "Vallila"], size: 150, pics: ["Balcony with a tiny table", "Tall window with plants", "Tram passing pastel houses"], max: 140 }),
        part.grid({ h: "New this week", items: [["Two rooms, tall windows", "Kallio, 41 m²", "€980"], ["Balcony and tram", "Töölö, 52 m²", "€1,190"], ["Small, near the sea", "Punavuori, 28 m²", "€870"], ["Loft with a hoist", "Vallila, 66 m²", "€1,340"]], cols: 4, tall: 6, go: ["All flats →", "/flats"] }),
        part.steps({ h: "Quick, but\nfair", items: [["See it", "Alone, not with forty others."], ["Say yes", "First serious yes gets it."], ["Sign", "Four pages, plain words."], ["Keys", "And a list of good bakeries."]], bg: "swatch:cream" }),
        part.quote({ h: "“The photo showed the ugly boiler. I trusted them right away.”", who: "Noora", max: 60 }),
      ]],
      ["Flats", "/flats", () => [intro.plain("Flats", "Free\nright now", "Rent is the whole rent. Heating and water are in."), part.listing({ items: [["Two rooms, tall windows", "Third floor, no lift, evening sun.", "Kallio, 41 m²", ["€980", `mailto:${MAIL}`]], ["Balcony and tram", "You'll stop hearing it by Thursday.", "Töölö, 52 m²", ["€1,190", `mailto:${MAIL}`]], ["Small, near the sea", "Everything within reach. Literally.", "Punavuori, 28 m²", ["€870", `mailto:${MAIL}`]], ["Loft with a hoist", "The hoist works. We've tried it.", "Vallila, 66 m²", ["€1,340", `mailto:${MAIL}`]]] })]],
      ["Areas", "/areas", () => [intro.center("Areas", "Who lives\nwhere", "Unfair, and mostly true."), part.cards({ items: [["Loud", "Kallio", "Bars, bands, people with ideas."], ["Tidy", "Töölö", "Parks, pianos, small dogs."], ["Shiny", "Punavuori", "Coffee, sea, good coats."], ["Next", "Vallila", "Wooden houses, new bakeries."]], cols: 4, fills: ["swatch:rose", "swatch:forest", "swatch:cream", "theme:dark"], tall: 6 })]],
      ["Landlords", "/landlords", () => [intro.beside("Landlords", "Good people\nstay longer", "We find them, check them and look after them. You get the rent on the first."), part.stats([["9 days", "until it's let"], ["4.1 years", "average stay"], ["6%", "of the rent, that's all"]]), part.nudge({ h: "A flat to let?", t: "We'll come by, take honest photos and suggest a fair rent.", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:cream" })]],
    ],
  }),
);

const heritage = template(
  {
    id: "heritage",
    name: "Patina",
    kind: "Building restoration",
    hint: "Verdigris and old gold, opening on a film of hands at work, then one building told in detail.",
    theme: palette("Patina", ["#14211f", "#1e302d", "#efe8d8", "#a8b5ab", "#c9a45c", "#14211f", "#0c1514", "#efe8d8"], ["Cinzel", "Spectral"], { size: 17, extra: { verdigris: "#4f8a7c", gilt: "#a98643", lime: "#e3dac4" } }),
    look: { weight: 500, label: "caps", move: "blur", picture: "tone", button: 0, tones: ["swatch:verdigris", "swatch:gilt", "swatch:lime"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Buildings", "/buildings"], ["Crafts", "/crafts"], ["Contact", "/contact"]], { size: 42, bg: "theme:dark" }),
    footer: () => foot.small([["Buildings", "/buildings"], ["Crafts", "/crafts"], ["Contact", "/contact"]], "© Patina, Kraków. In no hurry since 1952.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.video({ l: "Restoration of old buildings", h: "Older than us. Staying longer.", t: "Stone, stucco, wood and gold leaf, repaired the way it was made.", b: ["See the buildings", "/buildings"] }),
        part.manifesto({ h: "The best thing anyone's said about our work: 'So, when do you start?'", max: 58 }),
        part.split({ l: "St. Anne's, 2025", h: "Four thousand\nstars", t: "The ceiling had been painted over in 1911. We found the first star with a cotton bud. The other 3,999 took two years.", b: ["The buildings", "/buildings"], pic: "Blue vaulted ceiling with gold stars", bg: "theme:surface", edge: true, height: 11 }),
        part.wall({ pics: ["Gold leaf on a brush", "Stone angel without a nose", "Scaffold in a nave", "Plaster rosette", "Hand-cut slate", "Door with nine layers of paint"], edge: true }),
        part.stats([["73", "years"], ["212", "buildings"], ["9", "crafts under one roof"]]),
      ]],
      ["Buildings", "/buildings", () => [intro.center("Buildings", "Still here", "A chapel, a bank and a very vain theatre."), part.project({ name: "St. Anne's", line: "Ceiling, 1684. Four thousand stars, all original but six.", pic: "Church ceiling, looking straight up", go: ["Ask us", "/contact"] }), part.project({ name: "Theatre Bagatela", line: "Stucco, velvet and one chandelier with 1,400 parts.", pic: "Red and gold theatre from the stage", go: ["Ask us", "/contact"], flip: true })]],
      ["Crafts", "/crafts", () => [intro.plain("Crafts", "Nine pairs\nof hands", "Each has an apprentice. That's the whole plan."), part.specs({ h: "In-house", items: [["Stone", "Cutting, cleaning, new noses"], ["Stucco", "Moulded, cast, freehand"], ["Gilding", "Leaf thinner than breath"], ["Joinery", "Doors, windows, stairs"], ["Paint", "Lime, oil, detective work"]] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "What's\ncrumbling?", t: "We'll come, look, tap on it and write you a report. Even if the answer is 'leave it alone'.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Workshop", "Ulica Dietla 50\nKraków"], ["First look", "Free in Poland"], ["Call", PHONE]] })]],
    ],
  }),
);

const warehouse = template(
  {
    id: "commercial-property",
    name: "Bigbox",
    kind: "Commercial property",
    hint: "Four tall pictures over a blunt headline, warehouse grey with acid yellow and hard facts.",
    theme: palette("Bigbox", ["#eceded", "#d9dbdc", "#17191a", "#575c5e", "#17191a", "#e6f03c", "#17191a", "#eceded"], ["Archivo", "Inter"], { size: 16, extra: { acid: "#e6f03c", steel: "#9da5a8", brick: "#c2623f" } }),
    look: { weight: 900, label: "mono", move: "slide", picture: "wipe", button: 0, tones: ["swatch:steel", "swatch:acid", "swatch:brick"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Spaces", "/spaces"], ["Services", "/services"], ["Team", "/team"]], ["Tell us your m²", "/contact"], { pin: true }),
    footer: () => foot.giant("Bigbox", [["Office", "Hafenstrasse 25\nDuisburg"], ["Hours", "Mon to Fri\n8 to 18"], ["Call", PHONE]], "© Bigbox", { bg: "swatch:acid" }),
    pages: [
      ["Home", "/", () => [
        hero.skyline({ l: "Halls, offices, yards", h: "Need more\nfloor?", t: "We find, rent and sell space for companies that have outgrown the garage.", b: ["See spaces", "/spaces"], pics: ["Empty warehouse with light beams", "Loading dock at dawn", "Brick office with big windows", "Forklift in a yellow lane"] }),
        part.rows({ h: "Free now", items: [["Hall 7, Duisburg", "4,200 m², 10 m high, six docks", "€5.40 / m²"], ["Old weaving mill, Krefeld", "900 m² of office, brick", "€11 / m²"], ["Yard, Oberhausen", "12,000 m², fenced, lit", "€1.80 / m²"]], href: "/spaces" }),
        part.stats([["1.3 M m²", "let last year"], ["38 days", "from call to keys"], ["17", "people"]], { size: 120, bg: "swatch:acid" }),
        part.columns({ h: "Why us", items: [["We know the floors", "Load, joints, slope. We've walked them."], ["We say no", "If the trucks can't turn, we won't show it."], ["We stay", "Through permits, power and the first leak."]], numbers: true }),
      ]],
      ["Spaces", "/spaces", () => [intro.plain("Spaces", "Mind the\necho", "All rents net, per month."), part.listing({ items: [["Hall 7, Duisburg", "4,200 m², ten metres clear, six docks, motorway in two minutes.", "Logistics", ["€5.40 / m²", "/contact"]], ["Old weaving mill, Krefeld", "900 m² of light, brick and columns.", "Office", ["€11 / m²", "/contact"]], ["Yard, Oberhausen", "12,000 m², fenced, lit, drained.", "Open storage", ["€1.80 / m²", "/contact"]], ["Unit 3, Moers", "640 m² with a crane that still works.", "Workshop", ["€6.20 / m²", "/contact"]]] })]],
      ["Services", "/services", () => [intro.beside("Services", "Rent, buy,\nbuild", "Or stay where you are. Sometimes that's our advice."), part.tabs({ h: "You're...", items: [["Growing", "Tell us trucks, people and pallets.\nYou get three real options in ten days."], ["Letting", "We price it, film it and bring tenants with references.\nMost halls are let in six weeks."], ["Building", "Land, permits, general contractor.\nWe've got the numbers of people who answer."]], bg: "theme:surface" })]],
      ["Team", "/team", () => [intro.center("Team", "Boots and\nspreadsheets", "Ask for whoever knows your corner of the Ruhr."), part.team({ items: [["Silke Brandt", "Logistics"], ["Cem Yilmaz", "Offices"], ["Ralf Kuhn", "Land"], ["Ewa Nowak", "Contracts"]] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "How many\nsquare metres?", t: "Size, place and date. We'll do the driving around.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Hafenstrasse 25\nDuisburg"], ["Call", PHONE], ["First list", "Within two days"]] })]],
    ],
  }),
);

const gardens = template(
  {
    id: "garden-design",
    name: "Wild Permission",
    kind: "Garden designer",
    hint: "A wall of greens and petals, handwritten warmth, gardens by season and by laziness.",
    theme: palette("Wild Permission", ["#f7f6e6", "#e6ebcb", "#24351d", "#5f6f52", "#8a3560", "#ffffff", "#24351d", "#f7f6e6"], ["Fraunces", "Outfit"], { size: 18, radius: 16, extra: { fern: "#86ab69", petal: "#e6a4bd", straw: "#ead58d" } }),
    look: { weight: 600, label: "serif", move: "rise", picture: "drift", button: 99, corner: 16, tones: ["swatch:fern", "swatch:petal", "swatch:straw"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Gardens", "/gardens"], ["Seasons", "/seasons"], ["Olive", "/olive"]], ["Start", "/start"]),
    footer: () => foot.giant("Let it grow", [["Studio", "The Potting Shed\nLewes"], ["Hands", "Usually muddy,\nplease email"], ["Write", MAIL]], "© Wild Permission", { bg: "swatch:fern" }),
    pages: [
      ["Home", "/", () => [
        hero.wall({ l: "Garden design", h: "Mow less.\nLook more.", t: "Gardens that look good in June, better in November, and forgive you for August.", b: ["See gardens", "/gardens"], pics: ["Path through tall grasses", "Bee on a foxglove", "Bench under a pear tree", "Pond with irises", "Seed heads in frost"] }),
        part.cards({ h: "How lazy are\nyou?", items: [["An hour a week", "Proud", "Roses, edges, something to prune."], ["An hour a month", "Relaxed", "Shrubs, bulbs, long grass."], ["An hour a year", "Honest", "Meadow, trees, a good chair."]], fills: ["swatch:petal", "swatch:straw", "swatch:fern"], tall: 5 }),
        part.split({ l: "Any size", h: "Four square\nmetres is\na garden", t: "Our smallest one is a balcony in Brighton with a pear tree, a table and seventeen kinds of bee.", pic: "Lush balcony with a small pear tree", bg: "theme:surface", b: ["Gardens", "/gardens"] }),
        part.quote({ h: "“The hedgehog moved in before we did.”", who: "The Bells, new house", max: 80, bg: "swatch:straw" }),
      ]],
      ["Gardens", "/gardens", () => [intro.plain("Gardens", "Some that\ntook", "Photographed in their third year, when they start to mean it."), part.project({ name: "The long wet one", line: "We stopped draining it. Now it's a pond with opinions.", pic: "Long garden with a dark pond", go: ["Start yours", "/start"] }), part.project({ name: "Gravel and thyme", line: "No watering since 2022.", pic: "Dry gravel garden in bloom", go: ["Start yours", "/start"], flip: true }), part.project({ name: "School corner", line: "Planted by ninety children, all of them certain.", pic: "Children planting sunflowers", go: ["Start yours", "/start"] })]],
      ["Seasons", "/seasons", () => [intro.center("Seasons", "Something\nevery month", "If your garden's only good in June, it's only half finished."), part.timeline({ h: "What to look\nforward to", items: [["February", "Hellebores", "They nod. You kneel."], ["May", "Everything", "Open all the windows."], ["September", "Asters and grass", "Low sun, long shadows."], ["December", "Bones", "Bark, berries, frost."]] })]],
      ["Olive", "/olive", () => [intro.picture("Olive", "I talk\nto plants", "I'm Olive Marsh. I trained at Kew, unlearned some of it in my own garden and now I plant for other people.", "Olive in a hat, holding a tray of seedlings"), part.columns({ items: [["No chemicals", "The snails and I have an agreement."], ["Local plants first", "They already know the weather."], ["I come back", "Twice a year, for the first three."]] })]],
      ["Start", "/start", () => [part.tiers({ h: "Ways to\nbegin", items: [["A walk and talk", "£140", "two hours", ["Your garden, my notes", "A list you can follow"]], ["A plan", "£950", "from", ["Drawing and plant list", "You dig"], true], ["All of it", "£6,500", "from", ["Plan, plants, planting", "Three years of visits"]]], b: ["Write to Olive", `mailto:${MAIL}`] }), part.invite({ h: "Send me a photo of the worst corner.", b: ["Write to Olive", `mailto:${MAIL}`], bg: "swatch:petal", max: 70 })]],
    ],
  }),
);

/** Architecture and property: people who plan, build, fix, sell and let. */
export const TEMPLATES: SiteTemplate[] = [architecture, officefor, interiorarch, agency, villas, newbuild, tiny, builder, renovation, cowork, management, planners, engineers, prefab, roofer, kitchens, student, rentals, heritage, warehouse, gardens];
