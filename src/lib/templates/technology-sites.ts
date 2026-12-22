import { palette, template } from "./design";
import type { SiteTemplate } from "./kit";
import { saas } from "./saas";

const MAIL = "hello@example.com";
const PHONE = "+00 000 000 000";

const notes = template(
  {
    id: "meeting-notes",
    name: "Murmur",
    kind: "Meeting notes app",
    hint: "Soft moving colour behind a centred line, a round interface picture and calm, clear steps.",
    theme: palette("Murmur", ["#f7f5ff", "#e8e3fc", "#1f1b36", "#5e5979", "#5a3fd6", "#ffffff", "#1f1b36", "#f7f5ff"], ["Urbanist", "Inter"], { size: 17, radius: 28, extra: { lilac: "#c4b5f8", peach: "#ffcdb2", mint: "#bcebd7" } }),
    look: { weight: 700, label: "dot", move: "fade", picture: "drift", headline: "words", button: 99, corner: 28, tones: ["swatch:lilac", "swatch:peach", "swatch:mint"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["How", "/how"], ["Privacy", "/privacy"], ["Prices", "/prices"]], ["Try it free", "/start"], { pin: true }),
    footer: () => foot.invite("Close the\nnotebook.", ["Try it free", "/start"], [["Product", "[How it works](/how)\n[Prices](/prices)"], ["Trust", "[Privacy](/privacy)"], ["Help", MAIL]], "© Murmur", { bg: "swatch:lilac" }),
    pages: [
      ["Home", "/", () => [
        hero.center({ l: "Meeting notes", h: "Look up.\nWe're writing\nit down.", t: "Murmur listens to your meeting and hands you half a page: what was decided, who does it, by when.", b: ["Try it free", "/start"], b2: ["How it works", "/how"], pics: ["App window with a short tidy summary"], fx: { bg: { id: "aurora", amount: 40 } }, height: 9 }),
        part.stats([["½ page", "never more"], ["41 min", "saved per meeting"], ["32", "languages"]]),
        part.bento({ h: "Small things,\ndone right", items: [["01", "Who said what", "Names, not 'Speaker 3'."], ["02", "To-dos", "With dates."], ["03", "Search", "By memory."], ["04", "Off button", "Big, red and respected by everybody."]], pic: "Phone on a table between two coffees", fills: ["swatch:mint", "swatch:peach", "theme:surface", "swatch:lilac"] }),
        part.split({ l: "Privacy", h: "It forgets\non purpose", t: "Recordings are deleted once the notes are done. Nothing's used to train anything. Everyone in the room can see it's on.", b: ["Read the short version", "/privacy"], pic: "Sound wave fading out", bg: "theme:surface" }),
        part.quote({ h: "“For the first time in years I saw my team's faces.”", who: "Head of product, 40 people", max: 72 }),
      ]],
      ["How", "/how", () => [intro.plain("How", "Four steps,\nthree of\nthem ours", "Works in the room, on the phone and in every video call."), part.steps({ h: "Like this", items: [["Press", "Or let it join from your calendar."], ["Talk", "Normally. Even over each other."], ["Read", "Half a page, a minute later."], ["Send", "To the team, or straight to your tasks."]] })]],
      ["Privacy", "/privacy", () => [intro.beside("Privacy", "The short\nversion", "The long one's boring and says the same."), part.faq({ h: "You'd be right\nto ask", items: [["Who can hear the recording?", "Nobody. It's deleted when the notes are ready."], ["Where's my data?", "In the EU, encrypted, in your account only."], ["Do people know it's on?", "Yes. There's a light, a sound and a note in the chat."], ["Can I delete everything?", "One button, thirty seconds, really gone."]] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Per person,\nper month", "The first ten meetings are free."), part.tiers({ items: [["Solo", "€0", "forever", ["10 meetings a month", "Half-page notes"]], ["Team", "€9", "a person", ["No limit", "Shared folders", "Tasks go where you work"], true], ["Company", "€16", "a person", ["Single sign-on", "Your own rules", "A human to call"]]], b: ["Try it free", "/start"] })]],
      ["Start", "/start", () => [part.invite({ h: "Your next meeting is probably at eleven.", t: "Setting up takes two minutes.", b: ["Get an invite", `mailto:${MAIL}`], bg: "theme:accent", max: 88 })]],
    ],
  }),
);

const apiplatform = template(
  {
    id: "developer-api",
    name: "Plumbline",
    kind: "Developer platform",
    hint: "Terminal dark with mono type: the building blocks are the headline, then facts and docs.",
    theme: palette("Plumbline", ["#0c1110", "#161e1c", "#e6f2ec", "#93a69e", "#5df2a2", "#0c1110", "#060908", "#e6f2ec"], ["JetBrains Mono", "Inter"], { size: 15, radius: 8, extra: { moss: "#1f4d3a", signal: "#5df2a2", steel: "#3d4a4a" } }),
    look: { weight: 500, label: "mono", move: "slide", picture: "wipe", headline: "typewriter", button: 6, corner: 8, tones: ["swatch:moss", "swatch:steel"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Blocks", "/blocks"], ["Docs", "/docs"], ["Prices", "/prices"]], ["Get a key", "/start"], { bg: "theme:dark", pin: true }),
    footer: () => foot.desk("Payments, mail, files and search behind one key.", [["Build", "[Blocks](/blocks)\n[Docs](/docs)"], ["Company", "[Prices](/prices)\n[Get a key](/start)"]], "© Plumbline. All systems normal.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.index({ l: "For developers", h: "Ship the boring parts", t: "Four building blocks, one key, and docs written by someone who's been up at 3 am too.", items: [["pay()", "Cards, wallets, refunds", "Docs"], ["mail()", "Lands in the inbox", "Docs"], ["store()", "Files up to 5 TB", "Docs"], ["find()", "Search with typos", "Docs"]], href: "/blocks", max: 92 }),
        part.stats([["99.99%", "uptime, last 12 months"], ["38 ms", "median answer"], ["4 lines", "to a first payment"]], { size: 96 }),
        part.split({ l: "Docs", h: "Copy, paste,\nunderstand", t: "Every example runs as it is. Every error tells you what to do next. There's a search box that finds things.", b: ["Read the docs", "/docs"], pic: "Code editor with four short lines", bg: "theme:surface", edge: true, height: 10 }),
        part.columns({ h: "Promises", items: [["No breaking changes", "Version one still works. It's from 2016."], ["Honest status page", "Red when it's red."], ["Engineers on support", "The one who wrote it answers."]], numbers: true }),
        part.quote({ h: "“I read the docs for fun. I'm not okay.”", who: "Developer, Oslo", max: 60 }),
      ]],
      ["Blocks", "/blocks", () => [intro.plain("Blocks", "Take one,\nor all", "Same key, same errors, same bill.", { max: 100 }), part.listing({ items: [["pay()", "Cards, wallets and bank transfers in 40 countries. Refunds in one line.", "1.4% + €0.20", ["Docs", "/docs"]], ["mail()", "Receipts, resets, reminders. Delivered in under two seconds.", "€0.80 per 1,000", ["Docs", "/docs"]], ["store()", "Files, images, resized on the way out.", "€0.02 per GB", ["Docs", "/docs"]], ["find()", "Search that forgives. 'tomatoe' finds tomatoes.", "€0.40 per 1,000", ["Docs", "/docs"]]] })]],
      ["Docs", "/docs", () => [intro.beside("Docs", "Start here", "About eleven minutes to a working payment, coffee included.", { max: 100 }), part.steps({ h: "Quick start", items: [["Key", "Get one, free, no card."], ["Install", "One package, no friends."], ["Call", "Four lines."], ["Live", "Flip one switch."]] }), part.specs({ h: "Libraries", bg: "theme:surface", items: [["JavaScript", "Browser, Node, edge"], ["Python", "3.9 and up"], ["Go", "Small, typed"], ["PHP", "Still here, still loved"]] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Pay for\nwhat you call", "No seats, no tiers for security.", { max: 100 }), part.tiers({ items: [["Test", "€0", "forever", ["All blocks", "Fake money"]], ["Live", "€0", "plus usage", ["Everything", "Support in 4 hours"], true], ["Scale", "Talk", "to a human", ["Volume prices", "Your own region"]]], b: ["Get a key", "/start"] })]],
      ["Start", "/start", () => [part.contact({ l: "Start", h: "Get a key", t: "Write one line about what you're building. You'll have a key within the hour.", b: ["Ask for a key", `mailto:${MAIL}`], cols: [["Status", "All normal"], ["Security", "Report to\nhello@example.com"], ["Chat", "Weekdays, engineers"]], max: 110 })]],
    ],
  }),
);

const bankapp = template(
  {
    id: "banking-app",
    name: "Jingle",
    kind: "Banking app",
    hint: "A phone standing before one huge word on lime, playful money talk and plain fees.",
    theme: palette("Jingle", ["#d8f35c", "#e7f98f", "#16210c", "#475430", "#16210c", "#d8f35c", "#16210c", "#d8f35c"], ["Red Hat Display", "Figtree"], { size: 17, radius: 30, extra: { grass: "#a3cc4a", cream: "#fbfbe8", ink: "#33441f" } }),
    look: { weight: 900, label: "dot", move: "rise", picture: "unzoom", button: 99, corner: 30, tones: ["swatch:ink", "swatch:cream", "swatch:grass"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Features", "/features"], ["Fees", "/fees"], ["Safety", "/safety"]], ["Open account", "/open"], { pin: true }),
    footer: () => foot.giant("Ka-ching", [["App", "iPhone and Android"], ["Lost your card?", `${PHONE}\nday and night`], ["Write", MAIL]], "© Jingle. Deposits protected up to €100,000.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.product({ l: "A bank in an app", h: "Money, but\nfriendly", word: "Pay day", t: "An account in four minutes, a card in two days and no letters. Ever.", b: ["Open an account", "/open"], left: ["4 min", "to open, with your ID"], right: ["€0", "a month, abroad too"], pics: ["Phone showing a balance and a small cactus"] }),
        part.cards({ h: "Your money,\nin little pots", items: [["Pot 1", "Rent", "Moved the day you're paid. Can't be spent by accident."], ["Pot 2", "Lisbon", "€14 a week. You leave in June."], ["Pot 3", "Oops", "For broken phones and good dinners."]], fills: ["swatch:cream", "theme:dark", "swatch:grass"], tall: 5, go: ["Features →", "/features"] }),
        part.split({ l: "Sharing", h: "'You owe me\n€6.40'", t: "Split a bill at the table. Jingle asks nicely, then asks again, so you can stay friends.", pic: "Two phones over a pizza", bg: "swatch:cream" }),
        part.quotes({ items: [["It told me I'd spent €112 on oat milk. Rude. True.", "Mina"], ["I closed the other bank by text.", "Tomas"], ["My dad's got it now. He sends me stickers.", "Jo"]], fills: ["swatch:cream", "theme:surface", "swatch:cream"] }),
      ]],
      ["Features", "/features", () => [intro.plain("Features", "What it does", "And it does it in one thumb."), part.bento({ h: "Everyday things", items: [["Pots", "Save", "Round up, tuck away, forget."], ["Split", "Share", "Fair."], ["Freeze", "Pause", "One tap."], ["Abroad", "Travel", "Real exchange rates. The ones you see on the news."]], pic: "Card in a back pocket", fills: ["swatch:grass", "swatch:cream", "theme:dark", "theme:surface"] })]],
      ["Fees", "/fees", () => [intro.center("Fees", "The whole\nlist", "If it isn't here, it's free."), part.specs({ h: "All of them", items: [["The account", "€0"], ["Card payments, anywhere", "€0"], ["Cash", "Five a month free, then €1.50"], ["Sending abroad", "0.4%, shown before you send"], ["A second card", "€6"]] })]],
      ["Safety", "/safety", () => [intro.beside("Safety", "Boring where\nit counts", "We've got a banking licence and a very serious team in grey jumpers."), part.columns({ items: [["Protected", "Up to €100,000 by the state."], ["Locked", "Face, finger or code for every payment."], ["Watched", "Odd payment? We ask before it goes."]], numbers: true })]],
      ["Open", "/open", () => [part.steps({ h: "Four minutes", items: [["Download", "It's the green one."], ["Say cheese", "You, and your ID."], ["Pick a colour", "Hardest part."], ["Done", "Use it on your phone right away."]] }), part.invite({ h: "Got a minute? Got four?", b: ["Send me the link", `mailto:${MAIL}`], bg: "theme:dark" })]],
    ],
  }),
);

const security = template(
  {
    id: "cybersecurity",
    name: "Nightwatch",
    kind: "Cybersecurity",
    hint: "Black glass and one amber light, type first, with what happens when something does.",
    theme: palette("Nightwatch", ["#0b0d12", "#151922", "#eceff5", "#959cab", "#ffb020", "#0b0d12", "#050609", "#eceff5"], ["Space Grotesk", "IBM Plex Sans"], { size: 16, extra: { amber: "#a8690a", slate: "#2f3950", fog: "#5d667a" } }),
    look: { weight: 500, label: "mono", move: "blur", picture: "slowzoom", headline: "focus", button: 0, tones: ["swatch:slate", "swatch:fog", "swatch:amber"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Service", "/service"], ["Incident", "/incident"], ["Team", "/team"]], ["Under attack?", "/incident"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("Sleep", [["Control room", "Tallinn, Estonia\nAlways staffed"], ["Emergency", PHONE], ["Write", MAIL]], "© Nightwatch", { bg: "swatch:slate" }),
    pages: [
      ["Home", "/", () => [
        hero.words({ l: "Security, watched by people", h: "Someone tried your\ndoor at 3:14", t: "We were awake. It's closed. You'll read about it over breakfast, in two sentences.", b: ["How it works", "/service"], b2: ["Under attack now", "/incident"], fx: { bg: { id: "lines" } }, max: 140 }),
        part.timeline({ h: "Last night", items: [["03:14", "Someone knocks", "A login from a country you've never been to."], ["03:15", "We look", "Marta doesn't like it either."], ["03:17", "Door shut", "Account locked, password changed."], ["08:00", "You read it", "Two sentences. And a coffee."]], bg: "theme:surface" }),
        part.stats([["3 min", "until a person looks"], ["1.1 M", "knocks a day"], ["0", "ransoms paid"]], { size: 130 }),
        part.split({ l: "Not just software", h: "Eleven people\nwho don't\nblink", t: "Machines sort the noise. Humans decide. You get their names, their faces and a direct number.", b: ["Meet them", "/team"], pic: "Dark control room with one lit face", edge: true, height: 10 }),
        part.quote({ h: "“They called me at four. I thanked them at nine.”", who: "IT lead, hospital group" }),
      ]],
      ["Service", "/service", () => [intro.plain("Service", "What we\nwatch", "Laptops, mailboxes, servers and the printer nobody updates."), part.tiers({ items: [["Small office", "€290", "a month", ["Up to 25 people", "Watched day and night"]], ["Company", "€990", "a month", ["Up to 150 people", "Yearly break-in test", "Staff training"], true], ["Critical", "Talk", "to us", ["Hospitals, utilities, banks", "Someone on site"]]], b: ["Talk to us", `mailto:${MAIL}`] })]],
      ["Incident", "/incident", () => [intro.beside("Incident", "Under attack?\nCall", `${PHONE}. Even if you're not a customer. Especially then.`), part.specs({ h: "Until we're\nthere", items: [["Unplug the network", "The cable, not the power"], ["Don't delete anything", "We'll need it"], ["Don't pay", "Not yet, not alone"], ["Write down the time", "And what you saw"], ["Breathe", "We've done this 412 times"]] })]],
      ["Team", "/team", () => [intro.center("Team", "The night\nshift", "Coffee by the litre, jokes by the gram."), part.team({ items: [["Marta", "Leads the night"], ["Ilmar", "Breaks into things"], ["Sofia", "Reads bad code"], ["Rasmus", "Calls you gently"]] })]],
    ],
  }),
);

const calendar = template(
  {
    id: "scheduling-app",
    name: "Whenabouts",
    kind: "Scheduling app",
    hint: "Sky blue and sunny, a live-looking booking card in the first screen, made for small teams.",
    theme: palette("Whenabouts", ["#f1f9ff", "#d5ecfd", "#10304a", "#4e677c", "#0f66b3", "#ffffff", "#10304a", "#f1f9ff"], ["Plus Jakarta Sans", "Inter"], { size: 17, radius: 22, extra: { sky: "#9fd3fa", sun: "#ffda6b", coral: "#ffa58f" } }),
    look: { weight: 800, label: "dot", move: "rise", picture: "hoverzoom", button: 12, corner: 22, tones: ["swatch:sky", "swatch:coral", "swatch:sun"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Uses", "/uses"], ["Prices", "/prices"], ["Help", "/help"]], ["Make my page", "/start"], { pin: true }),
    footer: () => foot.giant("See you then", [["Product", "[Uses](/uses)\n[Prices](/prices)"], ["Help", "[Questions](/help)"], ["Write", MAIL]], "© Whenabouts", { bg: "swatch:sun" }),
    pages: [
      ["Home", "/", () => [
        hero.booking({ l: "Scheduling for small teams", h: "'Does Tuesday\nwork?' 'No.'\n'Wednesday?'", t: "Send one link instead. People see when you're free and pick a time. That's the whole trick.", b: ["Make my page", "/start"], card: { title: "Coffee with Nadia", lines: [["Tue", "9:30, 11:00, 15:30"], ["Wed", "Not a chance"], ["Thu", "10:00, 14:00"]], b: ["Pick a time", "/start"] }, pics: ["Calendar page with three free spots"], panel: "swatch:sun" }),
        part.stats([["7", "emails saved per meeting"], ["0", "double bookings"], ["2 min", "to set up"]]),
        part.feature({ l: "It knows you", h: "Rules for\nhumans", pic: "Person closing a laptop at lunchtime", items: [["No Mondays", "If you say so"], ["Lunch is lunch", "Blocked, always"], ["Breathing space", "Ten minutes between calls"], ["Reminders", "So people actually turn up"]], b: ["See uses", "/uses"], bg: "theme:surface" }),
        part.quote({ h: "“I got my Thursdays back. I've started pottery.”", who: "Architect, two employees" }),
      ]],
      ["Uses", "/uses", () => [intro.plain("Uses", "Who's it\nfor?", "Anyone with a calendar and other people."), part.cards({ items: [["Coaches", "Sessions", "Paid when booked. No chasing."], ["Salons", "Chairs", "Four chairs, four calendars, one page."], ["Teams", "Interviews", "Finds the hour all five of you have."]], fills: ["swatch:sky", "swatch:coral", "swatch:sun"], tall: 6 })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Simple as\na weekday", "Free for one person, for good."), part.tiers({ items: [["One", "€0", "forever", ["One calendar", "Unlimited bookings"]], ["Few", "€7", "a person", ["Shared pages", "Payments", "Reminders by text"], true], ["Many", "€12", "a person", ["Rooms and equipment", "Your own colours"]]], b: ["Make my page", "/start"] })]],
      ["Help", "/help", () => [part.faq({ l: "Help", h: "Quick\nanswers", items: [["Which calendars work?", "The three everybody has. And you can add others by link."], ["What about time zones?", "Everyone sees their own. Nobody calls you at 4 am."], ["Can I move a booking?", "You can, they can. Both of you get told."], ["Can I leave?", "Export with one click. We'll be sad for a minute."]] })]],
      ["Start", "/start", () => [part.contact({ l: "Start", h: "Two minutes,\nthen lunch", t: "Tell us your name and we'll send you a page of your own.", b: ["Get my page", `mailto:${MAIL}`], cols: [["You need", "A calendar"], ["You get", "A link"], ["It costs", "Nothing"]], pic: "Hand holding a phone with a booking page" })]],
    ],
  }),
);

const projecttool = template(
  {
    id: "project-tool",
    name: "Done List",
    kind: "Project software",
    hint: "Building-block tiles in tangerine and forest for a tool that celebrates finished work.",
    theme: palette("Done List", ["#fdf7ec", "#f7e8c9", "#1d2d22", "#5a6a5c", "#2c6a3f", "#ffffff", "#1d2d22", "#fdf7ec"], ["Sora", "Work Sans"], { size: 16, radius: 20, extra: { tangerine: "#ff9f5a", leaf: "#a6d39a", butter: "#ffdf80" } }),
    look: { weight: 700, label: "tag", move: "rise", picture: "unzoom", button: 12, corner: 20, tones: ["swatch:tangerine", "swatch:leaf", "swatch:butter"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Tour", "/tour"], ["Teams", "/teams"], ["Prices", "/prices"]], ["Start free", "/start"], { pin: true }),
    footer: () => foot.giant("Tick", [["Product", "[Tour](/tour)\n[Prices](/prices)"], ["Teams", "[Who uses it](/teams)"], ["Write", MAIL]], "© Done List", { bg: "swatch:leaf" }),
    pages: [
      ["Home", "/", () => [
        hero.bento({ l: "Project software", h: "Finish\nthings.\nEnjoy it.", t: "Most tools show what's left. This one shows what's done, and then, gently, what's next.", b: ["Start free", "/start"], fact: ["3", "things a day, not thirty"], note: ["Friday parade", "Everything you finished, on one page."], pics: ["Board with ticked cards", "Two people high-fiving", "Laptop with a short list"], tiles: ["theme:accent", "swatch:tangerine", "swatch:butter"], max: 100 }),
        part.steps({ h: "A day with it", items: [["Morning", "It suggests three things. You argue, then agree."], ["Midday", "Tick one. There's a very good sound."], ["Evening", "It moves the rest. No guilt."], ["Friday", "Parade."]], bg: "theme:surface" }),
        part.tabs({ h: "Leave behind", items: [["Status meetings", "The page is the status.\nAnyone can read it, any time."], ["Colours and labels", "There are two states: next and done.\nYou'll cope."], ["Notifications", "One message, at nine.\nThat's it."]], pills: true }),
        part.quotes({ items: [["We finished a project. On purpose.", "Studio, 9 people"], ["The tick sound is my ringtone.", "Eva"], ["I closed the other tool. It had 1,400 open tasks.", "Head of ops"]] }),
      ]],
      ["Tour", "/tour", () => [intro.plain("Tour", "Five screens,\nthat's all", "We've been asked for a sixth. We thought about it."), part.slider({ h: "Have a look", pics: ["Today: three cards", "Next: a short column", "Done: a long, happy column", "People", "Friday parade"] }), part.facts(["Works offline", "Imports your old mess", "Keyboard for everything"], { bg: "swatch:butter" })]],
      ["Teams", "/teams", () => [intro.beside("Teams", "Small ones,\nmostly", "It's lovely up to fifty people. After that, talk to each other more."), part.listing({ items: [["A film festival", "Four hundred tasks, eleven volunteers, one opening night.", "Done in 9 weeks", ["Start free", "/start"]], ["A school", "Teachers ticked off a whole new timetable. In August.", "Done in 5 weeks", ["Start free", "/start"]], ["A bakery", "Second shop, opened a day early.", "Done in 14 weeks", ["Start free", "/start"]]] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "One price,\ncapped", "After twenty people it stops going up. Really."), part.tiers({ items: [["Alone", "€0", "forever", ["Three things a day"]], ["Together", "€6", "a person", ["Everything", "Never over €120 a month"], true], ["Charity", "€0", "forever", ["Everything", "Tell us what you do"]]], b: ["Start free", "/start"] })]],
      ["Start", "/start", () => [part.invite({ h: "What are you finishing first?", b: ["Get started", `mailto:${MAIL}`], bg: "theme:accent", max: 100 })]],
    ],
  }),
);

const smarthome = template(
  {
    id: "smart-home",
    name: "Hearth & Hum",
    kind: "Smart home device",
    hint: "Full-width slides of a warm, quiet object in clay and wool, one product told slowly.",
    theme: palette("Hearth & Hum", ["#f4eee7", "#e5dacd", "#2c2420", "#6f625a", "#9a4a2c", "#ffffff", "#2c2420", "#f4eee7"], ["Manrope", "Manrope"], { size: 17, radius: 32, extra: { clay: "#cf8f74", wool: "#d8ccbc", dusk: "#b3adbd" } }),
    look: { weight: 500, label: "plain", move: "fade", picture: "slowzoom", button: 99, corner: 32, tones: ["swatch:clay", "swatch:wool", "swatch:dusk"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Hum One", "/hum"], ["Rooms", "/rooms"], ["Support", "/support"]], ["Buy", "/buy"]),
    footer: () => foot.giant("Hum", [["Shop", "[Hum One](/buy)"], ["Help", "[Support](/support)"], ["Write", MAIL]], "© Hearth & Hum", { bg: "swatch:clay" }),
    pages: [
      ["Home", "/", () => [
        hero.slides({ l: "Hum One", h: "A home that\nbehaves", t: "One small stone that runs your lights, heat and music. No screen, no voice, no fuss. You turn it.", b: ["Buy Hum One, €149", "/buy"], pics: ["Round clay-coloured dial on a wooden shelf", "Hand turning the dial at dusk", "Bedroom with low warm light"], max: 170 }),
        part.columns({ h: "Turn, press,\nhold", items: [["Turn", "Brighter, warmer, louder. Whatever you did last."], ["Press", "On. Or off. You know this one."], ["Hold", "Goodnight. Everything goes quiet."]], numbers: true }),
        part.split({ l: "Made of", h: "Clay and\nwool", t: "Fired in Portugal, felted in Wales. It gets better looking as you touch it, which very few computers do.", pic: "Close-up of a clay surface with a wool ring", bg: "swatch:wool", b: ["The details", "/hum"] }),
        part.stats([["2 years", "on one battery"], ["0", "microphones"], ["10 years", "of updates"]]),
        part.quote({ h: "“My mother uses it. I didn't have to explain it.”", who: "Jonas, Bergen", max: 76 }),
      ]],
      ["Hum One", "/hum", () => [intro.center("Hum One", "Small, round,\nquiet", "Eight centimetres across, 210 grams."), part.specs({ h: "The details", items: [["Works with", "Most lights, heating and speakers"], ["Needs", "Wifi, and five minutes"], ["Doesn't need", "An account or an app after setup"], ["Listens", "No. There's no microphone"], ["Repairs", "Two screws. Parts from €6"]] }), part.wide("Dial on a bedside table in morning light", 9)]],
      ["Rooms", "/rooms", () => [intro.plain("Rooms", "One in\neach", "Or carry it around. It doesn't mind."), part.cards({ items: [["Kitchen", "Radio and light", "With floury hands."], ["Bedroom", "Hold for night", "Everything off, heating down."], ["Hall", "Leaving", "One press and you can stop worrying."]], fills: ["swatch:wool", "swatch:dusk", "swatch:clay"], tall: 7 })]],
      ["Support", "/support", () => [part.faq({ l: "Support", h: "It's quiet.\nToo quiet?", items: [["It doesn't react", "Hold for ten seconds until it hums. Then try again."], ["New wifi", "Turn it upside down. It'll ask for the new one."], ["It fell", "It's clay. It chips, it doesn't break. We think it's nicer that way."], ["Two years are up", "One standard battery. Two screws."]], b: ["Write to us", `mailto:${MAIL}`] })]],
      ["Buy", "/buy", () => [part.buy({ l: "Hum One", h: "One dial,\nwhole house", price: "€149", t: "Three colours: clay, wool and dusk. Try it at home for sixty days.", b: ["Order by email", `mailto:${MAIL}`], pics: ["Hum One in clay", "Hum One in wool", "Hum One in dusk"], details: [["Delivery", "Free, three days"], ["In the box", "The dial, a battery, a screwdriver"], ["Returns", "Sixty days"]] })]],
    ],
  }),
);

const scooter = template(
  {
    id: "electric-moped",
    name: "Fulmina",
    kind: "Electric vehicles",
    hint: "Racing red on cold white, one line across the top, then range, speed and three models.",
    theme: palette("Fulmina", ["#f5f6f8", "#e2e5ea", "#15181d", "#5b626d", "#d61f2c", "#ffffff", "#15181d", "#f5f6f8"], ["Archivo", "Inter"], { size: 16, extra: { red: "#ef3b47", ice: "#c5d3e0", carbon: "#3b4149" } }),
    look: { weight: 900, caps: true, label: "mono", move: "slide", picture: "wipe", button: 0, tones: ["swatch:carbon", "swatch:red", "swatch:ice"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Models", "/models"], ["Range", "/range"], ["Service", "/service"]], ["Test ride", "/ride"], { pin: true }),
    footer: () => foot.giant("Fulmina", [["Showroom", "Corso Francia 200\nTurin"], ["Rides", "Tue to Sat\n10 to 18"], ["Call", PHONE]], "© Fulmina", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.poster({ l: "Electric mopeds from Turin", h: "Green light, gone", t: "No petrol, no noise, no parking tickets. Just you, slightly early for everything.", b: ["Book a test ride", "/ride"], pics: ["Red electric moped side-on, wet asphalt"], height: 10 }),
        part.stats([["140 km", "on one charge"], ["2.9 s", "to 50 km/h"], ["€0.60", "to fill up"]], { size: 130 }),
        part.project({ name: "V2", line: "The one we built first. Two seats, one battery you can carry up the stairs.", pic: "Moped V2 from the front, studio light", go: ["Models", "/models"], height: 10 }),
        part.split({ l: "The battery", h: "Take it up\nfor coffee", t: "Nine kilos, one handle, any socket. Full by the time you've had dinner and argued about the film.", b: ["About range", "/range"], pic: "Person carrying a battery like a briefcase", bg: "theme:dark", edge: true, height: 10 }),
        part.quote({ h: "“I leave later and arrive earlier. Nobody at work understands.”", who: "Chiara, V2 since spring" }),
      ]],
      ["Models", "/models", () => [intro.plain("Models", "Three, for\nnow", "All made in Turin, in a hall that used to make vermouth."), part.grid({ items: [["V1", "One seat, 90 km", "€3,490"], ["V2", "Two seats, 140 km", "€4,690"], ["V Cargo", "For pizzas and parcels", "€5,290"]], cols: 3, tall: 8 }), part.facts(["Three-year warranty", "Battery eight years", "Helmet included"], { bg: "swatch:ice" })]],
      ["Range", "/range", () => [intro.beside("Range", "Honest\nkilometres", "Measured in Turin, in February, with a heavy tester called Ugo."), part.specs({ h: "V2, one\ncharge", items: [["City, summer", "140 km"], ["City, winter", "112 km"], ["With a friend", "98 km"], ["Uphill, full speed, Ugo", "71 km"]] })]],
      ["Service", "/service", () => [intro.center("Service", "We come\nto you", "A van, a mechanic and a very complete toolbox."), part.steps({ h: "When something\nsqueaks", items: [["Tell us", "In the app or by phone."], ["We come", "Within two days."], ["Fixed", "Nine times out of ten, right there."]] })]],
      ["Test ride", "/ride", () => [part.contact({ l: "Test ride", h: "Bring a\nlicence and\na grin", t: "Forty minutes, any model, along the river. We'll lend you a helmet.", b: ["Pick a day", `mailto:${MAIL}`], cols: [["Showroom", "Corso Francia 200\nTurin"], ["Hours", "Tue to Sat\n10 to 18"], ["Call", PHONE]] })]],
    ],
  }),
);

const robotics = template(
  {
    id: "robotics",
    name: "Gentle Machines",
    kind: "Robotics",
    hint: "Film first in graphite and warm orange: robots explained like colleagues, with numbers.",
    theme: palette("Gentle Machines", ["#1a1b1e", "#26282c", "#f2efe9", "#aaa8a3", "#ff9147", "#1a1b1e", "#101113", "#f2efe9"], ["Epilogue", "Inter"], { size: 16, radius: 14, extra: { orange: "#d9682a", concrete: "#6f747a", cream: "#e8dcc6" } }),
    look: { weight: 600, label: "dash", move: "fade", picture: "unzoom", button: 99, corner: 14, tones: ["swatch:concrete", "swatch:orange", "swatch:cream"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Robots", "/robots"], ["At work", "/work"], ["Lab", "/lab"]], ["See a demo", "/demo"], { bg: "theme:dark" }),
    footer: () => foot.invite("Come and\nshake hands", ["See a demo", "/demo"], [["Lab", "Technopark 1\nZurich"], ["Write", MAIL], ["Jobs", "Yes, humans too"]], "© Gentle Machines", { bg: "swatch:orange" }),
    pages: [
      ["Home", "/", () => [
        hero.video({ l: "Robots that work next to people", h: "Strong, and careful", t: "Otto can lift eighty kilos. He can also pass you an egg.", b: ["Meet the robots", "/robots"] }),
        part.statement({ l: "Why", h: "Nobody should have to lift the same box four thousand times a week. So we made someone who doesn't mind.", max: 56 }),
        part.feature({ l: "Otto", h: "Two arms,\ngood manners", pic: "Orange robot arm holding an egg", items: [["80 kg", "Lift"], ["0.1 mm", "Precision"], ["4 ms", "Until he stops if you touch him"], ["1 hour", "To teach him a new job"]], b: ["All robots", "/robots"], bg: "theme:surface" }),
        part.quote({ h: "“We gave him a locker. He's never late, but he never brings cake either.”", who: "Shift lead, bakery supplier" }),
      ]],
      ["Robots", "/robots", () => [intro.plain("Robots", "Three\ncolleagues", "Rent by the month, or adopt."), part.grid({ items: [["Otto", "Two arms, lifts 80 kg", "€1,900 / mo"], ["Pim", "Drives boxes around", "€900 / mo"], ["Ada", "Looks for tiny faults", "€1,200 / mo"]], cols: 3, tall: 8 })]],
      ["At work", "/work", () => [intro.beside("At work", "Where they\nclock in", "Forty-one places. None of them let anyone go because of us, and we ask."), part.listing({ items: [["A bakery supplier", "Otto stacks flour. Backs stopped hurting in a month.", "Winterthur, 2 Ottos", ["Demo", "/demo"]], ["A hospital", "Pim brings laundry at night and waits for the lift politely.", "Lausanne, 4 Pims", ["Demo", "/demo"]], ["A watchmaker", "Ada found a scratch nobody else could see. Everyone was annoyed.", "Biel, 1 Ada", ["Demo", "/demo"]]] })]],
      ["Lab", "/lab", () => [intro.center("Lab", "Things that\nfell over", "Research, mostly on the floor."), part.mosaic({ pics: ["Robot hand with a feather", "Prototype on its back", "Engineer with a remote", "Wall of springs", "Robot learning stairs"] }), part.stats([["34", "engineers"], ["9", "years"], ["2,300", "broken eggs"]])]],
      ["Demo", "/demo", () => [part.contact({ l: "Demo", h: "Bring your\nheaviest box", t: "Come to Zurich, or we'll drive Otto to you. Give us an hour and a problem.", b: ["Book a demo", `mailto:${MAIL}`], cols: [["Lab", "Technopark 1\nZurich"], ["Call", PHONE], ["Safety", "Certified to work\nwithout a cage"]] })]],
    ],
  }),
);

const hosting = template(
  {
    id: "cloud-hosting",
    name: "Fjordhost",
    kind: "Cloud hosting",
    hint: "A single temperature as the hero, icy blues and a hosting offer you can read in a minute.",
    theme: palette("Fjordhost", ["#ecf4f7", "#d3e5ec", "#0f2833", "#4c6673", "#0b6a85", "#ffffff", "#0f2833", "#ecf4f7"], ["IBM Plex Sans", "IBM Plex Sans"], { size: 16, radius: 6, extra: { ice: "#a9d2df", deep: "#3f7f95", pine: "#8fb39f" } }),
    look: { weight: 600, label: "mono", move: "rise", picture: "drift", button: 6, corner: 6, tones: ["swatch:ice", "swatch:deep", "swatch:pine"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Servers", "/servers"], ["Place", "/place"], ["Move", "/move"]], ["Get a server", "/servers"], { outline: true }),
    footer: () => foot.desk("Servers in a Norwegian mountain, cooled by the fjord.", [["Hosting", "[Servers](/servers)\n[Moving here](/move)"], ["About", "[The place](/place)\n[Write](mailto:hello@example.com)"]], "© Fjordhost. Status: calm.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.number({ l: "The fjord, all year", figure: "8 °C", h: "Our servers are cooled by the sea and run on rain. Your bill notices.", t: "Plain, fast hosting for people who'd rather not think about hosting.", b: ["See servers", "/servers"], pics: ["Fjord and a small door in a mountain"] }),
        part.columns({ h: "What you\nnotice", items: [["It's fast", "Because it's close, new and not overbooked."], ["It's cheap", "Because cold water's free."], ["It's quiet", "Eleven minutes of downtime. Since 2018."]], numbers: true }),
        part.wide("Row of servers inside a rock tunnel", 9),
        part.specs({ h: "In plain\nnumbers", bg: "theme:surface", items: [["Power", "100% water and wind"], ["Waste heat", "Warms the local swimming pool"], ["Support", "Two Ingers and an Arne"], ["Contract", "One month"]] }),
        part.quote({ h: "“I'd forgotten who hosts us. That's a compliment.”", who: "CTO, bookshop", max: 72 }),
      ]],
      ["Servers", "/servers", () => [intro.plain("Servers", "Small,\nmedium,\nfjord", "Backups, traffic and a human are included."), part.tiers({ items: [["Stream", "€9", "a month", ["2 cores, 4 GB", "80 GB disk"]], ["River", "€29", "a month", ["4 cores, 16 GB", "320 GB disk", "Hourly backups"], true], ["Fjord", "€89", "a month", ["16 cores, 64 GB", "1.2 TB disk", "Arne's mobile number"]]], b: ["Get a server", `mailto:${MAIL}`] })]],
      ["Place", "/place", () => [intro.picture("Place", "Inside the\nmountain", "It was a mine, then a cheese store. Now it's us. It still smells a bit of cheese.", "Tunnel entrance with snow around it"), part.timeline({ h: "How water\nbecomes hosting", items: [["1", "The fjord", "Eight degrees, a hundred metres down."], ["2", "The pipe", "Cold in, warm out."], ["3", "The pool", "The town swims in your website's heat."]] })]],
      ["Move", "/move", () => [intro.beside("Move", "We'll carry\nit", "Moving's free, and we do it at night."), part.steps({ h: "Moving day", items: [["Tell us", "Where you are now."], ["Copy", "We build a twin."], ["Check", "You click around in it."], ["Switch", "Four seconds, around 2 am."]] }), part.nudge({ h: "Ready?", t: "Write to Inger. Either one.", b: ["Write to Inger", `mailto:${MAIL}`], bg: "swatch:ice" })]],
    ],
  }),
);

const aihelp = template(
  {
    id: "ai-support",
    name: "Oh, Hi",
    kind: "AI customer support",
    hint: "Two pictures around a cheeky headline in grape and peach, for software with a personality.",
    theme: palette("Oh, Hi", ["#fff6f0", "#ffe1cf", "#2d1238", "#6d5275", "#7a2a9c", "#ffffff", "#2d1238", "#fff6f0"], ["Bricolage Grotesque", "DM Sans"], { size: 17, radius: 26, extra: { grape: "#c795de", peach: "#ffb48f", lemon: "#ffe58a" } }),
    look: { weight: 700, label: "dot", move: "rise", picture: "hoverzoom", button: 99, corner: 26, tones: ["swatch:grape", "swatch:peach", "swatch:lemon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Skills", "/skills"], ["Setup", "/setup"], ["Prices", "/prices"]], ["Say hi", "/hello"], { pin: true }),
    footer: () => foot.invite("Oh, bye", ["Say hi again", "/hello"], [["Product", "[Skills](/skills)\n[Setup](/setup)"], ["Money", "[Prices](/prices)"], ["People", MAIL]], "© Oh, Hi. Written by humans.", { bg: "swatch:peach" }),
    pages: [
      ["Home", "/", () => [
        hero.triptych({ l: "Customer support", h: "It answers.\nIt knows when\nnot to", t: "Oh, Hi replies to the easy half of your messages and hands the rest to a person, with a note.", b: ["Say hi", "/hello"], pics: ["Chat bubble made of balloon", "Support person with feet on the desk"], max: 92 }),
        part.stats([["52%", "answered at once"], ["9 sec", "average wait"], ["0", "made-up answers"]]),
        part.compare({ h: "The usual robot, and ours", before: "Angry face reflected in a phone", after: "Same person, laughing at a phone", tags: ["Theirs", "Ours"] }),
        part.columns({ h: "House rules", items: [["It says it's software", "Always, in the first line."], ["It says 'I don't know'", "And then it fetches someone who does."], ["It never sells", "People came with a problem."]], numbers: true }),
        part.quotes({ items: [["Customers thank it. By name. We didn't give it a name.", "Shoe shop"], ["My team does the interesting ones now.", "Head of support"], ["It fixed my order and wished my cat well.", "Customer"]] }),
      ]],
      ["Skills", "/skills", () => [intro.plain("Skills", "What it can\ndo already", "It reads your help pages, your orders and the room."), part.cards({ items: [["Where's my order?", "Finds it", "And tells the truth about Friday."], ["Can I return it?", "Does it", "Label sent, money back."], ["I'm furious", "Gets a human", "In under a minute."]], fills: ["swatch:lemon", "swatch:grape", "swatch:peach"], tall: 6 })]],
      ["Setup", "/setup", () => [intro.beside("Setup", "An afternoon", "Including the part where you try to confuse it."), part.steps({ h: "Four small jobs", items: [["Feed it", "Your help pages and old replies."], ["Test it", "Be horrible. It's fine."], ["Set limits", "What it may do alone."], ["Open", "Start with evenings only."]] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Only when\nit helps", "If a person has to step in, you don't pay for that one."), part.tiers({ items: [["Hi", "€0", "a month", ["50 answers"]], ["Oh, hi", "€0.40", "an answer", ["All skills", "All languages", "Evenings and weekends"], true], ["Hello there", "Talk", "to us", ["Over 20,000 a month", "Your own servers"]]], b: ["Say hi", "/hello"] })]],
      ["Hello", "/hello", () => [part.contact({ l: "Hello", h: "Oh. Hi", t: "A human reads this one. Tell us what your customers ask most.", b: ["Write to a human", `mailto:${MAIL}`], cols: [["Demo", "20 minutes,\nyour questions"], ["Reply", "Today"], ["Call", PHONE]], pic: "Team waving at the camera" })]],
    ],
  }),
);

const chip = template(
  {
    id: "chip-design",
    name: "Tiny Atlas",
    kind: "Chips and hardware",
    hint: "Copper on deep green like a circuit board, a wide word in the hero, technical and proud.",
    theme: palette("Tiny Atlas", ["#0d2620", "#143229", "#f0ead9", "#a9b8a8", "#e0a26a", "#0d2620", "#071813", "#f0ead9"], ["Syne", "IBM Plex Sans"], { size: 16, extra: { copper: "#a8683a", board: "#2f6b55", gold: "#d9bd78" } }),
    look: { weight: 700, label: "mono", move: "blur", picture: "tone", button: 0, tones: ["swatch:board", "swatch:copper", "swatch:gold"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Chips", "/chips"], ["Making", "/making"], ["Jobs", "/jobs"], ["Contact", "/contact"]], { bg: "theme:dark" }),
    footer: () => foot.small([["Chips", "/chips"], ["Making", "/making"], ["Jobs", "/jobs"], ["Contact", "/contact"]], "© Tiny Atlas, Eindhoven", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.wordmark({ l: "Chip design, Eindhoven", word: "4 mm²", h: "The world on\na fingernail", t: "We design small, frugal chips for things that run on a battery for years.", b: ["See the chips", "/chips"], pics: ["Macro of a chip on a fingertip"] }),
        part.statement({ l: "What we do", h: "Big chips get the headlines. Ours get buried in fields, sewn into shoes and dropped in the sea. And they keep going.", bg: "theme:surface" }),
        part.stats([["11 years", "on one coin cell"], ["4 mm²", "that's all of it"], ["90 M", "out there somewhere"]], { size: 110 }),
        part.split({ l: "Inside", h: "Streets,\nsquares and\na river", t: "Two billion switches, laid out by nine people. Close up it looks like a city. We name the streets.", b: ["How it's made", "/making"], pic: "Colourful microscope picture of a chip", edge: true, height: 11 }),
        part.nudge({ h: "Got something\ntiny in mind?", t: "Send a sketch. We like napkins.", b: ["Send a sketch", "/contact"], bg: "swatch:board" }),
      ]],
      ["Chips", "/chips", () => [intro.plain("Chips", "Three, with\nnames", "Samples in a week, if you ask nicely."), part.listing({ items: [["Moth", "Listens for one sound for eleven years.", "4 mm², 0.9 µA", ["Ask", "/contact"]], ["Beetle", "Measures, thinks, sends a word now and then.", "6 mm², 3 µA", ["Ask", "/contact"]], ["Heron", "Sees. Badly on purpose, so it can't recognise faces.", "9 mm², 40 µA", ["Ask", "/contact"]]] })]],
      ["Making", "/making", () => [intro.picture("Making", "Fourteen\nmonths", "From napkin to something you can lose on the carpet.", "Engineer in a white suit holding a wafer"), part.timeline({ h: "Napkin to chip", items: [["Month 1", "Napkin", "What must it do? What can we leave out?"], ["Month 6", "Map", "Every street drawn, twice checked."], ["Month 10", "Factory", "Light, acid, prayer."], ["Month 14", "First light", "It blinks. We cry."]] })]],
      ["Jobs", "/jobs", () => [intro.beside("Jobs", "Nine people,\nsoon ten", "Cake on Fridays. A microscope of your own."), part.rows({ items: [["Layout designer", "Someone who enjoys mazes", "Eindhoven"], ["Test engineer", "Someone who enjoys breaking mazes", "Eindhoven"]], href: "/contact" })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Think small", t: "Tell us what it should do, and how long it has to last.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Lab", "High Street 60\nEindhoven"], ["Samples", "One week"], ["Call", PHONE]] })]],
    ],
  }),
);

const devstudio = template(
  {
    id: "software-studio",
    name: "Ordinary Code",
    kind: "Software company",
    hint: "Editorial and dry: a claim in serif, a picture beside it, and honest project stories.",
    theme: palette("Ordinary Code", ["#f6f4ef", "#e6e2d6", "#1c1d1a", "#5f6059", "#31517e", "#ffffff", "#1c1d1a", "#f6f4ef"], ["Newsreader", "Inter"], { size: 17, extra: { slate: "#8ba0bd", straw: "#e3d08f", moss: "#8c9a78" } }),
    look: { weight: 400, label: "serif", move: "fade", picture: "drift", button: 0, tones: ["swatch:slate", "swatch:straw", "swatch:moss"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("We build software that isn't exciting, because it works.", [["Work", "/work"], ["Method", "/method"], ["Contact", "/contact"]]),
    footer: () => foot.mail("Write to us", MAIL, "© Ordinary Code, Ljubljana"),
    pages: [
      ["Home", "/", () => [
        hero.split({ l: "Custom software since 2006", h: "Nothing\nexploded", t: "That's what our clients say about launch day. We build the systems behind hospitals, ferries and one very big library.", b: ["See the work", "/work"], b2: ["How we work", "/method"], pics: ["Ferry leaving on time"] }),
        part.rows({ h: "Still running", items: [["Ferry tickets", "11 islands, 4 million passengers", "Since 2009"], ["Library loans", "2.3 million books, one search box", "Since 2014"], ["Blood bank", "Which bag, which fridge, which hospital", "Since 2018"]], href: "/work" }),
        part.split({ l: "Method", h: "We finish on\na Wednesday", t: "Never launch on a Friday. That's about half of our method. The other half is asking the people who'll use it.", b: ["The rest of it", "/method"], pic: "Two people drawing boxes on a window", bg: "theme:surface", flip: true }),
        part.quote({ h: "“I'd like to complain, but I can't think of anything.”", who: "Head of IT, ferry company", max: 76 }),
      ]],
      ["Work", "/work", () => [intro.plain("Work", "Systems with\nbirthdays", "The oldest is seventeen. It can nearly vote."), part.story([["Ferries", "Eleven islands, one ticket. Before: paper, radio and a man called Bojan. After: a phone, and Bojan with a tablet."], ["Library", "Type 'that blue book about whales'. It works. We're a bit proud."], ["Blood bank", "Three checks, two seconds, zero mistakes in seven years."]], { bg: "theme:surface", side: true })]],
      ["Method", "/method", () => [intro.beside("Method", "Slow start,\nquick end", "Most projects fail in the first week. So we take two."), part.steps({ h: "Four parts", items: [["Sit", "Next to the people who do the job."], ["Sketch", "On paper, thrown away twice."], ["Build", "In two-week pieces you can click."], ["Stay", "We answer the phone in year nine."]] }), part.specs({ h: "Terms", bg: "theme:surface", items: [["Price", "Fixed, per piece"], ["Code", "Yours from day one"], ["Team", "The people you met"], ["Launch", "Wednesdays"]] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "What's annoying\nyou at work?", t: "That's usually the best place to start.", b: ["Tell us", `mailto:${MAIL}`], cols: [["Office", "Trubarjeva 40\nLjubljana"], ["Call", PHONE], ["Reply", "Within a day"]] })]],
    ],
  }),
);

const greentech = template(
  {
    id: "clean-energy",
    name: "Plenty Sun",
    kind: "Solar energy",
    hint: "One big picture with a card over it, sun yellow and roof-tile red, savings in plain numbers.",
    theme: palette("Plenty Sun", ["#fffaf0", "#ffedc2", "#33200f", "#725c45", "#b33d14", "#ffffff", "#33200f", "#fffaf0"], ["Outfit", "Outfit"], { size: 17, radius: 24, extra: { sun: "#ffcf3f", tile: "#e98a5f", sky: "#a9d8e6" } }),
    look: { weight: 700, label: "dot", move: "rise", picture: "slowzoom", button: 99, corner: 24, tones: ["swatch:sun", "swatch:sky", "swatch:tile"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Roofs", "/roofs"], ["Savings", "/savings"], ["Steps", "/steps"]], ["Check my roof", "/check"], { pin: true }),
    footer: () => foot.giant("Sunny", [["Office", "Calle Feria 80\nSeville"], ["Call", PHONE], ["Write", MAIL]], "© Plenty Sun", { bg: "swatch:sun" }),
    pages: [
      ["Home", "/", () => [
        hero.overlap({ l: "Solar roofs in Andalusia", h: "It's up there\nanyway", t: "Three thousand hours of sun a year land on your roof. We'll plug them in.", b: ["Check my roof", "/check"], pics: ["Whitewashed house with solar panels, blue sky"], card: "swatch:sun", height: 12 }),
        part.stats([["€940", "saved a year, average home"], ["6 years", "and it's paid for"], ["2 days", "on your roof"]]),
        part.compare({ h: "Before and after lunch", before: "Terracotta roof, empty", after: "Same roof with dark panels", tags: ["9:00", "15:00"] }),
        part.tabs({ h: "But what about", items: [["Clouds", "They still make power, about a fifth.\nAnd this is Seville."], ["Night", "A battery the size of a suitcase carries you to breakfast."], ["Hail", "Tested with ice balls at 80 km/h.\nWe enjoyed that day."]], pills: true }),
        part.quote({ h: "“My meter runs backwards. I sit and watch it with a beer.”", who: "Manolo, Triana", max: 72 }),
      ]],
      ["Roofs", "/roofs", () => [intro.plain("Roofs", "Tiles, flats\nand a church", "If it stands still in the sun, we'll look at it."), part.grid({ items: [["Family house", "12 panels and a battery", "Triana"], ["Block of flats", "One roof, 24 happy kitchens", "Nervión"], ["Winery", "Shade for the cars, power for the pumps", "Jerez"]], cols: 3, tall: 7 })]],
      ["Savings", "/savings", () => [intro.center("Savings", "Bring your\nlast bill", "We'll put it next to these."), part.specs({ h: "A family of\nfour", items: [["The roof costs", "€6,400 fitted"], ["Town support", "minus €1,900"], ["Saves each year", "€940"], ["Paid back", "In under five years"], ["Works for", "At least thirty"]] })]],
      ["Steps", "/steps", () => [part.steps({ l: "Steps", h: "Four weeks,\nmostly paper", items: [["Look", "From above, by satellite. Then by ladder."], ["Offer", "One page, one price."], ["Papers", "Permits and support, all by us."], ["Click", "Two days, and it's on."]] }), part.nudge({ h: "Is your roof any good?", t: "Send the address. Answer by tomorrow.", b: ["Check my roof", "/check"], bg: "swatch:sky" })]],
      ["Check", "/check", () => [part.contact({ l: "Roof check", h: "Where do\nyou live?", t: "Send us the address and last month's bill. We'll tell you honestly if it's worth it.", b: ["Send my address", `mailto:${MAIL}`], cols: [["Free", "And no salesman\nin the kitchen"], ["Answer", "By tomorrow"], ["Call", PHONE]], pic: "Aerial picture of sunny roofs" })]],
    ],
  }),
);

const space = template(
  {
    id: "satellites",
    name: "Low Orbit",
    kind: "Space technology",
    hint: "Full-screen picture that slowly moves, white type, orbit times as facts. Big and still.",
    theme: palette("Low Orbit", ["#07080f", "#11131f", "#f0f2fa", "#969cb4", "#b9c6ff", "#07080f", "#030409", "#f0f2fa"], ["Unbounded", "Inter"], { size: 16, extra: { orbit: "#4a5690", moon: "#8d909c", dawn: "#c98a72" } }),
    look: { weight: 400, label: "mono", move: "blur", picture: "slowzoom", headline: "focus", button: 99, tones: ["swatch:orbit", "swatch:moon", "swatch:dawn"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Fleet", "/fleet"], ["Images", "/images"], ["Crew", "/crew"]], ["Contact", "/contact"], { bg: "theme:dark", outline: true }),
    footer: () => foot.giant("Look up", [["Ground station", "Kiruna, Sweden\n67.8° N"], ["Next pass", "Every 94 minutes"], ["Write", MAIL]], "© Low Orbit", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.photo({ l: "Small satellites", h: "Home, from\n520 km", t: "We photograph the whole Earth every day, so somebody notices.", b: ["See the images", "/images"], facts: [["24", "satellites up there"], ["94 min", "once around"], ["3 m", "smallest thing we see"]], rows: 12, fx: { bg: { id: "bgzoom" } }, max: 120 }),
        part.manifesto({ h: "Forests don't call. Glaciers don't write. We check on them every morning.", max: 60 }),
        part.feature({ l: "Who looks", h: "Used on\nthe ground", pic: "River delta from orbit, blue and rust", items: [["Firefighters", "Smoke, ten minutes old"], ["Farmers", "Which field is thirsty"], ["Coast guards", "Boats that turned the radio off"], ["Schools", "Free, always"]], b: ["The images", "/images"], bg: "theme:surface" }),
        part.stats([["15", "sunrises a day"], ["6 TB", "sent home daily"], ["5 years", "then they burn up, cleanly"]], { size: 90 }),
      ]],
      ["Fleet", "/fleet", () => [intro.plain("Fleet", "Shoebox,\nwith wings", "Built in Kiruna by thirty people in socks.", { max: 88 }), part.specs({ h: "One of 24", items: [["Size", "10 × 20 × 30 cm"], ["Weight", "11 kg"], ["Speed", "7.6 km a second"], ["Power", "Less than your kettle"], ["Name", "Chosen by a school class. Number 9 is Kevin"]] }), part.wide("Satellite with open solar wings above clouds", 10)]],
      ["Images", "/images", () => [intro.center("Images", "Today's\nEarth", "Taken this morning. Probably while you slept.", { max: 88 }), part.mosaic({ pics: ["Salt lake in pink", "Night lights of a coast", "Sand dunes like fingerprints", "Ship tracks in ice", "Volcano with a thin smoke line"] })]],
      ["Crew", "/crew", () => [part.team({ h: "Mission\ncontrol", items: [["Astrid", "Flies them"], ["Mbali", "Builds them"], ["Jonas", "Listens to them"], ["Li", "Makes the pictures"]] }), part.quote({ h: "“People ask if it's lonely up there. Ask Kevin.”", who: "Astrid", max: 60 })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Need to see\nsomething?", t: "Tell us where on Earth, and since when. We've got pictures back to 2017.", b: ["Send coordinates", `mailto:${MAIL}`], cols: [["Station", "Kiruna, Sweden"], ["Emergencies", "Free for rescue teams"], ["Call", PHONE]], max: 92 })]],
    ],
  }),
);

const photoapp = template(
  {
    id: "photo-app",
    name: "Snapdrawer",
    kind: "Photo app",
    hint: "A wall of pictures under a rounded headline, playful pinks and a lot of memories.",
    theme: palette("Snapdrawer", ["#fff5f7", "#ffd9e3", "#36121f", "#79525f", "#c2204f", "#ffffff", "#36121f", "#fff5f7"], ["Poppins", "Poppins"], { size: 16, radius: 22, extra: { rose: "#ff9db8", apricot: "#ffc58c", pool: "#9adbe0" } }),
    look: { weight: 700, label: "tag", move: "rise", picture: "hoverzoom", button: 99, corner: 22, tones: ["swatch:rose", "swatch:apricot", "swatch:pool"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Magic", "/magic"], ["Print", "/print"], ["Help", "/help"]], ["Get it", "/get"], { pin: true }),
    footer: () => foot.invite("Say cheese", ["Get the app", "/get"], [["App", "[Magic](/magic)\n[Print](/print)"], ["Help", "[Questions](/help)"], ["Write", MAIL]], "© Snapdrawer", { bg: "swatch:apricot" }),
    pages: [
      ["Home", "/", () => [
        hero.wall({ l: "The tidy photo app", h: "11,408 photos.\nNine of them\nare of the dog", t: "Snapdrawer finds the good ones, hides the car park receipts and remembers who's who.", b: ["Get the app", "/get"], pics: ["Dog mid-sneeze", "Grandma with a surfboard", "Birthday cake sliding off a plate", "Feet in a paddling pool", "Blurry best friend"], max: 84 }),
        part.cards({ h: "It does the\ntidying", items: [["Bin", "Doubles", "Nineteen sunsets become one."], ["Find", "'Red coat, snow'", "There you go."], ["Share", "Just family", "No likes, no strangers."]], fills: ["swatch:pool", "swatch:rose", "swatch:apricot"], tall: 5, go: ["More magic →", "/magic"] }),
        part.split({ l: "Private", h: "Your photos\nstay yours", t: "They're sorted on your phone, not on ours. We couldn't look if we wanted to. We don't want to.", pic: "Shoebox of photos with a lock", bg: "theme:surface" }),
        part.quotes({ items: [["It found my dad's laugh in a video from 2009.", "Amy"], ["I freed 40 GB. All of it was my own thumb.", "Luis"], ["The dog album updates itself. Finally, progress.", "Kai"]] }),
      ]],
      ["Magic", "/magic", () => [intro.plain("Magic", "Little tricks", "None of them need a manual."), part.slider({ h: "Try these", pics: ["Search: 'blue door, Lisbon'", "Before and after a tidy", "Album made for a birthday", "Faces with names under them", "One year in thirty seconds"] }), part.facts(["Works offline", "Every phone", "No adverts"], { bg: "swatch:pool" })]],
      ["Print", "/print", () => [intro.beside("Print", "On paper,\nlike before", "The best thirty of the year, printed and posted in January."), part.prices({ h: "Print prices", groups: [["Prints", [["Thirty, in a tin", "€19", "Matt paper, white edge"], ["One, big", "€24", "50 × 70 cm"]]], ["Books", [["Little book", "€29", "40 pages"], ["Big book", "€59", "120 pages, linen"]]]] })]],
      ["Help", "/help", () => [part.faq({ l: "Help", h: "Good\nquestions", items: [["Will it delete things?", "Never by itself. It suggests, you tap."], ["Where are my photos?", "On your phone, and in your own cloud if you want."], ["What does it cost?", "Free up to 5,000 photos, then €2 a month."], ["Does it know cats?", "By name."]] })]],
      ["Get it", "/get", () => [part.invite({ h: "Your dog deserves an album", t: "iPhone and Android. A minute to install, an evening of nostalgia.", b: ["Send me the link", `mailto:${MAIL}`], bg: "theme:accent", max: 88 })]],
    ],
  }),
);

const datatool = template(
  {
    id: "data-analytics",
    name: "Plain Numbers",
    kind: "Data and reports",
    hint: "A grid of real-looking facts beside the headline, white, ink and one electric blue.",
    theme: palette("Plain Numbers", ["#ffffff", "#eef1f6", "#10131a", "#5a6170", "#1746e0", "#ffffff", "#10131a", "#ffffff"], ["Inter", "Inter"], { size: 16, radius: 4, extra: { blue: "#9db4fb", chalk: "#dfe3ea", coral: "#ff8c73" } }),
    look: { weight: 700, label: "plain", move: "fade", picture: "wipe", button: 4, corner: 4, tones: ["swatch:blue", "swatch:chalk", "swatch:coral"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Reports", "/reports"], ["Sources", "/sources"], ["Prices", "/prices"]], ["Try it", "/try"], { pin: true }),
    footer: () => foot.desk("Reports your team will read to the end.", [["Product", "[Reports](/reports)\n[Sources](/sources)"], ["Start", "[Prices](/prices)\n[Try it](/try)"]], "© Plain Numbers", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.facts({ l: "Business reports in plain words", h: "Sales are up.\nHere's why", t: "We turn your data into sentences. One page every Monday, no dashboards, no pie charts.", b: ["Try your data", "/try"], b2: ["See a report", "/reports"], facts: [["+12%", "sales this week"], ["Tuesday", "was the reason"], ["0 left", "umbrellas, by noon"], ["Order", "more umbrellas"]], pics: ["Printed one-page report with a coffee ring", "Umbrella on blue paper"] }),
        part.columns({ h: "How it reads", items: [["What happened", "In one line. With the number."], ["Why", "The two or three things that did it."], ["What now", "A suggestion. You're the boss."]], numbers: true }),
        part.wide("Team reading one sheet of paper together", 9),
        part.split({ l: "No dashboards", h: "Nobody opened\nthe dashboard", t: "We checked. In most companies it's four people a month, and one of them made it.", b: ["See a report", "/reports"], pic: "Dusty monitor with charts", bg: "theme:surface", flip: true }),
        part.quote({ h: "“I read it on the tram. I'm the most informed person on the tram.”", who: "Shop owner, 14 branches", max: 64 }),
      ]],
      ["Reports", "/reports", () => [intro.plain("Reports", "One page,\nevery Monday", "Three kinds. Most people start with the first."), part.rows({ items: [["Monday page", "What sold, why, what now", "Weekly"], ["Odd things", "Only when something's strange", "Any time"], ["The long view", "Twelve months in four paragraphs", "Yearly"]], href: "/try" })]],
      ["Sources", "/sources", () => [intro.beside("Sources", "Bring your\nmess", "Tills, shops, spreadsheets named 'final_final_2'. We've seen worse."), part.bento({ h: "Plugs into", items: [["01", "Tills", "All the usual ones."], ["02", "Web shops", "Same day."], ["03", "Books", "Your accountant's export."], ["04", "Spreadsheets", "Even that one. We'll ask three questions and it'll make sense."]], pic: "Tangle of cables tied with a bow", fills: ["swatch:blue", "swatch:chalk", "swatch:coral", "theme:surface"] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Two numbers", "Fitting, we thought."), part.tiers({ items: [["One shop", "€39", "a month", ["Monday page", "Odd things"]], ["More shops", "€129", "a month", ["Everything", "Each branch and all together", "A human analyst twice a year"], true]], b: ["Try it", "/try"] })]],
      ["Try it", "/try", () => [part.contact({ l: "Try it", h: "Send us\none messy file", t: "We'll send back one clear page. Free, in two days, and we delete the file.", b: ["Send a file", `mailto:${MAIL}`], cols: [["Takes you", "Four minutes"], ["Takes us", "Two days"], ["Costs", "Nothing"]] })]],
    ],
  }),
);

const learning = template(
  {
    id: "learning-app",
    name: "Owl Hours",
    kind: "Learning app",
    hint: "Three-line steps climb down the first screen in teal and marigold: learning in small bites.",
    theme: palette("Owl Hours", ["#f0f8f4", "#cfe9de", "#0f302b", "#4a6b65", "#0d6e5f", "#ffffff", "#0f302b", "#f0f8f4"], ["Work Sans", "Work Sans"], { size: 17, radius: 18, extra: { marigold: "#ffbd45", teal: "#7cc7b6", plum: "#b58ac0" } }),
    look: { weight: 800, label: "tag", move: "slide", picture: "unzoom", button: 14, corner: 18, tones: ["swatch:marigold", "swatch:teal", "swatch:plum"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Subjects", "/subjects"], ["Method", "/method"], ["Schools", "/schools"]], ["Start", "/start"], { pin: true }),
    footer: () => foot.giant("Hoot", [["Learn", "[Subjects](/subjects)\n[Method](/method)"], ["Schools", "[Free for classes](/schools)"], ["Write", MAIL]], "© Owl Hours", { bg: "swatch:marigold" }),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Learn something small, daily", h: "Nine minutes,\nafter dinner,\nfor a year", t: "That's all it takes to read music, name the stars or finally get fractions.", b: ["Pick a subject", "/subjects"], pics: ["Person on a sofa with a phone and a telescope", "Hand drawing a constellation"] }),
        part.bento({ h: "Tonight, for\nexample", items: [["9 min", "Stars", "Find Cassiopeia."], ["9 min", "Bread", "Why it rises."], ["9 min", "Chess", "One opening."], ["9 min", "Fractions", "With pizza, obviously. You'll never forget it again."]], pic: "Night sky over rooftops", fills: ["swatch:teal", "swatch:marigold", "swatch:plum", "theme:surface"] }),
        part.stats([["140", "subjects"], ["81%", "still here after 3 months"], ["0", "streaks to lose"]]),
        part.split({ l: "No guilt", h: "Miss a day.\nMiss ten", t: "There's no streak, no sad owl and no push message at 23:58. It just waits where you left it.", b: ["How it works", "/method"], pic: "Owl asleep on a stack of books", bg: "theme:accent" }),
        part.quotes({ items: [["I'm 71 and I've started Portuguese.", "Wilma"], ["I explained tides to my boss.", "Femi"], ["My daughter asked me to help with maths. I could.", "Dora"]] }),
      ]],
      ["Subjects", "/subjects", () => [intro.plain("Subjects", "What do you\nfancy?", "Every course is ninety evenings long, at most."), part.grid({ items: [["The night sky", "From balcony to galaxy", "60 evenings"], ["Reading music", "No instrument needed", "45 evenings"], ["Bread", "You'll need flour", "30 evenings"], ["Maths, again", "Kinder this time", "90 evenings"], ["Trees", "Name twenty on your street", "20 evenings"], ["Portuguese", "Enough for a week in Porto", "90 evenings"]], cols: 3, tall: 5 })]],
      ["Method", "/method", () => [intro.beside("Method", "Small, then\nagain", "Memory likes sleep and surprise. We use both."), part.steps({ h: "One evening", items: [["Look back", "Two minutes of yesterday."], ["One idea", "Just one."], ["Do it", "Draw, hum, knead."], ["Sleep", "That's the part that works."]] })]],
      ["Schools", "/schools", () => [intro.center("Schools", "Free for\nclasses", "All of it, for any school, for as long as we exist."), part.columns({ items: [["For teachers", "Pick an evening, get a lesson."], ["For pupils", "No accounts, no adverts."], ["For parents", "You'll want to do the pizza one."]], numbers: true }), part.nudge({ h: "Teach a class?", t: "Send your school's name. That's it.", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:plum" })]],
      ["Start", "/start", () => [part.tiers({ l: "Start", h: "Two ways", items: [["One subject", "€0", "for good", ["Any one of 140", "Swap when you're done"]], ["All of them", "€5", "a month", ["All 140", "Share with your household"], true]], b: ["Start tonight", `mailto:${MAIL}`] })]],
    ],
  }),
);

const healthtech = template(
  {
    id: "health-device",
    name: "Softbeat",
    kind: "Health technology",
    hint: "A voice instead of a headline: a patient's sentence, pale rose, sage and lots of air.",
    theme: palette("Softbeat", ["#fbf6f3", "#f1e2dc", "#33262a", "#75636a", "#9c3a55", "#ffffff", "#33262a", "#fbf6f3"], ["Lora", "DM Sans"], { size: 17, radius: 40, extra: { rose: "#e3b0b4", sage: "#b3c4b1", sand: "#ddcbb8" } }),
    look: { weight: 500, label: "plain", move: "blur", picture: "drift", button: 99, corner: 40, tones: ["swatch:rose", "swatch:sage", "swatch:sand"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Patch", "/patch"], ["Doctors", "/doctors"], ["Help", "/help"]], ["Get yours", "/order"], { outline: true }),
    footer: () => foot.desk("A small patch that listens to your heart.", [["Softbeat", "[The patch](/patch)\n[For doctors](/doctors)"], ["Help", "[Questions](/help)\n[Order](/order)"]], "© Softbeat. In an emergency, call your local number.", { bg: "swatch:sage" }),
    pages: [
      ["Home", "/", () => [
        hero.quote({ l: "Softbeat heart patch", h: "I forgot I was wearing it. Then it found what three visits hadn't.", who: "Irena, 58, back to hiking", t: "A soft patch you wear for fourteen days. It listens to every beat, and a doctor reads it.", b: ["How it works", "/patch"], b2: ["For doctors", "/doctors"], pics: ["Woman tying hiking boots, patch just visible"], max: 60 }),
        part.stats([["14 days", "of listening"], ["1.4 M", "beats, on average"], ["48 h", "until a doctor writes"]]),
        part.split({ l: "The patch", h: "Lighter than\na coin", t: "Shower with it, sleep with it, argue with it on. It doesn't blink or beep.", b: ["See the patch", "/patch"], pic: "Small soft patch in an open hand", bg: "theme:surface" }),
        part.steps({ h: "Two weeks,\nfour steps", items: [["Order", "Or ask your doctor."], ["Stick it on", "Left side, two fingers down."], ["Live", "Really, that's the step."], ["Post it back", "A doctor writes within 48 hours."]] }),
      ]],
      ["Patch", "/patch", () => [intro.picture("Patch", "It listens,\nyou live", "Made in Brno, tested in four hospitals.", "Patch on a linen cloth"), part.specs({ h: "Details", items: [["Weight", "6 grams"], ["Water", "Showers yes, diving no"], ["Skin", "Tested on sensitive skin"], ["Data", "Encrypted, deleted when you say so"]] })]],
      ["Doctors", "/doctors", () => [intro.beside("Doctors", "Two pages,\nnot two\nhundred", "A clear summary first. Every beat behind it, if you want it."), part.columns({ items: [["Order", "A box of ten for the practice."], ["Read", "Works in your usual system."], ["Ask", "A cardiologist on the phone, weekdays."]], numbers: true }), part.quote({ h: "“It's the first report I've read without my glasses.”", who: "Family doctor, Olomouc", max: 64 })]],
      ["Help", "/help", () => [part.faq({ l: "Help", h: "Please ask", items: [["Is this for emergencies?", "No. If you have chest pain, call your emergency number now."], ["Does it hurt to take off?", "Less than a plaster. Warm water helps."], ["Who sees my data?", "You and the doctor who reads it."], ["What if they find something?", "They call you. In person, not by app."]], b: ["Write to a nurse", `mailto:${MAIL}`] })]],
      ["Order", "/order", () => [part.buy({ l: "Softbeat", h: "Fourteen\nquiet days", price: "€129", t: "The patch, the return box and a doctor's letter. Some insurers pay for it. We'll help you ask.", b: ["Order by email", `mailto:${MAIL}`], pics: ["Patch in its paper box", "Patch on a shoulder", "Return envelope"], details: [["Delivery", "Two days"], ["Letter", "Within 48 hours of its return"], ["Not for", "Children under 12, or emergencies"]] })]],
    ],
  }),
);

const itsupport = template(
  {
    id: "it-support",
    name: "Turn It Off",
    kind: "IT support",
    hint: "Loud blue panel, three tilted pictures and dry jokes for the local computer helpers.",
    theme: palette("Turn It Off", ["#fbfaf5", "#ece8d8", "#14183a", "#565a78", "#2a35c9", "#ffffff", "#14183a", "#fbfaf5"], ["Bricolage Grotesque", "Inter"], { size: 17, radius: 10, extra: { blue: "#8f9bff", toast: "#e8c07d", mint: "#a5dcbc" } }),
    look: { weight: 800, label: "tag", move: "slide", picture: "tone", button: 10, corner: 10, tones: ["swatch:toast", "swatch:mint", "swatch:blue"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Hours", "Mon to Fri, 7:30 to 18:00"], ["Call", PHONE]], [["Fixes", "/fixes"], ["Plans", "/plans"], ["About", "/about"]], ["Help me", "/help"], { bg: "theme:dark" }),
    footer: () => foot.giant("And on", [["Office", "Kaai 14\nAntwerp"], ["Call", PHONE], ["Write", MAIL]], "© Turn It Off", { bg: "swatch:toast" }),
    pages: [
      ["Home", "/", () => [
        hero.panel({ l: "IT support for small offices", h: "Have you\ntried\ncalling us?", t: "A person picks up. In Antwerp, within four rings, without a menu or a ticket number.", b: ["Help me", "/help"], b2: ["See plans", "/plans"], panel: "theme:accent", pics: ["Printer with a sad face drawn on it", "Hand unplugging a cable", "Technician under a desk, thumbs up"] }),
        part.stats([["4 rings", "until we pick up"], ["71%", "fixed on the phone"], ["1", "printer thrown out of a window"]]),
        part.cards({ h: "This week's\nhits", items: [["No. 1", "'It's slow'", "Forty-one open tabs. We closed forty."], ["No. 2", "'The wifi's gone'", "So was the box. Someone needed the plug."], ["No. 3", "'I clicked it'", "Good that you called. Really."]], fills: ["swatch:mint", "swatch:blue", "swatch:toast"], tall: 5 }),
        part.quote({ h: "“They don't sigh. I've listened for it.”", who: "Reception, law office", max: 80 }),
      ]],
      ["Fixes", "/fixes", () => [intro.plain("Fixes", "What we do", "Everything with a plug, and most things without."), part.listing({ items: [["New office", "Cables, wifi, laptops, all working before the plants arrive.", "From €1,200", ["Ask", "/help"]], ["Rescue", "Lost files, broken laptops, coffee.", "€85 an hour", ["Ask", "/help"]], ["Safety check", "We try to get in. Then we close the window we used.", "€390", ["Ask", "/help"]]] })]],
      ["Plans", "/plans", () => [intro.center("Plans", "Per desk,\nper month", "No desk, no price."), part.tiers({ items: [["On call", "€0", "a month", ["€85 an hour", "Same day"]], ["Covered", "€29", "a desk", ["All calls", "All updates", "Backups that we actually test"], true], ["Looked after", "€49", "a desk", ["Someone visits each week", "New laptops included"]]], b: ["Help me", "/help"] })]],
      ["About", "/about", () => [intro.beside("About", "Seven people,\nno robots", "We've been under your desks since 2004."), part.team({ items: [["An", "Phone, patience"], ["Yusuf", "Networks"], ["Pieter", "Cables, cake"], ["Lore", "Security"]] })]],
      ["Help", "/help", () => [part.contact({ l: "Help", h: "What's it\ndoing?", t: "Or not doing. Call for quick things. Write for the ones with a story.", b: ["Write to An", `mailto:${MAIL}`], cols: [["Call", PHONE], ["Hours", "Mon to Fri\n7:30 to 18:00"], ["Office", "Kaai 14\nAntwerp"]], pic: "Telephone handset off the hook" })]],
    ],
  }),
);

/** 21 technology templates; each opens with a different first screen. */
export const TEMPLATES: SiteTemplate[] = [saas, notes, apiplatform, bankapp, security, calendar, projecttool, smarthome, scooter, robotics, hosting, aihelp, chip, devstudio, greentech, space, photoapp, datatool, learning, healthtech, itsupport];
