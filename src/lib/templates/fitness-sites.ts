import { palette, template, type Item } from "./design";
import type { SiteTemplate } from "./kit";
import { fitness } from "./fitness";

const MAIL = "hello@example.com";

const yoga = template(
  {
    id: "yoga",
    name: "Stillwater",
    kind: "Yoga studio",
    hint: "Warm sand and sage with a slowly flowing background, quiet serif and a breathing exercise on scroll.",
    theme: palette("Stillwater", ["#f7f1e8", "#ebe1d2", "#33302a", "#6b6457", "#5d6b4f", "#ffffff", "#39412f", "#f4efe2"], ["Newsreader", "Figtree"], { size: 17, radius: 24, extra: { sage: "#c3ccb2", blush: "#ecc9b4", clay: "#c98f6f" } }),
    look: { weight: 400, label: "plain", move: "blur", picture: "drift", headline: "focus", button: 99, corner: 28, tones: ["swatch:sage", "swatch:blush", "swatch:clay"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Classes", "/classes"], ["Teachers", "/teachers"], ["Prices", "/prices"]], ["Book a mat", "/classes"], { pin: true }),
    footer: () => foot.small([["Classes", "/classes"], ["Teachers", "/teachers"], ["Prices", "/prices"], ["Write to us", `mailto:${MAIL}`]], "© Stillwater Yoga. The kettle is always on.", { bg: "swatch:sage" }),
    pages: [
      ["Home", "/", () => [
        hero.center({ l: "Yoga above the old bakery", h: "Arrive tired.\nLeave lighter.", t: "Slow, well-taught yoga for ordinary bodies. Twelve mats, wooden floors and nobody checking the time.", b: ["Book your first class", "/classes"], pics: ["Sunlit studio with twelve mats laid out"], fx: { bg: { id: "aurora", amount: 40 } }, max: 132 }),
        part.story([["Breathe in", "Four slow counts through the nose. Let the ribs open sideways."], ["Hold", "Two counts. Soften the jaw, drop the shoulders."], ["Breathe out", "Six counts, a little longer than feels natural. That's the whole trick."]], { bg: "swatch:blush" }),
        part.rows({ l: "This week", h: "Three ways in", items: [["Slow flow", "Every morning at 7:30", "60 min"], ["Yin by candlelight", "Tuesday and Thursday, 20:00", "75 min"], ["Chair yoga", "Wednesday at 11:00", "45 min"]], href: "/classes" }),
        part.split({ l: "First time?", h: "You don't have\nto be bendy", t: "Wear something soft and come ten minutes early. We have mats, blocks and blankets, and your teacher will show you an easier version of everything.", b: ["Meet the teachers", "/teachers"], pic: "Teacher adjusting a student's shoulders gently", flip: true }),
        part.quote({ h: "“I came for my back. I stayed for the forty seconds after class when nobody wants to stand up.”", who: "Mirjana, member for six years" }),
      ]],
      ["Classes", "/classes", () => [intro.beside("Timetable", "Classes", "Same week, every week, so your body learns when to expect it."), part.tabs({ h: "Pick a day", pills: true, items: [["Mon to Wed", "**7:30** Slow flow with Iva\n**11:00** Chair yoga with Petar, Wednesday\n**18:30** Strong flow with Lena\n**20:00** Yin by candlelight, Tuesday"], ["Thu and Fri", "**7:30** Slow flow with Iva\n**18:30** Beginners with Lena\n**20:00** Yin by candlelight, Thursday"], ["Weekend", "**9:00** Long practice, 90 minutes\n**11:00** Yoga for two, Sunday\n**18:00** Breath and rest, Sunday"]] }), part.columns({ items: [["What to bring", "Water and soft clothes. Everything else is here."], ["How full it gets", "Twelve mats. If a class is full, join the list and we'll text you."], ["Late?", "The door closes when class starts, so the room can settle."]] })]],
      ["Teachers", "/teachers", () => [intro.center("Teachers", "Four calm\nvoices", "They have taught for 46 years between them and still take each other's classes."), part.team({ items: [["Iva Marin", "Slow flow, breath"], ["Lena Horvat", "Strong flow, beginners"], ["Petar Ilić", "Chair yoga, seniors"], ["Sana Aziz", "Yin and rest"]], cols: 4 }), part.manifesto({ h: "Nobody here will push you deeper into a pose. We would rather you came back tomorrow.", bg: "theme:surface" })]],
      ["Prices", "/prices", () => [intro.plain("Prices", "Simple prices", "No joining fee and no contract. Your first class is half price."), part.tiers({ items: [["One class", "€14", "drop in whenever", ["Any class", "Mat included"]], ["Ten classes", "€115", "valid for four months", ["Any class", "Share with one friend"], true], ["Every day", "€89", "a month", ["Unlimited classes", "Pause any time", "One guest a month"]]], b: ["Get started", `mailto:${MAIL}`] }), part.faq({ h: "Before you come", center: true, items: [["I haven't moved in years. Is that all right?", "Yes. Start with Beginners or Chair yoga and tell the teacher anything we should know."], ["Can I come while pregnant?", "After week twelve, with your doctor's agreement. Yin and Slow flow suit most people."], ["Do you have showers?", "Two, with towels to borrow."]] })]],
    ],
  }),
);

const boxing = template(
  {
    id: "boxing",
    name: "SOUTHPAW",
    kind: "Boxing gym",
    hint: "Red corner, black floor: the name wall to wall, round by round.",
    theme: palette("SOUTHPAW", ["#efeae2", "#dfd7ca", "#141110", "#5f5650", "#b81d18", "#ffffff", "#141110", "#efeae2"], ["Anton", "Work Sans"], { size: 17, extra: { leather: "#8a4b2c", canvas: "#cbbfae" } }),
    look: { weight: 400, caps: true, label: "tag", move: "slide", picture: "tone", tones: ["swatch:canvas", "theme:dark", "swatch:leather"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Classes", "/classes"], ["Coaches", "/coaches"], ["Join", "/join"]], ["Free round", "/join"], { bg: "theme:dark", pin: true }),
    footer: () => foot.giant("Southpaw", [["Gym", "Dock Street 9\nUnder the railway arches"], ["Open", "Mon to Fri 6 to 22\nSat 8 to 14"], ["Corner", `${MAIL}\nInstagram`]], "© Southpaw Boxing Club", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.wordmark({ l: "Boxing club", word: "Southpaw", h: "Learn to box.\nProperly.", t: "A real boxing gym with a real ring, for beginners, office workers and the occasional champion. No mirrors, no neon.", b: ["Try a free round", "/join"], pics: ["Two boxers sparring in a brick railway arch"], height: 8 }),
        part.strip(["Hands up", "Chin down", "Keep moving"], { bg: "theme:accent", size: 72 }),
        part.steps({ l: "Your first class", h: "Four rounds", items: [["Wrap", "A coach wraps your hands and shows you how."], ["Stance", "Feet first. Everything else comes from there."], ["Bag", "Three minutes on, one off. You'll feel it."], ["Talk", "Water, and a plan for next time."]] }),
        part.split({ l: "The arch", h: "Built in 1961,\nstill standing", t: "Four generations have trained under these trains. The ring has been re-covered eleven times. The bell is the original.", pic: "Old boxing bell mounted on brick", edge: true, bg: "theme:dark", b: ["Meet the coaches", "/coaches"] }),
        part.stats([["3", "national champions"], ["240", "members, aged 9 to 74"], ["0", "contracts"]], { size: 130 }),
        part.nudge({ h: "First round's\non us", t: "Bring trainers and water. We have gloves.", b: ["Book it", "/join"], bg: "theme:surface" }),
      ]],
      ["Classes", "/classes", () => [intro.plain("Classes", "The card", "Every class is an hour: twelve rounds, one minute between.", { max: 260 }), part.listing({ items: [["Foundations", "Stance, jab, cross and how to breathe while doing all three.", "Mon, Wed, Fri / 18:00", ["Book", "/join"]], ["Bag work", "Hard rounds on the heavy bag. No contact, plenty of sweat.", "Every day / 7:00 and 12:15", ["Book", "/join"]], ["Sparring", "By invitation from your coach. Head guards on.", "Tue, Thu / 19:30", ["Ask a coach", "/coaches"]], ["Juniors", "Ages 9 to 15. Discipline, fitness and homework first.", "Mon to Thu / 16:30", ["Book", "/join"]]] })]],
      ["Coaches", "/coaches", () => [intro.beside("In your corner", "Coaches", "All of them have fought. All of them will be nice about your footwork."), part.team({ items: [["Dez Morrow", "Head coach, 41 pro fights"], ["Ruth Amadi", "Olympic squad 2016"], ["Vlad Petrov", "Bag work, strength"]], cols: 3, tall: 6 }), part.quote({ h: "“Dez told me on day one that I dropped my left. Nine years later he still tells me.”", who: "Carl, member since the old roof", bg: "theme:dark" })]],
      ["Join", "/join", () => [intro.plain("Join", "Pick your\nweight", "Monthly, cancel with a text. Gloves free for the first month."), part.tiers({ items: [["Light", "€39", "a month, one class a week", ["Any class", "Glove hire"]], ["Middle", "€65", "a month, all classes", ["Every class", "Open gym", "Two guest passes"], true], ["Heavy", "€140", "a month, with a coach", ["Everything in Middle", "Four sessions one to one", "Sparring when ready"]]], b: ["Join", `mailto:${MAIL}`], bg: "theme:surface" }), part.visit({ l: "Find us", h: "Under the\narches", address: "Dock Street, London, United Kingdom", t: "Dock Street 9. Follow the sound of the bell." })]],
    ],
  }),
);

