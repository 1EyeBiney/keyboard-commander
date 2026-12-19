/* kc_fanfare.js - first-time fanfares (Brian, 2026-12-19)
 *
 * A short fanfare the first time something is beaten well:
 *   Standard missions and Launch Codes: each key set, finished at Medium length
 *     or longer with at least 85 percent accuracy.
 *   Unique missions: the first clear of each level. Crew talks: each crew member.
 *   Bosses: the first win. The Final Exam is not here; it has its own victory music.
 *   The Earth Archive gives no rewards, so it has none.
 *
 * How it runs: KC.economy.pay calls consider() at the end of every run. When the
 * mission then reads its results, KC.core.announce asks hold(): the "First clear"
 * line is spoken, the fanfare plays, and the results are read after it. Enter or
 * Space skips the fanfare and reads the results; Up, Down and Escape work as usual.
 *
 * Files: audio/music/<file>.mp3, names in docs/music/fanfare_music_plan.md. A
 * missing file is silent: the line is joined to the results with no wait. Adding
 * the file is all it takes; a clear that had no music yet plays it next time.
 *
 * profile.fanfares = { "<key>": "said" | "played" }
 */

KC.fanfare = {

    VOLUME: 0.5,
    LINE_MS: 1500,        // the spoken line, before the music starts
    LOAD_MS: 1500,        // longest wait for a file that is slow to load
    MAX_MS: 10000,        // an uncut song is faded out here
    MAX_BOSS_MS: 15000,
    MIN_ACCURACY: 85,

    // How each mission reads its results (all of them name Enter, then Escape).
    RESULTS: /Press Enter to (return to the mission setup|go back to [^.]*), Escape to return/,

    BOSSES: {
        "D00-INCINERATOR": { file: "fan_incinerator", name: "The Incinerator" },
        "D01-COMMS":       { file: "fan_deiter",      name: "Lieutenant Deiter" },
        "D02-CORE":        { file: "fan_core",        name: "The Core" },
        "D03-VIRUS":       { file: "fan_virus",       name: "The Virus" },
        "D04-ADVANCE":     { file: "fan_advance",     name: "The Armada's Advance Guard" }
    },
    KEY_SETS: {
        "D00-MISSION-REFLEX": { file: "fan_reflex", name: "System Override" },
        "D00-MISSION-RACE":   { file: "fan_race",   name: "Keyboard Commander" },
        "ARC-STREAM-01":      { file: "fan_stream", name: "Data Dump" },
        "D00-MISSION-LAUNCH": { file: "fan_launch", name: "Launch Codes" }
    },
    LEVELS: {
        "D01-MISSION-ACOUSTIC": { file: "fan_acoustic", name: "Acoustic Analysis", finish: true },
        "D02-ENGINE":    { file: "fan_engine",    name: "Engine Tuning" },
        "D03-SHIFT":     { file: "fan_shift",     name: "Shift Change" },
        "D04-INTERCEPT": { file: "fan_intercept", name: "Interception" },
        "D00-TYPETEST":  { file: "fan_typetest",  name: "Typing Certification" }
    },

    _pending: null,
    _now: null,           // the fanfare that is playing

    // What this run earned: { key, file, label, boss, first } or null.
    award: function(info, result, acc) {
        const id = info.id;
        const won = result === "cleared" || result === "passed";

        if (this.BOSSES[id] && won) {
            const b = this.BOSSES[id];
            return { key: id, file: b.file, label: b.name, boss: true, first: info.firstClear === true };
        }
        if (/^Crew Comms: /.test(info.name || "") && result === "finished") {
            const node = KC.mission.comms.node;
            if (node && node.reminder === true) return null;  // a quick reminder, not a talk
            const who = String(info.level).split(" + ")[0];
            return { key: `talk|${who}`, file: "fan_comms", label: `Crew Comms, ${info.name.slice(12)}`, first: info.firstClear === true };
        }
        if (this.KEY_SETS[id]) {
            const m = this.KEY_SETS[id];
            const mp = KC.state.missionParams || {};
            const sequence = info.level === "sequence";      // Sequence mode has no length
            if (result !== "finished" || !(info.keys > 0) || acc < this.MIN_ACCURACY) return null;
            if (!sequence && !(mp.lengthMode >= 1)) return null;
            return { key: `${id}|${info.keySet}${sequence ? "|sequence" : ""}`, file: m.file,
                label: `${m.name}${sequence ? " Sequence" : ""}, ${info.keySet}`, first: true };
        }
        if (this.LEVELS[id]) {
            const m = this.LEVELS[id];
            // An engine level is cleared the first time it is fully tuned.
            const clear = m.finish ? result === "finished" : (won || (id === "D02-ENGINE" && info.firstClear === true));
            if (!clear) return null;
            return { key: `${id}|${info.level}`, file: m.file, label: `${m.name}, ${this._levelName(id, info.level)}`,
                first: m.finish ? !this._finishedBefore(id, info.level) : info.firstClear === true };
        }
        if (/^D05-(ST-|CORE$|SAFARI-EXAM$)/.test(id) && won) {
            const s = KC.mission.safari;
            const levelKey = s._clearKey(info.level);         // Office and Comms: one clear for each platform
            const exam = id === "D05-SAFARI-EXAM";
            return { key: `${id}|${levelKey}`, file: "fan_safari", label: exam ? "Shortcut Safari" : `${s._title()}, ${s.level.name}`,
                first: info.firstClear === true };
        }
        return null;
    },

    // Acoustic Analysis keeps its best score for each level; it is saved after pay().
    _finishedBefore: function(id, level) {
        const rec = (KC.state.profile.mission_records || {})[id] || {};
        return (rec.best_first_try || {})[`level_${level}`] !== undefined;
    },

    _levelName: function(id, level) {
        const numbered = (list) => { const L = list.find(x => x.id === level); return L ? `Level ${L.n}, ${L.name}` : String(level); };
        if (id === "D03-SHIFT") return numbered(GAME_DATA.shift.levels);
        if (id === "D04-INTERCEPT") return numbered(GAME_DATA.intercept.levels);
        if (id === "D00-TYPETEST") return numbered(GAME_DATA.typetest.levels);
        if (id === "D02-ENGINE") {
            const [mode, n] = String(level).split(" ");
            return `${GAME_DATA.engine_modes[mode]}, Level ${n}`;
        }
        return `Level ${level}`;
    },

    // From KC.economy.pay, at the end of every run.
    consider: function(info, result, acc) {
        this.stop();
        const p = KC.state.profile;
        const a = p ? this.award(info, result, acc) : null;
        if (!a) return;
        const before = (p.fanfares = p.fanfares || {})[a.key];
        if (before === "played") return;
        // "First clear" is said once, and never for a level cleared before fanfares existed.
        a.line = (a.first && before !== "said") ? `First clear, ${a.label}.` : "";
        a.audio = new Audio(`audio/music/${a.file}.mp3`);
        a.audio.preload = "auto";
        a.ready = new Promise(done => {
            a.audio.addEventListener("canplay", () => done(true), { once: true });
            a.audio.addEventListener("error", () => done(false), { once: true });
        });
        a.audio.load();
        this._pending = a;
    },

    // From KC.core.announce. True: the results wait, and are announced from here.
    hold: function(text) {
        const a = this._pending;
        if (!a || !this.RESULTS.test(text || "")) return false;
        this._pending = null;
        a.text = text;
        this._now = a;
        // A file that is still loading gets a moment; no file means no wait.
        Promise.race([a.ready, new Promise(done => setTimeout(() => done(false), this.LOAD_MS))]).then(ok => {
            if (this._now !== a) return;
            if (ok) this._play(a);
            else this._results(a);
        });
        return true;
    },

    _play: function(a) {
        const line = a.line || `${a.label}, cleared.`;
        a.line = a.line ? line : "";
        a.spoken = true;
        KC.core.announce(line);
        this._mark(a, "said");
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(true);
        a.timer = setTimeout(() => {
            if (this._now !== a) return;
            a.audio.volume = this.VOLUME;
            a.audio.addEventListener("ended", () => this._results(a), { once: true });
            a.timer = setTimeout(() => this._results(a), a.boss ? this.MAX_BOSS_MS : this.MAX_MS);
            a.audio.play().then(() => this._mark(a, "played")).catch(() => this._results(a));
        }, this.LINE_MS);
    },

    _mark: function(a, how) {
        const p = KC.state.profile;
        if (!p || !p.fanfares || p.fanfares[a.key] === "played") return;
        p.fanfares[a.key] = how;
        KC.core.saveProgress();
    },

    // The fanfare is over, skipped or missing: read the results.
    _results: function(a) {
        if (this._now !== a) return;
        this.stop();
        const lead = (a.line && !a.spoken) ? `${a.line} ` : "";
        if (lead) this._mark(a, "said");
        KC.core.announce(lead + a.text);
    },

    stop: function() {
        this._pending = null;
        const a = this._now;
        if (!a) return;
        this._now = null;
        clearTimeout(a.timer);
        this._fade(a.audio);
        if (a.spoken && KC.bgm && KC.bgm.duck) KC.bgm.duck(false);
    },

    _fade: function(audio) {
        if (audio.paused) return;
        const step = audio.volume / 8;
        const t = setInterval(() => {
            audio.volume = Math.max(0, audio.volume - step);
            if (audio.volume < 0.01) { clearInterval(t); audio.pause(); }
        }, 40);
    },

    // Runs before the game's own key handling.
    key: function(e) {
        const a = this._now;
        if (!a) return;
        if (KC.state.status === "PAUSED") {                   // Escape leaves; other keys belong to the pause
            if (e.key === "Escape") this.stop();
            return;
        }
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (!e.repeat) this._results(a);
        } else if (["Escape", "ArrowUp", "ArrowDown"].includes(e.key)) {
            this.stop();                                      // leaving, or reading line by line
        }
    }
};

window.addEventListener("keydown", (e) => KC.fanfare.key(e), true);
