/* kc_track.js - v3.224.0 (Brian, 2026-12-30)
 * What an instructor's report needs and the session log cannot give: totals that
 * are never dropped (the log keeps 500 runs), and how each key is going.
 * Nothing here is shown or spoken yet. It is all in the profile, so a profile
 * that moves to another computer takes it along.
 *
 * profile.sid     a permanent random ID. A name can change or be used twice.
 * profile.track = {
 *   v, since      version, and the day this kind of recording began
 *   days:  { "2026-12-30": TOTALS }
 *   weeks: { "2026-12-28" (its Monday): { keys: { "a": KEY }, shorts: { "Ctrl+KeyC": KEY }, sets: { "mission id|key set": TOTALS } } }
 *   older         the weeks before the last WEEKS_MAX, added together
 *   tests: [[date, net, accuracy, raw, mistakes, typing seconds, length, level, target speed, target accuracy, met]]
 * }
 * TOTALS  [runs, unfinished, practice seconds, keys, errors, accuracy added up, runs with an accuracy]
 * KEY     [asked, right the first time, too late, milliseconds, times measured, { pressed instead: count }]
 *
 * What an accuracy counts is not the same in every mission: MEASURE below. In
 * `days` only the accuracy of keys is added up; `sets` has each mission's own.
 *
 * Practice seconds: a pause between two keys counts for a minute at the most, so
 * a computer left alone in the middle of a run is not practice. The log's own
 * `secs` is the run's clock, as before, and `act` is the practice.
 * Milliseconds: only where keys are called one at a time, from the call to a
 * right first press. Words and sentences have none.
 * Runs from before v3.223.0 are in days and sets, from the log; not in keys.
 *
 * A mission calls, for each key it asks for:
 *   KC.track.ask()              a new key is being called: its time starts
 *   KC.track.hit(want, timed)   the right key
 *   KC.track.miss(want, got)    a wrong key; asking for the same key again does not count twice
 *   KC.track.late(want, again)  the time ran out; again: the same key is still wanted
 *   KC.track.moved()            after a miss, the mission went on without the right key
 *   KC.track.add(want, o)       the raw count, for a mission with several targets at once
 *   KC.track.line(ops)          a whole line marked by KC.mission.typetest.align
 *   KC.track.word(typed, answers)  a typed answer: only a right word, or a long one with one
 *                               slip in it, says anything about keys. Another word is a wrong answer.
 *   KC.track.shortcut(combo, o) a shortcut, with the o of add(); kept apart from the keys
 * Letters are lower case, unless the mission asks for a capital. KC.economy._log
 * calls commit() when a run ends, finished or not.
 */

