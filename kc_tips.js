/* kc_tips.js - v3.196.0
 *
 * Helpful tips on the deck hubs (Brian, 2026-12-22), after a tester played on
 * without knowing that 500 Data Blocks open the boss and the boss opens the
 * elevator. A tip only speaks when the game can see the player may need it.
 * Amelia gives the instructions, Snippy does the nudging.
 *
 * Rules, so they never nag:
 *   - on arriving at a deck hub, before the menu is read; one per visit;
 *   - at most MAX times each in a profile, with a different wording each time;
 *   - never again once the player has done the thing;
 *   - a run must be played between two tips (or a new deck reached), and
 *     REPEAT_RUNS runs before the same tip comes back;
 *   - any key skips it. "Helpful Tips" in Sound and Sight Settings turns them off.
 *
 * Adding a tip: add its wording to GAME_DATA.tips, its rule to KC.tips.RULES (the
 * first rule that fits wins), and its clip as audio/tips/tip_<id>.mp3. A line
 * without a clip is read by the screen reader, together with the menu row.
 *
 * profile.tips = { played: {id: n}, at: {id: runs}, decks: {id: [decks]}, run, deck,
 *                  opened: {deck: true}, wait, priced: {deck: true}, lost: {deck, tries}, crew, crew_seen, echo }
 */

GAME_DATA.tips = {
    goal: { who: "Amelia", lines: [
        "Quick tip, cadet. Here's how you move up in the world. Earn five hundred Data Blocks, and spend them to unlock the deck boss. Beat the boss, and the elevator opens. The Deck status row keeps count for you.",
        "New deck, same plan, cadet. Five hundred Data Blocks unlock the boss, and beating the boss opens the next deck. The Deck status row shows how far along you are."] },
    bridge: { who: "Amelia", lines: [
        "You're on the Bridge, cadet! This boss can't be bought. Pass Typing Certification on level two or level three, at twenty five words a minute, with eighty five percent right. That opens The Final Exam.",
        "Still working on that typing test, cadet? Remember, only level two and level three count. Twenty five words a minute, eighty five percent right, and The Final Exam is yours."] },
    half: { who: "Amelia", lines: [
        "You've reached the halfway mark, cadet! Keep going to five hundred Data Blocks, and you can unlock the deck boss.",
        "Halfway to the boss already. Nicely done, cadet. Longer runs and cleaner typing pay the most, if you want to get there faster."] },
    ready: { who: "Amelia", lines: [
        "You did it, cadet! You have enough Data Blocks to unlock the deck boss. Find the boss on the deck menu, press Enter, and pay. Beat it, and the elevator opens.",
        "That's enough Data Blocks for this deck's boss, cadet. Choose the boss on the deck menu, and pay up. You only pay once, so take as many tries as you like."] },
    nudge: { who: "Snippy", lines: [
        "You have a pile of Data Blocks, and a boss gathering dust. Press Enter on the deck boss, and pay to unlock it. I'd do it for you, but I'm busy being a warship.",
        "Still hoarding Data Blocks, Cadet? They don't earn interest. Spend five hundred on the deck boss. Beat it, and the elevator takes you somewhere new."] },
    lift: { who: "Snippy", lines: [
        "You beat the boss, and you're still here. I'm touched. The way up is open, Cadet. Choose Elevator on the deck menu.",
        "The elevator called. It's lonely. There's a whole deck up there you haven't seen. Choose Elevator on the deck menu, Cadet."] },
    lost: { who: "Amelia", lines: [
        "That boss is a tough one, cadet. A little practice will help.",
        "Don't give up, cadet. Everybody gets stuck on a boss. Let's sharpen up first."] },
    // Follows a "lost" line: what to practise for each deck's boss.
    lost_deck: { who: "Amelia", lines: [
        "Play System Override on the home row. It's the same keys the Incinerator uses, one at a time.",
        "Race Commander Keyboard, to get your words quick and clean. And listen to Junie and Jerry again. They know what Deiter respects.",
        "Play Launch Codes until the number row feels easy. The Core is all about codes.",
        "Play Shift Change until capital letters feel easy. That virus can't stand them.",
        "Play Interception until you know where every symbol lives.",
        "Go back to Typing Certification, and work on clean, steady lines. The Final Exam uses every key you know."] },
    keys: { who: "Amelia", lines: [
        "Missing a lot of keys, cadet? That's normal when you're starting out. Visit the Earth Archive on this deck, and learn where each key lives. There's no timer in there.",
        "If the keys still feel slippery, cadet, try the Echo Chamber on this deck. Press any key, and it tells you which one it is. Nothing is scored."] },
    crew: { who: "Snippy", lines: [
        "A new file has opened in the Crew files. Choose Archive on the deck menu, and go right to the last tab. You can meet everybody in there. Mine is the best one.",
        "Another crew file is open, Cadet. Archive, last tab. Go and read about somebody. Preferably me."] },
    store: { who: "Amelia", lines: [
        "You have some spare Data Blocks, cadet, and there's a store on this deck. It sells very silly things. Look for it on the deck menu, just above Data Cache.",
        "Every deck has its own store, cadet. Buy all four things in one, and you earn a title. The store is on the deck menu, just above Data Cache."] },
    // v3.196.0 (Brian): store vouchers, each store's own invitation, and the number row.
    voucher: { who: "Amelia", lines: [
        "You won store vouchers for beating that boss, cadet. They only work in the stores, so they never cost you a boss. Every deck has a store, just above Data Cache. Go and buy something silly. You've earned it.",
        "You still have store vouchers, cadet, and they're no good for anything but shopping. Want more? Beat a boss again. It pays every time."] },
    shop: { whos: ["Belle", "Jerry", "V-Ger", "Didja", "Snippy", "Amelia"], lines: [
        "Hey there, sugar. The Second Hand Store is open, and nobody's been in all day. Come and see what I saved from the chute.",
        "You! Yes, you! The Jazz Hands Emporium is open, and everything in it is about me. No free samples. That's showbiz!",
        "Spare Parts and Inner Peace is open. Please come in quietly. The stock startles.",
        "The Rebootique is open! No appointment needed. Buy one thing, and call me in ze morning.",
        "The gift shop is open, Cadet. Bring vouchers. I also accept gratitude, but it isn't worth anything.",
        "The Final Sale is open, cadet! Everything must go. Do pop in before the Captain finds out."] },
    numbers: { who: "Amelia", lines: [
        "There's one extra thing on this deck, cadet. V-Ger won't open the Core until you've practiced the number row. Choose the number row in any mission that has it. The Deck status row keeps count.",
        "Don't forget your numbers, cadet. The Core is nearly all numbers, and V-Ger is counting. Launch Codes, on the number row, is a good place to start."] },
    ck: { who: "Snippy", lines: [
        "You could call Commander Keyboard, you know. He tells you what's left to do on this deck. He also complains the whole time, but that part is free.",
        "Commander Keyboard's phone hasn't rung all day. Choose Call Commander Keyboard on the deck menu. He'll tell you what to do next, and pretend he hates it."] }
};

