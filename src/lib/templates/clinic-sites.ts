import { clinic } from "./clinic";
import { palette, template } from "./design";
import type { SiteTemplate } from "./kit";

const MAIL = "hello@example.com";
const PHONE = "+00 000 000 000";
/** Opening hours by day, Monday first. */
const daily = (from: string, to: string, closed: number[] = []): [string, string][][] => Array.from({ length: 7 }, (_, d) => (closed.includes(d) ? [] : [[from, to]]));

const dentist = template(
  {
    id: "dentist",
    name: "Molar Bear",
    kind: "Dentist",
    hint: "Icy blue and friendly round shapes, with the next free appointments right at the top.",
    theme: palette("Molar Bear", ["#f0f8fd", "#d9edf8", "#12344a", "#4b6a7d", "#0a6fa3", "#ffffff", "#12344a", "#f0f8fd"], ["Urbanist", "Figtree"], { size: 18, radius: 26, extra: { ice: "#a8dcf0", mint: "#b9ead2", coral: "#ffb09c" } }),
    look: { weight: 800, label: "dot", move: "rise", picture: "unzoom", button: 99, corner: 26, tones: ["swatch:ice", "swatch:mint", "swatch:coral"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Prices", "/treatments"], ["Afraid?", "/afraid"], ["Team", "/team"]], ["Book a visit", "/visit"], { pin: true }),
    footer: () => foot.invite("Open wide.\nJust a bit.", ["Book a visit", "/visit"], [["Practice", "Vasagatan 12\nGothenburg"], ["Pain today?", PHONE], ["Hours", "Mon to Fri\n8 to 18"]], "© Molar Bear", { bg: "swatch:ice" }),
    pages: [
      ["Home", "/", () => [
        hero.booking({ l: "Dentist in Gothenburg", h: "Teeth are\nstrange. We\nlike them.", t: "Gentle dentistry with clear prices, warm blankets and no lectures about flossing. Well, one.", b: ["Our treatments", "/treatments"], card: { title: "Next free", lines: [["Check-up", "Thursday, 9:20"], ["Hygienist", "Friday, 14:00"], ["In pain", "Today, call us"]], b: ["Book a visit", "/visit"] }, pics: ["Dentist and patient laughing by a window"], panel: "swatch:mint" }),
        part.cards({ h: "What do you need?", items: [["From €45", "A check", "Look, clean, polish, thirty minutes."], ["From €80", "A repair", "Fillings you won't be able to find."], ["From €290", "A bigger job", "Crowns, implants and a proper plan."]], fills: ["swatch:mint", "swatch:ice", "swatch:coral"], tall: 5, go: ["All treatments →", "/treatments"] }),
        part.split({ l: "Afraid of the dentist?", h: "So is one of\nour dentists", t: "He's very honest about it. We stop when you raise a hand, every time, and nothing starts without you knowing.", b: ["How we do it", "/afraid"], pic: "Dentist sitting in the patient's chair", bg: "theme:surface" }),
        part.quotes({ items: [["I hadn't gone for nine years. Nobody sighed.", "Karin"], ["My daughter wants to go back. She's fine. It's odd.", "Emil"], ["I got a blanket and a price list. In that order.", "Yusuf"]] }),
      ]],
      ["Treatments", "/treatments", () => [intro.plain("Treatments", "Clear prices,\nclean teeth", "You'll get the exact price in writing before we start."), part.prices({ h: "Price list", groups: [["Keep", [["Check-up", "€45", "With pictures, 30 minutes"], ["Hygienist", "€75", "45 minutes"]]], ["Fix", [["Small filling", "€80", ""], ["Large filling", "€140", ""], ["Root canal", "€390", "Two visits"]]], ["Replace", [["Crown", "€690", ""], ["Implant", "from €1,450", "Everything included"]]], ["Children", [["Up to 18", "€0", "Stickers too"]]]] })]],
      ["Afraid?", "/afraid", () => [intro.center("Afraid?", "Tell us.\nReally.", "It's the most useful thing we can know."), part.steps({ h: "The first time", items: [["Just talk", "No chair, no tools."], ["Look around", "Touch things. Ask what they do."], ["One small thing", "You decide which."], ["Stop sign", "Hand up means stop. Always."]] }), part.quote({ h: "“I cried in the car. Before, not after.”", who: "Patient, 41" })]],
      ["Team", "/team", () => [intro.beside("Team", "Six people,\n192 teeth", "Roughly. Bo is missing one, ask him."), part.team({ items: [["Dr. Linn Ek", "Dentist, patient"], ["Dr. Bo Sand", "Dentist, afraid too"], ["Amira", "Hygienist"], ["Tove", "Front desk, knows your name"]] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Come in,\nsit down", address: "Vasagatan, Gothenburg, Sweden", t: `Call ${PHONE} or write. If it hurts, call first thing and we'll see you today.`, b: ["Write to us", `mailto:${MAIL}`], hours: daily("08:00", "18:00", [5, 6]) })]],
    ],
  }),
);

const hairsalon = template(
  {
    id: "hair-salon",
    name: "Fringe",
    kind: "Hair salon",
    hint: "Hot coral with the name as wide as the page, a look book wall and prices by length.",
    theme: palette("Fringe", ["#fff1ec", "#ffd9cd", "#2c0f14", "#76484c", "#d1283f", "#ffffff", "#2c0f14", "#fff1ec"], ["Bricolage Grotesque", "Outfit"], { size: 17, extra: { coral: "#ff8a70", plum: "#6b2745", peach: "#ffc7a1" } }),
    look: { weight: 800, label: "tag", move: "slide", picture: "hoverzoom", button: 0, tones: ["swatch:coral", "swatch:peach", "swatch:plum"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Prices", "/prices"], ["Looks", "/looks"], ["People", "/people"]], ["Book", "/visit"]),
    footer: () => foot.giant("Bye, hair", [["Salon", "Sint Jorispoort 9\nAntwerp"], ["Open", "Tue to Sat\n10 to 19"], ["Book", `${PHONE}\n${MAIL}`]], "© Fringe", { bg: "swatch:coral" }),
    pages: [
      ["Home", "/", () => [
        hero.wordmark({ l: "Cut and colour", word: "Fringe", h: "Grow up.\nCut it off.", t: "A loud little salon for quiet people, bold people and people who've just been through something.", b: ["Book a chair", "/visit"], pics: ["Woman with a sharp new fringe, eyes closed"] }),
        part.wall({ pics: ["Copper bob from behind", "Curls in sunlight", "Bleached buzz cut", "Scissors mid-air", "Long braid", "Freshly blown fringe"], edge: true }),
        part.statement({ l: "How we work", h: "We don't ask what you want. We ask how long you've got in the morning.", max: 68 }),
        part.cards({ h: "Mostly", items: [["From €48", "Cut", "Wash, cut, dry, new posture."], ["From €95", "Colour", "From 'did you do something?' to 'wow'."], ["Free", "Fringe trim", "Between cuts. Just walk in."]], fills: ["swatch:peach", "swatch:plum", "theme:accent"], tall: 5, go: ["All prices →", "/prices"] }),
      ]],
      ["Prices", "/prices", () => [intro.plain("Prices", "By length,\nnot gender", "Hair doesn't know who it belongs to."), part.prices({ h: "The list", groups: [["Cut", [["Short", "€48", "45 minutes"], ["Medium", "€58", "60 minutes"], ["Long", "€68", "75 minutes"]]], ["Colour", [["Roots", "€75", ""], ["All over", "€95", ""], ["Balayage", "from €160", "Bring a book"], ["Big change", "Ask us", "We'll talk first"]]], ["Care", [["Repair", "€35", "20 minutes, very quiet"], ["Blow-dry", "€38", ""]]], ["Small", [["Children", "€26", "Up to 12"], ["Fringe trim", "€0", "For our regulars"]]]] })]],
      ["Looks", "/looks", () => [intro.center("Looks", "Lately", "Real clients, real light, no filter."), part.mosaic({ pics: ["Pink ends", "Grey, grown out beautifully", "Afro, shaped", "Mullet, unashamed", "First haircut"] }), part.slider({ h: "Before the door closed", pics: ["Copper in the sun", "Wet hair, sharp line", "Laughing with foils"] })]],
      ["People", "/people", () => [intro.beside("People", "Pick a pair\nof hands", "Everyone cuts. Everyone sweeps."), part.team({ items: [["Noa", "Owner, short hair"], ["Dries", "Colour, patience"], ["Imani", "Curls and coils"], ["Lou", "Learning fast"]] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Walk in\nshaggy", address: "Sint-Jorispoort, Antwerp, Belgium", t: "Book for cuts and colour. Fringe trims just turn up.", b: ["Book by email", `mailto:${MAIL}`], hours: daily("10:00", "19:00", [0, 6]) })]],
    ],
  }),
);

const barber = template(
  {
    id: "barber",
    name: "Kings & Sons",
    kind: "Barber shop",
    hint: "Dark green, brass and razor-sharp condensed type with one straight price board.",
    theme: palette("Kings & Sons", ["#15201b", "#1f2e27", "#f2ead9", "#a9b3a5", "#d5a94f", "#15201b", "#0c1410", "#f2ead9"], ["Oswald", "Work Sans"], { size: 16, extra: { leather: "#8a4f2d", brass: "#b08a3e", tile: "#e7dfcc" } }),
    look: { weight: 600, caps: true, label: "dash", move: "rise", picture: "slowzoom", button: 0, tones: ["swatch:leather", "swatch:brass", "swatch:tile"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Prices", "/prices"], ["Barbers", "/barbers"], ["Shop", "/shop"]], ["Take a seat", "/visit"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("Next one", [["Shop", "Northumberland St 40\nNewcastle"], ["Open", "Mon to Sat\n9 to 19"], ["Queue", "Walk in, or\n[book](/visit)"]], "© Kings & Sons", { bg: "swatch:leather" }),
    pages: [
      ["Home", "/", () => [
        hero.poster({ l: "Barbers since 1964", h: "Sit still", t: "Three chairs, hot towels and the football scores. Walk in with hair, walk out with a jawline.", b: ["Take a seat", "/visit"], pics: ["Barber shaving a client with a straight razor"], height: 10 }),
        part.specs({ h: "The board", items: [["Cut", "£24, 35 minutes"], ["Cut and beard", "£36, 50 minutes"], ["Hot towel shave", "£28, 40 minutes"], ["Father and son", "£38, side by side"]] }),
        part.split({ l: "The chairs", h: "Older than\nthe barber", t: "Grandad bought them in 1964. They've been re-covered twice and heard everything. They won't tell.", b: ["The barbers", "/barbers"], pic: "Leather barber chair, close, worn arms", bg: "theme:surface", edge: true, flip: true, height: 10 }),
        part.stats([["61", "years on this corner"], ["3", "chairs"], ["35 min", "door to door"]], { size: 130 }),
        part.quote({ h: "“I've had the same haircut since 1988. It's never looked this good.”", who: "Ron, first chair" }),
      ]],
      ["Prices", "/prices", () => [intro.plain("Prices", "No surprises", "Cash or card. Tips go in the boot."), part.prices({ h: "All of it", groups: [["Hair", [["Cut", "£24", "35 minutes"], ["Skin fade", "£28", "45 minutes"], ["Clippers only", "£15", "15 minutes"]]], ["Face", [["Beard trim", "£14", ""], ["Hot towel shave", "£28", "40 minutes"]]], ["Together", [["Cut and beard", "£36", "50 minutes"], ["Father and son", "£38", ""]]], ["Kind prices", [["Under 12", "£14", ""], ["Over 70", "£14", "And a tea"]]]] })]],
      ["Barbers", "/barbers", () => [intro.beside("Barbers", "Three\nkings", "Two of them are actually sons."), part.grid({ items: [["Terry", "Classic cuts, bad jokes"], ["Marcus", "Fades, no jokes"], ["Yusuf", "Beards, great jokes"]], cols: 3, tall: 7 })]],
      ["Shop", "/shop", () => [intro.center("Shop", "Keep it up", "The things we actually use."), part.grid({ items: [["Matte clay", "Holds, doesn't shine", "£14"], ["Beard oil", "Cedar, not perfume", "£16"], ["Neck brush", "Badger's happy, it's vegan", "£12"]], cols: 3, tall: 6 }), part.facts(["Made in Tyneside", "Pick up in the shop", "Refills half price"], { bg: "swatch:brass" })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Pull up\na chair", address: "Northumberland Street, Newcastle, United Kingdom", t: `Walk in before noon, it's quicker. Or call ${PHONE}.`, b: ["Book by email", `mailto:${MAIL}`], hours: daily("09:00", "19:00", [6]) })]],
    ],
  }),
);

const nails = template(
  {
    id: "nail-studio",
    name: "Tiny Canvas",
    kind: "Nail studio",
    hint: "Glossy lilac and cherry, pictures scattered like stickers, designs with playful names.",
    theme: palette("Tiny Canvas", ["#fbeffb", "#f1d8f2", "#3a1140", "#774d7c", "#b3176b", "#ffffff", "#3a1140", "#fbeffb"], ["Syne", "Outfit"], { size: 18, radius: 32, extra: { cherry: "#ff6f91", lilac: "#c8a4f0", pearl: "#ffe9b8", mint: "#a9e5cf" } }),
    look: { weight: 800, label: "tag", move: "rise", picture: "hoverzoom", button: 99, corner: 32, tones: ["swatch:lilac", "swatch:cherry", "swatch:pearl", "swatch:mint"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Designs", "/designs"], ["Prices", "/prices"]], ["Book", "/visit"], { pin: true }),
    footer: () => foot.giant("Wave", [["Studio", "Neubaugasse 51\nVienna"], ["Open", "Wed to Sun\n11 to 20"], ["Look", "Instagram\nTikTok"]], "© Tiny Canvas", { bg: "swatch:lilac" }),
    pages: [
      ["Home", "/", () => [
        hero.scatter({ l: "Nail art studio", h: "Ten small\npaintings, please", t: "Hand-painted nails that last three weeks and start conversations with strangers.", b: ["Book a table", "/visit"], pics: ["Nails with tiny cherries", "Chrome nails holding a lemon", "Checkerboard thumb", "Hand on a pink phone", "Brush painting a flower", "Two hands, ten faces"], max: 140 }),
        part.cards({ h: "This month's set", items: [["€68", "Fruit Salad", "Cherries, lemons, one tomato."], ["€62", "Pool Day", "Ripples you can nearly hear."], ["€74", "Old Masters", "Ten clouds, borrowed from 1650."], ["€55", "Office, but", "Nude. Look closer."]], cols: 4, fills: ["swatch:cherry", "swatch:mint", "swatch:pearl", "swatch:lilac"], tall: 5, go: ["All designs →", "/designs"] }),
        part.split({ l: "Healthy first", h: "Nice to\nyour nails", t: "We file less, soak never and send you home with oil. If your nails need a break, we'll say so and make you tea.", pic: "Hands resting on a towel, soft light", bg: "swatch:pearl" }),
        part.quote({ h: "“A man on the tram asked who painted my thumb.”", who: "Leonie, every third Friday", max: 60 }),
      ]],
      ["Designs", "/designs", () => [intro.center("Designs", "Point,\nor bring your own", "A photo, a plate, your cat. Everything works."), part.grid({ items: [["Fruit Salad", "Two hours", "€68"], ["Pool Day", "90 minutes", "€62"], ["Old Masters", "Two and a half hours", "€74"], ["Office, but", "75 minutes", "€55"], ["Your cat", "As long as it takes", "€80"], ["Surprise", "Close your eyes", "€60"]], cols: 3 })]],
      ["Prices", "/prices", () => [intro.plain("Prices", "Simple\nmaths", "Prices include taking the old ones off, if they're ours."), part.tiers({ items: [["Clean", "€34", "45 minutes", ["Shape and care", "One colour"]], ["Gel", "€52", "75 minutes", ["Three weeks", "Two small details"], true], ["Painting", "€68", "two hours", ["All ten nails", "Sketch first"]]], b: ["Book", "/visit"] }), part.faq({ h: "Small things", items: [["How long does it last?", "Three weeks, four if you don't garden."], ["Can I bring my child?", "Yes. They'll leave with one sticker nail."], ["Do you do men?", "We do hands."]] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Bring your\nhands", address: "Neubaugasse, Vienna, Austria", t: "Four tables, good music, no smell. We work with proper air.", b: ["Book by email", `mailto:${MAIL}`], hours: daily("11:00", "20:00", [0, 1]) })]],
    ],
  }),
);

const dermatology = template(
  {
    id: "dermatology",
    name: "Derma Nord",
    kind: "Skin clinic",
    hint: "Calm, clinical and precise: facts beside the headline, soft skin tones, plain answers.",
    theme: palette("Derma Nord", ["#faf6f3", "#efe5de", "#2a2523", "#6b605b", "#8c4a37", "#ffffff", "#2a2523", "#faf6f3"], ["Instrument Serif", "Inter"], { size: 16, radius: 4, extra: { skin: "#dcb9a3", clay: "#b98972", porcelain: "#e2dcd6" } }),
    look: { weight: 400, label: "plain", move: "fade", picture: "drift", button: 4, tones: ["swatch:skin", "swatch:porcelain", "swatch:clay"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Skin checks", "/checks"], ["Conditions", "/conditions"], ["Doctors", "/doctors"]], ["Book a visit", "/appointment"], { outline: true }),
    footer: () => foot.desk("Dermatology in Hamburg. Referrals welcome, not required.", [["Clinic", "[Skin checks](/checks)\n[Conditions](/conditions)"], ["Come", "[Appointment](/appointment)\n[Doctors](/doctors)"]], "© Derma Nord", { bg: "theme:surface" }),
    pages: [
      ["Home", "/", () => [
        hero.facts({ l: "Dermatology clinic", h: "Someone who\nactually looks\nat your skin", t: "Three dermatologists, good light and enough time. Most questions are answered on the first visit.", b: ["Make an appointment", "/appointment"], b2: ["Skin checks", "/checks"], facts: [["25 minutes", "for every patient"], ["6 days", "usual wait"], ["Same week", "for a changing mole"], ["3", "dermatologists"]], pics: ["Doctor examining a patient's shoulder", "Skin texture, very close"] }),
        part.rows({ h: "People come for", items: [["A mole that changed", "Come soon, don't search online", "Read"], ["Acne", "At fifteen or at forty", "Read"], ["Eczema", "When cream stops helping", "Read"], ["Hair loss", "Often treatable, if early", "Read"]], href: "/conditions" }),
        part.split({ l: "Skin check", h: "Head to toe,\nonce a year", t: "We look at every mole with a lens and photograph the ones worth watching. It takes twenty-five minutes. Most people leave with nothing but peace of mind.", b: ["About skin checks", "/checks"], pic: "Dermatoscope held by a gloved hand", bg: "theme:surface" }),
        part.quote({ h: "“She drew what was happening under my skin. Nobody had ever done that.”", who: "Patient, eczema", max: 52 }),
      ]],
      ["Skin checks", "/checks", () => [intro.beside("Skin checks", "What\nhappens", "You can bring someone. You can keep your socks on until the end."), part.steps({ h: "Twenty-five\nminutes", items: [["Talk", "Your history, your worries."], ["Look", "Every mole, with a lens."], ["Record", "Pictures of those we'd like to follow."], ["Explain", "In words, and on paper."]] }), part.tiers({ items: [["Single spot", "€45", "10 minutes", ["One mole", "Answer right away"]], ["Full check", "€120", "25 minutes", ["Head to toe", "Pictures kept for next year"], true], ["With follow-up", "€190", "two visits", ["Full check", "Second look in three months"]]], b: ["Appointment", "/appointment"] })]],
      ["Conditions", "/conditions", () => [intro.plain("Conditions", "In plain\nwords", "General information. It doesn't replace seeing a doctor."), part.faq({ h: "Read this\nfirst", items: [["A mole that changed", "Bigger, darker, itchy or bleeding? Call us, and say exactly that. We'll see you this week."], ["Acne", "It isn't about washing more. There are good treatments, and they take about twelve weeks to show."], ["Eczema", "It comes and goes. We'll find what sets it off and make a plan for both weeks."], ["Hair loss", "Come early. We look at the scalp, your blood values and your family."]] })]],
      ["Doctors", "/doctors", () => [intro.center("Doctors", "Three pairs\nof eyes", "They ask each other for a second look. Often."), part.team({ items: [["Dr. Maren Thiel", "Moles and surgery"], ["Dr. Karim Nasser", "Eczema, allergies"], ["Dr. Ilse Brandt", "Hair, children"]], cols: 3, tall: 7 })]],
      ["Appointment", "/appointment", () => [part.visit({ l: "Appointment", h: "Come and\nshow us", address: "Eppendorf, Hamburg, Germany", t: `Call ${PHONE} or write. Please don't send pictures of your skin by email.`, b: ["Write to us", `mailto:${MAIL}`], hours: daily("08:00", "17:00", [5, 6]) })]],
    ],
  }),
);

const physio = template(
  {
    id: "physiotherapy",
    name: "Move Again",
    kind: "Physiotherapist",
    hint: "Energetic green and navy, a headline that climbs, and plans by body part.",
    theme: palette("Move Again", ["#f3faf0", "#dcf0d4", "#122b33", "#4d666b", "#1b7046", "#ffffff", "#122b33", "#f3faf0"], ["Archivo", "Work Sans"], { size: 17, radius: 14, extra: { lime: "#b7e36a", sky: "#a5d5e2", sand: "#f0dcb2" } }),
    look: { weight: 800, label: "mono", move: "slide", picture: "wipe", button: 8, corner: 14, tones: ["swatch:lime", "swatch:sky", "swatch:sand"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["What hurts?", "/hurts"], ["Method", "/method"], ["Prices", "/prices"]], ["First visit", "/visit"], { pin: true }),
    footer: () => foot.invite("Up you get.", ["Book a first visit", "/visit"], [["Practice", "Kloosterstraat 5\nUtrecht"], ["Hours", "Mon to Fri\n7 to 20"], ["Call", PHONE]], "© Move Again", { bg: "swatch:lime" }),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Physiotherapy", h: "Sit,\nstand,\nrun, maybe", t: "We help backs, knees and shoulders do their job again, with your hands, ours and a bit of homework.", b: ["Book a first visit", "/visit"], pics: ["Physio guiding a runner's knee", "Hands on a shoulder"] }),
        part.grid({ h: "What hurts?", items: [["Back", "The most popular choice"], ["Knee", "Stairs tell the truth"], ["Shoulder", "Can't reach the top shelf"], ["Neck", "Hello, laptop"]], cols: 4, tall: 5, go: ["All of it →", "/hurts"] }),
        part.columns({ h: "Our promise", items: [["Ten minutes of homework", "Never more. We know you."], ["A plan on paper", "With dates, so we both know if it's working."], ["An ending", "We'd like you to leave. Kindly."]], numbers: true, bg: "swatch:sky" }),
        part.stats([["5.2", "visits, on average"], ["10 min", "homework a day"], ["7:00", "first appointment"]]),
        part.quote({ h: "“I tied my own shoes. I sent them a photo.”", who: "Willem, 71" }),
      ]],
      ["What hurts?", "/hurts", () => [intro.plain("What hurts?", "Point\nat it", "If it's sudden, numb or follows a fall, call a doctor first."), part.tabs({ h: "Where?", items: [["Back", "Most backs calm down in six weeks.\nWe help you move sooner, sleep better and stop being careful."], ["Knee", "Usually it's the hip's fault.\nStrength first, stairs next, running last."], ["Shoulder", "Slow, stubborn and very fixable.\nExpect three months and good results."], ["Neck", "We look at your desk too.\nBring a photo of it. Be honest."]], pills: true })]],
      ["Method", "/method", () => [intro.picture("Method", "Test, treat,\ntest again", "If it hasn't changed by visit three, we change the plan. Not you.", "Physio measuring a knee angle"), part.timeline({ h: "How it goes", items: [["Visit 1", "Find out", "Forty-five minutes. You talk, we test."], ["Visits 2 to 4", "Get going", "Hands, exercises, small wins."], ["Visit 5", "Get strong", "Weights. Yes, you too."], ["After", "Goodbye", "Call when you've done something silly."]] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Often\ninsured", "We'll check your policy before you pay anything."), part.tiers({ items: [["First visit", "€65", "45 minutes", ["Full check", "Plan on paper"]], ["Treatment", "€48", "30 minutes", ["Hands and exercises", "Videos to take home"], true], ["At home", "€85", "45 minutes", ["We come to you", "After surgery"]]], b: ["Book", "/visit"] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Limp in,\nwalk out", address: "Kloosterstraat, Utrecht, Netherlands", t: "Ground floor, wide door, a chair by the entrance. Bring shorts.", b: ["Book by email", `mailto:${MAIL}`], hours: daily("07:00", "20:00", [5, 6]) })]],
    ],
  }),
);

const therapist = template(
  {
    id: "therapist",
    name: "Dr. Elsa Lind",
    kind: "Psychotherapist",
    hint: "Almost nothing but words: warm grey, soft moving light and a very calm voice.",
    theme: palette("Dr. Elsa Lind", ["#f4f1ec", "#e7e1d7", "#2f302c", "#6a6a62", "#5a6a50", "#ffffff", "#2f302c", "#f4f1ec"], ["Newsreader", "Work Sans"], { size: 18, extra: { fog: "#cfd2c8", wheat: "#dfcba4", rose: "#d9b8ab" } }),
    look: { weight: 400, label: "serif", move: "blur", picture: "drift", headline: "words", button: 99, tones: ["swatch:fog", "swatch:wheat", "swatch:rose"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Psychotherapist in Malmö\nand online", [["About", "/about"], ["Practical", "/practical"], ["Contact", "/contact"]]),
    footer: () => foot.small([["About", "/about"], ["Practical", "/practical"], ["Contact", "/contact"]], "Not an emergency service. In a crisis, call your local emergency number.", { bg: "theme:surface" }),
    pages: [
      ["Home", "/", () => [
        hero.words({ l: "Dr. Elsa Lind, psychotherapist", h: "You don't have to\nstart at the beginning", t: "Start anywhere. We'll find our way from there.", b: ["Write to me", "/contact"], b2: ["Practical things", "/practical"], fx: { bg: { id: "aurora", amount: 40 } }, max: 120 }),
        part.columns({ items: [["When you worry", "About everything, or about one thing at four in the morning."], ["When it's heavy", "And getting up takes more than it should."], ["When it's over", "A love, a job, a person. What now?"]] }),
        part.split({ l: "The room", h: "Two chairs\nand a window", t: "No couch, no notebook between us. There's tea if you like, tissues in reach, and it's fine to say nothing for a while.", pic: "Two chairs by a large window, plant between them", bg: "theme:surface" }),
        part.quote({ h: "“I thought I'd have to explain myself. I didn't.”", who: "Shared with permission", max: 60 }),
      ]],
      ["About", "/about", () => [intro.picture("About", "Hello,\nI'm Elsa", "I've been a psychotherapist for seventeen years. Before that I was a nurse, and before that a very nervous student.", "Portrait of Elsa, soft daylight"), part.timeline({ h: "Training", items: [["2008", "Licensed psychologist", "Lund University"], ["2012", "Psychotherapist", "Specialised in anxiety and grief"], ["Since 2015", "Own practice", "And a supervisor I still see every month"]] })]],
      ["Practical", "/practical", () => [intro.center("Practical", "How it works", "So there's one less thing to wonder about."), part.specs({ h: "Good to\nknow", items: [["First talk", "20 minutes by phone, free"], ["A session", "50 minutes, €95"], ["How often", "Weekly at first, then less"], ["Where", "Malmö or by video"], ["Cancelling", "Free until the day before"]] }), part.faq({ h: "You may\nwonder", items: [["How long does it take?", "Often ten to twenty sessions. We look at it together after five."], ["Is it confidential?", "Yes. The law has a few exceptions, and I'll explain them when we meet."], ["What if we don't fit?", "Then I'll help you find someone who does."]], bg: "theme:surface" })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "One line\nis enough", t: "You don't need to tell me everything by email. Your name and a good time to call will do. I answer within two days.", b: ["Write to me", `mailto:${MAIL}`], cols: [["Practice", "Davidshallsgatan 8\nMalmö"], ["By phone", `${PHONE}\nTue and Thu, 12 to 13`], ["Need help now?", "Call your local\nemergency number"]] })]],
    ],
  }),
);

const vet = template(
  {
    id: "vet",
    name: "Good Paws",
    kind: "Veterinary practice",
    hint: "Sunny yellow and leaf green with overlapping animal pictures and helpful, funny copy.",
    theme: palette("Good Paws", ["#fffbe8", "#fdf0b8", "#20331f", "#5b6b52", "#2e6b34", "#ffffff", "#20331f", "#fffbe8"], ["Sora", "Figtree"], { size: 17, radius: 28, extra: { sun: "#ffd55c", leaf: "#a5d08a", tongue: "#f7a49a" } }),
    look: { weight: 700, label: "plain", move: "rise", picture: "unzoom", button: 99, corner: 28, tones: ["swatch:sun", "swatch:leaf", "swatch:tongue"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Emergency, day and night", PHONE], ["Practice", "Mon to Sat, 8 to 19"]], [["Dogs", "/dogs"], ["Cats", "/cats"], ["Everyone else", "/others"]], ["Book", "/visit"]),
    footer: () => foot.giant("Good boy", [["Practice", "Green Lane 14\nDublin"], ["Emergency", PHONE], ["Write", MAIL]], "© Good Paws", { bg: "swatch:sun" }),
    pages: [
      ["Home", "/", () => [
        hero.collage({ l: "Vets in Dublin", h: "They can't\ntell us.\nYou can.", t: "Nobody knows your animal like you do. So we listen first, then we look in the ears.", b: ["Book a visit", "/visit"], b2: ["Is it urgent?", "/urgent"], pics: ["Vet nose to nose with a beagle", "Tabby cat in a towel", "Rabbit on the scales"] }),
        part.cards({ h: "Who's coming?", items: [["Woof", "Dogs", "Separate waiting room, big treats."], ["Hm", "Cats", "Quiet side, high shelves, no dogs."], ["Other", "Everyone else", "Rabbits, birds, one tortoise named Kevin."]], fills: ["swatch:sun", "swatch:tongue", "swatch:leaf"], tall: 5 }),
        part.split({ l: "Not sure?", h: "Is it\nurgent?", t: "Trouble breathing, a swollen belly, chocolate, or your gut says so. Call now. We'd rather laugh about it later.", b: ["When to call", "/urgent"], pic: "Dog with a very guilty face", bg: "theme:accent", flip: true }),
        part.quotes({ items: [["They sat on the floor with him.", "Aoife and Bruno"], ["My cat hates everybody. She hates them slightly less.", "Conor"], ["Kevin has never felt better.", "Kevin's owner"]] }),
      ]],
      ["Dogs", "/dogs", () => [intro.picture("Dogs", "Sit. Stay.\nWell done.", "Puppy starts, yearly checks and everything they've swallowed.", "Golden retriever on an examination mat"), part.prices({ h: "Dog prices", groups: [["Keep well", [["Yearly check", "€55", "Vaccines included"], ["Puppy start", "€120", "Three visits, one class"]]], ["Fix", [["Teeth", "from €190", ""], ["Neutering", "from €210", "By weight"]]]] })]],
      ["Cats", "/cats", () => [intro.beside("Cats", "We knock\nfirst", "Bring the carrier with a towel that smells of home. We'll take the lid off, not the cat out."), part.columns({ items: [["Quiet hour", "Tuesdays at two. No dogs, dim light."], ["Home visits", "For cats who don't do cars."], ["Older cats", "A check twice a year from age ten."]], numbers: true }), part.wide("Cat on a high shelf looking down at a vet", 8)]],
      ["Everyone else", "/others", () => [intro.center("Everyone else", "Fur, feathers,\nshells", "If it eats, we'll have a look."), part.grid({ items: [["Rabbits", "Teeth, mostly", "€45"], ["Birds", "Bring the cage, covered", "€50"], ["Reptiles", "Warm room, slow talk", "€60"]], cols: 3 })]],
      ["Urgent?", "/urgent", () => [intro.plain("Urgent?", "Call first,\nthen drive", `${PHONE}, day and night. We'll be at the door.`), part.specs({ h: "Always call\nstraight away", items: [["Breathing", "Fast, loud or hard"], ["Belly", "Swollen, or trying to be sick with nothing coming"], ["Poison", "Chocolate, grapes, lilies, rat bait"], ["Accidents", "Even if they look fine"], ["No pee", "Above all in male cats"]] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Two doors,\none for cats", address: "Ranelagh, Dublin, Ireland", t: "Parking behind the house. Nervous animals can wait in the car, we'll come and get you.", b: ["Book by email", `mailto:${MAIL}`], hours: daily("08:00", "19:00", [6]) })]],
    ],
  }),
);

const optician = template(
  {
    id: "optician",
    name: "Second Look",
    kind: "Optician",
    hint: "Graphic black, cream and red: one pair of glasses in front of an enormous word.",
    theme: palette("Second Look", ["#f5f0e4", "#e8e0cd", "#161616", "#5f5b52", "#c52a1c", "#ffffff", "#161616", "#f5f0e4"], ["Epilogue", "Manrope"], { size: 16, extra: { amber: "#d99a3d", tort: "#7a4a2c", lens: "#b9d0d0" } }),
    look: { weight: 800, label: "mono", move: "slide", picture: "wipe", button: 0, tones: ["swatch:lens", "swatch:amber", "swatch:tort"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Frames", "/frames"], ["Eye test", "/test"], ["Repairs", "/repairs"]], ["Book a test", "/visit"]),
    footer: () => foot.giant("See you", [["Shop", "Via Tortona 14\nMilan"], ["Open", "Tue to Sat\n10 to 19:30"], ["Write", MAIL]], "© Second Look", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.product({ l: "Optician", h: "Clearly\nyours", word: "Look here", t: "Independent frames, a thirty-minute eye test and somebody who'll tell you the truth in the mirror.", b: ["See the frames", "/frames"], left: ["€220", "with lenses, from this one up"], right: ["30 min", "for every eye test"], pics: ["Round tortoiseshell glasses, floating"] }),
        part.grid({ h: "New on the wall", items: [["Alba", "Round, tortoiseshell", "€220"], ["Bruno", "Thick, black, honest", "€240"], ["Celeste", "Thin steel", "€260"], ["Dino", "Too big, on purpose", "€230"]], cols: 4, tall: 5, go: ["All frames →", "/frames"] }),
        part.statement({ l: "The mirror test", h: "If we don't like them on you, we'll say so. Politely, but we'll say so.", fill: true, max: 70 }),
        part.split({ l: "Eye test", h: "More than\nletters", t: "We measure sharpness, pressure and how your eyes work together. If something looks off, we'll send you to a doctor.", b: ["About the test", "/test"], pic: "Old test chart with letters, slightly blurred", bg: "swatch:lens" }),
      ]],
      ["Frames", "/frames", () => [intro.plain("Frames", "Four hundred\nfaces", "From eleven small makers in Europe and Japan."), part.grid({ items: [["Alba", "Round, tortoiseshell", "€220"], ["Bruno", "Thick, black", "€240"], ["Celeste", "Thin steel", "€260"], ["Dino", "Too big", "€230"], ["Elio", "Clear acetate", "€210"], ["Fosca", "Sun only", "€190"]], cols: 3 })]],
      ["Eye test", "/test", () => [intro.beside("Eye test", "Thirty quiet\nminutes", "€40, or free with a new pair."), part.steps({ h: "What we do", items: [["Ask", "Screens, headaches, driving at night."], ["Measure", "Sharpness, pressure, teamwork."], ["Try", "You walk around with the lenses."], ["Decide", "Maybe you don't need new ones."]] })]],
      ["Repairs", "/repairs", () => [intro.center("Repairs", "Sat on them?", "It happens to everyone, mostly on Sundays."), part.specs({ h: "We fix", items: [["Loose screws", "Free, for anyone"], ["Bent arms", "Free, five minutes"], ["Broken hinge", "From €20"], ["New lenses, old frame", "From €90"]] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Come and\nstare", address: "Via Tortona, Milan, Italy", t: "Bring your old glasses, even the bad ones.", b: ["Book by email", `mailto:${MAIL}`], hours: daily("10:00", "19:30", [0, 6]) })]],
    ],
  }),
);

const kidsdoctor = template(
  {
    id: "childrens-doctor",
    name: "Little Lungs",
    kind: "Children's doctor",
    hint: "Building blocks in happy colours, big friendly tiles and quick answers for tired parents.",
    theme: palette("Little Lungs", ["#fffaf2", "#ffeed3", "#23264d", "#5e6184", "#3a49c4", "#ffffff", "#23264d", "#fffaf2"], ["Outfit", "Figtree"], { size: 18, radius: 30, extra: { sun: "#ffce54", sky: "#9ad4f5", grass: "#a3dba0", berry: "#ff9aa8" } }),
    look: { weight: 700, label: "dot", move: "rise", picture: "hoverzoom", button: 99, corner: 30, tones: ["swatch:sky", "swatch:sun", "swatch:grass", "swatch:berry"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Is it serious?", "/serious"], ["Check-ups", "/checkups"], ["Us", "/us"]], ["Book", "/visit"], { pin: true }),
    footer: () => foot.invite("Bring the\nbear, too.", ["Book a visit", "/visit"], [["Practice", "Rue des Lilas 6\nBrussels"], ["Sick today?", `${PHONE}\nfrom 7:30`], ["Night", "Call your local\nemergency number"]], "© Little Lungs", { bg: "swatch:sky" }),
    pages: [
      ["Home", "/", () => [
        hero.bento({ l: "Children's doctors", h: "For coughs,\nbumps and\nbig questions", t: "Two doctors, one fish tank and a same-day slot for every sick child who calls before ten.", b: ["Book a visit", "/visit"], fact: ["Today", "for sick children, before 10:00"], note: ["Two doors", "One for ill children, one for well ones."], pics: ["Doctor listening to a teddy bear", "Child drawing in a waiting room", "Baby on a scale, delighted"], tiles: ["theme:accent", "swatch:sun", "swatch:grass"], max: 82 }),
        part.cards({ h: "Tonight, at home", items: [["Fever", "Over 38 °C?", "Drinks and rest. Under three months old, call at once."], ["Cough", "Barking?", "Cold air helps. If breathing's hard, call for help."], ["Bump", "On the head?", "Sleepy or sick afterwards? Go to hospital."]], fills: ["swatch:berry", "swatch:sky", "swatch:sun"], tall: 5, go: ["Is it serious? →", "/serious"] }),
        part.split({ l: "First visit", h: "Nobody gets\npoked", t: "We say hello, look at the fish and listen to the bear's heart. Yours comes after his.", pic: "Child holding a stethoscope to a bear", bg: "swatch:grass" }),
        part.quote({ h: "“She told my son the truth about the injection. He respected that.”", who: "Mother of Jules, 5", max: 60 }),
      ]],
      ["Is it serious?", "/serious", () => [intro.plain("Is it serious?", "When\nto call", "You know your child best. If you're worried, that's reason enough."), part.listing({ items: [["Call emergency now", "Struggling to breathe, blue lips, a fit, can't be woken.", "Right now", ["Your local number", "/visit"]], ["Call us today", "Fever for three days, no wet nappy for eight hours, ear pain.", "From 7:30", ["Practice number", "/visit"]], ["Wait and watch", "Runny nose, small cough, playing as usual.", "Tea and stories", ["Book if unsure", "/visit"]]] })]],
      ["Check-ups", "/checkups", () => [intro.center("Check-ups", "Growing,\nwritten down", "Bring the yellow booklet and any questions, also the odd ones."), part.timeline({ h: "When", items: [["6 weeks", "Hello", "Weight, hips, your sleep."], ["1 year", "Up", "Standing, words, vaccines."], ["3 years", "No!", "Eyes, ears, opinions."], ["6 years", "School", "Balance, teeth, courage."]] })]],
      ["Us", "/us", () => [intro.beside("Us", "The people\nand the fish", "Everyone here has been sneezed on."), part.team({ items: [["Dr. Hélène Roy", "Mother of three"], ["Dr. Sami Haddad", "Does voices"], ["Marijke", "Nurse, very fast"], ["Gustave", "Fish"]] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Buggies\nwelcome", address: "Ixelles, Brussels, Belgium", t: `Call ${PHONE} for today, write for later. Lift, changing table and biscuits inside.`, b: ["Write to us", `mailto:${MAIL}`], hours: daily("08:00", "18:00", [5, 6]) })]],
    ],
  }),
);

const midwife = template(
  {
    id: "midwife",
    name: "Moon & Midwife",
    kind: "Midwife practice",
    hint: "Warm clay and night blue, opening on a mother's words, with the months laid out in order.",
    theme: palette("Moon & Midwife", ["#fbf3ea", "#f3e0cf", "#2b2f4c", "#676a83", "#8a4a5f", "#ffffff", "#2b2f4c", "#fbf3ea"], ["Fraunces", "Work Sans"], { size: 18, radius: 22, extra: { clay: "#dba68a", moon: "#e9d08f", night: "#7b83b0" } }),
    look: { weight: 500, label: "serif", move: "fade", picture: "drift", button: 99, corner: 22, tones: ["swatch:clay", "swatch:night", "swatch:moon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Before", "/before"], ["After", "/after"], ["Classes", "/classes"]], ["Contact", "/contact"]),
    footer: () => foot.invite("Call us.\nEven at\nthree.", ["Say hello", "/contact"], [["Practice", "Mariahilfer 22\nGraz"], ["Families only", "Night line in\nyour folder"], ["Write", MAIL]], "© Moon & Midwife", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.quote({ l: "Midwives in Graz", h: "She said 'you can do this', and for the first time that day, I believed it.", who: "Miriam, mother of Jonas", t: "Four midwives who stay with you from the first heartbeat to the first solid food.", b: ["Say hello", "/contact"], b2: ["What we do", "/before"], pics: ["Midwife's hands on a round belly"], max: 60 }),
        part.timeline({ h: "Month by\nmonth", items: [["Weeks 8 to 12", "We meet", "An hour, two teas, every question."], ["Weeks 16 to 36", "We check in", "Every four weeks, then every two."], ["The day", "We're near", "At the clinic or at your home."], ["Eight weeks after", "We come to you", "Milk, sleep, tears, all normal."]], bg: "theme:surface" }),
        part.split({ l: "After the birth", h: "We bring soup,\ntoo", t: "In the first ten days we visit daily. We weigh the baby, look at you and quietly do the washing-up.", b: ["The first weeks", "/after"], pic: "Newborn foot in a hand", bg: "swatch:moon" }),
        part.team({ h: "Four of us", items: [["Johanna", "1,100 births"], ["Selma", "Home births"], ["Katrin", "Feeding, patience"], ["Rosa", "Twins, herself one"]] }),
      ]],
      ["Before", "/before", () => [intro.center("Before", "Nine months,\nin company", "We work alongside your doctor, never instead."), part.columns({ items: [["Checks", "Blood pressure, belly, heartbeat, mood."], ["Birth talk", "What you'd like, and plan B, C and D."], ["Any time", "A message line for the small worries."]], numbers: true }), part.wide("Couple listening to a heartbeat together", 8)]],
      ["After", "/after", () => [intro.picture("After", "The first\neight weeks", "Nobody's good at this on day three. We've checked.", "Mother asleep with a baby on her chest"), part.faq({ h: "It's normal", items: [["He won't sleep", "Not for long, no. We'll show you a few holds, and take him for twenty minutes."], ["Feeding hurts", "Call us the same day. It's usually the angle."], ["I keep crying", "Often it's hormones and no sleep. If it stays past two weeks, tell us. There's good help."], ["Is that colour normal?", "Almost certainly. Send us a photo. We've seen worse at breakfast."]] })]],
      ["Classes", "/classes", () => [intro.beside("Classes", "Sit on\na big ball", "Small groups, partners very welcome."), part.tiers({ items: [["Birth weekend", "€180", "per couple", ["Two days", "Breathing, holding, laughing"]], ["Six evenings", "€160", "per couple", ["Wednesdays at seven", "New friends"], true], ["Back in shape", "€95", "eight mornings", ["From week eight", "Babies on the mat"]]], b: ["Sign up", `mailto:${MAIL}`] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "When are\nyou due?", t: "Write early, around week eight is ideal. We'll call you back within two days.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Practice", "Mariahilfer Strasse 22\nGraz"], ["Office", "Mon to Thu\n9 to 13"], ["Call", PHONE]], pic: "Small knitted hat on a table" })]],
    ],
  }),
);

const dayspa = template(
  {
    id: "day-spa",
    name: "Stillwater",
    kind: "Day spa",
    hint: "River stone and eucalyptus, pictures set off-centre, treatments told as a slow story.",
    theme: palette("Stillwater", ["#eff2ee", "#dde4dc", "#24302d", "#5f6d68", "#3e6358", "#ffffff", "#24302d", "#eff2ee"], ["Cormorant Garamond", "Figtree"], { size: 17, extra: { eucalyptus: "#a9c0b0", stone: "#c6c2b6", amber: "#d3a878" } }),
    look: { weight: 500, label: "caps", move: "blur", picture: "slowzoom", headline: "focus", button: 0, tones: ["swatch:eucalyptus", "swatch:stone", "swatch:amber"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Rituals", "/rituals"], ["Gift", "/gift"], ["Visit", "/visit"]], { size: 50 }),
    footer: () => foot.giant("Stillwater", [["House", "Mill Lane 2\nBath"], ["Open", "Wed to Mon\n10 to 21"], ["Call", `${PHONE}\nwe speak softly`]], "© Stillwater", { bg: "swatch:eucalyptus" }),
    pages: [
      ["Home", "/", () => [
        hero.offset({ l: "Day spa in an old mill", h: "Do less.\nThen a bit\nless.", t: "Six rooms, one river and people who know exactly how hard to press.", b: ["See the rituals", "/rituals"], pics: ["Folded linen and a river stone by a window"] }),
        part.story([["Arrive", "Slippers, warm hands, a cup of something green. Your phone sleeps in a small wooden box."], ["Undo", "Back, neck, that one place under the shoulder blade. We find it."], ["Float", "The old mill pool, thirty-four degrees. You'll hear the river under the floor."], ["Return", "Nobody rushes you out. The last guest leaves when they're ready."]], { bg: "theme:surface" }),
        part.manifesto({ h: "Our most requested treatment is being left alone afterwards.", max: 68 }),
        part.nudge({ h: "Give someone\nan afternoon", t: "On paper, in an envelope, with a pebble in it.", b: ["Gift cards", "/gift"], bg: "swatch:amber" }),
      ]],
      ["Rituals", "/rituals", () => [intro.plain("Rituals", "Choose by\nmood", "All include the pool and the garden, before or after."), part.prices({ h: "By mood", groups: [["Tense", [["Slow back", "£65", "45 minutes"], ["River stones", "£95", "75 minutes"]]], ["Tired", [["Head and feet", "£60", "45 minutes"], ["Oil, warm", "£90", "60 minutes"]]], ["Dull", [["Clay face", "£75", "60 minutes"], ["Salt all over", "£70", "45 minutes"]]], ["All of it", [["Half a day", "£190", "Three hours, lunch"], ["Side by side", "£175", "For two, 60 minutes"]]]] })]],
      ["Gift", "/gift", () => [intro.picture("Gift", "Time, in an\nenvelope", "We post it the same day, or you can print it on the way to the party. We won't tell.", "Envelope with a pebble and dried leaf"), part.tiers({ items: [["A pause", "£60", "one ritual", ["Pool and tea"]], ["An afternoon", "£120", "two rituals", ["Pool, tea and cake"], true], ["Half a day", "£190", "three hours", ["Everything", "Lunch by the river"]]], b: ["Order a gift", `mailto:${MAIL}`] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Follow\nthe river", address: "Bath, Somerset, United Kingdom", t: "Come fifteen minutes early. The tea needs it, and so do you.", b: ["Book by email", `mailto:${MAIL}`], hours: daily("10:00", "21:00", [1]) })]],
    ],
  }),
);

const pharmacy = template(
  {
    id: "pharmacy",
    name: "Pharmacy 31",
    kind: "Pharmacy",
    hint: "White and pharmacy green, services as one big clear list, big type for tired eyes.",
    theme: palette("Pharmacy 31", ["#ffffff", "#e8f4ec", "#11301f", "#4c6656", "#0a7a45", "#ffffff", "#11301f", "#ffffff"], ["Plus Jakarta Sans", "Inter"], { size: 18, radius: 12, extra: { leaf: "#9ed8b3", pill: "#f7c1a8", paper: "#efe9d8" } }),
    look: { weight: 800, label: "tag", move: "rise", picture: "unzoom", button: 10, corner: 12, tones: ["swatch:leaf", "swatch:paper", "swatch:pill"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Open today", "8 to 20"], ["Call", PHONE]], [["Services", "/services"], ["Advice", "/advice"], ["Visit", "/visit"]], ["Repeat order", "/repeat"]),
    footer: () => foot.desk("The pharmacy on the corner. Since 1931, same corner.", [["Pharmacy", "[Services](/services)\n[Repeat orders](/repeat)"], ["Help", "[Advice](/advice)\n[Opening hours](/visit)"]], "© Pharmacy 31", { bg: "swatch:leaf" }),
    pages: [
      ["Home", "/", () => [
        hero.index({ l: "Pharmacy", h: "How can we help?", t: "Come in without an appointment, or order ahead and skip the line.", items: [["Repeat order", "Ready in two hours", "Order"], ["Flu jab", "Ten minutes, no booking", "Info"], ["Blood pressure", "Free, any time", "Info"], ["Delivery", "Free within 3 km", "Info"]], href: "/services" }),
        part.split({ l: "Behind the counter", h: "Ask us\nanything", t: "There's a small room at the back for the questions you don't want to ask at the counter. We've heard it before. Really.", pic: "Pharmacist listening to an older customer", b: ["Advice", "/advice"], bg: "theme:surface" }),
        part.cards({ h: "This week", items: [["Season", "Hay fever", "Start now, before the birches do."], ["Travel", "Your small kit", "Seven things that fit in a sock."], ["Skin", "Sunscreen", "Two fingers' worth. No, more."]], fills: ["swatch:leaf", "swatch:pill", "swatch:paper"], tall: 5 }),
        part.quote({ h: "“They noticed my two pills didn't get along. Nobody else had.”", who: "Mr. Olsen, 78", max: 56 }),
      ]],
      ["Services", "/services", () => [intro.plain("Services", "More than\nboxes", "Most of it's free. We'll tell you when it isn't."), part.listing({ items: [["Vaccinations", "Flu, travel and boosters, done in ten minutes in a separate room.", "Walk in", ["From €25", "/visit"]], ["Medicine check", "Bring everything you take, in a bag. We'll check it all fits together.", "30 minutes", ["Free", "/visit"]], ["Weekly boxes", "Your pills, sorted by day and hour.", "Every Friday", ["€6 a week", "/repeat"]], ["Delivery", "By Ali, on a green bicycle.", "Before 18:00", ["Free", "/repeat"]]] })]],
      ["Repeat order", "/repeat", () => [intro.beside("Repeat order", "Order now,\ncollect later", "Email us your name and what you need. We'll reply when it's ready."), part.steps({ h: "Three steps", items: [["Write", "Name, date of birth, medicine."], ["We check", "With your doctor if we need to."], ["Collect", "Or Ali brings it."]] }), part.nudge({ h: "Ready?", t: "For anything urgent, please call.", b: ["Send an order", `mailto:${MAIL}`] })]],
      ["Advice", "/advice", () => [part.faq({ l: "Advice", h: "Often asked,\nquietly", items: [["Can I take these two together?", "Ask us, by phone or at the counter. It takes a minute and it's worth it."], ["I missed a dose. Now what?", "It depends on the medicine. Don't double up before you've called us."], ["Is the cheaper one just as good?", "Same active ingredient, different box. Usually yes."], ["What do I do with old medicine?", "Bring it back. Not down the sink, please."]], b: ["Ask something else", `mailto:${MAIL}`] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "On the\ncorner", address: "Nørrebrogade, Copenhagen, Denmark", t: "Step-free entrance and a chair by the counter. Night pharmacy listed on our door.", hours: daily("08:00", "20:00", [6]) })]],
    ],
  }),
);

const browbar = template(
  {
    id: "brow-lash-bar",
    name: "Raised",
    kind: "Brow and lash bar",
    hint: "Bright pink with words flying past, quick treatments and prices you can read in a blink.",
    theme: palette("Raised", ["#ffd3e2", "#ffe5ee", "#2a0818", "#6f3f54", "#2a0818", "#ffd3e2", "#2a0818", "#ffd3e2"], ["Unbounded", "Outfit"], { size: 17, radius: 22, extra: { hot: "#ff5c93", cocoa: "#7a4636", cream: "#fff4e3" } }),
    look: { weight: 800, label: "dot", move: "slide", picture: "hoverzoom", button: 99, corner: 22, tones: ["swatch:hot", "swatch:cream", "swatch:cocoa"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => [nav.notice("Walk-ins until noon, every day", "swatch:hot"), nav.bar([["Menu", "/menu"], ["Bars", "/bars"]], ["Book", "/bars"])],
    footer: () => foot.giant("Wow", [["Bars", "[Find yours](/bars)"], ["Follow", "Instagram\nTikTok"], ["Write", MAIL]], "© Raised", { bg: "swatch:hot" }),
    pages: [
      ["Home", "/", () => [
        hero.ticker({ l: "Brows and lashes", h: "Looking\nsurprised?", t: "Good. Twenty minutes in our chair and your face will say everything for you.", b: ["See the menu", "/menu"], words: ["Shape", "Tint", "Lift", "Leave"], size: 130, pics: ["Eyebrow, very close", "Client laughing in a pink chair", "Curled lashes in profile"], max: 120 }),
        part.stats([["20 min", "in the chair"], ["6 weeks", "of good mornings"], ["0", "drawn-on moustaches"]], { size: 96 }),
        part.cards({ h: "The quick three", items: [["€22", "Shape", "Thread or wax. We listen first."], ["€30", "Shape and tint", "Like yours, but awake."], ["€48", "Lash lift", "Bye, curler."]], fills: ["swatch:cream", "swatch:hot", "theme:dark"], tall: 5, go: ["Menu →", "/menu"] }),
        part.quotes({ items: [["My passport photo smiled back.", "Dilara"], ["Husband noticed. Couldn't say what. Perfect.", "Nadine"], ["I raised one at my boss. It worked.", "Kim"]], fills: ["swatch:cream", "theme:surface", "swatch:cream"] }),
      ]],
      ["Menu", "/menu", () => [intro.plain("Menu", "In and\nout", "Patch test for tints the day before, two minutes, free."), part.prices({ h: "All prices", groups: [["Brows", [["Shape", "€22", "15 minutes"], ["Shape and tint", "€30", "20 minutes"], ["Lamination", "€52", "45 minutes"]]], ["Lashes", [["Tint", "€18", "15 minutes"], ["Lift", "€48", "45 minutes"], ["Lift and tint", "€58", "55 minutes"]]], ["Both", [["The whole look", "€75", "70 minutes"]]], ["Other", [["Upper lip", "€10", "5 minutes, brave"]]]] }), part.faq({ h: "Quick ones", items: [["Does it hurt?", "Threading tickles meanly for a minute. The rest doesn't."], ["How long does it last?", "Shape three weeks, tint four, lift six to eight."], ["I over-plucked in 2003.", "Us too. There's a plan for that."]] })]],
      ["Bars", "/bars", () => [intro.center("Bars", "Two pink\ndoors", "Same chairs, same prices."), part.listing({ items: [["Ehrenfeld", "The first one. Four chairs, loud music.", "Mon to Sat, 9 to 20", ["Book", `mailto:${MAIL}`]], ["Altstadt", "Six chairs, a window seat for show-offs.", "Every day, 10 to 19", ["Book", `mailto:${MAIL}`]]] })]],
    ],
  }),
);

const aesthetics = template(
  {
    id: "aesthetic-clinic",
    name: "Maison Clair",
    kind: "Aesthetic clinic",
    hint: "Champagne and black with a card laid over the portrait, discreet and honest in tone.",
    theme: palette("Maison Clair", ["#f8f4ed", "#ebe3d5", "#1c1a17", "#69625a", "#80602f", "#ffffff", "#1c1a17", "#f8f4ed"], ["Italiana", "Manrope"], { size: 16, extra: { champagne: "#d9c4a0", blush: "#e0bfb2", smoke: "#a39c92" } }),
    look: { weight: 400, label: "caps", move: "blur", picture: "slowzoom", headline: "letters", button: 0, tones: ["swatch:champagne", "swatch:blush", "swatch:smoke"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Treatments", "/treatments"], ["Principles", "/principles"], ["Doctors", "/doctors"]], ["Consultation", "/consultation"], { plain: true }),
    footer: () => foot.giant("Maison Clair", [["Clinic", "Rue de Rhône 31\nGeneva"], ["Hours", "Mon to Fri\n9 to 18"], ["Call", PHONE]], "© Maison Clair. Results differ from person to person.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.overlap({ l: "Aesthetic medicine, Geneva", h: "Still you,\nwell rested", t: "Small, careful treatments by doctors who'll often suggest doing less than you asked for.", b: ["Ask for a consultation", "/consultation"], pics: ["Portrait of a woman of sixty, side light"], card: "theme:dark", height: 11 }),
        part.manifesto({ h: "If your friends ask what you've had done, we've done too much.", max: 68 }),
        part.stagger({ items: [["Skin", "Texture, tone, light"], ["Lines", "Softer, never frozen"], ["Volume", "Back where it was"], ["Neck and hands", "Often forgotten"]] }),
        part.split({ l: "Before anything", h: "An hour of\ntalking", t: "What bothers you, since when, and what you'd like to keep. Then a mirror, a plan and a week to think about it.", b: ["Our principles", "/principles"], pic: "Two armchairs and a hand mirror", bg: "swatch:champagne" }),
      ]],
      ["Treatments", "/treatments", () => [intro.center("Treatments", "A short list", "We only offer what we'd choose for ourselves."), part.specs({ h: "Guide prices", items: [["Consultation", "CHF 150, taken off later"], ["Skin renewal", "from CHF 290, three visits"], ["Softening lines", "from CHF 350, 20 minutes"], ["Restoring volume", "from CHF 650, 40 minutes"], ["Neck and hands", "from CHF 420"]] }), part.faq({ h: "Fairly asked", bg: "theme:surface", items: [["Is it safe?", "Every treatment has risks. We go through them one by one, in writing, before you decide."], ["Will it look natural?", "That's the aim, and we go slowly to get there. You can always add. Taking away is harder."], ["How long does it last?", "From four months to two years, depending on the treatment and on you."]] })]],
      ["Principles", "/principles", () => [intro.plain("Principles", "We say no,\nfairly often", "About one in five people leaves without a treatment. They tend to send their friends."), part.columns({ items: [["Never the same day", "You sleep on it for a week. Always."], ["Doctors only", "No one else holds the needle."], ["No offers", "No packages, no Black Friday, no pressure."]], numbers: true }), part.wide("Quiet treatment room with linen curtains", 9)]],
      ["Doctors", "/doctors", () => [intro.beside("Doctors", "Two pairs of\nsteady hands", "Both trained in plastic surgery, both prefer smaller things."), part.team({ items: [["Dr. Claire Aubert", "Founder, 22 years"], ["Dr. Idris Benali", "Skin and light"]], cols: 2, tall: 8 })]],
      ["Consultation", "/consultation", () => [part.contact({ l: "Consultation", h: "Let's talk\nfirst", t: "Write a line and we'll call you back at a time that suits you. Discreetly, of course.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Clinic", "Rue du Rhône 31\nGeneva"], ["Entrance", "Through the courtyard"], ["Call", PHONE]], pic: "Courtyard door with a small brass plate" })]],
    ],
  }),
);

const sleep = template(
  {
    id: "sleep-clinic",
    name: "Nocturna",
    kind: "Sleep clinic",
    hint: "Night sky with slow drifting light behind centred type, round and quiet, easy to read at 3 am.",
    theme: palette("Nocturna", ["#121530", "#1d2145", "#eceaf8", "#a9accd", "#b7a4f5", "#121530", "#0a0c20", "#eceaf8"], ["Urbanist", "Inter"], { size: 17, radius: 30, extra: { dusk: "#4c4a8f", moon: "#e8dfb8", haze: "#7d86c9" } }),
    look: { weight: 600, label: "plain", move: "fade", picture: "drift", headline: "focus", button: 99, corner: 30, tones: ["swatch:dusk", "swatch:haze", "swatch:moon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Problems", "/problems"], ["A night here", "/night"], ["Tips", "/tips"]], ["First talk", "/contact"]),
    footer: () => foot.giant("Sleep well", [["Clinic", "Aurinkokatu 3\nHelsinki"], ["Calls", "Mon to Fri\n9 to 16"], ["Write", `${MAIL}\nat any hour`]], "© Nocturna", { bg: "swatch:dusk" }),
    pages: [
      ["Home", "/", () => [
        hero.center({ l: "Sleep clinic", h: "It's late.\nYou're reading\nthis.", t: "Bad sleep can usually be treated, and often without pills. We'll find out what's keeping you up.", b: ["Book a first talk", "/contact"], b2: ["What's a night like?", "/night"], pics: ["Moonlit bed by a window"], fx: { bg: { id: "dust" } }, height: 8 }),
        part.cards({ h: "What's your\nnight like?", items: [["3:12", "Awake again", "You fall asleep, then the ceiling starts talking."], ["Every night", "Loud", "You snore, someone else moves out."], ["All day", "Never rested", "Eight hours and still nothing."]], fills: ["swatch:dusk", "theme:accent", "swatch:moon"], tall: 5, go: ["Problems →", "/problems"] }),
        part.steps({ h: "From here to\nmorning", items: [["Talk", "Thirty minutes, by phone or here."], ["Measure", "One night, with sensors."], ["Treat", "A plan for eight weeks."], ["Sleep", "That's the idea."]], bg: "theme:surface" }),
        part.quote({ h: "“I woke up and it was light outside. I'd forgotten about that.”", who: "Patient, 52" }),
      ]],
      ["Problems", "/problems", () => [intro.plain("Problems", "Three we see\nmost", "General information, not a diagnosis."), part.listing({ items: [["Insomnia", "Trouble falling or staying asleep, for three months or more. Talking treatment works better than you'd think.", "8 weeks", ["First talk", "/contact"]], ["Sleep apnoea", "Snoring with pauses, headaches in the morning. Worth checking soon.", "One night, then a plan", ["First talk", "/contact"]], ["Restless legs", "They want to walk, you don't. Often it's iron.", "Blood test first", ["First talk", "/contact"]]] })]],
      ["A night here", "/night", () => [intro.picture("A night here", "Bring your\nown pillow", "Six rooms, proper mattresses and Aino, who watches the screens so you don't have to.", "Dim hotel-like room with small sensors"), part.timeline({ h: "The night", items: [["20:30", "Arrive", "Pyjamas on, a tour, tea."], ["21:30", "Sensors", "Twenty small stickers. You'll look silly. We all did."], ["22:30", "Lights out", "Or whenever you usually do."], ["07:00", "Coffee", "Results in ten days, face to face."]] })]],
      ["Tips", "/tips", () => [intro.center("Tips", "For tonight", "Small things that really help."), part.columns({ items: [["Get up", "Awake for twenty minutes? Sit somewhere dim until you're sleepy."], ["Same morning", "One wake-up time, weekends too. Sorry."], ["Cool room", "Eighteen degrees and socks."], ["Hide the clock", "It's never good news."]], numbers: true })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Write now,\nwe'll answer\nin daylight", t: "Tell us how long it's been going on, and what you've tried. That's enough.", b: ["Write to us", `mailto:${MAIL}`], cols: [["First talk", "30 minutes, €60"], ["Usual wait", "Two weeks"], ["Call", PHONE]] })]],
    ],
  }),
);

const homecare = template(
  {
    id: "home-care",
    name: "Kettle On",
    kind: "Home care",
    hint: "Marmalade and teal in large, readable type, with real hourly prices and the people who come.",
    theme: palette("Kettle On", ["#fdf8ee", "#f8e8cc", "#17393c", "#50696a", "#1b686c", "#ffffff", "#17393c", "#fdf8ee"], ["DM Serif Display", "Figtree"], { size: 19, radius: 18, extra: { marmalade: "#f3a95c", sky: "#b6d8dc", rosehip: "#e58d7b" } }),
    look: { weight: 400, label: "plain", move: "rise", picture: "slowzoom", button: 99, corner: 18, tones: ["swatch:marmalade", "swatch:sky", "swatch:rosehip"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Call us", PHONE], ["Every day", "7 to 22"]], [["Help", "/help"], ["People", "/people"], ["Prices", "/prices"]], ["Talk to us", "/contact"]),
    footer: () => foot.invite("Shall we\npop round?", ["Talk to us", "/contact"], [["Office", "Station Road 18\nYork"], ["Call", PHONE], ["Write", MAIL]], "© Kettle On", { bg: "swatch:sky" }),
    pages: [
      ["Home", "/", () => [
        hero.photo({ l: "Home care in York", h: "Help at home,\nfrom someone\nyou'll like", t: "The same two or three faces each week, for an hour or for the whole day.", b: ["Talk to us", "/contact"], facts: [["2 to 3", "carers, never twenty"], ["1 hour", "at least, no rushing"], ["£27", "an hour, all in"]], rows: 11, max: 120 }),
        part.cards({ h: "What we do", items: [["Mornings", "Up and dressed", "Washing, breakfast, where did I put my glasses."], ["Out", "Shops and doctors", "An arm to hold and a second pair of ears."], ["Company", "Tea and cards", "We lose on purpose. Sometimes."], ["Nights", "Someone there", "So everyone can sleep."]], cols: 4, fills: ["swatch:marmalade", "swatch:sky", "swatch:rosehip", "theme:surface"], tall: 5, go: ["All help →", "/help"] }),
        part.split({ l: "For the family", h: "You can be\nthe daughter\nagain", t: "After each visit we write three lines, so you know how it went. You can call Sue any day, and you'll get Sue.", b: ["Meet our people", "/people"], pic: "Carer and older man laughing over cards", bg: "theme:surface", flip: true }),
        part.quote({ h: "“Mum says she doesn't need help. She'd like Grace to come more often, though.”", who: "Helen, daughter", max: 52 }),
      ]],
      ["Help", "/help", () => [intro.plain("Help", "As much or as\nlittle as you\nlike", "Start small. You can change it with one call."), part.specs({ h: "We help with", items: [["The morning", "Getting up, washing, breakfast"], ["Medicine", "Right one, right time, written down"], ["The house", "Cooking, laundry, bins"], ["Going out", "Walks, doctor, hairdresser"], ["Memory", "Trained carers, familiar routines"]] })]],
      ["People", "/people", () => [intro.beside("People", "You'll know\ntheir names", "Checked, trained and chosen by Sue, who's fussy."), part.team({ items: [["Grace", "Sings while cooking"], ["Dev", "Former nurse"], ["Maureen", "Unbeaten at rummy"], ["Sue", "Runs it all"]] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "The whole\nprice", "No joining fee. Cancel with two days' notice."), part.tiers({ items: [["By the hour", "£27", "an hour", ["At least one hour", "Same few faces"]], ["Overnight", "£160", "a night", ["22:00 to 7:00", "Asleep, but there"], true], ["Living in", "£1,250", "a week", ["Someone always home", "Two carers in turn"]]], b: ["Talk to us", "/contact"] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Ring Sue", t: "She'll ask a few questions, then come round to meet you. That visit's free, and you put the kettle on.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Call", PHONE], ["Office", "Station Road 18\nYork"], ["We cover", "York and\nten miles around"]], pic: "Sue at the door with an umbrella" })]],
    ],
  }),
);

const facialist = template(
  {
    id: "facialist",
    name: "Glow Theory",
    kind: "Facial studio",
    hint: "Peach, butter and pistachio pictures in a row on top, quick facials and simple routines.",
    theme: palette("Glow Theory", ["#fff8ee", "#ffeacb", "#43241a", "#7d5c4f", "#b0452a", "#ffffff", "#43241a", "#fff8ee"], ["Red Hat Display", "Outfit"], { size: 17, radius: 34, extra: { peach: "#ffbf99", butter: "#ffe08a", pistachio: "#cfdfa4", rose: "#f6b3ae" } }),
    look: { weight: 800, label: "dot", move: "rise", picture: "unzoom", button: 99, corner: 34, tones: ["swatch:peach", "swatch:butter", "swatch:rose", "swatch:pistachio"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Facials", "/facials"], ["Routine", "/routine"], ["Members", "/members"]], ["Book", "/visit"], { pin: true }),
    footer: () => foot.giant("Glow on", [["Studio", "Calle Fuencarral 70\nMadrid"], ["Open", "Every day\n10 to 21"], ["Write", MAIL]], "© Glow Theory", { bg: "swatch:peach" }),
    pages: [
      ["Home", "/", () => [
        hero.skyline({ l: "Facials in 40 minutes", h: "Face it.\nThen fix it.", t: "Good facials without the whale music. In at lunch, out by two, shiny in the best way.", b: ["Pick a facial", "/facials"], pics: ["Cheek with a stripe of cream", "Two friends in towels, laughing", "Cold roller on a forehead", "Freckles in the sun"] }),
        part.grid({ h: "Forty minutes each", items: [["The Reset", "For tired skin", "€59"], ["The Calm", "For red skin", "€62"], ["The Clear", "For busy skin", "€65"], ["The Bounce", "For thirsty skin", "€65"]], cols: 4, tall: 6, go: ["All facials →", "/facials"] }),
        part.bento({ h: "The theory", items: [["Rule 1", "Clean it", "Once at night. Not five times."], ["Rule 2", "Feed it", "Water, cream."], ["Rule 3", "Shade it", "SPF, always."], ["Rule 4", "Leave it", "That's really all there is."]], pic: "Jar of cream, lid off, finger mark", fills: ["swatch:butter", "swatch:rose", "swatch:pistachio", "swatch:peach"] }),
        part.quotes({ items: [["They told me to buy less. I've never trusted anyone more.", "Lucía"], ["I went back to work glowing. Nobody got anything done.", "Marcos"], ["Forty minutes. I timed it.", "Pilar"]] }),
      ]],
      ["Facials", "/facials", () => [intro.plain("Facials", "What's your\nskin saying?", "Not sure? Book 'You decide'. We'll look and choose together."), part.grid({ items: [["The Reset", "Clean, peel, mask", "€59"], ["The Calm", "Cool, quiet, no scrubs", "€62"], ["The Clear", "Patience and steam", "€65"], ["The Bounce", "Massage and moisture", "€65"], ["The Big Day", "The day before", "€79"], ["You decide", "Well, we do", "€62"]], cols: 3, tall: 6 })]],
      ["Routine", "/routine", () => [intro.center("Routine", "Three things\non a shelf", "If it takes longer than your coffee, it's too much."), part.steps({ h: "Morning", items: [["Rinse", "Just water."], ["Cream", "A hazelnut of it."], ["SPF 50", "Even in January."]] }), part.steps({ h: "Night", bg: "theme:surface", items: [["Wash", "One minute, properly."], ["Treat", "One thing, not six."], ["Cream", "And bed."]] })]],
      ["Members", "/members", () => [intro.beside("Members", "Once a\nmonth", "Skin likes habits. Stop any time, no letter needed."), part.tiers({ items: [["Now and then", "€59", "a facial", ["Whenever you like"]], ["Monthly", "€49", "a month", ["One facial", "Skip a month free", "10% off products"], true], ["Two of you", "€89", "a month", ["Side by side", "Same day, same time"]]], b: ["Join", `mailto:${MAIL}`] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Come with\na bare face", address: "Calle de Fuencarral, Madrid, Spain", t: "Or with make-up, we'll take it off. Five chairs, no waiting room.", b: ["Book by email", `mailto:${MAIL}`], hours: daily("10:00", "21:00") })]],
    ],
  }),
);

const hearing = template(
  {
    id: "hearing",
    name: "Louder, Please",
    kind: "Hearing centre",
    hint: "One big number in blue on cream, very large text, and hearing explained without shame.",
    theme: palette("Louder, Please", ["#f8f5ea", "#ebe5cf", "#1a2440", "#5a6276", "#2746b8", "#ffffff", "#1a2440", "#f8f5ea"], ["Epilogue", "Work Sans"], { size: 19, radius: 10, extra: { signal: "#f6bd4a", wave: "#a9bdf0", coral: "#ee8d73" } }),
    look: { weight: 700, label: "dash", move: "slide", picture: "wipe", button: 10, corner: 10, tones: ["swatch:wave", "swatch:signal", "swatch:coral"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Hearing test", "/test"], ["Hearing aids", "/aids"], ["Asked", "/questions"]], ["Book a test", "/visit"], { pin: true }),
    footer: () => foot.giant("Pardon?", [["Centre", "Marktplatz 7\nBasel"], ["Open", "Mon to Fri\n9 to 18"], ["Call", `${PHONE}\nwe'll speak up`]], "© Louder, Please", { bg: "swatch:signal" }),
    pages: [
      ["Home", "/", () => [
        hero.number({ l: "Years people wait, on average", figure: "7", h: "Seven years of nodding politely. A hearing test takes thirty minutes.", t: "It's free, it doesn't hurt, and you'll finally hear what the grandchildren are whispering.", b: ["Book a free test", "/visit"], pics: ["Older woman laughing at a café table"] }),
        part.columns({ h: "Sound familiar?", items: [["The telly's at 38", "And the neighbours know the plot."], ["Restaurants are soup", "Everyone talks, nothing arrives."], ["People mumble now", "All of them, suddenly."]] }),
        part.split({ l: "The device", h: "Smaller than\na peanut", t: "Today's hearing aids hide behind the ear, connect to your phone and charge overnight. Try a pair at home for four weeks before you decide.", b: ["See hearing aids", "/aids"], pic: "Tiny hearing aid on a fingertip", bg: "swatch:wave" }),
        part.quote({ h: "“I heard birds on the way home. I'd thought they'd left.”", who: "Rolf, 69" }),
      ]],
      ["Hearing test", "/test", () => [intro.plain("Hearing test", "Thirty\nminutes", "Free, with no obligation. Bring someone whose voice you know."), part.steps({ h: "What happens", items: [["Talk", "Where it's hard to hear."], ["Look", "Sometimes it's only wax."], ["Listen", "Beeps and words, in a quiet room."], ["See", "Your hearing as a picture."]] }), part.wide("Quiet cabin with headphones on a hook", 8)]],
      ["Hearing aids", "/aids", () => [intro.beside("Hearing aids", "Try first", "Four weeks at home. If you don't like them, bring them back."), part.tiers({ items: [["Good", "CHF 890", "each", ["Clear speech", "Charges overnight"]], ["Better", "CHF 1,490", "each", ["Works in restaurants", "Phone calls straight in"], true], ["Best", "CHF 2,290", "each", ["Adapts by itself", "Nearly invisible"]]], b: ["Book a test", "/visit"] }), part.facts(["Insurance paperwork done for you", "Free cleaning for life", "Loan pair during repairs"], { bg: "swatch:wave" })]],
      ["Questions", "/questions", () => [part.faq({ l: "Questions", h: "Say that\nagain?", items: [["Will people see them?", "Hardly. They do notice when you keep asking 'what?'."], ["Will everything be too loud?", "At first, a little. We start low and turn it up over weeks."], ["Do I need two?", "Usually. Ears work as a pair."], ["I heard fine yesterday, not today.", "Sudden hearing loss is urgent. See a doctor today."]], b: ["Ask us", `mailto:${MAIL}`] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Right on\nthe square", address: "Marktplatz, Basel, Switzerland", t: "Tram stop outside, lift inside. We come to your home if that's easier.", b: ["Book by email", `mailto:${MAIL}`], hours: daily("09:00", "18:00", [5, 6]) })]],
    ],
  }),
);

const acupuncture = template(
  {
    id: "acupuncture",
    name: "Quiet Needle",
    kind: "Acupuncture and herbs",
    hint: "Ink, jade and paper: tall pictures at both edges, drawers of herbs and a plain explanation.",
    theme: palette("Quiet Needle", ["#f1f0e6", "#e0e2d0", "#1e2b27", "#5d6a62", "#a03d2b", "#ffffff", "#1e2b27", "#f1f0e6"], ["EB Garamond", "Work Sans"], { size: 18, extra: { jade: "#8fb09c", ink: "#4b5b58", ginger: "#d4ab72" } }),
    look: { weight: 500, label: "dash", move: "blur", picture: "tone", button: 0, tones: ["swatch:jade", "swatch:ginger", "swatch:ink"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Treatment", "/treatment"], ["Herbs", "/herbs"], ["Mei Lin", "/mei"]], { size: 46 }),
    footer: () => foot.mail("Ask Mei a question", MAIL, "© Quiet Needle, Amsterdam. We work alongside your doctor."),
    pages: [
      ["Home", "/", () => [
        hero.triptych({ l: "Acupuncture and herbs", h: "Lie down.\nThat's your\npart done.", t: "Fine needles, warm hands and an hour in which nobody needs you.", b: ["About treatment", "/treatment"], pics: ["Wooden drawers with herb labels", "Hand resting on a warm blanket"], max: 84 }),
        part.columns({ h: "People come with", items: [["Tension", "Neck, jaw, that thing between the shoulders."], ["Restless nights", "And even more restless mornings."], ["Change", "Hormones, seasons, a new city."]] }),
        part.wall({ pics: ["Tea steaming on a windowsill", "Dried orange peel", "Paper charts of the body", "Needles in a porcelain dish", "Bamboo shadow", "Mei weighing roots"] }),
        part.quote({ h: "“I'm afraid of needles. I fell asleep on the second one.”", who: "Sanne", bg: "swatch:jade" }),
      ]],
      ["Treatment", "/treatment", () => [intro.center("Treatment", "What it's like", "Most people feel a small tap, then heavy, then hungry."), part.timeline({ h: "One hour", items: [["10 minutes", "Questions", "Sleep, food, weather, mood."], ["5 minutes", "Pulse and tongue", "Yes, please stick it out."], ["35 minutes", "Needles", "Six to twelve. A blanket. Quiet."], ["10 minutes", "Tea", "Before you go back out there."]] }), part.facts(["First visit €85", "After that €65", "Many insurers pay part"], { bg: "swatch:ginger" })]],
      ["Herbs", "/herbs", () => [intro.beside("Herbs", "Two hundred\ndrawers", "Weighed for you, tested by a lab, explained on one page."), part.specs({ h: "A few of\nthem", items: [["Ginger", "Warms, wakes, travels well"], ["Mulberry leaf", "For eyes that stare at screens"], ["Orange peel", "Aged three years, smells of December"], ["Liquorice root", "Makes the others get along"]] }), part.statement({ l: "Please tell us", h: "Herbs can change how medicine works. Bring a list of what you take, and we'll check it with your doctor.", bg: "theme:surface", max: 46 })]],
      ["Mei Lin", "/mei", () => [intro.picture("Mei Lin", "Third\ngeneration,\nfirst website", "Mei studied in Chengdu for seven years and in Amsterdam for three. Her grandfather still checks her prescriptions by phone.", "Portrait of Mei beside the herb drawers"), part.contact({ l: "Come by", h: "An hour is\nfree on\nThursday", t: "Write and tell me what's bothering you, in a sentence or two.", b: ["Write to Mei", `mailto:${MAIL}`], cols: [["Practice", "Lauriergracht 40\nAmsterdam"], ["Hours", "Tue to Sat\n10 to 18"], ["Call", PHONE]], max: 80 })]],
    ],
  }),
);

/** Health and beauty: clinics, practices, salons and studios. */
export const TEMPLATES: SiteTemplate[] = [clinic, dentist, hairsalon, barber, nails, dermatology, physio, therapist, vet, optician, kidsdoctor, midwife, dayspa, pharmacy, browbar, aesthetics, sleep, homecare, facialist, hearing, acupuncture];
