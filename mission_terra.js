/* mission_terra.js - v3.209.0
 *
 * TerraByte's two memory missions (Brian, 2026-12-26;
 * docs/missions/terrabyte_memory_missions_plan.md):
 *   The Compost Run (D00-COMPOST, Garbage Deck): which Pearl wants what. Home row
 *     words, no strikes, no timer.
 *   False Alarms (D02-ALARMS, Engineering Deck): what was true, after V-Ger
 *     corrects him. Words and numbers, three strikes, no timer.
 *     v3.209.0 (Brian, after playing it): the answers change every time, so there is
 *     less to hold (4 alarms at most, and at most 2 words), V-Ger's questions carry
 *     a clue, and every strike gives a hint.
 * Both deal new answers on every run and end with one trivia question.
 *
 * NOTHING HERE IS RECORDED YET: the screen reader reads it all, by Brian's choice,
 * until he has tested the wording. So each step is ONE announcement (the reaction,
 * the story and the question together) and the player moves things along. No line
 * waits on a guess about how fast the screen reader talks.
 *
 * A run is a list of beats:
 *   { kind: "teach", lines, ask, answer }     typed to make it stick; never scored
 *   { kind: "hear",  lines }                  Enter goes on, Space repeats
 *   { kind: "quiz",  ask, answer, number }    scored on the first try
 *   { kind: "trivia", ask, answer }           one try; can only help
 *
 * profile.mission_records[id] = { plays, won, cleared: {1: true}, last: [keys], trivia }
 * profile.settings.terra = { compost: 1, alarms: 1 }  (the chosen levels)
 */

