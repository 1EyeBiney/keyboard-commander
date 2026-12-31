/* mission_intercept.js - v0.1.0 (game v3.95.0)
 *
 * "Interception" — the Tactical Deck (Deck 4) mission that teaches the
 * symbol keys. Sits in the Arcade for testing.
 * Plan: docs/missions/interception_plan.md (Brian approved all 7, 2026-12-11).
 *
 * Story  : The Chrome Armada sends shiny "smart upgrade" drones ahead of its
 *          fleet. One that reaches the ship docks and installs an upgrade
 *          that switches a bit more of the crew off. Snippy, a twelve-thruster
 *          tactical vessel and NOT a teaching ship, fires the galley's alphabet
 *          soup from her noodle cannons: you type, she fires. Splatted letters
 *          cover a drone's screen. Not deleted, overwritten (Chatbot
 *          Chronicles season 2, episode 2).
 * Play   : one drone at a time, straight ahead (v3.157.0, Brian: two at
 *          once was confusing). Each carries a target: type it to splat it.
 *          Level 1 plain punctuation, Level 2 Shift symbols, Level 3 short
 *          words with a symbol (only the symbols are judged; letter slips go
 *          through silently).
 * Time   : a drone's approach clock runs only after its target has been
 *          spoken, and the wave starts with the player's first key. A drone
 *          that arrives docks: one upgrade. Five upgrades end the wave.
 *          Practice: drones never dock.
 * Sounds : whoosh on arrival, a quiet hum that grows as it nears,
 *          soft beeps in its last 3 seconds, splat and clank on a hit, a soft
 *          plop on a miss. All well under speech. Nothing needs a sound.
 * Keys   : Space radar sweep, Tab key place, Shift+Tab
 *          or Up Arrow repeats its target, Down Arrow status, Backspace drops
 *          a Level 3 lock, Escape to the setup. Slash is a target, never a
 *          repeat key.
 *
 * Setup screen (INTERCEPT_SETUP) lives at the end of this file on KC.hub.
 *
 * Sentinel Compliance:
 *   S1 — strict === checks on state and keys.
 *   S2 — async steps capture `dictationId` and abort on token drift.
 *   S3 — stop() clears timeouts, intervals, hums and audio.
 *   S4 — `if (e.repeat) return;` is the first gate in handleInput.
 *   S6 — exit path: stop() -> stopIntro -> stopActiveAudio -> flush -> enterHub.
 *   S7 — feedback uses KC.core.announce; no native modals.
 */

window.KC = window.KC || {};
KC.handlers = KC.handlers || {};
KC.mission  = KC.mission  || {};
window.GAME_DATA = window.GAME_DATA || {};

/* =========================================================================
 *  1. GAME DATA
 * ========================================================================= */
GAME_DATA.intercept = {
    levels: [
        { id: "punct", n: 1, name: "Warning shots", detail: "plain punctuation, no Shift" },
        { id: "shift", n: 2, name: "Shift fire", detail: "Shift symbols on the number row and beyond" },
        { id: "words", n: 3, name: "Overwrite", detail: "short words with a symbol, only the symbols are judged" }
    ],
    speeds: [
        { id: "slow",     name: "Slow, 12 seconds per drone", ms: 12000 },
        { id: "normal",   name: "Normal, 9 seconds per drone", ms: 9000 },
        { id: "fast",     name: "Fast, 6 seconds per drone", ms: 6000 },
        { id: "practice", name: "Practice, drones never get through", ms: 0 }
    ],
    waveSizes: [10, 20, 30],
    voiceModes: [
        { id: "belle",  name: "Belle" },
        { id: "amelia", name: "Amelia" },
        { id: "reader", name: "Screen reader" }
    ],

    // Every symbol: spoken name, recorded clip base (Amelia _am / Belle _snu),
    // and where the key is on a US keyboard (5 words or fewer).
    symbols: {
        ";":  { name: "semicolon",         am: "sym_semi_colonr_am",        snu: "sym_semi_colon_snu",        place: "right pinky, home row" },
        "'":  { name: "single quote",      am: "sym_single_quote_am",       snu: "sym_single_quote_snu",      place: "right of semicolon" },
        ",":  { name: "comma",             am: "sym_comma_am",              snu: "sym_comma_snu",             place: "below K" },
        ".":  { name: "period",            am: "sym_period_am",             snu: "sym_period_snu",            place: "below L" },
        "/":  { name: "slash",             am: "sym_forward_slash_am",      snu: "sym_forward_slash_snu",     place: "below semicolon" },
        "-":  { name: "dash",              am: "sym_dash_am",               snu: "sym_dash_snu",              place: "right of zero" },
        "=":  { name: "equals",            am: "sym_equals_am",             snu: "sym_equals_snu",            place: "right of dash" },
        "[":  { name: "open bracket",      am: "sym_open_bracket_am",       snu: "sym_open_bracket_snu",      place: "right of P" },
        "]":  { name: "close bracket",     am: "sym_closed_bracket_am",     snu: "sym_closed_bracket_snu",    place: "right of open bracket" },
        "\\": { name: "backslash",         am: "sym_backslash_am",          snu: "sym_backslash_snu",                        place: "above Enter" },
        "`":  { name: "back tick",         am: "sym_back_tic_am",           snu: "sym_back_tic_snu",                        place: "left of 1" },
        "!":  { name: "exclamation point", am: "sym_exclamation_point_am",  snu: "sym_exclamation_point_snu", place: "Shift and 1" },
        "@":  { name: "at sign",           am: "sym_at_symbol_am",          snu: "sym_at_symbol_snu",         place: "Shift and 2" },
        "#":  { name: "hash",              am: "sym_hash_am",               snu: "sym_hash_snu",              place: "Shift and 3" },
        "$":  { name: "dollar sign",       am: "sym_dollar_sign_am",        snu: "sym_dollar_sign_snu",       place: "Shift and 4" },
        "%":  { name: "percent",           am: "sym_percent_am",            snu: "sym_percent_snu",           place: "Shift and 5" },
        "^":  { name: "caret",             am: "sym_carat_am",              snu: "sym_carat_snu",             place: "Shift and 6" },
        "&":  { name: "ampersand",         am: "sym_ampersand_am",          snu: "sym_ampersand_snu",         place: "Shift and 7" },
        "*":  { name: "asterisk",          am: "sym_asterisk_am",           snu: "sym_asterisk_snu",          place: "Shift and 8" },
        "(":  { name: "open parenthesis",  am: "sym_open_parenthesis_am",   snu: "sym_open_parenthesis_snu",  place: "Shift and 9" },
        ")":  { name: "close parenthesis", am: "sym_closed_parenthesis_am", snu: "sym_closed_parenthesis_snu", place: "Shift and 0" },
        "_":  { name: "underscore",        am: "sym_Underscore_am",         snu: "sym_underscore_snu",        place: "Shift and dash" },
        "+":  { name: "plus",              am: "sym_plus_am",               snu: "sym_plus_snu",              place: "Shift and equals" },
        ":":  { name: "colon",             am: "sym_colonr_am",             snu: "sym_colon_snu",             place: "Shift and semicolon" },
        "\"": { name: "double quote",      am: "sym_double_quote_am",       snu: "sym_double_quote_snu",      place: "Shift and single quote" },
        "<":  { name: "less than",         am: "sym_less_than_am",          snu: "sym_less_than_snu",         place: "Shift and comma" },
        ">":  { name: "greater than",      am: "sym_greater_than_am",       snu: "sym_greater_than_snu",      place: "Shift and period" },
        "?":  { name: "question mark",     am: "sym_question_mark_am",      snu: "sym_question_mark_snu",     place: "Shift and slash" },
        "{":  { name: "open brace",        am: "sym_open_brace_am",         snu: "sym_open_brace_snu",        place: "Shift and open bracket" },
        "}":  { name: "close brace",       am: "sym_closed_brace_am",       snu: "sym_closed_brace_snu",      place: "Shift and close bracket" },
        "|":  { name: "vertical bar",      am: "sym_pipe_am",               snu: "sym_pipe_snu",                        place: "Shift and backslash" },
        "~":  { name: "tilde",             am: "sym_tilde_am",              snu: "sym_tilde_snu",                        place: "Shift and back tick" }
    },

    // Pools grow through a wave: the first keys are the easiest to find.
    pools: {
        punct: [";", ",", ".", "/", "'", "-", "=", "[", "]", "\\", "`"],
        shift: ["!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "?", ":", "\"", "<", ">", "_", "+", "{", "}", "|", "~"]
    },
    poolStart: { punct: 5, shift: 5 },

    // Level 3: 2 to 5 characters, easy words, at least one symbol, no spaces.
    words: [
        "bye!", "no!", "go!", "ha!", "yes!", "wow!", "ugh!", "eek!", "oops!", "hi!",
        "nope.", "no.", "bye.", "nah.", "done.",
        "why?", "who?", "huh?", "ok?", "what?",
        ":)", ";)", ":(", "<3", "#1", "$5", "50%", "a+", "(no)", "(ha)",
        "@me", "*pop*", "no:(", "go-go", "x=0"
    ]
};

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.intercept
 * ========================================================================= */
