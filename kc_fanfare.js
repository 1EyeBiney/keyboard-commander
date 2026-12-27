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
 * line is spoken and the fanfare opens loud. After a few seconds, or at any results
 * key, it drops to the player's music level and the results are read over it. The
 * song plays to its end and the mission's music comes back (Brian, 2026-12-19).
 * Enter or Space during the loud opening only lowers it. After that Enter and
 * Escape leave the results as usual, and the fanfare fades out.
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
    OPEN_MS: 5000,        // the loud opening, before the results are read over it
    OPEN_BOSS_MS: 8000,
    FADE_MS: 400,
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
        // v3.208.0: the crew talk fanfare, until TerraByte has his own.
        "D00-COMPOST":   { file: "fan_comms",     name: "The Compost Run" },
        "D02-ALARMS":    { file: "fan_comms",     name: "False Alarms" },
        // v3.210.0: a rescue; the crew talk fanfare, until they have their own.
        "AWAY-LEFT": { file: "fan_comms", name: "The Left Turn" },
        "AWAY-MUG": { file: "fan_comms", name: "The Lost Mug" },
        "AWAY-FINE": { file: "fan_comms", name: "The Fine Print" },
        "AWAY-ORDER": { file: "fan_comms", name: "Order Up" },
        "AWAY-CROSSING": { file: "fan_comms", name: "The Crossing" },
        "AWAY-HOLD": { file: "fan_comms", name: "On Hold" },
        "AWAY-NIGHT": { file: "fan_comms", name: "The Night Shift" },
        "AWAY-MINE": { file: "fan_comms", name: "The Quiet Mine" },
        "AWAY-QUIET": { file: "fan_comms", name: "The Quiet One" },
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
            a.audio.volume = a.low ? this._bed() : this.VOLUME;
            a.audio.addEventListener("ended", () => this._ended(a), { once: true });
            if (!a.low) a.timer = setTimeout(() => this._lower(a, true), a.boss ? this.OPEN_BOSS_MS : this.OPEN_MS);
            a.audio.play().then(() => this._mark(a, "played")).catch(() => this._ended(a));
        }, this.LINE_MS);
    },

    // The level of the player's own music, so speech stays on top. 0 when music is off.
    _bed: function() {
        return KC.bgm ? KC.bgm.volumeStages[KC.bgm.currentVolumeIndex] : 0.1;
    },

    // End of the loud opening: the song carries on quietly. read: say the results too.
    _lower: function(a, read) {
        if (this._now !== a || a.low) return;
        a.low = true;
        if (a.audio.paused) {                                 // a key during the spoken line: it starts quietly
            if (read) KC.core.announce(a.text);
            return;
        }
        clearTimeout(a.timer);
        this._fade(a.audio, this._bed());
        if (read) a.timer = setTimeout(() => { if (this._now === a) KC.core.announce(a.text); }, this.FADE_MS);
    },

    // Played to its end: the mission's music comes back. A very short one still has results to read.
    _ended: function(a) {
        if (this._now !== a) return;
        if (a.low) this.stop(); else this._results(a);
    },

    // From KC.bgm: the player changed the music volume, or other music is starting.
    musicVolume: function() {
        const a = this._now;
        if (a && a.low) { clearInterval(a.audio._fader); a.audio.volume = this._bed(); }
    },
    musicStarts: function() {
        const a = this._now;
        if (!a || !a.spoken) return;
        a.spoken = false;                                     // the new song fades itself in
        KC.bgm.ducked = false;
        this.stop();
    },

    _mark: function(a, how) {
        const p = KC.state.profile;
        if (!p || !p.fanfares || p.fanfares[a.key] === "played") return;
        p.fanfares[a.key] = how;
        KC.core.saveProgress();
    },

    // No music to wait for, or none left: read the results.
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

    // Fade to a level; 0 also stops it.
    _fade: function(audio, to = 0) {
        clearInterval(audio._fader);
        if (audio.paused) return;
        const from = audio.volume, steps = this.FADE_MS / 40;
        let n = 0;
        audio._fader = setInterval(() => {
            n += 1;
            audio.volume = Math.max(0, Math.min(1, from + (to - from) * n / steps));
            if (n >= steps) { clearInterval(audio._fader); if (to === 0 && !this._holds(audio)) audio.pause(); }
        }, 40);
    },
    _holds: function(audio) { return !!this._now && this._now.audio === audio; },   // music is off: it plays on silently

    // Runs before the game's own key handling.
    key: function(e) {
        const a = this._now;
        if (!a) return;
        if (KC.state.status === "PAUSED") {                   // Escape leaves; other keys belong to the pause
            if (e.key === "Escape") this.stop();
            return;
        }
        const enter = e.key === "Enter" || e.key === " ";
        if (enter && !a.low) {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (e.repeat) return;
            if (a.spoken) this._lower(a, true); else this._results(a);
        } else if (e.key === "Escape" || e.key === "Enter") {
            this.stop();                                      // leaving the results
        } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            if (!a.spoken) this.stop();                       // the file was still loading
            else if (!a.low) this._lower(a, false);
            else if (!a.audio.paused) clearTimeout(a.timer);  // reading line by line: no summary on top
        }
    }
};

window.addEventListener("keydown", (e) => KC.fanfare.key(e), true);