GAME_DATA.terra = {

    compost: {
        id: "D00-COMPOST", name: "The Compost Run", deck: "Garbage Deck", music: "bluegrass",
        about: "Remember what each Pearl wants, then type it.",
        intro: "The Compost Run, on the Garbage Deck. The virus wiped the labels in Doctor Barb's garden. Every plant wants something different, and every plant is called Pearl. Her robot, TerraByte, knows who wants what, but he has pliers instead of hands. So he tells you, and you remember it. Then he asks for it back, in a different order, and you type it. It's all on the home row. There's no timer, and nobody gets thrown out.",
        levels: [
            { n: 1, plants: 3, facts: 1, quiz: 3, help: "3 plants, one thing to remember about each. 4 questions. Tab reads the possible answers." },
            { n: 2, plants: 4, facts: 2, quiz: 6, help: "4 plants, two things to remember about each. 7 questions." },
            { n: 3, plants: 5, facts: 2, quiz: 8, change: true, help: "5 plants, two things to remember about each, and then Doctor Barb changes one. 9 questions." }
        ],
        plants: ["sleepy", "rude", "tall", "tiny", "dramatic", "shy", "spiky", "gloomy", "noisy", "wobbly", "polite", "suspicious"],
        wants: ["salad", "salsa", "hash", "alfalfa", "ash", "gas"],
        extras: [
            { word: "sash", tell: "She wears a sash.", now: "Now she wears a sash.", was: "wore a sash", ask: "wear" },
            { word: "flag", tell: "She waves a flag.", now: "Now she waves a flag.", was: "waved a flag", ask: "wave" },
            { word: "flask", tell: "She carries a flask.", now: "Now she carries a flask.", was: "carried a flask", ask: "carry" },
            { word: "glass", tell: "She lives under glass.", now: "Now she lives under glass.", was: "lived under glass", ask: "live under" },
            { word: "glad", tell: "Today she feels glad.", now: "Now she feels glad.", was: "felt glad", feel: true },
            { word: "sad", tell: "Today she feels sad.", now: "Now she feels sad.", was: "felt sad", feel: true }
        ],
        asides: ["Do not ask.", "I asked once. Never again.", "I have questions too.", "It is in the paperwork.", "Doctor Barb says that is normal. It is not normal.", "She was very clear about it."],
        open: ["The cart is loaded. The cart is on fire. No, wait. That is a sticker.", "Stay calm! I am calm! This is my calm voice!", "Good, you came back. The last typist was a rake.", "Quickly, before Doctor Barb helps!"],
        turn: ["That is all of them. Now the cart is moving, and I need it typed.", "Here we go. Cart rolling. Brakes, mostly working."],
        right: ["Delivered!", "Yes! She is eating. I think that is eating.", "Correct. Nobody wilted.", "Perfect. She burped.", "Good! Next plant!", "Yes. That one can live."],
        wrong: ["No! She is glaring at me.", "Wrong plant! Wrong plant!", "She threw it at me.", "That is how we lost the ferns."],
        trivia: [
            { id: "f", ask: "When you came aboard, Snippy scanned your pointer fingers. The left one rests on a key with a small bump. Which key?", answer: "f" },
            { id: "j", ask: "Your right pointer finger rests on a key with a small bump. Which key?", answer: "j" },
            { id: "a", ask: "Which key does your left little finger rest on, on the home row?", answer: "a" },
            { id: "g", ask: "Which key sits between F and H?", answer: "g" },
            { id: "all", ask: "How many of Doctor Barb's plants are called Pearl? Type half, or all.", answer: "all" },
            { id: "half", ask: "Commander Keyboard has typed on this ship for fifty years. How much of a century is that? Type half, or all.", answer: "half" },
            { id: "ash", ask: "The Incinerator burns the garbage on this deck. What is left when it all burns? It is gray and fluffy, and has three letters.", answer: "ash" }
        ],
        end: ["Every Pearl is fed. Nobody exploded. I am writing that down.", "All fed! I will now lie on my back and beep.", "That went well. I do not trust it.", "Good work, cadet. The plants thank you. The rude one does not."],
        endLow: ["They are fed. They are confused. That is close enough.", "Some Pearls got a surprise today. Surprises are good for roots. Probably."],
        clue: [["TerraByte", "One more thing, cadet. Last month I found a flat, square thing in the compost. Not food. I left it on the pile. Somebody took it."]]
    },

    alarms: {
        id: "D02-ALARMS", name: "False Alarms", deck: "Engineering Deck", music: "sequence",
        about: "Remember what was true, not what was loudest.",
        intro: "False Alarms, on the Engineering Deck. TerraByte is on alarm duty, and to him everything is a catastrophe. Commander V-Ger calmly tells you what really happened. You keep the ship's log, so remember what she says, not what he shouts. Then she asks you for the numbers and the causes, in a different order. Three wrong answers, and TerraByte overheats.",
        levels: [
            { n: 1, alarms: 3, quiz: 3, help: "3 alarms. Remember the numbers. 4 questions." },
            { n: 2, alarms: 4, quiz: 4, help: "4 alarms. Remember the numbers, and sometimes TerraByte is right. 5 questions." },
            { n: 3, alarms: 4, quiz: 6, words: 2, help: "4 alarms. Remember the numbers, and what really caused two of them. 7 questions." }
        ],
        strikes: 3,
        // loud: what he shouts. real: what it was, with V-Ger's clue. No cause belongs to two alarms.
        alarms: [
            { id: "pump", shout: "leaks in the pump room", count: "How many leaks were there in the pump room?", cause: "What was leaking in the pump room?", loud: ["acid", "lava"], real: { soup: "You eat it with a spoon.", tea: "You drink it from a cup.", paint: "You put it on a wall with a brush." }, tail: "We are all going to be damp!" },
            { id: "vent", shout: "strange noises in the air vent", count: "How many noises were there in the air vent?", cause: "What was making the noises in the air vent?", loud: ["ghosts", "aliens"], real: { mice: "They are small, with long tails.", fans: "They blow air around.", pipes: "Water runs through them." }, tail: "They know my name!" },
            { id: "galley", shout: "clouds of smoke in the galley", count: "How many clouds of smoke were there in the galley?", cause: "What made the smoke in the galley?", loud: ["bombs", "dragons"], real: { toast: "It started out as bread.", bacon: "It sizzles at breakfast.", candles: "They belong on a birthday cake." }, tail: "Save the spoons! No, save me!" },
            { id: "ceiling", shout: "footprints on the engine room ceiling", count: "How many footprints were there on the ceiling?", cause: "What made the footprints on the ceiling?", loud: ["spiders", "pirates"], real: { boots: "You wear them in the rain.", mops: "You clean the floor with them.", ducks: "They quack." }, tail: "Nobody look up! I looked up!" },
            { id: "lights", shout: "flashing lights in the control room", count: "How many lights were flashing in the control room?", cause: "What was flashing in the control room?", loud: ["lasers", "missiles"], real: { buttons: "You press them.", lamps: "You read in bed by them.", toys: "Children play with them." }, tail: "I have hidden under a table!" },
            { id: "laundry", shout: "holes in the laundry", count: "How many holes were there in the laundry?", cause: "What made the holes in the laundry?", loud: ["sharks", "meteors"], real: { moths: "They have wings, and they eat sweaters.", nails: "You hit them with a hammer.", pins: "They are small and sharp, for sewing." }, tail: "My good towel! I do not wear it, but still!" },
            { id: "storage", shout: "shadows in the storage room", count: "How many shadows were there in the storage room?", cause: "What made the shadows in the storage room?", loud: ["monsters", "ninjas"], real: { coats: "You wear them when it is cold.", boxes: "You pack things in them.", chairs: "You sit on them." }, tail: "One of them waved!" },
            { id: "puddles", shout: "puddles under the main engine", count: "How many puddles were there under the main engine?", cause: "What was in the puddles under the main engine?", loud: ["poison", "fuel"], real: { juice: "It is squeezed from fruit.", milk: "It comes from a cow.", water: "Fish live in it." }, tail: "I cannot swim! I am mostly bolts!" },
            { id: "carpet", shout: "lumps under the lounge carpet", count: "How many lumps were there under the carpet?", cause: "What was under the carpet?", loud: ["snakes", "crabs"], real: { marbles: "They are small glass balls.", cables: "You plug them in.", peas: "They are small, round and green." }, tail: "I drove over one! It made a noise! I made a noise!" },
            { id: "boiler", shout: "loud bangs in the boiler room", count: "How many bangs were there in the boiler room?", cause: "What made the bangs in the boiler room?", loud: ["cannons", "thunder"], real: { drums: "A band has them, at the back.", doors: "They open and close.", balloons: "They are full of air, and they pop." }, tail: "This is how it starts!" },
            { id: "eyes", shout: "shining eyes behind the fuel tank", count: "How many eyes were there behind the fuel tank?", cause: "What was shining behind the fuel tank?", loud: ["wolves", "vampires"], real: { spoons: "You stir your coffee with them.", coins: "You spend them.", dials: "They have needles, and they show the pressure." }, tail: "They did not blink! I blinked for them!" },
            { id: "shaft", shout: "terrible smells in the elevator shaft", count: "How many smells were there in the elevator shaft?", cause: "What was smelling in the elevator shaft?", loud: ["zombies", "swamps"], real: { socks: "You wear them inside your shoes.", cheese: "It goes on pizza.", onions: "They make you cry." }, tail: "I do not have a nose! That is how bad it is!" }
        ],
        openFirst: "Brakes. A long screech. A clang. TerraByte: You again! Good! Everything is terrible! V-Ger: It is not. Please keep the log, Cadet. Write down what I say, not what he says.",
        open: ["TerraByte: Emergency! Several emergencies! They have made friends! V-Ger: Breathe in, Cadet. Listen to me, not to him.", "TerraByte: My warning light has a warning light! V-Ger: The log, please, Cadet. Facts only.", "TerraByte: I have not slept! I do not sleep! But still! V-Ger: Let us begin. Calmly."],
        // What V-Ger says about an alarm. {N} the number, {C} the cause.
        numberOnly: ["There were {N}.", "{N}. Only {N}.", "I counted {N}."],
        heIsRight: ["He is right. {N}.", "Yes, {N}. He can count today."],
        both: ["{N}. And it is {C}.", "There were {N}, and it is only {C}."],
        causeOnly: ["{N} is right. But it is {C}.", "Yes, {N}. But it is only {C}."],
        // Her hint after a strike on a number.
        numberHints: { 2: "As many as the Shift keys on your keyboard.", 3: "As many as the strikes you are allowed.", 4: "As many as the legs on a chair.", 5: "As many as the fingers on one hand.",
            6: "As many as the decks on this ship.", 7: "As many as the days in a week.", 8: "As many as the legs on a spider.", 9: "One fewer than ten.",
            10: "As many as all your fingers and thumbs.", 11: "One fewer than a dozen.", 12: "A dozen." },
        turn: "V-Ger: Thank you, TerraByte. You may stop now. Cadet, the log. What was true?",
        right: ["Logged.", "Correct.", "Precise. I approve.", "Yes. The universe is in order.", "Accurate.", "Good. Fluffernaut is purring."],
        wrong: ["That is not what happened.", "No. Breathe, and try again.", "Incorrect. Fluffernaut heard that.", "The log does not agree."],
        wrongLoud: "That is what he shouted.",
        slip: "Nearly. Check your spelling. No strike.",
        trivia: [
            { id: "sugar", ask: "What does Lieutenant Deiter alphabetize every morning? The something packets.", answer: "sugar" },
            { id: "dust", ask: "What does Lieutenant Deiter call the greatest threat to this ship? It hides in the corners.", answer: "dust" },
            { id: "duty", ask: "Ensign Jerry told you what Deiter respects above all. Doing your job. What is the word?", answer: "duty" },
            { id: "loyal", ask: "Deiter asks if he can trust you. What do you tell him you are?", answer: "loyal" },
            { id: "qapla", ask: "What is the Klingon word for success? It starts with Q.", answer: "qapla" },
            { id: "jazz", ask: "Ensign Jerry has no hands, but he loves one kind of hands. Which kind?", answer: "jazz" },
            { id: "decks", ask: "How many decks does this ship have? Type the number.", answer: "6", number: true },
            { id: "years", ask: "How many years has Commander Keyboard been typing on this ship? Type the number.", answer: "50", number: true }
        ],
        worse: ["a doorbell on a ship with no doors", "a snooze button in a fire station", "a spoon at a soup strike", "an umbrella in a submarine", "a stop sign in a car wash", "the instructions for a chair", "a left shoe at a mermaid school"],
        overheat: "TerraByte: Too much! Too many facts! I am overheating! V-Ger: He needs a fan, and a quiet corner. Come back when you are both cooler, Cadet.",
        clue: [
            ["TerraByte", "One more alarm, cadet. An old one. Somebody was typing at three in the morning. Tap. Tap. Long pause. Tap."],
            ["V-Ger", "That one was not a false alarm."]
        ]
    }
};

