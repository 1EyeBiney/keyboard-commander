/* kc_economy.js - v3.205.0
 * Data Blocks, store vouchers, one payout rule, and the shared session log
 * (Brian, 2026-12-16; docs/story/progression_and_currency_plan.md).
 *
 * Every mission calls KC.economy.pay(info) once when a run ends, finished or
 * not. Nothing is ever taken away. v3.205.0 (Brian): a run with any right keys
 * never pays 0. Pay grows with accuracy all the way from 0 to 100 percent, and
 * a failed run pays half, but no more than the right keys in it earned. Only a
 * run the player left, a lost boss and a repeated talk pay nothing.
 *
 * v3.169.0: the amounts and the boss price are in KC.economy.TABLE below; the
 * reasons are in docs/story/release_gates_and_pay_plan.md. Tune the amounts
 * there after play tests; the price of 500 is meant to stay.
 *
 * v3.196.0 (Brian, 2026-12-25): a boss win pays store vouchers instead of Data
 * Blocks (wallet.vouchers). They only work in the stores (kc_store.js), so boss
 * replays never help pay for the next boss.
 *
 * info: { id, name, level, keySet, keys, errors, accuracy, wpm, durationMs,
 *         result: "finished" | "cleared" | "passed" | "partial" | "failed" | "left",
 *         firstClear, missed: { key: count }, noPay, typed, won, length }
 * wordShare: 0 to 1, Acoustic Analysis only: how well the words were found. It
 * replaces the accuracy bonus and the half-right minimum (TABLE.words).
 * won: false for a race that was lost (no speed pay). length: 0 Short, 1 Medium,
 * 2 Long, when the setup screen's Length row does not say it (Launch Codes).
 * "left" is a run the player escaped from (kc_abandon.js). accuracy or wpm
 * null means "not known". typed: keys for the records, when a mission does not
 * pay for them.
 * profile.career keeps lifetime totals from every run, paid or not: totalKeys,
 * errors, runs, runs_left.
 * The session log (profile.session_log, last 500) is what a teacher's
 * progress report will read later.
 */

