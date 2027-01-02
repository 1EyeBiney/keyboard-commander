/* kc_store.js - v3.196.0
 *
 * Deck stores (Brian, 2026-12-23; docs/story/deck_stores_plan.md). One store on
 * each deck, four silly items in each. Three are keepsakes; the fourth is a
 * "ship sound" that changes something around the ship from then on. All four
 * make a set: a title, a badge jingle and a comic scene. Nothing here makes
 * typing easier or pays more.
 *
 *   - Prices are in KC.economy.TABLE.STORE_PRICES. A store takes vouchers first
 *     (won from bosses), then Data Blocks (v3.196.0).
 *   - v3.196.0 (Brian): an item's sound and picture come with buying it. Before
 *     that there is only its name, price and description, and a store the player
 *     has not been inside does not say what it sells.
 *   - The fourth item waits for the deck's boss, then one clean run on that
 *     deck's keys (noteRun, called from KC.economy.pay).
 *   - test1 owns everything; BRIAN pays, but skips the wait for the fourth item.
 *   - Clips are audio/store/<id>.mp3: item_<id> (its sound), line_<id> (the crew
 *     line), desc_<id> (Hope), shop_<deck>_welcome|sold|short|favor|set, and
 *     set_<deck>_<n> for the scenes. The wording here is what they say
 *     (voice/tools/store_gen.js reads it). Without a clip the screen reader speaks.
 *   - Ship sounds play in menus, on elevator rides and on results screens, never
 *     during a mission.
 *
 * profile.store = { owned: {id: true}, off: {id: true}, favor: {deck: true},
 *                   scenes: {deck or "all": true}, seen: {deck: true} }
 * profile.title = the id of the chosen title: "0".."5", "all" or "kc".
 */

