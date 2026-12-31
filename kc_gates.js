/* kc_gates.js - v3.196.0
 *
 * Release gates (Brian, 2026-12-19; docs/story/release_gates_and_pay_plan.md):
 *   - every deck boss costs KC.economy.TABLE.BOSS_PRICE Data Blocks, once. Until
 *     then Enter on its row only opens the price (v3.172.0): no setup screen and
 *     no talk. Crew Comms stays open for Junie and Jerry; Deiter is locked there.
 *     After paying, the talk still comes before the fight. The Final Exam is
 *     never for sale.
 *   - v3.196.0 (Brian, 2026-12-25): The Core also needs TABLE.NUMBER_KEYS correct
 *     number row keys, or a player could get there on the bottom row alone. The
 *     numpad pays but does not count: many laptops have none.
 *   - beating a boss opens the elevator to the next deck.
 *   - each deck's key sets open with that deck; sets and special missions pay
 *     a quarter once that deck's boss is beaten (KC.economy).
 *   - the Arcade shows only what the player has opened (v3.171.0): special
 *     missions of the decks reached, and bosses that are paid for or beaten.
 * The test profiles test1 and BRIAN (KC.hub.bossDev) have all of it open. They
 * are paid by the deck they stand on, so prices can be tried on any deck.
 *
 * profile.highest_deck = the highest deck ever visited.
 * profile.boss_bribes  = { deck: true } for a boss that is paid for.
 */