const crosstraining = template(
  {
    id: "crosstraining",
    name: "Foundry 21",
    kind: "Cross-training gym",
    hint: "Whiteboard and chalk: the workout of the day opens the site as one giant number.",
    theme: palette("Foundry 21", ["#15171a", "#22252a", "#f2f1ec", "#a9abad", "#ffb400", "#15171a", "#0c0d0f", "#f2f1ec"], ["Barlow Condensed", "Inter"], { extra: { steel: "#4a525b", chalk: "#d8d6ce" } }),
    look: { weight: 700, caps: true, label: "mono", move: "rise", picture: "hoverzoom", tones: ["swatch:steel", "theme:surface", "swatch:chalk"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => [nav.notice("Beginners' course starts Monday. Six places left.", "theme:accent"), nav.bar([["Programme", "/programme"], ["Beginners", "/beginners"], ["Visit", "/visit"]], ["Drop in", "/visit"], { outline: true })],
    footer: () => foot.desk("A cross-training gym in an old iron foundry. Coached classes from 6 in the morning, chalk included.", [["Train", "[Programme](/programme)\n[Beginners](/beginners)"], ["Come by", "[Visit](/visit)\nOpen gym, Sat 10 to 14"]], "© Foundry 21", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.number({ l: "Workout of the day", figure: "21-15-9", h: "Thrusters and pull-ups, for time", t: "Under ten minutes is good. Finishing is better. Somebody will count for you.", b: ["Do it with us", "/visit"], pics: ["Barbell loaded on a rubber floor, chalk in the air"] }),
        part.columns({ h: "How we train", numbers: true, items: [["Coached, always", "One coach to twelve people. You're never left alone with a barbell you don't understand."], ["Scaled to you", "The same workout, the right weight. Grandmothers and firefighters on one whiteboard."], ["Measured", "We write everything down, so in March you can laugh at January."]] }),
        part.bento({ l: "Inside", h: "600 square metres of floor", items: [["Rig", "24 metres long", "Room for thirty people to hang at once, which is a sight."], ["Bars", "40 barbells", "Checked and oiled weekly."], ["Rowers", "16 of them", "Nobody's favourite."], ["After", "Coffee bar, long table, bad jokes", "Half of our members say this is the real workout."]], pic: "Long steel rig with rings hanging", fills: ["theme:accent", "theme:surface", "swatch:steel", "theme:surface"] }),
        part.quotes({ h: "On the whiteboard", items: [["First pull-up at 52. I rang the bell so hard it fell off.", "Gordana"], ["Best hour of my day, and I own a bakery.", "Nikola"], ["They noticed when I missed a week. They called.", "Aisha"]] }),
        part.invite({ h: "Come and\nget chalky", t: "Your first session is free and starts with a conversation, not a test.", b: ["Book a free session", "/visit"], bg: "theme:accent" }),
      ]],
      ["Programme", "/programme", () => [intro.beside("Week 47", "The week", "Posted every Sunday night. No peeking, no skipping leg day."), part.specs({ h: "Six days,\nsix reasons", items: [["Monday", "Back squat 5 x 5, short sprint on the rower"], ["Tuesday", "Gymnastics skills, twelve-minute circuit"], ["Wednesday", "Long and slow in pairs, 30 minutes"], ["Thursday", "Clean and jerk, build to a heavy single"], ["Friday", "Benchmark workout, music loud"], ["Saturday", "Team workout, then breakfast"]] }), part.wide("Class of twelve mid-workout, coach at the whiteboard", 8), part.facts(["6:00", "7:15", "12:00", "17:00", "18:15", "19:30"], { bg: "theme:surface" })]],
      ["Beginners", "/beginners", () => [intro.picture("On-ramp", "Four weeks\nto ready", "Eight small-group sessions that teach every movement slowly, before you ever see a clock.", "Coach showing a squat to three beginners"), part.timeline({ h: "What happens\nwhen", items: [["Week 1", "Squat, hinge, press", "With a broomstick. Everybody starts with the broomstick."], ["Week 2", "Lift from the floor", "Deadlifts, and how to put things down again."], ["Week 3", "Hang and pull", "Rings, bands, first steps to a pull-up."], ["Week 4", "Your first class", "With your group and the same coach."]] }), part.nudge({ h: "Next course:\nMonday", t: "€120 for all eight sessions, and the first month of membership is half price.", b: ["Save my place", `mailto:${MAIL}`], bg: "theme:surface" })]],
      ["Visit", "/visit", () => [part.contact({ l: "Visit", h: "Drop in", t: "Passing through? A single class is €18. Living nearby? The first one is free.", b: ["Tell us when", `mailto:${MAIL}`], cols: [["Address", "Foundry Lane 21\nBehind the station"], ["Open", "Mon to Fri 6 to 21\nSat 9 to 14"], ["Call", "+00 000 000 000"]], pic: "Red brick foundry with roller door open", max: 210 })]],
    ],
  }),
);