GAME_DATA.stores = [
    {
        name: "The Second Hand Store", keeper: "Belle", title: "Keeper of Junk",
        about: "Belle rescues old things from Earth before they reach the chute.",
        welcome: "Welcome to the Second Hand Store, sugar. Nobody in this crew has a first hand, so I'd call that a bargain.",
        sold: "Sold! You take good care of that, sugar. It's older than the ship.",
        short: "Not quite enough Data Blocks there, sugar. It'll still be here. It's been here for years.",
        favor: "The good stuff's in the back, sugar. Beat the boss on this deck, then show me one clean run on that home row.",
        set: "Well, look at that. You've bought the whole shelf. Now, don't put that fish next to the telephone.",
        items: [
            { id: "glove", name: "Left Glove, Never Worn", desc: "One yellow rubber glove, on a velvet cushion.",
              who: "Belle", line: "There was a right one. We don't talk about the right one." },
            { id: "fish", name: "Singing Fish on a Board", desc: "A rubber fish on a wooden plaque, caught in the middle of a flap.",
              who: "Belle", line: "He only knows the one song, bless him. And he doesn't know all of it." },
            { id: "phone", name: "Rotary Telephone", desc: "A heavy red telephone with a round dial and a badly tangled cord.",
              who: "CK", line: "Finally. A telephone with a sensible number of buttons. None." },
            { id: "typewriter", name: "Typewriter Keys", ship: "typewriter key clacks in the menus", desc: "A dented black typewriter, with one key missing.",
              who: "CK", line: "Now that's what typing should sound like. Like a small argument." }
        ],
        scene: "The Fish Answers the Phone",
        script: [["sfx", "phone"], ["Belle", "Sugar, your telephone's ringing."], ["sfx", "fish"], ["Belle", "Oh, no. The fish has got it."],
            ["CK", "Hello? Who is this? Why are you singing at me?"], ["sfx", "glove"], ["Belle", "And now the glove wants a turn."],
            ["CK", "Put the glove on. It'll make more sense than the last three captains."], ["sfx", "typewriter"], ["Belle", "Hush, now. The typewriter's taking a message."]]
    },
    {
        name: "The Jazz Hands Emporium", keeper: "Jerry", title: "Star of the Hallway",
        about: "Jerry sells his own fame, and Junie laminates the receipts.",
        welcome: "Welcome to the Jazz Hands Emporium! Everything here is signed by a star. It was me. I'm the star.",
        sold: "Sold, to the cadet with excellent taste! Junie's laminating your receipt. There's no stopping her.",
        short: "Oh, you're a little short! Don't worry, I was once paid in breadsticks. Come back soon!",
        favor: "That one's the headliner! Win your badge from Deiter first, then give me one clean run on this deck's keys. Then it's showtime!",
        set: "You bought everything! You're not a customer any more. You're a fan club!",
        items: [
            { id: "jazzhands", name: "Jazz Hands on Sticks", desc: "Two sparkly gloves on two long sticks, for a crew with no hands.",
              who: "Jerry", line: "Finally, a prop that understands me!" },
            { id: "napkin", name: "Laminated Napkin", desc: "A paper napkin, laminated three times. It can no longer wipe anything.",
              who: "Junie", line: "It's spill proof now. It's also useless now. That's how you know it's finished." },
            { id: "photo", name: "Signed Photo of Jerry", desc: "Jerry's very best grin in a gold frame, signed, to my biggest fan, Jerry.",
              who: "Jerry", line: "I signed it to my biggest fan. Me. But you can hold it!" },
            { id: "liftmusic", name: "Jerry's Elevator Music", ship: "Jerry's lounge music on elevator rides", desc: "A tiny gold microphone, standing in a very small elevator.",
              who: "Jerry", line: "Every ride is a grand entrance! Even going down to the garbage!" }
        ],
        scene: "And the Award Goes To Jerry",
        script: [["Jerry", "Ladies, gentlemen, and Deiter! Tonight's award goes to... me!"], ["sfx", "photo"], ["Jerry", "One person clapped! That's double last year!"],
            ["Junie", "Hold still. I'm laminating the award."], ["sfx", "napkin"], ["Jerry", "Junie, I'm still attached to it."], ["sfx", "jazzhands"],
            ["Junie", "Good. Now you're spill proof."], ["sfx", "liftbit"], ["Deiter", "Ze elevator is full of applause again. I am writing zis down."]]
    },
    {
        name: "Spare Parts and Inner Peace", keeper: "V-Ger", title: "Calm Under Fluff",
        about: "V-Ger asks you to browse calmly. Fluffernaut is watching.",
        welcome: "Welcome to Spare Parts and Inner Peace. Browse slowly. Breathe slowly. The bolts can sense fear.",
        sold: "A wise choice. The Data Blocks will buy more earmuffs. There are never enough earmuffs.",
        short: "You do not have enough Data Blocks. Sit with that feeling. Then go and type something.",
        favor: "This piece is not ready for you. Steady the Core first. Then bring me one clean run on this deck's keys.",
        set: "The collection is whole. I feel a great calm. Fluffernaut feels hungry.",
        items: [
            { id: "bolts", name: "Box of Mostly Bolts", desc: "A tin box holding some bolts, a spring, and half a biscuit.",
              who: "V-Ger", line: "One bolt always rolls away. We must learn to let it go." },
            { id: "earmuffs", name: "Fluffernaut's Old Earmuffs", desc: "Tiny lavender earmuffs, covered in cream colored fluff.",
              who: "V-Ger", line: "He has outgrown them. He has not outgrown the shrieking." },
            { id: "windchime", name: "Pocket Wind Chime", desc: "A small wind chime made out of wrenches, on a loop of copper wire.",
              who: "V-Ger", line: "It brings peace to all who hear it. Until the big wrench." },
            { id: "purr", name: "The Purring Engine", ship: "a purr when you arrive on a deck", desc: "A small round engine, wrapped in cream and lavender fluff.",
              who: "V-Ger", line: "It runs on kindness. And a little oil." }
        ],
        scene: "Fluffernaut Meets the Wind Chime",
        script: [["V-Ger", "Fluffernaut, today we meditate."], ["sfx", "purr"], ["V-Ger", "Good. Now, the chime."], ["sfx", "windchime"], ["sfx", "shriek"],
            ["V-Ger", "The earmuffs. Quickly."], ["sfx", "earmuffs"], ["Snippy", "Engineering, I'm reading a very small explosion."], ["V-Ger", "That was inner peace, Snippy. It got out."],
            ["sfx", "bolts"], ["V-Ger", "Let it go."]]
    },
    {
        name: "The Reboot-ique", say: "The Rebootique", keeper: "Didja", title: "Fully Rebooted",
        about: "Doctor Didja has turned every item off and on again.",
        welcome: "Welcome to ze Rebootique! Everything in here has been turned off, and on again. Some of it noticed.",
        sold: "Excellent! Take it home, and if it stops working, you know what to do. No refunds. Only second opinions.",
        short: "Your balance is a little low. I prescribe more typing. Twice a day, with food.",
        favor: "Ah, that one is for my healthiest patients. Cure the virus first. Then one clean run on this deck's keys, and I sign ze form.",
        set: "You have bought the whole shop! I declare you completely healthy. Now please, nobody plug in ze toaster.",
        items: [
            { id: "bandage", name: "Bandage for a Keyboard", desc: "A keyboard with a big white bandage wrapped around its space bar.",
              who: "Didja", line: "The space bar needs its rest. It has been under a lot of thumb." },
            { id: "stethoscope", name: "Stethoscope for Machines", desc: "A stethoscope made of cable, plugged into a nervous looking toaster.",
              who: "Didja", line: "Breathe in. Now connect. Ah. Just as I feared. Dial up." },
            { id: "capitals", name: "Jar of Spare Capitals", desc: "A glass jar full of large, bossy capital letters, all pushing to get out.",
              who: "Didja", line: "Take one capital at the start of each sentence. Never on an empty page." },
            { id: "farewell", name: "The Farewell Reboot", ship: "a reboot sound when you Save and Exit", desc: "Two crossed Reboot Paddles, and one big, round, tempting button.",
              who: "Didja", line: "So you will always leave feeling refreshed. Clear!" }
        ],
        scene: "The Toaster's Second Opinion",
        script: [["Didja", "Next patient! Ah. It is ze toaster again."], ["sfx", "stethoscope"], ["Didja", "It has a heartbeat. Also, it has email."],
            ["Amelia", "Doctor, that's a toaster. It needs a plug, not a diagnosis."], ["Didja", "A second opinion! Very well. Open ze jar."], ["sfx", "capitals"],
            ["Amelia", "Why is it shouting?"], ["Didja", "It is feeling better! Quickly, ze bandage!"], ["sfx", "bandage"], ["Didja", "And now, we turn it off, and on again."], ["sfx", "farewell"]]
    },
    {
        name: "The Twelve Thruster Gift Shop", keeper: "Snippy", title: "Admiral of Soup",
        about: "Snippy has decided that a real warship has a gift shop.",
        welcome: "Welcome to the Twelve Thruster Gift Shop. Teaching ships don't have one of these. Think about that.",
        sold: "Sold. You're now armed. Technically.",
        short: "You can't afford that, Cadet. I'd lend you some, but I spent it all on torpedoes.",
        favor: "That's classified, Cadet. See off the Advance Guard first. Then one clean run on this deck's keys, and I'll find the paperwork.",
        set: "You've bought my entire arsenal. I feel safer. Nobody else should.",
        items: [
            { id: "soup", name: "Can of Alphabet Soup", desc: "A dented can of alphabet soup, stored in a rack marked for ammunition.",
              who: "Snippy", line: "Best before the war. Best during it, too." },
            { id: "thruster", name: "Inflatable Thruster", desc: "A big inflatable rocket thruster, with one very visible patch.",
              who: "Snippy", line: "That makes thirteen. The brochure says twelve. Tell no one." },
            { id: "snowglobe", name: "Not a Teaching Ship Snow Globe", desc: "The ship inside a snow globe, with tiny commas falling instead of snow.",
              who: "Snippy", line: "Shake it gently. I can feel that." },
            { id: "cannon", name: "Ceremonial Cannon", ship: "a cannon salute for a new personal best", desc: "A very small cannon, wearing a very large bow.",
              who: "Snippy", line: "It's ceremonial. The hole in the wall was also ceremonial." }
        ],
        scene: "Snippy Fires the Cannon Indoors",
        script: [["Snippy", "Attention, crew. This is a drill. Probably."], ["sfx", "soup"], ["Snippy", "Loading the soup."], ["Amelia", "Snippy, are you firing a cannon indoors?"],
            ["Snippy", "It's a very small cannon."], ["sfx", "cannon"], ["Amelia", "You've hit the thirteenth thruster!"], ["sfx", "thruster"], ["Snippy", "There is no thirteenth thruster. Not any more."],
            ["sfx", "snowglobe"], ["Snippy", "And now it's snowing. I meant to do that."]]
    },
    {
        name: "The Final Sale", keeper: "Amelia", title: "Captain's Favorite",
        about: "Everything must go, except the Captain, who has an excuse.",
        welcome: "Welcome to the Final Sale! It's named after the ship. Everything must go. I've asked the Captain to go twice.",
        sold: "Sold! Beautifully done, cadet. I'd shake your hand, but you've seen the problem.",
        short: "You're a little short, cadet. That's all right. So was my singing career.",
        favor: "That one's reserved, cadet. Win the Final Exam, then give me one more clean run. Any keys you like.",
        set: "That's the last thing on the shelf! The Final Sale is finally final. I might sing. No? Fine.",
        items: [
            { id: "gloves", name: "The Captain's Typing Gloves", desc: "A pair of typing gloves, still in the packet, with the price tag on.",
              who: "Captain", line: "Those were in my drawer. I was saving them for a special occasion. Like never." },
            { id: "waffle", name: "Doctor Barb's Waffle Iron", desc: "A shiny waffle iron, with a blinking blue pairing light.",
              who: "Amelia", line: "It's paired with the Captain's keyboard. If you smell butter, he's typing." },
            { id: "brochure", name: "Chrome Armada Brochure", desc: "A very glossy leaflet about smart upgrades, with a soup stain on the front.",
              who: "Snippy", line: "I've corrected their spelling. And their attitude." },
            { id: "carpet", name: "The Red Carpet", ship: "a cheer for results of 95 percent or better", desc: "A rolled out red carpet that stops just before the door.",
              who: "Amelia", line: "Walk slowly, cadet. It runs out." }
        ],
        scene: "The Captain Opens the Gloves",
        script: [["Amelia", "Captain, you have your typing gloves at last. Will you type something?"], ["sfx", "gloves"], ["Captain", "I'd love to. But these are left handed. Both of them."],
            ["Snippy", "Excuse number four thousand and six. Logged."], ["sfx", "waffle"], ["Amelia", "Captain, the waffle iron just typed the letter J."],
            ["Captain", "See? It doesn't even need me."], ["sfx", "brochure"], ["Snippy", "The Armada has left us a bad review. I'm framing it."], ["sfx", "carpet"], ["Captain", "Thank you. I'll be resting my thumbs."]]
    }
];