KC.gates = {

    // New key sets on each deck, as places in KC.mission.regionsComprehensive,
    // regionsRace and regionsLaunch.
    SETS: {
        standard: [[0], [1], [2, 4, 7], [3], [5, 6], [8, 9]],
        race:     [[0], [1, 2], [3, 4], [5], [6], []],
        launch:   [[], [], [0, 1, 2], [3], [4, 5, 6], []]
    },
    // The deck of each mission that has no key sets.
    MISSION_DECK: { "D00-COMPOST": 0, "D01-MISSION-ACOUSTIC": 1, "D02-ENGINE": 2, "D02-ALARMS": 2, "D03-SHIFT": 3, "D04-INTERCEPT": 4 },

    _kind: function(id) {
        return id === "D00-MISSION-RACE" ? "race" : id === "D00-MISSION-LAUNCH" ? "launch"
             : (id === "D00-MISSION-REFLEX" || id === "ARC-STREAM-01") ? "standard" : null;
    },
    _regions: function(id) {
        const m = KC.mission;
        return { race: m.regionsRace, launch: m.regionsLaunch, standard: m.regionsComprehensive }[this._kind(id)] || [];
    },

    /* --- Decks --- */

    highest: function() {
        const p = KC.state.profile || {};
        return Math.max(p.highest_deck || 0, KC.hub.currentDeckID());
    },
    // The deck whose missions pay in full.
    payDeck: function() {
        if (KC.hub.bossDev()) return KC.hub.currentDeckID();
        const d = this.highest();                             // v3.196.0: a beaten boss finishes the deck
        return Math.min(5, KC.hub.bossBeaten(d) ? d + 1 : d);
    },
    deckOpen: function(d) {
        return d <= this.highest() || KC.hub.bossBeaten(d - 1) || KC.hub.bossDev();
    },
    // The deck's missions are known: its Arcade rows and key sets are open.
    reached: function(d) { return d <= this.highest() || KC.hub.bossDev(); },
    visit: function(d) {
        const p = KC.state.profile;
        if (p) p.highest_deck = Math.max(p.highest_deck || 0, d);
    },

    /* --- Key sets --- */

    // The deck a key set opens on; set is its name or its place in the list.
    setDeck: function(id, set) {
        const kind = this._kind(id);
        if (!kind) return 0;
        const i = typeof set === "number" ? set : this._regions(id).findIndex(r => r.name === set);
        return Math.max(0, this.SETS[kind].findIndex(list => list.includes(i)));
    },
    // Places of the sets this player may choose.
    openSets: function(id) {
        return this._regions(id).map((r, i) => i).filter(i => this.reached(this.setDeck(id, i)));
    },
    // A locked or unknown set falls back to the first open one.
    fitSet: function(lesson, params) {
        if (!lesson || !params || !this._kind(lesson.id)) return;
        const open = this.openSets(lesson.id);
        if (open.length && !open.includes(params.regionMode || 0)) params.regionMode = open[0];
    },
    setIsOld: function(id, set) {
        return !!this._kind(id) && this.setDeck(id, set) < this.payDeck();
    },
    runIsOld: function(info) {
        if (this._kind(info.id)) return this.setIsOld(info.id, info.keySet);
        const d = this.MISSION_DECK[info.id];
        return d !== undefined && d < this.payDeck();
    },
    OLD_NOTE: "from a finished deck, pays a quarter",

    /* --- Older profiles --- */

    // Once for each profile from before v3.169.0: nothing that was open closes.
    migrate: function(p) {
        if (p.gates_version === 1) return;
        const recs = p.mission_records || {};
        const seen = Object.keys(p.scenes_seen || {}).filter(id => p.scenes_seen[id])
            .map(id => /^(?:ride|hub)_(\d)$/.exec(id)).filter(Boolean).map(m => Number(m[1]));
        const here = GAME_DATA.hubs[p.currentDeck] ? p.currentDeck : 0;
        p.highest_deck = Math.max(p.highest_deck || 0, here, ...seen);
        const home = p.home_row_clears || {};
        const cleared = (id) => (recs[id] || {}).cleared || {};
        const shift = cleared("D03-SHIFT"), soup = cleared("D04-INTERCEPT");
        const met = [
            this.STANDARD_IDS.every(id => (home[id] || 0) >= 2),
            ((recs["D01-MISSION-ACOUSTIC"] || {}).completions || 0) >= 3,
            (p.number_code_runs || 0) >= 3 && Object.keys((recs["D02-ENGINE"] || {}).tuned || {}).length > 0,
            !!shift.letters && !!shift.names,
            !!soup.punct && !!soup.shift
        ];
        p.boss_bribes = p.boss_bribes || {};
        met.forEach((yes, d) => { if (yes) p.boss_bribes[d] = true; });
        p.gates_version = 1;
    },
    STANDARD_IDS: ["D00-MISSION-REFLEX", "D00-MISSION-RACE", "ARC-STREAM-01"],

    /* --- Paying for a boss --- */

    price: function() { return KC.economy.TABLE.BOSS_PRICE; },
    bossName: function(d) { return ((GAME_DATA.deck_goals || {})[d] || {}).boss.replace(/, in Crew Comms$/, ""); },
    forSale: function(d) { return d < 5 && !KC.hub.bossOpen(d); },
    // How many Data Blocks are missing for this deck's boss.
    short: function(d) { return Math.max(0, this.price() - KC.economy.balance()); },

    ready: function(d) { return this.short(d) === 0 && this.numbersLeft(d) === 0; },

    /* --- The number row, for The Core (v3.196.0) --- */

    NUMBER_DECK: 2,
    NUMBER_SETS: { "D00-MISSION-REFLEX": "Number Row", "ARC-STREAM-01": "Number Row", "D00-MISSION-LAUNCH": "Numbers (Number Row)", "D02-ENGINE": "number" },
    padDigits: 0,                                             // digits typed on the numpad since the last run ended
    // Correct number row keys so far. A profile from before v3.196.0 starts from its session log.
    numberKeys: function() {
        const p = KC.state.profile;
        if (!p) return 0;
        if (typeof p.number_keys !== "number") {
            p.number_keys = (p.session_log || []).reduce((n, r) => n + this._numbersIn(r, r.result, r.keys || 0, r.acc), 0);
        }
        return p.number_keys;
    },
    _numbersIn: function(info, result, keys, acc) {
        const set = this.NUMBER_SETS[info.id];
        if (!set || info.keySet !== set || result === "left" || !(acc >= KC.economy.TABLE.cleanWin)) return 0;
        return Math.round(keys * acc / 100);
    },
    numbersLeft: function(d) {
        return d === this.NUMBER_DECK && this.forSale(d) ? Math.max(0, KC.economy.TABLE.NUMBER_KEYS - this.numberKeys()) : 0;
    },
    numbersDone: function() { return `${Math.min(this.numberKeys(), KC.economy.TABLE.NUMBER_KEYS)} of ${KC.economy.TABLE.NUMBER_KEYS}`; },
    numbersText: function() {
        return `V-Ger also wants to see ${KC.economy.TABLE.NUMBER_KEYS} correct number row keys, in runs with ${KC.economy.TABLE.cleanWin} percent accuracy or better. You have ${this.numbersDone()}. Choose the number row in Launch Codes, Engine Tuning, System Override or Data Dump. The numpad does not count.`;
    },
    // From KC.economy.pay, at the end of every run. Returns words for the results.
    noteNumbers: function(info, result, keys, acc) {
        const pad = this.padDigits, before = this.numbersLeft(this.NUMBER_DECK);
        this.numberKeys();
        this.padDigits = 0;
        // v3.208.0: False Alarms counts its own right number row keys, without the numpad.
        const own = typeof info.numberKeys === "number";
        if ((!own && this.NUMBER_SETS[info.id] !== info.keySet) || result === "left" || !(keys > 0) || info.numberKeys === 0) return "";
        const n = own ? (acc >= KC.economy.TABLE.cleanWin ? info.numberKeys : 0) : Math.max(0, this._numbersIn(info, result, keys, acc) - pad);
        KC.state.profile.number_keys += n;
        if (!before || !this.reached(this.NUMBER_DECK)) return "";
        if (!n) return acc >= KC.economy.TABLE.cleanWin ? "Numpad keys do not count for The Core. Use the number row."
            : `Number row keys count for The Core at ${KC.economy.TABLE.cleanWin} percent accuracy or better.`;
        return this.numbersLeft(this.NUMBER_DECK) ? `Number row keys for The Core: ${this.numbersDone()}.`
            : `That is all ${KC.economy.TABLE.NUMBER_KEYS} number row keys for The Core.`;
    },

    SETUPS: { 0: "enterIncinSetup", 1: "enterCommsSetup", 2: "enterCoreSetup", 3: "enterVirusSetup", 4: "enterAdvanceSetup" },

    BOSS_ITEMS: { incinerator_mission: 0, core_mission: 2, virus_mission: 3, advance_mission: 4, final_mission: 5 },
    TALKS: { 0: "the talk with Snippy", 1: "the talks with Junie and Jerry", 2: "the talk with V-Ger", 3: "the talk with Doctor Didja", 4: "the talk with Snippy" },

    // v3.172.0 (Brian): a locked boss row opens its price and nothing else.
    // True when the row was locked and has been handled here.
    lockedBoss: function(item) {
        const d = this.BOSS_ITEMS[item.type];
        if (d === undefined || KC.hub.bossOpen(d)) return false;
        if (d === 5) {
            if (KC.audio.playSound) KC.audio.playSound('error');
            KC.core.announce(`${this.bossName(d)}. ${KC.hub.bossLockText(d)}.`);
        } else this.openUnlock(d, () => KC.hub.enterHub());
        return true;
    },

    // What pays best on this deck, for a player who is short.
    bestPay: function(d) {
        const T = KC.economy.TABLE, p = KC.state.profile || {}, won = p.first_wins || {};
        const acc = T.accuracy[0][1];
        if (d === 0) {
            const names = { "D00-MISSION-REFLEX": "System Override", "D00-MISSION-RACE": "Keyboard Commander", "ARC-STREAM-01": "Data Dump" };
            const left = this.STANDARD_IDS.filter(id => !Object.keys(won).some(k => k.indexOf(id + "|") === 0)).map(id => names[id]);
            if (left.length) return `Best pay on this deck: your first clean win pays ${T.standard.firstWin} extra in ${KC.call.list(left)}. A clean win is Medium length or longer, with ${T.cleanWin} percent accuracy or better.`;
            return "Best pay on this deck: long runs, with clean typing.";
        }
        const names = { 1: ["Acoustic Analysis"], 2: ["Launch Codes", "Engine Tuning"], 3: ["Shift Change"], 4: ["Interception"] }[d] || [];
        return `Best pay on this deck: ${KC.call.list(names)}. Each run pays ${T.special.finish / 2} to ${T.special.finish + acc}, and the first win on each ${d === 2 ? "key set or level" : "level"} pays ${T.special.firstWin} extra.${d === 2 ? ` False Alarms pays ${T.special.finish / 2} to ${T.special.finish + acc} too, with no first win extra.` : ""}`;
    },

    unlockLines: function(d) {
        const name = this.bossName(d), price = this.price(), have = KC.economy.balance(), left = have - price;
        const g = GAME_DATA.deck_goals[d], numbers = this.numbersLeft(d) ? [this.numbersText()] : [];
        if (left < 0) {
            return [
                `${name} costs ${price} Data Blocks. You have ${have}, so you need ${-left} more.`,
                ...numbers,
                this.bestPay(d),
                `You pay once, and then the boss stays open. After paying: ${this.TALKS[d]}, then the fight. The Data Blocks go to ${g.bribeTo}.`
            ];
        }
        const next = d < 4
            ? (left >= price ? `That is also enough for the next deck's boss, which costs ${price}.`
                             : `The next deck's boss also costs ${price}, so you would need ${price - left} more.`)
            : "This is the last boss you pay for. The Final Exam is not for sale.";
        return [
            `You have ${have} Data Blocks. ${name} costs ${price} and leaves you ${left}.`,
            ...numbers,
            next,
            `You pay once, and then the boss stays open. After paying: ${this.TALKS[d]}, then the fight. The Data Blocks go to ${g.bribeTo}.`
        ];
    },

    // back: where Escape goes. paid: where the player lands after paying. v3.202.0
    // (Brian): the boss's setup screen, with Amelia's intro, wherever they paid.
    openUnlock: function(d, back, paid = () => KC.hub[this.SETUPS[d]]()) {
        KC.tips.sawPrice(d);                                  // v3.176.0: no more tips about paying
        const can = this.ready(d);
        const exit = can ? "Press Enter to pay, or Left Arrow or Escape to go back." : "Press Left Arrow or Escape to go back.";
        const lines = this.unlockLines(d).concat(exit);
        KC.hub.openLineReader(`UNLOCK ${this.bossName(d).toUpperCase()}`, lines,
            `Locked. ${lines[0]} ${lines[1]} ${can ? "Press Enter to pay" : "Down Arrow reads more"}, or Left Arrow or Escape to go back.`);
        const r = KC.state.lineReader;
        r.footer = can ? "Up/Down: Read | Enter: Pay | Left or Esc: Back" : "Up/Down: Read | Left or Esc: Back";
        r.onEscape = back;
        r.onEnter = () => this._pay(d, paid);
        KC.hub.renderLineReader();
    },

    PAID_MS: 5000,                                            // time to hear "Paid"

    _pay: function(d, paid) {
        const r = KC.state.lineReader, name = this.bossName(d), price = this.price();
        if (this.short(d) > 0) {
            if (KC.audio.playSound) KC.audio.playSound('error');
            KC.core.announce(`You need ${this.short(d)} more Data Blocks.`);
            return;
        }
        if (this.numbersLeft(d) > 0) {
            if (KC.audio.playSound) KC.audio.playSound('error');
            KC.core.announce(`Not yet. ${this.numbersText()}`);
            return;
        }
        if (!r.armed) {
            r.armed = true;
            KC.core.announce(`Pay ${price} Data Blocks for ${name}? Press Enter again to pay, or Escape to keep them.`);
            return;
        }
        const p = KC.state.profile;
        p.wallet.data_blocks = KC.economy.balance() - price;
        p.boss_bribes = p.boss_bribes || {};
        p.boss_bribes[d] = true;
        KC.core.saveProgress();
        if (KC.audio.playSound) KC.audio.playSound('success');
        // Said before the setup screen, whose recorded intro would talk over it.
        const text = `Paid. ${name} is open. You have ${p.wallet.data_blocks} Data Blocks left.`;
        KC.hub.openLineReader(`${name.toUpperCase()} IS OPEN`, [text]);
        const done = KC.state.lineReader;
        done.footer = "Enter: Go to the setup screen | Left or Esc: Back to the deck hub";
        done.onEnter = () => { clearTimeout(timer); paid(); };
        const timer = setTimeout(() => {
            if (KC.state.status === "LINES" && KC.state.lineReader === done) paid();
        }, this.PAID_MS);
        KC.hub.renderLineReader();
    },

    // Enter on a locked boss, from its own setup screen.
    unlockFromSetup: function(d) {
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        const back = () => KC.hub[this.SETUPS[d]](true);       // its intro has already played
        this.openUnlock(d, back, back);
    },

    /* --- Arcade --- */

    // v3.171.0 (Brian): a row is hidden until its mission can be opened. A boss
    // waits for its price, The Final Exam for the typing test, a station for The
    // Final Exam, and Shortcut Safari for every station.
    arcadeOpen: function(item) {
        const dev = KC.hub.bossDev(), boss = this.BOSS_ITEMS[item.type];
        if (item.type === "away_mission") return KC.away.gameOpen(item.game);   // v3.210.0
        if (boss !== undefined) return this.reached(boss) && KC.hub.bossOpen(boss);
        if (item.type === "shortcut_test") return dev || /bot/i.test((KC.state.profile || {}).name || "");
        if (item.type === "safari_exam") return dev || (KC.hub.bossBeaten(5) && KC.hub.sfExamMissing().length === 0);
        if (item.station) return dev || KC.hub.bossBeaten(5);
        return this.reached(item.deck || 0);
    },
    // v3.213.0 (Brian): where a row's mission is on the ship, said after its name.
    // Parts 2 and 3 are all on the Bridge Deck, so their tabs say it once ("where").
    arcadeWhere: function(item) {
        if (item.deck === undefined) return "";
        if (this._kind(item.target_id) && item.target_id !== "D00-MISSION-LAUNCH") return ", every deck below the Bridge";
        const boss = this.BOSS_ITEMS[item.type] !== undefined || item.type === "comms_mission" ? " boss" : "";   // Lieutenant Deiter is in Crew Comms
        return `, ${GAME_DATA.hubs[item.deck].here.deck.replace(/^the /, "")}${boss}`;
    },
    arcade: function() {
        return GAME_DATA.arcade.map(dept => Object.assign({}, dept, { items: dept.items.filter(i => this.arcadeOpen(i)) }));
    }
};

// Digits on the numpad, so that the number row check can leave them out.
window.addEventListener("keydown", e => {
    if (!e.repeat && /^Numpad\d$/.test(e.code || "") && /^\d$/.test(e.key)) KC.gates.padDigits += 1;
}, true);