/* --- TerraByte's first meeting --- plays once, before the first setup screen of
 * either mission, and stays in the Archive's Story scenes. Doctor Barb's one line
 * is her podcast recording (Brian: never a new one). */
GAME_DATA.audio_bank.crew_barb_q = "audio/crew/crew_barb_q.mp3";
GAME_DATA.scenes.meet_terrabyte = {
    title: "Meeting TerraByte",
    steps: [
        { name: "TerraByte", image: "art/crew/08_terrabyte.jpg", image_desc: "A boxy, knee-high robot on chunky wheels, with a chrome pompadour.", read: true,
          briefing: "Small wheels, coming very fast. A long screech of brakes. A clang.\n\nTerraByte: WARNING! WARNING! There is a cadet on this deck!\n\nAmelia: Cadet, this is TerraByte. He's about knee high, he's on wheels, and he's always like this.\n\nTerraByte: Stuck the landing.\n\nSnippy: Four point two.\n\nTerraByte: Offensive.",
          briefing_prompt: "Press Enter to continue.", sequence: "" },
        { name: "Doctor Barb's robot", image: "art/crew/08_terrabyte.jpg", image_desc: "TerraByte, winking.", read: true,
          briefing: "Amelia: He belongs to Doctor Barb, our botanist. His job is keeping her plants alive.\n\nTerraByte: She helps them. That is the problem. Listen.",
          briefing_prompt: "Press Enter to hear Doctor Barb.", sequence: "" },
        { name: "Doctor Barb", image: "art/crew/09_doctor_barb.jpg", image_desc: "Doctor Barb in her black cat-eye glasses.",
          briefing: "Doctor Barb: That's not fertilizer? That's ammonia? Well, that explains the smell.",
          lines: [{ clips: ["crew_barb_q"], text: "Doctor Barb: That's not fertilizer? That's ammonia? Well, that explains the smell.", who: "Doctor Barb" }],
          briefing_prompt: "Press Enter to continue.", sequence: "" },
        { name: "No hands", image: "art/crew/08_terrabyte.jpg", image_desc: "TerraByte holding up a pair of pliers.", read: true,
          briefing: "TerraByte: You see? You see what I live with? I need things remembered, cadet, and I need them typed. And I only have pliers.",
          briefing_prompt: "Press Enter to help him.", sequence: "" }
    ]
};

/* =========================================================================
 *  INPUT HANDLER. As in Crew Comms, letters, digits and Backspace are not
 *  prevented, so the screen reader echoes them.
 * ========================================================================= */
