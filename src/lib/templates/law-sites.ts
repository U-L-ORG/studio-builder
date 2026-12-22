import { palette, template } from "./design";
import type { SiteTemplate } from "./kit";
import { law } from "./law";

const MAIL = "hello@example.com";
const PHONE = "+00 000 000 000";
const NOTE = "This website is general information, not legal advice.";

const family = template(
  {
    id: "family-law",
    name: "Hart & Vale",
    kind: "Family law",
    hint: "Warm linen and forest green, a tall picture and gentle words for a hard moment.",
    theme: palette("Hart & Vale", ["#f8f4ec", "#ece4d5", "#26302b", "#5f6a62", "#2f5a48", "#ffffff", "#1f3a30", "#f4efe2"], ["Lora", "Figtree"], { size: 17, radius: 16, extra: { linen: "#e2cfb6", fern: "#a9bfa9", rose: "#d9b0a0" } }),
    look: { weight: 500, label: "plain", move: "fade", picture: "drift", button: 99, tones: ["swatch:linen", "swatch:fern", "swatch:rose"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["How we help", "/services"], ["People", "/people"], ["Costs", "/costs"]], ["Talk to us", "/contact"], { pin: true }),
    footer: () => foot.desk("Family solicitors in Bath. We answer the phone ourselves.", [["Help", "[How we help](/services)\n[Costs](/costs)"], ["Us", "[People](/people)\n[Contact](/contact)"]], NOTE, { bg: "theme:surface" }),
    pages: [
      ["Home", "/", () => [
        hero.split({ l: "Family law", h: "It gets\nlighter\nfrom here", t: "Separation, children, money and home. We help families through the worst year with as little damage as possible.", b: ["Talk to us", "/contact"], b2: ["How we help", "/services"], pics: ["Two people walking on a quiet path, seen from behind"], flip: true, height: 11 }),
        part.rows({ h: "Where are you now?", items: [["Thinking about it", "What would happen, and what it costs", "Start here"], ["We've agreed", "Put it in writing, properly", "Next step"], ["We can't agree", "Mediation first, court last", "Your options"]], href: "/services" }),
        part.statement({ l: "How we work", h: "We won't write angry letters for you. They feel good for a day and cost you for years.", bg: "swatch:linen", max: 54 }),
        part.split({ l: "Children", h: "Two homes,\none childhood", t: "We draw up arrangements that a seven-year-old can understand: who picks up, who cooks, whose turn it is for birthdays. Judges like them too.", list: ["Parenting plans", "Holidays and moving away", "Grandparents' contact"], pic: "Child's drawing on a fridge door" }),
        part.quote({ h: "“She told me which fights weren't worth it. That was the best advice I paid for.”", who: "Former client", bg: "theme:accent" }),
      ]],
      ["How we help", "/services", () => [intro.plain("How we help", "One thing\nat a time", "Most cases are a mix of these. We'll sort out what needs doing first."), part.cards({ items: [["Divorce", "Ending a marriage", "The application, the money and the date it's over."], ["Children", "Living arrangements", "Plans that survive the school run."], ["Property", "The house", "Sell, keep or buy out, with the tax explained."], ["Before", "Prenuptials", "Unromantic for one evening, useful for ever."], ["Safety", "Urgent protection", "Same-day applications. Call us, don't write."], ["Together", "Adoption", "The nicest part of our job."]], fills: ["theme:surface", "swatch:fern", "swatch:linen"] }), part.nudge({ h: "Not sure which\none is yours?", t: "Tell us in your own words. The first half hour is free.", b: ["Talk to us", "/contact"] })]],
      ["People", "/people", () => [intro.center("People", "Five solicitors,\none kettle", "You'll have the same person from the first call to the last signature."), part.team({ items: [["Eleanor Hart", "Partner, children"], ["James Vale", "Partner, finances"], ["Priya Nair", "Mediation"], ["Tom Weir", "Divorce, pensions"]] })]],
      ["Costs", "/costs", () => [intro.beside("Costs", "Fixed where\nwe can", "You'll know the price before we start, and we tell you if anything changes."), part.prices({ h: "Typical fees", groups: [["Fixed", [["First half hour", "Free", ""], ["Divorce, agreed", "£950", "Plus the court fee"], ["Parenting plan", "£600", ""]]], ["By the hour", [["Partner", "£240", ""], ["Solicitor", "£180", ""], ["Mediation", "£150", "For each person"]]]] }), part.faq({ h: "Money\nquestions", items: [["Can I pay monthly?", "Yes, most people do."], ["Who pays if we go to court?", "Usually each side pays its own. That's a good reason not to go."], ["Can you help with legal aid?", "We'll tell you in the first call if you might qualify, and who to see."]], bg: "theme:surface" })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Say hello.\nNo rush.", t: "Write as much or as little as you like. Tell us if it's not safe to call you back.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Queen Square 12\nBath"], ["Hours", "Mon to Fri\n9 to 18"], ["Call", PHONE]], pic: "Front door with brass sign and lavender" })]],
    ],
  }),
);

const defence = template(
  {
    id: "criminal-defence",
    name: "Kessler Defence",
    kind: "Criminal defence",
    hint: "Near-black with a moving spotlight and one line that says it all. Phone number everywhere.",
    theme: palette("Kessler Defence", ["#101113", "#1d1f23", "#f1f0ec", "#a7a8aa", "#e8c547", "#101113", "#08090a", "#f1f0ec"], ["Archivo", "Archivo"], { size: 17, extra: { steel: "#3a3f47", paper: "#d6d3c9" } }),
    look: { weight: 700, label: "mono", move: "rise", picture: "tone", headline: "typewriter", tones: ["swatch:steel", "theme:surface", "swatch:paper"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => [nav.notice(`Arrested or called in? Day and night: **${PHONE}**`, "theme:accent"), nav.bar([["Cases", "/cases"], ["What to do now", "/now"], ["The lawyers", "/lawyers"]], ["Call us", "/now"])],
    footer: () => foot.giant("Say nothing.", [["Day and night", PHONE], ["Office", "Gerichtsstraße 7\nBerlin"], ["Write", MAIL]], NOTE),
    pages: [
      ["Home", "/", () => [
        hero.words({ l: "Criminal defence, day and night", h: "Say nothing.\nCall us.", t: "You have the right to remain silent and the right to a lawyer. Use both, in that order.", b: ["What to do now", "/now"], b2: ["Our cases", "/cases"], fx: { bg: { id: "spotlight" } } }),
        part.steps({ h: "The first hour", items: [["Stay calm", "Be polite. Give your name and address, nothing else."], ["Ask for us", "Say you want your lawyer. Then stop talking."], ["Sign nothing", "Not even something that looks harmless."], ["We arrive", "Usually within ninety minutes in the city."]] }),
        part.split({ l: "Who we defend", h: "Anyone.\nThat's the point.", t: "Bank managers, students, bouncers, mothers. Defence isn't a reward for being innocent, it's what makes a trial fair.", pic: "Empty courtroom bench, single light", edge: true, bg: "theme:surface", b: ["Meet the lawyers", "/lawyers"] }),
        part.stats([["31", "years in criminal courts"], ["90 min", "to any station in the city"], ["24/7", "a lawyer picks up"]]),
        part.quote({ h: "“At three in the morning I had one phone call and one number in my head.”", who: "Client, charges dropped" }),
      ]],
      ["What to do now", "/now", () => [intro.plain("What to do now", "Right now", "Find your situation and do only what it says."), part.faq({ h: "Your\nsituation", items: [["The police are at my door", "Ask for the warrant and read it. Don't resist, don't help and don't explain. Call us."], ["I got a summons", "Don't go alone. In most cases you don't have to go at all."], ["Someone I love was arrested", "Call us with their full name and date of birth. We'll find them."], ["I've already talked", "It happens. Stop now, and tell us exactly what you said."]], bg: "theme:surface" }), part.invite({ h: PHONE, t: "A lawyer answers, not a call centre.", b: ["Write instead", `mailto:${MAIL}`], bg: "theme:accent" })]],
      ["Cases", "/cases", () => [intro.beside("Cases", "What we do", "Every matter is confidential. These are the areas, not the names."), part.columns({ items: [["Violence", "Assault, robbery, homicide."], ["Money", "Fraud, tax, insolvency offences."], ["Drugs", "From a festival bag to a container."]] }), part.columns({ items: [["Traffic", "Accidents, licence, alcohol."], ["Online", "Data, threats, investigations of devices."], ["Youth", "Under 21, where the law is different."]] }), part.wide("Court corridor with long shadows", 8)]],
      ["The lawyers", "/lawyers", () => [intro.plain("The lawyers", "Three of us", "Small on purpose. The person you meet is the person who stands up in court."), part.team({ items: [["Ruth Kessler", "Founder, homicide and fraud"], ["Anton Weiss", "Drugs, appeals"], ["Selin Arslan", "Youth and online cases"]], cols: 3, tall: 6 })]],
    ],
  }),
);

const corporate = template(
  {
    id: "corporate-law",
    name: "Aldane",
    kind: "Corporate and M&A",
    hint: "International and exact: navy, a column of figures and deals in rows.",
    theme: palette("Aldane", ["#ffffff", "#eef1f5", "#0d1b33", "#56627a", "#1d4ed8", "#ffffff", "#0d1b33", "#f2f5fa"], ["Epilogue", "Inter"], { extra: { slate: "#b8c4d6", dawn: "#dfe6f0", copper: "#b5714a" } }),
    look: { weight: 500, label: "caps", move: "rise", picture: "slowzoom", tones: ["swatch:slate", "swatch:dawn", "swatch:copper"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Expertise", "/expertise"], ["Deals", "/deals"], ["Partners", "/partners"], ["Careers", "/careers"]], ["Contact", `mailto:${MAIL}`], { outline: true, pin: true }),
    footer: () => foot.invite("Bring us the\ndifficult one.", ["Contact a partner", `mailto:${MAIL}`], [["Zurich", `Talstrasse 40\n${PHONE}`], ["Vienna", `Parkring 12\n${PHONE}`], ["Belgrade", `Knez Mihailova 30\n${PHONE}`]], NOTE),
    pages: [
      ["Home", "/", () => [
        hero.facts({ l: "Corporate law", h: "Deals that\nstay done", t: "We advise founders, funds and boards on the transactions they will be judged by.", b: ["See recent deals", "/deals"], facts: [["€9.4 bn", "in deals since 2015"], ["3", "offices, one team"], ["62", "lawyers"], ["14", "languages"]], pics: ["Glass facade at blue hour", "Two people signing at a long table"] }),
        part.rows({ l: "Expertise", h: "What we're known for", items: [["Mergers", "Buying, selling and joining companies", "Read"], ["Private equity", "Funds, buyouts and exits", "Read"], ["Capital markets", "Listings and bonds", "Read"], ["Disputes", "When a deal goes wrong", "Read"]], href: "/expertise" }),
        part.cards({ l: "Recent deals", h: "This quarter", items: [["Energy", "€420 m sale of a wind portfolio", "For the seller, eleven jurisdictions, nine weeks."], ["Food", "Merger of two family dairies", "For both families, who still have lunch together."], ["Software", "€60 m growth round", "For the founders, who kept control."]], go: ["All deals →", "/deals"], bg: "theme:surface", fills: ["theme:background"] }),
        part.split({ l: "How we staff", h: "Partners do\nthe work", t: "Two partners and two associates per deal, from the first call to closing. You'll never be handed to someone you haven't met.", pic: "Four lawyers around a whiteboard", b: ["Meet the partners", "/partners"], bg: "theme:dark", edge: true, flip: true }),
      ]],
      ["Expertise", "/expertise", () => [intro.plain("Expertise", "Four things,\nvery well", "We send everything else to people who do that very well."), part.timeline({ h: "A deal,\nweek by week", items: [["Week 1", "Structure", "Tax, risk and the shape of the thing on one page."], ["Weeks 2 to 5", "Due diligence", "A report you can read in twenty minutes, with the red flags on top."], ["Weeks 6 to 8", "Negotiation", "We fight about what matters and give way on what doesn't."], ["Week 9", "Closing", "Signatures, transfer, one good dinner."]] }), part.tabs({ h: "Practice areas", items: [["Mergers", "Share and asset deals, carve-outs, joint ventures and merger control filings across Europe."], ["Private equity", "Fund formation, buyouts, management packages and exits."], ["Capital markets", "Listings, bonds, prospectuses and life after the listing."], ["Disputes", "Warranty claims, shareholder conflicts and arbitration."]], bg: "theme:surface" })]],
      ["Deals", "/deals", () => [intro.beside("Deals", "Selected\nwork", "Published with our clients' permission."), part.specs({ h: "2026", items: [["€420 m", "Sale of a wind portfolio, for the seller"], ["€180 m", "Bond issue of a logistics group"], ["€95 m", "Buyout of a dental chain, for the fund"], ["€60 m", "Growth round of a software company"], ["Undisclosed", "Merger of two family dairies"]] }), part.specs({ h: "2025", items: [["€1.1 bn", "Listing of an energy supplier"], ["€310 m", "Joint venture in rail freight"], ["€44 m", "Sale of a publishing house"]], bg: "theme:surface" })]],
      ["Partners", "/partners", () => [intro.plain("Partners", "Who picks up", "Direct numbers are on every page they send you."), part.team({ items: [["Dr Helena Aldane", "Mergers, Zurich"], ["Marc Oberlin", "Private equity, Zurich"], ["Katharina Moser", "Capital markets, Vienna"], ["Vuk Jovanović", "Disputes, Belgrade"]] })]],
      ["Careers", "/careers", () => [intro.picture("Careers", "Home by\nseven, mostly", "We hire a few people a year and keep them. The hours are long before a closing and normal after it.", "Young lawyers on a terrace with coffee"), part.listing({ items: [["Associate, M&A", "Two to four years of experience, fluent German and English.", "Zurich", ["Apply", `mailto:${MAIL}`]], ["Trainee", "Eighteen months, three teams, a mentor who answers.", "Vienna", ["Apply", `mailto:${MAIL}`]]] })]],
    ],
  }),
);

const immigration = template(
  {
    id: "immigration-law",
    name: "Landing",
    kind: "Immigration law",
    hint: "Passport-stamp colours and a headline that steps forward, with every visa explained plainly.",
    theme: palette("Landing", ["#fbf8f1", "#efe8d8", "#1d2b4f", "#5a6484", "#b2392b", "#ffffff", "#1d2b4f", "#fbf5e6"], ["Bricolage Grotesque", "Work Sans"], { size: 17, radius: 10, extra: { stamp: "#a8c3bd", visa: "#f0c987", sky: "#bccfe6" } }),
    look: { weight: 600, label: "tag", move: "slide", picture: "unzoom", tones: ["swatch:sky", "swatch:visa", "swatch:stamp"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Call us", PHONE], ["We speak", "EN, FR, AR, SR"]], [["Visas", "/visas"], ["How it goes", "/process"], ["Fees", "/fees"], ["Contact", "/contact"]], ["Check my case", "/contact"]),
    footer: () => foot.giant("Welcome", [["Office", "Rue de la Gare 18\nBrussels"], ["Hours", "Mon to Fri 9 to 18\nSat 10 to 13"], ["Write", MAIL]], NOTE, { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Immigration lawyers", h: "Come here,\nstay here,\nbelong here", t: "Work visas, family reunion and citizenship, explained in a language you dream in.", b: ["Check my case", "/contact"], pics: ["Family with suitcases in a bright arrivals hall", "Stamped passport page"] }),
        part.cards({ h: "What brings you here?", items: [["Work", "I have a job offer", "Single permit, blue card or self-employed."], ["Family", "My people are here", "Partners, children, parents."], ["Study", "I've been accepted", "And what happens after you graduate."], ["Stay", "I want a passport", "Citizenship after five years, or sooner."]], cols: 4, fills: ["swatch:sky", "swatch:visa", "swatch:stamp", "theme:accent"], go: ["All visas →", "/visas"], tall: 4 }),
        part.stats([["4,300", "people we've helped stay"], ["11", "languages in the office"], ["96%", "of our applications approved"]]),
        part.split({ l: "Refused?", h: "A no isn't\nalways a no", t: "You usually have thirty days to appeal. Send us the letter today, even a photo of it, and we'll tell you whether it's worth fighting.", b: ["Send the letter", `mailto:${MAIL}`], pic: "Hands holding an official letter", bg: "theme:surface", flip: true }),
        part.quotes({ items: [["My daughter started school the week my wife's visa came.", "Karim, engineer"], ["They told me honestly to wait one year. They were right.", "Milica, nurse"], ["I cried at the town hall. So did my lawyer.", "Joy, now Belgian"]] }),
      ]],
      ["Visas", "/visas", () => [intro.plain("Visas", "Which one\nis mine?", "The four most common ones. There are about thirty more, and we know them all."), part.listing({ items: [["Single permit", "For a job with an employer who's ready to sponsor you.", "Up to 3 years", ["Ask us", "/contact"]], ["Blue card", "For degrees and salaries above the threshold. Easier for families.", "Up to 4 years", ["Ask us", "/contact"]], ["Family reunion", "Partners, children under 18 and sometimes parents.", "5 years", ["Ask us", "/contact"]], ["Citizenship", "After five years of legal stay, with language and work.", "For life", ["Ask us", "/contact"]]] })]],
      ["How it goes", "/process", () => [intro.center("How it goes", "Four steps,\nno surprises", "You get a message each time something moves, and also when nothing does."), part.steps({ h: "The way there", items: [["We listen", "Thirty minutes, with an interpreter if you like."], ["We collect", "One list of documents. Not three."], ["We file", "And check that they really received it."], ["You arrive", "We help with the town hall too."]] }), part.faq({ h: "People ask", items: [["How long does it take?", "Between two and nine months. We'll give you a realistic date."], ["Can I travel while I wait?", "Sometimes. Ask before you book."], ["Can I work while I wait?", "It depends on the permit. Never guess this one."]], bg: "swatch:sky" })]],
      ["Fees", "/fees", () => [intro.beside("Fees", "One price\nper case", "Government fees are separate, and we list them for you."), part.tiers({ items: [["Check", "€60", "30 minutes", ["Your options", "In writing", "Counts towards your case"]], ["Application", "€1,100", "per person", ["Documents and filing", "All contact with the office", "Until the decision"], true], ["Appeal", "€1,600", "per case", ["Review in two days", "Court included"]]], b: ["Start", "/contact"] })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Tell us where\nyou're from", t: "And where you'd like to be. Write in any language you like.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Rue de la Gare 18\nBrussels"], ["Phone", `${PHONE}\nAlso WhatsApp`], ["Bring", "Passport\nAny letters"]], pic: "Waiting room with plants and a world map" })]],
    ],
  }),
);

const employment = template(
  {
    id: "employment-law",
    name: "Fairday",
    kind: "Employment law",
    hint: "Friendly tiles in tangerine and ink, for employees who've had enough.",
    theme: palette("Fairday", ["#fffaf3", "#ffecd6", "#28201c", "#6d5e56", "#bf4410", "#ffffff", "#28201c", "#fff4e6"], ["Outfit", "Outfit"], { size: 18, radius: 28, extra: { tangerine: "#ffb273", mint: "#bfe0cf", lilac: "#d5cdf0" } }),
    look: { weight: 600, label: "dot", move: "rise", picture: "unzoom", button: 99, corner: 28, tones: ["swatch:tangerine", "swatch:lilac", "swatch:mint"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Problems", "/problems"], ["For employers", "/employers"], ["Prices", "/prices"]], ["Free first check", `mailto:${MAIL}`]),
    footer: () => foot.invite("Bad day\nat work?", ["Free first check", `mailto:${MAIL}`], [["Where", "Online, and in Leeds\nWhitehall Road 5"], ["When", "Mon to Fri, 8 to 20"], ["Call", PHONE]], NOTE, { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.bento({ l: "Employment lawyers", h: "They can't\njust do that.\nProbably.", t: "Sacked, underpaid or pushed out? Send us your contract and we'll tell you where you stand by tomorrow.", b: ["Free first check", `mailto:${MAIL}`], fact: ["3 weeks", "is often all you have to object. Don't wait."], note: ["Win or lose, you know the price", "Fixed fees, written down before we begin."], pics: ["Person leaving an office with a box and a plant", "Contract with highlighter marks", "Coffee cup on a messy desk"], tiles: ["swatch:tangerine", "swatch:mint", "theme:dark"] }),
        part.cards({ h: "What happened?", items: [["Fired", "I've been dismissed", "Notice, reasons and severance."], ["Paid", "They owe me money", "Overtime, bonus, holidays."], ["Treated", "It's become unbearable", "Bullying, harassment, burnout."], ["Leaving", "I got an agreement", "Read it with us before you sign."]], cols: 2, fills: ["theme:surface", "swatch:lilac", "swatch:mint", "swatch:tangerine"], go: ["More problems →", "/problems"] }),
        part.stats([["€11,400", "the average extra severance we get"], ["7 of 10", "cases settle without court"], ["1 day", "to your first answer"]]),
        part.quotes({ h: "Monday is better now", items: [["They offered two months. Fairday got me seven, and a decent reference.", "Louise, designer"], ["Turns out 'everyone does unpaid overtime' isn't a law.", "Ben, chef"], ["They told me I had no case and didn't charge me. I respect that.", "Ade, driver"]], fills: ["swatch:lilac", "theme:surface", "swatch:mint"] }),
        part.join({ h: "Dismissed this week?", t: "Get our one-page checklist: what to say, what to sign and what to keep.", b: "Send me the list", bg: "theme:surface" }),
      ]],
      ["Problems", "/problems", () => [intro.center("Problems", "You're not the\nonly one", "These come up every week."), part.faq({ h: "Pick yours", center: true, items: [["I was dismissed without a reason", "In many cases they must give one. The deadline to object is short, so send us the letter today."], ["My boss changed my hours", "Your contract decides, not the group chat."], ["I'm being bullied", "Write down dates and names. We'll help you choose between staying, complaining and leaving well."], ["They want me to sign something", "You're allowed to say 'I'll read it at home'. Then send it to us."], ["I'm pregnant and suddenly 'not a fit'", "Call us. This is one of the strongest protections there is."]] }), part.nudge({ h: "Something\nelse?", t: "Tell us in three sentences. We'll answer by tomorrow.", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:lilac" })]],
      ["For employers", "/employers", () => [intro.picture("For employers", "Do it right,\nsleep well", "We also advise small companies that want to treat people properly and stay out of court.", "Small team in a bright workshop"), part.columns({ items: [["Contracts", "Short, fair, readable."], ["Difficult talks", "We prepare you, and sit next to you if you like."], ["Restructuring", "With numbers, notice and decency."]], numbers: true })]],
      ["Prices", "/prices", () => [intro.plain("Prices", "No clock\nrunning", "We don't bill by the minute. You can call us with a small question."), part.tiers({ items: [["First check", "Free", "within one day", ["Where you stand", "What it's worth"]], ["Agreement", "£390", "fixed", ["We read it", "We negotiate it", "You sign it"], true], ["Tribunal", "£1,900", "fixed, per level", ["Everything until judgment", "Many insurances pay"]]], b: ["Get started", `mailto:${MAIL}`] })]],
    ],
  }),
);

const patents = template(
  {
    id: "ip-law",
    name: "Claim One",
    kind: "Patents and trademarks",
    hint: "Blueprint blue with a moving grid, drawings and mono type for inventors.",
    theme: palette("Claim One", ["#f2f6fb", "#dfe8f4", "#0f2747", "#4b6080", "#0f55c9", "#ffffff", "#0b2f6b", "#eaf2ff"], ["Space Grotesk", "Inter"], { extra: { blueprint: "#9dbbe6", signal: "#ffd84a", vellum: "#e9e4d2" } }),
    look: { weight: 500, label: "mono", move: "fade", picture: "wipe", tones: ["swatch:blueprint", "swatch:vellum", "swatch:signal"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Patent and trademark\nattorneys, Munich", [["Protect", "/protect"], ["Cases", "/cases"], ["Costs", "/costs"]]),
    footer: () => foot.desk("Engineers who became lawyers. We speak both languages.", [["Site", "[Protect](/protect)\n[Costs](/costs)"], ["Contact", `${MAIL}\n${PHONE}`]], NOTE, { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.ticker({ l: "Fig. 1", h: "You thought\nof it first", t: "We make that official. Patents, trademarks and designs for people who build things.", b: ["Protect an idea", "/protect"], b2: ["What it costs", "/costs"], words: ["Patents", "Trademarks", "Designs", "Licences"], size: 130, pics: ["Exploded drawing of a small machine", "Prototype on a workbench with calipers", "Registered seal, close"], fx: { bg: { id: "lines", amount: 40 } } }),
        part.columns({ numbers: true, items: [["Is it new?", "We search 140 million documents, so you don't build on somebody else's land."], ["Can it be protected?", "Sometimes a patent, sometimes only a very good secret."], ["Is it worth it?", "If the answer is no, we'll say so."]] }),
        part.split({ l: "Fig. 2", h: "Drawn by people\nwho can build it", t: "Nine attorneys, all of them trained as engineers, chemists or programmers first. You can explain your gearbox once.", list: ["Mechanics and robotics", "Chemistry and materials", "Software and electronics"], pic: "Attorney sketching a gear at a drawing board", bg: "swatch:vellum" }),
        part.quote({ h: "“A competitor copied us in March. By May, they had stopped.”", who: "Founder, bicycle parts" }),
        part.nudge({ h: "Don't post it\nonline yet", t: "Publishing first can cost you the patent. Talk to us before the launch.", b: ["Talk to an attorney", `mailto:${MAIL}`], bg: "swatch:signal" }),
      ]],
      ["Protect", "/protect", () => [intro.beside("Protect", "What do\nyou have?", "Choose the nearest. We'll correct you if needed."), part.tabs({ h: "Kinds of protection", items: [["An invention", "A **patent** protects how something works, for up to twenty years.\nIt must be new, and it must not be obvious."], ["A name or logo", "A **trademark** protects how customers recognise you.\nTen years, renewable for ever."], ["A shape", "A **design** protects how something looks.\nFast, cheap and often forgotten."], ["A recipe", "A **trade secret** lasts as long as you keep it.\nWe write the agreements that help you keep it."]] }), part.timeline({ h: "From sketch\nto grant", items: [["Month 1", "Search", "What exists already, in a report you can read."], ["Month 2", "File", "From this day on, it's yours to defend."], ["Year 1", "Go abroad", "Choose the countries that matter."], ["Years 2 to 4", "Grant", "We argue with the examiner. You build the company."]], bg: "theme:surface" })]],
      ["Cases", "/cases", () => [intro.plain("Cases", "Things we've\nprotected", "Shown with permission, now that they're public."), part.stagger({ items: [["Folding helmet", "Patent, 31 countries"], ["Oat foam", "Process patent"], ["Quiet drone", "Design and patent"], ["A yellow stripe", "Trademark, after four years"]] })]],
      ["Costs", "/costs", () => [intro.plain("Costs", "Plan it like\na product", "Protection costs money for years, so we draw you the whole curve on day one."), part.prices({ h: "Typical, with official fees", groups: [["Trademarks", [["National", "€690", "One class"], ["European Union", "€1,650", "One class"]]], ["Patents", [["Search", "€900", "Report in two weeks"], ["First filing", "€4,800", "Text and drawings"], ["European grant", "€14,000", "Over about four years"]]]] })]],
    ],
  }),
);

const notary = template(
  {
    id: "notary",
    name: "Notariat Lindner",
    kind: "Notary",
    hint: "Ivory and seal red with an appointment card and a list of what to bring.",
    theme: palette("Notariat Lindner", ["#fbf9f3", "#f0ebdd", "#2a2522", "#6a615a", "#8a2318", "#ffffff", "#2a2522", "#f8f1e2"], ["Spectral", "IBM Plex Sans"], { size: 17, extra: { seal: "#c9553f", parchment: "#e6dabd", ink: "#46505a" } }),
    look: { weight: 500, label: "caps", move: "fade", picture: "drift", tones: ["swatch:parchment", "swatch:ink", "swatch:seal"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Services", "/services"], ["What to bring", "/bring"], ["Fees", "/fees"], ["Visit", "/visit"]], { size: 52 }),
    footer: () => foot.small([["Services", "/services"], ["What to bring", "/bring"], ["Visit", "/visit"]], "© Notariat Lindner. Bound by professional secrecy.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.booking({ l: "Civil-law notary", h: "Signed, sealed,\nunderstood", t: "House purchases, companies, wills and marriages. We read every line aloud, and then we explain it.", b: ["What we do", "/services"], card: { title: "When", lines: [["This week", "Wed and Thu afternoon"], ["Signatures only", "Without an appointment, 9 to 11"], ["Languages", "German, English, Italian"]], b: ["Ask for a date", `mailto:${MAIL}`] }, pics: ["Wood-panelled room with a long table and a seal press"] }),
        part.rows({ h: "I'd like to", items: [["Buy a home", "Contract, land register, handover", "Prepare"], ["Found a company", "In five working days", "Prepare"], ["Write a will", "Short, clear, kept safe", "Prepare"], ["Certify a copy", "Five minutes, no appointment", "Prepare"]], href: "/bring" }),
        part.manifesto({ h: "A notary belongs to neither side. We are there so that both can sleep afterwards.", bg: "swatch:parchment", max: 60 }),
        part.stats([["1,900", "documents a year"], ["3", "generations"], ["5 min", "for a certified signature"]]),
      ]],
      ["Services", "/services", () => [intro.center("Services", "Papers that\nmatter", "Life has about ten of them. We do them all."), part.cards({ items: [["Property", "Buying and selling", "We check the register, hold the money and hand over the keys on paper."], ["Company", "Founding and changing", "Articles, shares and filings, all in one meeting."], ["Family", "Marriage contracts", "Made in good times, for all times."], ["Inheritance", "Wills and estates", "Kept in the central register, found when needed."], ["Care", "Powers of attorney", "Decide who decides, while you still can."], ["Copies", "Certifications", "Bring the original and an ID."]], border: true })]],
      ["What to bring", "/bring", () => [intro.beside("Checklist", "What to\nbring", "Forgotten papers are the main reason for a second visit. Here's the list."), part.specs({ h: "Always", items: [["Identity", "Passport or ID card, valid"], ["Tax number", "For everyone who signs"], ["Interpreter", "If someone doesn't speak German, tell us before"]] }), part.specs({ h: "For a home", items: [["Bank", "Financing confirmation"], ["Seller", "Energy certificate, land register extract"], ["Building", "Minutes of the last three owners' meetings"]], bg: "theme:surface" }), part.specs({ h: "For a company", items: [["Name", "Two alternatives, in case yours is taken"], ["Purpose", "One sentence about what you do"], ["Shares", "Who gets how many"]] })]],
      ["Fees", "/fees", () => [intro.plain("Fees", "Set by law", "Notary fees are the same everywhere and depend on the value. Advice is included."), part.prices({ h: "Examples", groups: [["Property", [["Home for €300,000", "€2,900", "About, all included"], ["Mortgage", "€650", "For €200,000"]]], ["Other", [["Company, one owner", "€420", ""], ["Simple will", "€180", ""], ["Signature", "€25", ""]]]] }), part.faq({ h: "Good to\nknow", items: [["Who pays, buyer or seller?", "Usually the buyer. You can agree otherwise."], ["Is the first talk free?", "Yes, if we then draw up the document."]], bg: "theme:surface" })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "Above the\npharmacy", address: "Maria-Theresien-Straße, Innsbruck, Austria", t: "First floor, with a lift. Ring twice, the bell is as old as the house.", b: ["Get directions", "https://maps.google.com"] })]],
    ],
  }),
);

const injury = template(
  {
    id: "injury-law",
    name: "Rosa Delgado Law",
    kind: "Personal injury",
    hint: "A person first: portrait, a promise in her words, and no fee unless you win.",
    theme: palette("Rosa Delgado Law", ["#ffffff", "#f3f0fa", "#231942", "#5f5876", "#5b2bb5", "#ffffff", "#231942", "#f5f0ff"], ["Figtree", "Figtree"], { size: 18, radius: 20, extra: { iris: "#cdbdf2", honey: "#ffd488", blush: "#f6cbd0" } }),
    look: { weight: 700, label: "plain", move: "rise", picture: "slowzoom", button: 99, tones: ["swatch:iris", "swatch:honey", "swatch:blush"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Cases", "/cases"], ["How it works", "/how"], ["About Rosa", "/about"]], ["Free case review", `mailto:${MAIL}`], { pin: true, bg: "swatch:honey" }),
    footer: () => foot.giant("We'll fight.", [["Call", `${PHONE}\nEvery day, 7 to 22`], ["Office", "Alameda Street 900\nSan Antonio"], ["Hablamos español", "Siempre"]], `${NOTE} Past results don't guarantee future ones.`),
    pages: [
      ["Home", "/", () => [
        hero.quote({ l: "Injury lawyer, San Antonio", h: "You get better. I'll deal with the insurance company.", who: "Rosa Delgado, attorney", t: "Car crashes, work accidents and unsafe places. You pay nothing unless we win.", b: ["Free case review", `mailto:${MAIL}`], b2: ["How it works", "/how"], pics: ["Portrait of Rosa in her office, arms crossed, smiling"], max: 68 }),
        part.facts(["No win, no fee", "Home and hospital visits", "English and Spanish", "Call back in one hour"], { bg: "theme:accent" }),
        part.grid({ h: "What happened to you?", items: [["On the road", "Cars, trucks, bikes"], ["At work", "Falls, machines, burns"], ["Somewhere unsafe", "Shops, stairs, dogs"]], cols: 3, go: ["All cases →", "/cases"] }),
        part.split({ l: "First offers", h: "Don't sign\nthat cheque", t: "The first offer usually comes quickly, and it's usually low. Once you sign, it's over. Let me read it first. It costs you nothing.", b: ["Send it to Rosa", `mailto:${MAIL}`], pic: "Cheque and pen on a kitchen table", bg: "swatch:blush" }),
        part.quotes({ h: "Neighbours, now friends", items: [["She came to the hospital. With soup.", "Hector"], ["Insurance said $4,000. Rosa said no. It ended at $61,000.", "Denise"], ["She called every Friday, even when there was no news.", "Mr Tran"]] }),
      ]],
      ["Cases", "/cases", () => [intro.plain("Cases", "If you're hurt,\nit's not small", "Not sure whether it counts? Ask. I'd rather hear about ten bruises than miss one injury."), part.cards({ items: [["Road", "Car and truck crashes", "Even if you were partly at fault."], ["Road", "Bikes and pedestrians", "Drivers' insurance pays more often than you'd think."], ["Work", "Building sites", "And no, they can't fire you for asking."], ["Places", "Falls", "Wet floors, broken stairs, dark car parks."], ["Medical", "Hospital mistakes", "Hard cases. I take a few each year."], ["Family", "Loss of someone", "We go at your pace."]], fills: ["theme:surface", "swatch:honey", "swatch:iris"] })]],
      ["How it works", "/how", () => [intro.center("How it works", "You rest,\nwe work", "Most cases settle in five to nine months without anyone seeing a courtroom."), part.steps({ h: "Step by step", items: [["We talk", "Free, for as long as you need."], ["We collect", "Records, photos, witnesses."], ["We ask", "A number that covers everything, future too."], ["You're paid", "Then, and only then, so am I."]] }), part.faq({ h: "Straight\nanswers", items: [["What does it cost?", "A third of what we win. Nothing if we lose."], ["How long do I have?", "Usually two years. Evidence disappears in weeks, though."], ["Will I have to go to court?", "Nine out of ten clients never do."]], bg: "theme:surface" })]],
      ["About Rosa", "/about", () => [intro.picture("About", "A bus driver's\ndaughter", "My father was hit at work in 1994 and got nothing, because nobody told him he could ask. That's why I do this.", "Rosa as a child with her father by a city bus"), part.stats([["19", "years as a lawyer"], ["1,100", "families"], ["$0", "paid by anyone we couldn't help"]], { bg: "swatch:iris" }), part.nudge({ h: "Let's talk", t: "It's free, and I'm nice.", b: ["Write to Rosa", `mailto:${MAIL}`] })]],
    ],
  }),
);

const tax = template(
  {
    id: "tax-law",
    name: "Percent",
    kind: "Tax law",
    hint: "One giant percentage, ledger green and dry humour about a dry subject.",
    theme: palette("Percent", ["#f1f5ee", "#dde8d8", "#15251a", "#4f6355", "#146b3a", "#ffffff", "#0f2a19", "#eaf5e6"], ["Instrument Serif", "Inter"], { extra: { ledger: "#b9d3b4", coin: "#e2c66b", carbon: "#2c4a37" } }),
    look: { weight: 400, label: "mono", move: "rise", picture: "tone", tones: ["swatch:ledger", "swatch:coin", "swatch:carbon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Who for", "/clients"], ["Disputes", "/disputes"], ["Notes", "/notes"]], ["Ask a question", `mailto:${MAIL}`]),
    footer: () => foot.mail("Questions, letters, panic", MAIL, NOTE, { bg: "swatch:ledger" }),
    pages: [
      ["Home", "/", () => [
        hero.number({ l: "Tax lawyers, Rotterdam", figure: "25.8%", h: "is what they ask. Let's see what you owe.", t: "Tax planning and tax disputes for owners of companies, houses and complicated lives.", b: ["Ask a question", `mailto:${MAIL}`], max: 50, pics: ["Calculator, coffee and a very long receipt"] }),
        part.columns({ h: "Two kinds of clients", items: [["Before", "You're about to sell, move, inherit or grow. Good. Come now, while there are still choices."], ["After", "A blue envelope came. Also fine. Don't answer it alone."]] }),
        part.feature({ h: "Usual suspects", pic: "Stack of blue envelopes tied with string", items: [["Selling a company", "Structure first"], ["Living in two countries", "Which one is home?"], ["Houses abroad", "Yes, they know"], ["Crypto", "Yes, that too"], ["Inheritance", "Plan at Sunday lunch"]], b: ["Is this you?", "/clients"], bg: "theme:surface", flip: true }),
        part.statement({ l: "Our rule", h: "If a plan only works as long as nobody asks about it, it isn't a plan.", fill: true, max: 68 }),
        part.quote({ h: "“They explained my own company to me. Then they saved it.”", who: "Owner, third-generation bakery", bg: "theme:accent" }),
      ]],
      ["Who for", "/clients", () => [intro.plain("Who for", "Complicated\nis normal", "Most of our clients thought they were the exception."), part.listing({ items: [["Owners", "Dividends, holding companies, and the sale you'll do once in your life.", "Companies", ["Ask", `mailto:${MAIL}`]], ["Movers", "Emigration, return, and working from a beach.", "People abroad", ["Ask", `mailto:${MAIL}`]], ["Heirs", "Gifts, estates and a house nobody wants to sell.", "Families", ["Ask", `mailto:${MAIL}`]]] })]],
      ["Disputes", "/disputes", () => [intro.beside("Disputes", "They wrote.\nWe answer.", "Six weeks is the usual deadline. Send us the letter with the envelope."), part.steps({ h: "How a dispute goes", items: [["Object", "In writing, on time, with reasons."], ["Talk", "Most inspectors are reasonable people."], ["Appeal", "If talking doesn't help."], ["Close", "With a letter you can frame."]] }), part.stats([["68%", "end with a lower bill"], ["6 weeks", "to object"], ["0", "clients left alone at a hearing"]], { bg: "swatch:coin" })]],
      ["Notes", "/notes", () => [intro.center("Notes", "Tax, in\nplain words", "Short notes we write when a rule changes. No jargon, one joke at most."), part.rows({ items: [["Working from Spain", "What 183 days really means", "3 min"], ["The holding question", "When one company should be two", "4 min"], ["Gifts to children", "How much, how often", "2 min"]], href: "/notes" }), part.join({ h: "One note a month", t: "Only when something changes that costs or saves you money.", b: "Subscribe", bg: "theme:surface" })]],
    ],
  }),
);

const wills = template(
  {
    id: "wills",
    name: "Evergreen Wills",
    kind: "Wills and estates",
    hint: "Soft dusk colours, centred and calm, with a story that explains a will in three steps.",
    theme: palette("Evergreen Wills", ["#f4f1f6", "#e5dfea", "#2b2738", "#635d73", "#4c4075", "#ffffff", "#2b2740", "#f2eef8"], ["Fraunces", "Figtree"], { size: 18, radius: 22, extra: { dusk: "#c3b6dc", dawn: "#f3cdb8", leaf: "#b5c9b3" } }),
    look: { weight: 500, label: "serif", move: "blur", picture: "drift", headline: "words", button: 99, tones: ["swatch:dawn", "swatch:dusk", "swatch:leaf"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Wills", "/wills"], ["After a death", "/after"], ["Prices", "/prices"]], ["Book a chat", "/prices"], { pin: true }),
    footer: () => foot.invite("Do it this\nweekend.", ["Book a chat", "/prices"], [["Office", "Harbour Road 2\nGalway"], ["Home visits", "Within 40 km"], ["Call", `${PHONE}\nAsk for Maeve`]], NOTE),
    pages: [
      ["Home", "/", () => [
        hero.center({ l: "Wills and estates", h: "A kindness for\nthe people\nyou love", t: "One afternoon now saves your family a year of paperwork later. We make it easy, and even a little bit fun.", b: ["Write my will", "/wills"], b2: ["Someone has died", "/after"], pics: ["Grandmother and grandson planting a tree"], fx: { bg: { id: "aurora", amount: 40 } }, max: 116 }),
        part.story([["Who", "Name the people who matter, and one you trust to sort things out."], ["What", "The house, the savings, the violin. Things with stories come first."], ["Done", "Sign it in front of two witnesses. We bring them, and biscuits."]], { bg: "swatch:dawn", left: true }),
        part.cards({ h: "You need one if", items: [["You have", "Children", "Decide who'd raise them. Nobody else should."], ["You live", "Together, unmarried", "Without a will, your partner may get nothing."], ["You own", "A home", "Half of one counts too."]], fills: ["swatch:leaf", "swatch:dusk", "theme:surface"] }),
        part.quote({ h: "“Dad left everything in order, and a note about the dog. It was like he was still looking after us.”", who: "Siobhán" }),
      ]],
      ["Wills", "/wills", () => [intro.picture("Wills", "An hour of tea\nand questions", "You talk, we write. You'll have a draft in a week and a signed will in two.", "Two cups of tea beside a short document"), part.columns({ numbers: true, items: [["Talk", "At our office, at your kitchen table or by video."], ["Read", "A draft in words you use yourself."], ["Sign", "And a copy for the person who'll need it."]] }), part.faq({ h: "People\nwonder", items: [["Can I change it later?", "Any time. We look at it with you every five years, for free."], ["Can I write it myself?", "You can. We spend a lot of our time repairing those."], ["What about digital things?", "Photos, accounts and passwords belong in it too."]], bg: "theme:surface" })]],
      ["After a death", "/after", () => [intro.center("After a death", "We're sorry.\nHere's what's\nfirst.", "There's very little you have to do this week. The rest can wait."), part.timeline({ h: "What, and\nwhen", items: [["This week", "Register", "The death certificate. Order six copies."], ["This month", "Tell", "Bank, pension, landlord. We have letters ready."], ["In three months", "Apply", "Probate, if it's needed. Often it isn't."], ["Within a year", "Close", "Tax, sharing out, and one last meal together."]] }), part.nudge({ h: "We can do\nall of it", t: "Or just the part you can't face. Call and ask for Maeve.", b: ["Write to Maeve", `mailto:${MAIL}`], bg: "swatch:leaf" })]],
      ["Prices", "/prices", () => [intro.plain("Prices", "Fixed and\nmodest", "The first chat is free. Bring questions, not papers."), part.tiers({ items: [["One will", "€180", "for you", ["Talk and draft", "Witnesses", "Free check every 5 years"]], ["A pair", "€290", "for two", ["Two wills", "Guardians for children", "Witnesses"], true], ["The full folder", "€540", "for two", ["Two wills", "Power of attorney", "Digital inventory"]]], b: ["Book a chat", `mailto:${MAIL}`] })]],
    ],
  }),
);

const maritime = template(
  {
    id: "maritime-law",
    name: "Northlight Marine",
    kind: "Maritime law",
    hint: "Deep sea and signal orange: a full first screen that drifts, with ports and an emergency line.",
    theme: palette("Northlight Marine", ["#eef3f4", "#d9e4e6", "#0c2a33", "#486169", "#b9420f", "#ffffff", "#072029", "#e8f2f4"], ["Barlow Condensed", "IBM Plex Sans"], { size: 17, extra: { sea: "#7fa9b3", fog: "#c4d3d6", hull: "#1f4c59" } }),
    look: { weight: 600, caps: true, label: "mono", move: "slide", picture: "slowzoom", tones: ["swatch:sea", "swatch:hull", "swatch:fog"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Services", "/services"], ["Ports", "/ports"], ["Crew", "/crew"]], ["Emergency", "/ports"], { bg: "theme:dark", pin: true }),
    footer: () => foot.desk("Shipping lawyers in Rotterdam, Piraeus and Rijeka. Awake when your vessel is.", [["Firm", "[Services](/services)\n[Crew](/crew)"], ["Reach us", `[Ports](/ports)\n${PHONE}`]], NOTE, { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.photo({ l: "Shipping and maritime law", h: "When it happens\nat sea", t: "Collisions, cargo, arrests and charters. Our duty lawyer answers at any hour, in any time zone.", b: ["Emergency line", "/ports"], facts: [["24/7", "duty lawyer"], ["3", "home ports"], ["40+", "correspondents worldwide"]], rows: 11, max: 180 }),
        part.columns({ items: [["Wet", "Collision, salvage, grounding, pollution. We're on board within a day."], ["Dry", "Charters, bills of lading, cargo claims. We're at the table for as long as it takes."], ["Paper", "Sale, registration, finance. We're finished before the tide turns."]], numbers: true }),
        part.split({ l: "Ship arrest", h: "Held by noon", t: "If you're owed money and the vessel is in port, there is a window of hours. Send us the claim and her position. We do the rest, including the bailiff.", b: ["All services", "/services"], pic: "Bow of a cargo ship at the quay, seen from below", edge: true, bg: "swatch:hull", flip: true, height: 10 }),
        part.stats([["11 h", "fastest arrest"], ["860", "vessels bought and sold"], ["1987", "first case, still a client"]], { size: 130 }),
        part.nudge({ h: "Position,\nplease", t: "Vessel name, port and what went wrong. That's all we need to begin.", b: ["Write to the duty lawyer", `mailto:${MAIL}`], bg: "theme:surface" }),
      ]],
      ["Services", "/services", () => [intro.plain("Services", "From keel to\nclaim", "Owners, charterers, insurers and yards, on both sides but never the same one twice."), part.specs({ h: "Casualty", items: [["Collision", "Evidence, liability, limitation"], ["Salvage", "Contracts and arbitration"], ["Pollution", "Authorities, fines, press"], ["Crew", "Injury, repatriation, families"]] }), part.specs({ h: "Commercial", items: [["Charters", "Drafting, demurrage, disputes"], ["Cargo", "Shortage, damage, delay"], ["Sale and purchase", "Memorandum to handover"], ["Yachts", "Smaller ships, bigger emotions"]], bg: "theme:surface" })]],
      ["Ports", "/ports", () => [intro.beside("Ports", "Where we\nare", `One number for all three: ${PHONE}. It rings on a nightstand.`), part.listing({ items: [["Rotterdam", "Collision, cargo, arrest. Ten lawyers.", "Boompjes 40", ["Directions", "https://maps.google.com"]], ["Piraeus", "Sale, purchase and finance. Seven lawyers.", "Akti Miaouli 85", ["Directions", "https://maps.google.com"]], ["Rijeka", "Yards, yachts and crews. Four lawyers.", "Riva 10", ["Directions", "https://maps.google.com"]]] })]],
      ["Crew", "/crew", () => [intro.plain("Crew", "Two captains,\ntwenty lawyers", "Two of our partners held a master's licence before a law degree. It shortens the first phone call."), part.team({ items: [["Capt. Joost Maas", "Partner, casualty"], ["Eleni Kyriakou", "Partner, ship sales"], ["Dario Babić", "Partner, yards and yachts"], ["Ingrid Holt", "Cargo and charters"]] }), part.quote({ h: "“Joost asked for the rudder angle before he asked for my name.”", who: "Fleet manager", bg: "theme:accent" })]],
    ],
  }),
);

const environmental = template(
  {
    id: "environmental-law",
    name: "Commons",
    kind: "Environmental law",
    hint: "Moss, clay and river in an off-centre layout, for people taking on something bigger.",
    theme: palette("Commons", ["#f1efe4", "#e0dfcb", "#22301f", "#5a6652", "#41612c", "#ffffff", "#22301f", "#f1efe4"], ["Newsreader", "Work Sans"], { size: 17, extra: { moss: "#a3b182", clay: "#c98d66", river: "#9fbcc0" } }),
    look: { weight: 500, label: "dash", move: "rise", picture: "drift", tones: ["swatch:moss", "swatch:river", "swatch:clay"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Lawyers for land,\nwater and air", [["Cases", "/cases"], ["Take action", "/action"], ["About", "/about"]]),
    footer: () => foot.giant("Commons", [["Office", "Old Mill, River Lane\nKraków"], ["Write", `${MAIL}\nWe read everything`], ["Support", "Donate\nVolunteer\nSubscribe"]], NOTE),
    pages: [
      ["Home", "/", () => [
        hero.offset({ l: "Environmental law", h: "The river\ncan't sue.\nWe can.", t: "We represent towns, farmers and associations when somebody treats a shared place as their own.", b: ["Our cases", "/cases"], b2: ["Take action", "/action"], pics: ["River bend in fog with reeds"], max: 150 }),
        part.stats([["37", "projects stopped or changed"], ["212 km", "of river protected"], ["4,600", "people who chipped in"]]),
        part.stagger({ l: "Now", h: "Open cases", go: ["All cases →", "/cases"], items: [["Three villages v. a quarry", "Hearing in March"], ["The night flights", "Won, now appealed"], ["Who owns the lake shore?", "Collecting evidence"], ["Forest 41", "Construction stopped"]] }),
        part.statement({ l: "Why law", h: "Protest gets attention. A judgment gets a fence taken down.", max: 72, bg: "swatch:moss" }),
        part.split({ l: "For companies too", h: "Permits that\nhold up", t: "We also help builders who'd like to do it right the first time: impact studies, consultations and permits nobody can overturn.", pic: "Engineer and farmer looking at a map on a car bonnet", flip: true }),
      ]],
      ["Cases", "/cases", () => [intro.plain("Cases", "What we're\nworking on", "Documents are public wherever the court allows it."), part.timeline({ h: "The quarry,\nso far", items: [["2024", "A letter", "Three villages learn about a quarry from a noticeboard."], ["2025", "A study", "We find a protected bat and a missing signature."], ["2026", "A stop", "The court suspends the permit."], ["March", "The hearing", "Come along. There's a bus."]] }), part.rows({ h: "Closed", items: [["The mill dam", "Removed. The salmon came back", "Won"], ["Field 9", "Settled with the owner", "Settled"], ["Chimney south", "Filters installed after two years", "Won"]], href: "/cases", bg: "theme:surface" })]],
      ["Take action", "/action", () => [intro.picture("Take action", "Something wrong\nnear you?", "You don't need to be an expert or own the land. Start with a photo and a date.", "Neighbour photographing a pipe by a stream"), part.steps({ h: "How to begin", items: [["Document", "Photos, dates, smells, noise."], ["Ask", "Request the permit. We have a template letter."], ["Gather", "Five neighbours weigh more than one."], ["Call us", "The first consultation is free for associations."]] }), part.join({ h: "Stay in the loop", t: "Hearings, wins and buses, once a month.", b: "Subscribe", bg: "swatch:river" })]],
      ["About", "/about", () => [intro.center("About", "Six lawyers,\none biologist", "And the biologist is usually right."), part.team({ items: [["Zofia Nowak", "Water, founder"], ["Adam Wrona", "Planning and permits"], ["Lena Fuchs", "Biologist"], ["Piotr Maj", "Litigation"]] })]],
    ],
  }),
);

const startup = template(
  {
    id: "startup-law",
    name: "Termsheet",
    kind: "Startup law",
    hint: "One big electric panel, pills and plain prices. Feels like a product, not a law firm.",
    theme: palette("Termsheet", ["#ffffff", "#f1f1f4", "#131316", "#5d5d68", "#e5ff4d", "#131316", "#131316", "#ffffff"], ["Unbounded", "Inter"], { radius: 24, extra: { lime: "#e5ff4d", cloud: "#dcdcf2", coral: "#ff9c85" } }),
    look: { weight: 600, label: "tag", move: "blur", picture: "hoverzoom", button: 99, corner: 24, tones: ["swatch:cloud", "swatch:coral", "swatch:lime"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["What we do", "/services"], ["Prices", "/prices"], ["Guides", "/guides"]], ["Book 20 min", `mailto:${MAIL}`], { pin: true }),
    footer: () => foot.invite("Back to\nbuilding.", ["Book 20 minutes", `mailto:${MAIL}`], [["Firm", "What we do\nPrices\nGuides"], ["Where", "Online\nBerlin, Belgrade"], ["Hello", MAIL]], NOTE),
    pages: [
      ["Home", "/", () => [
        hero.panel({ l: "Lawyers for startups", h: "Legal.\nDone.", t: "Founding, funding, hiring and selling. Fixed prices, answers in Slack, contracts your co-founder can read.", b: ["Book 20 minutes", `mailto:${MAIL}`], pics: ["Two founders laughing at a laptop", "Whiteboard with a cap table", "Signed page with a coffee ring"], panel: "theme:accent", max: 200 }),
        part.strip(["Incorporation", "Vesting", "ESOP", "Seed", "Series A", "Exit"], { size: 44 }),
        part.bento({ h: "One firm, from idea to exit", items: [["Start", "Company in six days", "Articles, shares and vesting, so nobody walks away with a third after three weeks."], ["Raise", "Term sheets", "Decoded in an hour."], ["Hire", "First hires", "And options they understand."], ["Sell", "The data room you'll wish you had started earlier", "We tidy as you grow, so due diligence is boring."]], pic: "Founder signing on the floor of an empty office", fills: ["theme:dark", "swatch:lime", "swatch:cloud", "swatch:coral"] }),
        part.stats([["340", "companies founded"], ["€210 m", "raised by clients"], ["3 h", "average reply"]]),
        part.quotes({ h: "Founders say", items: [["They removed four pages from our contract. It's better now.", "CEO, seed stage"], ["I got the answer in Slack, with a gif.", "CTO, Series A"], ["Our investor's lawyer asked if they were hiring.", "Founder, sold in 2025"]], fills: ["swatch:cloud", "theme:surface", "swatch:lime"] }),
      ]],
      ["What we do", "/services", () => [intro.plain("What we do", "Pick your\nstage", "You don't need everything on day one. Here's what you do need."), part.tabs({ h: "Where are you?", pills: true, items: [["Idea", "**Founders' agreement** with vesting\n**Company** in six days\n**Name check** before you print the hoodies"], ["Seed", "**Convertible or shares**, explained with numbers\n**Employee options**\n**Terms and privacy** for your product"], ["Growth", "**Series A and B** negotiation\n**Hiring abroad**\n**Big customer contracts** that don't eat you"], ["Exit", "**Data room**\n**Sale agreement**\n**What happens to the team**"]] }), part.columns({ items: [["We read fast", "Term sheets in one day."], ["We write short", "If a sentence has no job, it goes."], ["We stay", "Same lawyer from seed to exit."]], numbers: true })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Priced like\nsoftware", "Fixed, public, no surprises."), part.tiers({ items: [["Launch", "€1,900", "once", ["Company and shares", "Founders' agreement", "Vesting"]], ["Raise", "€6,500", "per round", ["Term sheet", "All documents", "Until the money lands"], true], ["Always on", "€690", "a month", ["Slack channel", "Contracts reviewed", "Cancel any month"]]], b: ["Start", `mailto:${MAIL}`] }), part.faq({ h: "Fine print,\nbut large", items: [["What if the round fails?", "You pay half. We've both had a bad month."], ["Do you take equity?", "No. We'd rather be on your side of the table."], ["Do you work with first-time founders?", "Mostly."]], bg: "theme:surface" })]],
      ["Guides", "/guides", () => [intro.beside("Guides", "Read this\nfirst", "Free, short and up to date."), part.cards({ items: [["5 min", "Vesting", "Why your best friend needs it more than anyone."], ["8 min", "Term sheets", "Seven lines that matter and thirty that don't."], ["6 min", "Options", "How to explain them to your first employee."], ["4 min", "Privacy", "What to do before your first hundred users."]], cols: 2, fills: ["swatch:cloud", "swatch:lime", "swatch:coral", "theme:dark"] })]],
    ],
  }),
);

const entertainment = template(
  {
    id: "entertainment-law",
    name: "Encore",
    kind: "Music and film law",
    hint: "Poster red and black with the name wall to wall, for artists, labels and producers.",
    theme: palette("Encore", ["#160b0c", "#2a1516", "#fbeee6", "#c3a39b", "#ff6246", "#160b0c", "#0c0506", "#fbeee6"], ["Bebas Neue", "Figtree"], { size: 17, extra: { velvet: "#6b1420", stage: "#ffb38a" } }),
    look: { weight: 400, caps: true, label: "dot", move: "slide", picture: "tone", tones: ["swatch:velvet", "swatch:stage", "theme:surface"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["For artists", "/artists"], ["For producers", "/producers"], ["Contracts", "/contracts"]], ["Get in touch", `mailto:${MAIL}`]),
    footer: () => foot.giant("Encore", [["Green room", "Oranienstraße 25\nBerlin"], ["Backstage", `${MAIL}\n${PHONE}`], ["Listen", "Spotify\nInstagram"]], NOTE, { bg: "swatch:velvet" }),
    pages: [
      ["Home", "/", () => [
        hero.wordmark({ l: "Music and film law", word: "Encore", h: "You make it.\nWe make sure it's yours.", t: "Lawyers for musicians, filmmakers, writers and everyone who was told to 'just sign here'.", b: ["Send us a contract", "/contracts"], pics: ["Singer on a dark stage in red light"], height: 8, max: 50 }),
        part.cards({ h: "Before you sign", items: [["Label deal", "How long, how much, how free", "Ask who owns the masters in ten years."], ["Film option", "What if they never shoot it?", "The rights should come home."], ["Sync", "Your song in an advert", "Which brand, which country, which price."]], fills: ["theme:accent", "swatch:velvet", "swatch:stage"], go: ["Contract check →", "/contracts"] }),
        part.statement({ l: "Side A", h: "We've never told a client to change the art. We've often told them to change paragraph nine.", fill: true, max: 64 }),
        part.slider({ h: "On the wall", pics: ["Tour poster, sold out", "Film still, festival winner", "Gold record", "Book cover, eleven languages"] }),
        part.quote({ h: "“They got my songs back. All forty-one of them. I bought the office a piano.”", who: "Songwriter", bg: "theme:surface", max: 64 }),
      ]],
      ["For artists", "/artists", () => [intro.plain("For artists", "Read, then\nsign", "We work for the person with the guitar, not for the person with the pen."), part.listing({ items: [["Musicians", "Labels, publishers, managers, bands that break up.", "Music", ["Ask", `mailto:${MAIL}`]], ["Writers", "Books, scripts and the film they want to make of it.", "Words", ["Ask", `mailto:${MAIL}`]], ["Creators", "Brand deals, agencies and stolen videos.", "Online", ["Ask", `mailto:${MAIL}`]]] })]],
      ["For producers", "/producers", () => [intro.beside("For producers", "Clear the\nrights", "So the premiere is the exciting part."), part.timeline({ h: "Scene\nby scene", items: [["Script", "Options and rights", "Books, lives, songs."], ["Shoot", "Cast and crew", "Contracts in three languages."], ["Edit", "Clearances", "That poster in the background too."], ["Release", "Distribution", "Festivals, cinemas, streaming."]] })]],
      ["Contracts", "/contracts", () => [intro.center("Contract check", "48 hours,\none price", "Send the contract. You'll get it back with notes in the margin, in words you'd use yourself."), part.tiers({ items: [["Single", "€190", "up to 10 pages", ["Notes in the margin", "A 20-minute call"]], ["Album", "€420", "up to 40 pages", ["Notes in the margin", "New wording", "A long call"], true], ["Tour", "€1,200", "we negotiate", ["Everything in Album", "We talk to them, you make music"]]], b: ["Send it", `mailto:${MAIL}`] }), part.faq({ h: "Q and A", items: [["I already signed it.", "Send it anyway. There's often a door."], ["Can I pay after the advance?", "Yes, talk to us."], ["Is it confidential?", "Completely. We don't even hum it."]], bg: "theme:surface" })]],
    ],
  }),
);

const mediation = template(
  {
    id: "mediation",
    name: "Middleground",
    kind: "Mediation",
    hint: "Two pictures face each other and the words sit between them. Balanced in every section.",
    theme: palette("Middleground", ["#f7f5f0", "#e9e6dd", "#2a2c33", "#61646e", "#2f5d73", "#ffffff", "#25323b", "#f5f2ea"], ["DM Serif Display", "DM Sans"], { size: 17, radius: 14, extra: { left: "#e3b79a", right: "#a9c4cf", both: "#cfc6d9" } }),
    look: { weight: 400, label: "plain", move: "fade", picture: "drift", button: 99, tones: ["swatch:left", "swatch:right"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["What it is", "/what"], ["For whom", "/who"], ["Prices", "/prices"]], { size: 50 }),
    footer: () => foot.mail("Either of you can write first", MAIL, "© Middleground Mediation. Neutral, confidential, voluntary.", { bg: "swatch:right" }),
    pages: [
      ["Home", "/", () => [
        hero.triptych({ l: "Mediation", h: "Both of you\nhave a point", t: "We help people who no longer talk to each other agree on something they can both live with. In weeks, not years.", b: ["How it works", "/what"], pics: ["Person looking right, warm light", "Person looking left, cool light"], max: 100 }),
        part.stats([["82%", "reach an agreement"], ["4", "meetings on average"], ["1/6", "of what court would cost"]], { bg: "swatch:both" }),
        part.columns({ h: "Our promises to both", items: [["We don't take sides", "Not even when you ask nicely."], ["We don't decide", "You do. We ask the questions that get you there."], ["We don't tell", "What's said here stays here, by law."]] }),
        part.cards({ h: "Who sits at our table", items: [["Couples", "Apart, but still parents", "Homes, holidays, school."], ["Companies", "Partners who've stopped talking", "Before the staff notice."], ["Families", "Brothers and a house", "It's never only about the house."], ["Neighbours", "The hedge", "It's never only about the hedge."]], cols: 2, fills: ["swatch:left", "swatch:right", "swatch:right", "swatch:left"], go: ["Is it for us? →", "/who"] }),
        part.quote({ h: "“We walked in with two lawyers and walked out with one calendar.”", who: "Parents of twins" }),
      ]],
      ["What it is", "/what", () => [intro.center("What it is", "A table,\nnot a trial", "Two chairs on each side, one mediator, a box of tissues and decent biscuits."), part.steps({ h: "Four meetings", items: [["Separate", "We hear each of you alone."], ["Together", "You make a list of what needs settling."], ["Work", "Options, numbers, trying things out."], ["Agree", "On paper, signed by both."]] }), part.faq({ h: "Doubts are\nwelcome", items: [["What if the other side won't come?", "We write to them. Six in ten say yes."], ["Is the agreement binding?", "Once signed, yes. A notary or judge can confirm it."], ["Do we need lawyers too?", "You can have yours check the result. We recommend it."]], bg: "theme:surface" })]],
      ["For whom", "/who", () => [intro.beside("For whom", "Is it\nfor us?", "Probably, if you can both imagine sitting in the same room for an hour."), part.specs({ h: "It works when", items: [["You both want it over", "Even if you agree on nothing else"], ["There's a future", "Children, a company, a shared wall"], ["You'd like to decide", "Rather than let a judge do it"]] }), part.specs({ h: "It doesn't when", items: [["There is violence", "Then you need protection, and we'll tell you where to find it"], ["One side hides things", "It needs open books"]], bg: "theme:surface" })]],
      ["Prices", "/prices", () => [intro.plain("Prices", "Split in half,\nlike everything", "The first call is free, for each of you."), part.tiers({ items: [["Family", "€120", "an hour, per person", ["One mediator", "Agreement included"]], ["Company", "€280", "an hour, per side", ["Two mediators", "Evenings possible"], true], ["Neighbours", "€300", "for everything", ["Up to three meetings", "On site, by the hedge"]]], b: ["Make contact", `mailto:${MAIL}`] })]],
    ],
  }),
);

const litigation = template(
  {
    id: "litigation",
    name: "Strake",
    kind: "Litigation boutique",
    hint: "White, black and one enormous sentence. Confident, sparse and typographic.",
    theme: palette("Strake", ["#fafafa", "#ebebeb", "#0b0b0b", "#5e5e5e", "#0b0b0b", "#ffffff", "#0b0b0b", "#fafafa"], ["Red Hat Display", "Red Hat Display"], { size: 17, extra: { smoke: "#cfcfcf", iron: "#6f7276", brass: "#c6a15b" } }),
    look: { weight: 600, label: "plain", move: "slide", picture: "tone", button: 0, tones: ["swatch:iron", "swatch:smoke", "swatch:brass"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Disputes only,\nsince 2009", [["Record", "/record"], ["People", "/people"], ["Contact", "/contact"]]),
    footer: () => foot.giant("Strake", [["Paris", "Rue Royale 9"], ["London", "Fleet Street 80"], ["Write", MAIL]], NOTE),
    pages: [
      ["Home", "/", () => [
        hero.poster({ l: "Litigation and arbitration", h: "We go to court.", t: "That's all we do. When a dispute can't be talked away, companies and their own lawyers call us.", b: ["Our record", "/record"], pics: ["Stone steps of a courthouse, black and white"], height: 9 }),
        part.stats([["143", "trials"], ["112", "won"], ["31", "we learned from"]], { size: 160 }),
        part.manifesto({ h: "Good settlements are made by people the other side doesn't want to meet in court.", max: 72, bg: "theme:dark" }),
        part.rows({ items: [["Commercial", "Contracts, suppliers, broken promises", "Record"], ["Shareholders", "When partners fall out", "Record"], ["Arbitration", "Paris, London, Geneva, Singapore", "Record"], ["Injunctions", "Within a day, if it has to be", "Record"]], href: "/record" }),
        part.split({ l: "Small teams", h: "Three people\nwho know\nevery page", t: "Every case gets one partner, one associate and one analyst. Nobody joins halfway, so nobody asks you the same thing twice.", pic: "Three lawyers around boxes of files", b: ["Meet us", "/people"], edge: true, flip: true, height: 10 }),
      ]],
      ["Record", "/record", () => [intro.plain("Record", "Judge us", "Public judgments only. The settlements are quieter, and there are more of them.", { max: 260 }), part.timeline({ h: "Some we're\nknown for", items: [["2025", "A port against its operator", "€88 m, after six weeks of hearings."], ["2024", "Two brothers, one hotel group", "Split fairly. They're speaking again."], ["2022", "A software licence", "The clause meant what it said."], ["2019", "A bridge nobody finished", "Eleven parties, one judgment."]] })]],
      ["People", "/people", () => [intro.beside("People", "Twelve", "Nine lawyers, two analysts, and Odette, who runs the place.", { max: 220 }), part.team({ items: [["Camille Strake", "Founding partner"], ["Hugh Penrose", "Partner, London"], ["Nadia Belkacem", "Partner, arbitration"], ["Yann Le Goff", "Associate"], ["Tess Moran", "Associate"], ["Odette Marchand", "Office"]], cols: 3, tall: 6 })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Who is it\nagainst?", t: "Tell us that first, so we can check for conflicts. Then tell us everything else.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Paris", `Rue Royale 9\n${PHONE}`], ["London", `Fleet Street 80\n${PHONE}`], ["Urgent", "Say 'injunction' and we'll put you through"]], max: 190 })]],
    ],
  }),
);

const rights = template(
  {
    id: "human-rights",
    name: "Open Door Law",
    kind: "Human rights organisation",
    hint: "A film first, bold yellow and black, with ways to help and clear free advice.",
    theme: palette("Open Door Law", ["#fffdf2", "#f6f0d0", "#17150b", "#5f5a44", "#ffd400", "#17150b", "#17150b", "#fffdf2"], ["Archivo", "Work Sans"], { size: 18, extra: { sand: "#d9cfa0", dusk: "#6e6a58" } }),
    look: { weight: 700, label: "tag", move: "rise", picture: "tone", button: 0, tones: ["swatch:dusk", "swatch:sand", "theme:accent"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Get help", "/help"], ["Our work", "/work"], ["Support us", "/support"]], ["Donate", "/support"], { pin: true }),
    footer: () => foot.invite("A door is only open\nif someone holds it.", ["Support us", "/support"], [["Free advice", "Tue and Thu, 10 to 16\nNo appointment"], ["Where", "Station Square 1\nHamburg"], ["Call", `${PHONE}\nCalls are free`]], "Open Door Law is a registered charity.", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.video({ l: "Free legal help", h: "Rights need lawyers", t: "We represent people who can't pay for one: tenants, refugees, workers, patients.", b: ["Get help", "/help"], max: 170 }),
        part.columns({ items: [["Free advice", "Twice a week, no papers needed to come in."], ["Court cases", "The ones that can change a rule for everybody."], ["Training", "We teach volunteers what to say and what never to sign."]], numbers: true }),
        part.stats([["6,200", "people advised last year"], ["19", "rules changed"], ["88 cents", "of every euro goes into cases"]], { bg: "theme:accent", size: 110 }),
        part.split({ l: "Sahra's case", h: "Eleven months\nwithout heating", t: "Her landlord said nobody had complained. We found forty-two families who had. All of them have heating now.", b: ["More of our work", "/work"], pic: "Portrait of a woman at a window in winter light", flip: true, edge: true }),
        part.quote({ h: "“I came with a plastic bag full of letters. They read every one.”", who: "Visitor, Tuesday advice", bg: "theme:dark" }),
      ]],
      ["Get help", "/help", () => [intro.plain("Get help", "Come as\nyou are", "It's free and confidential. We don't share anything with the authorities."), part.faq({ h: "Before\nyou come", items: [["Do I need an appointment?", "No. Come on Tuesday or Thursday between 10 and 16 and take a number."], ["Will someone speak my language?", "Usually. We have volunteers for 16 languages, and a phone interpreter for the rest."], ["What should I bring?", "All your letters, even the ones you haven't opened."], ["Can I bring my children?", "Yes, there's a corner with toys."]], bg: "theme:surface" }), part.visit({ l: "Where", h: "Next to the\nstation", address: "Hamburg Hauptbahnhof, Germany", t: "Yellow door, ground floor, step-free.", hours: [[], [["10:00", "16:00"]], [], [["10:00", "16:00"]], [], [], []] })]],
      ["Our work", "/work", () => [intro.beside("Our work", "Cases that\ncount", "We take a case to court when winning would help more than one person."), part.listing({ items: [["The heating case", "Forty-two families against one landlord. Won in both courts.", "Housing", ["Support this work", "/support"]], ["Night shift", "Cleaners who weren't paid for the way between two buildings.", "Work", ["Support this work", "/support"]], ["School without papers", "Nine children who can now go to class.", "Children", ["Support this work", "/support"]]] })]],
      ["Support us", "/support", () => [intro.center("Support us", "Hold the\ndoor", "Most of our money comes in small amounts from many people. That keeps us independent."), part.tiers({ items: [["Friend", "€8", "a month", ["One hour of advice a year, for someone else"]], ["Ally", "€25", "a month", ["A full case file each year", "Invitation to our summer party"], true], ["Partner", "€100", "a month", ["An interpreter for a week", "Yearly breakfast with the team"]]], b: ["Donate", `mailto:${MAIL}`] }), part.nudge({ h: "Time instead\nof money?", t: "We train interpreters, drivers and people who are good at listening.", b: ["Volunteer", `mailto:${MAIL}`], bg: "theme:surface" })]],
    ],
  }),
);

const chambers = template(
  {
    id: "chambers",
    name: "Three Lamp Court",
    kind: "Barristers' chambers",
    hint: "Centuries-old and still sharp: a list of names in large serif on cream and claret.",
    theme: palette("Three Lamp Court", ["#f9f5ea", "#efe7d3", "#2b1a1c", "#6e5a58", "#6d1628", "#ffffff", "#2b1a1c", "#f7eedb"], ["Cormorant Garamond", "Work Sans"], { size: 17, extra: { claret: "#a35562", brass: "#c9a45c", stone: "#d8cfbd" } }),
    look: { weight: 500, label: "caps", move: "blur", picture: "drift", headline: "focus", tones: ["swatch:stone", "swatch:claret", "swatch:brass"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Members", "/members"], ["Practice", "/practice"], ["Clerks", "/clerks"], ["Pupillage", "/pupillage"]], { size: 60 }),
    footer: () => foot.desk("A set of forty barristers in the Temple, London, since 1741.", [["Chambers", "[Members](/members)\n[Practice](/practice)"], ["Contact", "[Clerks](/clerks)\n[Pupillage](/pupillage)"]], NOTE, { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.index({ l: "Barristers", h: "Instruct a member", t: "Forty independent advocates under one leaking roof. Our clerks will match you with the right one within the hour.", items: [["Dame Ursula Finch KC", "Public law, head of chambers", "Profile"], ["Rafiq Hossain KC", "Commercial, banking", "Profile"], ["Marguerite Ashby", "Family finance", "Profile"], ["Owen Pryce", "Crime, inquests", "Profile"]], href: "/members" }),
        part.wide("Courtyard with a gas lamp and wet flagstones", 9),
        part.columns({ items: [["Advice", "A written opinion within ten days, or by tomorrow if the house is on fire."], ["Advocacy", "In every court, from the county to the Supreme."], ["Arbitration", "As counsel or as arbitrator."]] }),
        part.quote({ h: "“If I were in trouble, I'd ring Three Lamp Court. When I was, I did.”", who: "A retired solicitor", bg: "theme:accent", max: 64 }),
      ]],
      ["Members", "/members", () => [intro.center("Members", "Forty\nadvocates", "A few of them. The clerks know the rest."), part.team({ items: [["Dame Ursula Finch KC", "Called 1988"], ["Rafiq Hossain KC", "Called 1996"], ["Marguerite Ashby", "Called 2003"], ["Owen Pryce", "Called 2007"], ["Thandi Mokoena", "Called 2012"], ["Felix Ward", "Called 2019"]], cols: 3, tall: 6 })]],
      ["Practice", "/practice", () => [intro.plain("Practice", "Six areas\nof practice", "Members are self-employed and may appear on opposite sides. They still share the biscuits."), part.specs({ h: "Areas", items: [["Public law", "Judicial review, inquiries, elections"], ["Commercial", "Banking, sale of goods, fraud"], ["Family", "Finance, children, international"], ["Crime", "Defence and prosecution, inquests"], ["Property", "Land, landlord and tenant"], ["Employment", "Discrimination, restrictive covenants"]] })]],
      ["Clerks", "/clerks", () => [part.contact({ l: "Clerks", h: "Ask the clerks", t: "They know who's free, who's right and who's both.", b: ["Write to the clerks", `mailto:${MAIL}`], cols: [["Address", "3 Lamp Court, Temple\nLondon"], ["Office", "Mon to Fri\n8 to 18:30"], ["Out of hours", PHONE]], pic: "Oak door with painted names of members" })]],
      ["Pupillage", "/pupillage", () => [intro.picture("Pupillage", "Learn it\nhere", "Two pupils a year, twelve months, four supervisors. We look for clear thinking and care very little which school taught it.", "Pupil carrying papers across a courtyard"), part.timeline({ h: "The year", items: [["January", "Apply", "One form, no photograph, no Latin."], ["March", "Interview", "A problem, a panel and a proper lunch."], ["October", "Begin", "£60,000 for the year."], ["Next October", "Stay", "Most of our pupils do."]] })]],
    ],
  }),
);

const art = template(
  {
    id: "art-law",
    name: "Provenance",
    kind: "Art law",
    hint: "Gallery white with staggered frames and soft pigment colours, for collectors and artists.",
    theme: palette("Provenance", ["#fcfbf9", "#efece6", "#201d1b", "#66605b", "#a03a1c", "#ffffff", "#201d1b", "#fcfbf9"], ["Marcellus", "Figtree"], { size: 17, extra: { ochre: "#d8a657", ultramarine: "#4a5fae", sienna: "#b9674a", bonewhite: "#e6dfd2" } }),
    look: { weight: 400, label: "serif", move: "fade", picture: "unzoom", tones: ["swatch:ultramarine", "swatch:ochre", "swatch:sienna", "swatch:bonewhite"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Collectors", "/collectors"], ["Artists", "/artists"], ["Lost art", "/lost"]], ["Enquire", `mailto:${MAIL}`], { plain: true }),
    footer: () => foot.small([["Collectors", "/collectors"], ["Artists", "/artists"], ["Lost art", "/lost"]], "© Provenance, Vienna and Basel. We don't touch the paintings.", { bg: "theme:surface" }),
    pages: [
      ["Home", "/", () => [
        hero.collage({ l: "Art law", h: "Who owned\nit before?", t: "A painting is worth what its papers say. We read them for collectors, museums, artists and heirs.", b: ["For collectors", "/collectors"], b2: ["Lost art", "/lost"], pics: ["Back of a canvas with old labels", "Gloved hands holding a frame", "Empty nail on a white wall"], max: 104 }),
        part.manifesto({ h: "The front of a painting tells you what it is. The back tells you whose it is.", max: 68 }),
        part.mosaic({ pics: ["Auction room from behind", "Crate stamped fragile", "Studio floor with paint", "Museum storage racks", "Magnifying glass on a signature"] }),
        part.rows({ h: "Come to us when", items: [["You're buying", "Check the title before the hammer falls", "Collectors"], ["You're selling", "Contracts with galleries and houses", "Collectors"], ["You're lending", "Insurance, transport, immunity", "Collectors"]], href: "/collectors" }),
        part.quote({ h: "“It hung in a museum for sixty years. Now it hangs above my grandmother's piano again.”", who: "Heir, 2024", bg: "swatch:bonewhite" }),
      ]],
      ["Collectors", "/collectors", () => [intro.plain("Collectors", "Buy with\nyour eyes open", "We work quietly and quickly, usually in the week before a sale."), part.steps({ h: "The check", items: [["Papers", "Invoices, letters, exhibition labels."], ["Databases", "Stolen, looted, pledged."], ["Law", "Export, tax, resale right."], ["Answer", "Buy, ask or walk away."]] }), part.prices({ h: "Fees", groups: [["Checks", [["One work", "€850", "Five days"], ["Urgent", "€1,600", "One day"]]], ["Contracts", [["Consignment", "€600", ""], ["Loan to museum", "€900", ""]]]], bg: "theme:surface" })]],
      ["Artists", "/artists", () => [intro.beside("Artists", "Your work,\nyour terms", "Every artist gets the first hour for a drawing. We've got a nice collection by now."), part.columns({ items: [["Galleries", "Who pays for what, and when you see the money."], ["Commissions", "What if they don't like it? Agree before."], ["Copies", "Prints, posters, screens and thieves."]], numbers: true }), part.wide("Artist's studio with north light", 8)]],
      ["Lost art", "/lost", () => [intro.picture("Lost art", "Finding what\nwas taken", "We trace works lost through war, theft and forced sales, and negotiate their return.", "Black and white photo of a living room with a painting"), part.timeline({ h: "One painting's\nway home", items: [["1938", "Sold for a train ticket", "By a family with four days to leave."], ["1961", "Bought by a museum", "In good faith, with one page missing."], ["2021", "A photograph", "Found in a shoebox in Haifa."], ["2024", "Returned", "At a small ceremony, with cake."]] })]],
    ],
  }),
);

const construction = template(
  {
    id: "construction-law",
    name: "Groundwork",
    kind: "Construction law",
    hint: "Safety yellow, concrete grey and a skyline of pictures, straight-talking and practical.",
    theme: palette("Groundwork", ["#eceae5", "#dbd8d0", "#1c1c1a", "#5b5a55", "#f5b700", "#1c1c1a", "#1c1c1a", "#eceae5"], ["Oswald", "Work Sans"], { size: 17, extra: { concrete: "#a9a8a2", brick: "#b5583a", sky: "#a8bcc6" } }),
    look: { weight: 600, caps: true, label: "tag", move: "rise", picture: "hoverzoom", button: 0, tones: ["swatch:concrete", "swatch:brick", "swatch:sky", "theme:accent"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Site trouble?", PHONE], ["We come to you", "Within 48 hours"]], [["Builders", "/builders"], ["Owners", "/owners"], ["Tools", "/tools"], ["Contact", "/contact"]], ["Call now", "/contact"], { bg: "theme:accent" }),
    footer: () => foot.giant("Groundwork", [["Office", "Container 4, Pier South\nGdańsk"], ["Hours", "Mon to Fri\n7 to 17"], ["Write", MAIL]], NOTE),
    pages: [
      ["Home", "/", () => [
        hero.skyline({ l: "Construction law", h: "Late, leaking\nor unpaid?", t: "Lawyers who own rubber boots. We sort out building disputes on site, before they reach a courtroom.", b: ["Call now", "/contact"], pics: ["Crane over a half-built tower", "Bricklayer at work", "Cracked wall with a ruler", "Hard hats on a hook"] }),
        part.cards({ h: "Which one are you?", items: [["Builder", "They won't pay the invoice", "Send it to us with the site diary."], ["Owner", "The roof leaks and nobody answers", "Take photos. Don't repair it yet."], ["Architect", "Everyone is blaming you", "Of course they are. Call us."]], fills: ["theme:accent", "swatch:sky", "theme:dark"], tall: 4 }),
        part.split({ l: "On site", h: "We look first,\nwrite later", t: "Half of all disputes end when someone neutral stands in front of the wall and says what everyone can see. We bring an engineer.", list: ["On site in 48 hours", "Report with photos", "One fixed price"], pic: "Lawyer in boots with a tape measure", edge: true, height: 10 }),
        part.stats([["7 of 10", "solved on site"], ["48 h", "until we're there"], ["€0", "for the first call"]], { bg: "theme:dark", size: 110 }),
        part.nudge({ h: "Get a grip\non it", t: "Monday morning is our busiest time. Friday afternoon is a close second.", b: ["Call now", "/contact"], bg: "theme:accent" }),
      ]],
      ["Builders", "/builders", () => [intro.plain("Builders", "Get paid\nfor it", "You did the work. We do the letters."), part.timeline({ h: "An unpaid\ninvoice", items: [["Day 1", "Check", "Is it due, is it complete, is it signed?"], ["Day 3", "Letter", "Short, with a date in it."], ["Day 14", "Security", "You may stop work, if you do it right."], ["Day 30", "Claim", "By now, most have paid."]] }), part.wide("Scaffolding at sunrise", 8)]],
      ["Owners", "/owners", () => [intro.beside("Owners", "Get it\nfixed", "A house is the most expensive thing you'll ever argue about."), part.faq({ h: "First\nquestions", items: [["How long is the guarantee?", "Usually five years for the building. It depends on your contract."], ["Can I keep part of the money?", "Often yes, but only a sensible amount and in writing."], ["The company is bankrupt. Now what?", "There may be insurance, a guarantee or a subcontractor. Send us everything."]] }), part.columns({ items: [["Before you sign", "We read the contract in two days."], ["While they build", "We come to the acceptance with you."], ["When it's done", "We write the list, they work it off."]], bg: "theme:surface", numbers: true })]],
      ["Tools", "/tools", () => [intro.plain("Tools", "Free papers", "Use them, change them, get coffee on them."), part.rows({ items: [["Site diary", "One page a day that wins cases", "Ask for it"], ["Defects letter", "Polite, firm, with a deadline", "Ask for it"], ["Acceptance checklist", "Sixty things to look at", "Ask for it"]], href: "/contact" })]],
      ["Contact", "/contact", () => [part.contact({ l: "Contact", h: "Where's\nthe site?", t: "Address, photos, contract. If you only have one of them, that's fine too.", b: ["Write to us", `mailto:${MAIL}`], cols: [["Office", "Container 4, Pier South\nGdańsk"], ["Phone", `${PHONE}\nfrom 7 in the morning`], ["Bring", "Contract\nPhotos\nBoots"]], pic: "Muddy boots by an office door", max: 190 })]],
    ],
  }),
);

/** Law: firms, solo lawyers, notaries, chambers and organisations. */
export const TEMPLATES: SiteTemplate[] = [law, family, defence, corporate, immigration, employment, patents, notary, injury, tax, wills, maritime, environmental, startup, entertainment, mediation, litigation, rights, chambers, art, construction];