// v3.178.0 (Brian): the elevator is open. Not a tip: it always plays, once, on the
// first return to the hub after that deck's boss is beaten, even with tips off.
// Clips: tip_open_d0 to d4 in audio/tips.
GAME_DATA.lift_open = { who: "Snippy", lines: [
    "The elevator is unlocked, Cadet. The Incinerator has cooled down, so you can go up to the Crew Quarters Deck. Choose Elevator on the deck menu when you're ready.",
    "The elevator is unlocked, Cadet. Deiter has signed your badge, so you can go up to the Engineering Deck. Choose Elevator on the deck menu.",
    "The elevator is unlocked, Cadet. The Core is steady, so you can go up to the Medbay Deck. Choose Elevator on the deck menu.",
    "The elevator is unlocked, Cadet. The virus is gone, so you can go up to the Tactical Deck. That's my favorite. Choose Elevator on the deck menu.",
    "The elevator is unlocked, Cadet. The Advance Guard has run for it, so you can go up to the Bridge Deck. Choose Elevator on the deck menu, and wipe your feet."] };

KC.tips = {
    MAX: 2,
    REPEAT_RUNS: 3,
    NUDGE_AT: 700,          // Data Blocks, with the boss still locked (Brian's example)
    LIFT_VISITS: 3,         // hub visits after beating the boss, still on the same deck
    LOST: 3,                // tries at a boss, still not beaten
    WEAK_RUNS: 3,
    WEAK_ACCURACY: 80,
    CK_RUNS: 5,

    on: function() {
        const p = KC.state.profile;
        return !!p && (p.settings || {}).helpful_tips !== false;
    },
    // The profile's own notes.
    notes: function() {
        const p = KC.state.profile;
        const t = p.tips = p.tips || {};
        ["played", "at", "decks", "priced"].forEach(k => { t[k] = t[k] || {}; });
        if (typeof t.crew !== "number") t.crew = KC.crew.list.filter(c => c.met === 0).length;   // open from the start
        return t;
    },
    // Things the player did that make a tip pointless.
    sawPrice: function(d) { if (KC.state.profile && KC.gates.ready(d)) this.notes().priced[d] = true; },
    sawCrew: function() { if (KC.state.profile) this.notes().crew_seen = true; },
    sawEcho: function() { if (KC.state.profile) { this.notes().echo = true; KC.core.saveProgress(); } },

    _runs: function() { return ((KC.state.profile.career || {}).runs) || 0; },
    _tries: function(d) {
        const recs = KC.state.profile.mission_records || {};
        const id = ["D00-INCINERATOR", "D01-COMMS", "D02-CORE", "D03-VIRUS", "D04-ADVANCE", "D05-FINAL"][d];
        const r = recs[id] || {};
        return (d === 1 ? r.boss_tries : r.tries) || 0;
    },
    _weak: function() {
        const runs = (KC.state.profile.session_log || []).filter(r => KC.gates._kind(r.id) && typeof r.acc === "number" && r.keys > 0).slice(-5);
        return runs.length >= this.WEAK_RUNS && runs.reduce((a, r) => a + r.acc, 0) / runs.length < this.WEAK_ACCURACY;
    },

    // Most useful first. once: one time on each deck.
    RULES: [
        { id: "goal", once: true, when: (T, d) => KC.gates.forSale(d) && d === KC.gates.highest() && KC.gates.short(d) > 0 },
        { id: "bridge", when: (T, d) => d === 5 && !KC.hub.bossOpen(5) },
        { id: "lift", when: (T, d, t) => d < 5 && KC.hub.bossBeaten(d) && d === KC.gates.highest() && t.wait >= T.LIFT_VISITS },
        { id: "nudge", when: (T, d, t) => KC.gates.forSale(d) && KC.gates.ready(d) && KC.economy.balance() >= T.NUDGE_AT && !t.priced[d] && (T._had(t, "ready", d) || T._spent(t, "ready")) },
        { id: "ready", once: true, when: (T, d, t) => KC.gates.forSale(d) && KC.gates.ready(d) && !t.priced[d] },
        { id: "numbers", when: (T, d) => KC.gates.numbersLeft(d) > 0 },
        { id: "lost", when: (T, d, t) => KC.hub.bossOpen(d) && !KC.hub.bossBeaten(d) && T._tries(d) - (t.lost && t.lost.deck === d ? t.lost.tries : 0) >= T.LOST },
        { id: "keys", when: (T, d, t) => d === 0 && !KC.state.profile.met_belle && !t.echo && T._weak() },
        { id: "voucher", when: (T, d) => KC.economy.vouchers() >= KC.economy.TABLE.STORE_PRICES[0] && !KC.store.data().used && !KC.store.allSets() },
        // From half to four fifths of the price: later than that, "halfway" is old news.
        { id: "half", once: true, when: (T, d) => KC.gates.forSale(d) && KC.economy.balance() >= KC.gates.price() / 2 && KC.economy.balance() <= KC.gates.price() * 0.8 },
        { id: "crew", when: (T, d, t) => !t.crew_seen && KC.crew.open().length > t.crew },
        { id: "store", when: (T, d) => !KC.gates.forSale(d) && KC.economy.balance() >= KC.economy.TABLE.STORE_PRICES[0] && !Object.keys(KC.store.data().seen).length },
        // Each shopkeeper calls once, if the player has never been in and can buy something.
        { id: "shop", once: true, max: 6, when: (T, d) => !KC.store.data().seen[d] && !KC.store.complete(d)
            && KC.economy.vouchers() + (KC.gates.forSale(d) ? 0 : KC.economy.balance()) >= KC.economy.TABLE.STORE_PRICES[0] },
        { id: "ck", when: (T, d) => !KC.state.profile.ck_calls && T._runs() >= T.CK_RUNS }
    ],
    _had: function(t, id, d) { return (t.decks[id] || []).includes(d); },
    _spent: function(t, id) { return (t.played[id] || 0) >= ((this.RULES.find(r => r.id === id) || {}).max || this.MAX); },

    // The tip for this visit, or null.
    pick: function(d) {
        const t = this.notes(), runs = this._runs();
        if (t.run !== undefined && runs <= t.run && t.deck === d) return null;
        const rule = this.RULES.find(r => !this._spent(t, r.id)
            && !(r.once && this._had(t, r.id, d))
            && !(!r.once && t.at[r.id] !== undefined && runs < t.at[r.id] + this.REPEAT_RUNS)
            && r.when(this, d, t));
        return rule ? rule.id : null;
    },

    // What is said: [{ clip, text }].
    parts: function(id, d, turn) {
        if (id === "shop") return [{ clip: `tip_shop_d${d}`, text: GAME_DATA.tips.shop.lines[d] }];
        const out = [{ clip: `tip_${id}${turn + 1}`, text: GAME_DATA.tips[id].lines[turn] }];
        if (id === "lost") out.push({ clip: `tip_lost_d${d}`, text: GAME_DATA.tips.lost_deck.lines[d] });
        return out;
    },

    // The boss is beaten and the player has not been further up yet: say it once.
    liftOpen: function(d) {
        const p = KC.state.profile;
        if (!p || !p.tutorial_done || !GAME_DATA.lift_open.lines[d]) return false;
        if (!KC.hub.bossBeaten(d) || d !== KC.gates.highest()) return false;
        const t = this.notes();
        t.opened = t.opened || {};
        if (t.opened[d]) return false;
        t.opened[d] = true;
        KC.core.saveProgress();
        this._play(GAME_DATA.lift_open.who, [{ clip: `tip_open_d${d}`, text: GAME_DATA.lift_open.lines[d] }], d, "THE ELEVATOR IS UNLOCKED");
        return true;
    },

    // Called on every arrival at a deck hub. True when a tip plays; the menu is read after it.
    arrive: function(d) {
        const p = KC.state.profile, quiet = this.quiet;
        this.quiet = false;
        if (!p || !p.tutorial_done || quiet || KC.core._withNext) return false;   // _withNext: a notice is waiting for the menu
        const t = this.notes();
        t.wait = KC.hub.bossBeaten(d) && d === KC.gates.highest() ? (t.wait || 0) + 1 : 0;
        const id = this.on() ? this.pick(d) : null;
        if (id) {
            const turn = t.played[id] || 0;
            t.played[id] = turn + 1;
            t.decks[id] = (t.decks[id] || []).concat(d);
            t.at[id] = t.run = this._runs();
            t.deck = d;
            if (id === "lost") t.lost = { deck: d, tries: this._tries(d) };
            if (id === "crew") t.crew = KC.crew.open().length;
            this._play(id === "shop" ? KC.store.who(GAME_DATA.tips.shop.whos[d]) : GAME_DATA.tips[id].who, this.parts(id, d, turn), d);
        }
        KC.core.saveProgress();
        return !!id;
    },

    /* --- Playing it --- */

    playing: false,
    quiet: false,           // set after Amelia's hub tour: no tip on that arrival
    token: 0,

    _play: function(who, parts, d, title = "HELPFUL TIP") {
        const token = ++this.token, bank = GAME_DATA.audio_bank || {};
        const text = parts.map(x => x.text).join(" ");
        this.playing = true;
        KC.els.displayText.textContent = `${title}\n\n${who}: ${text}\n\n[Any key: skip]`;
        KC.hub.showHubImage(d, null);
        const read = () => { KC.core.announceWithNext(`${who}: ${text}`); this._end(); };   // no recording: the screen reader
        if (!parts.every(x => bank[x.clip])) { read(); return; }
        const step = (i) => {
            if (token !== this.token) return;
            if (i >= parts.length) { this._end(); return; }
            let clip = null;
            KC.audio.playAudio(parts[i].clip, "", () => {
                if (token !== this.token) return;
                if (clip && !clip.ended) read(); else step(i + 1);        // it could not play
            });
            clip = KC.audio.activeAudio;
        };
        step(0);
    },
    _end: function() {
        this.token += 1;
        this.playing = false;
        if (KC.state.status === "MENU_NAV") KC.hub.renderGameMenu(true);
    },
    // Any key on the hub while a tip plays.
    skip: function() {
        this.token += 1;
        KC.audio.stopActiveAudio();
        this._end();
    }
};

// The recordings (audio/tips): clip id -> { who, text }.
KC.tips.UNRECORDED = /^tip_(voucher|shop|numbers)/;            // the screen reader reads these until they are recorded
KC.tips.clipTexts = function() {
    const out = {};
    Object.keys(GAME_DATA.tips).forEach(id => GAME_DATA.tips[id].lines.forEach((text, i) => {
        out[id === "lost_deck" ? `tip_lost_d${i}` : id === "shop" ? `tip_shop_d${i}` : `tip_${id}${i + 1}`] = { who: GAME_DATA.tips[id].who || GAME_DATA.tips[id].whos[i], text: text };
    }));
    return out;
};
(function() {
    const bank = GAME_DATA.audio_bank = GAME_DATA.audio_bank || {};
    Object.keys(KC.tips.clipTexts()).filter(id => !KC.tips.UNRECORDED.test(id)).concat(GAME_DATA.lift_open.lines.map((t, d) => `tip_open_d${d}`)).forEach(id => { bank[id] = `audio/tips/${id}.mp3?v=1`; });
})();