KC.handlers.terra = {
    handleInput: function(e) {
        if (e.repeat) return;                                // S4
        const m = KC.mission.terra;
        if (e.key === "Escape") return;                      // ACTIVE_TYPING killswitch

        if (m.state === "COMPLETE") {
            e.preventDefault();
            if (e.key === "Enter") m.replayFromResults();
            else if (e.key === "ArrowDown") m._review(1);
            else if (e.key === "ArrowUp") m._review(-1);
            return;
        }
        if (m.state !== "LISTENING") { e.preventDefault(); return; }

        if (e.key === "Enter") { e.preventDefault(); m._submit(); return; }
        if (e.key === " " || e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) { e.preventDefault(); m._repeat(); return; }
        if (e.key === "Tab") { e.preventDefault(); m._choices(); return; }
        if (e.key === "/") { e.preventDefault(); m._slash(); return; }
        if (e.key === "Backspace") { m._backspace(); return; }
        if (typeof e.key !== "string" || e.key.length !== 1) return;
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        if (/^[a-z0-9]$/i.test(e.key) && m.beat && m.beat.kind !== "hear") { m._type(e.key.toLowerCase(), e.code || ""); return; }
        e.preventDefault();
    },
    // Back from a pause: the question again, after "Resumed."
    resume: function() { const m = KC.mission.terra; if (m.state === "LISTENING") { m._clearTimers(); m._later(1200, () => m._repeat()); } },
    endMission: function() { KC.mission.terra.exitToHub(); }
};

/* =========================================================================
 *  THE MISSION
 * ========================================================================= */
