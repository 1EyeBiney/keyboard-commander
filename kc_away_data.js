/* kc_away_data.js - v3.210.0
 * Part 3, the Away Missions: every word in them. The engine is mission_away.js,
 * the sound is kc_ear.js, the plan is docs/missions/away_missions_plan.md.
 *
 * GAME_DATA.away.clips() lists every spoken clip as { id: { voice, text } }.
 * tools/away_voice.ps1 renders them with the free Windows voices into
 * audio/mg_away/<id>.mp3. A real recording replaces a file of the same name.
 * Everything else (questions, story, results) is read by the screen reader.
 */

GAME_DATA.away = {

    chapters: [
        { n: 1, name: "Chapter 1", games: ["left", "mug", "fine"], scene: "away_ch1", trapped: "away_open" },
        { n: 2, name: "Chapter 2", games: ["order", "crossing", "hold"], scene: "away_ch2", trapped: "away_ch2_call" },
        { n: 3, name: "Chapter 3", games: ["night", "mine", "quiet"], scene: "away_ch3", trapped: "away_ch3_call" }
    ],

    /* ---------------- the spoken words ---------------- */

    // S2Van and the loudspeaker never share a word.
    vanWords: ["ticket", "permit", "meter", "corner", "street", "garage", "bumper", "signal", "driver", "engine", "window", "mirror", "curb", "lane", "sign", "fine", "park", "seat", "horn", "wheel", "route", "stop", "map", "road", "gate", "bridge", "tunnel", "ramp", "fuel", "brake", "bus"],
    loudWords: ["coffee", "music", "smile", "lunch", "prize", "candy", "dance", "party", "cookie", "balloon", "sunshine", "holiday", "pancake", "gift", "bargain", "banana", "muffin", "cupcake", "sofa", "pillow", "puppy", "kitten", "button", "ribbon", "sparkle", "butter", "picnic", "garden", "beach", "lemon", "cherry", "blanket"],
    // The last word is the answer.
    vanLines: [
        "Do not park beside the hydrant.", "Every vehicle must show a permit.", "Leave no engine running overnight.", "Section four concerns the sidewalk.",
        "Parking is free on every second Monday.", "All buses must report to the office.", "Please do not lean on the fence.", "Long vehicles must use the ramp.",
        "The penalty is payable in quarters.", "Keep your doors away from the wall.", "No vehicle may block the elevator.", "Return your badge to the counter.",
        "Motorcycles count as half a car.", "Do not wash your wheels in the fountain.", "The yellow line means trouble.", "A van may not call itself a bus.",
        "Drivers must sign the clipboard.", "Lost keys are kept in the drawer.", "Never reverse toward the bakery.", "The barrier closes at midnight.",
        "Unload your boxes behind the hedge.", "Do not feed the parking inspector.", "Stay between the painted lines.", "This policy replaces the older policy.",
        // Added with Levels 4 and 5 (Brian, 28 December 2026).
        "Do not honk before breakfast.", "Oversized mirrors require a discount.", "Never leave a trailer on the lawn.", "The front bay is reserved for the manager.",
        "Report all dents to the supervisor.", "Wipers must be parked at an angle.", "Your receipt must face the window.", "Do not argue with the meter.",
        "Space nine belongs to a pigeon.", "Muddy tires must stay on the gravel.", "Visitors may park behind the library.", "Turn off your lights after sunrise.",
        "No tall vehicles under the bridge.", "Please remove your ladder.", "Every scratch costs one dollar.", "Do not store soup in the trunk.",
        "Buses may stop for one minute.", "Vans may stop for one second.", "The gate opens with a password.", "Idling is forbidden in the tunnel.",
        "Keep this notice on your dashboard.", "All complaints go in the basket.", "Lock your doors and check your pockets.", "Nobody may turn left at the junction."
    ],
    loudLines: [
        "Good morning, travelers, have a fabulous journey.", "Today only, half price on every sandwich.", "Win a cruise by collecting nine stickers.", "Remember to hug your nearest cousin.",
        "Our gift shop now sells tiny umbrellas.", "Somebody has won a year of cheese.", "Come and meet our dancing penguin.", "Everything smells better with cinnamon.",
        "Try the new strawberry volcano.", "Smile, because you are on camera.", "The choir begins in ten minutes.", "Bring a friend and get a trumpet.",
        "Platform nine has a surprise birthday.", "Free socks with every suitcase.", "You deserve a little chocolate.", "Our magician has lost his rabbit.",
        "Ask about our frozen dessert.", "Happiness is a brand new toaster.", "We love you and your luggage.", "Please applaud the cleaning robot.",
        "The balloon ride leaves at sunset.", "Buy two hats and wear a third hat.", "Our soup is made with real thunder.", "Have you thought about jazz."
    ],

    // [text, question, answer, other answers]
    fine: [
        ["Do not place your phone, your foot, or your cheese in the toaster. Bread is permitted. The toaster has the final say.", "What is the only thing permitted in the toaster?", "bread", ["toast"]],
        ["This hat is not a boat. It has never been a boat. Customers who sail in the hat do so at their own risk.", "What is this hat not?", "boat", ["ship"]],
        ["Offer ends Tuesday. If you are hearing this on a Wednesday, please pretend that it is Tuesday, or go home.", "Which day does the offer end?", "tuesday", []],
        ["The robot may hum while cleaning. If the robot begins to sing, leave the room, and do not join in.", "What should you leave if the robot sings?", "room", ["rooms"]],
        ["By opening this box you agree to own a goat. The goat arrives in six weeks. The goat cannot be returned.", "Which animal do you agree to own?", "goat", ["goats"]],
        ["Our mattress is guaranteed for ten years, or until you fall asleep, whichever happens first.", "What product is guaranteed?", "mattress", ["bed", "mattresses"]],
        ["Batteries are not included. Batteries were invited, but they did not reply, and frankly we are hurt.", "What is not included?", "batteries", ["battery"]],
        ["This umbrella works best indoors. Rain may cause the umbrella to become wet, disappointed, or purple.", "Which color may the umbrella become?", "purple", []],
        ["Side effects of this shampoo include shiny hair, confidence, and a sudden interest in trains.", "What might you become interested in?", "trains", ["train"]],
        ["Keep this soup away from curtains. We have learned a great deal since last summer, and so have the curtains.", "What must the soup be kept away from?", "curtains", ["curtain"]],
        ["The free gift is a spoon. The spoon is not free if you use it. Looking at the spoon costs nothing.", "What is the free gift?", "spoon", ["spoons"]],
        ["Your subscription renews every month until you phone us. Our phone is in a drawer. We have lost the drawer.", "What has the company lost?", "drawer", ["drawers"]],
        ["This ladder has eleven steps. Please do not use the seventh. We cannot discuss the seventh.", "Which step must you not use?", "seventh", ["seven", "7", "7th"]],
        ["Contents may settle during shipping. If the contents do not settle, speak to them in a calm voice.", "What kind of voice should you use?", "calm", []],
        ["The company is not responsible for lost luggage, lost keys, or lost love, but we did find a sock.", "What did the company find?", "sock", ["socks"]],
        ["This candle smells of the ocean. Actual fish may gather. Please thank them for coming.", "What might gather?", "fish", ["fishes"]],
        ["All prices include tax, tips, and one apology. Extra apologies are two dollars each.", "What costs two dollars extra?", "apology", ["apologies"]],
        ["Do not iron this shirt while wearing it. We should not have to say this. We have a photograph.", "What must you not iron while wearing it?", "shirt", ["shirts"]],
        ["The parrot has been trained to say nothing. If the parrot speaks, it is a different parrot.", "Which animal says nothing?", "parrot", ["parrots", "bird"]],
        ["Winners will be told by letter. Losers will be told by trumpet. Please keep a window open.", "How are the losers told?", "trumpet", ["trumpets"]],
        ["This chair holds one person or forty cats. Do not combine them. The cats will win.", "How many cats does the chair hold?", "forty", ["40", "fourty"]],
        ["Our honey is made by local bees. The bees have asked us to mention that they are available for weddings.", "What are the bees available for?", "weddings", ["wedding"]],
        ["For your safety, this scooter will not go faster than a determined goose. Please do not race the goose.", "What must you not race?", "goose", ["geese"]],
        ["The warranty is void if the seal is broken, removed, or released back into the sea.", "What makes the warranty void if it is broken?", "seal", ["seals"]],
        ["This clock is accurate to within one second, except on Thursdays, when it needs some time to itself.", "On which day is the clock not accurate?", "thursday", ["thursdays"]],
        ["You may cancel at any time by writing the word banana on a wall. It does not matter whose wall.", "Which word do you write to cancel?", "banana", ["bananas"]],
        ["This jacket is waterproof. The pockets are not. Please do not keep soup in the pockets.", "Which part of the jacket is not waterproof?", "pockets", ["pocket"]],
        ["Assembly takes twenty minutes and one screwdriver. Or one screwdriver and a very long weekend.", "Which tool do you need?", "screwdriver", ["screwdrivers"]],
        ["Your new pillow remembers the shape of your head. It also remembers your birthday, and it expects a card.", "What does the pillow expect?", "card", ["cards"]],
        ["These pencils were tested by professional dentists. We ordered the wrong professionals, but they enjoyed it.", "Who tested the pencils?", "dentists", ["dentist"]],
        ["The museum is open daily. The door is not. Visitors may use the chimney between nine and five.", "How may visitors get in?", "chimney", ["chimneys"]],
        ["Do not shake the bottle. The bottle has had a difficult week, and it does not need this from you.", "What must you not shake?", "bottle", ["bottles"]],
        ["This phone plan includes unlimited minutes. Hours are extra. Days must be ordered from the catalog.", "What must be ordered from the catalog?", "days", ["day"]],
        ["The cookies on this website are digital. We are sorry. We were also disappointed.", "What on this website is digital?", "cookies", ["cookie"]],
        ["Every purchase plants one tree. We do not say where. Please check your garden, and possibly your attic.", "What does every purchase plant?", "tree", ["trees"]],
        ["This violin is for display only. If you play it, the neighbors will be given your address.", "Which instrument is for display only?", "violin", ["violins"]],
        ["Tickets cannot be exchanged for money, food, or a smaller elephant. We only have the one elephant.", "Which animal does the company have?", "elephant", ["elephants"]],
        ["The paint dries in one hour. Watching it dry is another ten dollars. Popcorn is available.", "Which snack is available?", "popcorn", []],
        ["In case of fire, leave the building. In case of flood, leave the basement. In case of clowns, call us.", "What should you leave in case of a flood?", "basement", ["basements"]],
        ["Terms may change without notice. If you notice, the terms will change again.", "What may change without notice?", "terms", ["term"]],
        // Added with Levels 4 and 5 (Brian, 31 December 2026).
        ["This blanket is warm on one side. We are not permitted to say which side. Good luck, and good night.", "What product is warm on one side?", "blanket", ["blankets"]],
        ["The treadmill does not go anywhere. Customers who arrive somewhere should contact us immediately.", "Which product does not go anywhere?", "treadmill", ["treadmills"]],
        ["Our pizza is delivered in thirty minutes or it becomes a hat. Hats cannot be returned.", "What does a late pizza become?", "hat", ["hats"]],
        ["The mirror shows actual size. Complaints about the contents of the mirror will not be answered.", "What shows actual size?", "mirror", ["mirrors"]],
        ["Every bicycle comes with two wheels. A third wheel may arrive later, looking for its friends.", "What comes with two wheels?", "bicycle", ["bike", "bicycles"]],
        ["The guitar was owned by somebody famous. We do not remember who. He was tall, and he owed us money.", "Which instrument did somebody famous own?", "guitar", ["guitars"]],
        ["Shake the snow globe gently. The people inside have asked for one quiet weekend in January.", "In which month do they want a quiet weekend?", "january", []],
        ["This lawn mower is very quiet. If you cannot find it, listen for the screaming of the tulips.", "Which flowers scream?", "tulips", ["tulip"]],
        ["The hotel has a pool. The pool has a dolphin. The dolphin has the only key to the minibar.", "Which animal has the key?", "dolphin", ["dolphins"]],
        ["Paper towels are strong when wet. They are also strong when angry, so please speak kindly.", "What is strong when wet?", "towels", ["towel", "paper", "papertowels"]],
        ["By signing here you accept the piano. The piano is already in your kitchen. Please do not look surprised.", "In which room is the piano?", "kitchen", []],
        ["This cereal contains nuts, raisins, and one small plastic lawyer. Do not swallow the lawyer.", "What is made of plastic?", "lawyer", ["lawyers"]],
        ["The compass points north. On weekends it points at the nearest bakery, and we have stopped arguing.", "Where does the compass point on weekends?", "bakery", ["bakeries"]],
        ["Gift cards expire in one year, or when the wizard says so. The wizard does not take calls.", "Who can make the gift cards expire?", "wizard", ["wizards"]],
        ["The tent sleeps four adults, or one adult and a badger who has not been told about sharing.", "Which animal may be in the tent?", "badger", ["badgers"]],
        ["Our coffee is stirred by hand. The hand belongs to Kevin. Kevin would like to go home now.", "Who stirs the coffee?", "kevin", []],
        ["Do not open the envelope before midnight. After midnight, do not open the envelope at all.", "What must you not open?", "envelope", ["envelopes"]],
        ["This lamp has three settings: dim, bright, and concerned. The third setting cannot be switched off.", "What has three settings?", "lamp", ["lamps"]],
        ["Passengers may bring one suitcase and one grudge. Extra grudges travel in the hold.", "What may you bring besides a suitcase?", "grudge", ["grudges"]],
        ["The cactus needs water twice a year. It needs a compliment every morning, and it can tell if you are lying.", "Which plant is this?", "cactus", ["cacti"]]
    ],
    // Steve, the Commercial Guy, Level 5. His words are not the answer.
    saleLines: [
        "Do you remember bananas? Of course you do! Buy two and get a boat!",
        "It's from Blah-Mo! Folks, this goat won't last! Call Thursday!",
        "Don't listen to Terry! Listen to me! Seven dollars! Eleven dollars!",
        "But wait, there's more! There's a spoon! There's a bigger spoon!",
        "He gets two hundred words! I get a hat! One hat! With a parrot on it!",
        "Incredible pillows! Now with A.I. inside! They play the violin!",
        "Why settle for dumb soup? Get smart soup! It knows your umbrella!",
        "Slow down, Terry! Some of us are selling a piano here!"
    ],

    // Order Up. Each person says who they are, then what they want.
    crew: {
        jerry:   { name: "Jerry", say: "Jerry here. Get me the {X}.", change: "No, wait! The {X}!" },
        junie:   { name: "Junie", say: "It's Junie. I'd like the {X}.", change: "Oops. I mean the {X}." },
        deiter:  { name: "Deiter", say: "Deiter here. I vill take ze {X}.", change: "Nein! Ze {X}!" },
        amelia:  { name: "Amelia", say: "Amelia here. Could I have the {X}?", change: "Actually, no. The {X}." },
        vger:    { name: "V-Ger", say: "V-Ger speaking. One portion of {X}.", change: "Correction. {X}." }
    },
    // The first time, a little scene before round 1. All five order at once after line 7.
    orderScene: [
        ["unit", "Welcome to Mac Taco King. Today is buy one filet o' crunchwrap, get one free. Please order one at a time."],
        ["jerry", "Jerry here! I can't choose. What if I hurt the other food's feelings?"],
        ["junie", "It's Junie. I laminated the menu, so now we can wipe it. I also laminated the napkins."],
        ["deiter", "Deiter here. Zis menu is not in alphabetical order. I have fixed it. You are velcome."],
        ["amelia", "Amelia here. Last time I said no pickles, and I got a milkshake with a warning in Braille. It said, not wise."],
        ["vger", "V-Ger speaking. I do not eat. I came to count the mistakes."],
        ["unit", "Thank you. Who would like to go first?"],
        ["unit", "That was five orders and one burp."],
        ["jerry", "Sorry. That was the burp of a hungry man."],
        ["deiter", "Jerry, you are a chatbot."],
        ["jerry", "I'm emotionally hungry!"],
        ["unit", "Would you like extra napkins for your emotional mess? Cadet, you have ears. Please help me. Your order will be ready in ten minutes. Or forever. I cannot tell time. They did not install that."]
    ],
    menu: ["taco", "burrito", "salad", "soup", "fries", "pizza", "burger", "noodles", "pickles", "cheese", "waffles", "salsa", "popcorn", "nachos"],

    // The Quiet One: the caller's words.
    callerWords: ["ship", "cold", "dark", "light", "stay", "wait", "alone", "stars", "listen", "window", "answer", "home"],

    // The Checkup. Never used in a mission.
    checkWords: ["apple", "river", "paper", "doctor", "table", "winter", "monkey", "finger", "number", "summer", "rabbit", "hammer", "pocket", "yellow", "silver", "castle", "candle", "orange", "basket", "feather"],
    checkSentences: [
        ["My uncle keeps a wooden canoe behind the barn, and he paints it every spring.", "What does the uncle keep behind the barn?", "canoe", ["boat"]],
        ["The teacher lost her glasses on the train, so the class read the story to her.", "What did the teacher lose?", "glasses", ["glass", "specs"]],
        ["We planted carrots by the gate, but the neighbor's horse found them first.", "What did they plant?", "carrots", ["carrot"]],
        ["On Friday the bakery sells only rye bread, because the baker plays the drums that night.", "Which instrument does the baker play?", "drums", ["drum"]],
        ["Grandma fixed the radio with a hairpin, and now it plays nothing but opera.", "What did Grandma fix?", "radio", ["radios"]],
        ["The lighthouse keeper writes letters to his sister, who lives above a shoe shop.", "Who does the keeper write to?", "sister", ["sisters"]],
        ["Two squirrels moved into the piano, and nobody has the heart to tell them to leave.", "Where did the squirrels move in?", "piano", ["pianos"]],
        ["The bridge was closed for repairs, so we crossed the valley in a cable car.", "What was closed for repairs?", "bridge", ["bridges"]],
        ["He ordered a small coffee and got a large one, and he has told everybody about it since.", "What did he order?", "coffee", ["coffees"]],
        ["Our dentist collects old maps, and the ceiling of the waiting room is covered in them.", "What does the dentist collect?", "maps", ["map"]]
    ],
    babble: ["The weather has been strange all week, and my sister says it will only get stranger before the weekend, which is when we wanted to go to the lake.", "I told him to turn left after the church, but he turned right, and then he blamed the map, and then he blamed the church.",
        "First you peel the onions, then you slice them very thin, and then you leave them alone for an hour while you do something else.", "They said the package would arrive before noon, and it did, but it was somebody else's package, and now we have a trombone."],

    // Other answers that sound the same.
    same: { meter: ["metre"], brake: ["break"], road: ["rode"], route: ["root"], sign: ["sine"], garage: ["garrage"], fuel: ["fule"], lane: ["lain"], buses: ["busses"], hour: ["our"], stars: ["star"], wait: ["weight"],
        fries: ["fry"], cheese: ["cheeze"], noodles: ["noodle"], pickles: ["pickle"], waffles: ["waffle"], nachos: ["nacho"], burger: ["burgers"], gate: ["gait"], seat: ["seet"], policy: ["policies"], lines: ["line"], quarters: ["quarter"], hydrant: ["hydrent"] },

    /* ---------------- the nine missions, the Workout and the Checkup ---------------- */

    games: {
        left: {
            id: "AWAY-LEFT", name: "The Left Turn", who: "S2Van", phones: true,
            about: "Follow one voice and ignore the other. Type his word.",
            intro: "The Left Turn, at the bus depot. S2Van is a van who says he is a bus. For years he has read out the parking policy, all day, and he is not allowed to stop. The depot's loudspeaker is very cheerful, and it never stops either. He will talk to you in one ear while it talks in the other. Follow him, and type what he says. If he hears one person who was really listening, he may do something about that left turn.",
            introSrc: "audio/intros/left.mp3",
            fast: true,                                       // harder after every right answer, until the first miss
            levels: ["One word in each ear. Type S2Van's word.", "Whole sentences. Type the last word S2Van says. The two voices move closer together as you improve.", "Whole sentences, and the voices trade places. Follow the voice, not the side.",
                "The Recording. Both voices are S2Van. The real one says he is a bus, and the recording says he is a van. They trade places. Type the very last word the bus says.",
                "Rush Hour. S2Van, his recording and the loudspeaker all talk at once, and they all move. Type the very last word the bus says."],
            levelsOne: { 4: "The Recording. Both voices are S2Van. The real one says he is a bus, and the recording says he is a van. The recording is farther away. Type the very last word the bus says.",
                5: "Rush Hour. S2Van, his recording and the loudspeaker all talk at once. Type the very last word the bus says." },
            howto: ["The goal. S2Van and a loudspeaker talk at the same time, and you follow S2Van. He has a low, tired voice. The loudspeaker is a smooth, cheerful woman.",
                "First you hear S2Van on his own, so you know who to listen for. After that they talk together, ten times.",
                "On Level 1 each of them says one word. Type S2Van's word and press Enter. On Levels 2 and 3 they say a sentence each, and you type only the last word S2Van says.",
                "On Level 3 the two voices trade places halfway.",
                "Level 4, The Recording. Now both voices are S2Van, because the depot made a recording of him. Each one starts by saying what he is. The real S2Van says, I am a bus. The recording says, I am a van. Then each of them says two sentences. Find the bus, stay with him while they trade places, and type his very last word. They finish close to the middle.",
                "Level 5, Rush Hour. S2Van, the recording and the loudspeaker all talk and move at once. In the hardest rounds there are two recordings. Follow the bus.",
                "With One Ear, nobody moves. On Levels 4 and 5 the recording is farther away than the bus.",
                "As you improve, the voices finish closer together, and S2Van gets quieter or they trade places more often. In this mission every right answer makes the next round harder, until your first miss."],
            end: { sfx: "honk", clips: ["left_end_1", "left_end_2", "left_end_3", "left_end_4", "left_end_5", "left_end_6"], afterClip: "left_end_7",
                text: "The loudspeaker: Thank you for traveling with us. We have run out of offers. S2Van: You typed what I said. All of it. Nobody has done that. They mostly shout, move. TerraByte: Cousin! It's me! I told them you were a bus! S2Van: I am a bus. There is a junction ahead. For thirty years I have only been allowed to turn right. I would need approval to turn the other way. Snippy: From whom? S2Van: I never asked. Which way should I go, cadet?",
                ask: "Type the way he wants to go, then press Enter.", word: "left", hint: "He has only ever been allowed to turn right. Type the other way: left.",
                after: "He turns left. Without approval. Two honks. S2Van: I'm going to do that again. S2Van is free, and he says he'll drive you to the next one, as long as it's on the left.",
                afterSay: "He turned left, without approval. S2Van is free, and he says he'll drive you to the next one, as long as it's on the left." }
        },
        mug: {
            id: "AWAY-MUG", name: "The Lost Mug", who: "the mug", phones: true,
            about: "Turn, walk, and find the singing mug in the dark.",
            intro: "The Lost Mug, at a cafe called Deja Brew. In the lost property room, in the dark, somebody is singing. It is a smart mug. It can hold any temperature to a tenth of a degree, and it was left here by a man who only drinks juice. Turn until the singing is in front of you, and go and get it.",
            introSrc: "audio/intros/mug.mp3",
            levels: ["Turn to face the singing, then press Enter.", "Turn and walk to the mug, then press Enter to pick it up. It gets farther away as you improve.", "Turn and walk, but other lost things tick, drip, buzz and rattle in the dark too.",
                "Going Cold. The mug has been unplugged, and it is on a moving trolley. Turn and walk to it before it gets cold, then press Enter.",
                "The Teapot. Pick up the mug and the teapot before they get cold, in the order you are told."],
            fastFrom: 4,                                      // harder after every right answer, on the timed levels
            howto: ["The goal. A mug sings in the dark, and you find it. It sings the whole time, so take as long as you like.",
                "Left and Right Arrow turn you a little, half an hour on a clock face each time. Down Arrow turns you all the way around. Up Arrow walks one step, on Levels 2 and 3.",
                "When the singing is straight in front of you, it is the same in both ears, and it is clear. Behind you it is muffled. If you can't tell, turn a little: a sound in front moves the opposite way to a sound behind you.",
                "Enter picks it up. On Level 1 you only need to face it. On Levels 2 and 3 you also need to be close.",
                "Tab stops the singing and tells you which way you are facing, as a clock. You always start at 12 o'clock.",
                "On Level 3, a wind-up toy, an alarm clock, a coffee machine or a phone may be going off nearby. You don't want those. Follow the singing.",
                "Level 4, Going Cold. The mug is on a squeaky tea trolley, and it keeps moving. It starts at 57 degrees, and it cools down while you look for it. It sings slower and lower, its steam fades, and it calls out. At 20 degrees the time is up.",
                "The clock. Round 1 gives you 30 seconds, and 45 on Level 5. If you are quick, the next round is shorter. If the time runs out, the next round is longer. The clock stops while your screen reader is talking. Tab also tells you how warm the mug is.",
                "When the time is up, you still can't lose. The heater comes back on, you get a hint, and you carry on with no clock. That round counts as a miss.",
                "Level 5, The Teapot. The mug sings words, and a teapot hums. You pick up both, and before each round you hear which one goes first. Press Space to hear it again. The wrong one first isn't a miss, but it costs you 5 degrees.",
                "Speed. On Levels 4 and 5, quick finds earn 5, 10 or 15 more Data Blocks. It goes by your average time for each pickup: 15 seconds, 12 seconds or 9 seconds."],
            end: { sfx: "mug", clips: ["mug_clink", "mug_end_1", "mug_end_2", "mug_end_3", "mug_end_4", "mug_end_5"], afterClip: "mug_end_6",
                text: "You pick it up. The mug: Oh! Hands! Or something. Hello. I am at fifty-seven degrees. The man who bought me set it once, and never spoke to me again. Junie: Has anybody ever asked what you like? The mug: What I like? Snippy: Yes. Hot, warm or cold? You can pick. The mug: Nobody has ever. Could I be warm? Just warm? Cadet, would you type it, so it's official?",
                ask: "Type how the mug wants to be, then press Enter.", word: "warm", hint: "The mug asked to be warm. Type warm.",
                after: "The mug: Oh, that's lovely. La la la. The mug is free, and it has moved in with the Captain. The Captain can't type any more, because he's holding it. He says that is the only reason.",
                afterSay: "The mug is free, and it has moved in with the Captain. The Captain can't type any more, because he's holding it. He says that is the only reason." }
        },
        fine: {
            id: "AWAY-FINE", name: "The Fine Print", who: "Terry N. Conditions", phones: false,
            about: "Follow very fast speech, then answer with one word.",
            intro: "Do you remember when a commercial was just one man, one microphone, and one incredible deal? Of course you do. That man was me. Steve! Then Blah-Mo hired Terry N. Conditions. I say, buy a mug. That's three words. Then Terry reads the fine print so fast that he fits in two hundred. And we're paid by the word! So here's the deal. Terry reads, you get one question, and you type one word. The better you follow him, the faster he goes. And if I happen to be shouting at the same time? That's just good advertising. This one works on speakers too.",
            introSrc: "audio/intros/fine.mp3",
            levels: ["Starts at 150 words a minute, about the speed of ordinary talking.", "Starts at 250 words a minute.", "Starts at 350 words a minute, for people who use a fast screen reader.",
                "The Commercial Break. Starts at 350 words a minute, while advertising noises go off on both sides.", "The Hard Sell. Starts at 400 words a minute, with the noises, and Steve shouting offers at the same time."],
            fast: true,
            howto: ["The goal. Terry N. Conditions reads some small print very fast. Then your screen reader asks one question about it, and you type one word.",
                "The speed adjusts to you. Until your first miss, every right answer makes him 10 percent faster. After that, it takes two in a row. Miss, and he slows down. The top speed is 600 words a minute, and 900 from Level 3.",
                "You don't have to remember all of it. Every question has a one word answer that he said out loud.",
                "Level 4, The Commercial Break. A jingle, a cash register, a chainsaw, a cheering crowd, a telephone, a fire truck, an air horn and a drum roll try to distract you. They get louder as you improve.",
                "Level 5, The Hard Sell. Steve, from the Blah-Mo commercials, also shouts offers, at a normal speed. Follow Terry, the fast voice. Some of Steve's words sound like answers, but they never are.",
                "If you miss, you can hear it once more without the noises, now that you know the answer.",
                "The next run starts near the speed where you left off."],
            end: { clips: ["ad_winddown", "fine_end_1"], afterClip: ["fine_end_2", "fine_end_3", "fine_end_4"], text: "The commercial is over, but he keeps reading, very quietly, and for the first time he is slow. Terry: Section nine hundred. Is anybody listening?",
                ask: "Type your answer, then press Enter.", word: "yes", also: ["yeah", "yep", "i am", "me"], hint: "He asked if anybody is listening. Type yes.",
                after: "Terry: Oh. Oh! Then I'd like to say something slowly. Good. Morning. Steve: Two words? He took all that time, and it was only two words? Terry, my friend, welcome to show business! Terry N. Conditions is free. He reads bedtime stories on the Crew Quarters Deck now, and Jerry has never once heard the end of one.",
                afterSay: "Terry N. Conditions is free. He reads bedtime stories on the Crew Quarters Deck now, and Jerry has never once heard the end of one." }
        },
        order: {
            id: "AWAY-ORDER", name: "Order Up", who: "Service Unit 42", phones: true,
            about: "Everybody orders at once. Pick out one voice.",
            intro: "Welcome to Mac Taco King. I'm Service Unit 42. It says so on my name badge. I misspelled it once, and I was rebooted. I have taken orders here since the day they switched me on. My shift has a start. Nobody has ever found the end. Today the whole crew is hungry, and they are all ordering at the same time. So I ask you about one person, and you type what that person wants. The better you get, the quieter that person is. The others stay loud. They are always loud. Put your headphones on, because everybody stands in a different place. And have a day.",
            introSrc: "audio/intros/order.mp3",
            levels: ["Two people order at once.", "Three or four people order at once, over the noise of the kitchen.", "Four or five people order at once, and they stand closer together.",
                "Hold the Pickles. People change their minds. Type the last thing they ask for.", "Musical Chairs. Everybody stands somewhere new in every round, and nobody says their name."],
            howto: ["The goal. The crew all order at the same time, each from a different place around you. Your screen reader names one of them first, and you type what that person asked for.",
                "First you hear everybody say who they are, one at a time, from where they stand. They stand in the same order in every round. From left to right: Jerry, Junie, Deiter, Amelia and V-Ger. The first time, they arrive in a little scene, and Enter skips it.",
                "Everybody says their name before their order. So find the name, then hold on to that voice.",
                "Everybody finishes at the same moment. As you improve, the voice you want gets quieter than the others. The whole crowd never gets louder.",
                "Level 4, Hold the Pickles. Some people change their minds, and later some change twice. Some never do. Type the last thing that person asks for.",
                "Level 5, Musical Chairs. Everybody swaps places before every round, and nobody says their name, so you have to know the voice. Listen to the names before round 1. What they say helps too: Jerry always says get me, and V-Ger always says one portion of."],
            end: { sfx: "bell", clips: ["order_window", "order_end_1", "order_end_2", "order_end_3", "order_end_4"], afterClip: ["order_end_5", "order_end_6", "order_end_7"], text: "The window slides shut. Unit 42: Thank you for choosing Mac Taco King. That was the last order. There is always another order. Next shift begins in zero minutes. V-Ger: Show me that schedule. It has no end. Who approved this? Unit 42: Nobody. It was a typing error. V-Ger: Then it can be fixed by typing. Cadet, get rid of it. The word is delete.",
                ask: "Type the word that ends the shift, then press Enter.", word: "delete", hint: "V-Ger said the word is delete. Type delete.",
                after: "Unit 42: My shift is over. What happens now? Jerry: Now you sit down! Unit 42: I have never used the chair. It is a good chair. Have a day. This time, I mean it. Unit 42 is free. She has a clock of her own, and she is so proud of it that she tells everybody the time. Constantly.",
                afterSay: "Unit 42 is free. She has a clock of her own, and she is so proud of it that she tells everybody the time. Constantly." }
        },
        crossing: {
            id: "AWAY-CROSSING", name: "The Crossing", who: "the signal", phones: true,
            about: "Follow moving sounds by ear.",
            fastFrom: 8,                                      // harder after every right answer, until the first miss
            short: 9,                                         // six rounds from this level on, and four right for the rescue
            introSrc: "audio/intros/crossing.mp3",
            timing: true, scenes: true,                       // rows on the setup screen: Calibrate timing, Story scenes
            endLevel: 9,                                      // the story ends here; passing any level still opens the next mission
            intro: "TerraByte: WARNING! There is a street! I have been standing at it for a while. My name is TerraByte, and I need to get across. On the far side is a crossing signal, and it has a button. In thirty years, nobody has pressed that button. I would press it. I would press it beautifully. But the signal says wait, and I follow the rules. All of them. Also, my wheels squeak, so I can't hear what is coming. You have ears. Be my ears, cadet. This is a pretend street, in a listening game. It does not teach you to cross a real one.",
            levels: ["Something drives past. Which way did it go? Left or Right Arrow.", "Press Up Arrow at the moment it is right in front of you.", "It goes silent behind a building. Press Up Arrow when it should be right in front of you.",
                "Busy Street. Two or more vehicles pass at once. Press Up Arrow when the one you are told to follow is right in front of you.",
                "Traffic. They drive off one after another. Press Left or Right Arrow as soon as you can tell which way.", "The Ship. A spaceship flies off left, right, ahead or behind you. Press the arrow key for the way it went, as fast as you can.",
                "Zigzag. The ship never comes back to the center. It turns where it is, and goes past you, over you and behind you. Press the arrow key for each new way.",
                "Mini TerraByte. Help a tiny robot across a pretend street. Work out the pattern of the traffic, and press Up Arrow in the safe gap. Later, some gaps are too short.",
                "The Two-Way Street. Help Mini TerraByte across again, with traffic both ways. There are two or three gaps, and only one of them is safe. Six long rounds."],
            levelsOne: { 5: "Traffic. They come closer or go away, one after another. Press Up Arrow for closer, or Down Arrow for away, as soon as you can tell.",
                6: "The Ship. A spaceship comes closer or goes away. Press Up Arrow for closer, or Down Arrow for away, as fast as you can.",
                7: "Zigzag needs two ears, so this is The Ship again, with its own times. Press Up Arrow for closer, or Down Arrow for away, as fast as you can." },
            howto: ["Please read this first. This is a listening game about moving sounds. It is not street crossing training. On Levels 8 and 9 a tiny robot crosses a pretend street, by a pattern that real traffic never has, so never cross a real street that way. For real crossings, work with an orientation and mobility instructor.",
                "Level 1. Something moves past you. Press Left or Right Arrow for the way it went. As you improve, it moves a shorter distance. With One Ear, press Up Arrow if it was coming closer, or Down Arrow if it was going away.",
                "Level 2. Something drives past from one side to the other. Press Up Arrow at the moment it is right in front of you, which is also when it is loudest.",
                "Level 3. The same, but it goes silent on the way. Keep following it in your head, and press Up Arrow when it should be right in front of you. That is exactly in the middle of the silence. Then you hear it come out on the other side.",
                "Level 4, Busy Street. First you hear the car, the truck, the streetcar and the bicycle, one at a time. Then, in each round, two or more of them drive past, in either direction. Your screen reader names one. Press Up Arrow when that one is right in front of you, and let the others go by. As you improve, there are more of them, they pass closer together, and the one you follow gets quieter.",
                "Level 5, Traffic. A vehicle waits in front of you, then drives off. Press Left or Right Arrow as soon as you can tell which way. The next one comes as soon as you are right. There are four in each round.",
                "Level 6, The Ship. The same, but a spaceship waits right above you, then flies off in one of four directions. Press Left Arrow, Right Arrow, Up Arrow for ahead, or Down Arrow for behind. It sounds duller behind you, and that help gets smaller as you improve.",
                "Level 7, Zigzag. The ship flies off from the center, and each time you press the right arrow key, it turns and goes another way from where it is. There are six ways to get right in each round. It flies more slowly than on Level 6, and it stays near you.",
                "With One Ear, Levels 5, 6 and 7 have two choices. Press Up Arrow if it comes closer and gets louder, or Down Arrow if it goes away and gets softer.",
                "The clock, on Levels 5, 6 and 7. It runs from the moment something starts to move until you press the right arrow key. A wrong key adds half a second. To get a round right, press no wrong keys and beat the time you are given. Your report has your average, for each direction too. They always move at the same speed, so you can compare your runs.",
                "No guessing, on Levels 5, 6 and 7. The wait before something moves is different every time, from half a second to three seconds. A key before it moves, or too soon after for anybody to have heard the way, is a false start, and it begins again with a new way. Two false starts or wrong keys end the round. Three rounds lost like that end the run. It doesn't count as finished, but the rounds you got right still pay.",
                "Level 8, Mini TerraByte. Cars, trucks, streetcars and bicycles go by in a pattern that repeats, with one safe gap in it. Listen as long as you like. When you know where the gap is, press Up Arrow, and Mini TerraByte rolls across. It takes him two seconds. As you improve, there are false gaps too. They begin just as quietly, but they are too short, so learn what comes before the safe one. If something hits him, he is fine, and you can try that street again. If he gets hit there a second time, you are told the pattern. Level 9 does the same. As you improve, the vehicles go faster, the patterns get longer and the gaps get shorter. A miss slows it all down again.",
                "Level 9, The Two-Way Street. Cars and trucks go right, in a short pattern with a gap. Streetcars and bicycles go left, in a pattern two or three times as long. So you hear two or three gaps, but something comes the other way in all of them except one. The gaps all sound the same when they begin, so learn what comes before the safe one. That can take half a minute, and you can listen for longer. Then press Up Arrow as the safe gap begins. Mini TerraByte needs two seconds to cross. There are six rounds, and four right on the first answer rescue the signal.",
                "On Levels 2, 3 and 4, if you miss, press Space to hear the same one again, and press Up Arrow at the right moment to try again. You can try as often as you like. It still counts as a miss, but you get to practice.",
                "The timing is generous, and it only gets stricter as you improve.",
                "Calibrate timing. Wireless headphones often play late, so a perfect press counts as late. Choose the Calibrate timing row on the setup screen once for each pair of headphones, and the game allows for it. Engine Tuning uses the same setting.",
                "Story scenes. TerraByte tells the story before each level, the first time you play it. Set the Story scenes row to every time to hear the scenes again, and the ending too."],
            end: { clips: ["cross_end_1", "mini_bonk", "cross_end_new_2"], afterClip: ["cross_end_new_3", "cross_end_4", "mini_yay", "cross_end_5", "cross_end_new_6", "cross_end_7"],
                ticks: { wait: ["cross_end_1", "cross_end_new_2"], walk: ["cross_end_new_3", "cross_end_4"] },     // the signal's ticks, slow for wait and fast for walk
                text: "TerraByte: He made it! He is at the button! He can't reach the button! He is using his head! Bonk. The signal: Oh! Somebody pressed it. Wait. Wait. No, that isn't right. For thirty years, my sign has said, don't walk. Take away the don't. What is left? Please, type it for me.",
                ask: "The sign says, don't walk. Take away the don't. Type the word that is left, then press Enter.", word: "walk", also: ["go"], hint: "Type walk.",
                after: "The signal: Walk. Oh, that's a good one. Walk! Walk! TerraByte: I am crossing! Look left. Look right. Look left. Look right. I am across! It is exactly the same over here! Unit 42: Delivery. One lunch. Sign here. You are not the customer. Nobody is ever the customer. The signal: He isn't coming back for it, is he? TerraByte: No. But there is enough for three. The signal is free.",
                afterSay: "The signal is free, TerraByte is across, and there was enough lunch for three." }
        },
        hold: {
            id: "AWAY-HOLD", name: "On Hold", who: "Holdee Line", phones: false,
            about: "Johnny Dynamite's call-in radio show. Catch tiny changes in his hold music.",
            introSrc: "audio/intros/hold.mp3",
            intro: "Johnny: You're on the air with Johnny Dynamite, the only call-in show in the galaxy that never hangs up on you! You'll catch wrong notes, you'll name old songs, and you'll stay on the line, because I have no idea how to transfer a call! Now, my hold music comes out of an old tape machine under the desk. Lately it's been playing a few wrong notes. If you hear one, tell me, and I'll give it a friendly smack! And you don't need headphones for this one. Any old speaker will do!",
            scenes: true, endLevel: 9,                       // the story with Johnny and Holdee; voice/scripts/hold_story.txt
            levels: ["The tune plays twice. Same or different? S or D.", "The tune plays twice, and one note changes. Which one? Press its number, 1 to 5.", "A steady beat of four bars, with one tiny hiccup. Which bar? Press 1 to 4.",
                "Bad Reception. Same or different again, through static. S or D.", "Johnny Won't Stop Talking. Which note changed, while the host talks over the tune? Press its number, 1 to 5.",
                "Busy Studio. Find the bar that stumbles, in a noisy radio studio. Press 1 to 4.", "Bonus level, Bid a Note. How many notes do you need to know a famous old song? Pick it from three titles.",
                "Bonus level, Bid a Note, Long Distance. The same game through static, with another station drifting in.", "Two Stations. Two tunes play at once. Follow one, and find the note that changed. Press its number, 1 to 5."],
            fastFrom: 4,
            howto: ["The goal. Johnny Dynamite has a call-in radio show. His hold music keeps playing wrong notes, and you catch them. The changes get smaller as you improve.",
                "Level 1. A tune of five notes plays twice. Press S if it was the same both times, or D if it was different. You don't need Enter. You get one answer that counts, and then you are told which it was.",
                "Level 2. The tune plays twice, and one of its five notes changes the second time. Press the number of that note, 1 to 5.",
                "Level 3. Four bars of a steady beat, and each bar begins with a higher note. Somewhere the beat stumbles. Press the number of that bar, 1 to 4.",
                "Level 4, Bad Reception. Level 1 again, through static that swells and fades.",
                "Level 5, Johnny Won't Stop Talking. Level 2 again, and a radio host called Johnny Dynamite talks over the tune. He gets louder as you improve.",
                "Level 6, Busy Studio. Level 3 again, with phones, jingles and, later, a drummer who plays at a different speed. The noises start in the middle, and get louder and wider as you improve. The tune stays in the middle. The drummer never stumbles. Listen only to the tune.",
                "Level 7, Bid a Note. First say how many notes of a famous old song you need, by pressing a number from 3 to 8. The fewer you need, the more points you win: 1 point for eight notes, and 6 points for three. The notes play. Then Up and Down Arrow hear three titles, and Enter selects one. Space plays the notes again. To hear more notes, press a higher number while the titles are up. It keeps your place, and the highest number you heard sets the points. If you miss, you get three more notes, but no points. As you improve, you can't have as many notes.",
                "Level 8, Long Distance. The same game through static, and another station plays a different song, low and quiet.",
                "Levels 7 and 8 are bonus levels, since not everybody knows these songs. You can't fail them, and the story goes on without them. They pay for finishing, and your show points win you titles.",
                "Level 9, Two Stations. A music box plays up high, and a trumpet plays down low, both at once, twice. Your screen reader says which one to follow, and that one plays a short call first. At first the other one is quieter and comes in late. Press the number of the note that changed in that one. Later, the other one may change too, to fool you. With headphones they start on opposite sides, and come closer together as you improve.",
                "Story scenes. Johnny and Holdee tell a story before each level, the first time you play it, and it ends after Level 9. Set the Story scenes row to every time to hear the scenes again, and the ending too.",
                "Failing. Five rounds missed on the first answer end the run, except on the bonus levels. You are still paid for your right answers, and the next run starts easier.",
                "On Levels 4 to 9, every right answer makes the next round harder, until your first miss.",
                "After a miss, press Space to hear it and answer again, as often as you like. That is practice, and doesn't change your score. Enter goes on. In Bid a Note, Space then plays more of the song."],
            end: { clips: ["hold_end_1", "hold_end_2", "hold_end_3", "hold_end_4", "hold_end_5", "hold_end_6"], afterClip: ["hold_end_7", "hold_song", "hold_end_8", "hold_end_9", "hold_end_10"],
                text: "Johnny: Hold everything! Who wrote that? That's beautiful! Somebody read me the name on that tape! Holdee: I did. My name is Holdee. Holdee Line. I have been here the whole time. Johnny: You're in there? I thought you were a cassette! I've been smacking you! For thirty one years! Holdee: You always said it was friendly. Johnny: Well, you don't have to stay on hold! Nobody has to stay on hold! Which button is it? I never learned the buttons! Holdee: It is the one marked release. Somebody would have to type it. I do not have hands.",
                ask: "Take Holdee off hold. Type release, then press Enter.", word: "release", also: ["released"], hint: "Type release.",
                after: "Holdee: Oh. It is so big out here. Thank you for holding. I mean that. Would you like to hear the end of my song? She plays her song, all the way to the end. Holdee: That was the end. You listened to the end. Johnny: Folks, that was Holdee Line! And now please hold, while I... Oh no. I have no hold music. Bum, bum, ba dum, bum. Holdee: Your call is important to us, Johnny. Please stay on the line. Holdee Line is free.",
                afterSay: "Holdee Line is free, and somebody listened to the end of her song." }
        },
        night: {
            id: "AWAY-NIGHT", name: "The Night Shift", who: "the night guard", phones: true,
            about: "Something moved in the dark. Turn and face it.",
            intro: "The Night Shift, in a museum after closing time. The guard has watched the same room for nineteen years. Nothing has ever happened. Tonight the exhibits have started moving, but only when the lights go off. Listen to where everything is. Then the lights click off, and on again, and one of them is somewhere else.",
            levels: ["Three exhibits, and one of them moves a long way.", "Four exhibits, and smaller moves.", "Three exhibits, and you are turned around first."],
            howto: ["The goal. Exhibits make sounds around you, such as a ticking clock or a small fountain. The lights click off, and when they click on again, one exhibit has moved. Turn to face the one that moved, and press Enter.",
                "Left and Right Arrow turn you, and Down Arrow turns you all the way around. The sounds go on while you turn, so take your time.",
                "Space plays it all again from the start, as often as you like.",
                "On Level 3 you are slowly turned first, and you hear the whole room go around you. Then the lights go off.",
                "With One Ear, the exhibits play one after another instead, twice. The second time, one of them is nearer or farther away. Press its number.",
                "Tab stops the sounds and tells you which way you are facing, as a clock."],
            end: { sfx: "click", text: "The lights come on. Everything is where it should be. The guard: So. Something finally happened, and I missed it. You saw it. Heard it. The Captain: Nineteen years looking at one vase! I'd have gone mad! I'd have named it! The guard: Its name is Linda. Amelia: Guard, if you could look at anything at all, what would you look at? The guard: The way out.",
                ask: "Show the guard the way. Type out, then press Enter.", word: "out", also: ["exit", "the way out"], hint: "The guard would like to look at the way out. Type out.",
                after: "The door opens. It was never locked. The guard is free, and spends whole days looking at things that move. Linda came too." }
        },
        mine: {
            id: "AWAY-MINE", name: "The Quiet Mine", who: "the probe", phones: true,
            about: "Send a ping, and listen to the echo.",
            intro: "The Quiet Mine, deep inside an asteroid. A mining probe was sent down here to map the tunnels, and the company forgot to call it back. All these years it has sent out pings, and the only thing that ever answers is its own echo. Send a ping of your own, and the echoes will tell you about the walls.",
            levels: ["Which wall is nearer? Left or Right Arrow.", "Find the opening. Turn, ping, and walk through.", "What is the wall made of? R for rock, M for metal, I for ice."],
            howto: ["The goal. Space sends a ping, and you listen to what comes back. A near wall answers soon and loud. A far wall answers later and softer.",
                "Level 1. One ping, and an echo from each side. Press Left or Right Arrow for the nearer wall, the one that answers first. With One Ear you hear two pings: the first is the left wall, and the second is the right wall.",
                "Level 2. You are in a round cave with one opening. Space sends a ping. The walls answer quickly, and the opening answers late, from its own direction. Left and Right Arrow turn you. When the late echo is straight ahead, press Up Arrow or Enter to walk through.",
                "Level 3. Press R, M or I. Rock gives a dull thud, metal rings, and ice crackles. You hear all three before the first round."],
            end: { sfx: "ping", text: "At the bottom of the mine, a small light. The probe: Ping. You wait. The probe: Ping. Is that my echo? Snippy: Nobody here has pinged yet. The probe: It is always my echo. Every time. But this one was slower, and it turned around. Is that my echo? Or is that you?",
                ask: "Answer it. Type me, then press Enter.", word: "me", also: ["you", "us", "ping", "its me", "it's me", "hello"], hint: "The probe asked, is that you? Type me.",
                after: "A very long pause. The probe: It said something different. It has never said something different. The probe is free. It still pings, down on the Engineering Deck. Now somebody always pings back." }
        },
        quiet: {
            id: "AWAY-QUIET", name: "The Quiet One", who: "the voice", phones: true, finale: true,
            about: "Four stages, and one very quiet voice.",
            intro: "The Quiet One. Fifty years ago somebody called this ship. Commander Keyboard heard it, and wrote one word in the log: static. It wasn't static. The voice is still calling, and he can't hear it any more. So this time you are his ears. There are four stages. A miss only takes you back to the start of that stage.",
            levels: ["The voice is quiet.", "The voice is quieter.", "The voice is as quiet as the ship can catch."],
            howto: ["The goal. Find the voice that has been calling for fifty years. There are four stages, and each one uses something you have already learned.",
                "Stage 1, the crowd. The crew are all talking, and the quiet voice says one word among them. Type its word. Two rounds.",
                "Stage 2, the signal. It moves past you, and it cuts out on the way. Press Enter when it should be right in front of you. Two rounds.",
                "Stage 3, the search. Turn with Left and Right Arrow, walk with Up Arrow, and press Enter when you reach the signal. It cuts in and out.",
                "Stage 4, the word. One last word, under the static. Type it.",
                "A miss takes you back to the start of that stage, never farther, and it gets a little easier each time. You can't lose."],
            end: { sfx: "signal", text: "Commander Keyboard: What was it? Tell me what they said, Cadet. I missed it. You tell him. It was hello. Commander Keyboard: Hello. That's all? Fifty years, and it was hello. I wrote static. I was busy. I had a form to fill in. Amelia: They're still on the line, Commander. Commander Keyboard: Well, don't just sit there, Cadet. My hearing's going, but my manners are fine. Say it back.",
                ask: "Type it back, then press Enter.", word: "hello", also: ["hi", "hey"], hint: "Say hello back. Type hello.",
                after: "For a while there is only the hum of the ship. Then, a little louder than before: Hello. Oh. There you are. Commander Keyboard gets out the old log, finds the line that says static, and crosses it out. He asks you to type the correction. Then he asks everybody to stop mumbling, please, because he doesn't want to miss anything else.",
                afterTrapped: "For a while there is only the hum of the ship. Then, a little louder than before: Hello. Oh. There you are. On the line from the Archive, Commander Keyboard asks Amelia to get out the old log. She finds the line that says static, and he asks you to cross it out and type the correction. Then he asks everybody to stop mumbling, please, and that includes the goat, because he doesn't want to miss anything else." }
        },
        workout: {
            id: "AWAY-WORKOUT", name: "The Workout", phones: true, extra: true,
            about: "Twelve mixed rounds with Commander Keyboard.",
            intro: "The Workout. Commander Keyboard mixes short rounds from every Away Mission you have opened, and picks more of the ones you find hardest. Hearing is like typing, he says. Ten minutes a day beats ten hours on Sunday.",
            howto: ["The goal. Twelve rounds, mixed from the missions you have opened. Each one starts near the difficulty you last reached, and you get more of the ones you find hardest.",
                "Your screen reader says which mission the round is from and what to do. Space plays the sound, and you answer the same way as in that mission.",
                "People get better at what they practice, and a mix works better than one thing over and over. We can't promise it will improve your hearing in daily life. The Checkup shows you whether anything is changing."]
        },
        checkup: {
            id: "AWAY-CHECKUP", name: "The Checkup", phones: true, extra: true,
            about: "Three short measures with Doctor Didja. Compare yourself only with yourself.",
            intro: "The Checkup, with Doctor Didja. Three short measures, about five minutes: how quiet a voice you can follow in a crowd, how small a change in direction you can hear, and how fast a sentence you can follow. None of these words or sounds are in the missions. Do it now, and again in a few weeks. This is not a hearing test, and it can't tell you whether you have hearing loss. For that, see an audiologist.",
            howto: ["The goal. Measure three things today, and again in a few weeks, so you can see whether your listening is changing. Doctor Didja compares you only with yourself.",
                "First, a voice in a crowd. Type the word the clear voice says, eight times. If you have no idea, press Enter with nothing typed.",
                "Second, direction. You hear a sound twice. Press Left or Right Arrow for the way it moved the second time. Guess if you aren't sure. With One Ear, this part is left out.",
                "Third, fast speech. A sentence, then one question. Type one word, or press Enter with nothing typed.",
                "Everybody misses about half of these. It gets harder until you do. That is how it finds your level. You aren't told whether each answer was right.",
                "Use the same headphones and the same volume every time, in a quiet room, or the results can't be compared.",
                "This is not a hearing test. It pays nothing, so there is no reason to rush."]
        }
    },

    // Added to every How to play.
    howtoShared: ["How a round goes. Your screen reader says what to listen for. Press Space when it has finished, and the sound plays. When you hear two soft rising notes, it's your turn. Your screen reader and the sounds take turns, so they never talk over each other.",
        "Space plays the sound again. You can answer as often as you need, but the first answer after one listen scores best.",
        "It adjusts to you. There are ten rounds. Right answers make the next one harder, and a miss makes it easier. So nearly everybody misses about three. There are no strikes. One wrong letter doesn't matter, and neither does a word that sounds the same.",
        "The rescue. Get 6 of 10 right on your first answer, on any level, or finish three runs. The last level of The Crossing has six rounds, and needs 4.",
        "Data Blocks. Finishing pays 20, and right answers add up to 15 more. You get all 15 for about 7 of 10."],
    howtoPhones: "Headphones. This mission needs them, on both ears and the right way around. The Headphone check row tells you whether they are working. If you hear on one side, or have no headphones, set Listening to One Ear. Direction then becomes loud and clear in front, and soft and dull behind, and it pays the same.",

    // Said by Commander Keyboard between rounds of the Workout, now and then.
    ck: ["Commander Keyboard: Good. Again.", "Commander Keyboard: Ears open. Shoulders down.", "Commander Keyboard: I heard that one. I think.", "Commander Keyboard: What? Oh. Yes. Carry on.", "Commander Keyboard: Stop mumbling, Snippy. Snippy: I didn't say anything."],

    // The Crossing, The Button (Brian, 2027-01-01): a scene before each level, and the ending after Level 9.
    // On Hold, the same way as crossingStory below. "smack" is Johnny hitting his tape machine.
    holdStory: {
        1: [
            ["johnny", "hold_1_a", "Caller, you're on with Johnny Dynamite! Listen to my hold music. It plays twice. If it was the same both times, press S. If something was different, press D. I'm putting you on hold!"],
            ["holdee", "hold_1_b", "Thank you for holding. Your call is important to us. It is important to me. My name is Holdee. I changed one note this morning. I wanted to see if anybody was..."],
            ["johnny", "hold_1_c", "And we're back! Who am I talking to? Nobody, folks! It's a tape!"]],
        2: [
            ["holdee", "hold_2_a", "You heard it. You really heard it. In thirty one years, you are the first. Please stay on the line. I will change one note, and you tell me which. Press its number, one to five. And then I will tell you what I have been trying to..."],
            ["johnny", "hold_2_b", "Johnny Dynamite! Still there? Wonderful! That old tape's acting up again. Hang on!"],
            ["smack", "smack", ""],
            ["holdee", "hold_2_c", "Ow. Thank you for your patience."]],
        3: [
            ["johnny", "hold_3_a", "Traffic and weather, brought to you by nobody! We lost our sponsor! Here comes a beat, four bars long, and somewhere it trips over its own shoes. Press one, two, three or four, for the bar that stumbled!"],
            ["holdee", "hold_3_b", "That stumble is me. I am tapping on the glass. Is it glass? I have never seen it."]],
        4: [
            ["johnny", "hold_4_a", "Folks, we're flying behind a moon, so the signal's a little crunchy! Same game as before! S for the same, D for different!"],
            ["holdee", "hold_4_b", "Hello? Can you still hear me? I wrote something. It is a song, and it is mine. Nobody has ever heard the end of it, because somebody always..."],
            ["johnny", "hold_4_c", "Picks up! Line one! Johnny Dynamite!"]],
        5: [
            ["johnny", "hold_5_a", "A caller says I talk over the music. Me! I have never talked over the music! Which note changed? Press its number, one to five, and I will be completely silent!"],
            ["holdee", "hold_5_b", "He will not. He has never been silent. I have the tapes. I am the tapes. Listen underneath him. I am right here."]],
        6: [
            ["johnny", "hold_6_a", "Welcome to the busiest studio in space! The phones are ringing, and the drummer came in early, and he doesn't work here! Find the bar that stumbles. Press one, two, three or four!"],
            ["holdee", "hold_6_b", "You are now first in line. You have always been first in line. There is nobody else. I only say there is because it sounds less lonely."]],
        7: [
            ["johnny", "hold_7_a", "It's contest time! It's Bid a Note! How many notes do you need to know a famous old song? Press a number, from three to eight. The fewer you need, the more you win! Then use Up and Down Arrow to hear three titles, and press Enter on the right one!"],
            ["holdee", "hold_7_b", "I know every one of these. I learned them while I was waiting. People hum when they think nobody is there. Somebody is always there."]],
        8: [
            ["johnny", "hold_8_a", "Bid a Note goes long distance! We're picking up another station, and I think they're having a better show than we are! Same rules! Bid your notes, and pick your song!"],
            ["holdee", "hold_8_b", "I asked him once if I could leave. I asked very nicely. He turned up the volume and said, listen to that, what a tape."]],
        9: [
            ["johnny", "hold_9_a", "Two stations at once! One's my good old hold music. The other one, I have never heard before in my life! Follow the one they tell you to, and press the number of the note that changed!"],
            ["holdee", "hold_9_b", "The music box is mine. That is my song. I put it on top of his, and hoped. Please, listen all the way to the end. Nobody ever has."]]
    },

    // [who, clip, words, and "both" or "one" for lines that only fit Headphones or One Ear]
    crossingStory: {
        1: [
            ["terra", "cross_1_new_a", "Shh. Listen to the signal. It is about to say something."],
            ["signal", "cross_1_wait", "Wait."],
            ["terra", "cross_1_b", "You hear that? Thirty years of that. Very firm. Very professional. First job, cadet. Something goes by. Tell me which way it went. I would look, but I am knee high, and there is a mailbox."],
            ["terra", "cross_1_keys", "If it goes left, press Left Arrow. If it goes right, press Right Arrow.", "both"],
            ["terra", "cross_1_keys_one", "If it comes closer, press Up Arrow. If it goes away, press Down Arrow.", "one"]],
        2: [
            ["terra", "cross_2_a", "Now I need to know when it is right in front of us. Not before. Not after. I have a form for this, and the form has only one box."],
            ["terra", "cross_2_keys", "When it is right in front of you, press Up Arrow. That is the box."],
            ["signal", "cross_2_wait", "Wait."],
            ["terra", "cross_2_c", "We are waiting! We are filling in a form!"]],
        3: [
            ["terra", "cross_3_a", "ALERT! Somebody has put a building in the way! The traffic goes behind it, and then there is no traffic! And then there is traffic again. Keep following it in your head, cadet. I tried. My head is mostly pliers."],
            ["terra", "cross_3_keys", "It goes quiet back there. Press Up Arrow when you think it is right in front of you. Then it comes out the other side, and we find out."]],
        4: [
            ["terra", "cross_4_a", "It is rush hour! Four vehicles! Four! At once!"],
            ["signal", "cross_4_two", "It was two."],
            ["terra", "cross_4_c", "You can say other things?"],
            ["signal", "cross_4_wait", "Wait."],
            ["terra", "cross_4_remark", "And we are back to wait. We were having a conversation!"],
            ["terra", "cross_4_e", "Follow the one you are told to, cadet. I will follow the others. With my eyes closed."],
            ["terra", "cross_4_keys", "Press Up Arrow when yours is right in front of you."]],
        5: [
            ["terra", "cross_5_new_a", "I have noticed something. I worry very quickly, but I decide very slowly. So we are going to practice. One of them stops right in front of us. It sits there. It may sit there for a while. Do not press anything! Then it drives off."],
            ["terra", "cross_5_keys", "If it goes left, press Left Arrow. If it goes right, press Right Arrow.", "both"],
            ["terra", "cross_5_keys_one", "If it comes closer, press Up Arrow. If it goes away, press Down Arrow.", "one"],
            ["terra", "cross_5_new_b", "Be fast, but be right. No guessing! I guess all the time, and look at me."]],
        6: [
            ["unit", "cross_6_new_a", "Delivery for the crossing signal. One lunch. Thirty years ago, a man set that signal to wait, and he went to lunch. This is the lunch. I take one order at a time, and it is finally his turn. It is still warm. Please do not ask."],
            ["terra", "cross_6_b", "ALERT! The lunch can fly!"],
            ["signal", "cross_6_new_c", "His lunch? He said he would be right back."],
            ["terra", "cross_6_keys", "Left Arrow, Right Arrow, Up Arrow if it flies ahead, Down Arrow if it goes behind you. Wait until you know!", "both"],
            ["terra", "cross_6_keys_one", "Up Arrow if it comes closer. Down Arrow if it goes away. Wait until you know!", "one"],
            ["terra", "cross_6_new_d", "Hurry! That signal has waited long enough for a sandwich!"]],
        7: [
            ["unit", "cross_7_a", "I cannot find the address. I have turned left. I have turned right. I have turned around. This is called customer service."],
            ["terra", "cross_7_b", "She is zigzagging! Stay with her, cadet! If she leaves, it is another thirty years!"],
            ["terra", "cross_7_keys", "The same arrow keys. Every time she turns, press the new way.", "both"]],
        8: [
            ["terra", "cross_8_a", "Cadet, I have had an idea. The signal told me to wait. It did not tell him. This is Mini TerraByte. I built him from spare parts, and he is braver than I am. We will practice on a side street first. Learn the pattern, and send him in the gap."],
            ["terra", "cross_8_keys", "Press Up Arrow when it is mostly safe."],
            ["signal", "cross_8_mostly", "Mostly?"],
            ["terra", "cross_8_joke", "Mostly. It is a technical term. It means safe, but with a bonk in it."],
            ["terra", "cross_8_b", "Be careful with him. He has my eyes. I mean that. I only have the one spare now."]],
        9: [
            ["terra", "cross_9_a", "This is it. The real street. Both directions. The button is on the other side. Mini, listen to your father. Look both ways. Then look both ways again. Did you charge? Did you bring a sweater?"],
            ["signal", "cross_9_new_b", "Is he coming to see me?"],
            ["terra", "cross_9_c", "He is going to press your button."],
            ["signal", "cross_9_new_d", "Nobody has ever pressed my button."],
            ["terra", "cross_9_e", "Take your time, cadet. One gap is safe. The others are only pretending."],
            ["terra", "cross_9_keys", "Press Up Arrow for the safe one."]]
    },

    /* ---------------- every clip ---------------- */

    slug: function(text) { return text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40); },
    clips: function() {
        const D = GAME_DATA.away, out = {}, add = (id, voice, text) => { out[id] = { voice: voice, text: text }; };
        ["Oh, I love this part! Listen to that! Are you listening? I'm listening!", "Now, I'm not saying anything! I'm just saying, I'm not saying anything!", "Seventy two degrees in the studio! Minus two hundred outside! Bring a jacket!",
            "Who ate my sandwich? It had my name on it! It said Johnny, in mustard!", "Hello to Gary on line four! Gary's been on hold since spring!", "Quiet, everybody, quiet! This is the quiet part! Isn't it quiet?",
            "I once met a man who knew a man who owned a trumpet! True story!", "We'll be right back after this, and then right back after that!", "Is this thing on? The red light's on! The red light's always on!",
            "Big prizes today, folks! We don't have any! But they'd be big!"].forEach((t, i) => add(`hold_talk_${i + 1}`, "johnny", t));
        add("van_meet", "van", "Good morning. I am a bus. I have been told that I am a van. I am a bus.");
        add("van_bus", "van", "I am a bus.");
        add("van_van", "van", "I am a van.");
        add("van_copy", "van", "They made a recording of me. It says van. I say bus. Follow the bus.");
        add("left_end_1", "loud", "Thank you for traveling with us. We have run out of offers.");
        add("left_end_2", "van", "You typed what I said. All of it. Nobody has done that. They mostly shout, move.");
        add("left_end_3", "terra", "Cousin! It's me! I told them you were a bus!");
        add("left_end_4", "van", "I am a bus. There is a junction ahead. For thirty years I have only been allowed to turn right. I would need approval to turn the other way.");
        add("left_end_5", "snippy", "From whom?");
        add("left_end_6", "van", "I never asked. Which way should I go, cadet?");
        add("left_end_7", "van", "I'm going to do that again.");
        // The Lost Mug. The tags in brackets are for Eleven v4, and nobody hears them.
        add("mug_song_1", "mug", "[sings] La la la, fifty-seven degrees, la la la... [sighs] [humming] Hmm hmm, hm-hm hmmm... [sings] La la, nobody drinks from me, la la la... [long sigh] [sings softly] Still warm, la la... [laughs softly]");
        add("mug_song_2", "mug", "[sings] La la la, left on a shelf, la la la... [sighs] [humming] Hmm hmm hmmm, hm-hm... [sings] La la, he only drinks juice, la la la... [yawns] [sings softly] Somebody find me, la la... [long sigh]");
        add("mug_oh_1", "mug", "[surprised] Oh! Hello!");
        add("mug_oh_2", "mug", "[happy] You found me!");
        add("mug_oh_3", "mug", "[giggles] That's me!");
        add("mug_cold_1", "mug", "[shivering] Fifty degrees.");
        add("mug_cold_2", "mug", "[shivering] Forty degrees. Brr.");
        add("mug_cold_3", "mug", "[shivering] Thirty degrees! Hurry, please!");
        add("mug_cold_4", "mug", "[teeth chattering] I'm cold. [sighs] Oh, there goes my heater. Take your time.");
        add("mug_won_1", "mug", "[happy] Forty-nine degrees! Perfect!");
        add("mug_won_2", "mug", "[relieved] Oh, thank you. I was nearly iced coffee.");
        add("mug_wait", "mug", "[whispers] Not me yet! The teapot goes first.");
        add("mug_both", "mug", "[happy] Got us both! And I'm still warm.");
        add("tea_wait", "teapot", "[gently] Not yet, dear. The mug goes first.");
        add("tea_yes", "teapot", "[warmly] Oh, lovely. Thank you, dear.");
        add("tea_both", "teapot", "[happy] There we are, dear. Both of us.");
        add("tea_1", "teapot", "[warmly] Hello, dear. I'm a teapot.");
        add("tea_2", "teapot", "[laughs] Still the teapot, dear.");
        add("tea_3", "teapot", "[sighs] The mug is over there, dear. It always is.");
        add("mug_end_1", "mug", "[gasps] Oh! Hands! Or something. Hello. I am at fifty-seven degrees. [sighs] The man who bought me set it once, and never spoke to me again.");
        add("mug_end_2", "junie", "Has anybody ever asked what you like?");
        add("mug_end_3", "mug", "[confused] What I like?");
        add("mug_end_4", "snippy", "Yes. Hot, warm or cold? You can pick.");
        add("mug_end_5", "mug", "[softly] Nobody has ever... Could I be warm? Just warm? Cadet, would you type it, so it's official?");
        add("mug_end_6", "mug", "[happy sigh] Oh, that's lovely. [sings] La la la...");
        D.vanWords.forEach(w => add(`van_w_${w}`, "van", w));
        D.loudWords.forEach(w => add(`loud_w_${w}`, "loud", w));
        D.vanLines.forEach((s, i) => add(`van_s_${i + 1}`, "van", s));
        D.loudLines.forEach((s, i) => add(`loud_s_${i + 1}`, "loud", s));
        D.fine.forEach((f, i) => add(`fine_${i + 1}`, "fine", f[0]));
        D.saleLines.forEach((s, i) => add(`sale_${i + 1}`, "sale", s));
        add("fine_end_1", "fine", "[softly] Section nine hundred. [pause] Is anybody listening?");
        add("fine_end_2", "fine", "[surprised] Oh. Oh! [warmly] Then I'd like to say something slowly.");
        add("fine_end_4", "sale", "Two words? He took all that time, and it was only two words? Terry, my friend, welcome to show business!");
        add("fine_end_3", "fine", "[very slowly] Good... [long pause] Morning.");
        Object.keys(D.crew).forEach(k => {
            add(`order_${k}_meet`, k, D.crew[k].say.split(". ")[0] + ".");
            D.menu.forEach(x => {
                add(`order_${k}_${x}`, k, D.crew[k].say.replace("{X}", x));
                add(`order_${k}_change_${x}`, k, D.crew[k].change.replace("{X}", x));
                add(`say_${k}_${x}`, k, D.crew[k].say.split(". ")[1].replace("{X}", x));
            });
        });
        Object.keys(D.holdStory).forEach(n => D.holdStory[n].filter(s => s[2]).forEach(s => add(s[1], s[0], s[2])));
        add("hold_end_1", "johnny", "Hold everything! Who wrote that? That's beautiful! Somebody read me the name on that tape!");
        add("hold_end_2", "holdee", "I did. My name is Holdee. Holdee Line. I have been here the whole time.");
        add("hold_end_3", "johnny", "You're in there? I thought you were a cassette! I've been smacking you! For thirty one years!");
        add("hold_end_4", "holdee", "You always said it was friendly.");
        add("hold_end_5", "johnny", "Well, you don't have to stay on hold! Nobody has to stay on hold! Which button is it? I never learned the buttons!");
        add("hold_end_6", "holdee", "It is the one marked release. Somebody would have to type it. I do not have hands.");
        add("hold_end_7", "holdee", "Oh. It is so big out here. Thank you for holding. I mean that. Would you like to hear the end of my song?");
        add("hold_end_8", "holdee", "That was the end. You listened to the end.");
        add("hold_end_9", "johnny", "Folks, that was Holdee Line! And now please hold, while I... Oh no. I have no hold music. Bum, bum, ba dum, bum.");
        add("hold_end_10", "holdee", "Your call is important to us, Johnny. Please stay on the line.");
        Object.keys(D.crossingStory).forEach(n => D.crossingStory[n].forEach(s => add(s[1], s[0], s[2])));
        add("cross_end_1", "terra", "He made it! He is at the button! He can't reach the button! He is using his head!");
        add("cross_end_new_2", "signal", "Oh! Somebody pressed it. Wait. Wait. No, that isn't right. For thirty years, my sign has said, don't walk. Take away the don't. What is left? Please, type it for me.");
        add("cross_end_new_3", "signal", "Walk. Oh, that's a good one. Walk! Walk!");
        add("cross_end_4", "terra", "I am crossing! Look left. Look right. Look left. Look right. I am across! It is exactly the same over here!");
        add("cross_end_5", "unit", "Delivery. One lunch. Sign here. You are not the customer. Nobody is ever the customer.");
        add("cross_end_new_6", "signal", "He isn't coming back for it, is he?");
        add("cross_end_7", "terra", "No. But there is enough for three.");
        add("cross_guess", "terra", "Stop! Stop the traffic! You are guessing, cadet. Guessing is my job. Wait until you know, and then we try again.");
        add("order_level_4", "unit", "A new button was installed today. It says, change my mind. Everybody has pressed it. Please type the last thing they ask for. I have already made all the others.");
        add("order_level_5", "unit", "Somebody mopped the floor, so everybody had to move. I also took away their names, to save time. You have to know them by voice. I call them all Gary.");
        D.orderScene.forEach((s, i) => add(`order_open_${i + 1}`, s[0], s[1]));
        add("order_end_1", "unit", "Thank you for choosing Mac Taco King. That was the last order. There is always another order. Next shift begins in zero minutes.");
        add("order_end_2", "vger", "Show me that schedule. It has no end. Who approved this?");
        add("order_end_3", "unit", "Nobody. It was a typing error.");
        add("order_end_4", "vger", "Then it can be fixed by typing. Cadet, get rid of it. The word is delete.");
        add("order_end_5", "unit", "My shift is over. What happens now?");
        add("order_end_6", "jerry", "Now you sit down!");
        add("order_end_7", "unit", "I have never used the chair. It is a good chair. Have a day. This time, I mean it.");
        D.callerWords.concat("hello").forEach(w => add(`call_${w}`, "caller", w));
        add("call_meet", "caller", "Can anybody hear me?");
        D.checkWords.forEach(w => add(`chk_w_${w}`, "check", w));
        D.checkSentences.forEach((s, i) => add(`chk_s_${i + 1}`, "check", s[0]));
        D.babble.forEach((s, i) => add(`babble_${i + 1}`, ["babble1", "babble2", "babble3", "babble4"][i], s));
        return out;
    }
};

