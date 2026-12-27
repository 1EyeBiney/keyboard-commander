/* kc_part2.js - v3.206.0
 *
 * Part 2 of the story, after The Final Exam (Brian, 2026-12-26;
 * docs/story/story_outline.md, Act 4):
 *   1. The first arrival on the Bridge Deck plays "The way in": Amelia sings, Junie
 *      gives in, and the six stations are open on the Bridge Deck menu.
 *   2. A qualifying round at every station, then a short typed call with
 *      Commander Keyboard from inside the Archive (the Crew Comms conversation
 *      "trapped"), opens Shortcut Safari.
 *   3. The first pass plays his rescue, and the next arrival the Warp Jump.
 * Until he is free he turns up, glitched, in The Earth Archive. Afterwards he
 * only gets in Belle's way.
 *
 * Nothing here is recorded yet. The screen reader reads each scene step in one
 * piece. When every clip of a step is in audio_bank (KC.part2.clipTexts gives
 * the names), the step plays the recordings instead.
 *
 * The test profiles (KC.hub.bossDev) have every row open, no call needed, and
 * all three scenes in the Archive's Story scenes list.
 */

GAME_DATA.comms_deckKeys[5] = "abcdefghijklmnopqrstuvwxyz";

GAME_DATA.comms_conversations.trapped = {
    id: "trapped", name: "Commander Keyboard", title: "Trapped in the Earth Archive", deck: 5, kind: "talk",
    record: "D05-SAFARI-EXAM", setup: "safari", zoo: true,
    start: "hello",
    returnStart: "back",
    learns: ["no", "j", "help"],
    nodes: {
        back: {
            lines: [
                ["Commander Keyboard", "Still here, Cadet. So is the goat. Type words for a quick reminder, or talk to hear it all again."]
            ],
            choices: [{ word: "words", next: "words" }, { word: "talk", next: "hello" }]
        },
        words: {
            lines: [
                ["Commander Keyboard", "Every right shortcut mends a piece of the Archive. Four parts, and 85 percent right, first time, opens the last door. Don't press anything that says upgrade. And bring a sandwich."]
            ],
            end: true, reminder: true
        },
        hello: {
            sfx: "sfx_animal_goose",
            lines: [
                ["Commander Keyboard", "Hello? Cadet? I'm in the Farmyard. Or the Night Gallery. It keeps swapping. Did you hear that? What was it? Type goose, or dog, then press Enter."]
            ],
            choices: [{ word: "goose", next: "goose" }, { word: "dog", next: "dog" }]
        },
        goose: {
            lines: [
                ["Commander Keyboard", "A goose. That's what I said. Then it fetched my slipper."],
                ["The Armada", "Your free upgrade is 40 percent complete! Please do not unplug the cow."],
                ["Commander Keyboard", "There's a button in here, Cadet. It says, upgrade all. Shall I press it? Type no, or yes, then press Enter."]
            ],
            choices: [{ word: "no", next: "home" }, { word: "yes", next: "pressed" }]
        },
        dog: {
            lines: [
                ["Commander Keyboard", "A dog. That's what I thought. It has feathers, Cadet, and it's sitting on an egg."],
                ["The Armada", "Your free upgrade is 40 percent complete! Please do not unplug the cow."],
                ["Commander Keyboard", "There's a button in here, Cadet. It says, upgrade all. Shall I press it? Type no, or yes, then press Enter."]
            ],
            choices: [{ word: "no", next: "home" }, { word: "yes", next: "pressed" }]
        },
        pressed: {
            sfx: "sfx_signal_fizzle",
            lines: [
                ["The Armada", "Thank you for choosing upgrade all!"],
                ["Commander Keyboard", "The duck is a printer now. It's out of ink, and it blames me. The button's still lit. Shall I press it again? Type no, or yes, then press Enter."]
            ],
            choices: [{ word: "no", next: "home" }, { word: "yes", next: "pressed" }]
        },
        home: {
            lines: [
                ["Commander Keyboard", "No. Good. I wasn't going to. Much. Now listen, the line's going. The Armada has scrambled everything I know. Even the first thing I ever taught you."],
                ["Commander Keyboard", "Fingers on F and what, Cadet? One letter. Type it, then press Enter."]
            ],
            answer: "j", next: "help",
            right: [["Commander Keyboard", "F and J. Of course it is. I was testing you."]]
        },
        help: {
            lines: [
                ["Commander Keyboard", "One more. There's a word people say when they're stuck, and too proud to say it. Four letters. Starts with H. I seem to have lost it."],
                ["Commander Keyboard", "I'm not asking for it. I'm asking what it is. Type it, then press Enter."]
            ],
            answer: "help", next: "bye",
            right: [["Commander Keyboard", "Help. That's the one. You said it, not me. Let the record show that."]]
        },
        bye: {
            sfx: "sfx_signal_fizzle",
            lines: [
                ["Commander Keyboard", "Every right shortcut mends a piece of this place. I can hear it. So start Shortcut Safari, Cadet, and come and get me. Bring a sandwich. And a hat. The goat finished mine."],
                ["The Armada", "This call has been upgraded to silence."]
            ],
            end: true
        }
    }
};