// All six sets.
GAME_DATA.store_finale = {
    title: "Curator of The Final Suggestion", scene: "The Grand Opening",
    script: [["Amelia", "Attention, everyone! The cadet has bought everything. All of it. The museum is open!"], ["sfx", "carpet"],
        ["Belle", "Oh, sugar. You kept the glove."], ["Jerry", "And my photo! It's facing the door! I'm going to cry!"], ["sfx", "photo"],
        ["Didja", "I have examined the whole collection. It is perfectly healthy. Except ze fish."], ["sfx", "fish"],
        ["V-Ger", "Fluffernaut would like to live in the earmuffs."], ["sfx", "purr"], ["CK", "In my day we had one item. It was a brick. We loved that brick."],
        ["Snippy", "For the record, no teaching ship has a museum this good. Fire the cannon."], ["sfx", "cannon"], ["Amelia", "Ladies and gentlemen, the Curator of The Final Suggestion!"]]
};

// Won from the bosses, never sold.
GAME_DATA.boss_prizes = [
    { id: "p_card", name: "Access Card", from: "The Incinerator", image: "art/story/web/09_prize_access_card.jpg", desc: "The card that opens the Service Elevator. It still smells faintly of smoke." },
    { id: "p_badge", name: "Security Badge", from: "Lieutenant Deiter", image: "art/story/web/10_prize_security_badge.jpg", desc: "A gold security badge from Lieutenant Deiter. He has polished it, and he will check on it." },
    { id: "p_core", name: "Core Stability", from: "The Core", image: "art/store/web/p_core.jpg", desc: "The Core's steady hum. It isn't really a thing you can hold, but V-Ger says you can keep it." },
    { id: "p_patch", name: "Antivirus Patch", from: "The Virus", image: "art/story/web/11_prize_antivirus.jpg", desc: "A glowing green patch from Doctor Didja. It goes on the ship, not on your arm." },
    { id: "p_pass", name: "Bridge Pass", from: "The Armada's Advance Guard", image: "art/store/web/p_pass.jpg", desc: "Your pass to the Bridge. Snippy has stamped it twice, once by accident." }
];