KC.track = {
    GAP_MS: 60000,
    SLOW_MS: 15000,          // longer than this is not looking for a key
    WEEKS_MAX: 60,
    WRONG_MAX: 6,            // different wrong keys remembered for each key
    TESTS_MAX: 1000,

    // v3.224.0 (Brian: the same records in every mission). The log keeps it as `of`.
    MEASURE: { "D02-ENGINE": "beats", "D03-SHIFT": "capitals",
        "D01-MISSION-ACOUSTIC": "answers", "D00-COMPOST": "answers", "D02-ALARMS": "answers" },
    measure: function(info) {
        if (/^Crew Comms: /.test(info.name || info.mission || "") || /^AWAY-/.test(info.id || "")) return "answers";
        if (/^D05-(SAFARI|ST-|CORE)/.test(info.id || "")) return "shortcuts";      // each Bridge station has its own id
        return this.MEASURE[info.id] || "keys";
    },

    run: null,
    code: "",                // where the last key was, to tell the numpad from the number row

    _run: function() {
        if (!this.run) this.run = { keys: {}, shorts: {}, retry: "", askedAt: 0, first: 0, last: 0, act: 0 };
        return this.run;
    },

    /* ---------------- practice time ---------------- */

    // Every key, before the game gets it.
    key: function(e) {
        if (KC.feedback && KC.feedback.open) return;
        const s = KC.state.status;
        if (s === "ACTIVE_TYPING") {
            const r = this._run(), now = Date.now();
            if (r.last) r.act += Math.min(this.GAP_MS, now - r.last);
            else if (!r.first) r.first = now;
            r.last = now;
            if (e.key && e.key.length === 1) this.code = e.code || "";
        } else if (/SETUP$|^(MISSION_START|BRIEFING|MENU_NAV|LOGIN|TUTORIAL)$/.test(s)) this.run = null;   // not in a run
    },
    pause: function() {
        const r = this.run;
        if (!r) return;
        if (r.last) r.act += Math.min(this.GAP_MS, Date.now() - r.last);
        r.last = r.askedAt = 0;
    },
    resume: function() { if (this.run && this.run.first) this.run.last = Date.now(); },

    /* ---------------- keys ---------------- */

    name: function(k) {
        k = String(k);
        if (k === " ") return "Space";
        return /^[\d.+*\/-]$/.test(k) && this.code.startsWith("Numpad") ? `Numpad ${k}` : k;
    },

    // o: { right, got, again (this asking is counted already), late, ms }
    add: function(want, o, box) {
        if (want === undefined || want === null || want === "") return;
        const keys = this._run()[box || "keys"], k = this.name(want);
        const s = keys[k] || (keys[k] = [0, 0, 0, 0, 0, {}]);
        if (!o.again) {
            s[0] += 1;
            if (o.right) s[1] += 1;
            if (o.right && o.ms > 0 && o.ms <= this.SLOW_MS) { s[3] += Math.round(o.ms); s[4] += 1; }
        }
        if (o.late) s[2] += 1;
        if (o.got) { const g = this.name(o.got); s[5][g] = (s[5][g] || 0) + 1; }
    },

    ask: function() { const r = this._run(); r.askedAt = Date.now(); r.retry = ""; },
    moved: function() { this._run().retry = ""; },
    hit: function(want, timed) {
        const r = this._run();
        this.add(want, { right: true, again: r.retry === want, ms: timed && r.askedAt ? Date.now() - r.askedAt : 0 });
        r.retry = "";
        r.askedAt = 0;
    },
    miss: function(want, got) {
        const r = this._run();
        this.add(want, { got: got, again: r.retry === want });
        r.retry = want;
    },
    late: function(want, again) {
        const r = this._run();
        this.add(want, { late: true, again: r.retry === want });
        r.retry = again ? want : "";
        r.askedAt = 0;
    },
    line: function(ops, lower) {
        const c = (x) => lower ? x.toLowerCase() : x;
        ops.forEach(o => {
            if (o.t === "ins") return;
            for (let i = 0; i < o.e.length; i++) this.add(c(o.e[i]), o.t === "ok" ? { right: true } : { got: o.c ? c(o.c[i]) : "" });
        });
    },

    word: function(typed, answers, caps) {
        const c = (x) => caps ? String(x) : String(x).toLowerCase(), t = c(typed), all = (answers || []).filter(Boolean).map(c);
        if (all.includes(t)) { t.split("").forEach(ch => this.add(ch, { right: true })); return; }
        for (const a of all) {
            if (a.length < 4 || /\d/.test(a)) continue;
            const ops = KC.mission.typetest.align(a, t);
            if (ops.filter(o => o.t !== "ok").length === 1) { this.line(ops); return; }
        }
    },
    shortcut: function(combo, o) { this.add(combo, o, "shorts"); },

    // The most missed in the run so far, for the log: { key: times not right the first time }.
    missed: function() {
        const r = this.run, out = {};
        if (r) [r.keys, r.shorts].forEach(b => Object.keys(b).forEach(k => { const n = b[k][0] - b[k][1]; if (n > 0) out[k] = n; }));
        return out;
    },

    /* ---------------- the end of a run ---------------- */

    // Adds the run to the profile. Returns its practice seconds.
    commit: function(p, info, r) {
        const run = this.run, now = Date.now();
        this.run = null;
        this.migrate(p);
        const own = (r.secs || 0) * 1000;
        let ms = Math.min(this.GAP_MS, own);
        if (run && run.first) {
            // Before the first key: listening to what to do.
            ms = run.act + (run.last ? Math.min(this.GAP_MS, now - run.last) : 0) + Math.max(0, Math.min(this.GAP_MS, own - (now - run.first)));
        }
        const act = Math.round(ms / 1000), when = new Date();
        const week = this._note(p.track, when, info, [1, r.result === "left" ? 1 : 0, act, r.keys, r.errors, r.acc === null ? 0 : r.acc, r.acc === null ? 0 : 1]);
        if (run) ["keys", "shorts"].forEach(b => Object.keys(run[b]).forEach(k => this._addKey(week[b] || (week[b] = {}), k, run[b][k])));
        this._fold(p.track);
        return act;
    },

    _two: function(n) { return String(n).padStart(2, "0"); },
    day: function(d) { return `${d.getFullYear()}-${this._two(d.getMonth() + 1)}-${this._two(d.getDate())}`; },
    monday: function(d) { return this.day(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7)); },

    _sum: function(box, k, t) {
        const s = box[k] || (box[k] = [0, 0, 0, 0, 0, 0, 0]);
        t.forEach((n, i) => { s[i] += Number(n) || 0; });
    },
    _addKey: function(box, k, from) {
        const s = box[k] || (box[k] = [0, 0, 0, 0, 0, {}]);
        for (let i = 0; i < 5; i++) s[i] += from[i];
        Object.keys(from[5]).forEach(g => { s[5][g] = (s[5][g] || 0) + from[5][g]; });
        const got = Object.keys(s[5]);
        if (got.length > this.WRONG_MAX) got.sort((a, b) => s[5][b] - s[5][a]).slice(this.WRONG_MAX).forEach(g => { delete s[5][g]; });
    },
    _note: function(t, when, info, totals) {
        this._sum(t.days, this.day(when), this.measure(info) === "keys" ? totals : totals.slice(0, 5).concat(0, 0));
        const m = this.monday(when), week = t.weeks[m] || (t.weeks[m] = { keys: {}, sets: {} });
        this._sum(week.sets, `${info.id || "unknown"}|${info.keySet || ""}`, totals);
        return week;
    },
    _fold: function(t) {
        Object.keys(t.weeks).sort().slice(0, -this.WEEKS_MAX).forEach(m => {
            const w = t.weeks[m], o = t.older || (t.older = { keys: {}, sets: {} });
            ["keys", "shorts"].forEach(b => Object.keys(w[b] || {}).forEach(k => this._addKey(o[b] || (o[b] = {}), k, w[b][k])));
            Object.keys(w.sets).forEach(k => this._sum(o.sets, k, w.sets[k]));
            delete t.weeks[m];
        });
    },

    /* ---------------- Typing Certification ---------------- */

    // Every test for good; its own history keeps the last 50.
    test: function(p, h) {
        this.migrate(p);
        p.track.tests.push(this._test(h));
        // The first test is what improvement is measured from, so it always stays.
        if (p.track.tests.length > this.TESTS_MAX) p.track.tests.splice(1, 1);
    },
    _test: function(h) {
        return [h.date, h.net, h.acc, h.gross, h.errors, Math.round((h.ms || 0) / 1000), h.length, h.level, h.speed, h.accuracy, h.met ? 1 : 0];
    },

    /* ---------------- the profile ---------------- */

    newId: function() {
        const a = new Uint8Array(12), L = "abcdefghjkmnpqrstuvwxyz23456789";
        crypto.getRandomValues(a);
        return Array.from(a, b => L[b % L.length]).join("");
    },

    // The ID, and the start of the records from what the profile still has.
    migrate: function(p) {
        if (!p.sid) p.sid = this.newId();
        if (p.track) return;
        const t = p.track = { v: 1, since: this.day(new Date()), days: {}, weeks: {}, tests: [] };
        (p.session_log || []).forEach(r => {
            const when = new Date(r.t);
            if (r.id === "PROFILE" || isNaN(when)) return;
            const acc = typeof r.acc === "number";
            this._note(t, when, r, [1, r.result === "left" ? 1 : 0, r.secs, r.keys, r.errors, acc ? r.acc : 0, acc ? 1 : 0]);
        });
        this._fold(t);
        const tests = ((p.mission_records || {})["D00-TYPETEST"] || {}).history;
        if (Array.isArray(tests)) t.tests = tests.map(h => this._test(h));
    },

    // v3.223.0: the Archive's Zone mastery added up keys per second and words per
    // minute together. Its speeds start again from the runs still in the log.
    fixZones: function(p) {
        const z = (p.career || {}).zone_stats;
        if (!z || p.career.zone_v === 2) return;
        Object.keys(z).forEach(k => { z[k].wpmSum = 0; z[k].speeds = 0; });
        (p.session_log || []).forEach(r => {
            const s = z[r.keySet];
            if (!s || !KC.economy.STANDARD.includes(r.id) || r.result === "left" || typeof r.wpm !== "number") return;
            s.wpmSum += r.wpm;
            s.speeds += 1;
        });
        p.career.zone_v = 2;
    },

    init: function() {
        window.addEventListener("keydown", (e) => { try { this.key(e); } catch (err) { /* never in the game's way */ } }, true);
    }
};

KC.track.init();