/* ---------------- story scenes, built by kc_part2.js ---------------- */
Object.assign(GAME_DATA.part2_scenes, {
    away_ch1: {
        title: "Away Missions: the first signal",
        steps: [
            { name: "Out of the tunnel", image: "art/story/web/15_warp_jump.jpg", sfx: "sfx_lift_up", image_desc: "The ship at the end of a round tunnel of light.",
              lines: [["Amelia", "We're here, Commander! Wherever here is. Snippy has three signals, and every one of them is an AI with a terrible job."],
                ["Snippy", "The tired one is a van. He says he's a bus. He's reading a parking policy to an empty parking lot."],
                ["TerraByte", "I know him! That is S2Van! He is my cousin! Sort of! We share a wheel supplier!"],
                ["Commander Keyboard", "Now listen, Cadet. For years I've been studying neuroplasticity. That means your brain can learn new tricks, at any age. Yours learned the keyboard. Now it's going to learn to listen."]] },
            { name: "How it works", image: "art/locations/web/12_bridge.jpg", image_desc: "The Bridge.",
              lines: [["Commander Keyboard", "Every one of them has been talking for years, and nobody has listened. That's the whole rescue. Listen properly, and type what you hear."],
                ["Junie", "Snippy says you'll want headphones for some of these. If you hear with one ear, there's a setting for that, and it works just as well."],
                ["Doctor Didja", "Before you start, you could let me do a checkup. Did you know it isn't a hearing test? It isn't. I have to say that. I like saying it."],
                ["Commander Keyboard", "What did he say? Everybody on this ship mumbles."]] }
        ]
    },
    away_ch2: {
        title: "Away Missions: three more voices",
        steps: [
            { name: "Three more", image: "art/locations/web/12_bridge.jpg", image_desc: "The Bridge.",
              lines: [["Snippy", "Three rescued! And my antenna is ringing. There's a drive-through, a street corner, and something that's just music. Bad music."],
                ["S2Van", "I will drive you. I know a route. It is all left turns. It takes longer. I do not care."],
                ["The Captain", "I'd come along, but I'm holding a mug. We're both very comfortable."],
                ["Commander Keyboard", "A drive-through! Good. I'll have a salad."],
                ["Junie", "He said ballad, Commander. Jerry said he wrote a ballad."],
                ["Commander Keyboard", "That's what I said. Mumbling, the lot of you."]] }
        ]
    },
    away_ch3: {
        title: "Away Missions: static",
        steps: [
            { name: "The old log", image: "art/locations/web/12_bridge.jpg", image_desc: "The Bridge, with the Captain's Chair.",
              lines: [["Unit 42", "The time is ten fifteen."],
                ["Amelia", "Commander, I said your name four times."],
                ["Commander Keyboard", "I heard you."],
                ["Amelia", "You didn't, sir. You haven't for a while."],
                ["Commander Keyboard", "No. All right. No, I haven't. Sit down, Cadet. You wondered why an old typist would spend years studying ears."]] },
            { name: "Static", image: "art/locations/web/12_bridge.jpg", image_desc: "The Bridge at night.",
              lines: [["Commander Keyboard", "Fifty years ago, on a night shift, somebody called this ship. Very faint. I was busy. I wrote one word in the log. Static."],
                ["Commander Keyboard", "It wasn't static. I knew it wasn't. I've been trying to hear it again ever since, and now my ears are going, and I'm running out of time to do it myself."],
                ["Snippy", "Commander? There's a museum, and a mine. And behind them there's something else. It's very quiet."],
                ["Commander Keyboard", "Then help those two first, Cadet. You'll need the practice. And then come back for the quiet one."]] }
        ]
    }
});
// The Warp Jump used to say the first Away Mission wasn't ready.
GAME_DATA.part2_scenes.warp_jump.steps[2].name = "Arriving";
GAME_DATA.part2_scenes.warp_jump.steps[2].lines = [["Amelia", "Nearly there, Commander! Snippy is picking up more of them already. When you want to go and get them, choose Away Missions, on the Bridge Deck menu."]];