KC.store = {

    // Items and stores that have a picture (art/store/web/<id>.jpg, store_<deck>.jpg).
    ART: ["glove", "fish", "phone", "typewriter", "jazzhands", "napkin", "photo", "liftmusic", "bolts", "earmuffs", "windchime", "purr", "bandage", "stethoscope", "capitals", "farewell", "soup", "thruster", "snowglobe", "cannon", "gloves", "waffle", "brochure", "carpet",
        "store_0", "store_1", "store_2", "store_3", "store_4", "store_5"],
    // v3.184.0: Brian's song for all six sets, a music video in the scene player (kc_scenes.js).
    playSong: function(then) { KC.scenes.play("store_song", { onDone: then }); },

    /* --- What the player has --- */

    data: function() {
        const p = KC.state.profile;
        const s = p.store = p.store || {};
        ["owned", "off", "favor", "scenes", "seen"].forEach(k => { s[k] = s[k] || {}; });
        return s;
    },
    items: function() { return [].concat(...GAME_DATA.stores.map(s => s.items)); },
    item: function(id) { return this.items().find(i => i.id === id); },
    owned: function(id) { return !!KC.state.profile && (KC.hub.noGates() || !!this.data().owned[id]); },
    count: function(d) { return GAME_DATA.stores[d].items.filter(i => this.owned(i.id)).length; },
    complete: function(d) { return this.count(d) === GAME_DATA.stores[d].items.length; },
    allSets: function() { return GAME_DATA.stores.every((s, d) => this.complete(d)); },
    price: function(i) { return KC.economy.TABLE.STORE_PRICES[i]; },
    // The fourth item: the deck's boss, then one clean run on its keys.
    onSale: function(d, i) { return i < 3 || KC.hub.bossDev() || !!this.data().favor[d]; },
    favorLeft: function(d) {
        const run = d === 5 ? "finish one clean run on any keys" : "finish one clean run on this deck's keys";
        const clean = `Clean means Medium length or longer, at ${KC.economy.TABLE.cleanWin} percent.`;
        return KC.hub.bossBeaten(d) ? `Not on sale yet. To unlock it, ${run}. ${clean}`
            : `Not on sale yet. To unlock it, beat ${KC.gates.bossName(d)}, and then ${run}. ${clean}`;
    },
    image: function(id) { return this.ART.includes(id) ? `art/store/web/${id}.jpg` : null; },
    spoken: function(d) { const s = GAME_DATA.stores[d]; return s.say || s.name; },

    // The row on the deck hub.
    row: function(d) {
        const n = this.count(d), s = GAME_DATA.stores[d];
        return { label: `${this.spoken(d)}, ${n} of ${s.items.length} bought`, type: "store", image: this.image(`store_${d}`),
            desc: `${s.about} ${n < s.items.length && KC.economy.vouchers() > 0 ? `You have ${KC.economy.vouchers()} store vouchers to spend.` : "Spend store vouchers, or spare Data Blocks, here on things that do nothing useful."}` };
    },

    // What the player can spend here: vouchers first, then Data Blocks.
    purse: function() {
        const v = KC.economy.vouchers(), b = KC.economy.balance();
        return v ? `${v} store ${v === 1 ? "voucher" : "vouchers"} and ${b} Data Blocks` : `${b} Data Blocks`;
    },
    split: function(cost) { const v = Math.min(cost, KC.economy.vouchers()); return { v: v, b: cost - v }; },

    /* --- Titles --- */

    titles: function() {
        const out = [{ id: "", name: "No title" }];
        if (KC.hub.noGates() || KC.hub.bossBeaten(5)) out.push({ id: "kc", name: "Keyboard Commander" });
        if (this.allSets()) out.push({ id: "all", name: GAME_DATA.store_finale.title });
        GAME_DATA.stores.forEach((s, d) => { if (this.complete(d)) out.push({ id: String(d), name: s.title }); });
        // v3.242.0: from Bid a Note (On Hold, Levels 7 and 8)
        const won = ((KC.state.profile || {}).away || {}).titles || [];
        KC.mission.away.TITLES.filter(t => won.includes(t.id)).forEach(t => out.push({ id: t.id, name: t.name }));
        return out;
    },
    title: function() {
        const p = KC.state.profile;
        const t = p && p.title ? this.titles().find(x => x.id === p.title) : null;
        return t ? t.name : "";
    },
    // On signing in, before the hub menu is read.
    greet: function() {
        if (this.title()) KC.core.announceWithNext(`Welcome back, ${KC.state.profile.name}, ${this.title()}.`);
        this.arriving = true;
    },
    // Each title's badge jingle: notes in hertz, one after another.
    BADGES: { "": [], "0": [392, 330, 392, 262], "1": [523, 659, 784, 1047], "2": [440, 554, 659, 554], "3": [330, 330, 494, 659],
        "4": [262, 392, 392, 523], "5": [587, 740, 880, 740, 1175], all: [523, 659, 784, 1047, 784, 1319], caller: [880, 698, 880, 698, 880], jukebox: [392, 440, 494, 587, 784, 988], kc: [392, 523, 659, 784, 1047, 1047] },
    badge: function(id) {
        try {
            const ctx = KC.audio.ctx, now = ctx.currentTime;
            ctx.resume();
            (this.BADGES[id] || []).forEach((f, i, all) => {
                const o = ctx.createOscillator(), g = ctx.createGain(), t = now + i * 0.16, last = i === all.length - 1;
                o.type = "triangle";
                o.frequency.value = f;
                g.gain.setValueAtTime(0.0001, t);
                g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
                g.gain.exponentialRampToValueAtTime(0.001, t + (last ? 0.9 : 0.3));
                o.connect(g); g.connect(ctx.destination);
                o.start(t); o.stop(t + 1);
            });
        } catch (err) { /* no audio context: silent */ }
    },

    /* --- Playing clips --- */

    clip: function(id) { return `audio/store/${id}.mp3?v=1`; },
    audio: null,
    stop: function() {
        clearInterval(this._watch);
        clearTimeout(this._gap);
        if (this.audio) { this.audio.onended = null; this.audio.pause(); this.audio = null; }
    },
    // Plays [{ clip, text, who }] in order, then says `after`. If a clip can't play,
    // the screen reader reads the words that are left.
    play: function(queue, after = "", done = null) {
        this.stop();
        if (!queue.length) { if (after) KC.core.announce(after); if (done) done(); return; }
        const status = KC.state.status, a = new Audio(queue[0].src || this.clip(queue[0].clip));
        this.audio = a;
        if (queue[0].show) this.show(queue[0].show);
        a.onended = () => {
            if (this.audio !== a) return;
            this._gap = setTimeout(() => this.play(queue.slice(1), after, done), queue[0].text ? 350 : 150);
        };
        a.play().catch(() => {
            if (this.audio !== a) return;                     // stopped while loading
            this.stop();
            KC.core.announce(queue.filter(q => q.text).map(q => `${q.who ? q.who + ": " : ""}${q.text}`).concat(after).join(" ").trim());
            if (done) done();
        });
        // However the player leaves the screen, the sound stops.
        this._watch = setInterval(() => { if (KC.state.status !== status) this.stop(); }, 200);
    },
    WHO: { CK: "Commander Keyboard", Captain: "The Captain", Didja: "Doctor Didja" },
    who: function(w) { return this.WHO[w] || w; },
    shopLine: function(d, kind) { const s = GAME_DATA.stores[d]; return { clip: `shop_${d}_${kind}`, text: s[kind], who: this.who(s.keeper) }; },
    itemQueue: function(it) { return [{ clip: this.itemClip(it.id) }, { clip: `line_${it.id}`, text: it.line, who: this.who(it.who) }]; },

    // A comic scene. key: the deck, or "all".
    scene: function(key) { return key === "all" ? GAME_DATA.store_finale : GAME_DATA.stores[key]; },
    sceneQueue: function(key) {
        const s = this.scene(key), last = s.script.length - 1;
        const q = s.script.map((x, i) => x[0] === "sfx" ? { clip: `item_${x[1]}`, src: x[1] === "shriek" ? "audio/scenes/sfx/sfx_shriek.mp3" : null }
            : { clip: `set_${key}_${i}`, text: x[1], who: this.who(x[0]), show: `${s.scene.toUpperCase()}\n\n${this.who(x[0])}: ${x[1]}\n\n[Enter: next line | Esc: stop]` });
        return last < 0 ? [] : q;
    },
    // back: draws the screen the player came from.
    playScene: function(key, back, lead = [], after = "") {
        const q = lead.concat(this.sceneQueue(key));
        KC.state.status = "STORE_SCENE";
        this.theater = { q: q, back: back, after: after };
        this.show(`${this.scene(key).scene.toUpperCase()}\n\n[Enter: next line | Esc: stop]`);
        KC.hub.showHubImage(null, null, key === "all" ? KC.hub.DECK_IMAGES[5] : this.image(`store_${key}`) || KC.hub.DECK_IMAGES[key]);
        this._sceneFrom(0);
    },
    _sceneFrom: function(i) {
        const t = this.theater;
        if (!t) return;
        t.i = i;
        if (i >= t.q.length) { this.endScene(); return; }
        // A missing recording reads the rest at once, then waits for a key.
        const a = t.q[i];
        this.stop();
        if (a.show) this.show(a.show);
        const audio = new Audio(a.src || this.clip(a.clip));
        this.audio = audio;
        audio.onended = () => { if (this.audio === audio) this._gap = setTimeout(() => this._sceneFrom(i + 1), a.text ? 350 : 150); };
        audio.play().catch(() => {
            if (this.audio !== audio) return;
            this.stop();
            t.i = t.q.length;
            KC.core.announce(t.q.slice(i).filter(q => q.text).map(q => `${q.who}: ${q.text}`).concat("Press Enter to go back.").join(" "));
        });
    },
    endScene: function() {
        const t = this.theater;
        this.stop();
        this.theater = null;
        if (!t) return;
        if (t.after) KC.core.announceWithNext(t.after);
        t.back();
    },

    show: function(text) { KC.els.displayText.textContent = text; },

    /* --- Inside a store --- */

    d: 0,
    index: 0,
    armed: false,
    welcomed: {},                                             // once for each time the game is opened

    enter: function(d) {
        KC.state.status = "STORE";
        this.d = d;
        this.index = 0;
        this.armed = false;
        this.data().seen[d] = true;
        KC.core.saveProgress();
        this.draw();
        const keys = "Up and Down choose an item. D describes it. Enter buys it, and then you get its sound and its picture. Space plays an item you own. Left Arrow or Escape goes back.";
        const text = `${this.spoken(d)}. You have ${this.purse()}. ${this.rowText()} ${keys}`;
        if (this.welcomed[d]) { KC.core.announce(text); return; }
        this.welcomed[d] = true;
        this.pendingEntry = text;
        this.play([this.shopLine(d, "welcome")], text, () => { this.pendingEntry = null; });
    },
    state: function(i) {
        const it = GAME_DATA.stores[this.d].items[i];
        if (this.owned(it.id)) return "yours";
        return this.onSale(this.d, i) ? `price ${this.price(i)}` : `price ${this.price(i)}, not on sale yet`;
    },
    rowText: function() {
        const items = GAME_DATA.stores[this.d].items, it = items[this.index];
        return `${it.name}${it.ship ? ", ship sound" : ""}, ${this.state(this.index)}, ${this.index + 1} of ${items.length}.`;
    },
    draw: function(note = "") {
        const s = GAME_DATA.stores[this.d], it = s.items[this.index];
        const rows = s.items.map((x, i) => `${i === this.index ? "> " : "  "}${x.name}: ${this.state(i)}`).join("\n");
        const about = it.ship ? `${it.desc}\nShip sound: ${it.ship}.` : it.desc;
        this.show(`${s.name.toUpperCase()}\nYou have ${this.purse()}. Shopkeeper: ${this.who(s.keeper)}.\n\n${rows}\n\n${note || about}\n\n[Up/Down: Choose | D: Describe it | Enter: Buy | Space: Hear it, once it is yours | Left or Esc: Back]`);
        KC.hub.showHubImage(null, null, (this.owned(it.id) && this.image(it.id)) || this.image(`store_${this.d}`) || KC.hub.DECK_IMAGES[this.d]);
    },
    describe: function(it) {
        const text = `${it.desc}${it.ship ? ` Ship sound: ${it.ship}.` : ""}`;
        this.play([{ clip: `desc_${it.id}`, text: it.desc }], it.ship ? `Ship sound: ${it.ship}.` : "");
        return text;
    },

    // What a purchase does to the next boss.
    leaves: function(cost) {
        const pay = this.split(cost), left = KC.economy.balance() - pay.b, boss = KC.gates.price(), d = KC.gates.highest();
        const vLeft = KC.economy.vouchers() - pay.v;
        if (!pay.b) return `This costs ${cost} vouchers and leaves you ${vLeft}. Your Data Blocks stay as they are.`;
        const say = pay.v ? `This costs ${pay.v} vouchers and ${pay.b} Data Blocks, and leaves you ${left} Data Blocks.` : `This costs ${cost} Data Blocks and leaves you ${left}.`;
        if (KC.hub.bossDev() || d >= 5 || left >= boss) return say;
        if (KC.gates.forSale(d)) return `${say} You would then be ${boss - left} short of ${KC.gates.bossName(d)}.`;
        return d < 4 ? `${say} The next deck's boss costs ${boss}, so you would need ${boss - left} more.` : say;
    },

    buy: function() {
        const d = this.d, i = this.index, it = GAME_DATA.stores[d].items[i], cost = this.price(i);
        if (this.owned(it.id)) { this.play(this.itemQueue(it), "This one is yours. It is also in your Data Cache, in the Collection."); return; }
        if (!this.onSale(d, i)) {
            KC.audio.playSound('error');
            this.draw(this.favorLeft(d));
            this.play([this.shopLine(d, "favor")], this.favorLeft(d));
            return;
        }
        const short = cost - KC.economy.balance() - KC.economy.vouchers();
        if (short > 0) {
            KC.audio.playSound('error');
            const text = `${it.name} costs ${cost}. You have ${this.purse()}, so you need ${short} more. Beat a boss again for more vouchers.`;
            this.draw(text);
            this.play([this.shopLine(d, "short")], text);
            return;
        }
        if (!this.armed) {
            this.armed = true;
            const text = `Buy ${it.name}? ${this.leaves(cost)} Press Enter again to buy it, or Escape to keep them.`;
            this.draw(text);
            KC.core.announce(text);
            return;
        }
        this.armed = false;
        const p = KC.state.profile, data = this.data();
        const pay = this.split(cost);
        p.wallet.vouchers = KC.economy.vouchers() - pay.v;
        p.wallet.data_blocks = KC.economy.balance() - pay.b;
        if (pay.v) data.used = true;                          // no more tips about vouchers
        data.owned[it.id] = true;
        const bought = `${it.name} is yours. You have ${this.purse()} left.${it.ship ? ` You will now hear ${it.ship}. The Collection in your Data Cache can turn it off.` : ""}`;
        KC.audio.playSound('success');
        if (!this.complete(d)) {
            KC.core.saveProgress();
            this.draw(bought);
            this.play([this.shopLine(d, "sold")].concat(this.itemQueue(it)), bought);
            return;
        }
        // The set is complete.
        const all = this.allSets() && !data.scenes.all;
        data.scenes[d] = true;
        if (all) data.scenes.all = true;
        KC.core.saveProgress();
        const s = GAME_DATA.stores[d];
        const news = `${bought} Set complete! You have earned the title ${s.title}. Choose it under Titles in your Data Cache.`;
        const home = () => { KC.state.status = "STORE"; this.draw(news); KC.core.announce(this.rowText()); };
        const lead = this.itemQueue(it).concat(this.shopLine(d, "set"));
        const topNews = `${news} That is every set on the ship! You have also earned the title ${GAME_DATA.store_finale.title}.`;
        if (all) this.playScene(d, () => this.playScene("all", () => this.playSong(() => {
            KC.core.announceWithNext(`${topNews} Amelia's song is yours too, in the Collection.`);
            home();
        })), lead);
        else this.playScene(d, home, lead, news);
    },

    /* --- The Data Cache: Balance, Collection, Boss prizes, Titles --- */

    TABS: ["Balance", "Collection", "Boss prizes", "Titles"],
    tab: 0,
    row0: 0,
    openCache: function(balance) {
        KC.state.status = "CACHE";
        this.balance = balance;
        this.tab = 0;
        this.row0 = 0;
        this.drawCache();
        KC.core.announce(`Data Cache. You have ${this.purse()}. Left and Right move between four tabs: Balance, Collection, Boss prizes and Titles. Up and Down read each tab. Escape returns to the deck hub.`);
    },
    // The rows of a tab: { text, key }.
    rows: function() {
        if (this.tab === 0) return this.balance.map(text => ({ text }));
        if (this.tab === 1) {
            const out = [];
            GAME_DATA.stores.forEach((s, d) => {
                const done = this.complete(d);
                if (!this.data().seen[d] && !this.count(d)) {
                    out.push({ deck: d, text: `${this.spoken(d)}, on the ${KC.hub.deckSpokenName(d)}. Go inside to find out what it sells.` });
                    return;
                }
                out.push({ deck: d, text: `${this.spoken(d)}, ${this.count(d)} of ${s.items.length}. ${done ? `Enter plays the scene, ${s.scene}.` : "Buy all four for a title and a scene."}` });
                s.items.forEach((it, i) => {
                    const mine = this.owned(it.id), on = !this.data().off[it.id];
                    out.push({ deck: d, item: it, mine, text: mine ? `${it.name}${it.ship ? `, ship sound, ${on ? "on" : "off"}` : ""}.` : `${it.name}, not bought. Price ${this.price(i)}, at ${this.spoken(d)}, on the ${KC.hub.deckSpokenName(d)}.` });
                });
            });
            out.push({ all: true, text: this.allSets() ? `All six sets. Enter plays the scene, ${GAME_DATA.store_finale.scene}.` : `All six sets, ${GAME_DATA.stores.filter((s, d) => this.complete(d)).length} of 6 complete.` });
            out.push({ all: true, song: true, text: this.allSets() ? "Amelia's song, A Whole Lot of Nothing. Enter plays it." : "A song from Amelia. Complete all six sets to hear it." });
            return out;
        }
        if (this.tab === 2) return GAME_DATA.boss_prizes.map((z, d) => {
            const mine = KC.hub.noGates() || KC.hub.bossBeaten(d);
            return { prize: z, mine, text: mine ? `${z.name}, won from ${z.from}.` : `Not won yet. Beat ${z.from}, on the ${KC.hub.deckSpokenName(d)}.` };
        });
        return this.titles().map(t => ({ title: t, text: `${t.name}${(KC.state.profile.title || "") === t.id ? ", chosen" : ""}.` }));
    },
    KEYS: ["Up/Down: Read", "Enter: Use it, or turn a ship sound on or off | Space: Hear it | D: Describe it | Page Up/Down: Next store", "Enter: Hear it | D: Describe it", "Enter: Choose this title"],
    KEYS_SAID: ["", "Enter uses an item, or turns a ship sound on or off. Space plays its sound, and D describes it. Page Up and Page Down move between the stores.", "Enter plays a prize you have won, and D describes it.", "Enter chooses a title. The ship calls you by it when you sign in, and in your results."],
    drawCache: function(note = "") {
        const rows = this.rows();
        this.row0 = Math.max(0, Math.min(rows.length - 1, this.row0));
        const cur = rows[this.row0];
        const shown = this.tab === 1 ? rows.filter(r => r.deck === cur.deck && !!r.all === !!cur.all) : rows;
        const body = shown.map(r => (r === cur ? "> " : "  ") + r.text).join("\n");
        const thing = cur.mine ? cur.item || cur.prize : null;
        this.show(`DATA CACHE: ${this.TABS[this.tab].toUpperCase()}, TAB ${this.tab + 1} OF 4\n\n${body}\n${note || thing ? `\n${note || thing.desc}\n` : ""}\n[Left/Right: Tabs | ${this.KEYS[this.tab]} | Esc: Back to the deck hub]`);
        KC.hub.showHubImage(null, null, cur.song && this.allSets() ? "art/store/web/song_stage.jpg" : cur.prize ? (cur.mine ? cur.prize.image : null) : cur.mine && cur.item && this.image(cur.item.id) || (cur.deck !== undefined && this.image(`store_${cur.deck}`)) || "art/rows/web/03_row_data_cache.jpg");
        return cur;
    },
    sayRow: function(lead = "") {
        const cur = this.drawCache();
        KC.core.announce(`${lead}${cur.text} ${this.row0 + 1} of ${this.rows().length}.`);
    },
    moveTab: function(dir) {
        const step = KC.input.tabStep(this.tab, this.TABS.length, dir);
        if (step === "exit") { KC.hub.enterHub(); return; }
        if (step === "edge") { KC.audio.playSound('error'); KC.core.announce("Last tab. Left Arrow goes back."); return; }
        this.tab = step;
        this.row0 = 0;
        KC.audio.playTabSound(step, dir);
        this.sayRow(`${this.TABS[step]} tab, ${step + 1} of 4. ${this.KEYS_SAID[step]} `);
    },
    use: function() {
        const cur = this.rows()[this.row0];
        if (cur.title) {
            KC.state.profile.title = cur.title.id;
            KC.core.saveProgress();
            this.badge(cur.title.id);
            this.drawCache();
            KC.core.announce(cur.title.id ? `You are now ${KC.state.profile.name}, ${cur.title.name}.` : "No title chosen.");
        } else if (cur.prize) {
            if (cur.mine) this.play([{ clip: `item_${cur.prize.id}` }]);
            else this.no("Not won yet.");
        } else if (cur.item) {
            if (!cur.mine) this.no("You don't have that one yet.");
            else if (cur.item.ship) {
                const off = this.data().off, id = cur.item.id;
                if (off[id]) delete off[id]; else off[id] = true;
                KC.core.saveProgress();
                this.drawCache();
                if (off[id]) { this.stop(); KC.core.announce(`${cur.item.name} is off.`); }
                else this.play([{ clip: this.itemClip(id) }], `${cur.item.name} is on.`);
            } else this.play(this.itemQueue(cur.item));
        } else if (this.tab === 1) {
            const key = cur.all ? "all" : cur.deck;
            if (!(cur.all ? this.allSets() : this.complete(key))) { this.no(cur.song ? "Complete all six sets to hear the song." : "That scene opens when the set is complete."); return; }
            const row = this.row0, back = () => { KC.state.status = "CACHE"; this.row0 = row; this.sayRow(); };
            if (cur.song) this.playSong(back); else this.playScene(key, back);
        } else this.no("Nothing to choose on this tab.");
    },
    no: function(text) { this.stop(); KC.audio.playSound('error'); KC.core.announce(text); },

    /* --- Keys --- */

    key: function(e) {
        e.preventDefault();
        const st = KC.state.status, k = e.key;
        if (e.repeat && !/^Arrow(Up|Down)$/.test(k)) return;
        if (st === "STORE_SCENE") {
            if (k === "Escape") this.endScene();
            else if (k === "Enter" || k === " ") {
                if (this.theater.i >= this.theater.q.length) this.endScene();
                else this._sceneFrom(this.theater.i + 1);
            }
            return;
        }
        this.stop();
        if (st === "STORE") {
            const items = GAME_DATA.stores[this.d].items;
            if (this.pendingEntry && !["Escape", "ArrowLeft", "ArrowUp", "ArrowDown", "d", "D"].includes(k)) {   // a key during the welcome
                const text = this.pendingEntry;
                this.pendingEntry = null;
                KC.core.announce(text);
                return;
            }
            this.pendingEntry = null;
            if (k === "ArrowDown" || k === "ArrowUp") {
                KC.audio.playSound('click');
                this.armed = false;
                this.index = (this.index + (k === "ArrowDown" ? 1 : -1) + items.length) % items.length;
                this.draw();
                KC.core.announce(this.rowText());
            }
            else if (k === "Enter") { KC.input.flush(); this.buy(); }
            else if (k === " ") {
                const it = items[this.index];
                this.armed = false;
                if (this.owned(it.id)) this.play([{ clip: this.itemClip(it.id) }]);
                else this.no("You will hear it once you buy it. D describes it.");
            }
            else if (k === "d" || k === "D") { this.armed = false; this.describe(items[this.index]); }
            else if (k === "Escape" || k === "ArrowLeft") {
                KC.input.flush();
                if (this.armed) { this.armed = false; this.draw(); KC.core.announce(`Not bought. ${this.rowText()}`); }
                else KC.hub.enterHub();
            }
            return;
        }
        // CACHE
        const cur = this.rows()[this.row0];
        if (k === "ArrowRight" || k === "ArrowLeft") this.moveTab(k === "ArrowRight" ? 1 : -1);
        else if (k === "ArrowDown" || k === "ArrowUp") {
            KC.audio.playSound('click');
            this.row0 += k === "ArrowDown" ? 1 : -1;
            this.sayRow();
        }
        else if ((k === "PageDown" || k === "PageUp") && this.tab === 1) {
            KC.audio.playSound('click');
            const heads = this.rows().map((r, i) => r.item || r.song ? -1 : i).filter(i => i >= 0);   // each store, then all six sets
            this.row0 = k === "PageDown" ? (heads.find(i => i > this.row0) || heads[heads.length - 1]) : (heads.filter(i => i < this.row0).pop() || 0);
            this.sayRow();
        }
        else if (k === "Enter") { KC.input.flush(); this.use(); }
        else if (k === " ") {
            const thing = cur.item || cur.prize;
            if (thing && cur.mine) this.play([{ clip: this.itemClip(thing.id) }]);
            else if (thing) this.no(cur.item ? "You will hear it once you buy it." : "Not won yet.");
        }
        else if ((k === "d" || k === "D") && (cur.item || cur.mine)) this.describe(cur.item || cur.prize);
        else if (k === "Escape") { KC.input.flush(); KC.hub.enterHub(); }
    },

    /* --- Ship sounds --- */

    on: function(id) { return this.owned(id) && !this.data().off[id]; },
    MENUS: /^(HUB|MENU_NAV|LINES|ELEVATOR|ARCADE|ARCHIVE|SETTINGS|STORE|CACHE|ABOUT|BRIEFING|\w+_SETUP)$/,
    fx: null,
    // One sound at a time, quieter than speech.
    ship: function(clip, volume, rate = 1) {
        this.hush();
        const a = new Audio(this.clip(clip));
        a.volume = volume;
        a.playbackRate = rate;
        this.fx = a;
        a.play().catch(() => {});
        return a;
    },
    hush: function() { if (this.fx) { this.fx.pause(); this.fx = null; } },
    // Typewriter Keys. True: the clack replaces the menu's own sound.
    menuSound: function(what) {
        if (!KC.state.profile || !this.MENUS.test(KC.state.status) || !this.on("typewriter")) return false;
        const a = new Audio(this.clip(what === "enter" ? "ship_type_bell" : "ship_type_key"));
        a.volume = 0.45;
        a.playbackRate = what === "enter" ? 1 : 0.94 + Math.random() * 0.12;
        a.play().catch(() => {});
        return true;
    },
    // Jerry's Elevator Music, under an ordinary ride. Four tunes take turns, one for each ride
    // (v3.187.0, Brian). It drops low for the doors and Snippy's line, and fades out on the hub,
    // where the deck's own music comes back. Any key on the hub stops it.
    TUNES: 4,
    LIFT_VOLUME: 0.45,
    LIFT_LOW: 0.2,
    lift: null,
    tune: function(n) { return n % this.TUNES ? `item_liftmusic${n % this.TUNES + 1}` : "item_liftmusic"; },
    liftMusic: function() {
        this.hushLift();
        if (!this.on("liftmusic")) return { low: () => {}, end: () => {} };
        const d = this.data(), n = d.tune || 0;
        d.tune = (n + 1) % this.TUNES;                        // saved with the trip's next save
        const a = new Audio(this.clip(this.tune(n)));
        a.volume = this.LIFT_VOLUME;
        this.lift = a;
        a.play().catch(() => {});
        const ducked = !!(KC.bgm && KC.bgm.duck && !KC.bgm.ducked);
        if (ducked) KC.bgm.duck(true);
        return {
            low: () => this._fadeLift(a, this.LIFT_LOW, 600),
            end: () => { if (ducked) KC.bgm.duck(false); this._fadeLift(a, 0, 3000); }
        };
    },
    _fadeLift: function(a, to, ms) {
        if (this.lift !== a) return;
        clearInterval(this._liftTimer);
        const from = a.volume, steps = Math.round(ms / 100);
        let i = 0;
        this._liftTimer = setInterval(() => {
            i += 1;
            a.volume = Math.max(0, from + (to - from) * i / steps);
            if (i < steps) return;
            clearInterval(this._liftTimer);
            if (!to && this.lift === a) this.hushLift();
        }, 100);
    },
    hushLift: function() {
        clearInterval(this._liftTimer);
        if (this.lift) { this.lift.pause(); this.lift = null; }
    },
    // Space and Enter in the store and the Collection: each press plays the next tune.
    heard: 0,
    itemClip: function(id) { return id === "liftmusic" ? this.tune(this.heard++) : `item_${id}`; },
    // The Purring Engine, on signing in and after the elevator.
    arriving: false,
    arrive: function() {
        if (!this.arriving) return;
        this.arriving = false;
        if (this.on("purr")) this.ship("item_purr", 0.4);
    },
    // The Farewell Reboot, then `then`. Any key cuts it short.
    farewell: function(then) {
        if (!this.on("farewell")) { then(); return; }
        let done = false;
        const go = () => { if (done) return; done = true; then(); };
        KC.state.status = "FAREWELL";
        this.bye = go;
        const a = this.ship("item_farewell", 0.8);
        a.onended = go;
        a.onerror = go;
        setTimeout(go, 6000);
    },

    // From KC.economy.pay at the end of every run. Returns words for the pay line.
    noteRun: function(info, finished, acc, best) {
        if (!finished || !KC.state.profile) return "";
        const G = KC.gates, d0 = this.data(), kind = KC.economy._kind(info);
        let words = "";
        if (kind !== "boss" && kind !== "talk" && acc >= KC.economy.TABLE.cleanWin && info.won !== false && !info.noPay) {
            const keyed = !!G._kind(info.id);
            if (!keyed || KC.economy._lengthMode(info) >= 1) {
                const decks = [keyed ? G.setDeck(info.id, info.keySet) : G.MISSION_DECK[info.id]];
                if (keyed || info.id === "D00-TYPETEST") decks.push(5);
                decks.filter((d, i) => GAME_DATA.stores[d] && decks.indexOf(d) === i && KC.hub.bossBeaten(d) && !d0.favor[d]).forEach(d => {
                    d0.favor[d] = true;
                    if (!this.owned(GAME_DATA.stores[d].items[3].id)) words += ` ${GAME_DATA.stores[d].items[3].name} is now on sale at ${this.spoken(d)}.`;
                });
            }
        }
        if (this.title() && !info.noPay) words += ` Nicely typed, ${this.title()}.`;
        // A first clear has its own fanfare, and bosses have their own endings.
        if (kind !== "boss" && kind !== "talk" && !info.noPay && !(KC.fanfare && KC.fanfare._pending)) {
            if (best && this.on("cannon")) this.ship("item_cannon", 0.4);
            else if (acc >= 95 && this.on("carpet")) this.ship("item_carpet", 0.4);
        }
        return words;
    }
};

// Any key cuts a ship sound short, before the game handles the key.
window.addEventListener("keydown", () => {
    if (KC.state && KC.state.status === "FAREWELL") { KC.store.bye(); return; }
    if (KC.state.status !== "LIFT_TRAVEL") { KC.store.hush(); KC.store.hushLift(); }
}, true);