/* --- The scenes: [who, line]. Clip ids are p2_<scene>_<step>_<line>. --- */
GAME_DATA.part2_scenes = {
    archive_way_in: {
        title: "The way into the Archive",
        steps: [
            { name: "Belle calls", image: "art/story/web/13_ck_trapped.jpg", sfx: "sfx_intercom",
              image_desc: "Commander Keyboard stuck in the corrupted Archive, with a cow that has a duck's bill, a horned owl, and a goat eating his hat.",
              lines: [
                ["Belle", "Bridge? It's Belle, in the Earth Archive. Or what's left of it, sugar. The cow is quacking, the owl dials the phone, and the Commander is stuck somewhere behind the geese."],
                ["The Armada", "Your free upgrade is 4 percent complete! Please rate your new cow."],
                ["Belle", "I've got the front door open. But every door after it wants a keyboard shortcut, and I don't have fingers."]
              ] },
            { name: "Amelia's song", image: "art/locations/web/12_bridge.jpg",
              image_desc: "The Bridge.",
              lines: [
                ["Amelia", "Shortcuts! Junie, it's my song. It's Shortcut Safari. It's all in there!"],
                ["Junie", "No. You asked on Tuesday. You asked twice on Wednesday. I have a form for this, and it says no at the top."],
                ["Amelia", "He's trapped with a goat, Junie."],
                ["Junie", "Fine. Two lines. I am timing it."],
                ["Amelia", "Ahem. Control and C, for you and for me! Control and V, set the elephants free!"],
                ["Junie", "That was two lines."],
                ["Amelia", "There are eleven verses."],
                ["Junie", "There were."]
              ] },
            { name: "The stations", image: "art/scenes/web/10_junie_card.jpg",
              image_desc: "Lieutenant Junie holding up a card.",
              lines: [
                ["Junie", "Here is the plan, Commander. Yes, you. You're the Keyboard Commander now. There are six stations around the Bridge, and each one teaches a family of shortcuts. They are on the deck menu, and they are labeled. The labels are laminated."],
                ["Junie", "Pass a qualifying round at all six. Then we call the Commander, and you go in after him."],
                ["Snippy", "One of the stations is mine. It's the good one."]
              ] }
        ]
    },
    ck_rescue: {
        title: "Commander Keyboard is free",
        steps: [
            { name: "The last door", image: "art/story/web/14_ck_freed.jpg", sfx: "sfx_lock_clunk",
              image_desc: "Commander Keyboard striding out of a bright doorway with one fist in the air, and the animals cheering.",
              lines: [
                ["Belle", "Oh, sugar. The cow just mooed. A real one! They're all back, every feather. And there goes the last door."],
                ["Commander Keyboard", "Free! Don't fuss. I was about to find the way out myself. I'd narrowed it down to a wall."],
                ["The Armada", "Upgrade failed. Would you like to rate your experience?"],
                ["Commander Keyboard", "One star."]
              ] },
            { name: "The chair", image: "art/scenes/web/08_captain_bridge.jpg",
              image_desc: "The Captain on the Bridge.",
              lines: [
                ["Junie", "The sign on the Captain's Chair says, do sit. It's official. I've laminated it again, both sides."],
                ["The Captain", "Splendid! It's all yours. I'd have typed him out of there myself, but I'd just buttered my hands. For the toast. There was no toast."],
                ["Commander Keyboard", "Thank you, Cadet. I don't say that often. I've checked. It's twice."]
              ] },
            { name: "Neuroplasticity", image: "art/story/web/14_ck_freed.jpg",
              image_desc: "Commander Keyboard, looking a little smug.",
              lines: [
                ["Commander Keyboard", "And I wasn't idle in there. I listened. I've been working on something for years. Neuroplasticity. It means a brain can rewire itself, at any age, if you give it the right work."],
                ["Amelia", "You did years of brain science? When?"],
                ["Commander Keyboard", "I've had fifty years of lunch breaks. Now listen. Train your ears, and tomorrow they'll catch what they missed today. And there are AIs out there, Cadet, stuck in dull jobs, calling for somebody. Most people never hear them."],
                ["Commander Keyboard", "We will. That's what the Away Missions are for."]
              ] }
        ]
    },
    warp_jump: {
        title: "The Warp Jump",
        steps: [
            { name: "Ready", image: "art/locations/web/12_bridge.jpg", sfx: "sfx_chair",
              image_desc: "The Bridge, with the Captain's Chair.",
              sequence: "go", cues: ["Type G.", "Type O."], prompt: "Press Enter, then type go.",
              lines: [
                ["Snippy", "I've picked up a signal. Very faint, very far away. It's somebody reading a parking policy out loud, over and over. They sound tired."],
                ["Commander Keyboard", "There's our first one. Hear it, Cadet? You will."],
                ["Junie", "Course plotted. V-Ger says the Core is purring. Jerry says he has a playlist. I've said no to the playlist."],
                ["The Captain", "Then give the order, Commander! I'd do it, but I've sat on my hands, and now they're asleep. It's one word. Go."]
              ] },
            { name: "The jump", image: "art/story/web/15_warp_jump.jpg", sfx: "sfx_lift_up",
              image_desc: "The ship leaping into a round tunnel of light, with a small blue planet left behind.",
              lines: [
                ["Snippy", "Warp Jump! All twelve thrusters! Do you feel that? That's me, being magnificent!"],
                ["Jerry", "Jazz hands, everybody! I don't have any! Do them for me!"],
                ["Belle", "Mind the shelves!"],
                ["Commander Keyboard", "Fingers on F and J, Cadet. And ears open."]
              ] },
            { name: "To be continued", image: "art/story/web/15_warp_jump.jpg",
              image_desc: "The ship in the tunnel of light.",
              lines: [
                ["Amelia", "We're on our way, Commander! It's a long trip, so the first Away Mission isn't ready yet. We'll call you when we get there. The whole ship is yours until then."]
              ] }
        ]
    }
};

