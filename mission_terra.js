/* mission_terra.js - v3.211.0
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
 * v3.211.0: recorded (TerraByte, V-Ger, Amelia). Every spoken sentence is an item,
 * { who, id, text }: the clip audio/mg_terra/<id>.mp3 and the same words. The clips
 * play first; then the screen reader adds what changes too much to record: the
 * question number, what you typed, the hints and the results. If a clip cannot
 * play, the screen reader reads everything. Script: node voice/tools/terra_gen.js.
 *
 * A run is a list of beats:
 *   { kind: "teach", say, ask, answer }       typed to make it stick; never scored
 *   { kind: "hear",  say, tail }              Enter goes on, Space repeats
 *   { kind: "quiz",  say, ask, answer, number }  scored on the first try
 *   { kind: "trivia", say, ask, answer }      one try; can only help
 *
 * profile.mission_records[id] = { plays, won, cleared: {1: true}, last: [keys], trivia }
 * profile.settings.terra = { compost: 1, alarms: 1 }  (the chosen levels)
 */

GAME_DATA.terra = {

    compost: {
        id: "D00-COMPOST", name: "The Compost Run", deck: "Garbage Deck", music: "bluegrass",
        about: "Remember what each Pearl wants, then type it.",
        introSrc: "audio/intros/compost.mp3",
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
        introSrc: "audio/intros/alarms.mp3",
        intro: "False Alarms, on the Engineering Deck. TerraByte is on alarm duty, and to him everything is a catastrophe. Commander V-Ger calmly tells you what really happened. You keep the ship's log, so remember what she says, not what he shouts. Then she asks you for the numbers and the causes, in a different order. Three wrong answers, and TerraByte overheats.",
        levels: [
            { n: 1, alarms: 3, quiz: 3, help: "3 alarms. Remember the numbers. 4 questions." },
            { n: 2, alarms: 4, quiz: 4, help: "4 alarms. Remember the numbers, and sometimes TerraByte is right. 5 questions." },
            { n: 3, alarms: 4, quiz: 6, words: 2, help: "4 alarms. Remember the numbers, and what really caused two of them. 7 questions." }
        ],
        strikes: 3,
        // unrecorded: not in the game until its lines are recorded (Brian's cheaper plan, 2026-12-27).
        // loud: what he shouts. real: what it was, with V-Ger's clue. No cause belongs to two alarms.
        alarms: [
            { id: "pump", shout: "leaks in the pump room", count: "How many leaks were there in the pump room?", cause: "What was leaking in the pump room?", loud: ["acid", "lava"], real: { soup: "You eat it with a spoon.", tea: "You drink it from a cup.", paint: "You put it on a wall with a brush." }, tail: "We are all going to be damp!" },
            { id: "vent", shout: "strange noises in the air vent", count: "How many noises were there in the air vent?", cause: "What was making the noises in the air vent?", loud: ["ghosts", "aliens"], real: { mice: "They are small, with long tails.", fans: "They blow air around.", pipes: "Water runs through them." }, tail: "They know my name!" },
            { id: "galley", shout: "clouds of smoke in the galley", count: "How many clouds of smoke were there in the galley?", cause: "What made the smoke in the galley?", loud: ["bombs", "dragons"], real: { toast: "It started out as bread.", bacon: "It sizzles at breakfast.", candles: "They belong on a birthday cake." }, tail: "Save the spoons! No, save me!" },
            { id: "ceiling", shout: "footprints on the engine room ceiling", count: "How many footprints were there on the ceiling?", cause: "What made the footprints on the ceiling?", loud: ["spiders", "pirates"], real: { boots: "You wear them in the rain.", mops: "You clean the floor with them.", ducks: "They quack." }, tail: "Nobody look up! I looked up!" },
            { id: "lights", unrecorded: true, shout: "flashing lights in the control room", count: "How many lights were flashing in the control room?", cause: "What was flashing in the control room?", loud: ["lasers", "missiles"], real: { buttons: "You press them.", lamps: "You read in bed by them.", toys: "Children play with them." }, tail: "I have hidden under a table!" },
            { id: "laundry", unrecorded: true, shout: "holes in the laundry", count: "How many holes were there in the laundry?", cause: "What made the holes in the laundry?", loud: ["sharks", "meteors"], real: { moths: "They have wings, and they eat sweaters.", nails: "You hit them with a hammer.", pins: "They are small and sharp, for sewing." }, tail: "My good towel! I do not wear it, but still!" },
            { id: "storage", shout: "shadows in the storage room", count: "How many shadows were there in the storage room?", cause: "What made the shadows in the storage room?", loud: ["monsters", "ninjas"], real: { coats: "You wear them when it is cold.", boxes: "You pack things in them.", chairs: "You sit on them." }, tail: "One of them waved!" },
            { id: "puddles", unrecorded: true, shout: "puddles under the main engine", count: "How many puddles were there under the main engine?", cause: "What was in the puddles under the main engine?", loud: ["poison", "fuel"], real: { juice: "It is squeezed from fruit.", milk: "It comes from a cow.", water: "Fish live in it." }, tail: "I cannot swim! I am mostly bolts!" },
            { id: "carpet", shout: "lumps under the lounge carpet", count: "How many lumps were there under the carpet?", cause: "What was under the carpet?", loud: ["snakes", "crabs"], real: { marbles: "They are small glass balls.", cables: "You plug them in.", peas: "They are small, round and green." }, tail: "I drove over one! It made a noise! I made a noise!" },
            { id: "boiler", unrecorded: true, shout: "loud bangs in the boiler room", count: "How many bangs were there in the boiler room?", cause: "What made the bangs in the boiler room?", loud: ["cannons", "thunder"], real: { drums: "A band has them, at the back.", doors: "They open and close.", balloons: "They are full of air, and they pop." }, tail: "This is how it starts!" },
            { id: "eyes", shout: "shining eyes behind the fuel tank", count: "How many eyes were there behind the fuel tank?", cause: "What was shining behind the fuel tank?", loud: ["wolves", "vampires"], real: { spoons: "You stir your coffee with them.", coins: "You spend them.", dials: "They have needles, and they show the pressure." }, tail: "They did not blink! I blinked for them!" },
            { id: "shaft", shout: "terrible smells in the elevator shaft", count: "How many smells were there in the elevator shaft?", cause: "What was smelling in the elevator shaft?", loud: ["zombies", "swamps"], real: { socks: "You wear them inside your shoes.", cheese: "It goes on pizza.", onions: "They make you cry." }, tail: "I do not have a nose! That is how bad it is!" }
        ],
        openFirst: "TerraByte: You again! Good! Everything is terrible! V-Ger: It is not. Please keep the log, Cadet. Write down what I say, not what he says.",
        open: ["TerraByte: Emergency! Several emergencies! They have made friends! V-Ger: Breathe in, Cadet. Listen to me, not to him.", "TerraByte: My warning light has a warning light! V-Ger: The log, please, Cadet. Facts only.", "TerraByte: I have not slept! I do not sleep! But still! V-Ger: Let us begin. Calmly."],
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
GAME_DATA.audio_bank.terra_brakes = "audio/mg_terra/terra_brakes.mp3";
["1", "2", "3", "4", "5", "6", "7", "8"].forEach(n => { GAME_DATA.audio_bank[`meet_${n}`] = `audio/mg_terra/meet_${n}.mp3`; });
GAME_DATA.scenes.meet_terrabyte = {
    title: "Meeting TerraByte",
    steps: [
        { name: "TerraByte", image: "art/crew/08_terrabyte.jpg", image_desc: "A boxy, knee-high robot on chunky wheels, with a chrome pompadour.",
          briefing: "Small wheels, coming very fast. A long screech of brakes. A clang.\n\nTerraByte: WARNING! WARNING! There is a cadet on this deck!\n\nAmelia: Cadet, this is TerraByte. He's about knee high, he's on wheels, and he's always like this.\n\nTerraByte: Stuck the landing.\n\nSnippy: Four point two.\n\nTerraByte: Offensive.",
          lines: [
              { clips: ["terra_brakes"], text: "", who: "sfx" },
              { clips: ["meet_1"], text: "TerraByte: WARNING! WARNING! There is a cadet on this deck!", who: "TerraByte" },
              { clips: ["meet_2"], text: "Amelia: Cadet, this is TerraByte. He's about knee high, he's on wheels, and he's always like this.", who: "Amelia" },
              { clips: ["meet_3"], text: "TerraByte: Stuck the landing.", who: "TerraByte" },
              { clips: ["meet_4"], text: "Snippy: Four point two.", who: "Snippy" },
              { clips: ["meet_5"], text: "TerraByte: Offensive.", who: "TerraByte" }
          ],
          briefing_prompt: "Press Enter to continue.", sequence: "" },
        { name: "Doctor Barb's robot", image: "art/crew/08_terrabyte.jpg", image_desc: "TerraByte, winking.",
          briefing: "Amelia: He belongs to Doctor Barb, our botanist. His job is keeping her plants alive.\n\nTerraByte: She helps them. That is the problem. Listen.",
          lines: [
              { clips: ["meet_6"], text: "Amelia: He belongs to Doctor Barb, our botanist. His job is keeping her plants alive.", who: "Amelia" },
              { clips: ["meet_7"], text: "TerraByte: She helps them. That is the problem. Listen.", who: "TerraByte" }
          ],
          briefing_prompt: "Press Enter to hear Doctor Barb.", sequence: "" },
        { name: "Doctor Barb", image: "art/crew/09_doctor_barb.jpg", image_desc: "Doctor Barb in her black cat-eye glasses.",
          briefing: "Doctor Barb: That's not fertilizer? That's ammonia? Well, that explains the smell.",
          lines: [{ clips: ["crew_barb_q"], text: "Doctor Barb: That's not fertilizer? That's ammonia? Well, that explains the smell.", who: "Doctor Barb" }],
          briefing_prompt: "Press Enter to continue.", sequence: "" },
        { name: "No hands", image: "art/crew/08_terrabyte.jpg", image_desc: "TerraByte holding up a pair of pliers.",
          briefing: "TerraByte: You see? You see what I live with? I need things remembered, cadet, and I need them typed. And I only have pliers.",
          lines: [{ clips: ["meet_8"], text: "TerraByte: You see? You see what I live with? I need things remembered, cadet, and I need them typed. And I only have pliers.", who: "TerraByte" }],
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
    // Back from a pause: a voice that was cut off carries on; otherwise the question again, after "Resumed."
    resume: function() { const m = KC.mission.terra; if (m.state === "LISTENING" && !m.talking) { m._clearTimers(); m._later(1200, () => m._repeat()); } },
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
    // Spoken items: TerraByte's and V-Ger's. `from` picks one of a list, never the
    // same twice in a row; its clip is numbered by its place in the list.
    WORDS: { 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten", 11: "eleven", 12: "twelve",
        20: "twenty", 30: "thirty", 40: "forty", 50: "fifty", 60: "sixty", 70: "seventy", 80: "eighty", 90: "ninety", 100: "one hundred", 110: "one hundred and ten", 120: "one hundred and twenty" },
    _tb: function(id, text) { return { who: "TerraByte", id: id, text: text }; },
    _vg: function(id, text) { return { who: "V-Ger", id: "vg_" + id, text: text }; },
    _from: function(make, id, list) { const t = this._next(id, list); return make(`${id}_${list.indexOf(t) + 1}`, t); },
    // "TerraByte: ... V-Ger: ..." as numbered items, the way the script splits it.
    _talk: function(id, text) {
        return text.split(/(?=TerraByte: |V-Ger: )/).map((p, i) => {
            const line = p.replace(/^[^:]+: /, "").trim();
            return p[0] === "V" ? this._vg(`${id}_${i + 1}`, line) : this._tb(`fa_${id}_${i + 1}`, line);
        });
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
    _trivia: function(rec, prefix) {
        const t = this._any(this.data.trivia.filter(x => x.id !== rec.trivia));
        this.triviaId = t.id;
        return { kind: "trivia", ask: [this._tb(`${prefix}_trivia_${t.id}`, t.ask)], answer: t.answer, number: t.number === true };
    },

    _buildCompost: function(L, rec) {
        const D = this.data, tb = (id, text) => this._tb("tb_" + id, text), plants = this._deal(D.plants, L.plants, rec.last);
        const wants = this._shuffle(D.wants), extras = this._shuffle(D.extras), beats = [], groups = [];
        this.dealt = plants;
        const one = (p) => tb(`one_${p}`, `The ${p} one.`), typeIt = tb("type_it", "Type it, then press Enter.");
        const askWant = (p) => [one(p), tb("ask_want", "What does she want?")];
        const askExtra = (p, x) => [one(p), x.feel ? tb("ask_feel", "How does she feel today?") : tb(`ask_${x.word}`, `What does she ${x.ask}?`)];
        plants.forEach((p, i) => {
            const want = wants[i], x = extras[i];
            beats.push({ kind: "teach", answer: want, ask: [typeIt],
                say: [i ? tb("also", "This is also Pearl.") : tb("this", "This is Pearl."), one(p), tb(`want_${want}`, `She wants ${want}.`), this._from(tb, "aside", D.asides)] });
            const group = [{ kind: "quiz", answer: want, ask: askWant(p), note: `The ${p} Pearl wants ${want}` }];
            if (L.facts > 1) {
                beats.push({ kind: "teach", say: [one(p), tb(`tell_${x.word}`, x.tell)], answer: x.word, ask: [typeIt] });
                group.push({ kind: "quiz", answer: x.word, ask: askExtra(p, x), note: `The ${p} Pearl: ${x.word}` });
            }
            groups.push(group);
        });
        if (L.change) {
            // Not the last plant: its facts are still fresh.
            const i = Math.floor(Math.random() * (plants.length - 1)), p = plants[i], food = Math.random() < 0.5;
            const q = groups[i][food ? 0 : 1], x = extras[plants.length], fresh = food ? wants[plants.length] : x.word;
            beats.push({ kind: "teach", answer: fresh, ask: [typeIt], say: [tb("change", "Stop the cart! Doctor Barb has been here. She helped."), one(p),
                food ? tb(`now_${fresh}`, `Now she wants ${fresh}.`) : tb(`now_${fresh}`, x.now), tb("forget", "Forget the old one.")] });
            q.old = q.answer;
            q.answer = fresh;
            q.must = true;
            if (food) q.note = `The ${p} Pearl wants ${fresh}`;
            else { q.ask = askExtra(p, x); q.note = `The ${p} Pearl: ${fresh}`; }
        }
        const quiz = this._questions(groups, L.quiz);
        quiz[0].say = [this._from(tb, "turn", D.turn)];
        const t = this._trivia(rec, "tb");
        t.say = [tb("last", "Last one, for the paperwork. It is about the ship. A wrong answer costs nothing.")];
        beats[0].say.unshift(this._from(tb, "open", D.open));
        this.words = this._shuffle(D.wants);                 // Level 1's possible answers, for Tab
        return beats.concat(quiz, [t]);
    },

    _buildAlarms: function(L, rec) {
        const D = this.data, vg = (id, text) => this._vg(id, text), fa = (id, text) => this._tb("fa_" + id, text);
        const alarms = this._deal(D.alarms.filter(a => !a.unrecorded), L.alarms, rec.last), beats = [], groups = [];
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
            const many = this.WORDS[loudN], were = vg(`were_${n}`, `There were ${this.WORDS[n]}.`);
            const say = [fa(`shout_${a.id}`, `ALERT! ${a.shout[0].toUpperCase() + a.shout.slice(1)}!`), fa(`of_${loudN}`, `${many[0].toUpperCase() + many.slice(1)} of them!`)];
            if (word) say.push(fa(`is_${loudC}`, `It is ${loudC}!`));
            say.push(fa(`tail_${a.id}`, a.tail));
            if (type === "right") say.push(vg("he_right", "He is right."), were, vg("can_count", "He can count today."));
            else say.push(were);
            if (word) say.push(vg(`is_${c}`, `It is only ${c}.`));
            beats.push({ kind: "hear", say: say,
                tail: i === alarms.length - 1 ? "Press Enter for the log, or Space to hear it again." : "Press Enter for the next alarm, or Space to hear it again." });
            // The question's own clue: was he right, and roughly what the number was.
            const size = Math.random() < 0.5 ? (n % 2 ? vg("odd", "It was an odd number.") : vg("even", "It was an even number."))
                : n > 6 ? vg("more6", "It was more than six.") : vg("under6", "It was six or fewer.");
            const about = L.n === 1 ? [] : [exaggerated ? vg("exaggerated", "TerraByte exaggerated this one.") : vg("number_right", "TerraByte was right about this number.")];
            const group = [{ kind: "quiz", number: true, answer: String(n), loud: exaggerated ? String(loudN) : null, hint: D.numberHints[n],
                ask: about.concat(size, vg(`count_${a.id}`, a.count)), note: `${a.count} ${n}` }];
            if (word) group.push({ kind: "quiz", answer: c, loud: loudC, hint: `It starts with ${c[0].toUpperCase()}, and has ${c.length} letters.`,
                ask: [vg(`clue_${c}`, a.real[c]), vg(`cause_${a.id}`, a.cause)], note: `${a.cause} ${c}` });
            groups.push(group);
        });
        const quiz = this._questions(groups, L.quiz);
        quiz[0].say = this._talk("turn", D.turn);
        const t = this._trivia(rec, "fa");
        t.say = [fa("trivia_lead", "One question from me! It is about the ship. It cannot get you a strike.")];
        const o = Math.floor(Math.random() * D.open.length);
        beats[0].say = (rec.plays ? this._talk(`open${o + 1}`, D.open[o]) : this._talk("open_first", D.openFirst)).concat(beats[0].say);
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
        this._go();
    },

    // The next beat. `before`: the reaction to the last answer (items); `note`: what
    // the screen reader adds to it.
    _go: function(before, note) {
        this.index += 1;
        this.beat = this.beats[this.index];
        if (!this.beat) { this._finish(before || [], note || "", false); return; }
        this._clearLine();
        this.misses = 0;
        this.slipped = false;
        this.nudged = false;
        this.state = "LISTENING";
        this._render();
        const b = this.beat;
        this._load();
        this._speak((before || []).concat(b.say || [], b.ask || []), [note, this._numbering(), b.tail].filter(Boolean).join(" "));
    },

    // The words of some items. The speaker's name comes only when the speaker changes.
    _text: function(items) {
        let who = "";
        return items.map(x => { const t = x.who === who ? x.text : `${x.who}: ${x.text}`; who = x.who; return t; }).join(" ");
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
        this._hush();                       // the player knows it: no voice under the typing
        this._clearTimers();
        // A whole answer and no Enter: say so, once for each question. Only for
        // answers the player has been given, so it never confirms a guess.
        if (this.beat.kind === "teach" && this.buffer === this.beat.answer && !this.nudged) {
            this._later(this.NUDGE_MS, () => { this.nudged = true; this._speak([], `Press Enter to send ${this.buffer}.`); });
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
        this._hush();
        this._clearTimers();
        this._idle(0);
    },

    _repeat: function() {
        const b = this.beat;
        // While he is introducing things, all of it again; then only the question.
        const once = b.kind === "quiz" || b.kind === "trivia";
        this._speak((once ? [] : b.say).concat(b.ask || []), b.tail || b.help || "");
    },

    _choices: function() {
        const b = this.beat;
        if (this.game === "compost" && this.level.n === 1 && b.kind === "quiz") {
            this._speak([], `It is one of these: ${this.words.join(", ")}.`);
            return;
        }
        if (this.game === "compost" && b.kind === "quiz") { this._speak(b.ask, "Tab lists the answers on Level 1 only."); return; }
        this._repeat();
    },

    _slash: function() {
        if (this.beat.kind === "hear") { this._repeat(); return; }
        if (this.buffer) this._speak([], `You have typed ${this._spell(this.buffer)}.`);
        else if (this.beat.kind === "teach") this._speak([], `${this.beat.answer}, spelled ${this._spell(this.beat.answer)}.`);
        else this._speak([], "Nothing typed yet.");
    },

    _submit: function() {
        const b = this.beat, typed = this.buffer;
        if (b.kind === "hear") { this._sound('click'); this._go(); return; }
        if (!typed) { this._speak([], "Type your answer first, then press Enter. Space repeats the question."); return; }
        KC.track.word(typed, [b.answer]);                    // v3.224.0
        if (typed === b.answer) { this._right(); return; }
        // Words where a number is wanted, or the other way round, are no mistake.
        const digits = /^\d+$/.test(typed);
        if (this.game === "alarms" && digits !== (b.number === true)) {
            this._clearLine();
            this._render();
            this._speak([], `You typed ${typed}. ${b.number ? "This answer is a number. Use the number keys." : "This answer is a word."} Space repeats the question.`);
            return;
        }
        this._wrong(typed);
    },

    _right: function() {
        const b = this.beat;
        this._sound('success');
        if (b.kind === "teach") { this._go([this._from((id, t) => this._tb("tb_" + id, t), "nod", ["Good.", "Got it.", "Noted.", "Yes."])]); return; }
        if (b.kind === "trivia") { this.triviaRight = true; this._go([this._tb("tb_tr_right", "Right!")]); return; }
        this.asked += 1;
        if (this.misses === 0) this.firstTry += 1;
        else this.missedNotes.push(b.note);
        if (b.number) this.numberKeys += this.codes.filter(c => /^Digit\d$/.test(c)).length;
        this._go([this._from(this._maker(), "right", this.data.right)]);
    },

    // Whose mission it is: V-Ger reacts in False Alarms, TerraByte in The Compost Run.
    _maker: function() { return this.game === "alarms" ? (id, t) => this._vg(id, t) : (id, t) => this._tb("tb_" + id, t); },

    _wrong: function(typed) {
        const b = this.beat;
        const you = `You typed ${typed}.`;
        this._knock();
        this._clearLine();

        if (b.kind === "trivia") {
            this.triviaRight = false;
            this._go([this._tb("tb_tr_wrong", "No. But that costs nothing.")], `${you} The answer was ${b.answer}.`);
            return;
        }
        if (b.kind === "teach") {
            this.errors += typed.length;
            this._render();
            this._speak([], `${you} The word is ${b.answer}, spelled ${this._spell(b.answer)}. Type it, then press Enter.`);
            return;
        }
        if (this.game === "alarms") { this._strike(typed, you); return; }

        this.errors += typed.length;
        this.misses += 1;
        this._render();
        const w = b.answer;
        const react = b.old === typed ? this._tb("tb_before", "That was before Doctor Barb helped.") : this._from(this._maker(), "wrong", this.data.wrong);
        // Space repeats the help too.
        b.help = this.misses === 1 ? "" : this.misses === 2 ? `It starts with ${w[0].toUpperCase()}, and has ${w.length} letters.`
            : `The word is ${w}, spelled ${this._spell(w)}. Type it, then press Enter.`;
        this._speak([react].concat(b.ask), `${you} ${b.help}`.trim());
    },

    _strike: function(typed, you) {
        const b = this.beat, D = this.data;
        // One letter out in a word: forgiven once for each question.
        if (!b.number && !this.slipped && typed !== b.loud && KC.mission.comms._oneOff(typed, b.answer)) {
            this.slipped = true;
            this._render();
            this._speak([this._vg("slip", D.slip)].concat(b.ask), you);
            return;
        }
        this.errors += typed.length;
        this.misses += 1;
        this.strikes += 1;
        if (KC.audio && KC.audio.playSFX) KC.audio.playSFX("eng_fluff_growl", 0.5);
        const strike = this._vg(`strike_${this.strikes}`, `Strike ${["one", "two", "three"][this.strikes - 1]}.`);
        if (this.strikes >= D.strikes) {
            this.asked += 1;
            this.missedNotes.push(b.note);
            this._finish([strike].concat(this._talk("overheat", D.overheat)), you, true);
            return;
        }
        // The hint stays with the question, so Space says it again. A second strike on
        // the same question gives the answer: the third would end the run.
        b.help = this.misses === 1 ? `Here is a hint. ${b.hint}`
            : `The answer is ${b.answer}${b.number ? "" : `, spelled ${this._spell(b.answer)}`}. Type it, then press Enter.`;
        b.ask = this.misses === 1 ? b.ask.slice(-1) : [];        // the question itself, without its clues
        this._render();
        this._speak([strike, typed === b.loud ? this._vg("wrongloud", D.wrongLoud) : this._from(this._maker(), "wrong", D.wrong)].concat(b.ask), `${you} ${b.help}`);
    },

    /* ---------------- results ---------------- */

    // Right on the first try, out of the scored questions. A right trivia answer
    // makes up for one miss.
    _accuracy: function() {
        if (!this.asked) return null;
        return 100 * Math.min(this.asked, this.firstTry + (this.triviaRight === true ? 1 : 0)) / this.asked;
    },

    // before: the last reaction (items); note: what the screen reader adds to it.
    _finish: function(before, note, failed) {
        this._hush();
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
        let close = [];
        if (failed) close = [];
        else if (alarms) { const w = this._any(D.worse); close = [this._tb(`fa_worse_${D.worse.indexOf(w) + 1}`, `Could be worse. You could be ${w}.`)]; }
        else close = [won ? this._from(this._maker(), "end", D.end) : this._from(this._maker(), "endlow", D.endLow)];
        const clue = !firstEver ? [] : alarms ? [this._tb("fa_clue", D.clue[0][1]), this._vg("clue", D.clue[1][1])] : [this._tb("tb_clue", D.clue[0][1])];

        this.resultLines = [
            `${D.name}, Level ${L.n}: ${failed ? "TerraByte overheated" : "finished"}`,
            score.charAt(0).toUpperCase() + score.slice(1)
        ];
        if (alarms) this.resultLines.push(`Strikes: ${this.strikes} of ${D.strikes}`);
        if (this.triviaRight !== null) this.resultLines.push(this.triviaRight ? (this.firstTry < this.asked ? "Trivia: right, and it made up for one miss" : "Trivia: right") : "Trivia: not this time, and it cost nothing");
        this.missedNotes.forEach(n => this.resultLines.push(`To remember: ${n}`));
        this.resultLines.push(pay.line);
        this.resultLines = this.resultLines.concat(close.concat(clue).map(x => `${x.who}: ${x.text}`), [KC.RESULTS_EXIT_LINE]);
        this.resultIndex = 0;
        this._renderResults();
        this._speak(before.concat(close, clue), [note, `${D.name}, Level ${L.n}. ${score}.`, pay.line,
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
        this._hush();
        this.resultIndex = Math.max(0, Math.min(n - 1, this.resultIndex + dir));
        this._renderResults();
        this._say(`${this.resultLines[this.resultIndex].replace(/\.$/, "")}, ${this.resultIndex + 1} of ${n}`);
    },

    /* ---------------- leaving ---------------- */

    stop: function() {
        this._hush();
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

    GAP_MS: 120,              // between two sentences of one speaker
    TURN_MS: 350,             // when the speaker changes
    talking: false,           // clips are playing, or waiting between two of them
    _tok: 0,

    _src: function(item) { return `audio/mg_terra/${item.id}.mp3`; },
    // This step's clips and the next one's, fetched early so the sentences join up.
    _loaded: {},
    _load: function() {
        [this.beat, this.beats[this.index + 1]].filter(Boolean).forEach(b => (b.say || []).concat(b.ask || []).forEach(x => {
            const src = this._src(x);
            if (this._loaded[src]) return;
            this._loaded[src] = true;
            fetch(src).then(r => r.blob()).catch(() => { this._loaded[src] = false; });      // into the browser's cache
        }));
    },
    _hush: function() {
        this._tok += 1;
        if (!this.talking) return;
        this.talking = false;
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
    },

    // The items' clips, then the screen reader's part; then the quiet-player clock.
    // A clip that cannot play hands everything that is left to the screen reader.
    _speak: function(items, tail) {
        this._hush();
        this._clearTimers();
        const tok = this._tok;
        const end = (text) => {
            this.talking = false;
            if (text) this._say(text);
            this._idle(1200 + text.length * this.READ_MS);
        };
        const play = (i) => {
            if (tok !== this._tok || !this.isActive) return;
            if (KC.state.status === "PAUSED") { setTimeout(() => play(i), 200); return; }
            if (i >= items.length) { end(tail || ""); return; }
            const a = new Audio(this._src(items[i]));
            KC.audio.stopActiveAudio();
            KC.audio.activeAudio = a;                        // so a pause and Escape treat it like any voice line
            let over = false;
            a.onended = () => {
                if (over || tok !== this._tok) return;
                over = true;
                if (KC.audio.activeAudio === a) KC.audio.activeAudio = null;
                const next = items[i + 1];
                setTimeout(() => play(i + 1), !next ? this.GAP_MS : next.who === items[i].who ? this.GAP_MS : this.TURN_MS);
            };
            const fail = () => {
                if (over || tok !== this._tok || KC.state.status === "PAUSED") return;
                over = true;
                KC.audio.activeAudio = null;
                end([this._text(items.slice(i)), tail].filter(Boolean).join(" "));
            };
            a.onerror = fail;
            a.play().catch(fail);
        };
        this.talking = items.length > 0;
        play(0);
    },
    _idle: function(reading) {
        this._later(reading + this.IDLE_MS, () => {
            if (this.buffer) this._speak([], `You have typed ${this.buffer}. Press Enter to send it, or Backspace to change it.`);
            else this._repeat();
        });
    },
    _say: function(text) { KC.mission.comms._say(text); },

    _render: function() {
        const b = this.beat, D = this.data;
        const head = `${D.name.toUpperCase()} — LEVEL ${this.level.n}`;
        const body = [this._numbering(), this._text((b.say || []).concat(b.kind === "teach" ? [] : b.ask || [])), b.help].filter(Boolean).join(" ")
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
        const lead = isEntering ? `${D.name} setup. Up and Down choose a row, Left and Right change it, Enter starts. Press X to hear the mission instructions. Escape goes back to the deck hub. ` : "";
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        if (isEntering && !skipIntro && !KC.setupHelp.isDisabled(D.id) && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(D.introSrc, (prefix) => KC.mission.terra._say(`${prefix ? prefix + " " : ""}${lead}${line}`));     // v3.211.0: Amelia
            return;
        }
        KC.mission.terra._say(`${lead}${line}`);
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