KC.mission.terra = {
    isActive: false,
    state: "IDLE",            // IDLE | LISTENING | COMPLETE
    game: "compost",          // which of the two: a key of GAME_DATA.terra
    timers: [],

    NUDGE_MS: 2500,           // a right-looking word typed, but no Enter
    IDLE_MS: 15000,           // after the reading should be over
    READ_MS: 55,              // per letter: only for the idle clock, never for the story

    /* ---------------- dealing a run ---------------- */

    _shuffle: function(list) {
        const a = list.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
    },
    _any: function(list) { return list[Math.floor(Math.random() * list.length)]; },
    // Never the same line twice in a row.
    _next: function(name, list) {
        const i = this.said[name];
        let n = Math.floor(Math.random() * list.length);
        if (n === i) n = (n + 1) % list.length;
        this.said[name] = n;
        return list[n];
    },
    // n of a pool; anything from the last run is a quarter as likely.
    _deal: function(pool, n, last) {
        const left = pool.slice(), out = [];
        while (out.length < n && left.length) {
            const w = left.map(x => (last.indexOf(typeof x === "string" ? x : x.id) >= 0 ? 0.25 : 1));
            let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
            while (i < left.length - 1 && r >= w[i]) { r -= w[i]; i++; }
            out.push(left.splice(i, 1)[0]);
        }
        return out;
    },
    // The questions in a new order: one for every item first, then the rest up to n.
    _questions: function(groups, n) {
        const first = groups.map(g => this._any(g));
        const rest = this._shuffle([].concat(...groups).filter(q => first.indexOf(q) < 0));
        const must = [].concat(...groups).filter(q => q.must && first.indexOf(q) < 0);
        const picked = first.concat(must, rest.filter(q => must.indexOf(q) < 0)).slice(0, n);
        let out = this._shuffle(picked);
        // The first question is never about the last thing heard: that takes no memory.
        const fresh = (q) => q.must || groups[groups.length - 1].indexOf(q) >= 0;
        if (fresh(out[0])) { const i = out.findIndex(q => !fresh(q)); if (i > 0) [out[0], out[i]] = [out[i], out[0]]; }
        return out;
    },
    _trivia: function(rec) {
        const t = this._any(this.data.trivia.filter(x => x.id !== rec.trivia));
        this.triviaId = t.id;
        return { kind: "trivia", ask: t.ask, answer: t.answer, number: t.number === true };
    },

    _buildCompost: function(L, rec) {
        const D = this.data, plants = this._deal(D.plants, L.plants, rec.last);
        const wants = this._shuffle(D.wants), extras = this._shuffle(D.extras), beats = [], groups = [];
        this.dealt = plants;
        const askExtra = (p, x) => x.feel ? `How does the ${p} Pearl feel today?` : x.word === "glass" ? `What does the ${p} Pearl live under?` : `What does the ${p} Pearl ${x.ask}?`;
        plants.forEach((p, i) => {
            const want = wants[i], x = extras[i];
            const hello = `TerraByte: This is ${i ? "also " : ""}Pearl. The ${p} one. She wants ${want}. ${this._next("aside", D.asides)}`;
            beats.push({ kind: "teach", lines: hello, answer: want, ask: `Type ${want}, then press Enter.` });
            const group = [{ kind: "quiz", answer: want, ask: `TerraByte: The ${p} Pearl! What does she want?`, note: `The ${p} Pearl wants ${want}` }];
            if (L.facts > 1) {
                beats.push({ kind: "teach", lines: `TerraByte: Still the ${p} one. ${x.tell}`, answer: x.word, ask: `Type ${x.word}, then press Enter.` });
                group.push({ kind: "quiz", answer: x.word, ask: `TerraByte: ${askExtra(p, x)}`, note: `The ${p} Pearl: ${x.word}` });
            }
            groups.push(group);
        });
        if (L.change) {
            // Not the last plant: its facts are still fresh.
            const i = Math.floor(Math.random() * (plants.length - 1)), p = plants[i], food = Math.random() < 0.5;
            const q = groups[i][food ? 0 : 1], old = q.answer;
            const x = extras[plants.length], fresh = food ? wants[plants.length] : x.word;
            const was = food ? `The ${p} Pearl wanted ${old}. Now she wants ${fresh}.` : `The ${p} Pearl ${extras[i].was}. ${x.now}`;
            beats.push({ kind: "teach", lines: `TerraByte: Stop the cart! Doctor Barb has been here. She helped. ${was} Forget the old one.`, answer: fresh, ask: `Type ${fresh}, then press Enter.` });
            q.answer = fresh;
            q.must = true;
            q.old = old;
            if (food) q.note = `The ${p} Pearl wants ${fresh}`;
            else { q.ask = `TerraByte: ${askExtra(p, x)}`; q.note = `The ${p} Pearl: ${fresh}`; }
        }
        const quiz = this._questions(groups, L.quiz);
        quiz[0].lines = `TerraByte: ${this._any(D.turn)}`;
        const t = this._trivia(rec);
        t.lines = "TerraByte: Last one, for the paperwork. It is about the ship. A wrong answer costs nothing.";
        beats[0].lines = `TerraByte: ${this._any(D.open)} ${beats[0].lines.replace(/^TerraByte: /, "")}`;
        this.words = this._shuffle(D.wants);                 // Level 1's possible answers, for Tab
        return beats.concat(quiz, [t]);
    },

    _buildAlarms: function(L, rec) {
        const D = this.data, alarms = this._deal(D.alarms, L.alarms, rec.last), beats = [], groups = [];
        this.dealt = alarms.map(a => a.id);
        // Which part V-Ger corrects. Level 2 and 3 can have him right about a number;
        // Level 3 has two alarms with a cause, and he is always wrong about those.
        let types = alarms.map(() => "number");
        if (L.n === 2) types = this._shuffle(["number", "number", "right", this._any(["number", "right"])]);
        if (L.words) types = this._shuffle(["both", this._any(["both", "cause"]), "number", this._any(["number", "right"])]);
        const pool = this._shuffle(L.n === 1 ? [2, 3, 4, 5, 6, 7, 8, 9] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
        alarms.forEach((a, i) => {
            const type = types[i], n = pool[i], word = type === "both" || type === "cause";
            const exaggerated = type === "both" || type === "number";
            const loudN = exaggerated ? n * 10 : n, loudC = this._any(a.loud), c = this._any(Object.keys(a.real));
            const fix = this._next(type, { number: D.numberOnly, right: D.heIsRight, both: D.both, cause: D.causeOnly }[type]);
            beats.push({ kind: "hear", lines: `TerraByte: ALERT! ${loudN} ${a.shout}! ${word ? `It is ${loudC}! ` : ""}${a.tail} V-Ger: ${fix.replace(/\{N\}/g, n).replace("{C}", c)}`,
                ask: i === alarms.length - 1 ? "Press Enter for the log, or Space to hear it again." : "Press Enter for the next alarm, or Space to hear it again." });
            // The question's own clue: was he right, and roughly what the number was.
            const size = Math.random() < 0.5 ? `It was an ${n % 2 ? "odd" : "even"} number.` : n > 6 ? "It was more than 6." : "It was 6 or fewer.";
            const about = L.n === 1 ? "" : exaggerated ? "TerraByte exaggerated this one. " : "TerraByte was right about this number. ";
            const group = [{ kind: "quiz", number: true, answer: String(n), loud: exaggerated ? String(loudN) : null, plain: a.count, hint: D.numberHints[n],
                ask: `V-Ger: ${about}${size} ${a.count}`, note: `${a.count} ${n}` }];
            if (word) group.push({ kind: "quiz", answer: c, loud: loudC, plain: a.cause, hint: `It starts with ${c[0].toUpperCase()}, and has ${c.length} letters.`,
                ask: `V-Ger: It was not ${loudC}. ${a.real[c]} ${a.cause}`, note: `${a.cause} ${c}` });
            groups.push(group);
        });
        const quiz = this._questions(groups, L.quiz);
        quiz[0].lines = D.turn;
        const t = this._trivia(rec);
        t.lines = "TerraByte: One question from me! It is about the ship. It cannot get you a strike.";
        beats[0].lines = `${rec.plays ? this._any(D.open) : D.openFirst} ${beats[0].lines}`;
        return beats.concat(quiz, [t]);
    },

    /* ---------------- a run ---------------- */

    init: function(config) {
        this.stop();
        this.game = config && config.game === "alarms" ? "alarms" : "compost";
        this.data = GAME_DATA.terra[this.game];
        this.id = this.data.id;
        this.level = this.data.levels[Math.max(1, Math.min(3, (config && config.level) | 0)) - 1];
        this.said = {};
        this.index = -1;
        this.beat = null;
        this.asked = 0;            // scored questions finished
        this.firstTry = 0;
        this.strikes = 0;
        this.keys = 0;
        this.errors = 0;           // characters in wrong answers
        this.numberKeys = 0;       // right digits typed on the number row
        this.triviaRight = null;
        this.missedNotes = [];
        this.resultLines = null;
        this.startTime = Date.now();
        const rec = this._record();
        this.beats = this.game === "compost" ? this._buildCompost(this.level, rec) : this._buildAlarms(this.level, rec);
        this.quizTotal = this.beats.filter(b => b.kind === "quiz").length;
        this.isActive = true;
    },

    start: function() {
        if (!this.isActive) return;
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle(this.data.music);
        if (KC.els.statusBar) KC.els.statusBar.textContent = `${this.data.name}, Level ${this.level.n}`;
        this._go("");
    },

    // The next beat. `before`: what is said about the last answer.
    _go: function(before) {
        this.index += 1;
        this.beat = this.beats[this.index];
        if (!this.beat) { this._finish(before, false); return; }
        this._clearLine();
        this.misses = 0;
        this.slipped = false;
        this.nudged = false;
        this.state = "LISTENING";
        this._render();
        const b = this.beat, text = [before, b.lines, this._numbering(), b.ask].filter(Boolean).join(" ");
        this._speak(this._names(text));
    },

    // The speaker's name is read only when the speaker changes.
    _names: function(text) {
        let who = "";
        return text.replace(/(TerraByte|V-Ger): /g, (m, n) => { const same = n === who; who = n; return same ? "" : m; });
    },

    // "Question 2 of 4." Trivia is the last one.
    _numbering: function() {
        if (this.beat.kind === "quiz") return `Question ${this.asked + 1} of ${this.quizTotal + 1}.`;
        return this.beat.kind === "trivia" ? `Question ${this.quizTotal + 1} of ${this.quizTotal + 1}.` : "";
    },

    _clearLine: function() {
        this.buffer = "";
        this.codes = [];
        if (KC.input && KC.input.flush) KC.input.flush();
    },

    _type: function(ch, code) {
        this.keys += 1;
        this.buffer += ch;
        this.codes.push(code);
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('click');
        this._render();
        this._clearTimers();
        // A whole answer and no Enter: say so, once for each question. Only for
        // answers the player has been given, so it never confirms a guess.
        if (this.beat.kind === "teach" && this.buffer === this.beat.answer && !this.nudged) {
            this._later(this.NUDGE_MS, () => { this.nudged = true; this._speak(`Press Enter to send ${this.buffer}.`); });
        } else this._idle(0);
    },

    _backspace: function() {
        if (this.beat.kind === "hear") return;
        if (this.buffer.length) {
            this.buffer = this.buffer.slice(0, -1);
            this.codes.pop();
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
        }
        this._render();
        this._clearTimers();
        this._idle(0);
    },

    _repeat: function() {
        const b = this.beat;
        // While he is introducing things, all of it again; then only the question.
        this._speak(b.kind === "quiz" || b.kind === "trivia" ? b.ask : `${b.lines} ${b.ask}`);
    },

    _choices: function() {
        const b = this.beat;
        if (this.game === "compost" && this.level.n === 1 && b.kind === "quiz") {
            this._speak(`It is one of these: ${this.words.join(", ")}.`);
            return;
        }
        if (b.kind === "quiz" || b.kind === "trivia") { this._speak(`${this.game === "compost" ? "Tab lists the answers on Level 1 only. " : ""}${b.ask}`); return; }
        this._repeat();
    },

    _slash: function() {
        if (this.beat.kind === "hear") { this._repeat(); return; }
        if (this.buffer) this._speak(`You have typed ${this._spell(this.buffer)}.`);
        else if (this.beat.kind === "teach") this._speak(`${this.beat.answer}, spelled ${this._spell(this.beat.answer)}.`);
        else this._speak("Nothing typed yet.");
    },

    _submit: function() {
        const b = this.beat, typed = this.buffer;
        if (b.kind === "hear") { this._sound('click'); this._go(""); return; }
        if (!typed) { this._speak("Type your answer first, then press Enter. Space repeats the question."); return; }
        if (typed === b.answer) { this._right(); return; }
        // Words where a number is wanted, or the other way round, are no mistake.
        const digits = /^\d+$/.test(typed);
        if (this.game === "alarms" && digits !== (b.number === true)) {
            this._clearLine();
            this._render();
            this._speak(`You typed ${typed}. ${b.number ? "This answer is a number. Use the number keys." : "This answer is a word."} ${b.ask}`);
            return;
        }
        this._wrong(typed);
    },

    _right: function() {
        const b = this.beat;
        this._sound('success');
        if (b.kind === "teach") { this._go(this._next("nod", ["Good.", "Got it.", "Noted.", "Yes."])); return; }
        if (b.kind === "trivia") { this.triviaRight = true; this._go("Right!"); return; }
        this.asked += 1;
        if (this.misses === 0) this.firstTry += 1;
        else this.missedNotes.push(b.note);
        if (b.number) this.numberKeys += this.codes.filter(c => /^Digit\d$/.test(c)).length;
        this._go(`${this.game === "alarms" ? "V-Ger: " : "TerraByte: "}${this._next("right", this.data.right)}`);
    },

    _wrong: function(typed) {
        const b = this.beat;
        const you = `You typed ${typed}.`;
        this._knock();
        this._clearLine();

        if (b.kind === "trivia") {
            this.triviaRight = false;
            this._go(`${you} The answer was ${b.answer}. That costs nothing.`);
            return;
        }
        if (b.kind === "teach") {
            this.errors += typed.length;
            this._render();
            this._speak(`${you} The word is ${b.answer}, spelled ${this._spell(b.answer)}. Type it, then press Enter.`);
            return;
        }
        if (this.game === "alarms") { this._strike(typed, you); return; }

        this.errors += typed.length;
        this.misses += 1;
        this._render();
        const w = b.answer, old = b.old === typed ? "That was before Doctor Barb helped." : this._next("wrong", this.data.wrong);
        if (this.misses === 1) this._speak(`${you} TerraByte: ${old} ${b.ask.replace("TerraByte: ", "")}`);
        else if (this.misses === 2) this._speak(`${you} It starts with ${w[0].toUpperCase()}, and has ${w.length} letters. ${b.ask}`);
        else this._speak(`${you} The word is ${w}, spelled ${this._spell(w)}. Type it, then press Enter.`);
    },

    _strike: function(typed, you) {
        const b = this.beat, D = this.data;
        // One letter out in a word: forgiven once for each question.
        if (!b.number && !this.slipped && typed !== b.loud && KC.mission.comms._oneOff(typed, b.answer)) {
            this.slipped = true;
            this._render();
            this._speak(`${you} V-Ger: ${D.slip} ${b.ask.replace("V-Ger: ", "")}`);
            return;
        }
        this.errors += typed.length;
        this.misses += 1;
        this.strikes += 1;
        if (KC.audio && KC.audio.playSFX) KC.audio.playSFX("eng_fluff_growl", 0.5);
        const count = `Strike ${this.strikes} of ${D.strikes}.`;
        if (this.strikes >= D.strikes) {
            this.asked += 1;
            this.missedNotes.push(b.note);
            this._finish(`${you} ${count} ${D.overheat}`, true);
            return;
        }
        // The hint stays with the question, so Space says it again. A second strike on
        // the same question gives the answer: the third would end the run.
        b.ask = this.misses === 1 ? `V-Ger: Here is a hint. ${b.hint} ${b.plain}`
            : `V-Ger: The answer is ${b.answer}${b.number ? "" : `, spelled ${this._spell(b.answer)}`}. Type it, then press Enter.`;
        this._render();
        this._speak(`${you} ${count} V-Ger: ${typed === b.loud ? D.wrongLoud : this._next("wrong", D.wrong)} ${b.ask.replace("V-Ger: ", "")}`);
    },

    /* ---------------- results ---------------- */

    // Right on the first try, out of the scored questions. A right trivia answer
    // makes up for one miss.
    _accuracy: function() {
        if (!this.asked) return null;
        return 100 * Math.min(this.asked, this.firstTry + (this.triviaRight === true ? 1 : 0)) / this.asked;
    },

    _finish: function(before, failed) {
        this._clearTimers();
        this._clearLine();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");
        this.state = "COMPLETE";
        const D = this.data, L = this.level, rec = this._record(), acc = this._accuracy();
        const alarms = this.game === "alarms";
        // The Compost Run has no way to lose, so a win there needs half of the answers.
        const won = !failed && (alarms || acc >= 50);
        const firstEver = won && !rec.won;
        const firstClear = won && (alarms ? !rec.cleared[L.n] : !rec.won);     // Brian: once for The Compost Run

        rec.plays += 1;
        rec.last = this.dealt;
        if (this.triviaRight !== null) rec.trivia = this.triviaId;
        if (won) { rec.won = true; rec.cleared[L.n] = true; }
        KC.state.profile.mission_records = KC.state.profile.mission_records || {};
        KC.state.profile.mission_records[this.id] = rec;
        const pay = KC.economy.pay(Object.assign(this._info(), { result: failed ? "failed" : won ? "cleared" : "finished", firstClear: firstClear }));

        const score = `${this.firstTry} of ${this.quizTotal} right on the first try`;
        let close;
        if (failed) close = "";
        else if (alarms) close = `TerraByte: Could be worse. You could be ${this._any(D.worse)}.`;
        else close = `TerraByte: ${this._any(won ? D.end : D.endLow)}`;
        const clue = firstEver ? D.clue.map(l => `${l[0]}: ${l[1]}`) : [];

        this.resultLines = [
            `${D.name}, Level ${L.n}: ${failed ? "TerraByte overheated" : "finished"}`,
            score.charAt(0).toUpperCase() + score.slice(1)
        ];
        if (alarms) this.resultLines.push(`Strikes: ${this.strikes} of ${D.strikes}`);
        if (this.triviaRight !== null) this.resultLines.push(this.triviaRight ? (this.firstTry < this.asked ? "Trivia: right, and it made up for one miss" : "Trivia: right") : "Trivia: not this time, and it cost nothing");
        this.missedNotes.forEach(n => this.resultLines.push(`To remember: ${n}`));
        this.resultLines.push(pay.line);
        this.resultLines = this.resultLines.concat(close ? [close] : [], clue, [KC.RESULTS_EXIT_LINE]);
        this.resultIndex = 0;
        this._renderResults();
        this._say([before, close, clue.join(" "), `${D.name}, Level ${L.n}. ${score}.`, pay.line,
            `Press Enter to go back to the ${D.name.replace(/^The /, "")} setup screen, Escape to return to the Hub, or Down Arrow to review the report.`].filter(Boolean).join(" "));
    },

    // The KC.economy.pay fields so far, also for a run the player leaves.
    _info: function() {
        return { id: this.id, name: this.data.name, level: this.level.n, keys: this.keys, errors: Math.min(this.errors, Math.max(0, this.keys - 1)),
            accuracy: this._accuracy(), wpm: null, numberKeys: this.game === "alarms" ? this.numberKeys : undefined, durationMs: Date.now() - this.startTime };
    },

    _record: function() {
        const recs = (KC.state.profile && KC.state.profile.mission_records) || {}, r = recs[this.id] || {};
        return { plays: r.plays || 0, won: r.won === true, cleared: Object.assign({}, r.cleared), last: Array.isArray(r.last) ? r.last : [], trivia: r.trivia || null };
    },

    _renderResults: function() {
        const body = this.resultLines.map((l, i) => (i === this.resultIndex ? "> " : "  ") + l).join("\n");
        KC.els.displayText.textContent = `${body}\n\n[Up/Down: Review Report]`;
    },
    _review: function(dir) {
        const n = this.resultLines.length;
        this.resultIndex = Math.max(0, Math.min(n - 1, this.resultIndex + dir));
        this._renderResults();
        this._say(`${this.resultLines[this.resultIndex].replace(/\.$/, "")}, ${this.resultIndex + 1} of ${n}`);
    },

    /* ---------------- leaving ---------------- */

    stop: function() {
        this._clearTimers();
        this.isActive = false;
        this.state = "IDLE";
        this.beat = null;
        this.buffer = "";
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
    },
    _leave: function() {
        this.stop();
        KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();          // S6
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush)           KC.input.flush();
    },
    exitToHub: function() { this._leave(); KC.hub.enterHub(); },
    endMission: function() { this.exitToHub(); },
    replayFromResults: function() { this._leave(); KC.hub.enterTerraSetup(this.game, true); },

    /* ---------------- helpers ---------------- */

    _spell: function(word) { return word.toUpperCase().split("").join(" "); },
    _sound: function(name) { if (KC.audio && KC.audio.playSound) KC.audio.playSound(name); },
    _knock: function() { KC.mission.comms._knock(); },

    _later: function(ms, fn) {
        this.timers.push(setTimeout(() => {
            if (!this.isActive || this.state !== "LISTENING") return;                        // S2
            if (KC.state.status !== "ACTIVE_TYPING") { this._later(ms, fn); return; }       // paused: try again later
            fn();
        }, ms));
    },
    _clearTimers: function() { this.timers.forEach(clearTimeout); this.timers = []; },

    // Says it, and starts the quiet-player clock from about when it ends.
    _speak: function(text) {
        this._clearTimers();
        this._say(text);
        this._idle(1200 + text.length * this.READ_MS);
    },
    _idle: function(reading) {
        this._later(reading + this.IDLE_MS, () => {
            if (this.buffer) this._speak(`You have typed ${this.buffer}. Press Enter to send it, or Backspace to change it.`);
            else this._repeat();
        });
    },
    _say: function(text) { KC.mission.comms._say(text); },

    _render: function() {
        const b = this.beat, D = this.data;
        const head = `${D.name.toUpperCase()} — LEVEL ${this.level.n}`;
        const body = [b.lines, this._numbering(), b.kind === "teach" || b.kind === "hear" ? "" : b.ask].filter(Boolean).join(" ")
            .replace(/ (TerraByte|V-Ger): /g, "\n\n$1: ");
        const strikes = this.game === "alarms" ? `   STRIKES ${this.strikes}/${D.strikes}` : "";
        const box = b.kind === "hear" ? `[Enter: go on | Space: hear it again]${strikes}`
            : `> ${this.buffer}_${strikes}\n\n[${b.kind === "teach" ? `Type ${b.answer}` : b.number ? "Type a number" : "Type one word"}, Enter to send, Space or Up Arrow to repeat, Slash to spell what you typed, Escape to leave]`;
        KC.els.displayText.textContent = `${head}\n\n${body}\n\n${box}`;
    }
};