const pilates = template(
  {
    id: "pilates",
    name: "Linea",
    kind: "Pilates studio",
    hint: "Bone, plum and long thin lines, with an off-centre layout and private sessions.",
    theme: palette("Linea", ["#f4f0ee", "#e7dedb", "#2e1f29", "#6f5d68", "#5c2a45", "#ffffff", "#2e1f29", "#f4e9e6"], ["Italiana", "Red Hat Display"], { size: 17, extra: { mauve: "#c9adb9", stone: "#d9cfc6" } }),
    look: { weight: 400, label: "caps", move: "fade", picture: "wipe", tones: ["swatch:mauve", "swatch:stone"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.line("Reformer and mat,\nsix people at most", [["Method", "/method"], ["Sessions", "/sessions"], ["Studio", "/studio"]]),
    footer: () => foot.mail("Reserve a session", MAIL, "© Linea Pilates, by appointment"),
    pages: [
      ["Home", "/", () => [
        hero.offset({ l: "Pilates", h: "Long, strong\nand quiet", t: "Reformer classes for six and private sessions for one. Precise work that changes how you stand in a room.", b: ["Reserve", "/sessions"], b2: ["The method", "/method"], pics: ["Woman stretching on a reformer, side light"] }),
        part.manifesto({ h: "Ten slow repetitions done well are worth more than a hundred in a hurry.", max: 72 }),
        part.stagger({ items: [["Reformer", "Six people, springs and straps"], ["Mat", "The classical series on the floor"], ["Private", "One teacher, one hour, one plan"], ["Pre and postnatal", "With our physiotherapist"]] }),
        part.split({ l: "For backs", h: "Desk by day,\nspine by evening", t: "Most people come to us with a sore lower back and a chair to blame. After ten sessions they usually forget to mention it.", list: ["Assessment before you begin", "Small groups, always the same teacher", "Notes kept after each session"], pic: "Close-up of a hand on a lower back", bg: "theme:accent", flip: true, height: 10 }),
        part.nudge({ h: "Begin with\na private hour", t: "We look at how you move and suggest where to start.", b: ["Book the first hour", "/sessions"] }),
      ]],
      ["Method", "/method", () => [intro.center("Method", "Six principles", "Joseph Pilates wrote them down almost a century ago. We haven't found a reason to change them."), part.cards({ items: [["One", "Breath", "It sets the pace and does half of the work."], ["Two", "Centre", "Every movement starts between ribs and hips."], ["Three", "Control", "No swinging, no dropping."], ["Four", "Precision", "A few centimetres make the difference."], ["Five", "Focus", "An hour without your phone."], ["Six", "Flow", "One movement ends where the next begins."]], cols: 3, border: true }), part.wide("Reformer springs and wooden frame, very close", 7)]],
      ["Sessions", "/sessions", () => [intro.plain("Sessions", "Choose your\npace", "All sessions last 55 minutes. Cancel up to twelve hours before."), part.prices({ h: "Prices", groups: [["Small group", [["Reformer, single", "€28", "Six people"], ["Reformer, ten", "€240", "Four months"], ["Mat, single", "€16", "Eight people"]]], ["Private", [["First hour", "€60", "With assessment"], ["Private session", "€75", "One to one"], ["Duet", "€95", "For two, together"]]]] }), part.invite({ h: "See you on Tuesday?", b: ["Write to us", `mailto:${MAIL}`], bg: "swatch:stone", max: 110 })]],
      ["Studio", "/studio", () => [intro.picture("Studio", "Two rooms,\ntall windows", "On the third floor, above the noise. There is a lift, and there are stairs if you want to show off.", "Bright room with six reformers"), part.team({ h: "Teachers", items: [["Alma Rinaldi", "Founder, classical Pilates"], ["Joan Meyer", "Physiotherapist"], ["Teo Brand", "Reformer, men's class"]], cols: 3 }), part.visit({ l: "Where", h: "Third floor", address: "Via Solferino, Milan, Italy", t: "Ring for Linea, third bell from the top.", bg: "theme:surface" })]],
    ],
  }),
);

const spinning = template(
  {
    id: "spinning",
    name: "AFTERGLOW",
    kind: "Indoor cycling",
    hint: "Night ride: magenta light on black, playlists as classes and giant running words.",
    theme: palette("AFTERGLOW", ["#0d0714", "#1d1029", "#fbeffa", "#bfa6c6", "#ff4fa0", "#16040f", "#07030b", "#fbeffa"], ["Unbounded", "Figtree"], { size: 17, radius: 18, extra: { violet: "#6a2bd9", ember: "#ff8a4c" } }),
    look: { weight: 700, label: "dot", move: "blur", picture: "hoverzoom", headline: "letters", button: 99, tones: ["swatch:violet", "theme:accent", "swatch:ember"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Rides", "/rides"], ["Instructors", "/instructors"], ["Prices", "/prices"]], ["Book a bike", "/rides"], { pin: true }),
    footer: () => foot.invite("Lights off\nat seven.", ["Book a bike", "/rides"], [["Studio", "Basement, Tivoli 3\n42 bikes, 2 shower rooms"], ["Included", "Shoes, towels, water"], ["Follow", "Instagram\nPlaylists on Spotify"]], "© Afterglow Ride"),
    pages: [
      ["Home", "/", () => [
        hero.ticker({ l: "45 minutes in the dark", h: "Ride the\nchorus", t: "Forty-two bikes, one very good sound system and a playlist that knows when you're about to give up.", b: ["Book a bike", "/rides"], b2: ["First ride free", "/prices"], words: ["Climb", "Sprint", "Sing", "Repeat"], size: 150, pics: ["Rider standing on pedals in pink light", "Whole room in motion blur", "Instructor with headset laughing"], max: 130, fx: { bg: { id: "aurora", amount: 60 } } }),
        part.rows({ l: "Tonight", h: "On the decks", items: [["Disco hills", "Nora, 18:00", "6 bikes left"], ["90s sprint", "Kai, 19:00", "2 bikes left"], ["Slow burn", "Imani, 20:15", "11 bikes left"]], href: "/rides" }),
        part.story([["Warm up", "Two songs to find your legs. Nobody can see you, which helps."], ["Climb", "The bass drops, the resistance goes up. You'll want to sit. Don't."], ["Sprint", "Thirty seconds, three times. The lights do something special here."], ["Glow", "Last song, slow legs, big grin."]], { bg: "theme:surface", side: true }),
        part.stats([["45", "minutes"], ["42", "bikes"], ["11 kW", "of sound"]], { size: 110 }),
        part.quotes({ h: "Overheard in the changing room", items: [["I hate cycling. I've been here ninety times.", "Marta"], ["It's a club where you leave healthier.", "Dušan"], ["I cried in a good way during the Whitney song.", "Anonymous, bike 17"]] }),
      ]],
      ["Rides", "/rides", () => [intro.center("Rides", "Pick your\nplaylist", "The rides are built around music, so choose by mood.", { fx: { bg: { id: "aurora", amount: 40 } } }), part.cards({ items: [["Easy", "Slow burn", "Soul and long climbs. The best first ride."], ["Medium", "Disco hills", "Hands up, resistance up."], ["Hard", "90s sprint", "Fast, loud, over before you know it."], ["Medium", "Guilty pleasures", "Songs you'd deny liking."], ["Hard", "Bass camp", "Drum and bass, 60 minutes."], ["Easy", "Sunday reset", "Half the speed, twice the stretching."]], fills: ["theme:surface", "swatch:violet", "theme:accent"] }), part.nudge({ h: "Reserve\nyour bike", t: "Booking opens every Monday at noon. Row two goes first.", b: ["Book by email", `mailto:${MAIL}`] })]],
      ["Instructors", "/instructors", () => [intro.plain("Instructors", "Part coach,\npart DJ", "They ride the same bikes, only with a microphone."), part.team({ items: [["Nora Vale", "Disco, funk"], ["Kai Lindt", "90s, hip hop"], ["Imani Osei", "Soul, gospel"], ["Théo Blanc", "House, techno"]] }), part.strip(["Nora", "Kai", "Imani", "Théo"], { size: 110, right: true, bg: "swatch:violet" })]],
      ["Prices", "/prices", () => [intro.beside("Prices", "Rides", "Shoes, towel and water are always included.", { max: 170 }), part.tiers({ items: [["First ride", "Free", "one per person", ["Any ride", "Help with your bike"]], ["Five rides", "€75", "valid for two months", ["Any ride", "Book a week ahead"], true], ["All in", "€129", "a month", ["Unlimited rides", "Book two weeks ahead", "Bring a friend on Fridays"]]], b: ["Get it", `mailto:${MAIL}`] }), part.faq({ h: "New here?", items: [["Do I need to be fit?", "No. You control the resistance, and it's dark."], ["What do I wear?", "Leggings or shorts. We lend you the shoes."], ["Is it very loud?", "Yes. Earplugs are free at the desk."]] })]],
    ],
  }),
);

const runclub = template(
  {
    id: "run-club",
    name: "Milk Run",
    kind: "Running club",
    hint: "Friendly off-white and tomato: a stepped headline, weekly routes and breakfast.",
    theme: palette("Milk Run", ["#fdfbf4", "#f1ecdc", "#20304a", "#5a6579", "#d3361f", "#ffffff", "#20304a", "#fdfbf4"], ["Epilogue", "Epilogue"], { size: 17, radius: 8, extra: { milk: "#cfe0ea", toast: "#e8b56a" } }),
    look: { weight: 700, label: "dash", move: "slide", picture: "hoverzoom", tones: ["swatch:milk", "swatch:toast", "theme:accent"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Routes", "/routes"], ["Marathon group", "/marathon"], ["About", "/about"]], ["Run with us", "/routes"]),
    footer: () => foot.giant("Milk Run", [["Meet", "Saturdays, 7:30\nThe blue café door"], ["Say hello", `${MAIL}\nStrava club`], ["Pace", "Yours"]], "Free since 2014. Bring a friend."),
    pages: [
      ["Home", "/", () => [
        hero.steps({ l: "Saturdays, 7:30", h: "Run first,\nbreakfast\nafter", t: "A free running club that meets at a café, so there's always a reason to finish.", b: ["See Saturday's route", "/routes"], pics: ["Group of runners crossing a bridge at sunrise", "Pancakes and coffee"] }),
        part.cards({ h: "Three groups,\none table", items: [["5 km", "Slow milk", "Run a bit, walk a bit, talk the whole way."], ["8 km", "Semi-skimmed", "A steady pace. You can still finish a sentence."], ["12 km", "Espresso", "Fast and hilly, first at the pastries."]], fills: ["swatch:milk", "swatch:toast", "theme:accent"] }),
        part.statement({ l: "Rules", h: "Nobody runs alone. Nobody is last, because somebody always runs with them. And whoever forgot their wallet does the dishes.", fill: true }),
        part.slider({ h: "Last Saturday", pics: ["Forty runners outside a café", "Sprint finish past the market", "Dog in a running vest", "High five in the rain"] }),
        part.join({ h: "Get the Friday note", t: "The route, the weather and what's in the oven. One email a week.", b: "Send it to me", bg: "swatch:milk" }),
      ]],
      ["Routes", "/routes", () => [intro.beside("Routes", "Where we go", "All of them start and end at the blue door."), part.listing({ items: [["River loop", "Flat and wide, with ducks. Good for a first run.", "5 km", ["Open map", "https://maps.google.com"]], ["Fortress and back", "One proper hill, one proper view.", "8 km", ["Open map", "https://maps.google.com"]], ["Three bridges", "The long one. Drink before you leave.", "12 km", ["Open map", "https://maps.google.com"]]] }), part.visit({ l: "Start", h: "The blue door", address: "Dunavska, Novi Sad, Serbia", t: "Be there at 7:25. We leave when the bell rings.", bg: "theme:surface" })]],
      ["Marathon group", "/marathon", () => [intro.plain("Marathon group", "Sixteen weeks\nto 42.2", "Every spring, about thirty of us train for a marathon together. Last year all but one finished, and he had the flu."), part.timeline({ h: "The plan", items: [["Weeks 1 to 4", "Build a habit", "Three easy runs a week, none of them heroic."], ["Weeks 5 to 10", "Go longer", "Long Sundays from 16 to 26 km."], ["Weeks 11 to 14", "The big ones", "Two runs over 30 km, then cake."], ["Weeks 15 and 16", "Rest", "The hardest part, everybody says so."]] }), part.nudge({ h: "Starts on\n6 January", t: "Free, like everything here. You need to be able to run 10 km.", b: ["Count me in", `mailto:${MAIL}`], bg: "swatch:toast" })]],
      ["About", "/about", () => [intro.picture("About", "It started with\nfour people", "One of them owned a café. That turned out to be important.", "First four members in 2014, slightly out of breath"), part.stats([["412", "Saturdays"], ["70+", "runners most weeks"], ["9", "marriages, so far"]]), part.quote({ h: "“I moved here knowing nobody. Now I can't cross the street without someone shouting my split times.”", who: "Hannah, slow milk", bg: "theme:surface" })]],
    ],
  }),
);

const trainer = template(
  {
    id: "personal-trainer",
    name: "Sam Okoye",
    kind: "Personal trainer",
    hint: "One person, one promise: a portrait and their words first, then method and prices.",
    theme: palette("Sam Okoye", ["#ffffff", "#f1f3ee", "#16201a", "#58635b", "#1c6b43", "#ffffff", "#12241a", "#eef6ee"], ["Bricolage Grotesque", "Inter"], { size: 17, radius: 16, extra: { lime: "#d4f26a", fern: "#9fc3a8" } }),
    look: { weight: 600, label: "plain", move: "rise", picture: "slowzoom", button: 12, tones: ["swatch:fern", "swatch:lime", "theme:surface"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Method", "/method"], ["Results", "/results"], ["Prices", "/prices"]], ["Free call", `mailto:${MAIL}`], { outline: true }),
    footer: () => foot.invite("Shall we\nstart?", ["Book a free call", `mailto:${MAIL}`], [["Train", "Private gym in Porto\nor online, anywhere"], ["Reach me", `${MAIL}\n+000 000 000`], ["Hours", "Mon to Fri, 6 to 20"]], "© Sam Okoye, certified strength coach"),
    pages: [
      ["Home", "/", () => [
        hero.quote({ l: "Personal training", h: "I help busy people get strong in three hours a week, without giving up bread.", who: "Sam Okoye, strength coach since 2011", t: "One-to-one training in Porto and a plan you can follow anywhere. No shouting, no selfies.", b: ["Book a free call", `mailto:${MAIL}`], b2: ["How it works", "/method"], pics: ["Portrait of Sam leaning on a squat rack, smiling"], max: 64 }),
        part.stats([["13 years", "of coaching"], ["380", "clients"], ["2.4 years", "is how long most stay"]], { bg: "swatch:lime" }),
        part.columns({ h: "Who I work with", items: [["Beginners over 40", "You were fit once, or never. Both are fine starting points."], ["Desk workers", "Neck, back, hips. We fix the usual suspects first."], ["New parents", "Short sessions, flexible times, babies welcome."]] }),
        part.split({ l: "Online", h: "Can't make it\nto Porto?", t: "You get the same plan in your phone, a video call every two weeks, and an answer to every question within a day.", list: ["Plan for your equipment", "Form checks on video", "Cancel any month"], b: ["Compare prices", "/prices"], pic: "Phone on a mat showing a training plan", flip: true }),
        part.faq({ h: "What people\nask first", items: [["Do I need to diet?", "No. We'll add a few things to your plate before we take anything away."], ["I have an old injury.", "Tell me on the call. I work with two physiotherapists and will send you there first if needed."], ["How soon will I see results?", "You'll feel different in three weeks and see it in about ten."]], bg: "theme:surface" }),
      ]],
      ["Method", "/method", () => [intro.plain("Method", "Boring things,\ndone weekly", "There is no secret. There is a plan, a bit of patience and somebody who notices when you don't show up."), part.steps({ h: "How we begin", items: [["Call", "Fifteen minutes. We see if we get along."], ["Test", "How you move, what you can lift, how you sleep."], ["Plan", "Twelve weeks, written for you."], ["Review", "Every four weeks we adjust."]] }), part.wide("Sam correcting a kettlebell swing", 8)]],
      ["Results", "/results", () => [intro.beside("Results", "In their\nown words", "I don't publish body photos. Ask any of these people and they'll tell you."), part.listing({ items: [["Teresa, 58", "“I carried my own suitcase up four floors in Lisbon. I nearly cried on the landing.”", "Two years", ["Her plan", "/method"]], ["Bruno, 34", "“My back stopped hurting in week five. I'd had that pain since university.”", "Eight months", ["His plan", "/method"]], ["Ana and Luís", "“We train together on Tuesdays. It's cheaper than couples therapy.”", "Three years", ["Their plan", "/method"]]] })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Clear prices", "The first call is free. After that you know exactly what it costs."), part.tiers({ items: [["Online", "€95", "a month", ["Personal plan", "Two video calls", "Answers in a day"]], ["In person", "€240", "a month, once a week", ["Four sessions", "Plan for home", "Monthly review"], true], ["All in", "€430", "a month, twice a week", ["Eight sessions", "Food coaching", "Any time of day"]]], b: ["Start", `mailto:${MAIL}`] }), part.facts(["No contract", "Pause for holidays", "First month back if we don't click"])]],
    ],
  }),
);

const climbing = template(
  {
    id: "climbing",
    name: "Overhang",
    kind: "Climbing gym",
    hint: "Coloured holds as tiles, graded routes and a playful, chunky headline.",
    theme: palette("Overhang", ["#f0f0ea", "#e0dfd5", "#1d1b2e", "#5c5a6c", "#4b34d6", "#ffffff", "#1d1b2e", "#f0f0ea"], ["Syne", "Work Sans"], { size: 17, radius: 26, extra: { lemon: "#f7dd4a", coral: "#ff8b6e", jade: "#7ed3b2" } }),
    look: { weight: 700, label: "dot", move: "rise", picture: "unzoom", button: 99, corner: 26, tones: ["swatch:coral", "swatch:jade", "swatch:lemon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Walls", "/walls"], ["Courses", "/courses"], ["Prices", "/prices"]], ["Day pass", "/prices"]),
    footer: () => foot.desk("1,400 square metres of walls, a café that does proper soup, and new routes every Tuesday.", [["Climb", "[Walls](/walls)\n[Courses](/courses)"], ["Visit", "[Prices](/prices)\nOpen 9 to 23"]], "© Overhang Climbing", { bg: "swatch:lemon" }),
    pages: [
      ["Home", "/", () => [
        hero.bento({ l: "Indoor climbing", h: "Fall off.\nTry again.\nGet chips.", t: "Boulders and ropes for people who have never climbed and people who never stop.", b: ["Get a day pass", "/prices"], fact: ["140", "routes, a third of them new each month"], note: ["First time? Shoes are free", "Every weekday before four, no booking needed."], pics: ["Climber reaching for a yellow hold", "Chalky hands", "Kids' wall with giant holds"], tiles: ["theme:accent", "swatch:lemon", "swatch:coral"] }),
        part.grid({ l: "Pick a colour", h: "Every colour is a grade", items: [["Yellow", "First day, first ladder"], ["Green", "You own shoes now"], ["Red", "You talk about shoes now"], ["Black", "We don't know how either"]], cols: 4, tall: 4, go: ["See the walls →", "/walls"] }),
        part.strip(["Allez", "Just one more", "Is that a foothold?", "Send it"], { bg: "swatch:jade", size: 56 }),
        part.split({ l: "Kids and school groups", h: "They'll sleep\nvery well", t: "Coached sessions for ages five and up. Harnesses in every size, patience in extra large.", b: ["Kids' courses", "/courses"], pic: "Child in a harness giving a thumbs up", bg: "swatch:coral" }),
        part.nudge({ h: "Wall's open\ntill eleven", t: "Come after work. The soup lasts till nine.", b: ["Buy a pass", "/prices"] }),
      ]],
      ["Walls", "/walls", () => [intro.beside("Walls", "Up is up", "Four areas, reset one at a time so your project doesn't vanish overnight."), part.feature({ h: "What's inside", pic: "Main wall with ropes, seen from the café", items: [["The Slab", "Balance, trust, no arms"], ["The Cave", "Upside down, all arms"], ["Rope hall", "14 metres, 62 lines"], ["Training room", "Boards, rings, weights"]] }), part.mosaic({ pics: ["Route setter on a ladder", "Row of coloured holds", "Climber mid-jump", "Friends on the mat", "View from the top"] })]],
      ["Courses", "/courses", () => [intro.center("Courses", "Learn the\nropes", "Literally, in one of them."), part.cards({ items: [["2 hours", "First boulders", "Warm up, fall safely, climb ten things. €25."], ["2 evenings", "Rope licence", "Knots, belaying and trust. €70."], ["8 weeks", "Movement", "Technique for people stuck on red. €160."], ["Saturdays", "Kids' club", "Ages 5 to 12, ninety minutes. €80 a term."]], cols: 4, fills: ["swatch:lemon", "swatch:jade", "theme:accent", "swatch:coral"], tall: 4 }), part.faq({ h: "Fear of\nheights?", items: [["Is it safe?", "Mats are 30 cm deep and we check every harness. Falling is most of the sport."], ["What do I wear?", "Anything you can squat in. Short nails help."], ["Can I come alone?", "To the boulders, always. You'll be talking to someone in five minutes."]] })]],
      ["Prices", "/prices", () => [intro.plain("Prices", "Pay and play", "Day passes are valid all day, so go for lunch and come back."), part.prices({ h: "At the desk", groups: [["Entry", [["Day pass", "€14", "Any wall"], ["Student, senior", "€11", "With a card"], ["Under 12", "€8", "With an adult"]]], ["Month", [["Monthly", "€55", "Unlimited"], ["Yearly", "€490", "Two months free"], ["Family", "€120", "Up to five people"]]], ["Hire", [["Shoes", "€4", "Free on your first day"], ["Harness", "€4", ""], ["Chalk", "€2", "Liquid or powder"]]]] }), part.visit({ l: "Find us", h: "The big shed", address: "Industrijska, Ljubljana, Slovenia", t: "Look for the building with a mountain painted on it.", bg: "theme:surface" })]],
    ],
  }),
);

const swimming = template(
  {
    id: "swim-school",
    name: "Lido Lane",
    kind: "Swim club",
    hint: "Deep-water blue with a full first screen, lane times and adult beginners.",
    theme: palette("Lido Lane", ["#f3f9fa", "#dcecef", "#0b2b3c", "#476170", "#00667f", "#ffffff", "#062838", "#e9f8fa"], ["Red Hat Display", "Red Hat Display"], { size: 17, radius: 12, extra: { aqua: "#8fdbe0", tile: "#c6e6ea", buoy: "#ffb27a" } }),
    look: { weight: 600, label: "caps", move: "blur", picture: "drift", headline: "words", button: 99, tones: ["swatch:aqua", "swatch:tile", "swatch:buoy"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Lessons", "/lessons"], ["Lane times", "/lanes"], ["The pool", "/pool"]], ["Join a group", "/lessons"], { bg: "theme:dark" }),
    footer: () => foot.giant("Lido Lane", [["Pool", "Embankment 40\n50 m, 26 °C, outdoors"], ["Open", "May to October\n6 to 21"], ["Ask", MAIL]], "© Lido Lane Swim Club"),
    pages: [
      ["Home", "/", () => [
        hero.photo({ l: "Outdoor pool, 50 metres", h: "The water's\nlovely. Really.", t: "Lessons, lanes and early mornings at the city's last open-air pool. For nervous beginners and people with their own goggles.", b: ["Find a group", "/lessons"], facts: [["26 °C", "all season"], ["8 lanes", "two always free"], ["6:00", "first swim"]], fx: { bg: { id: "gradient", amount: 40 } }, rows: 11 }),
        part.split({ l: "Adult beginners", h: "It's not\ntoo late", t: "One in five adults can't swim. Our Tuesday group starts in the shallow end with people who feel exactly the same.", b: ["Beginner lessons", "/lessons"], pic: "Teacher and adult student holding a float", flip: true }),
        part.timeline({ h: "A day at\nthe pool", bg: "theme:surface", items: [["6:00", "Early lanes", "Mist on the water, nobody talks. Heaven."], ["10:00", "Parents and babies", "Warm corner, songs, a lot of splashing."], ["16:00", "School groups", "Loud. You've been warned."], ["19:00", "Evening club", "Coached lengths, then the sauna."]] }),
        part.cards({ items: [["Breath", "Exhale under water", "It sounds simple. It is 80% of swimming."], ["Balance", "Lie on the water", "It will hold you, we promise."], ["Rhythm", "Then the strokes", "Only now do we talk about arms."]], h: "How we teach", fills: ["swatch:tile", "swatch:aqua", "theme:accent"] }),
        part.invite({ h: "Bring a towel", t: "Trial lessons cost €10 and come with borrowed goggles.", b: ["Book a trial", `mailto:${MAIL}`] }),
      ]],
      ["Lessons", "/lessons", () => [intro.plain("Lessons", "Find your\ndepth", "Groups of six, same teacher all term, ten lessons."), part.tabs({ h: "Who is it for?", items: [["Adults", "**Tuesday 19:00** Absolute beginners, €150\n**Thursday 19:00** From breaststroke to front crawl, €150\n**Saturday 9:00** Better technique, €170"], ["Children", "**Monday 16:00** Ages 4 to 6, €120\n**Wednesday 16:00** Ages 7 to 10, €120\n**Friday 16:00** Squad, by trial, €140"], ["One to one", "**Any day** 30 minutes, €35\n**Any day** Five lessons, €160\nGood for deep fear and short deadlines."]] }), part.team({ h: "In the water with you", items: [["Ines Kolar", "Adults, front crawl"], ["Marcus Bell", "Children"], ["Yuki Tan", "Squad, technique"]], cols: 3 })]],
      ["Lane times", "/lanes", () => [intro.beside("Lane times", "Lanes", "Keep right, pass on the left, smile at the wall.", { max: 190 }), part.specs({ h: "This season", items: [["Mon to Fri", "6:00 to 9:30, all eight lanes"], ["Mon to Fri", "12:00 to 14:00, four lanes"], ["Weekends", "7:00 to 10:00, all eight lanes"], ["Single swim", "€6, ten for €50"], ["Season card", "€180, May to October"]] }), part.wide("Empty lanes at dawn from above", 8)]],
      ["The pool", "/pool", () => [intro.picture("The pool", "Open since\n1934", "Saved from demolition by swimmers, twice. We still have the banners.", "Art deco diving tower against the sky"), part.mosaic({ pics: ["Diving tower", "Blue tiles with water light", "Wooden changing cabins", "Old photograph of the opening", "Evening sun on lanes"] }), part.visit({ l: "Getting here", h: "By the river", address: "Embankment, Budapest, Hungary", t: "Tram 2 stops at the gate. Bikes go under the plane trees." })]],
    ],
  }),
);

const jiujitsu = template(
  {
    id: "martial-arts",
    name: "Kaizen Academy",
    kind: "Martial arts",
    hint: "Ink, rice paper and one red mark, with a belt path from white to black.",
    theme: palette("Kaizen Academy", ["#f5f1e6", "#e9e2d0", "#1a1a1a", "#5f5a4f", "#a5281b", "#ffffff", "#1a1a1a", "#f5f1e6"], ["Oswald", "IBM Plex Sans"], { extra: { ink: "#3a3936", rice: "#d9cfb8", indigo: "#2c3f63" } }),
    look: { weight: 500, caps: true, label: "mono", move: "fade", picture: "tone", tones: ["swatch:ink", "swatch:rice", "swatch:indigo"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.local([["Questions?", "+00 000 000 000"], ["Next intro class", "Saturday, 10:00"]], [["Programmes", "/programmes"], ["Belt path", "/path"], ["Instructors", "/instructors"], ["Visit", "/visit"]], ["Try a class", "/visit"]),
    footer: () => foot.desk("Jiu-jitsu and judo for adults and children. Family run since 1998.", [["Academy", "[Programmes](/programmes)\n[Belt path](/path)"], ["Visit", "[Instructors](/instructors)\n[Find us](/visit)"]], "© Kaizen Academy", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.split({ l: "Jiu-jitsu and judo", h: "One percent\nbetter,\nevery day", t: "You won't win on your first day. You won't lose either. You'll learn how to fall, get up and bow.", b: ["Try a class", "/visit"], b2: ["Programmes", "/programmes"], pics: ["Two students gripping sleeves, white gis, dark hall"], edge: true, height: 11 }),
        part.columns({ numbers: true, items: [["Respect", "We bow when we enter and shake hands when we leave."], ["Technique", "The smaller person can win. That's the whole point."], ["Patience", "A black belt is a white belt who kept coming back."]] }),
        part.feature({ l: "Programmes", h: "Find your class", pic: "Children lined up on the mat by height", items: [["Little tigers", "Ages 4 to 7"], ["Juniors", "Ages 8 to 14"], ["Fundamentals", "Adults, first year"], ["Advanced", "Blue belt and up"], ["Women's class", "Taught by women"]], b: ["All programmes", "/programmes"], flip: true, bg: "theme:surface" }),
        part.quote({ h: "“My daughter used to hide behind me. Last month she led the warm-up for twenty children.”", who: "Father of Lucía, 9", bg: "theme:accent" }),
        part.stats([["26", "years on the same street"], ["14", "home-grown black belts"], ["310", "students"]]),
      ]],
      ["Programmes", "/programmes", () => [intro.plain("Programmes", "Start where\nyou stand", "Every programme begins with a free week and a borrowed uniform."), part.cards({ items: [["Ages 4 to 7", "Little tigers", "Balance, rolling, listening. 40 minutes."], ["Ages 8 to 14", "Juniors", "Real technique and first competitions."], ["Adults", "Fundamentals", "The twenty moves you'll use forever."], ["Adults", "Advanced", "Open to blue belts and above."], ["Women", "Women's class", "Self-defence and sparring, no pressure."], ["Everyone", "Open mat", "Sunday mornings, all belts, no teacher."]], fills: ["theme:surface", "swatch:indigo", "theme:dark"] }), part.nudge({ h: "First week\nis free", t: "Write to us and we'll have a uniform in your size.", b: ["Reserve a place", "/visit"], bg: "theme:surface" })]],
      ["Belt path", "/path", () => [intro.beside("Belt path", "White to\nblack", "About ten years, if you're quick. Nobody is quick."), part.timeline({ h: "The way", items: [["White", "Survive", "Learn to fall, breathe and tap. About eighteen months."], ["Blue", "Escape", "You know what's happening to you, and how to leave."], ["Purple", "Create", "Your own game appears. You start helping others."], ["Brown", "Refine", "Fewer moves, better ones."], ["Black", "Begin", "Now you're ready to learn."]] }), part.wide("Worn black belt, frayed at the ends", 7)]],
      ["Instructors", "/instructors", () => [intro.center("Instructors", "The Moreira\nfamily", "Two generations on one mat."), part.team({ items: [["Paulo Moreira", "Founder, 5th degree"], ["Beatriz Moreira", "Black belt, juniors"], ["Hiro Sato", "Judo, 4th dan"]], cols: 3, tall: 6 }), part.statement({ l: "Paulo says", h: "Strength fades and speed fades. Timing you keep. So we train timing.", fill: true })]],
      ["Visit", "/visit", () => [part.contact({ l: "Visit", h: "Come and\nwatch first", t: "Sit on the bench, have a tea, ask anything. Most people join the class halfway through.", b: ["Reserve a free week", `mailto:${MAIL}`], cols: [["Address", "Calle del Olmo 17\nMadrid"], ["Classes", "Mon to Sat\n16 to 21"], ["Bring", "Water\nShort nails"]], pic: "Academy entrance with wooden sign" })]],
    ],
  }),
);

const dance = template(
  {
    id: "dance-studio",
    name: "Contretemps",
    kind: "Dance studio",
    hint: "Peach, cobalt and staggered pictures, with styles that change as you scroll.",
    theme: palette("Contretemps", ["#fff4ec", "#ffe1d0", "#1b1b4b", "#5d5a80", "#2b34c9", "#ffffff", "#1b1b4b", "#fff4ec"], ["Fraunces", "Outfit"], { size: 17, radius: 18, extra: { peach: "#ffb796", rose: "#f58aa0", sky: "#b4c2ff" } }),
    look: { weight: 600, label: "serif", move: "rise", picture: "wipe", headline: "words", button: 99, corner: 18, tones: ["swatch:peach", "swatch:sky", "swatch:rose"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Styles", "/styles"], ["Timetable", "/timetable"], ["The company", "/company"]], ["Try a class", "/timetable"]),
    footer: () => foot.invite("May we have\nthis dance?", ["Try a class", "/timetable"], [["Studio", "Rue des Arts 12, Lille\nSecond courtyard"], ["Contact", `${MAIL}\n+00 000 000 000`], ["Watch", "Instagram\nYouTube"]], "© Contretemps", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.collage({ l: "Dance for grown-ups", h: "Two left\nfeet are\nwelcome", t: "Ballet, tango, house and swing for adults who always wanted to and never did.", b: ["Try a class", "/timetable"], b2: ["Our styles", "/styles"], pics: ["Dancer mid-leap in a wide skirt", "Feet in worn ballet shoes", "Couple dancing tango, close"], max: 116 }),
        part.story([["Ballet", "Straight backs, piano on Thursdays and a barre that has held up beginners since 1987."], ["Tango", "Eight steps and a lifetime of details. No partner needed; we rotate."], ["House", "Fast feet, loose shoulders, two very loud speakers."], ["Swing", "The happiest hour of the week. Shoes will be scuffed."]], { side: true, bg: "swatch:peach" }),
        part.statement({ l: "Our promise", h: "Nobody films, nobody laughs unless you do first, and the mirror has a curtain for the days you need it.", max: 54 }),
        part.grid({ h: "On the floor this week", items: [["Ballet from zero", "Mon, 18:30"], ["Tango for singles", "Wed, 20:00"], ["House basics", "Fri, 19:00"]], cols: 3, tall: 6, go: ["Timetable →", "/timetable"] }),
        part.nudge({ h: "One class,\nten euros", t: "Come as you are, in socks if you like. If you enjoy it, the ten euros count towards a term.", b: ["Pick a class", "/timetable"], bg: "swatch:sky" }),
      ]],
      ["Styles", "/styles", () => [intro.center("Styles", "Choose your\nrhythm", "Every style has a beginners' group that starts from the first step."), part.listing({ items: [["Ballet", "Posture, precision and a live pianist once a week.", "Four levels", ["Times", "/timetable"]], ["Tango", "Close, slow and surprisingly mathematical.", "Three levels", ["Times", "/timetable"]], ["House", "Born in Chicago, sweaty in Lille.", "Two levels", ["Times", "/timetable"]], ["Swing", "Lindy hop and balboa, with a band every last Friday.", "Three levels", ["Times", "/timetable"]]] })]],
      ["Timetable", "/timetable", () => [intro.beside("Timetable", "When?", "Terms run for twelve weeks. You can join until week three.", { max: 200 }), part.tabs({ h: "This term", pills: true, items: [["Monday", "**18:30** Ballet from zero\n**20:00** Ballet, second year"], ["Tuesday", "**19:00** Swing beginners\n**20:30** Swing social"], ["Wednesday", "**18:30** Tango technique\n**20:00** Tango for singles"], ["Friday", "**19:00** House basics\n**20:30** House open session"]] }), part.tiers({ h: "Prices", items: [["Taster", "€10", "one class", ["Any beginners' class"]], ["Term", "€145", "twelve weeks", ["One class a week", "Free practice on Sundays"], true], ["All styles", "€260", "twelve weeks", ["Everything", "Free socials", "One private lesson"]]], b: ["Sign up", `mailto:${MAIL}`], bg: "theme:surface" })]],
      ["The company", "/company", () => [intro.picture("The company", "Six teachers,\none old hall", "The building was a button factory. We still find them under the floorboards.", "High hall with arched windows and dancers"), part.team({ items: [["Elise Caron", "Ballet, founder"], ["Mateo Ruiz", "Tango"], ["Jay Kouassi", "House"], ["Birgit Lund", "Swing"]] }), part.quote({ h: "“I turned sixty on that floor. Forty people did the shim sham around me.”", who: "Odile, swing", bg: "swatch:rose" })]],
    ],
  }),
);

const womens = template(
  {
    id: "womens-gym",
    name: "Hera",
    kind: "Women's gym",
    hint: "Everything opens in one big terracotta panel: strong, warm and direct.",
    theme: palette("Hera", ["#fbf6f1", "#f3e4d8", "#2a1a17", "#71564e", "#a93c22", "#ffffff", "#4a1a12", "#fdeee4"], ["Urbanist", "Urbanist"], { size: 18, radius: 34, extra: { apricot: "#f6b48a", wine: "#6d1f2c", cream: "#fde3c4" } }),
    look: { weight: 700, label: "plain", move: "rise", picture: "unzoom", button: 99, corner: 34, tones: ["swatch:apricot", "swatch:cream", "swatch:wine"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Training", "/training"], ["Prices", "/membership"], ["Our story", "/story"]], ["Come and see", "/membership"]),
    footer: () => foot.giant("Hera", [["Gym", "Largo da Graça 5\nLisbon"], ["Open", "Every day\n6:30 to 22"], ["Hello", `${MAIL}\nInstagram`]], "© Hera. Built by women who lift.", { bg: "swatch:wine" }),
    pages: [
      ["Home", "/", () => [
        hero.panel({ l: "A gym for women", h: "Take up\nspace.", t: "Heavy weights, good coaches and room to breathe. No staring, no commentary, no pink dumbbells.", b: ["Come and see", "/membership"], pics: ["Woman setting up a deadlift", "Two friends laughing between sets", "Hands gripping a bar"], panel: "theme:accent", max: 210 }),
        part.columns({ h: "Why here", items: [["You'll be shown", "Three sessions with a coach when you join, so the machines stop being a mystery."], ["You'll be safe", "Women coach, women clean, women lock up. The street is lit and we walk you to the tram."], ["You'll be strong", "Most members lift their own weight within a year. It changes how you carry everything."]] }),
        part.split({ l: "Childcare", h: "Bring them\nalong", t: "Our playroom is staffed from 9 to 13 and 16 to 19, and it's part of every membership. You train, they paint.", b: ["See what's included", "/membership"], pic: "Playroom window looking onto the gym", bg: "swatch:apricot", flip: true }),
        part.stats([["1,150", "members"], ["64", "the average deadlift in kg"], ["81", "our oldest lifter"]], { size: 120 }),
        part.quotes({ h: "From members", items: [["I used to do forty minutes on a treadmill, looking at the floor. Now I squat 80.", "Rita, 44"], ["Post-birth, everyone told me to be careful. Hera told me how.", "Joana, 33"], ["I come for the sauna and the gossip. And the legs.", "Dona Lurdes, 81"]], fills: ["swatch:cream", "swatch:apricot", "theme:surface"] }),
      ]],
      ["Training", "/training", () => [intro.plain("Training", "Three ways\nto train", "Mix them however your week allows."), part.cards({ items: [["On your own", "The floor", "Racks, machines and a coach who comes over when you wave."], ["Together", "Small groups", "Strength for six people, same time every week."], ["One to one", "Your coach", "For goals, injuries, or a push."]], fills: ["swatch:apricot", "theme:accent", "swatch:wine"], tall: 4 }), part.specs({ h: "Small groups", items: [["First Lifts", "Mon and Thu, 18:00"], ["Strong Mothers", "Tue and Fri, 10:00, with childcare"], ["Bones and Balance", "Wed, 11:00, for 60 and over"], ["Heavy Friday", "Fri, 19:00, loud music"]] })]],
      ["Membership", "/membership", () => [intro.center("Membership", "Join when\nyou're ready", "Come for a tour first. We'll make tea and nobody will ask for your card details."), part.tiers({ items: [["Off-peak", "€35", "a month, 9 to 16", ["Gym floor", "Playroom", "Sauna"]], ["Full", "€52", "a month, any time", ["Gym floor", "Playroom", "Sauna", "One small group"], true], ["Coached", "€140", "a month", ["Everything in Full", "Two sessions with a coach", "Plan updated monthly"]]], b: ["Book a tour", `mailto:${MAIL}`] }), part.faq({ h: "Fair questions", items: [["Can I pause?", "Yes, for any reason, up to six months a year."], ["Is it only for women?", "For women, and non-binary people who feel at home here."], ["I've never lifted anything.", "Then you'll love First Lifts. Nobody there has either."]], bg: "theme:surface" })]],
      ["Our story", "/story", () => [intro.picture("Our story", "It began in\na garage", "Marta wanted a squat rack without an audience. Then her neighbours asked for a key.", "Marta in the original garage gym"), part.timeline({ h: "Since then", items: [["2016", "The garage", "One rack, four women, a neighbour who brought soup."], ["2018", "Largo da Graça", "An old laundry with good light."], ["2021", "The playroom", "The best idea a member ever had."], ["2024", "Second floor", "Sauna, more racks, same soup."]] })]],
    ],
  }),
);

const nutrition = template(
  {
    id: "nutrition",
    name: "Plenty",
    kind: "Nutrition coach",
    hint: "Fresh greens and tomato on white, with a booking card right in the first screen.",
    theme: palette("Plenty", ["#fcfdf7", "#eaf1dc", "#1f2f1c", "#58684f", "#cc3b23", "#ffffff", "#24401f", "#f2f8e6"], ["DM Serif Display", "DM Sans"], { size: 17, radius: 14, extra: { leaf: "#a9c97f", lemon: "#f5e08a", tomato: "#f2917c" } }),
    look: { weight: 400, label: "dash", move: "rise", picture: "drift", button: 10, tones: ["swatch:leaf", "swatch:tomato", "swatch:lemon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["How it works", "/how"], ["Recipes", "/recipes"], ["About Noor", "/about"], ["Book", "/book"]], { size: 56 }),
    footer: () => foot.small([["How it works", "/how"], ["Recipes", "/recipes"], ["Book", "/book"]], "© Plenty. General advice; it doesn't replace your doctor.", { bg: "theme:surface" }),
    pages: [
      ["Home", "/", () => [
        hero.booking({ l: "Nutrition with Noor Haddad", h: "Eat more.\nWorry less.", t: "I'm a registered dietitian who likes butter. We'll build a way of eating that fits your blood tests, your budget and your grandmother's cooking.", b: ["How it works", "/how"], card: { title: "First visit", lines: [["Length", "60 minutes"], ["Where", "Online or in Rotterdam"], ["Price", "€75, often insured"]], b: ["Choose a time", "/book"] }, pics: ["Long table with bowls, herbs and bread"], panel: "swatch:lemon" }),
        part.cards({ h: "People come to me for", items: [["Energy", "The 4 pm crash", "Usually lunch is to blame. Sometimes iron."], ["Digestion", "A calmer belly", "We find what bothers you without banning everything."], ["Sport", "Fuel for training", "Enough food, at the right time."], ["Life stages", "Baby years to later years", "Bodies change. So should breakfast."]], cols: 4, fills: ["swatch:leaf", "theme:surface", "swatch:tomato", "swatch:lemon"], tall: 4 }),
        part.manifesto({ h: "No food is forbidden here. A diet you can't keep at your sister's wedding isn't a plan.", max: 58 }),
        part.stagger({ h: "Cook this week", go: ["All recipes →", "/recipes"], items: [["Lentils with burnt butter", "25 minutes"], ["Green eggs", "10 minutes"], ["Tomato rice", "One pot"], ["Yoghurt cake", "Yes, cake"]] }),
        part.quote({ h: "“My cholesterol went down and my shopping bill did too. I still have pizza on Fridays.”", who: "Koen, 51", bg: "theme:dark" }),
      ]],
      ["How it works", "/how", () => [intro.plain("How it works", "Small changes,\nin order", "Three or four visits are enough for most people."), part.steps({ h: "What we do", items: [["Listen", "What you eat, what you like, what your week looks like."], ["Look", "Blood results and habits, side by side."], ["Try", "One or two changes at a time. Never ten."], ["Keep", "We drop what didn't work and hold on to the rest."]] }), part.prices({ h: "Prices", groups: [["Visits", [["First visit", "€75", "60 minutes"], ["Follow-up", "€45", "30 minutes"]]], ["Packages", [["Four visits", "€195", "Valid for six months"], ["Couple", "€280", "Four visits for two"]]]], bg: "theme:surface" })]],
      ["Recipes", "/recipes", () => [intro.center("Recipes", "From my\nkitchen", "Tested on two children and one very honest husband."), part.grid({ items: [["Lentils with burnt butter", "25 minutes"], ["Green eggs", "10 minutes"], ["Tomato rice", "One pot"], ["Yoghurt cake", "Yes, cake"], ["Smoky beans", "From a tin, proudly"], ["Lemon chicken", "Sunday, then Monday"]], cols: 3 }), part.join({ h: "A recipe on Sundays", t: "One email, one recipe, a shopping list. That's it.", b: "Sign me up", bg: "swatch:leaf" })]],
      ["About Noor", "/about", () => [intro.picture("About", "Dietitian,\nnot police", "Twelve years in a hospital, five in my own practice, a lifetime at the table.", "Noor chopping herbs in a small kitchen"), part.specs({ h: "The serious part", items: [["Degree", "MSc in Clinical Nutrition"], ["Registered", "National register of dietitians"], ["Languages", "Dutch, English, Arabic"], ["Works with", "Your GP, if you'd like"]] })]],
      ["Book", "/book", () => [part.contact({ l: "Book", h: "Pick a time", t: "Write to me with two days that suit you. I answer the same day, except on Sundays.", b: ["Send a message", `mailto:${MAIL}`], cols: [["Practice", "Witte de Withstraat 8\nRotterdam"], ["Days", "Tue to Fri\n9 to 18"], ["Phone", "+00 000 000 000"]], pic: "Practice window with herbs on the sill" })]],
    ],
  }),
);

const app = template(
  {
    id: "fitness-app",
    name: "Tempo",
    kind: "Training app",
    hint: "A phone in front of a giant word, electric blue, for an app or an online programme.",
    theme: palette("Tempo", ["#f3f5ff", "#e0e5ff", "#0c1033", "#535a80", "#2430ff", "#ffffff", "#0a0d2b", "#eef0ff"], ["Sora", "Inter"], { size: 17, radius: 22, extra: { mint: "#9df0d0", lilac: "#c3b5ff" } }),
    look: { weight: 700, label: "tag", move: "blur", picture: "hoverzoom", button: 14, corner: 26, tones: ["swatch:lilac", "swatch:mint", "theme:accent"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Features", "/features"], ["Plans", "/plans"], ["Help", "/help"]], ["Get the app", "/plans"], { pin: true }),
    footer: () => foot.desk("Training plans that adjust to your sleep, your schedule and your mood.", [["Product", "[Features](/features)\n[Plans](/plans)"], ["Support", `[Help](/help)\n${MAIL}`]], "© Tempo Training", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.product({ l: "Training app", h: "Tempo", word: "Everyday", t: "For iPhone and Android. Free for two weeks, no card needed.", b: ["Get the app", "/plans"], left: ["Plans that bend", "Slept badly? Today's run just got shorter."], right: ["18 minutes", "is all it needs on a full day."], pics: ["Phone showing today's workout"], fx: { bg: { id: "aurora", amount: 40 } } }),
        part.stats([["1.2 m", "workouts finished"], ["4.8", "in the app stores"], ["74%", "still training after a year"]]),
        part.bento({ l: "What it does", h: "A coach that reads the room", items: [["Adapts", "Your plan rewrites itself every morning", "It looks at sleep, soreness and your calendar, then gives you something you can actually do."], ["Listens", "Voice cues", "Eyes up, phone in pocket."], ["Counts", "Reps for you", "With your watch."], ["Connects", "Works with the watch and scale you own", "Apple Health, Google Fit, Garmin and Strava."]], pic: "Watch and phone side by side", fills: ["theme:accent", "swatch:mint", "swatch:lilac", "theme:dark"] }),
        part.story([["Tell it your week", "Two free evenings and a long Sunday? That's enough."], ["Do today's session", "Between 12 and 50 minutes, with or without equipment."], ["Say how it felt", "One tap. Tomorrow changes because of it."]], { bg: "swatch:lilac", side: true, left: true }),
        part.quotes({ h: "Five stars, mostly", items: [["First app that didn't make me feel guilty in week three.", "Priya"], ["It told me to rest. I nearly hugged my phone.", "Tom"], ["Hotel room, no gear, 18 minutes. Done.", "Sabine"]] }),
        part.invite({ h: "Start today,\nbadly", t: "Good comes later.", b: ["Get the app", "/plans"], bg: "theme:accent" }),
      ]],
      ["Features", "/features", () => [intro.center("Features", "Less tapping,\nmore training", "Everything you need and nothing that buzzes at midnight."), part.split({ l: "Morning check", h: "Three seconds,\none plan", t: "Tempo reads last night's sleep and asks one question. Then it shows today's session and nothing else.", pic: "Morning screen with one big button", list: ["Works without a watch", "No streaks to break", "Holiday mode"] }), part.split({ l: "Library", h: "900 sessions,\nfilmed properly", t: "Running, strength, mobility and yoga with real coaches in good light.", pic: "Grid of workout thumbnails", flip: true, bg: "swatch:mint" }), part.facts(["Apple Health", "Google Fit", "Garmin", "Strava"])]],
      ["Plans", "/plans", () => [intro.plain("Plans", "Two weeks\nfree", "Then choose, or walk away with your data."), part.tiers({ items: [["Free", "€0", "for ever", ["Three sessions a week", "Basic tracking"]], ["Tempo", "€8", "a month", ["Plan that adapts", "Full library", "Watch app"], true], ["Household", "€14", "a month, up to five", ["Everything in Tempo", "Separate plans", "Kids' sessions"]]], b: ["Start free", `mailto:${MAIL}`] })]],
      ["Help", "/help", () => [intro.beside("Help", "Answers", "Still stuck? A human replies within a day.", { max: 150 }), part.faq({ h: "Most asked", items: [["Do I need equipment?", "No. Tell Tempo what you have, even if it's a chair."], ["Which watches work?", "Apple Watch, Garmin and anything that writes to Google Fit."], ["How do I cancel?", "Two taps in settings. We don't hide the button."], ["Who sees my data?", "You. We don't sell it, and you can delete it any time."]], b: ["Write to us", `mailto:${MAIL}`] })]],
    ],
  }),
);

const padel = template(
  {
    id: "padel",
    name: "Club Sombra",
    kind: "Tennis and padel club",
    hint: "Court blue and ball yellow with the club's facts beside the headline.",
    theme: palette("Club Sombra", ["#f6f4ea", "#e6e5d3", "#10314a", "#4e6474", "#17507a", "#ffffff", "#0d2a40", "#f6f4ea"], ["Archivo", "Work Sans"], { size: 17, extra: { ball: "#dfee4f", clay: "#cf7a52", court: "#3f86b8" } }),
    look: { weight: 600, label: "mono", move: "slide", picture: "slowzoom", button: 0, tones: ["swatch:court", "swatch:clay", "swatch:ball"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Courts", "/courts"], ["Coaching", "/coaching"], ["Clubhouse", "/clubhouse"]], ["Book a court", "/courts"], { bg: "swatch:ball" }),
    footer: () => foot.giant("Sombra", [["Club", "Camino del Pinar 3\nValencia"], ["Courts", "Every day\n8 to 24"], ["Desk", `${MAIL}\n+00 000 000 000`]], "© Club Sombra", { bg: "theme:accent" }),
    pages: [
      ["Home", "/", () => [
        hero.facts({ l: "Padel and tennis", h: "Play in\nthe shade", t: "Ten courts under old pine trees, a coach for every level and a terrace that makes losing bearable.", b: ["Book a court", "/courts"], b2: ["Get coached", "/coaching"], facts: [["8", "padel courts"], ["2", "clay tennis courts"], ["24:00", "lights out"], ["€7", "per person, per hour"]], pics: ["Doubles match under pine trees", "Yellow balls on blue court"] }),
        part.rows({ h: "What's on", items: [["Mix-in Monday", "Turn up alone, leave with three partners", "19:00"], ["Ladder night", "Win and move up, lose and buy olives", "Thursday"], ["Sunday clay", "Slow tennis, long lunch", "10:00"]], href: "/clubhouse", bg: "theme:surface" }),
        part.split({ l: "Never played?", h: "Padel in\none hour", t: "Smaller court, glass walls, underarm serve. You'll have a proper rally in fifteen minutes and an opinion about rackets in thirty.", b: ["First lesson, €15", "/coaching"], pic: "Coach explaining the glass wall to four beginners", edge: true, height: 10 }),
        part.wide("Aerial view of blue courts between green trees", 9),
        part.quote({ h: "“My husband said one game. That was two years ago and we've moved closer to the club.”", who: "Irene, ladder division two", bg: "swatch:ball" }),
      ]],
      ["Courts", "/courts", () => [intro.plain("Courts", "Book a court", "Members book seven days ahead, everyone else three."), part.prices({ h: "By the hour", t: "Prices are per court. Rackets €3, balls €5.", groups: [["Padel", [["Before 17:00", "€22", "Mon to Fri"], ["After 17:00", "€30", "With lights"], ["Weekend", "€30", ""]]], ["Tennis", [["Clay, any time", "€20", "Shoes for clay, please"], ["Season court", "€380", "Same hour, 20 weeks"]]]] }), part.nudge({ h: "Tell us\nthe hour", t: "Call the desk or write, and we'll find you a court or a fourth player.", b: ["Write to the desk", `mailto:${MAIL}`], bg: "swatch:ball" })]],
      ["Coaching", "/coaching", () => [intro.beside("Coaching", "Better by\nThursday", "Four coaches, groups of four, no drills you'd find in the army."), part.team({ items: [["Álvaro Peris", "Head coach, padel"], ["Nadia Roth", "Tennis"], ["Leo Campos", "Juniors"], ["Carla Vidal", "Match play"]] }), part.tiers({ h: "Ways to learn", items: [["First hour", "€15", "per person", ["Racket included", "Groups of four"]], ["Six weeks", "€90", "one hour a week", ["Same group", "Video of your swing"], true], ["Private", "€45", "an hour", ["You and a coach", "Any level"]]], b: ["Sign up", `mailto:${MAIL}`], bg: "theme:surface" })]],
      ["Clubhouse", "/clubhouse", () => [intro.picture("Clubhouse", "Stay for\nlunch", "Grilled things, cold things, and a table for every team that lost.", "Terrace with white tablecloths under pines"), part.slider({ h: "Around the club", pics: ["Terrace at sunset", "Racket wall", "Kids on court three", "Trophy shelf, mostly dusty"] }), part.visit({ l: "Come by", h: "Under the\npine trees", address: "Camino del Pinar, Valencia, Spain", t: "Free parking, bike racks and a dog bowl." })]],
    ],
  }),
);

const allhours = template(
  {
    id: "24h-gym",
    name: "OPEN ALL",
    kind: "24-hour gym",
    hint: "Loud, plain and cheap to run: one huge line, a hard grid and orange tape.",
    theme: palette("OPEN ALL", ["#ffffff", "#ededed", "#0a0a0a", "#575757", "#ff5b14", "#0a0a0a", "#0a0a0a", "#ffffff"], ["Red Hat Display", "Inter"], { extra: { concrete: "#c9c9c6", sign: "#ffd8c2" } }),
    look: { weight: 700, caps: true, label: "tag", move: "slide", picture: "tone", button: 0, corner: 0, tones: ["swatch:concrete", "theme:dark", "swatch:sign"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Gyms", "/gyms"], ["Prices", "/prices"], ["Questions", "/questions"]], ["Join in 2 min", "/prices"], { bg: "theme:accent", pin: true }),
    footer: () => foot.giant("Open all", [["Gyms", "Centre\nHarbour\nUniversity"], ["Hours", "All of them"], ["Help", `${MAIL}\nAnswered day and night`]], "© Open All Gyms"),
    pages: [
      ["Home", "/", () => [
        hero.poster({ l: "€19 a month / 3 gyms", h: "We never close", t: "Christmas, 4 am, the middle of your night shift. Your phone opens the door, and the lights are already on.", b: ["Join in 2 min", "/prices"], pics: ["Empty gym at night, one person training"], height: 9 }),
        part.strip(["06:00", "11:30", "03:15", "23:59"], { size: 110, bg: "theme:dark" }),
        part.columns({ items: [["No contract", "Pay by the month. Leave by tapping a button."], ["No crowds", "The app shows how full each gym is right now."], ["No nonsense", "No smoothie bar, no towels, no upsell. That's why it's €19."]], numbers: true }),
        part.mosaic({ h: "What you get", pics: ["Rows of squat racks", "Dumbbells up to 60 kg", "Cable machines", "Cardio by the window", "Door with phone reader"] }),
        part.stats([["3", "gyms"], ["8,760", "hours a year"], ["€19", "a month"]], { size: 150, bg: "theme:accent" }),
      ]],
      ["Gyms", "/gyms", () => [intro.plain("Gyms", "Three\ngyms", "One membership opens all of them.", { max: 240 }), part.listing({ items: [["Centre", "1,100 m² over two floors, next to the tram stop.", "Republic Square 4", ["Directions", "https://maps.google.com"]], ["Harbour", "The heavy one. Twelve racks and a view of cranes.", "Pier 9", ["Directions", "https://maps.google.com"]], ["University", "The quiet one, except in the exam weeks.", "Campus Road 30", ["Directions", "https://maps.google.com"]]] })]],
      ["Prices", "/prices", () => [intro.beside("Prices", "€19", "That's the price. The other two are for people with friends.", { max: 260 }), part.tiers({ items: [["Solo", "€19", "a month", ["All three gyms", "24 hours"], true], ["Plus one", "€29", "a month", ["Bring a different friend each time"]], ["Day pass", "€6", "24 hours from first entry", ["Any gym"]]], b: ["Join", `mailto:${MAIL}`] }), part.facts(["No joining fee", "Cancel any day", "Student or not, same price"], { bg: "theme:surface" })]],
      ["Questions", "/questions", () => [intro.plain("Questions", "Ask", "Short answers.", { max: 260 }), part.faq({ h: "Good ones", items: [["Is it safe at night?", "Cameras, an emergency button in every room and a guard who visits every two hours."], ["Who helps me with the machines?", "Every machine has a code to scan and a 30-second film. Coaches are in from 16 to 20."], ["Can I freeze it?", "Yes, in the app, for up to three months."], ["Are there showers?", "Yes. Hot ones."]] }), part.nudge({ h: "Go on then", t: "Two minutes and the door opens.", b: ["Join", "/prices"], bg: "theme:accent" })]],
    ],
  }),
);

const barre = template(
  {
    id: "barre",
    name: "Demi",
    kind: "Barre studio",
    hint: "Powder pink and oxblood between two tall pictures, light as a ribbon.",
    theme: palette("Demi", ["#fdf3f1", "#f8e1dd", "#3a1420", "#7a5058", "#7a1f35", "#ffffff", "#3a1420", "#fdf0ee"], ["Instrument Serif", "Figtree"], { size: 17, extra: { powder: "#efc3bf", ribbon: "#dba0a6", silk: "#f6e9dc" } }),
    look: { weight: 400, label: "serif", move: "fade", picture: "drift", button: 99, corner: 200, tones: ["swatch:powder", "swatch:silk", "swatch:ribbon"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Classes", "/classes"], ["Studio", "/studio"]], ["Reserve", "/classes"], { plain: true }),
    footer: () => foot.mail("Reserve or ask", MAIL, "© Demi Barre, Copenhagen", { bg: "swatch:powder" }),
    pages: [
      ["Home", "/", () => [
        hero.triptych({ l: "Barre, for everyone", h: "Small moves,\nbig legs", t: "Fifty minutes of tiny, burning, elegant movements borrowed from ballet. No tutus. Some swearing.", b: ["Reserve a place", "/classes"], pics: ["Leg extended along a barre", "Row of dancers from behind, pink light"], max: 124 }),
        part.manifesto({ h: "You'll shake. That's not weakness, that's the muscle saying hello.", max: 72, bg: "swatch:silk" }),
        part.grid({ h: "Classes", items: [["Demi", "The classic, 50 min"], ["Demi plus", "With light weights"], ["Demi slow", "For sore days"]], cols: 3, tall: 6, go: ["Reserve →", "/classes"] }),
        part.split({ l: "Your first time", h: "Socks and\na sense of humour", t: "That's all you need. We'll show you the four positions before class, and you can hold on to the barre whenever you like.", b: ["See the studio", "/studio"], pic: "Grip socks on pale wood" }),
        part.quotes({ items: [["I walked down the stairs sideways for two days and booked again on the third.", "Freja"], ["The only class where I forget my phone exists.", "Amalie"], ["My posture got a compliment from my mother.", "Signe"]], fills: ["swatch:powder", "swatch:silk", "swatch:powder"] }),
      ]],
      ["Classes", "/classes", () => [intro.center("Classes", "Reserve", "Fourteen places at the barre. The same seven times each week."), part.specs({ h: "Times", items: [["Demi", "Mon, Wed, Fri at 7:00 and 17:30"], ["Demi plus", "Tue and Thu at 18:00"], ["Demi slow", "Sun at 10:00"], ["Mothers and babies", "Wed at 11:00"]] }), part.tiers({ items: [["One class", "180 kr", "any class", ["Socks to borrow"]], ["Ten classes", "1,500 kr", "valid six months", ["Any class", "Share with a friend"], true], ["Monthly", "890 kr", "unlimited", ["Any class", "Pause any time"]]], b: ["Reserve", `mailto:${MAIL}`], bg: "swatch:silk" })]],
      ["Studio", "/studio", () => [intro.picture("Studio", "The pink\nroom", "One barre, forty metres long, goes all the way around. We painted the walls ourselves, twice.", "Pink studio with wall-length barre"), part.team({ items: [["Clara Holm", "Former dancer, founder"], ["Maja Friis", "Demi plus"], ["Ida Berg", "Slow and postnatal"]], cols: 3 }), part.visit({ l: "Address", h: "Second floor,\npink door", address: "Værnedamsvej, Copenhagen, Denmark", t: "Værnedamsvej 6. Shoes off at the top of the stairs." })]],
    ],
  }),
);

const recovery = template(
  {
    id: "recovery",
    name: "Ember & Ice",
    kind: "Sauna and recovery",
    hint: "Charcoal with embers: a film first, then heat, cold and rest told on scroll.",
    theme: palette("Ember & Ice", ["#17130f", "#262019", "#f5ebdd", "#b8a996", "#e98a4b", "#17130f", "#0e0b08", "#f5ebdd"], ["Marcellus", "Work Sans"], { size: 17, extra: { ember: "#7a3517", ice: "#a9c4cc", cedar: "#5a4029" } }),
    look: { weight: 400, label: "caps", move: "blur", picture: "slowzoom", headline: "focus", tones: ["swatch:cedar", "swatch:ember", "swatch:ice"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.middle([["Ritual", "/ritual"], ["Prices", "/prices"], ["Visit", "/visit"]], ["Book", "/prices"], { pin: true }),
    footer: () => foot.small([["Ritual", "/ritual"], ["Prices", "/prices"], ["Visit", "/visit"]], "© Ember & Ice. Please drink some water.", { bg: "theme:dark" }),
    pages: [
      ["Home", "/", () => [
        hero.video({ l: "Sauna and cold plunge", h: "Hot. Cold. Quiet.", t: "A wood-fired sauna, a 6 °C pool and a room where nobody speaks.", b: ["Book a visit", "/prices"] }),
        part.story([["Heat", "Twelve minutes at 85 degrees. Birch, smoke, and the sound of water on stone."], ["Cold", "Sixty seconds at six degrees. The first ten are the worst. Then something clicks."], ["Rest", "Fifteen minutes under a blanket by the window. This is where it happens."]], { bg: "theme:surface" }),
        part.statement({ l: "Why", h: "Your grandparents' grandparents knew this already. We only added towels and a booking page.", fill: true, max: 56 }),
        part.mosaic({ pics: ["Steam in a cedar room", "Steps into a black pool", "Fire behind glass", "Birch branches", "Blankets on loungers"] }),
        part.split({ l: "After training", h: "Legs like new\nby Monday", t: "Runners, lifters and people who carried a sofa: bring sore muscles. We have compression boots and a masseuse with strong opinions.", pic: "Runner resting in compression boots", bg: "swatch:ember", flip: true, b: ["See prices", "/prices"] }),
        part.invite({ h: "Tonight\nis free", t: "Last entry at 21:00.", b: ["Book a visit", "/prices"], fx: { bg: { id: "dust" } } }),
      ]],
      ["Ritual", "/ritual", () => [intro.center("The ritual", "Three rounds", "Ninety minutes is enough. Two hours is better.", { max: 150 }), part.timeline({ h: "How to\ndo it", items: [["0 min", "Shower", "Warm, without soap if you can."], ["10 min", "First heat", "Low bench. Breathe through the nose."], ["25 min", "First cold", "In slowly, out proudly."], ["30 min", "Rest", "Lie down. Drink. Then again, twice."]] }), part.faq({ h: "Is it for me?", items: [["Who shouldn't come?", "If you're pregnant or have a heart condition, ask your doctor first."], ["What do I wear?", "Swimwear. Towels and robes are ready for you."], ["Can we talk?", "In the sauna, softly. In the resting room, no."]], bg: "theme:surface" })]],
      ["Prices", "/prices", () => [intro.plain("Prices", "Come once,\nor every week", "Every visit is two hours, for at most sixteen people."), part.tiers({ items: [["Single", "€32", "two hours", ["Sauna and pool", "Towel and robe"]], ["Ritual", "€58", "two hours, guided", ["Everything in Single", "Guided three rounds", "Birch and salt"], true], ["Private", "€290", "for up to eight", ["The whole place", "Tea and rye bread"]]], b: ["Book", `mailto:${MAIL}`] })]],
      ["Visit", "/visit", () => [part.visit({ l: "Visit", h: "The old\nboathouse", address: "Sørenga, Oslo, Norway", t: "Follow the smoke. The door is on the water side.", b: ["Get directions", "https://maps.google.com"] }), part.wide("Boathouse at dusk with smoke from the chimney", 9)]],
    ],
  }),
);

const bootcamp = template(
  {
    id: "bootcamp",
    name: "Rain or Shine",
    kind: "Outdoor bootcamp",
    hint: "Park green and rain yellow, with a skyline of pictures and a weather joke.",
    theme: palette("Rain or Shine", ["#eef2e6", "#dbe4cd", "#1c2b20", "#55665a", "#2c5e3b", "#ffffff", "#1c2b20", "#eef2e6"], ["Anton", "Figtree"], { size: 18, radius: 4, extra: { rain: "#ffd23d", puddle: "#9dc3cf", moss: "#8fae6b" } }),
    look: { weight: 400, caps: true, label: "dash", move: "rise", picture: "unzoom", button: 4, tones: ["swatch:moss", "swatch:rain", "swatch:puddle"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.bar([["Sessions", "/sessions"], ["Parks", "/parks"], ["Prices", "/prices"]], ["First one free", "/prices"], { bg: "swatch:rain" }),
    footer: () => foot.invite("See you in\nthe mud.", ["First one free", "/prices"], [["Parks", "Greenwich\nBattersea\nClissold"], ["Ask", MAIL], ["Follow", "Instagram\nWhatsApp group"]], "© Rain or Shine Fitness"),
    pages: [
      ["Home", "/", () => [
        hero.skyline({ l: "Outdoor training", h: "No roof.\nNo excuses.", t: "Fifty minutes in the park, three mornings a week. We've cancelled twice in nine years.", b: ["First one free", "/prices"], pics: ["Group running up a grassy hill", "Push-ups in the rain, laughing", "Trainer with a whistle and thermos", "Muddy shoes in a row"] }),
        part.facts(["Mon, Wed, Fri", "6:30 and 9:30", "Three parks", "All levels"], { bg: "theme:accent" }),
        part.cards({ h: "Dress for it", items: [["Sun", "Hat, water, factor 30", "We train under the plane trees."], ["Rain", "Old shoes", "The best sessions. Truly."], ["Frost", "Gloves and layers", "You'll take them off after six minutes."]], fills: ["swatch:rain", "swatch:puddle", "theme:surface"] }),
        part.split({ l: "The people", h: "Come alone,\nleave with\na group chat", t: "Twenty people of every age and speed. Partners change each round, so by Friday you'll know everyone's name and most of their injuries.", pic: "Group with coffee cups after training", flip: true }),
        part.quote({ h: "“I hate mornings, grass and other people. I've been coming for four years.”", who: "Stuart, Battersea", bg: "theme:dark", max: 64 }),
      ]],
      ["Sessions", "/sessions", () => [intro.beside("Sessions", "Fifty\nminutes", "Never the same twice, always the same shape."), part.steps({ h: "The shape", items: [["Warm up", "Jog, stretch, complain."], ["Strength", "Kettlebells, benches, each other."], ["Hearts", "Relays and hills. There may be a prize."], ["Slow down", "Stretching, then coffee."]] }), part.wide("Kettlebells on wet grass", 7)]],
      ["Parks", "/parks", () => [intro.plain("Parks", "Three parks", "Pick the nearest, or do the tour."), part.grid({ items: [["Greenwich", "By the bandstand"], ["Battersea", "By the east gate"], ["Clissold", "By the deer. Hello, deer"]], cols: 3, tall: 6 }), part.visit({ l: "Biggest group", h: "Battersea", address: "Battersea Park, London, United Kingdom", t: "Yellow flag, east gate. You can't miss us.", bg: "theme:surface" })]],
      ["Prices", "/prices", () => [intro.center("Prices", "Cheaper than\na gym", "And the air is better."), part.tiers({ items: [["First one", "Free", "bring water", ["Any park"]], ["Ten sessions", "£90", "no end date", ["Any park", "Share with a friend"], true], ["Monthly", "£59", "all sessions", ["Any park", "Winter hat in November"]]], b: ["Come along", `mailto:${MAIL}`] })]],
    ],
  }),
);

const rowing = template(
  {
    id: "rowing",
    name: "Eight Oars",
    kind: "Rowing club",
    hint: "Club stripes and a list of crews in large type, with a season calendar.",
    theme: palette("Eight Oars", ["#fbfaf5", "#eeebdf", "#1c2340", "#5b6078", "#8c1d2f", "#ffffff", "#1c2340", "#f7f3e6"], ["EB Garamond", "IBM Plex Sans"], { size: 17, extra: { river: "#a9bccb", varnish: "#b98552", oat: "#ddd5bf" } }),
    look: { weight: 500, label: "caps", move: "fade", picture: "drift", tones: ["swatch:river", "swatch:varnish", "swatch:oat"] },
  },
  ({ nav, hero, part, intro, foot }) => ({
    nav: () => nav.masthead([["Crews", "/crews"], ["Learn to row", "/learn"], ["Season", "/season"], ["Boathouse", "/boathouse"]], { size: 60, bg: "theme:dark" }),
    footer: () => foot.desk("A rowing club on the Danube since 1892. Members look after the boats, and the boats look after us.", [["Row", "[Crews](/crews)\n[Learn to row](/learn)"], ["Club", "[Season](/season)\n[Boathouse](/boathouse)"]], "© Eight Oars Rowing Club"),
    pages: [
      ["Home", "/", () => [
        hero.index({ l: "Since 1892", h: "Find your seat", t: "Eight people, one boat, and a silence at six in the morning that you won't get anywhere else. We have a seat for every age and level.", items: [["Novices", "Your first ten weeks", "Learn"], ["Masters", "Over 27, over 60, over it", "Crew"], ["Seniors", "National league", "Crew"], ["Juniors", "From 11 years", "Crew"]], href: "/crews" }),
        part.wide("Eight at dawn, blades just out of the water", 9),
        part.columns({ items: [["Join in", "Ten lessons and you're ready for a crew."], ["Chip in", "Two hours a month: sanding, soup or steering."], ["Row out", "Boats leave the pontoon every morning at six."]] }),
        part.split({ l: "Beginners", h: "Ten lessons,\none first\nsunrise", t: "You start in the tank, move to a wide boat, and finish in an eight. Most people fall in once. We have hot showers.", b: ["Learn to row", "/learn"], pic: "Novices carrying a boat overhead", bg: "theme:surface", flip: true }),
        part.stats([["132", "years"], ["46", "boats, some of wood"], ["5:40", "the kettle goes on"]]),
      ]],
      ["Crews", "/crews", () => [intro.plain("Crews", "Who rows\nwith whom", "Every crew has a coach, a cox and a cake rota."), part.team({ items: [["Novices", "Tue and Sat, 7:00"], ["Women's masters", "Mon, Wed, Fri, 6:00"], ["Men's masters", "Tue, Thu, Sat, 6:00"], ["Juniors", "Every day, 16:30"], ["Seniors", "Twice a day, poor things"], ["Recreational", "Sunday, after coffee"]], cols: 3, tall: 4 })]],
      ["Learn to row", "/learn", () => [intro.picture("Learn to row", "From dry land\nto the river", "A course for adults, every spring and autumn. €160 for ten lessons.", "Coach in a launch with a megaphone"), part.timeline({ h: "Ten lessons", items: [["1 and 2", "The tank", "Learn the stroke without going anywhere."], ["3 to 6", "Wide boat", "Steady, slow and forgiving."], ["7 to 9", "The eight", "Eight people breathe at once. It's strange and wonderful."], ["10", "Sunrise row", "Then breakfast on the pontoon."]] }), part.nudge({ h: "Next course:\nApril", t: "Sixteen places. You need to be able to swim 200 metres.", b: ["Sign up", `mailto:${MAIL}`], bg: "swatch:oat" })]],
      ["Season", "/season", () => [intro.center("Season", "The calendar", "Races, repairs and one very long dinner."), part.specs({ h: "This year", items: [["March", "Launch day, all hands"], ["May", "Spring regatta, at home"], ["July", "Row to the delta, eight days"], ["September", "Masters championships"], ["November", "Boat repairs and stew"], ["December", "Club dinner, blazers optional"]] }), part.quote({ h: "“You can't row angry. The boat notices.”", who: "Our coach, every Monday", bg: "theme:accent" })]],
      ["Boathouse", "/boathouse", () => [part.contact({ l: "Boathouse", h: "By the river", t: "Visitors are welcome on Saturdays from ten. Ask for a tour and you'll end up holding a sponge.", b: ["Write to the club", `mailto:${MAIL}`], cols: [["Address", "Danube Quay 1\nBelgrade"], ["Rowing", "Every day\n6 to 20"], ["Phone", "+00 000 000 000"]], pic: "Wooden boathouse with open doors" }), part.mosaic({ pics: ["Racks of boats", "Old trophies", "Oars painted in club colours", "Tea urn", "Pontoon in fog"] })]],
    ],
  }),
);

/** Fitness: gyms, studios, clubs and coaches. */
export const TEMPLATES: SiteTemplate[] = [fitness, yoga, boxing, crosstraining, pilates, spinning, runclub, trainer, climbing, swimming, jiujitsu, dance, womens, nutrition, app, padel, allhours, barre, recovery, bootcamp, rowing];