KC.handlers.intercept = {
    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (first gate). A held key never fires twice.
        if (e.repeat) { if (e.key === "Tab" || (typeof e.key === "string" && e.key.length === 1)) e.preventDefault(); return; }
        KC.mission.intercept.onKey(e);
    },
    endMission: function() {
        KC.mission.intercept.exitToHub();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.intercept
 * ========================================================================= */
KC.mission.intercept = {
    id: "D04-INTERCEPT",

    /* -------- runtime fields -------- */
    isActive:    false,
    state:       "IDLE",      // IDLE | WAVE | FINISHING | COMPLETE | EXITING
    dictationId: null,
    timeouts:    [],
    tickTimer:   null,

    MAX_UPGRADES: 5,
    TICK_MS:      50,
    WARN_MS:      3000,       // beeps in a drone's last 3 seconds
    READY_IDLE_MS: 15000,     // reminder before the first key
    RECENT_MAX:   50,
    REWARD_FIRST_CLEAR: 20,
    LANES: [
        { id: "centre", name: "Centre", pan: 0, hz: 131 }     // one lane since v3.157.0
    ],

    // Background sounds sit well under speech (Shift Change lesson, v3.87.0).
    VOL_HUM_MIN:  0.004,
    VOL_HUM_MAX:  0.018,
    VOL_BEEP:     0.035,
    VOL_FLYBY:    0.12,
    VOL_SPLAT:    0.45,
    VOL_CLANK:    0.22,
    VOL_PLOP:     0.10,
    VOL_DOCK:     0.16,
    VOL_JINGLE:   0.05,
    VOL_ALARM:    0.06,
    VOL_ARM:      0.10,
    VOL_RISER:    0.12,
    VOL_END:      0.30,
    VOL_VOICE:    1.0,
    SFX_DIR:      "audio/mg_intercept/",
    SFX: ["ic_splat1", "ic_splat2", "ic_clank1", "ic_clank2", "ic_clank3", "ic_flyby1", "ic_flyby2", "ic_flyby3",
          "ic_dock", "ic_arm", "ic_alarm", "ic_riser", "ic_scratch", "ic_clear", "ic_sn_win"],
    VO_SNIPPY: ["ic_open_first_sn", "ic_open_sn", "ic_idle_sn", "ic_up1_sn", "ic_up2_sn", "ic_up3_sn", "ic_up4_sn",
          "ic_end_optimised_sn", "ic_end_clean_sn", "ic_end_clear_sn", "ic_end_practice_sn"],

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */
    init: function(cfg) {
        this.stop();                                          // S3
        this.isActive = true;
        this.cfg = Object.assign({ level: "punct", speed: "normal", wave: 20, voice: "belle" }, cfg || {});
        this.lanes = this.LANES;
        this.lastKeyAt = 0;
        const d = GAME_DATA.intercept;
        this.level = d.levels.find(l => l.id === this.cfg.level) || d.levels[0];
        this.speed = d.speeds.find(s => s.id === this.cfg.speed) || d.speeds[1];
        this.practice = this.speed.ms === 0;
        this.drones = [];
        this.nextId = 1;
        this.spawned = 0;
        this.splats = 0;
        this.upgrades = 0;
        this.started = false;       // the wave runs from the first key typed
        this.activeMs = 0;
        this.lastSpawnMs = -1e9;
        this.goneMs = -1e9;
        this.lastTick = 0;
        this.lockId = null;         // Level 3: the drone being typed
        this.recent = [];
        this.sayQ = [];             // spoken announcements, one at a time
        this.busyUntil = 0;
        this.startedAt = 0;
        this.readyIdleAt = 0;
        // Stats
        this.symFirst = 0;          // symbols right first time
        this.symTotal = 0;          // symbols needed
        this.misses = 0;
        this.typos = 0;
        this.streak = 0;
        this.bestStreak = 0;
        this.times = [];            // seconds from announcement to splat
        this.missMap = {};          // symbol -> misses
        this.resultLines = null;
        this.resultIndex = 0;
        this.state = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = "Interception";
    },

    start: function() {
        if (!this.isActive) return;
        if (KC.input && KC.input.flush) KC.input.flush();
        this.preload();
        const tok = this._newToken();
        this.state = "WAVE";
        const rec = this._getRecord();
        const first = rec.history.length === 0;
        const open = first
            ? "Snippy: Red alert! Chrome Armada drones incoming. I am a tactical vessel, and today I prove it. Type each drone's symbol and I fire the noodle cannons. Space sweeps the radar, Tab tells you where a key is. The wave starts with your first key."
            : "Snippy: Drones incoming. Noodle cannons loaded. The wave starts with your first key.";
        this._sfx("ic_alarm", this.VOL_ALARM);
        this._sfx("ic_arm", this.VOL_ARM);
        this._speakItems([{ clip: this._voClip(first ? "ic_open_first_sn" : "ic_open_sn"), text: open }], 0, null, true);
        this._spawn();                                         // spoken after the opening; waits for the first key
        this._render();
        this.readyIdleAt = performance.now() + this._estMs(open) + this.READY_IDLE_MS;
        this.lastTick = performance.now();
        this.tickTimer = setInterval(() => this._tick(), this.TICK_MS);
        return tok;
    },

    stop: function() {
        this.state = "EXITING";
        this.dictationId = null;
        if (Array.isArray(this.timeouts)) this.timeouts.forEach(clearTimeout);
        this.timeouts = [];
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        (this.drones || []).forEach(dr => this._humOff(dr));
        this.drones = [];
        this._clipStop();
        this.sayQ = [];
        this.isActive = false;
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        this.state = "IDLE";
    },

    exitToHub: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();          // S6 step 1
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();    // S6 step 2
        if (KC.input && KC.input.flush)           KC.input.flush();              // S6 step 3
        if (KC.hub && KC.hub.enterHub)            KC.hub.enterHub();             // S6 step 4
    },

    replayFromResults: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush)           KC.input.flush();
        if (KC.hub && KC.hub.enterInterceptSetup) KC.hub.enterInterceptSetup(true);
    },

    /* ====================================================================
     *  Targets
     * ==================================================================== */
    sym: function(ch) { return GAME_DATA.intercept.symbols[ch] || null; },
    _isSym: function(ch) { return !!this.sym(ch); },
    _pick: function(list) { return list[Math.floor(Math.random() * list.length)]; },

    // The pool grows by thirds of the wave: easy keys first.
    _pool: function() {
        const d = GAME_DATA.intercept;
        if (this.level.id === "words") return d.words;
        const all = d.pools[this.level.id];
        const third = Math.max(1, Math.ceil(this.cfg.wave / 3));
        const step = Math.floor(this.spawned / third);
        const n = Math.min(all.length, d.poolStart[this.level.id] + step * Math.ceil((all.length - d.poolStart[this.level.id]) / 2));
        return all.slice(0, n);
    },

    _firstKey: function(t) { return t[0].toLowerCase(); },

    _makeTarget: function() {
        const pool = this._pool();
        const busy = this.drones.map(dr => this._firstKey(dr.target));
        let t = null;
        for (let i = 0; i < 30; i++) {
            const c = this._pick(pool);
            if (busy.indexOf(this._firstKey(c)) !== -1) continue;
            t = c;
            if (this.recent.indexOf(c) === -1) break;
        }
        if (!t) t = pool.find(c => busy.indexOf(this._firstKey(c)) === -1) || pool[0];
        this.recent.push(t);
        if (this.recent.length > Math.min(6, Math.floor(pool.length / 2))) this.recent.shift();
        return t;
    },

    // "bye, exclamation point" / "colon, close parenthesis" / "at sign".
    speechFor: function(t) {
        return this._parts(t).map(p => {
            const s = this.sym(p);
            if (s) return s.name;
            return (p.length === 1 && /[a-z]/i.test(p)) ? p.toUpperCase() : p;
        }).join(", ");
    },

    _maxAtOnce: function() { return 1; },

    /* ====================================================================
     *  Drones
     * ==================================================================== */
    _spawn: function() {
        const free = this.lanes.filter(l => !this.drones.some(dr => dr.lane.id === l.id));
        if (!free.length) return;
        const lane = this._pick(free);
        const dr = {
            id: this.nextId++, lane: lane, target: this._makeTarget(), pos: 0,
            t: 0, announced: false, announcedAt: 0, clockAt: 0, misses: 0, missed: false,
            hinted: false, beepAt: 0, hum: null
        };
        this.drones.push(dr);
        this.spawned += 1;
        this.lastSpawnMs = this.activeMs;
        dr.symCount = dr.target.split("").filter(ch => this._isSym(ch)).length;
        this.symTotal += dr.symCount;
        this._sfx(this._pick(["ic_flyby1", "ic_flyby2", "ic_flyby3"]), this.VOL_FLYBY, lane.pan);
        this._humOn(dr);
        if (this.spawned === this.cfg.wave && this.cfg.wave > 1) this._sfx("ic_riser", this.VOL_RISER);
        this._queueTarget(dr);
        this._render();
    },

    _nearest: function() {
        if (!this.drones.length) return null;
        return this.drones.slice().sort((a, b) => this._left(a) - this._left(b))[0];
    },

    // Milliseconds before a drone docks (unspoken drones count as far away).
    _left: function(dr) {
        if (this.practice) return dr.announced ? 1e6 + dr.id : 2e6 + dr.id;
        return dr.announced ? this.speed.ms - dr.t : this.speed.ms + 1e5 + dr.id;
    },

    _distWord: function(dr) {
        if (this.practice || !dr.announced) return "";
        const f = dr.t / this.speed.ms;
        return f >= 0.67 ? ", close" : (f >= 0.34 ? ", closing in" : ", far");
    },

    _tick: function() {
        const now = performance.now();
        const dt = this.lastTick ? Math.min(250, now - this.lastTick) : 0;
        this.lastTick = now;
        if (this.state !== "WAVE") return;
        const paused = !(KC.state && KC.state.status === "ACTIVE_TYPING");
        if (paused) { this.drones.forEach(dr => this._humLevel(dr, 0)); return; }
        this._pumpSay();
        if (!this.started) {
            if (this._clipBusy()) this.readyIdleAt = Math.max(this.readyIdleAt, now + this.READY_IDLE_MS);
            if (now >= this.readyIdleAt && now >= this.busyUntil) {
                this.readyIdleAt = now + this.READY_IDLE_MS;
                const dr = this.drones[0];
                if (dr && this._voClip("ic_idle_sn")) this._speakItems([{ clip: "ic_idle_sn", text: "Any time, Cadet. Type it, and I fire", gap: 0.15 }].concat(this._targetItems(dr)), dr.lane.pan, null, true, dr);
                else if (dr) this._sayNow(`Type ${this.speechFor(dr.target)} to fire.`, dr.lane.pan, true);
            }
            this.drones.forEach(dr => this._humLevel(dr, 0.1));
            return;
        }
        this.activeMs += dt;
        // Drones approach, beep near the end, and dock.
        for (const dr of this.drones.slice()) {
            // v3.98.0: a drone closes in only once its prompt has been fully spoken.
            if (!dr.announced || !dr.clockAt || now < dr.clockAt) { this._humLevel(dr, dr.announced ? 0.05 : 0); continue; }
            if (this.practice) { this._humLevel(dr, 0.3); continue; }
            dr.t += dt;
            const f = Math.min(1, dr.t / this.speed.ms);
            this._humLevel(dr, f);
            const leftMs = this.speed.ms - dr.t;
            if (leftMs <= this.WARN_MS && leftMs > 0) {
                const gap = 180 + 520 * (leftMs / this.WARN_MS);
                if (now - dr.beepAt >= gap) { dr.beepAt = now; this._beep(dr.lane.pan); }
            }
            // v3.157.0: a drone never docks under your fingers, mid-word.
            if (dr.t >= this.speed.ms && this.lockId === dr.id && now - this.lastKeyAt < 1500) { dr.t = this.speed.ms - 1; continue; }
            if (dr.t >= this.speed.ms) { this._dock(dr); if (this.state !== "WAVE") return; }
        }
        // New drones: up to the level's limit, at a steady pace.
        const gap = this.practice ? 1500 : Math.max(1500, this.speed.ms * 0.5);
        const due = this.drones.length === 0 ? Math.min(gap, 1000) : gap;
        if (this.spawned < this.cfg.wave && this.drones.length < this._maxAtOnce() && this.activeMs - this.lastSpawnMs >= due && this.activeMs - this.goneMs >= 500) this._spawn();   // v3.157.0: half a second of air after each drone
        if (this.spawned >= this.cfg.wave && this.drones.length === 0) { this._finish("complete"); return; }
        if (Math.floor(this.activeMs / 500) !== Math.floor((this.activeMs - dt) / 500)) this._render();
    },

    _startWave: function() {
        if (this.started) return;
        this.started = true;
        this.startedAt = performance.now();
        this.activeMs = 0;
        this.lastSpawnMs = 0;
        // The first drone's clock starts now if its target has been spoken.
    },

    _removeDrone: function(dr) {
        this._humOff(dr);
        this.goneMs = this.activeMs;
        this.drones = this.drones.filter(x => x !== dr);
        this.sayQ = this.sayQ.filter(q => q.drone !== dr && q.about !== dr);
        if (this.lockId === dr.id) this.lockId = null;
    },

    _splat: function(dr) {
        const now = performance.now();
        this.splats += 1;
        if (!dr.missed) { this.streak += 1; this.bestStreak = Math.max(this.bestStreak, this.streak); }
        if (dr.announcedAt) this.times.push((now - dr.announcedAt) / 1000);
        this._sfx(this._pick(["ic_splat1", "ic_splat2"]), this.VOL_SPLAT, dr.lane.pan);
        this._sfx(this._pick(["ic_clank1", "ic_clank2", "ic_clank3"]), this.VOL_CLANK, dr.lane.pan);
        // A spoken target or hint for this drone is now out of date.
        if (this._clipDrone === dr || this._clipAbout === dr) this._clipStop();
        this._removeDrone(dr);
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();
    },

    _dock: function(dr) {
        if (this.level.id !== "words") KC.track.add(dr.target, { late: true, again: dr.missed });
        this.upgrades += 1;
        this.streak = 0;
        this._sfx("ic_dock", this.VOL_DOCK, dr.lane.pan);
        this._jingle(dr.lane.pan);
        if (this._clipDrone === dr || this._clipAbout === dr) this._clipStop();
        this._removeDrone(dr);
        if (this.upgrades >= this.MAX_UPGRADES) { this._finish("optimised"); return; }
        this._queueItems([{ clip: this._voClip(`ic_up${this.upgrades}_sn`), text: `Upgrade ${this.upgrades} of ${this.MAX_UPGRADES}` }]);
        this._render();
    },

    /* ====================================================================
     *  Keys
     * ==================================================================== */
    onKey: function(e) {
        const k = e.key;
        if (k === "Tab") {
            e.preventDefault();
            if (this.state === "WAVE") { if (e.shiftKey) this.repeatTarget(); else this.whereIsKey(); }
            return;
        }
        if (k === "Escape") return;                           // ACTIVE_TYPING router

        if (this.state === "COMPLETE") {
            e.preventDefault();
            if (k === "Enter") this.replayFromResults();
            else if (k === "ArrowDown") this._reviewResults(1);
            else if (k === "ArrowUp") this._reviewResults(-1);
            return;
        }
        if (this.state !== "WAVE") {
            // v3.156.0: Enter or Down Arrow skips Snippy's closing line.
            if (this.state === "FINISHING" && !e.repeat && (k === "Enter" || k === "ArrowDown") && this._showReport) { e.preventDefault(); this._showReport(); return; }
            if (k === "Enter" || k === "Backspace" || (typeof k === "string" && k.length === 1)) e.preventDefault();
            return;
        }

        if (k === "ArrowDown") { e.preventDefault(); this._sayNow(this.status(), 0); return; }
        if (k === "ArrowUp")   { e.preventDefault(); this.repeatTarget(); return; }
        if (k === " ")         { e.preventDefault(); this.radar(); return; }
        if (k === "Enter")     { e.preventDefault(); return; }
        if (k === "Backspace") {
            e.preventDefault();
            if (this.lockId !== null) {
                const dr = this.drones.find(x => x.id === this.lockId);
                if (dr) dr.pos = 0;
                this.lockId = null;
                this._speakItems([this._vo("lock", "Lock released")], 0, null, true);
                this._render();
            }
            return;
        }
        if (typeof k !== "string" || k.length !== 1) return;
        e.preventDefault();                                   // the splat is the echo
        if (!this.started) {
            // v3.156.0: a key during Snippy's opening skips to the first
            // target, which nobody has heard yet, so it is not a miss.
            const d0 = this.drones[0];
            this._startWave();
            if (d0 && !d0.announced && !d0.heard) { this._clipStop(); this.busyUntil = 0; this._pumpSay(); return; }
        }
        this.lastKeyAt = performance.now();
        // v3.157.0 (Brian): a key with no drone about, or before the new
        // one has been named, belongs to the last drone. It counts for nothing.
        const cur = this.drones[0];
        if (!cur || (!cur.heard && (!cur.announced || performance.now() - cur.announcedAt < 250))) return;
        if (this.level.id === "words") this._keyWords(k);
        else this._keySymbol(k);
    },

    // Levels 1 and 2: one key splats the drone that carries it.
    _keySymbol: function(k) {
        const dr = this.drones.find(x => x.target === k);
        if (dr) {
            if (!dr.missed) this.symFirst += 1;
            KC.track.add(k, { right: true, again: dr.missed, ms: dr.announcedAt ? performance.now() - dr.announcedAt : 0 });
            this._splat(dr);
            return;
        }
        this._miss(this._nearest(), k);
    },

    // Level 3: the first character locks a drone; only symbols are judged.
    _keyWords: function(k) {
        let dr = this.lockId !== null ? this.drones.find(x => x.id === this.lockId) : null;
        if (!dr) {
            this.lockId = null;
            dr = this.drones.find(x => this._firstKey(x.target) === k.toLowerCase());
            if (!dr) {
                // A letter slip on a word that starts with a letter still locks on.
                const near = this._nearest();
                if (near && /[a-z0-9]/i.test(k) && /[a-z0-9]/i.test(near.target[0]) && this.drones.filter(x => /[a-z0-9]/i.test(x.target[0])).length === 1) {
                    dr = near;
                    this.typos += 1;
                    this.lockId = dr.id;
                    this._advance(dr);
                    return;
                }
                this._miss(near, k);
                return;
            }
            this.lockId = dr.id;
        }
        const want = dr.target[dr.pos];
        // v3.157.0 (Brian: "not registering what I was typing"). An extra or
        // missing letter used to leave the game and the player at different
        // places in the word, so the right symbol was refused.
        if (this._isSym(want) && /[a-z]/i.test(k)) {
            // A letter where a symbol goes: an extra letter, or the word again.
            this.typos += 1;
            dr.pos = k.toLowerCase() === this._firstKey(dr.target) ? 1 : dr.pos;
            this._sfx("ic_splat2", this.VOL_PLOP, 0, 0.6);
            this._render();
            return;
        }
        if (!this._isSym(want) && this._isSym(k)) {
            // The symbol, with a letter left out before it: go to the symbol.
            let i = dr.pos;
            while (i < dr.target.length && !this._isSym(dr.target[i])) i++;
            if (dr.target[i] === k) {
                this.typos += i - dr.pos;
                dr.pos = i;
                if (!dr.posMissed) this.symFirst += 1;
                KC.track.add(k, { right: true, again: dr.posMissed });
                dr.posMissed = false;
                this._advance(dr);
                return;
            }
        }
        if (this._isSym(want)) {
            if (k === want) {
                if (!dr.posMissed) this.symFirst += 1;
                KC.track.add(k, { right: true, again: dr.posMissed });
                dr.posMissed = false;
                this._advance(dr);
            } else {
                KC.track.add(want, { got: k, again: dr.posMissed });
                dr.posMissed = true;
                this._miss(dr, k);
            }
            return;
        }
        // A letter or number is wanted: any key moves on; a slip is a quiet typo.
        if (k.toLowerCase() !== want.toLowerCase()) this.typos += 1;
        KC.track.add(want.toLowerCase(), k.toLowerCase() === want.toLowerCase() ? { right: true } : { got: k.toLowerCase() });
        this._advance(dr);
    },

    _advance: function(dr) {
        dr.pos += 1;
        if (dr.pos >= dr.target.length) { this.lockId = null; this._splat(dr); return; }
        this._render();
    },

    // A wrong key: a soft plop. Two misses on the same drone: say where the key is.
    _miss: function(dr, k) {
        this.misses += 1;
        this.streak = 0;
        this._sfx("ic_splat2", this.VOL_PLOP, 0, 0.6);
        if (!dr) return;
        if (this.level.id !== "words") KC.track.add(dr.target, { got: k, again: dr.missed });
        dr.missed = true;
        dr.misses += 1;
        const want = this.level.id === "words" ? dr.target.split("").slice(dr.pos).find(ch => this._isSym(ch)) : dr.target;
        if (want) this.missMap[want] = (this.missMap[want] || 0) + 1;
        if (dr.misses === 2 && want && this.sym(want)) {
            const s = this.sym(want);
            // Queued, so it never talks over a target being spoken.
            this._queueItems(this._placeItems(s), dr);
        }
        this._render();
    },

    // Tab: where is the key for the nearest drone?
    whereIsKey: function() {
        const dr = this.lockId !== null ? this.drones.find(x => x.id === this.lockId) : this._nearest();
        if (!dr) { this._speakItems([this._vo("none", "No drones in range")], 0, null, true); return; }
        const want = this.level.id === "words" ? dr.target.split("").slice(dr.pos).find(ch => this._isSym(ch)) : dr.target;
        const s = want && this.sym(want);
        if (!s) { this._sayNow(`${this.speechFor(dr.target)}.`, dr.lane.pan); return; }
        dr.heard = true;
        this._speakItems(this._placeItems(s), dr.lane.pan, null, true, dr);
    },

    // Shift+Tab or Up Arrow: the nearest drone's target again (Level 3 also spells it).
    repeatTarget: function() {
        const dr = this.lockId !== null ? this.drones.find(x => x.id === this.lockId) : this._nearest();
        if (!dr) { this._speakItems([this._vo("none", "No drones in range")], 0, null, true); return; }
        if (!dr.announced) { this._announce(dr); return; }
        if (this.level.id === "words") {
            const items = this._targetItems(dr);
            items[items.length - 1].gap = 0.3;
            const spelled = dr.target.split("").map(ch => this._pieceItem(ch));
            this._speakItems(items.concat(spelled), dr.lane.pan, null, true, dr);
            return;
        }
        this._playTarget(dr, true);
    },

    // Space: every drone, nearest first.
    radar: function() {
        if (!this.drones.length) { this._speakItems([this._vo("clear", "Radar clear")], 0, null, true); return; }
        const list = this.drones.slice().sort((a, b) => this._left(a) - this._left(b));
        list.forEach(dr => { dr.heard = true; });
        if (this.cfg.voice !== "reader") {
            const items = [];
            list.forEach(dr => {
                items.push.apply(items, this._targetItems(dr));
                const w = this._distWord(dr).replace(", ", "");
                if (w) items.push(this._vo(w === "closing in" ? "closing" : w, w));
                items[items.length - 1].gap = 0.3;
            });
            this._speakItems(items, 0, null, true);
            return;
        }
        const lines = list.map(dr => `${this.speechFor(dr.target)}${this._distWord(dr)}.`);
        this._sayNow(lines.join(" "), 0, true);
    },

    status: function() {
        const left = this.cfg.wave - this.splats - this.upgrades;
        return `${this.splats} splatted, ${left} to go. ${this.upgrades} of ${this.MAX_UPGRADES} upgrades.`;
    },

    /* ====================================================================
     *  Speech. One thing at a time, never over a target. Each drone's
     *  target is spoken once when it arrives (queued behind any speech),
     *  and its approach clock starts only then. Clips play panned to the
     *  drone's lane; from the first item without a clip the rest goes to
     *  the screen reader.
     * ==================================================================== */
    _queueTarget: function(dr) { this.sayQ.push({ drone: dr }); this._pumpSay(); },
    // `about`: the drone a hint is for; it is dropped once that drone is gone.
    _queueItems: function(items, about) { this.sayQ.push({ items: items, about: about || null }); this._pumpSay(); },

    // v3.156.0: recorded lines. Clip ids are null in Screen reader mode or
    // when a clip is missing, and the screen reader says the text instead.
    _voClip: function(id) { return this.cfg.voice !== "reader" && this._buf[id] ? id : null; },
    _vo: function(key, text) { return { clip: this._voClip(`ic_${key}_${this.cfg.voice === "belle" ? "snu" : "am"}`), text: text }; },
    _placeKey: function(s) { return "place_" + s.place.toLowerCase().replace(/[^a-z0-9]+/g, "_"); },
    _placeItems: function(s) { return [{ clip: this._clipFor(s), text: s.name }, this._vo(this._placeKey(s), s.place)]; },
    _pieceItem: function(p) {
        const s = this.sym(p);
        return { clip: s ? this._clipFor(s) : this._partClip(p), text: s ? s.name : ((p.length === 1 && /[a-z]/i.test(p)) ? p.toUpperCase() : p) };
    },
    _targetItems: function(dr) { return this._parts(dr.target).map(p => this._pieceItem(p)); },

    _pumpSay: function() {
        if (!this.sayQ.length || performance.now() < this.busyUntil) return;
        if (this._clipBusy()) return;
        // v3.98.0 (Brian): the next prompt waits while you are typing a word.
        if (this.lockId !== null && performance.now() - this.lastKeyAt < 3000) return;
        const q = this.sayQ.shift();
        if (q.drone) this._announce(q.drone);
        else this._speakItems(q.items, 0, null, false, q.about);
    },

    _announce: function(dr) {
        if (this.drones.indexOf(dr) === -1) return;
        if (!dr.announced) { dr.announced = true; dr.announcedAt = performance.now(); }
        this._playTarget(dr, false);
    },

    // Speak a drone's target: clips where they exist, then the screen reader.
    _playTarget: function(dr, interrupt) {
        // v3.96.0 (Brian): words, letters and numbers have clips too, so a
        // Level 3 target is not half Belle and half screen reader.
        this._speakItems(this._targetItems(dr), dr.lane.pan, dr, interrupt);
    },

    // A target in spoken pieces: a word, a single digit, or a symbol.
    _parts: function(t) { return String(t).match(/[a-z]+|[0-9]|[^a-z0-9]/gi) || []; },

    // Clip ids for a word, letter or digit in the chosen voice. A word not
    // recorded in that voice uses the other voice's take before the reader.
    _partIds: function(p, v) {
        const w = p.toLowerCase();
        const sfx = v === "belle" ? "snu" : "am";
        if (/^[0-9]$/.test(w)) return { id: `num_${w}_${sfx}`, path: `audio/numbers/num_${w}_${sfx}.mp3` };
        if (w.length === 1) { const a = v === "belle" ? "snu" : "ame"; return { id: `char_${w}_${a}`, path: `audio/alpha/char_${w}_${a}.mp3` }; }
        return { id: `iw_${w}_${sfx}`, path: `${this.SFX_DIR}vo/iw_${w}_${sfx}.mp3` };
    },

    _partClip: function(p) {
        const v = this.cfg.voice;
        if (v === "reader") return null;
        const own = this._partIds(p, v).id;
        if (this._buf[own]) return own;
        const other = this._partIds(p, v === "belle" ? "amelia" : "belle").id;
        return (p.length > 1 && this._buf[other]) ? other : own;
    },

    _clipFor: function(s) {
        const v = this.cfg.voice;
        if (v === "reader") return null;
        const id = (v === "belle" && s.snu) ? s.snu : s.am;
        return id;
    },

    // Spoken now, cutting anything in progress (player asked for it, or an
    // opening line). Announcements still waiting stay queued.
    _sayNow: function(text, pan, stale) {
        this._clipStop();
        this._say(text);
        this.busyUntil = performance.now() + this._estMs(text);
    },

    _estMs: function(text) { return 300 + 45 * String(text || "").length; },   // a brisk screen reader

    _speakItems: function(items, pan, dr, interrupt, about) {
        if (interrupt) this._clipStop();
        if (dr) this.sayQ = this.sayQ.filter(q => q.drone !== dr);   // being said now
        let i = 0;
        while (i < items.length && items[i].clip && this._buf[items[i].clip]) i++;
        const rest = items.slice(i).map(x => x.text).join(", ");
        const ctx = i > 0 ? this._ctx() : null;
        if (!ctx) {
            const text = items.map(x => x.text).join(", ").replace(/[.]$/, "") + ".";
            this._say(text);
            this.busyUntil = performance.now() + this._estMs(text);
            if (dr && !dr.clockAt) dr.clockAt = this.busyUntil;
            return;
        }
        if (ctx.state === "suspended" && ctx.resume) ctx.resume();
        const tok = ++this._clipTok;
        let t = ctx.currentTime + 0.03;
        this._clipSrc = [];
        items.slice(0, i).forEach(it => {
            const src = ctx.createBufferSource();
            src.buffer = this._buf[it.clip];
            const g = ctx.createGain();
            g.gain.value = this.VOL_VOICE;
            src.connect(g);
            const out = this._panNode(ctx, pan * 0.6);
            g.connect(out);
            src.start(t);
            t += src.buffer.duration + 0.04 + (it.gap || 0);
            this._clipSrc.push(src);
        });
        this._clipDrone = dr || null;
        this._clipAbout = about || null;
        const last = this._clipSrc[this._clipSrc.length - 1];
        last.onended = () => {
            if (this._clipTok !== tok) return;
            this._clipSrc = [];
            this._clipDrone = null;
            this._clipAbout = null;
            if (rest) { this._say(rest + "."); this.busyUntil = performance.now() + this._estMs(rest); }
            if (dr && !dr.clockAt) dr.clockAt = rest ? this.busyUntil : performance.now();
            this._pumpSay();
        };
    },

    _clipTok: 0,
    _clipSrc: [],
    _clipDrone: null,
    _clipAbout: null,
    _clipBusy: function() { return !!(this._clipSrc && this._clipSrc.length); },
    // v3.98.0 (Brian heard drones with no prompt): a target cut off before
    // it finished (by Space, Tab, a hint...) goes back to the front of the
    // queue and is said again in full; its clock has not started.
    _clipStop: function() {
        const dr = this._clipDrone;
        if (dr && !dr.clockAt && this.drones && this.drones.indexOf(dr) !== -1) {
            dr.announced = false;
            this.sayQ = [{ drone: dr }].concat(this.sayQ.filter(q => q.drone !== dr));
        }
        this._clipTok += 1;
        (this._clipSrc || []).forEach(s => { try { s.onended = null; s.stop(); } catch (err) { /* done */ } });
        this._clipSrc = [];
        this._clipDrone = null;
        this._clipAbout = null;
    },

    _say: function(text) {
        const lr = KC.els && KC.els.liveRegion;
        if (!KC.core || !KC.core.announce) return;
        if (lr && lr.innerText === text) {
            lr.innerText = "";
            setTimeout(() => KC.core.announce(text), 80);
            return;
        }
        KC.core.announce(text);
    },

    /* ====================================================================
     *  Sounds (Web Audio, so each can sit in its drone's lane)
     * ==================================================================== */
    _buf: {},

    _ctx: function() {
        if (KC.audio && KC.audio.ctx) return KC.audio.ctx;
        if (!this._actx) {
            const C = window.AudioContext || window.webkitAudioContext;
            if (!C) return null;
            this._actx = new C();
        }
        return this._actx;
    },

    _panNode: function(ctx, pan) {
        if (ctx.createStereoPanner) {
            const p = ctx.createStereoPanner();
            p.pan.value = Math.max(-1, Math.min(1, pan || 0));
            p.connect(ctx.destination);
            return p;
        }
        return ctx.destination;
    },

    // Every sound and every symbol clip, fetched and decoded once.
    preload: function() {
        const ctx = this._ctx();
        if (!ctx || typeof fetch !== "function") return;
        const load = (id, path) => {
            if (this._buf[id] !== undefined) return;
            this._buf[id] = null;
            fetch(path)
                .then(r => { if (!r.ok) throw new Error("missing"); return r.arrayBuffer(); })
                .then(b => new Promise((res, rej) => ctx.decodeAudioData(b, res, rej)))
                .then(buf => { this._buf[id] = buf; })
                .catch(() => { this._buf[id] = false; });
        };
        this.SFX.forEach(id => load(id, `${this.SFX_DIR}${id}.mp3`));
        const syms = GAME_DATA.intercept.symbols;
        Object.keys(syms).forEach(ch => {
            const s = syms[ch];
            if (s.am) load(s.am, `audio/symbols/${s.am}.mp3`);
            if (s.snu) load(s.snu, `audio/symbols/${s.snu}.mp3`);
        });
        // v3.96.0: Level 3 words, letters and digits in both voices.
        const parts = {};
        GAME_DATA.intercept.words.forEach(t => this._parts(t).forEach(p => { if (!this.sym(p)) { parts[p.toLowerCase()] = true; p.split("").forEach(c => { parts[c.toLowerCase()] = true; }); } }));
        Object.keys(parts).forEach(p => ["belle", "amelia"].forEach(v => { const x = this._partIds(p, v); load(x.id, x.path); }));
        // v3.156.0: Snippy's lines, key places, radar words.
        this.VO_SNIPPY.forEach(id => load(id, `${this.SFX_DIR}vo/${id}.mp3`));
        const vo = ["far", "closing", "close", "clear", "none", "lock"]
            .concat(Object.keys(syms).map(ch => this._placeKey(syms[ch])));
        vo.forEach(k => ["snu", "am"].forEach(v => load(`ic_${k}_${v}`, `${this.SFX_DIR}vo/ic_${k}_${v}.mp3`)));
    },

    _sfx: function(id, vol, pan, rate) {
        const ctx = this._ctx();
        const buf = this._buf[id];
        if (!ctx || !buf) return null;
        if (ctx.state === "suspended" && ctx.resume) ctx.resume();
        try {
            const src = ctx.createBufferSource();
            src.buffer = buf;
            if (rate) src.playbackRate.value = rate;
            const g = ctx.createGain();
            g.gain.value = (typeof vol === "number") ? vol : 0.5;
            src.connect(g);
            g.connect(this._panNode(ctx, pan || 0));
            src.start();
            return src;
        } catch (err) { return null; }
    },

    // A drone's engine hum: a soft filtered buzz in its lane.
    _humOn: function(dr) {
        const ctx = this._ctx();
        if (!ctx) return;
        try {
            const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
            o1.type = "sawtooth"; o2.type = "sawtooth";
            o1.frequency.value = dr.lane.hz; o2.frequency.value = dr.lane.hz * 1.007;
            const f = ctx.createBiquadFilter();
            f.type = "lowpass"; f.frequency.value = 500;
            const g = ctx.createGain();
            g.gain.value = 0;
            o1.connect(f); o2.connect(f); f.connect(g);
            g.connect(this._panNode(ctx, dr.lane.pan));
            o1.start(); o2.start();
            dr.hum = { o1: o1, o2: o2, g: g, f: f };
        } catch (err) { dr.hum = null; }
    },

    _humLevel: function(dr, frac) {
        if (!dr.hum) return;
        const ctx = this._ctx();
        const v = frac <= 0 ? 0 : this.VOL_HUM_MIN + (this.VOL_HUM_MAX - this.VOL_HUM_MIN) * frac;
        try {
            dr.hum.g.gain.setTargetAtTime(v, ctx.currentTime, 0.08);
            dr.hum.f.frequency.setTargetAtTime(400 + 600 * frac, ctx.currentTime, 0.1);
            const hz = dr.lane.hz * (1 + 0.25 * frac);
            dr.hum.o1.frequency.setTargetAtTime(hz, ctx.currentTime, 0.1);
            dr.hum.o2.frequency.setTargetAtTime(hz * 1.007, ctx.currentTime, 0.1);
        } catch (err) { /* gone */ }
    },

    _humOff: function(dr) {
        if (!dr || !dr.hum) return;
        try { dr.hum.o1.stop(); dr.hum.o2.stop(); dr.hum.g.disconnect(); } catch (err) { /* gone */ }
        dr.hum = null;
    },

    _tone: function(hz, start, dur, vol, pan, type) {
        const ctx = this._ctx();
        if (!ctx) return;
        try {
            const o = ctx.createOscillator();
            o.type = type || "sine";
            o.frequency.value = hz;
            const g = ctx.createGain();
            const t = ctx.currentTime + start;
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(vol, t + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
            o.connect(g);
            g.connect(this._panNode(ctx, pan || 0));
            o.start(t);
            o.stop(t + dur + 0.05);
        } catch (err) { /* no audio */ }
    },

    _beep: function(pan) { this._tone(880, 0, 0.07, this.VOL_BEEP, pan); },

    // The Armada's cheerful "upgrade installed" jingle (it is very pleased).
    _jingle: function(pan) {
        [784, 988, 1175, 1568].forEach((hz, i) => this._tone(hz, 0.35 + i * 0.09, 0.22, this.VOL_JINGLE, pan, "triangle"));
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */
    _finish: function(why) {
        if (this.state === "FINISHING" || this.state === "COMPLETE") return;
        const tok = this._newToken();
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this.drones.forEach(dr => this._humOff(dr));
        this.drones = [];
        this.sayQ = [];
        this._clipStop();
        this.state = "FINISHING";
        const acc = this.symTotal ? Math.floor(this.symFirst / Math.max(1, this.symFirst + this.misses) * 100) : 0;
        const avg = this.times.length ? this.times.reduce((a, b) => a + b, 0) / this.times.length : 0;
        const fast = this.times.length ? Math.min.apply(null, this.times) : 0;
        const rec = this._getRecord();
        const prev = rec.history.length ? rec.history[rec.history.length - 1] : null;
        const finished = (why === "complete");
        const clear = finished && !this.practice && this.upgrades < this.MAX_UPGRADES;
        const firstClear = clear && !rec.cleared[this.level.id];
        // v3.120.0: one payout rule (KC.economy). Ending the wave yourself pays nothing.
        const pay = KC.economy.pay({
            id: this.id, name: "Interception", level: this.level.id, keySet: this.speed && this.speed.id,
            keys: this.symFirst + this.misses, errors: this.misses, accuracy: acc,
            durationMs: this.startedAt ? performance.now() - this.startedAt : undefined,
            result: why === "ended" ? "left" : (why === "optimised" ? "failed" : (clear ? "cleared" : "finished")),
            firstClear: firstClear, missed: this.missMap
        });
        const blocks = pay.blocks;
        this._record({
            date: new Date().toISOString(), level: this.level.id, speed: this.speed.id,
            wave: this.cfg.wave, splats: this.splats, upgrades: this.upgrades, acc: acc,
            avg: Math.round(avg * 10) / 10, best: this.bestStreak, clear: clear
        }, clear);

        const whyText = {
            complete: "Wave complete.",
            ended: "You ended the wave.",
            optimised: "Five upgrades installed. Snippy has been optimised."
        }[why] || "Wave over.";
        const top = Object.keys(this.missMap).map(k => [k, this.missMap[k]]).sort((a, b) => b[1] - a[1]).slice(0, 3);
        const fmt = top.length ? top.map(([k, n]) => `${this.sym(k) ? this.sym(k).name : k} ${n} ${n === 1 ? "time" : "times"}`).join(", ") : "none";
        let verdict, endId = null;
        if (why === "optimised") { verdict = "I feel calm. Efficient. Upgraded. I hate it. Try a slower speed, or Practice."; endId = "ic_end_optimised_sn"; }
        else if (clear && this.upgrades === 0) { verdict = "Not one drone got through. Teaching ship? Ha."; endId = "ic_end_clean_sn"; }
        else if (clear) { verdict = "The Armada blinked first. A tactical vessel, as I keep telling everyone."; endId = "ic_end_clear_sn"; }
        else if (this.practice) { verdict = "Good practice. The real drones will not wait."; endId = "ic_end_practice_sn"; }
        else verdict = "We held. Mostly. One more wave?";

        this.resultLines = [
            `${whyText} Splatted ${this.splats} of ${this.cfg.wave} drones. Upgrades installed: ${this.upgrades} of ${this.MAX_UPGRADES}.`,
            `Symbol accuracy: ${acc} percent, ${this.symFirst} right first time, ${this.misses} ${this.misses === 1 ? "miss" : "misses"}.`
        ];
        if (this.level.id === "words") this.resultLines.push(`Small letter slips: ${this.typos}, not counted against you.`);
        this.resultLines.push(this.times.length ? `Fastest splat: ${fast.toFixed(1)} seconds. Average: ${avg.toFixed(1)} seconds.` : "No splats timed.");
        this.resultLines.push(`Best streak: ${this.bestStreak} ${this.bestStreak === 1 ? "drone" : "drones"} in a row with no miss.`);
        this.resultLines.push(`Symbols missed most: ${fmt}.`);
        this.resultLines.push(`Snippy says: ${verdict}`);
        let compare = "First wave saved. Open History on the setup screen to hear your waves.";
        if (prev) {
            const da = acc - (prev.acc || 0);
            compare = `Since your last wave: symbol accuracy ${da === 0 ? "the same" : `${da > 0 ? "up" : "down"} ${Math.abs(da)} percent`}.`;
        }
        this.resultLines.push(compare);
        this.resultLines.push(blocks > 0 ? `Earned ${blocks} Data Blocks${firstClear ? `, including ${KC.economy.FIRST_CLEAR} for your first clear wave on this level` : ""}.` : "No Data Blocks this time.");
        this.resultLines.push(KC.RESULTS_EXIT_LINE);
        this.resultIndex = 0;

        const numbers = `${this.splats} of ${this.cfg.wave} splatted, ${this.upgrades} ${this.upgrades === 1 ? "upgrade" : "upgrades"}. Symbol accuracy ${acc} percent.`;
        const endClip = endId && this._voClip(endId);
        const lead = endClip ? (why === "optimised" ? "" : `${whyText} `) : `${whyText} Snippy: ${verdict} `;
        const summary = `${lead}${numbers} Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`;
        this._renderResults();
        let waitMs = 500, win = null;
        if (why === "optimised") this._sfx("ic_scratch", 0.4);
        else if (clear) {
            this._sfx("ic_clear", this.VOL_END);
            // Snippy's own line from the podcast (Brian, 2026-12-11).
            win = this._sfx("ic_sn_win", this.VOL_VOICE);
            if (win && win.buffer) waitMs = Math.round(win.buffer.duration * 1000) + 300;
        }
        this._showReport = () => {
            this._showReport = null;
            if (this.dictationId !== tok) return;            // S2
            this._clipStop();
            if (win) { try { win.stop(); } catch (err) { /* done */ } }
            if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
            this.state = "COMPLETE";
            this._renderResults();
            this._say(summary);
        };
        const report = () => { if (this._showReport && this.dictationId === tok) this._showReport(); };
        const t = setTimeout(() => {
            if (this.dictationId !== tok || !this._showReport) return;   // S2
            if (!endClip) { report(); return; }
            this._speakItems([{ clip: endClip, text: verdict }], 0, null, true);
            this.timeouts.push(setTimeout(report, Math.round(this._buf[endClip].duration * 1000) + 300));
        }, waitMs);
        this.timeouts.push(t);
    },

    _renderResults: function() {
        if (!KC.els || !KC.els.displayText || !this.resultLines) return;
        const body = this.resultLines.map((l, i) => (i === this.resultIndex ? "> " : "  ") + l).join("\n");
        KC.els.displayText.textContent = `INTERCEPTION — RESULTS\n\n${body}\n\n[Up/Down: Review Report]`;
    },

    _reviewResults: function(dir) {
        if (!this.resultLines) return;
        const n = this.resultLines.length;
        this.resultIndex = Math.max(0, Math.min(n - 1, this.resultIndex + dir));
        this._renderResults();
        this._say(`${this.resultLines[this.resultIndex]} ${this.resultIndex + 1} of ${n}.`);
    },

    _payReward: function(blocks) {
        const p = KC.state && KC.state.profile;
        if (p && p.wallet && blocks > 0) p.wallet.data_blocks = (p.wallet.data_blocks || 0) + blocks;
    },

    _getRecord: function() {
        const p = KC.state && KC.state.profile;
        const recs = (p && p.mission_records) ? p.mission_records : {};
        const rec = recs[this.id] || {};
        return {
            history: Array.isArray(rec.history) ? rec.history : [],
            cleared: (rec.cleared && typeof rec.cleared === "object") ? rec.cleared : {},
            waves: typeof rec.waves === "number" ? rec.waves : 0
        };
    },

    // mission_records["D04-INTERCEPT"] = { history: [...last 50], cleared: {level: true}, waves }.
    _record: function(entry, clear) {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        const rec = this._getRecord();
        const cleared = Object.assign({}, rec.cleared);
        if (clear) cleared[this.level.id] = true;
        p.mission_records[this.id] = {
            history: rec.history.concat([entry]).slice(-this.RECENT_MAX),
            cleared: cleared,
            waves: rec.waves + 1
        };
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    /* ====================================================================
     *  Screen (sighted players): distance bar, upgrade lights.
     * ==================================================================== */
    _render: function() {
        if (!KC.els || !KC.els.displayText) return;
        if (this.state !== "WAVE") return;
        const W = 20;
        const rows = this.lanes.map(l => {
            const dr = this.drones.find(x => x.lane.id === l.id);
            const name = "Drone:  ";
            if (!dr) return `${name}  .`;
            const f = (this.practice || !dr.announced) ? 0 : Math.min(1, dr.t / this.speed.ms);
            const at = Math.round(f * (W - 1));
            const track = "-".repeat(at) + "#" + "-".repeat(W - 1 - at);
            const typed = dr.pos ? ` (typed ${dr.target.slice(0, dr.pos)})` : "";
            const lock = this.lockId === dr.id ? " LOCKED" : "";
            return `${name}  [${dr.target}]  ${track}> SHIP${typed}${lock}`;
        });
        const lights = "[" + "X".repeat(this.upgrades) + "-".repeat(this.MAX_UPGRADES - this.upgrades) + "]";
        const left = this.cfg.wave - this.splats - this.upgrades;
        const head = this.started ? `${this.splats} splatted, ${left} to go` : "The wave starts with your first key";
        const keysHelp = this.level.id === "words" ? "Type the word | Backspace: start the word again" : "Type the symbol";
        KC.els.displayText.textContent = `INTERCEPTION — LEVEL ${this.level.n}: ${this.level.name.toUpperCase()}${this.practice ? " (PRACTICE)" : ""}\n\n${head}\n\n${rows.join("\n")}\n\nUpgrades installed: ${lights} ${this.upgrades} of ${this.MAX_UPGRADES}\n\n[${keysHelp} | Space: radar | Tab: where is the key | Shift+Tab or Up: repeat | Down: status | Escape: end wave]`;
    },

    _newToken: function() {
        const tok = (Date.now() << 0) ^ Math.floor(Math.random() * 0xffff);
        this.dictationId = tok;
        return tok;
    }
};

/* =========================================================================
 *  4. SETUP SCREEN — KC.hub (status INTERCEPT_SETUP)
 *  Rows: How to play, Level, Speed, Wave size, Target voice, History,
 *  Start mission. Saved in profile.settings.intercept.
 * ========================================================================= */
Object.assign(KC.hub, {
    icIndex: 0,
    icRows: ["howto", "level", "speed", "wave", "voice", "history", "start"],
    icIntroSrc: "audio/intros/intercept.mp3",   // v3.156.0: Snippy (script: icIntroText)
    icIntroId: "D04-INTERCEPT",
    icPage: null,                 // null | "history"
    icPageIndex: 0,

    icIntroText: function() {
        return "Interception, on the Tactical Deck. Snippy here, and before anyone says it: I am not a teaching ship. I am a twelve-thruster tactical vessel. The Chrome Armada is sending shiny upgrade drones to make me fully autonomous and switch my crew off. Rude. I have loaded the galley's alphabet soup into my noodle cannons. Type each drone's symbol and I splat its screen. If five drones dock, I get upgraded, and I refuse. New here? Choose How to play, the first row.";
    },

    icHowto: [
        "The goal. Chrome Armada drones fly at the ship, each carrying a symbol on its screen. Type a drone's symbol and Snippy's noodle cannons splat it. If a drone reaches the ship, it docks and installs a smart upgrade. Five upgrades end the wave.",
        "Each drone. Drones come one at a time. You hear a whoosh, then its symbol is spoken once. It starts closing in only after its symbol has been said in full. When it is gone, the next one comes.",
        "Time. A drone's clock starts only once its symbol has been spoken. Its hum gets louder and higher as it closes in, and it beeps in its last 3 seconds. Slow gives 12 seconds, Normal 9 and Fast 6. In Practice, drones never get through. The wave starts with your first key.",
        "Wrong keys. A wrong key makes a soft plop, and you keep going. Nothing is locked. After two misses on the same drone, the game tells you where its key is.",
        "Keys. Space sweeps the radar: the drone's symbol again, and how close it is. Tab tells you where its key is, for example: at sign, Shift and 2. Shift Tab or Up Arrow says its symbol again. Down Arrow tells you the score. Slash is a target, so it is not a repeat key here. Escape goes back to the setup screen. The wave is saved as unfinished and earns no Data Blocks.",
        "Levels. Level 1, Warning shots, is plain punctuation with no Shift: semicolon, comma, period, slash, single quote, dash, equals and the brackets. Level 2, Shift fire, is the Shift symbols, starting with the number row. On both, new keys join as the wave goes on.",
        "Level 3, Overwrite. Each drone carries a short word with a symbol, such as bye exclamation point, or colon close parenthesis. Type all of it. Only the symbols are judged: a wrong, extra or missing letter is never a miss. A wrong symbol is a miss, and you try that symbol again. Backspace starts the word again. Shift Tab or Up Arrow spells the word.",
        "Voices. Snippy runs the fight. Belle or Amelia names the symbols, says where the keys are and reads the radar, set by Target voice. Your score, results and the menus come from your screen reader. Screen reader in Target voice makes it all screen reader.",
        "Your results. Drones splatted, upgrades installed, symbol accuracy, fastest and average splat, best streak and the symbols you missed most. Finishing pays 20 Data Blocks, plus more for 90 percent accuracy or better, for a new personal best and for your first clear. Each wave is saved in History, row 6."
    ],

    icSettings: function() {
        const pv = (KC.state && KC.state.profile && KC.state.profile.settings && KC.state.profile.settings.preferred_voice) || "Belle";
        const d = { level: "punct", speed: "normal", wave: 20, voice: pv === "Amelia" ? "amelia" : "belle" };
        const p = KC.state && KC.state.profile;
        if (!p) return Object.assign({}, d);
        p.settings = p.settings || {};
        p.settings.intercept = p.settings.intercept || {};
        const s = p.settings.intercept;
        Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
        return s;
    },

    enterInterceptSetup: function(replay = false) {
        KC.state.status = "INTERCEPT_SETUP";
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle("spacebattle");   // v3.140.0 (Brian): his space battle songs; the old podcast cues stay as "intercept"
        if (KC.input && KC.input.flush) KC.input.flush();
        this.icPage = null;
        if (!replay) this.icIndex = 0;
        this.icSkipIntro = (replay === true);
        this.renderInterceptSetup(true);
        this.icSkipIntro = false;
    },

    icPos: function(list, v) {
        const i = list.indexOf(v);
        return `${(i === -1 ? 0 : i) + 1} of ${list.length}`;
    },

    icRowText: function(row, spoken) {
        const s = this.icSettings();
        const d = GAME_DATA.intercept;
        const pos = (txt) => spoken ? `, ${txt}` : "";
        switch (row) {
            case "howto": return KC.setupHelp ? KC.setupHelp.HOWTO_ROW : "How to play";
            case "level": {
                const L = d.levels.find(x => x.id === s.level) || d.levels[0];
                return `Level ${L.n}: ${L.name}, ${L.detail}${pos(this.icPos(d.levels.map(x => x.id), L.id))}`;
            }
            case "speed": {
                const S = d.speeds.find(x => x.id === s.speed) || d.speeds[1];
                return `Speed: ${S.name}${pos(this.icPos(d.speeds.map(x => x.id), S.id))}`;
            }
            case "wave": return `Drones per wave: ${s.wave}${pos(this.icPos(d.waveSizes, s.wave))}`;
            case "voice": {
                const V = d.voiceModes.find(x => x.id === s.voice) || d.voiceModes[0];
                return `Target voice, names the symbols: ${V.name}${pos(this.icPos(d.voiceModes.map(x => x.id), V.id))}`;
            }
            case "history": {
                const n = KC.mission.intercept._getRecord().history.length;
                return n ? `History: ${n} ${n === 1 ? "wave" : "waves"} saved, press Enter to review` : "History: no waves saved yet";
            }
            case "start": return this.startRowLabel("Interception");
        }
        return "";
    },

    isInterceptIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.icIntroId] === true;
    },

    renderInterceptSetup: function(isEntering = false) {
        const rows = this.icRows;
        const n = rows.length;
        this.icIndex = ((this.icIndex % n) + n) % n;
        let content = "INTERCEPTION — TACTICAL DECK, SNIPPY\n\n";
        content += "Splat the Chrome Armada's upgrade drones. Type each drone's symbol.\n\n";
        rows.forEach((row, i) => {
            content += `${i === this.icIndex ? "> " : "  "}${this.icRowText(row, false)}\n`;
        });
        content += "\n[Up/Down: row | Left/Right: change | Enter: start | Escape: return to the deck hub]";
        KC.els.displayText.textContent = content;

        const row = (rows[this.icIndex] === "start")
            ? this.startRowSpeech("Interception", this.icIndex + 1, n)
            : `${this.icRowText(rows[this.icIndex], true)}, row ${this.icIndex + 1} of ${n}.`;
        const lead = isEntering ? "Interception setup. Up and Down choose a row, Left and Right change it, Enter starts. Press X to hear the mission instructions. Escape goes back to the deck hub. " : "";
        const announceText = `${lead}${row}`;
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        if (isEntering) KC.mission.intercept.preload();
        if (isEntering && !this.icSkipIntro && !this.isInterceptIntroDisabled()) {
            if (this.icIntroSrc && this.icSettings().voice !== "reader" && KC.audio && KC.audio.playIntro) {
                KC.audio.playIntro(this.icIntroSrc, (prefix) => KC.mission.intercept._say(prefix ? `${prefix} ${announceText}` : announceText));
                return;
            }
            KC.mission.intercept._say(`${this.icIntroText()} ${announceText}`);
            return;
        }
        KC.mission.intercept._say(announceText);
    },

    moveInterceptSetup: function(dir) {
        this.icIndex += dir;
        this.renderInterceptSetup(false);
    },

    changeInterceptSetup: function(dir) {
        const row = this.icRows[this.icIndex];
        const s = this.icSettings();
        const d = GAME_DATA.intercept;
        const step = (list, v) => {
            const i = list.indexOf(v);
            return list[Math.max(0, Math.min(list.length - 1, (i === -1 ? 0 : i) + dir))];
        };
        if (row === "level") s.level = step(d.levels.map(x => x.id), s.level);
        else if (row === "speed") s.speed = step(d.speeds.map(x => x.id), s.speed);
        else if (row === "wave") s.wave = step(d.waveSizes, s.wave);
        else if (row === "voice") s.voice = step(d.voiceModes.map(x => x.id), s.voice);
        else { this.renderInterceptSetup(false); return; }
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        this.renderInterceptSetup(false);
    },

    icHistoryLines: function() {
        const d = GAME_DATA.intercept;
        return KC.mission.intercept._getRecord().history.slice().reverse().map(h => {
            const dt = new Date(h.date);
            const when = isNaN(dt.getTime()) ? "" : dt.toLocaleDateString(undefined, { month: "long", day: "numeric" }) + ", ";
            const lv = (d.levels.find(l => l.id === h.level) || { name: "Wave" }).name;
            const sp = (d.speeds.find(x => x.id === h.speed) || { id: "" }).id;
            return `${when}${lv}, ${sp}: ${h.splats} of ${h.wave} splatted, ${h.upgrades} upgrades, symbol accuracy ${h.acc} percent.`;
        });
    },

    openInterceptHistory: function() {
        if (KC.mission.intercept._getRecord().history.length === 0) {
            KC.mission.intercept._say("No waves saved yet. Finish a wave and it appears here.");
            return;
        }
        this.icPage = "history";
        this.icPageIndex = 0;
        this.stepInterceptPage(0);
    },

    stepInterceptPage: function(dir) {
        const lines = this.icHistoryLines();
        const n = lines.length;
        this.icPageIndex = Math.max(0, Math.min(n - 1, this.icPageIndex + dir));
        const i = this.icPageIndex;
        KC.els.displayText.textContent = `INTERCEPTION — HISTORY, NEWEST FIRST\n\nWAVE ${i + 1} OF ${n}\n\n${lines[i]}\n\n[Down: next | Up: previous | Enter, Left or Escape: back to the menu]`;
        let tail = "";
        if (i === 0 && dir === 0) tail = " Down Arrow for the next one. Enter, Left Arrow or Escape goes back to the menu.";
        else if (i === n - 1 && dir !== 0) tail = " That's the last one. Enter, Left Arrow or Escape goes back to the menu.";
        const head = (i === 0 && dir === 0) ? "History, newest first. " : "";
        KC.mission.intercept._say(`${head}Wave ${i + 1} of ${n}. ${lines[i]}${tail}`);
    },

    closeInterceptPage: function() {
        this.icPage = null;
        this.renderInterceptSetup(false);
    },

    selectInterceptSetup: function() {
        const row = this.icRows[this.icIndex];
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        if (KC.setupHelp) KC.setupHelp.textHoldUntil = 0;
        if (row === "howto") {
            KC.setupHelp.openGuide("INTERCEPTION", this.icHowto, () => this.renderInterceptSetup(false));
            return;
        }
        if (row === "history") { this.openInterceptHistory(); return; }
        const s = this.icSettings();
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.intercept;
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.mission.intercept.init({ level: s.level, speed: s.speed, wave: s.wave, voice: s.voice });
        KC.mission.intercept.start();
    }
});