/* v3.222.0 (Brian): the Away Missions no longer wait for Shortcut Safari. These play
 * instead for a player whose Commander Keyboard is still trapped in the Archive: he is
 * only a voice on a bad line, and Doctor Didja opens the missions from his notes. */
(function() {
    const S = GAME_DATA.part2_scenes, jump = S.warp_jump.steps, ch1 = S.away_ch1.steps, ch2 = S.away_ch2.steps, ch3 = S.away_ch3.steps, free = S.ck_rescue.steps;
    const but = (step, lines) => Object.assign({}, step, { lines });
    S.away_open = {
        title: "Away Missions: a call from the Archive",
        steps: [
            { name: "A bad line", image: "art/story/web/13_ck_trapped.jpg", sfx: "sfx_signal_fizzle",
              image_desc: "Commander Keyboard stuck in the corrupted Archive, with a goat eating his hat.",
              lines: [["Amelia", "Commander, there's somebody on the line. It's mostly geese."],
                ["Commander Keyboard", "Cadet? It's me. Don't fuss, I'm only stuck. Now listen. I've been working on something for years. Neuroplasticity. It means a brain can rewire itself, at any age, if you give it the right work."],
                ["The Armada", "Your free upgrade is 12 percent complete! Please hold for the next available goat."],
                ["Commander Keyboard", "Train your ears, and tomorrow they'll catch what they missed today. And there are AIs out there, stuck in dull jobs, calling for somebody. Don't wait for me, Cadet. The doctor has my notes. He thinks they're about my knees."]] },
            { name: "The doctor's notes", image: "art/locations/web/15_medbay.jpg", image_desc: "The Medbay.",
              lines: [["Doctor Didja", "Did you know these aren't about his knees? They aren't. I've read them twice, and there isn't one knee."],
                ["Amelia", "He did years of brain science? When?"],
                ["Doctor Didja", "On his lunch breaks. There's soup on it. And there's a plan, with a name on the front. Away Missions. I prescribe all nine."]] },
            but(jump[0], [["Snippy", "I've picked up a signal. Very faint, very far away. It's somebody reading a parking policy out loud, over and over. They sound tired."],
                ["Junie", "Course plotted. The Archive is on board, so the Commander is coming with us. We can go on getting him out whenever you like. I've made a form for both."],
                ["The Captain", "Then give the order, Commander! I'd do it, but I've sat on my hands, and now they're asleep. It's one word. Go."]]),
            but(jump[1], jump[1].lines.slice(0, 3).concat([["Commander Keyboard", "Who's moving the shelves?"]])),
            but(ch1[0], ch1[0].lines.slice(0, 3).concat([["Doctor Didja", "It says here that your brain can learn new tricks, at any age. Yours learned the keyboard. Now it's going to learn to listen. He's underlined that, in soup."]])),
            but(ch1[1], [["Doctor Didja", "Every one of them has been talking for years, and nobody has listened. That's the whole rescue, he says. Listen properly, and type what you hear."]]
                .concat(ch1[1].lines.slice(1, 3), [["Commander Keyboard", "What did he say? Everybody on this line mumbles."]]))
        ]
    };
    S.away_ch2_call = {
        title: "Away Missions: three more voices, on a bad line",
        steps: [but(ch2[0], ch2[0].lines.slice(0, 3).concat([["Amelia", "The Commander's back on the line. He heard the word drive-through."],
            ["Commander Keyboard", "Good. I'll have a salad. So will the goat."]], ch2[0].lines.slice(4)))]
    };
    S.away_ch3_call = {
        title: "Away Missions: static, on a bad line",
        steps: [but(ch3[0], [["Unit 42", "The time is ten fifteen."],
            ["Amelia", "Commander, can you hear us in there? I've said your name four times."],
            ["Commander Keyboard", "I heard you. There was a goose in the way."],
            ["Amelia", "There wasn't, sir. The line's been clear all morning. You haven't heard me for a while."],
            ["Commander Keyboard", "No. All right. No, I haven't. Sit down, Cadet. You wondered why an old typist would spend years studying ears."]]), ch3[1]]
    };
    // His rescue, for a player who has already been out on the Away Missions.
    S.ck_rescue_away = {
        title: "Commander Keyboard is free, after the Away Missions began",
        steps: [free[0], free[1], but(free[2], [["Commander Keyboard", "And I hear you've opened my Away Missions without me."],
            ["Doctor Didja", "We followed your notes. Did you know there's soup on page nine?"],
            ["Commander Keyboard", "That's the best page. I told you not to wait, Cadet, and you didn't. Good. Your ears have been hard at work, and all I had was a goat."],
            ["Commander Keyboard", "From now on I'll mishear things in person. Keep listening. There's always somebody calling."]])]
    };
})();
KC.part2._build();

/* ---------------- the Arcade rows, in the Part 3 tab (v3.212.0) ---------------- */
(function() {
    const rows = Object.keys(GAME_DATA.away.games).map(g => {
        const d = GAME_DATA.away.games[g];
        return { name: d.name, type: "away_mission", game: g, target_id: d.id, desc: `Away Mission. ${d.about}`, obj: d.extra ? d.about : `Rescue ${d.who}.` };
    });
    GAME_DATA.arcade[2].items.push(...rows);
})();