KC.economy = {
    LOG_MAX: 500,

    // Every amount in Data Blocks. Boss vouchers are rounded up to a multiple of ROUND;
    // Data Blocks are exact (v3.205.0), so every percent counts.
    TABLE: {
        BOSS_PRICE: 500,
        NUMBER_KEYS: 150,                                // correct number row keys The Core also needs (kc_gates.js)
        STORE_PRICES: [25, 50, 75, 100],                 // the four items in every deck store (kc_store.js)
        ROUND: 5,
        standard: { finish: 10, firstWin: 50 },          // firstWin: Garbage Deck keys only
        special:  { finish: 20, firstWin: 50 },
        // Acoustic Analysis (Brian, 2026-12-26): finishing always pays, and all
        // the words together pay up to `most`. credit: the share for a word right
        // on the first try, the second, after Snippy's hint, after being told.
        words:    { finish: 10, most: 25, credit: [1, 0.6, 0.2, 0] },
        away:     { finish: 20, most: 15, speed: 15 },   // v3.210.0: the Away Missions; 7 of 10 right earns the most. speed: The Lost Mug, Levels 4 and 5 (COLD.pay in mission_away.js)
        talk:     { first: 20 },                         // a replay pays nothing
        boss:     { finish: 25, firstWin: 50 },          // in store vouchers; harder options add their own 10 each
        accuracy: [[100, 15], [95, 10], [90, 5]],        // bosses, in steps
        accuracyMid: 5, accuracyTop: 15,                 // everything else: 0 at 50 percent, 5 at 90, 15 at 100, and in between
        failed: 0.5, failedKeys: 5,                      // a failed run: half pay, at most 1 for every 5 right keys
        speed:    [5, 10, 15],                           // good, fast, very fast
        speedReflexMs: [2000, 1500, 1100],               // System Override: average time for each key
        length:   [0.5, 1, 1.5],                         // Short, Medium, Long
        personalBest: 5,
        partial:  0.5,                                   // Data Dump: overflowed in phase 2 or 3, at cleanWin accuracy
        oldDeck:  0.25, oldDeckMin: 5,                   // keys and missions from a finished deck
        minAccuracy: 50,                                 // full pay for finishing; below this it shrinks towards half
        cleanWin: 85                                     // a first win on a key set, Medium or longer
    },
    get PERSONAL_BEST() { return this.TABLE.personalBest; },
    get FIRST_CLEAR() { return this.TABLE.special.firstWin; },

    STANDARD: ["D00-MISSION-REFLEX", "D00-MISSION-RACE", "ARC-STREAM-01"],
    // v3.208.1 (Brian): no first win extra in TerraByte's two missions.
    NO_FIRST_WIN: ["D00-COMPOST", "D02-ALARMS"],
    // v3.210.0: the Away Missions pay by share of the rounds (awayShare), and have no first win extra.
    isAway: function(id) { return /^AWAY-/.test(id || ""); },

    BOSS_IDS: ["D00-INCINERATOR", "D02-CORE", "D03-VIRUS", "D04-ADVANCE", "D05-FINAL"],

    _kind: function(info) {
        if (this.STANDARD.includes(info.id)) return "standard";
        if (this.BOSS_IDS.includes(info.id) && !/^Crew Comms: /.test(info.name || "")) return "boss";
        if (/^Crew Comms: /.test(info.name || "")) return (KC.mission.comms && KC.mission.comms.conv || {}).kind === "boss" ? "boss" : "talk";
        return "special";
    },

    // 0 to 3: how fast the run was. Keyboard Commander and Data Dump go by their
    // Difficulty (Hard and up). System Override goes by the time taken for
    // each key, on any level.
    _speedStep: function(info, keys) {
        if (info.id === "D00-MISSION-REFLEX") {
            if (!(info.durationMs > 0) || !(keys > 0)) return 0;
            const each = info.durationMs / keys;
            return this.TABLE.speedReflexMs.filter(ms => each <= ms).length;
        }
        if (info.won === false) return 0;
        return Math.max(0, Math.min(3, (Number(info.level) || 0) - 2));
    },

    _lengthMode: function(info) {
        if (typeof info.length === "number") return info.length;
        const n = (KC.state.missionParams || {}).lengthMode;
        return typeof n === "number" ? n : 1;
    },

    // The first clean win on a key set: the standard three on the Garbage Deck's
    // keys, and Launch Codes on each of its sets. Marks it, so it pays once.
    _firstKeySetWin: function(info, acc) {
        const garbage = this.STANDARD.includes(info.id) && KC.gates.setDeck(info.id, info.keySet) === 0;
        if (!garbage && info.id !== "D00-MISSION-LAUNCH") return false;
        if (info.won === false || !(acc >= this.TABLE.cleanWin) || this._lengthMode(info) < 1) return false;
        const p = KC.state.profile;
        if (!p) return false;
        p.first_wins = p.first_wins || {};
        const key = `${info.id}|${info.keySet}`;
        if (p.first_wins[key]) return false;
        p.first_wins[key] = true;
        return true;
    },

    // For menus: "10 to 45 Data Blocks". A quarter for a mission from a lower deck.
    estimate: function(id) {
        const T = this.TABLE, acc = T.accuracy[0][1];
        if (id === "AWAY-CHECKUP") return "none";
        if (this.isAway(id)) return `${T.away.finish} to ${T.away.finish + T.away.most + T.personalBest + (id === "AWAY-MUG" ? T.away.speed : 0)} Data Blocks`;
        if (id === "DEV-SHORTCUT-TEST") return "none";
        if (this.STANDARD.includes(id)) return `${T.standard.finish / 2} to ${T.standard.finish + acc + T.speed[2] + T.personalBest} Data Blocks`;
        if (id === "D01-COMMS") return `${T.talk.first} Data Blocks for each first talk, and ${T.boss.finish} or more store vouchers for beating Lieutenant Deiter`;
        if (this.BOSS_IDS.includes(id)) return `${T.boss.finish} or more store vouchers, and ${T.boss.firstWin} extra for the first win`;
        const extra = this.NO_FIRST_WIN.includes(id) ? "" : `, and ${T.special.firstWin} extra for each first win`;
        if (id !== "D00-MISSION-LAUNCH" && KC.gates.runIsOld({ id })) return `5 to 10 Data Blocks${extra}`;
        if (id === "D01-MISSION-ACOUSTIC") return `${T.words.finish} to ${T.words.finish + T.words.most + T.personalBest} Data Blocks${extra}`;
        return `${T.special.finish / 2} to ${T.special.finish + acc + T.personalBest} Data Blocks${extra}`;
    },

    _up: function(n) { return Math.ceil(n / this.TABLE.ROUND - 1e-9) * this.TABLE.ROUND; },

    // What a finished run pays: { blocks, parts, best, why }.
    _payout: function(info, keys, acc, wpm) {
        const T = this.TABLE, kind = this._kind(info), parts = [];
        if (kind === "talk") {
            this._personalBest(info, acc, wpm);
            if (!info.firstClear) return { blocks: 0, parts, best: false, why: "A talk pays the first time only." };
            return { blocks: T.talk.first, parts: [`${T.talk.first} for your first talk`], best: false };
        }
        const away = typeof info.awayShare === "number", words = away || typeof info.wordShare === "number", W = away ? T.away : T.words;
        const failed = info.result === "failed";
        const right = typeof info.errors === "number" ? Math.max(0, keys - info.errors) : (acc > 0 ? keys : 0);
        if (kind !== "boss" && !words && !(keys > 0 && (right > 0 || acc > 0))) {
            return { blocks: 0, parts, best: false, why: "Get some keys right to earn them." };
        }
        if (away && failed && !Math.round(W.most * info.awayShare)) return { blocks: 0, parts, best: false, why: "Get some rounds right to earn them." };
        let run = words ? (away && failed ? 0 : W.finish) : T[kind].finish;      // v3.239.0: a run stopped for guessing pays for right answers only
        // v3.205.0: under half right, finishing pays from half up to the full amount.
        if (kind !== "boss" && !words && !(acc >= T.minAccuracy)) run = Math.ceil(run * (1 + (acc || 0) / T.minAccuracy) / 2);
        if (run) parts.push(`${run} for ${info.result === "partial" || failed ? "the run" : "finishing"}`);
        const wordPay = words ? Math.round(W.most * (away ? info.awayShare : info.wordShare)) : 0;
        if (wordPay) { run += wordPay; parts.push(`${wordPay} for ${away ? "right answers" : "the words you found"}`); }
        const ab = words ? 0 : kind === "boss" ? this.accuracyBonus(acc) : this.accuracyPay(acc);
        if (ab) { run += ab; parts.push(`${ab} for ${acc} percent accuracy`); }
        const step = kind === "standard" && !failed && acc >= T.minAccuracy ? this._speedStep(info, keys) : 0;
        if (step) { run += T.speed[step - 1]; parts.push(`${T.speed[step - 1]} for speed`); }
        const partial = info.result === "partial";             // v3.201.0: half pay, no record and no first win
        const best = !partial && !failed && this._personalBest(info, acc, wpm);
        const sized = kind === "standard" || info.id === "D00-MISSION-LAUNCH";
        const len = sized ? this._lengthMode(info) : 1;
        if (T.length[len] !== 1) { run *= T.length[len]; parts.push(len === 0 ? "half pay for a short run" : "half as much again for a long run"); }
        if (best) { run += T.personalBest; parts.push(`${T.personalBest} for a new personal best`); }
        if (partial) { run *= T.partial; parts.push("half of that for a partly complete run"); }
        if (failed && !away) {
            run = Math.min(run * T.failed, right / T.failedKeys);
            parts.splice(0, parts.length, "for what you got right before the run failed");
        }
        run = kind === "boss" ? this._up(run) : Math.ceil(run - 1e-9);
        if (kind !== "boss" && KC.gates.runIsOld(info)) {
            run = Math.min(run, Math.max(T.oldDeckMin, Math.round(run * T.oldDeck / T.ROUND) * T.ROUND));
            parts.push("a quarter of that, because it is from a finished deck");
        }
        let blocks = run;
        const first = !partial && !failed && !away && !this.NO_FIRST_WIN.includes(info.id) && (this._firstKeySetWin(info, acc) || info.firstClear);
        if (first) { blocks += T[kind].firstWin; parts.push(`${T[kind].firstWin} for your first win`); }
        // v3.147.0: a mission's own extra, such as The Core's Quick number pace.
        if (info.bonus > 0) { blocks += info.bonus; parts.push(`${info.bonus} for ${info.bonusLabel}`); }
        return { blocks, parts, best };
    },

    // 0 at 50 percent, 5 at 90, then 1 more for every percent up to 15.
    accuracyPay: function(acc) {
        const T = this.TABLE;
        if (typeof acc !== "number" || acc <= T.minAccuracy) return 0;
        return acc <= 90 ? Math.floor(T.accuracyMid * (acc - T.minAccuracy) / (90 - T.minAccuracy))
            : T.accuracyMid + Math.floor((T.accuracyTop - T.accuracyMid) * (acc - 90) / 10);
    },

    accuracyBonus: function(acc) {
        if (typeof acc !== "number") return 0;
        const row = this.TABLE.accuracy.find(r => acc >= r[0]);
        return row ? row[1] : 0;
    },

    _deckName: function() {
        const p = KC.state.profile;
        const d = p ? (p.currentDeck || 0) : 0;
        const hub = GAME_DATA.hubs && GAME_DATA.hubs[d];
        if (!hub) return "Garbage Deck";
        const m = hub.name.match(/\(([^)]+)\)/);
        return m ? m[1] : hub.name;
    },

    pay: function(info) {
        info = info || {};
        const p = KC.state && KC.state.profile;
        const result = info.result || "finished";
        const finished = (result === "finished" || result === "cleared" || result === "passed");
        const keys = Math.max(0, Math.round(info.keys || 0));
        const errors = Math.max(0, Math.round(info.errors || 0));
        let acc = (info.accuracy === null) ? null : (typeof info.accuracy === "number") ? info.accuracy
                : (keys > 0 ? ((keys - Math.min(errors, keys)) / keys) * 100 : null);
        if (typeof acc === "number") acc = Math.max(0, Math.min(100, Math.floor(acc)));
        const secs = (typeof info.durationMs === "number" && info.durationMs > 0) ? Math.round(info.durationMs / 1000) : null;
        let wpm = (info.wpm === null) ? null : (typeof info.wpm === "number") ? info.wpm
                : (secs && keys > 0 ? (keys / 5) / (secs / 60) : null);
        if (typeof wpm === "number") wpm = Math.max(0, Math.floor(wpm));

        const out = ((finished || result === "partial" || (result === "failed" && !["boss", "talk"].includes(this._kind(info)))) && !info.noPay) ? this._payout(info, keys, acc, wpm) : { blocks: 0, parts: [], best: false };
        const boss = this._kind(info) === "boss";              // v3.196.0: bosses pay store vouchers
        const blocks = boss ? 0 : out.blocks, vouchers = boss ? out.blocks : 0, parts = out.parts, personalBest = out.best;
        let extra = "", numbers = "";

        if (p) {
            if (!p.wallet) p.wallet = { data_blocks: 0 };
            p.wallet.data_blocks = (p.wallet.data_blocks || 0) + blocks;
            p.wallet.vouchers = (p.wallet.vouchers || 0) + vouchers;
            numbers = KC.gates.noteNumbers(info, result, keys, acc);   // before the log: it may count older runs from it
            if (finished) {
                p.finished_counts = p.finished_counts || {};
                const k = this._countKey(info.id, info.level);
                p.finished_counts[k] = (p.finished_counts[k] || 0) + 1;
            }
            const typed = (typeof info.typed === "number") ? info.typed : keys;
            const c = this.seedCareer(p);                      // before this run is logged
            c.totalKeys += typed;
            c.errors += errors;
            c.runs += 1;
            if (result === "left") c.runs_left += 1;
            this._log(p, info, { result, keys: typed, errors, acc, wpm, secs, blocks, vouchers });
            if (KC.fanfare) KC.fanfare.consider(info, result, acc);   // v3.162.0
            extra = KC.store.noteRun(info, finished, acc, personalBest);   // v3.182.0: store favors, titles and ship sounds
            if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        }

        let line;
        if (info.noPay) line = "";
        else if (vouchers > 0) line = `Earned ${vouchers} store vouchers: ${parts.join(", ")}.`;
        else if (boss) line = "No store vouchers this time. Beat the boss to earn them.";
        else if (blocks > 0) line = `Earned ${blocks} Data ${blocks === 1 ? "Block" : "Blocks"}${result === "failed" && typeof info.awayShare !== "number" ? " " : ": "}${parts.join(", ")}.`;
        else line = `No Data Blocks this time. ${out.why || "Finish a run to earn them."}`;
        if (line) line += extra + (numbers ? ` ${numbers}` : "");
        return { blocks: blocks, vouchers: vouchers, numbers: numbers, line: line, parts: parts, accuracy: acc, wpm: wpm, personalBest: personalBest };
    },

    // Lifetime totals; a profile from before v3.155.0 starts from its session log.
    seedCareer: function(p) {
        const c = p.career = p.career || {};
        if (typeof c.runs !== "number") {
            const log = p.session_log || [];
            c.totalKeys = log.reduce((n, r) => n + (r.keys || 0), 0);
            c.errors = log.reduce((n, r) => n + (r.errors || 0), 0);
            c.runs = log.length;
            c.runs_left = log.filter(r => r.result === "left").length;
        }
        return c;
    },

    _countKey: function(id, level) {
        return (level !== undefined && level !== null && level !== "") ? `${id}|${level}` : String(id);
    },

    // How many times a mission (optionally one level) has been finished.
    finishedCount: function(id, level) {
        const p = KC.state.profile;
        const c = (p && p.finished_counts) || {};
        if (level !== undefined) return c[this._countKey(id, level)] || 0;
        let n = 0;
        Object.keys(c).forEach(k => { if (k === String(id) || k.indexOf(id + "|") === 0) n += c[k]; });
        return n;
    },

    _personalBest: function(info, acc, wpm) {
        const p = KC.state.profile;
        if (!p) return false;
        p.personal_bests = p.personal_bests || {};
        const key = `${info.id}|${info.level || ""}|${info.keySet || ""}`;
        const prev = p.personal_bests[key];
        const now = { acc: (typeof acc === "number") ? acc : null, wpm: (typeof wpm === "number") ? wpm : null };
        let beat = false;
        if (prev) {
            if (now.acc !== null && prev.acc !== null && now.acc > prev.acc) beat = true;
            if (now.wpm !== null && prev.wpm !== null && now.wpm > prev.wpm) beat = true;
        }
        p.personal_bests[key] = {
            acc: prev && prev.acc !== null && (now.acc === null || prev.acc > now.acc) ? prev.acc : now.acc,
            wpm: prev && prev.wpm !== null && (now.wpm === null || prev.wpm > now.wpm) ? prev.wpm : now.wpm
        };
        return beat;
    },

    _log: function(p, info, r) {
        p.session_log = p.session_log || [];
        // v3.224.0 (Brian): every mission has its most missed keys, from the same count if it has none of its own.
        const own = info.missed && typeof info.missed === "object" ? info.missed : KC.track.missed();
        const act = KC.track.commit(p, info, r);           // v3.223.0: before this run is in the log
        const missed = Object.keys(own).map(k => [k, own[k]]).filter(x => x[1] > 0)
            .sort((a, b) => b[1] - a[1]).slice(0, 5);
        p.session_log.push({
            t: new Date().toISOString(),
            id: info.id || "unknown",
            mission: info.name || info.id || "unknown",
            level: (info.level !== undefined) ? info.level : null,
            deck: this._deckName(),
            keySet: info.keySet || null,
            secs: r.secs, act: act, keys: r.keys, errors: r.errors, acc: r.acc, of: KC.track.measure(info), wpm: r.wpm,
            missed: missed,
            result: r.result,
            len: KC.gates._kind(info.id) ? this._lengthMode(info) : null,
            blocks: r.blocks, vouchers: r.vouchers || undefined
        });
        if (p.session_log.length > this.LOG_MAX) p.session_log.splice(0, p.session_log.length - this.LOG_MAX);
    },

    // v3.189.0 (Brian): a quiet line when a profile is brought in or replaced (kc_transfer.js),
    // for a teacher's report. Not a run: no keys, and the totals leave it out.
    logMove: function(p, result, note) {
        this.seedCareer(p);                                // counts the log, so before this line is in it
        p.session_log = p.session_log || [];
        p.session_log.push({ t: new Date().toISOString(), id: "PROFILE", mission: "Profile moved", level: null, deck: null, keySet: null,
            secs: 0, keys: 0, errors: 0, acc: null, wpm: null, missed: [], result: result, len: null, blocks: 0, note: note });
        if (p.session_log.length > this.LOG_MAX) p.session_log.splice(0, p.session_log.length - this.LOG_MAX);
    },

    balance: function() {
        const p = KC.state.profile;
        return (p && p.wallet && p.wallet.data_blocks) || 0;
    },
    vouchers: function() {
        const p = KC.state.profile;
        return (p && p.wallet && p.wallet.vouchers) || 0;
    },
    // The end of a boss's results line.
    voucherNote: function() { return `. You have ${this.vouchers()} to spend in the stores`; }
};