/* =========================================================================
 *  SETUP SCREEN, shared by both (status TERRA_SETUP): How to play, Level, Start.
 * ========================================================================= */
Object.assign(KC.hub, {
    tbGame: "compost",
    tbIndex: 0,
    tbRows: ["howto", "level", "start"],

    terraLevel: function() {
        const p = KC.state.profile;
        if (!p) return 1;
        p.settings = p.settings || {};
        const s = p.settings.terra = p.settings.terra || {};
        return Math.max(1, Math.min(3, s[this.tbGame] | 0 || 1));
    },

    enterTerraSetup: function(game, replay = false) {
        this.tbGame = game === "alarms" ? "alarms" : "compost";
        // His first meeting comes before the first of his missions the player opens.
        if (!replay && !KC.scenes.seen("meet_terrabyte")) {
            KC.scenes.play("meet_terrabyte", { onDone: () => this.enterTerraSetup(this.tbGame) });
            return;
        }
        KC.state.status = "TERRA_SETUP";
        if (KC.input && KC.input.flush) KC.input.flush();
        if (!replay) this.tbIndex = 0;
        this.renderTerraSetup(true, replay);
    },

    terraRowText: function(row, spoken) {
        const D = GAME_DATA.terra[this.tbGame], n = this.terraLevel();
        if (row === "howto") return KC.setupHelp.HOWTO_ROW;
        if (row === "level") return `Level: ${n}${spoken ? `, ${n} of 3` : ""}`;
        return this.startRowLabel(`${D.name}, Level ${n}`);
    },

    renderTerraSetup: function(isEntering = false, skipIntro = false) {
        const D = GAME_DATA.terra[this.tbGame], rows = this.tbRows, n = rows.length;
        this.tbIndex = ((this.tbIndex % n) + n) % n;
        const row = rows[this.tbIndex], help = D.levels[this.terraLevel() - 1].help;
        KC.els.displayText.textContent = `${D.name.toUpperCase()} — ${D.deck.toUpperCase()}\n\n${D.about}\n\n`
            + rows.map((r, i) => `${i === this.tbIndex ? "> " : "  "}${this.terraRowText(r)}`).join("\n")
            + `\n\n${help}\n\n[Up/Down: row | Left/Right: change | Enter: start | Escape: return to the deck hub]`;
        const line = row === "start" ? this.startRowSpeech(`${D.name}, Level ${this.terraLevel()}`, this.tbIndex + 1, n)
            : `${this.terraRowText(row, true)}, row ${this.tbIndex + 1} of ${n}.${row === "level" ? ` ${help}` : ""}`;
        const lead = isEntering ? `${D.name} setup. Up and Down choose a row, Left and Right change it, Enter starts. Press X to hear the mission instructions. ` : "";
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        const intro = isEntering && !skipIntro && !KC.setupHelp.isDisabled(D.id) ? `${D.intro} ` : "";
        KC.mission.terra._say(`${intro}${lead}${line}`);
    },

    moveTerraSetup: function(dir) { this.tbIndex += dir; this.renderTerraSetup(); },

    changeTerraSetup: function(dir) {
        if (this.tbRows[this.tbIndex] === "level") {
            const n = Math.max(1, Math.min(3, this.terraLevel() + dir));
            KC.state.profile.settings.terra[this.tbGame] = n;
            KC.core.saveProgress();
        }
        this.renderTerraSetup();
    },

    selectTerraSetup: function() {
        const D = GAME_DATA.terra[this.tbGame];
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        KC.setupHelp.textHoldUntil = 0;
        if (this.tbRows[this.tbIndex] === "howto") {
            KC.setupHelp.openGuide(D.name.toUpperCase(), KC.setupHelp.howto[this.tbGame], () => this.renderTerraSetup());
            return;
        }
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.terra;
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.mission.terra.init({ game: this.tbGame, level: this.terraLevel() });
        KC.mission.terra.start();
    }
});
