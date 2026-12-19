/* kc_economy.js - v3.120.0
 * One currency (Data Blocks), one payout rule, and the shared session log
 * (Brian, 2026-12-16; docs/story/progression_and_currency_plan.md).
 *
 * Every mission calls KC.economy.pay(info) once when a run ends, finished or
 * not. Nothing is ever taken away: a failed or abandoned run pays 0.
 *
 *   10  finishing the run
 *   +1  per 50 keys typed, at most 10
 *   +5 / +10 / +15  accuracy 90 / 95 / 100 percent (only the highest)
 *   +5  beating your own best accuracy or speed on this mission, level and keys
 *   +10 first clear of a level (the mission says when)
 *
 * info: { id, name, level, keySet, keys, errors, accuracy, wpm, durationMs,
 *         result: "finished" | "cleared" | "passed" | "failed" | "left",
 *         firstClear, missed: { key: count }, noPay, typed }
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
    FINISH: 10,
    EFFORT_PER: 50,
    EFFORT_MAX: 10,
    PERSONAL_BEST: 5,
    FIRST_CLEAR: 10,

    accuracyBonus: function(acc) {
        if (typeof acc !== "number") return 0;
        if (acc >= 100) return 15;
        if (acc >= 95) return 10;
        if (acc >= 90) return 5;
        return 0;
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

        // Payout
        const parts = [];
        let blocks = 0;
        let personalBest = false;
        if (finished && !info.noPay) {
            blocks += this.FINISH; parts.push(`${this.FINISH} for finishing`);
            const effort = Math.min(this.EFFORT_MAX, Math.floor(keys / this.EFFORT_PER));
            if (effort > 0) { blocks += effort; parts.push(`${effort} for the keys you typed`); }
            const ab = this.accuracyBonus(acc);
            if (ab > 0) { blocks += ab; parts.push(`${ab} for ${acc} percent accuracy`); }
            personalBest = this._personalBest(info, acc, wpm);
            if (personalBest) { blocks += this.PERSONAL_BEST; parts.push(`${this.PERSONAL_BEST} for a new personal best`); }
            if (info.firstClear) { blocks += this.FIRST_CLEAR; parts.push(`${this.FIRST_CLEAR} for your first clear`); }
            // v3.147.0: a mission's own extra, such as The Core's Quick number pace.
            if (info.bonus > 0) { blocks += info.bonus; parts.push(`${info.bonus} for ${info.bonusLabel}`); }
        }

        if (p) {
            if (!p.wallet) p.wallet = { data_blocks: 0 };
            p.wallet.data_blocks = (p.wallet.data_blocks || 0) + blocks;
            if (finished) {
                p.finished_counts = p.finished_counts || {};
                const k = this._countKey(info.id, info.level);
                p.finished_counts[k] = (p.finished_counts[k] || 0) + 1;
                // v3.127.0 (Brian): Garbage Deck boss goal. A finish counts when the
                // keys were a Home Row set and the length was not the shortest.
                const mp = KC.state.missionParams || {};
                if (/^Home Row/.test(info.keySet || "") && (mp.lengthMode || 0) >= 1) {
                    p.home_row_clears = p.home_row_clears || {};
                    p.home_row_clears[info.id] = (p.home_row_clears[info.id] || 0) + 1;
                }
                // v3.146.0 (Brian): Engineering Deck goal. Launch Codes runs count
                // only on a number zone (Number Row or Numpad).
                if (info.id === "D00-MISSION-LAUNCH" && /^Numbers \((Numpad|Number Row)\)$/.test(info.zone || "")) {
                    p.number_code_runs = (p.number_code_runs || 0) + 1;
                }
            }
            const typed = (typeof info.typed === "number") ? info.typed : keys;
            const c = this.seedCareer(p);                      // before this run is logged
            c.totalKeys += typed;
            c.errors += errors;
            c.runs += 1;
            if (result === "left") c.runs_left += 1;
            this._log(p, info, { result, keys: typed, errors, acc, wpm, secs, blocks });
            if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
            if (KC.fanfare) KC.fanfare.consider(info, result, acc);   // v3.162.0
        }

        let line;
        if (info.noPay) line = "";
        else if (blocks > 0) line = `Earned ${blocks} Data Blocks: ${parts.join(", ")}.`;
        else line = "No Data Blocks this time. Finish a run to earn them.";
        return { blocks: blocks, line: line, parts: parts, accuracy: acc, wpm: wpm, personalBest: personalBest };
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
        let missed = [];
        if (info.missed && typeof info.missed === "object") {
            missed = Object.keys(info.missed).map(k => [k, info.missed[k]]).filter(x => x[1] > 0)
                .sort((a, b) => b[1] - a[1]).slice(0, 5);
        }
        p.session_log.push({
            t: new Date().toISOString(),
            id: info.id || "unknown",
            mission: info.name || info.id || "unknown",
            level: (info.level !== undefined) ? info.level : null,
            deck: this._deckName(),
            keySet: info.keySet || null,
            secs: r.secs, keys: r.keys, errors: r.errors, acc: r.acc, wpm: r.wpm,
            missed: missed,
            result: r.result,
            blocks: r.blocks
        });
        if (p.session_log.length > this.LOG_MAX) p.session_log.splice(0, p.session_log.length - this.LOG_MAX);
    },

    balance: function() {
        const p = KC.state.profile;
        return (p && p.wallet && p.wallet.data_blocks) || 0;
    }
};