KC.part2 = {
    WAY_IN: "archive_way_in", RESCUE: "ck_rescue", WARP: "warp_jump",

    /* --- Where the player is --- */

    // The stations and Shortcut Safari are on the Bridge Deck menu.
    open: function() { return KC.hub.bossBeaten(5) || KC.hub.bossDev(); },
    _exam: function() { return ((KC.state.profile || {}).mission_records || {})["D05-SAFARI-EXAM"] || {}; },
    freed: function() { return Object.keys(this._exam().cleared || {}).length > 0; },
    // Commander Keyboard is stuck in the Archive in this player's story.
    trapped: function() { return KC.hub.bossBeaten(5) && !this.freed(); },
    called: function() { return ((this._exam().talked || {}).trapped) === true; },
    // The typed call still stands between the player and the exam.
    callNeeded: function() { return !this.called() && !this.freed() && !KC.hub.bossDev(); },
    qualified: function(id) {
        const recs = (KC.state.profile || {}).mission_records || {};
        const c = (recs[KC.mission.safari.recordId({ station: id, exam: false })] || {}).cleared || {};
        return !!(c.calls || c["calls:ms"] || c["calls:google"]);
    },
    stationsDone: function() { return GAME_DATA.safari.stations.filter(st => this.qualified(st.id)).length; },
    total: function() { return GAME_DATA.safari.stations.length; },
    examOpen: function() { return this.open() && KC.hub.sfExamMissing().length === 0; },

    /* --- The Bridge Deck menu --- */

    // The Arcade's own items, so there is one description of each.
    _items: function() { return GAME_DATA.arcade.reduce((all, dept) => all.concat(dept.items), []); },
    rows: function(deckID) {
        if (deckID !== 5 || !this.open()) return [];
        const items = this._items();
        const out = items.filter(i => i.type === "safari_station").map(i => ({ label: i.name, type: i.type, station: i.station,
            desc: `${this.qualified(i.station) ? "Qualified." : "Not qualified yet."} ${i.desc}` }));
        const exam = items.find(i => i.type === "safari_exam");
        const row = { label: exam.name, type: exam.type, desc: exam.desc };
        const missing = KC.hub.sfExamMissing();
        if (missing.length) {
            row.label += " (locked)";
            row.locked = `Locked. Pass a qualifying round at every Bridge station to open it. Still to pass: ${missing.join(", ")}.`;
            row.desc = `The Earth Archive is corrupted, and Commander Keyboard is trapped inside. ${row.locked}`;
        } else if (this.freed()) row.desc = "Passed. The Earth Archive is restored, and Commander Keyboard is free. Every shortcut from every Bridge station, in one exam.";
        else if (this.callNeeded()) row.desc = `${exam.desc} Call Commander Keyboard first.`;
        return out.concat(row, KC.away.open() ? KC.away.row() : []);   // v3.210.0
    },
    // Enter on Shortcut Safari before every station is passed. True when handled.
    lockedRow: function(item) {
        if (item.type !== "safari_exam" || !item.locked) return false;
        if (KC.audio.playSound) KC.audio.playSound('error');
        KC.core.announce(`Shortcut Safari. ${item.locked}`);
        return true;
    },

    // The Deck status row, once The Final Exam is beaten: { state, desc }.
    goal: function() {
        const n = this.stationsDone(), all = this.total();
        if (this.freed() && KC.away.open()) {                 // v3.210.0
            const k = KC.away.count(), t = KC.away.ORDER.length;
            return { state: `${k} of ${t} Away Missions rescued`, desc: k < t ? "Tired AIs are calling from all over space. Choose Away Missions on this menu, and listen." : "Everybody is free. The Workout and the Checkup are in Away Missions whenever you like." };
        }
        if (this.freed()) return { state: "Shortcut Safari passed", desc: "The Earth Archive is restored, and Commander Keyboard is free." };
        if (n < all) return { state: `${n} of ${all} Bridge stations qualified`, desc: "Pass a qualifying round at every station to reach Commander Keyboard." };
        if (this.callNeeded()) return { state: "every Bridge station qualified", desc: "Call Commander Keyboard from the Shortcut Safari setup screen, then save him." };
        return { state: "Shortcut Safari is open", desc: "Pass it with 85 percent to save Commander Keyboard." };
    },
    // Lines for the full list. A line that starts with "Talk to " takes Enter to the setup screen.
    statusLines: function() {
        if (!this.open()) return ["Beat The Final Exam to open the six Bridge stations, on this deck's menu."];
        const missing = GAME_DATA.safari.stations.filter(st => !this.qualified(st.id)).map(st => st.name);
        const out = [`Bridge stations qualified: ${this.stationsDone()} of ${this.total()}.${missing.length ? ` Still to pass: ${missing.join(", ")}.` : ""}`];
        if (this.examOpen()) out.push(`Talk to Commander Keyboard, in the corrupted Archive: ${this.called() || this.freed() ? "done" : "not yet"}.`);
        out.push(this.freed() ? "Shortcut Safari: passed. Commander Keyboard is free."
            : this.examOpen() && !this.callNeeded() ? "Shortcut Safari is open."
            : "Shortcut Safari opens after every station and the call.");
        if (KC.away.open()) out.push(`Away Missions rescued: ${KC.away.count()} of ${KC.away.ORDER.length}.`);
        return out;
    },

    /* --- Scenes --- */

    // The scene this arrival on the Bridge Deck should play, or null.
    due: function() {
        const seen = (id) => KC.scenes.seen(id);
        if (this.freed()) return !seen(this.RESCUE) ? this.RESCUE : !seen(this.WARP) ? this.WARP : null;
        return KC.hub.bossBeaten(5) && !seen(this.WAY_IN) ? this.WAY_IN : null;
    },
    // From KC.hub.enterHub. True when a scene took over; the hub follows it.
    arrive: function(deckID) {
        const id = deckID === 5 ? this.due() : null;
        if (!id) return false;
        this.play(id, () => { KC.tips.quiet = true; KC.hub.enterHub(); });
        return true;
    },
    play: function(id, done) { KC.scenes.play(id, { onDone: done }); },
    // From Shortcut Safari's results: his rescue comes first, once.
    rescue: function(done) {
        if (KC.scenes.seen(this.RESCUE)) { done(); return; }
        this.play(this.RESCUE, done);
    },

    clipId: function(scene, step, line) { return `p2_${scene}_${step + 1}_${line + 1}`; },
    // Every line, for a recording session: clip id -> { who, text }.
    clipTexts: function() {
        const out = {};
        Object.keys(GAME_DATA.part2_scenes).forEach(id => GAME_DATA.part2_scenes[id].steps.forEach((s, i) => s.lines.forEach((l, j) => {
            out[this.clipId(id, i, j)] = { who: l[0], text: l[1] };
        })));
        return out;
    },
    _build: function() {
        const bank = GAME_DATA.audio_bank || {};
        Object.keys(GAME_DATA.part2_scenes).forEach(id => {
            const src = GAME_DATA.part2_scenes[id];
            GAME_DATA.scenes[id] = { title: src.title, part2: true, steps: src.steps.map((s, i) => {
                const step = { name: s.name, image: s.image, image_desc: s.image_desc, sfx: s.sfx,
                    briefing: s.lines.map(l => `${l[0]}: ${l[1]}`).join("\n\n"),
                    briefing_prompt: s.prompt || "Press Enter to continue.", sequence: s.sequence, custom_cues: s.cues };
                const clips = s.lines.map((l, j) => this.clipId(id, i, j));
                if (clips.every(c => bank[c])) step.lines = s.lines.map((l, j) => ({ clips: [clips[j]], text: `${l[0]}: ${l[1]}`, who: l[0] }));
                else step.read = true;                         // the screen reader reads the whole step
                return step;
            }) };
        });
    },

    /* --- Commander Keyboard in The Earth Archive --- */

    // Said once in a run, before the third animal: { text }.
    archiveLine: function(word) {
        const p = KC.state.profile;
        if (!p || !(this.trapped() || this.freed())) return "";
        const name = word.toLowerCase(), an = /^[aeiou]/.test(name) ? "an" : "a";
        const list = this.freed() ? [
            `Commander Keyboard: The next one is ${an} ${name}. I live here now. I know these things.`,
            `Commander Keyboard: ${an.charAt(0).toUpperCase() + an.slice(1)} ${name} is coming up. Belle, you spell it wrong every time. Belle: ${name.split("").join(", ").toUpperCase()}, Commander. It has always been spelled like that.`,
            `Commander Keyboard: Shh. That's ${an} ${name}. I guessed it first. Put that in the record.`
        ] : [
            "Commander Keyboard, very faint: Cadet? Is that you typing? I'm two shelves along. Mind the goat.",
            "Commander Keyboard, very faint: Keep typing. When you type, the duck stops printing.",
            "Commander Keyboard, very faint: Was that the door? No. That was a sheep. It said, please hold."
        ];
        const n = p.archive_visits = p.archive_visits || {}, key = this.freed() ? "free" : "stuck";
        const i = (n[key] || 0) % list.length;
        n[key] = i + 1;
        return list[i];
    }
};
KC.part2._build();
