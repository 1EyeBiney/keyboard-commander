/* kc_report.js - v3.226.0 (Brian, 2026-12-31)
 * The numbers behind the reports. Used by the game (the Archive's My progress tab)
 * and by report.html (a student's report, the class page). It only reads a profile,
 * and knows nothing about the game's screens, so a server can use it later.
 * What a profile holds is described at the top of kc_track.js.
 */
window.KC = window.KC || {};

KC.report = {
    GRANT: "kbc_report_open",        // localStorage: what the page about to open may show
    FORMAT: "kc-progress",
    MIN_ASKED: 5,                    // fewer than this says nothing about a key
    TROUBLE: 90,                     // right less often than this, in percent: a key to work on
    KEY_WEEKS: 4,

    DECKS: ["Garbage Deck", "Crew Quarters Deck", "Engineering Deck", "Medbay Deck", "Tactical Deck", "Bridge Deck"],
    BOSSES: [["The Incinerator", "D00-INCINERATOR", "access_card"], ["Lieutenant Deiter", "D01-COMMS", "badge"], ["The Core", "D02-CORE", "core_stability"],
        ["The Virus", "D03-VIRUS", "antivirus_patch"], ["The Advance Guard", "D04-ADVANCE", "bridge_pass"], ["The Final Exam", "D05-FINAL", "commander"]],
    NAMES: { "D00-MISSION-REFLEX": "System Override", "D00-MISSION-RACE": "Keyboard Commander", "ARC-STREAM-01": "Data Dump", "D00-MISSION-ARCHIVE": "The Earth Archive",
        "D00-MISSION-LAUNCH": "Launch Codes", "D01-MISSION-ACOUSTIC": "Acoustic Analysis", "D02-ENGINE": "Engine Tuning", "D03-SHIFT": "Shift Change",
        "D04-INTERCEPT": "Interception", "D00-TYPETEST": "Typing Certification", "D00-INCINERATOR": "The Incinerator", "D02-CORE": "The Core", "D03-VIRUS": "The Virus",
        "D04-ADVANCE": "The Advance Guard", "D05-FINAL": "The Final Exam", "D01-COMMS": "Crew Comms" },
    MEASURES: { keys: "keys", capitals: "capitals", beats: "beats", answers: "answers", shortcuts: "shortcuts" },

    /* ---------------- days ---------------- */
    _two: function(n) { return String(n).padStart(2, "0"); },
    day: function(d) { return `${d.getFullYear()}-${this._two(d.getMonth() + 1)}-${this._two(d.getDate())}`; },
    date: function(day) { const [y, m, d] = String(day).split("-").map(Number); return new Date(y, m - 1, d); },
    back: function(now, days) { return this.day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days)); },
    monday: function(d) { return this.day(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7)); },

    /* ---------------- words ---------------- */
    plural: function(n, one, many) { return `${n} ${n === 1 ? one : many || one + "s"}`; },
    time: function(secs) {
        const m = Math.round(secs / 60), h = Math.floor(m / 60);
        if (secs > 0 && m === 0) return "less than a minute";
        return h ? `${this.plural(h, "hour")}${m % 60 ? ` ${this.plural(m % 60, "minute")}` : ""}` : this.plural(m, "minute");
    },
    when: function(d, year) { return d.toLocaleDateString(undefined, year || d.getFullYear() !== new Date().getFullYear() ? { year: "numeric", month: "long", day: "numeric" } : { month: "long", day: "numeric" }); },
    KEYS: { ",": "Comma", ".": "Period", ";": "Semicolon", "/": "Slash", "'": "Apostrophe", "[": "Left bracket", "]": "Right bracket", "\\": "Backslash", "-": "Hyphen", "=": "Equals", "`": "Grave accent",
        "!": "Exclamation point", "@": "At sign", "#": "Number sign", "$": "Dollar sign", "%": "Percent sign", "^": "Caret", "&": "Ampersand", "*": "Asterisk", "(": "Left parenthesis", ")": "Right parenthesis",
        "_": "Underscore", "+": "Plus", "{": "Left brace", "}": "Right brace", "|": "Vertical bar", ":": "Colon", "\"": "Quotation mark", "<": "Less than", ">": "Greater than", "?": "Question mark", "~": "Tilde" },
    // A capital is its own key in the missions that judge it. A small letter is written as a capital, which reads better.
    key: function(k) {
        if (this.KEYS[k]) return this.KEYS[k];
        const pad = /^Numpad (.)$/.exec(k);
        if (pad && this.KEYS[pad[1]]) return `Numpad ${this.KEYS[pad[1]].toLowerCase()}`;
        if (/^[A-Z]$/.test(k)) return `Capital ${k}`;
        return k.length === 1 ? k.toUpperCase() : k;
    },
    PARTS: { Ctrl: "Control", ArrowUp: "Up Arrow", ArrowDown: "Down Arrow", ArrowLeft: "Left Arrow", ArrowRight: "Right Arrow", Slash: "Slash", Comma: "Comma", PageUp: "Page Up", PageDown: "Page Down" },
    shortcut: function(combo) {
        const one = (c) => c.split("+").map(p => this.PARTS[p] || p.replace(/^(Key|Digit)(?=.$)/, "")).join("+");
        return String(combo).split("|").map(a => a.split(" ").map(one).join(", then ")).join(" or ");
    },

    /* ---------------- which finger should press it ---------------- */
    ROWS: { "Number row": "`1234567890-=", "Top row": "qwertyuiop[]\\", "Home row": "asdfghjkl;'", "Bottom row": "zxcvbnm,./" },
    FINGERS: { "Left little finger": "`1qaz", "Left ring finger": "2wsx", "Left middle finger": "3edc", "Left pointer finger": "45rtfgvb",
        "Right pointer finger": "67yuhjnm", "Right middle finger": "8ik,", "Right ring finger": "9ol.", "Right little finger": "0-=p[]\\;'/" },
    SHIFTED: { "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=", "{": "[", "}": "]", "|": "\\", ":": ";", "\"": "'", "<": ",", ">": ".", "?": "/", "~": "`" },
    place: function(k) {
        if (/^Numpad /.test(k)) return { row: "Numpad", finger: null };
        if (k.length !== 1) return { row: null, finger: null };
        const c = this.SHIFTED[k] || k.toLowerCase();
        const find = (t) => Object.keys(t).find(n => t[n].includes(c)) || null;
        return { row: find(this.ROWS), finger: find(this.FINGERS) };
    },

    /* ---------------- a safe copy ----------------
     * A progress file can come from anywhere, so nothing in it is trusted: numbers
     * are made numbers, text is cut, and the page only ever shows it as text. */
    _n: function(x) { x = Number(x); return isFinite(x) ? x : 0; },
    _o: function(x) { return x && typeof x === "object" && !Array.isArray(x) ? x : {}; },
    _t: function(x, max) { return String(x === undefined || x === null ? "" : x).replace(/[\u0000-\u001f]/g, " ").slice(0, max || 80); },
    clean: function(p) {
        const n = this._n, o = this._o, t = this._t, tr = o(p.track), DAY = /^\d{4}-\d\d-\d\d$/;
        const each = (box, f, ok) => { const out = Object.create(null); Object.keys(o(box)).slice(0, 5000).forEach(k => { if (!ok || ok.test(k)) out[t(k)] = f(box[k]); }); return out; };
        const totals = (a) => { a = Array.isArray(a) ? a : []; return [0, 1, 2, 3, 4, 5, 6].map(i => n(a[i])); };
        const key = (a) => { a = Array.isArray(a) ? a : []; return [0, 1, 2, 3, 4].map(i => n(a[i])).concat(each(a[5], n)); };
        const week = (w) => ({ keys: each(o(w).keys, key), shorts: each(o(w).shorts, key), sets: each(o(w).sets, totals) });
        const g = o(p.target), recs = o(p.mission_records), flags = {};
        this.BOSSES.forEach(([, id, flag]) => { flags[id] = { [flag]: o(recs[id])[flag] === true }; });
        return {
            name: t(p.name, 60) || "No name", sid: t(p.sid, 40),
            target: n(g.speed) > 0 && n(g.accuracy) > 0 ? { speed: n(g.speed), accuracy: n(g.accuracy), set: t(g.set) } : null,
            highest_deck: Math.max(0, Math.min(5, Math.round(n(p.highest_deck)))),
            mission_records: flags,
            track: { v: 1, since: DAY.test(tr.since) ? tr.since : "", days: each(tr.days, totals, DAY), weeks: each(tr.weeks, week, DAY), older: tr.older ? week(tr.older) : null,
                tests: (Array.isArray(tr.tests) ? tr.tests : []).slice(-1000).filter(x => Array.isArray(x) && !isNaN(new Date(x[0]))).map(x => [t(x[0]), n(x[1]), n(x[2]), n(x[3]), n(x[4]), n(x[5]), n(x[6]), t(x[7]), n(x[8]), n(x[9]), n(x[10])]) },
            session_log: (Array.isArray(p.session_log) ? p.session_log : []).slice(-500).filter(r => r && r.id !== "PROFILE" && !isNaN(new Date(r.t))).map(r => ({
                t: t(r.t), id: t(r.id), mission: t(r.mission), level: t(r.level), keySet: r.keySet ? t(r.keySet) : null, secs: n(r.secs), act: n(r.act), keys: n(r.keys), errors: n(r.errors),
                acc: typeof r.acc === "number" ? r.acc : null, wpm: typeof r.wpm === "number" ? r.wpm : null, of: this.MEASURES[r.of] || "", result: t(r.result, 20) }))
        };
    },
    file: function(p) { return { format: this.FORMAT, v: 1, saved: new Date().toISOString(), student: this.clean(p) }; },
    // Saves the file with the browser's downloads, and returns its name.
    download: function(p) {
        const who = String(p.name || "student").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "student";
        const name = `kc-progress-${who}-${this.day(new Date())}.json`, a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify(this.file(p))], { type: "application/json" }));
        a.download = name;
        a.hidden = true;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        return name;
    },
    // A cleaned student, or null when this is not a progress file.
    open: function(x) {
        if (!x || x.format !== this.FORMAT || !(Number(x.v) >= 1) || !x.student || typeof x.student !== "object" || !x.student.track) return null;
        return Object.assign(this.clean(x.student), { saved: isNaN(new Date(x.saved)) ? "" : this._t(x.saved) });
    },

    /* ---------------- the numbers ---------------- */
    _days: function(p, from, to) {
        const out = [0, 0, 0, 0, 0, 0, 0, 0], days = (p.track || {}).days || {};
        Object.keys(days).forEach(d => { if (d >= from && d <= to) { days[d].forEach((n, i) => { out[i] += n; }); out[7] += 1; } });
        return { runs: out[0], left: out[1], secs: out[2], keys: out[3], errors: out[4], acc: out[6] ? Math.round(out[5] / out[6]) : null, days: out[7] };
    },
    _keys: function(p, from, box) {
        const out = {}, tr = p.track || {}, add = (b) => Object.keys(b || {}).forEach(k => {
            const s = out[k] || (out[k] = [0, 0, 0, 0, 0, {}]);
            for (let i = 0; i < 5; i++) s[i] += b[k][i];
            Object.keys(b[k][5] || {}).forEach(g => { s[5][g] = (s[5][g] || 0) + b[k][5][g]; });
        });
        Object.keys(tr.weeks || {}).forEach(w => { if (w >= from) add(tr.weeks[w][box]); });
        return Object.keys(out).map(k => {
            const s = out[k], wrong = Object.keys(s[5]).sort((a, b) => s[5][b] - s[5][a])[0];
            return { k: k, asked: s[0], right: s[1], late: s[2], pct: s[0] ? Math.round(100 * s[1] / s[0]) : 0, secs: s[4] ? s[3] / s[4] / 1000 : null, instead: wrong || null, times: wrong ? s[5][wrong] : 0 };
        });
    },
    _worst: function(list) { return list.filter(x => x.asked >= this.MIN_ASKED && x.pct < this.TROUBLE).sort((a, b) => a.right / a.asked - b.right / b.asked || b.asked - a.asked); },
    _group: function(list, what) {
        const names = Object.keys(what === "row" ? this.ROWS : this.FINGERS).concat(what === "row" ? ["Numpad"] : []), box = {};
        list.forEach(x => { const g = this.place(x.k)[what]; if (g) { const s = box[g] || (box[g] = [0, 0]); s[0] += x.asked; s[1] += x.right; } });
        return names.filter(n => box[n]).map(n => ({ name: n, asked: box[n][0], pct: Math.round(100 * box[n][1] / box[n][0]) }));
    },

    summary: function(p, now = new Date()) {
        const today = this.day(now), days = Object.keys((p.track || {}).days || {}).sort(), tests = ((p.track || {}).tests || []).map(x => ({
            date: new Date(x[0]), net: x[1], acc: x[2], raw: x[3], errors: x[4], length: x[6], level: x[7], speed: x[8], accuracy: x[9], met: !!x[10] })).sort((a, b) => a.date - b.date);
        const first = tests[0] || null, last = tests[tests.length - 1] || null;
        const from = this.monday(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7 * (this.KEY_WEEKS - 1)));
        const keys = this._keys(p, from, "keys"), shorts = this._keys(p, from, "shorts");
        const target = p.target && p.target.speed > 0 ? { speed: p.target.speed, accuracy: p.target.accuracy, own: false }
            : { speed: last ? last.speed || 25 : 25, accuracy: last ? last.accuracy || 85 : 85, own: true };
        const weeks = [];
        for (let i = 0; i < 12; i++) {
            const m = this.monday(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7 * i)), a = this.date(m);
            weeks.unshift(Object.assign({ monday: m }, this._days(p, m, this.day(new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6)))));
        }
        while (weeks.length > 1 && !weeks[0].runs) weeks.shift();
        return {
            name: p.name, last: days.length ? this.date(days[days.length - 1]) : null, since: days.length ? this.date(days[0]) : null,
            today: this._days(p, today, today), week: this._days(p, this.back(now, 6), today), before: this._days(p, this.back(now, 13), this.back(now, 7)), all: this._days(p, "0", "9"), weeks: weeks,
            tests: tests, first: first, latest: last, best: tests.reduce((b, x) => !b || x.net > b.net ? x : b, null),
            change: tests.length > 1 ? { net: Math.round(last.net - first.net), acc: Math.round(last.acc - first.acc) } : null,
            target: target, met: last ? last.net >= target.speed && last.acc >= target.accuracy : null,
            keys: keys, trouble: this._worst(keys), rows: this._group(keys, "row"), fingers: this._group(keys, "finger"), shorts: shorts, shortTrouble: this._worst(shorts),
            missions: this._missions(p, from), deck: p.highest_deck || 0,
            bosses: this.BOSSES.map(([name, id, flag]) => ({ name: name, beaten: ((p.mission_records || {})[id] || {})[flag] === true })),
            runs: (p.session_log || []).filter(r => r.id !== "PROFILE").slice(-25).reverse()
        };
    },
    name: function(p, id) {
        const r = (p.session_log || []).slice().reverse().find(x => x.id === id && !/^Crew Comms: /.test(x.mission || ""));
        return this.NAMES[id] || (r && r.mission) || id;
    },
    measure: function(id) { return KC.track && KC.track.measure ? KC.track.measure({ id: id }) : "keys"; },
    _missions: function(p, from) {
        const box = {}, weeks = (p.track || {}).weeks || {};
        Object.keys(weeks).forEach(w => { if (w >= from) Object.keys(weeks[w].sets || {}).forEach(k => {
            const id = k.split("|")[0], s = box[id] || (box[id] = [0, 0, 0, 0, 0, 0, 0]);
            weeks[w].sets[k].forEach((n, i) => { s[i] += n; });
        }); });
        return Object.keys(box).map(id => ({ name: this.name(p, id), runs: box[id][0], left: box[id][1], secs: box[id][2], acc: box[id][6] ? Math.round(box[id][5] / box[id][6]) : null, of: this.measure(id) }))
            .sort((a, b) => b.secs - a.secs);
    },

    /* ---------------- sentences, for the Archive and the top of a report ---------------- */
    change: function(s) {
        if (!s.change) return "";
        const d = (n, one, many) => n === 0 ? "no change" : `${n > 0 ? "up" : "down"} ${this.plural(Math.abs(n), one, many)}`;
        return `Since the first test on ${this.when(s.first.date)}: speed ${d(s.change.net, "word per minute", "words per minute")}, accuracy ${d(s.change.acc, "percent", "percent")}`;
    },
    quick: function(p, now) {
        const s = this.summary(p, now), rows = [];
        rows.push(s.all.runs ? `Practice: ${s.today.secs ? this.time(s.today.secs) : "none"} today, ${s.week.secs ? this.time(s.week.secs) : "none"} in the last 7 days, ${this.time(s.all.secs)} in all` : "Practice: none yet. Play a mission, and your numbers start here");
        rows.push(s.latest ? `Latest typing test, ${this.when(s.latest.date)}: ${Math.floor(s.latest.net)} words per minute at ${Math.floor(s.latest.acc)} percent. The target of ${s.target.speed} and ${s.target.accuracy}${s.target.own ? "" : ", set by your instructor,"} is ${s.met ? "met" : "not met yet"}`
            : `Typing tests: none yet. Typing Certification is in the Arcade, and the target is ${s.target.speed} words per minute at ${s.target.accuracy} percent`);
        if (s.change) rows.push(this.change(s));
        if (s.week.acc !== null) rows.push(`Key accuracy in the last 7 days: ${s.week.acc} percent${s.before.acc !== null ? `. The 7 days before: ${s.before.acc} percent` : ""}`);
        rows.push(s.trouble.length ? `Keys to work on: ${s.trouble.slice(0, 3).map(x => `${this.key(x.k)}, right ${x.pct} percent of the time`).join("; ")}`
            : "Keys to work on: none stand out yet");
        if (s.shortTrouble.length) rows.push(`Shortcuts to work on: ${s.shortTrouble.slice(0, 3).map(x => `${this.shortcut(x.k)}, right ${x.pct} percent of the time`).join("; ")}`);
        return rows;
    }
};
