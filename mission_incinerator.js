/* mission_incinerator.js - v0.2.0 (game v3.65.2)
 *
 * "The Incinerator" — the Garbage Deck (Deck 0) boss. Sits in the Arcade for
 * testing until decks are built. Beating it gives the Access Card for the
 * Service Elevator up to Crew Quarters Deck.
 *
 * Story  : The garbage chute jammed and the incinerator is running hot. Every
 *          right key vents heat; misses and slow answers add it. Snippy talks
 *          you through it; the Incinerator itself growls back.
 * Keys   : home row only (a s d f g h j k l).
 * Heat   : 0 to 100. It rises on its own, faster as each stage speeds up.
 *          A crackling drone gets louder and higher with the heat. Snippy warns
 *          at 75. At 100 the chamber flashes over: a meltdown restarts ONLY the
 *          stage you were on (Brian, 2026-12-07), never the whole fight.
 * Stages : 1 Sort the Trash  — Snippy calls a system (Fuel, Grid...), type its
 *                              first letter before the call burns up.
 *          2 Burn Queue      — letters drop into a queue at a rising tempo;
 *                              type the front one. A long queue runs hotter.
 *          3 Heavy Trash     — type home row words letter by letter.
 * Controls: Space repeats the current call, letter or word and says the heat.
 *          Enter skips the briefing. Escape: kc_abandon.js.
 * Talking task: a Crew Comms talk with Snippy (conversation "snippy" in
 *          mission_comms.js) unlocks the fight.
 * Audio  : every line has a clip key inc_<line id>. Until a clip is in
 *          audio_bank the screen reader reads it, so it plays with no audio.
 *          The heat sound is synthesised (Web Audio), no files needed.
 *
 * Sentinel Compliance:
 *   S1 — strict === checks on state, keys and stage ids.
 *   S2 — every async step captures `dictationId` and aborts on token drift.
 *   S3 — stop() clears timeouts, the tick, the token and all audio.
 *   S4 — `if (e.repeat) return;` is the absolute first gate in handleInput.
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

GAME_DATA.incinerator_keys = "asdfghjkl";

// Stage 3 words: home row letters only. Most have Junie word clips
// (word_ju_<word>); the rest are read by the screen reader.
GAME_DATA.incinerator_words = [
    "ash", "ask", "add", "dad", "fad", "gag", "gas", "lag", "sad", "sag",
    "alas", "dash", "fads", "fall", "flag", "gash", "glad", "half", "hall", "lass",
    "flash", "flask", "glass", "salad", "slash",
    "alfalfa"
];

// Tuning. Heat numbers are percent; rates are percent per second.
// Simulated (v3.65.1, eased for starting players after Brian's test):
// 1 key a second with 10% misses peaks near 57 and never melts; 1.2 s with
// 12% misses runs hot (near 80); 1.5 s with 15% misses melts about 3 times.
GAME_DATA.incinerator_stages = [
    {
        id: 1, kind: "calls", name: "Sort the Trash",
        count: 16, startHeat: 20,
        passiveStart: 2.0, passiveEnd: 3.5,
        windowStart: 3200, windowEnd: 1700,       // ms to answer each call
        vent: 6, missHeat: 10, timeoutHeat: 12
    },
    {
        id: 2, kind: "stream", name: "Burn Queue",
        count: 30, startHeat: 25,
        passiveStart: 1.2, passiveEnd: 2.0, perQueued: 0.8,
        dropStart: 1800, dropEnd: 1400,           // ms between drops (v3.65.1: was 1600 to 950)
        maxQueue: 6, overflowHeat: 8,
        vent: 4, missHeat: 8
    },
    {
        id: 3, kind: "words", name: "Heavy Trash",
        count: 8, startHeat: 30,
        passiveStart: 1.5, passiveEnd: 2.5,
        ventLetter: 1.5, ventWord: 6, missHeat: 6
    }
];

// Voice lines: [speaker, text]. Clip key = "inc_" + id.
GAME_DATA.incinerator_lines = {
    stage1:    ["Snippy", "Stage one. Sort the trash. I call a ship system, you type its first letter. Fast, before it hits the fire."],
    stage1_in: ["Incinerator", "More. Fuel."],
    stage2:    ["Snippy", "Stage two. The burn queue. Letters pile up in the chute. Type the one at the front to clear it. The longer the queue, the hotter it runs."],
    stage2_in: ["Incinerator", "Feed me faster."],
    stage3:    ["Snippy", "Stage three. The heavy stuff. Type each word of trash, letter by letter. No need to press Enter here. Slow is fine. Wrong is hot."],
    stage3_in: ["Incinerator", "I. Hunger."],
    retry:     ["Snippy", "Chamber vented. Same stage, from the top."],
    warn_1:    ["Snippy", "Heat critical! Vent it, Cadet!"],
    warn_2:    ["Snippy", "Seventy five percent and climbing. I'd panic, but I'm a ship."],
    warn_3:    ["Snippy", "It is getting very warm in here. Type faster."],
    melt_1:    ["Incinerator", "Burn!"],
    melt_2:    ["Incinerator", "Everything. Burns."],
    melt_3:    ["Incinerator", "Ha. Ha. Ha."],
    cleared1:  ["Snippy", "Stage one clear. The heat is dropping. Don't get comfortable."],
    cleared2:  ["Snippy", "Queue's empty. One stage left. The heavy stuff."],
    win_in:    ["Incinerator", "Cooling. Down. Noooo."],
    win:       ["Snippy", "Temperature normal. Deck 0 is still here, and so are you. Here is your Access Card for the Service Elevator. Crew Quarters Deck is one floor up."]
};

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.incinerator
 *  Letters are NOT prevented, so the screen reader can echo them.
 * ========================================================================= */
KC.handlers.incinerator = {

    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (ABSOLUTE first gate) --------------------
        if (e.repeat) return;

        const m = KC.mission.incinerator;

        // Esc is handled by the engine's ACTIVE_TYPING killswitch.
        if (e.key === "Escape") return;

        // Results screen: Enter = setup, Up/Down review, Escape = Hub.
        if (m.state === "COMPLETE") {
            e.preventDefault();
            if (e.key === "Enter") m.replayFromResults();
            else if (e.key === "ArrowDown") m._reviewResults(1);
            else if (e.key === "ArrowUp") m._reviewResults(-1);
            return;
        }

        if (m.state === "BRIEFING") {
            e.preventDefault();
            if (e.key === "Enter") { m._skipBriefing(); return; }
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
            return;
        }

        if (m.state !== "PLAYING") {
            e.preventDefault();
            if (typeof e.key === "string" && e.key.length === 1 && KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
            return;
        }

        // v3.86.0 (Brian): the repeat keys from Typing Certification.
        // Shift Tab or Up Arrow: same as Space. In Stage 3, Tab spells the
        // rest of the word and Slash spells the whole word; in Stages 1 and 2
        // the target is one letter, so Tab and Slash say it like Space.
        if (e.key === " " || e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
            e.preventDefault();
            m._repeat();
            return;
        }
        if (e.key === "Tab" || e.key === "/") {
            e.preventDefault();
            if (m.stage && m.stage.kind === "words" && m.word) m._spellWord(e.key === "Tab");
            else m._repeat();
            return;
        }

        if (typeof e.key === "string" && e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
            m._key(e.key.toLowerCase());
            return;
        }
        if (typeof e.key === "string" && e.key.length === 1) e.preventDefault();
    },

    endMission: function() {
        KC.mission.incinerator.exitToHub();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.incinerator
 * ========================================================================= */
KC.mission.incinerator = {
    id: "D00-INCINERATOR",

    /* -------- runtime fields -------- */
    isActive:    false,
    state:       "IDLE",     // IDLE | BRIEFING | PLAYING | MELTDOWN | CLEARED | COMPLETE | EXITING
    dictationId: null,
    timeouts:    [],
    tickTimer:   null,
    lastTick:    0,
    briefSkip:   null,

    stageIdx:    0,
    stage:       null,
    heat:        0,
    peakHeat:    0,
    warned:      false,
    warnIndex:   0,
    meltIndex:   0,
    meltdowns:   0,
    meltByStage: [0, 0, 0],
    keys:        0,
    errors:      0,
    startTime:   0,

    // per stage
    issued:      0,
    done:        0,
    target:      null,       // stage 1: the letter to type
    callWord:    "",
    callElapsed: 0,
    callWindow:  0,
    lastKey:     "",
    pools:       {},
    queue:       [],         // stage 2
    dropAcc:     0,
    letterUntil: 0,          // when the letter being spoken is over
    thunkWaiting: false,
    thunk:       null,
    words:       [],         // stage 3
    word:        null,
    pos:         0,

    TICK_MS: 100,
    LETTER_MS: 650,          // Belle's letters are at most 0.55 seconds
    THUNK_VOLUME: 0.5,
    WARN_AT: 75,
    WARN_RESET: 60,
    REWARD_FIRST: 100,
    REWARD_AGAIN: 25,

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    init: function() {
        this.stop();                                         // S3
        this.opt         = KC.bossOptions.all("incinerator");   // v3.151.1
        this.isActive    = true;
        this.stageIdx    = 0;
        this.heat        = 0;
        this.peakHeat    = 0;
        this.meltdowns   = 0;
        this.meltByStage = [0, 0, 0];
        this.warnIndex   = 0;
        this.meltIndex   = 0;
        this.keys        = 0;
        this.errors      = 0;
        this.startTime   = Date.now();
        this.resultLines = null;
        this.state       = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = "The Incinerator";
    },

    start: function() {
        if (!this.isActive) return;
        this._countTry();
        this._startHeatAudio();
        this._startStage(0, false);
    },

    stop: function() {
        this.state = "EXITING";
        this.dictationId = null;
        if (Array.isArray(this.timeouts)) this.timeouts.forEach(clearTimeout);
        this.timeouts = [];
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this.briefSkip = null;
        this._stopHeatAudio();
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

    endMission: function() {
        this.exitToHub();
    },

    replayFromResults: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush)           KC.input.flush();
        if (KC.hub && KC.hub.enterIncinSetup)     KC.hub.enterIncinSetup(true);
    },

    /* ====================================================================
     *  Stages
     * ==================================================================== */

    _startStage: function(idx, isRetry) {
        const stages = GAME_DATA.incinerator_stages;
        if (idx < 0 || idx >= stages.length) { this._win(); return; }   // S1
        this.stageIdx    = idx;
        this.stage       = stages[idx];
        this.issued      = 0;
        this.done        = 0;
        this.target      = null;
        this.callWord    = "";
        this.callElapsed = 0;
        this.lastKey     = "";
        this.pools       = {};
        this.queue       = [];
        this.dropAcc     = 0;
        this.letterUntil = 0;
        this.thunkWaiting = false;
        this.word        = null;
        this.pos         = 0;
        this.words       = (this.stage.kind === "words") ? this._pickWords(this.stage.count) : [];
        this.heat        = this.stage.startHeat;
        this.warned      = false;
        this._updateHeatAudio();
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();

        const n = this.stage.id;
        const lines = isRetry ? ["retry"] : ["stage" + n, "stage" + n + "_in"];
        this._brief(lines, () => this._go());
    },

    // A rising "power up" tone, then play begins.
    _go: function() {
        const tok = this._newToken();
        this.state = "CLEARED";                    // keys ignored for a moment
        this._say(`Stage ${this.stage.id}: ${this.stage.name}. Go!`);
        if (KC.audio && KC.audio.playSynth) KC.audio.playSynth(17);
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this.state = "PLAYING";
            this.lastTick = Date.now();
            if (this.tickTimer) clearInterval(this.tickTimer);
            this.tickTimer = setInterval(() => this._tick(), this.TICK_MS);
            if (this.stage.kind === "calls")  this._nextCall();
            if (this.stage.kind === "stream") this._drop();
            if (this.stage.kind === "words")  this._nextWord();
        }, 1400);
        this.timeouts.push(t);
    },

    _progress: function() {
        return Math.max(0, Math.min(1, this.done / Math.max(1, this.stage.count)));
    },

    _lerp: function(a, b, p) { return a + (b - a) * p; },

    // Heat rises on its own; stage 1 calls burn up; stage 2 letters drop.
    // Frozen while the game is not in ACTIVE_TYPING (e.g. focus lost).
    _tick: function() {
        const now = Date.now();
        if (!this.isActive || this.state !== "PLAYING") { this.lastTick = now; return; }
        if (!KC.state || KC.state.status !== "ACTIVE_TYPING") { this.lastTick = now; return; }
        const dt = Math.min(500, now - this.lastTick);
        this.lastTick = now;
        const s = this.stage;
        const p = this._progress();

        let rate = this._lerp(s.passiveStart, s.passiveEnd, p);
        if (s.kind === "stream") rate += s.perQueued * this.queue.length;
        this._addHeat(rate * this.opt.speed.rise * dt / 1000);
        if (this.state !== "PLAYING") return;               // melted down

        if (s.kind === "calls" && this.target) {
            this.callElapsed += dt;
            if (this.callElapsed >= this.callWindow) this._callTimeout();
        } else if (s.kind === "stream" && this.issued < s.count) {
            this.dropAcc += dt;
            const interval = this.opt.speed.drop * this._lerp(s.dropStart, s.dropEnd, this.issued / s.count);
            if (this.dropAcc >= interval) { this.dropAcc = 0; this._drop(); }
        }
        this._render();
    },

    _addHeat: function(x) {
        this.heat = Math.max(0, Math.min(100, this.heat + x));
        if (this.heat > this.peakHeat) this.peakHeat = this.heat;
        this._updateHeatAudio();
        if (this.heat >= 100) { this._meltdown(); return; }
        if (!this.warned && this.heat >= this.WARN_AT) {
            this.warned = true;
            const id = "warn_" + ((this.warnIndex % 3) + 1);
            this.warnIndex += 1;
            if (this._hasSfx("inc_sfx_alarm")) {
                KC.audio.playSFX("inc_sfx_alarm");
                this._later(900, () => this._sayLine(id));
            } else {
                this._sayLine(id);
            }
        } else if (this.warned && this.heat < this.WARN_RESET) {
            this.warned = false;
        }
    },

    _vent: function(x) {
        this.heat = Math.max(0, this.heat - x);
        this._updateHeatAudio();
        if (this.warned && this.heat < this.WARN_RESET) this.warned = false;
    },

    _meltdown: function() {
        const tok = this._newToken();
        this._clearTyped();
        this.state = "MELTDOWN";
        this.meltdowns += 1;
        this.meltByStage[this.stageIdx] += 1;
        this.target = null;
        this.word = null;
        this.queue = [];
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        const ex = Math.floor(Math.random() * 7) + 1;
        if (this._hasSfx("inc_sfx_flashover")) KC.audio.playSFX("inc_sfx_flashover");
        else if (this._hasSfx("explode_" + ex)) KC.audio.playSFX("explode_" + ex);
        else if (KC.audio && KC.audio.playSound) KC.audio.playSound('failure');
        this._render();
        const back = this.opt.chance.id === "on" && this.stageIdx > 0;   // v3.151.1: One chance
        this._say(back ? "Meltdown! One chance is on, so you go back to stage 1." : `Meltdown! Stage ${this.stage.id} restarts.`);
        const id = "melt_" + ((this.meltIndex % 3) + 1);
        this.meltIndex += 1;
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._playLine(id, tok, () => {
                if (this.dictationId !== tok) return;        // S2
                if (back) this._startStage(0, false); else this._startStage(this.stageIdx, true);
            });
        }, back ? 3200 : 1800);
        this.timeouts.push(t);
    },

    _stageCleared: function() {
        const tok = this._newToken();
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Stage clear");   // v3.148.0
        this.state = "CLEARED";
        this.target = null;
        this.word = null;
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
        if (this._hasSfx("inc_sfx_vent")) KC.audio.playSFX("inc_sfx_vent");
        this._render();
        const last = this.stageIdx >= GAME_DATA.incinerator_stages.length - 1;
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (last) { this._win(); return; }
            this._brief(["cleared" + this.stage.id], () => this._startStage(this.stageIdx + 1, false));
        }, 700);
        this.timeouts.push(t);
    },

    _win: function() {
        this._fadeHeatAudio();
        if (this._hasSfx("inc_sfx_powerdown")) KC.audio.playSFX("inc_sfx_powerdown");
        this._brief(["win_in", "win"], () => this._finish());
    },

    /* ====================================================================
     *  Stage 1 — Sort the Trash (calls)
     * ==================================================================== */

    // v3.65.1: letters reach #input-trap so the screen reader echoes them;
    // empty it as play moves on, or the results screen reads them all back.
    _clearTyped: function() {
        if (KC.input && KC.input.flush) KC.input.flush();
        setTimeout(() => { if (KC.input && KC.input.flush) KC.input.flush(); }, 0);
    },

    _nextCall: function() {
        if (this.state !== "PLAYING") return;
        this._clearTyped();
        const s = this.stage;
        if (this.issued >= s.count) { this._stageCleared(); return; }
        const keys = GAME_DATA.incinerator_keys;
        let k;
        do { k = keys[Math.floor(Math.random() * keys.length)]; } while (k === this.lastKey && keys.length > 1);
        this.lastKey = k;
        this.target = k;
        this.callWord = this._systemWord(k);
        this.issued += 1;
        this.callElapsed = 0;
        this.callWindow = this.opt.speed.window * this._lerp(s.windowStart, s.windowEnd, (this.issued - 1) / Math.max(1, s.count - 1));
        this._speakCall();
        KC.track.ask();
        this._render();
    },

    _systemWord: function(k) {
        const all = (GAME_DATA.system_words && GAME_DATA.system_words[k]) ? GAME_DATA.system_words[k] : [];
        if (!all.length) return "";
        if (!this.pools[k] || this.pools[k].length === 0) this.pools[k] = all.slice();
        const i = Math.floor(Math.random() * this.pools[k].length);
        return this.pools[k].splice(i, 1)[0];
    },

    _speakCall: function() {
        const w = this.callWord;
        const key = "word_" + w;
        if (w && GAME_DATA.audio_bank && GAME_DATA.audio_bank[key] && KC.audio && KC.audio.playSFX) {
            KC.audio.playSFX(key);
        } else {
            this._say(w ? w.charAt(0).toUpperCase() + w.slice(1).replace(/_/g, " ") + "." : this.target.toUpperCase());
        }
    },

    _callTimeout: function() {
        const missed = this.target;
        KC.track.late(missed);
        this.target = null;
        this.errors += 1;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
        this._say(`Burned. That was ${missed.toUpperCase()}.`);
        this._addHeat(this.stage.timeoutHeat);
        if (this.state !== "PLAYING") return;
        this._later(900, () => this._nextCall());
    },

    /* ====================================================================
     *  Stage 2 — Burn Queue (stream)
     * ==================================================================== */

    _drop: function() {
        if (this.state !== "PLAYING") return;
        const s = this.stage;
        if (this.issued >= s.count) return;
        if (this.queue.length >= s.maxQueue) {
            // Chute full: the new letter catches fire instead.
            this._dropSound(true);
            this._say("Chute full!");
            this._addHeat(s.overflowHeat);
            return;
        }
        const keys = GAME_DATA.incinerator_keys;
        let k;
        do { k = keys[Math.floor(Math.random() * keys.length)]; } while (k === this.lastKey && keys.length > 1);
        this.lastKey = k;
        this.queue.push(k);
        this.issued += 1;
        if (this.queue.length === 1) this._speakLetter(k);
        this._thunk();
        this._render();
    },

    // v3.191.1: Belle only (char_<k>_snu). A tester found some of Amelia's
    // letters sound odd to American ears (Brian, 2026-12-24).
    _speakLetter: function(k) {
        this._stopThunk();
        this.letterUntil = Date.now() + this.LETTER_MS;
        const key = "char_" + k + "_snu";
        if (GAME_DATA.audio_bank && GAME_DATA.audio_bank[key] && KC.audio && KC.audio.playSFX) KC.audio.playSFX(key);
        else this._say(k.toUpperCase());
    },

    // v3.191.1 (Brian): a dropped letter's thunk, at half volume. The spoken
    // letter comes first: the thunk waits until it is over, and one still
    // ringing stops when a letter starts. Drops that pile up share one thunk.
    _thunk: function() {
        if (this.thunkWaiting) return;
        const wait = this.letterUntil - Date.now();
        if (wait > 0) {
            this.thunkWaiting = true;
            this._later(wait, () => { this.thunkWaiting = false; this._thunk(); });
            return;
        }
        const clank = "inc_sfx_clank_" + (Math.floor(Math.random() * 3) + 1);
        if (!this._hasSfx(clank)) { this._dropSound(false); return; }
        this.thunk = new Audio(GAME_DATA.audio_bank[clank]);
        this.thunk.volume = this.THUNK_VOLUME;
        this.thunk.play().catch(() => {});
    },

    _stopThunk: function() {
        if (this.thunk) this.thunk.pause();
        this.thunk = null;
    },

    // A falling blip whose pitch drops as the queue fills.
    _dropSound: function(full) {
        const ctx = KC.audio && KC.audio.ctx;
        if (!ctx) return;
        if (ctx.state === "suspended") ctx.resume();
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const now = ctx.currentTime;
        const f = full ? 120 : 700 - this.queue.length * 70;
        osc.type = full ? "sawtooth" : "sine";
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(60, f / 3), now + 0.12);
        g.gain.setValueAtTime(full ? 0.25 : 0.18, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.13);
    },

    /* ====================================================================
     *  Stage 3 — Heavy Trash (words)
     * ==================================================================== */

    // Random words, shortest first, so the stage builds up.
    _pickWords: function(n) {
        const pool = (GAME_DATA.incinerator_words || []).slice();
        const out = [];
        while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
        return out.sort((a, b) => a.length - b.length);
    },

    _nextWord: function() {
        if (this.state !== "PLAYING") return;
        if (this.done >= this.words.length) { this._stageCleared(); return; }
        this._clearTyped();
        this.word = this.words[this.done];
        this.pos = 0;
        this._speakWord();
        this._render();
    },

    _speakWord: function() {
        const key = "word_ju_" + this.word;
        if (GAME_DATA.audio_bank && GAME_DATA.audio_bank[key] && KC.audio && KC.audio.playSFX) KC.audio.playSFX(key);
        else this._say(this.word);
    },

    /* ====================================================================
     *  Keys
     * ==================================================================== */

    _key: function(ch) {
        const s = this.stage;
        if (s.kind === "calls") {
            if (!this.target) { if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait'); return; }
            this.keys += 1;
            if (ch === this.target) {
                KC.track.hit(ch, true);
                if (KC.audio && KC.audio.playSound) KC.audio.playSound('click');
                this.target = null;
                this.done += 1;
                this._vent(s.vent);
                this._render();
                this._later(250, () => this._nextCall());
            } else {
                KC.track.miss(this.target, ch);
                this._miss(s.missHeat);
                if (this.state === "PLAYING" && this.target) this._say(`Type ${this.target.toUpperCase()}.`);
            }
            return;
        }

        if (s.kind === "stream") {
            if (!this.queue.length) { if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait'); return; }
            this.keys += 1;
            if (ch === this.queue[0]) {
                KC.track.hit(ch);
                if (KC.audio && KC.audio.playSound) KC.audio.playSound('click');
                this.queue.shift();
                this.done += 1;
                this._clearTyped();
                this._vent(s.vent);
                if (this.done >= s.count) { this._stageCleared(); return; }
                if (this.queue.length) this._speakLetter(this.queue[0]);
                this._render();
            } else {
                KC.track.miss(this.queue[0], ch);
                this._miss(s.missHeat);
                if (this.state === "PLAYING" && this.queue.length) this._speakLetter(this.queue[0]);
            }
            return;
        }

        if (s.kind === "words") {
            if (!this.word) { if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait'); return; }
            this.keys += 1;
            if (ch === this.word[this.pos]) {
                KC.track.hit(ch);
                this.pos += 1;
                this._vent(s.ventLetter);
                if (this.pos >= this.word.length) {
                    if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
                    this.word = null;
                    this.done += 1;
                    this._vent(s.ventWord);
                    this._render();
                    this._later(600, () => this._nextWord());
                    return;
                }
                if (KC.audio && KC.audio.playSound) KC.audio.playSound('click');
                this._render();
            } else {
                KC.track.miss(this.word[this.pos], ch);
                this._miss(s.missHeat);
                if (this.state === "PLAYING" && this.word) this._say(`Next letter: ${this.word[this.pos].toUpperCase()}.`);
            }
        }
    },

    _miss: function(heat) {
        this.errors += 1;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
        this._addHeat(heat);
        this._render();
    },

    // Space: what to type now, and the heat.
    _repeat: function() {
        const h = `Heat ${Math.round(this.heat)} percent.`;
        const s = this.stage;
        if (s.kind === "calls" && this.target) {
            this._speakCall();
            this._say(`Type ${this.target.toUpperCase()}. ${h}`);
        } else if (s.kind === "stream") {
            if (this.queue.length) {
                this._speakLetter(this.queue[0]);
                this._say(`Front: ${this.queue[0].toUpperCase()}. ${this.queue.length} in the queue. ${h}`);
            } else {
                this._say(`Queue empty. ${h}`);
            }
        } else if (s.kind === "words" && this.word) {
            this._speakWord();
            const typed = this.pos ? ` Typed so far: ${this._spell(this.word.slice(0, this.pos))}.` : "";
            this._say(`${this.word}, spelled ${this._spell(this.word)}.${typed} ${h}`);
        } else {
            this._say(h);
        }
    },

    // v3.86.0: Stage 3. Tab (restOnly) spells the letters still to type;
    // Slash spells the whole word.
    _spellWord: function(restOnly) {
        if (!this.word) return;
        if (restOnly && this.pos > 0) {
            this._say(`Rest of ${this.word}: ${this._spell(this.word.slice(this.pos))}.`);
        } else {
            this._say(`${this.word}: ${this._spell(this.word)}.`);
        }
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */

    _finish: function() {
        this._newToken();
        this._stopHeatAudio();
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
        this.state = "COMPLETE";
        const rec = this._getRecord();
        const firstTime = rec.access_card !== true;
        // v3.120.0: one payout rule (KC.economy).
        const hard = KC.bossOptions.pay(this.opt);               // v3.151.1
        const pay = KC.economy.pay({
            id: this.id, name: "The Incinerator", level: hard.names.length ? hard.names.join(" + ") : undefined, bonus: hard.extra, bonusLabel: hard.text, keys: this.keys, errors: this.errors,
            durationMs: Date.now() - this.startTime, result: "cleared", firstClear: firstTime,
            missed: this.missMap
        });
        const blocks = pay.vouchers;
        this._recordWin();
        if (KC.hub && KC.hub.showVictory) KC.hub.showVictory("incinerator");   // v3.145.0 victory picture

        const secs = Math.round((Date.now() - this.startTime) / 1000);
        const mins = Math.floor(secs / 60), rest = secs % 60;
        const time = `${mins} ${mins === 1 ? "minute" : "minutes"} ${rest} ${rest === 1 ? "second" : "seconds"}`;
        const acc = this.keys ? Math.round(100 * Math.max(0, this.keys - this.errors) / this.keys) : 100;
        const melts = this.meltdowns;
        this.resultLines = [
            "The Incinerator: cooled",
            `Meltdowns: ${melts} (stage 1: ${this.meltByStage[0]}, stage 2: ${this.meltByStage[1]}, stage 3: ${this.meltByStage[2]})`,
            `Accuracy: ${acc}%`,
            `Peak heat: ${Math.round(this.peakHeat)}%`,
            `Time: ${time}`,
            firstTime ? "Access Card: earned" : "Access Card: already yours",
            `Earned ${blocks} store vouchers${hard.tail}${KC.economy.voucherNote()}`
        ];
        this.resultLines.push(KC.RESULTS_EXIT_LINE);   // v3.94.0: the last review line is the exit instruction
        this.resultIndex = 0;
        this._renderResults();
        const meltText = melts === 0 ? "with no meltdowns" : `with ${melts} ${melts === 1 ? "meltdown" : "meltdowns"}`;
        const card = firstTime ? "You earned the Access Card and" : "You earned";
        this._say(`The Incinerator is cool, ${meltText}. Accuracy ${acc} percent. ${card} ${blocks} store vouchers${hard.tail}. Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
    },

    _renderResults: function() {
        if (!KC.els || !KC.els.displayText || !this.resultLines) return;
        const body = this.resultLines.map((l, i) => (i === this.resultIndex ? "> " : "  ") + (l === KC.RESULTS_EXIT_LINE ? l : l.toUpperCase())).join("\n");
        KC.els.displayText.textContent = `${body}\n\n[Up/Down: Review Report]`;
    },

    _reviewResults: function(dir) {
        if (!this.resultLines) return;
        const n = this.resultLines.length;
        this.resultIndex = Math.max(0, Math.min(n - 1, this.resultIndex + dir));
        this._renderResults();
        this._say(`${this.resultLines[this.resultIndex]}, ${this.resultIndex + 1} of ${n}`);
    },

    // mission_records["D00-INCINERATOR"] = { talked: {snippy}, access_card,
    // tries, wins, best_meltdowns }. Crew Comms writes `talked` here too.
    _getRecord: function() {
        const p = KC.state && KC.state.profile;
        const recs = (p && p.mission_records) ? p.mission_records : {};
        return Object.assign({}, recs[this.id] || {});
    },

    _countTry: function() {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        const rec = this._getRecord();
        rec.tries = (rec.tries || 0) + 1;
        p.mission_records[this.id] = rec;
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    _recordWin: function() {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        const rec = this._getRecord();
        rec.wins = (rec.wins || 0) + 1;
        rec.access_card = true;
        rec.best_meltdowns = (typeof rec.best_meltdowns === "number") ? Math.min(rec.best_meltdowns, this.meltdowns) : this.meltdowns;
        p.mission_records[this.id] = rec;
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    /* ====================================================================
     *  Heat sound (Web Audio): a low drone plus crackle, both rising with heat
     * ==================================================================== */

    _startHeatAudio: function() {
        this._stopHeatAudio();
        const ctx = KC.audio && KC.audio.ctx;
        if (!ctx) return;
        if (ctx.state === "suspended") ctx.resume();
        try {
            const master = ctx.createGain();
            master.gain.value = 1;
            master.connect(ctx.destination);

            // Crackle: looped noise through a band-pass, gated at random.
            const len = ctx.sampleRate * 2;
            const buf = ctx.createBuffer(1, len, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
            const noise = ctx.createBufferSource();
            noise.buffer = buf;
            noise.loop = true;
            const band = ctx.createBiquadFilter();
            band.type = "bandpass";
            band.frequency.value = 900;
            band.Q.value = 0.8;
            const crackle = ctx.createGain();
            crackle.gain.value = 0;
            noise.connect(band); band.connect(crackle); crackle.connect(master);

            // Drone: a sawtooth through a low-pass.
            const osc = ctx.createOscillator();
            osc.type = "sawtooth";
            osc.frequency.value = 50;
            const low = ctx.createBiquadFilter();
            low.type = "lowpass";
            low.frequency.value = 250;
            const drone = ctx.createGain();
            drone.gain.value = 0;
            osc.connect(low); low.connect(drone); drone.connect(master);

            noise.start();
            osc.start();
            // v3.65.2: a recorded furnace loop under the synth, louder with heat.
            const fire = ctx.createGain();
            fire.gain.value = 0;
            fire.connect(master);
            this.heatAudio = { master, noise, band, crackle, osc, low, drone, fire, fireSrc: null };
            this._loadFire(ctx);
            this.crackleTimer = setInterval(() => {
                const a = this.heatAudio;
                if (!a) return;
                const h = this.heat / 100;
                const now = ctx.currentTime;
                const on = Math.random() < (0.15 + 0.6 * h);
                a.crackle.gain.setTargetAtTime(on ? Math.random() * (0.015 + 0.12 * h) : 0, now, 0.008);
            }, 60);
            this._updateHeatAudio();
        } catch (err) {
            console.warn("Incinerator heat audio failed:", err);
            this.heatAudio = null;
        }
    },

    _updateHeatAudio: function() {
        const a = this.heatAudio;
        const ctx = KC.audio && KC.audio.ctx;
        if (!a || !ctx) return;
        const h = this.heat / 100;
        const now = ctx.currentTime;
        a.osc.frequency.setTargetAtTime(45 + 110 * h, now, 0.3);
        a.low.frequency.setTargetAtTime(200 + 900 * h, now, 0.3);
        a.drone.gain.setTargetAtTime(0.015 + 0.09 * h * h, now, 0.3);
        a.band.frequency.setTargetAtTime(700 + 1800 * h, now, 0.3);
        if (a.fire) a.fire.gain.setTargetAtTime(0.06 + 0.3 * Math.pow(h, 1.5), now, 0.3);
        if (a.fireSrc) a.fireSrc.playbackRate.setTargetAtTime(0.9 + 0.25 * h, now, 0.5);
    },

    _fadeHeatAudio: function() {
        this.heat = 0;
        this._updateHeatAudio();
    },

    _hasSfx: function(key) {
        return !!(GAME_DATA.audio_bank && GAME_DATA.audio_bank[key] && KC.audio && KC.audio.playSFX);
    },

    // Decodes the fire loop once, then starts it under the current heat sound.
    _loadFire: function(ctx) {
        const path = GAME_DATA.audio_bank && GAME_DATA.audio_bank.inc_sfx_fire;
        if (!path) return;
        const startIt = (buf) => {
            const a = this.heatAudio;
            if (!a || a.fireSrc) return;
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.loop = true;
            src.connect(a.fire);
            src.start();
            a.fireSrc = src;
            this._updateHeatAudio();
        };
        if (this.fireBuffer) { startIt(this.fireBuffer); return; }
        fetch(path).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(buf => {
            this.fireBuffer = buf;
            startIt(buf);
        }).catch(err => console.warn("Incinerator fire loop failed:", err));
    },

    _stopHeatAudio: function() {
        if (this.crackleTimer) clearInterval(this.crackleTimer);
        this.crackleTimer = null;
        const a = this.heatAudio;
        this.heatAudio = null;
        if (!a) return;
        try { a.noise.stop(); a.osc.stop(); if (a.fireSrc) a.fireSrc.stop(); a.master.disconnect(); } catch (err) { /* already stopped */ }
    },

    /* ====================================================================
     *  Helpers
     * ==================================================================== */

    // Visual only. Low-vision players see the heat bar and the target.
    _render: function() {
        if (!KC.els || !KC.els.displayText || !this.stage) return;
        const h = Math.round(this.heat);
        const filled = Math.round(h / 5);
        const bar = "#".repeat(filled) + "-".repeat(20 - filled);
        let body = "";
        const s = this.stage;
        if (this.state === "MELTDOWN") body = "!!! MELTDOWN !!!\nCHAMBER VENTING. STAGE RESTARTS.";
        else if (s.kind === "calls") body = `TARGET: ${this.target ? this.target.toUpperCase() + "  (" + this.callWord.toUpperCase().replace(/_/g, " ") + ")" : "..."}\nCALLS: ${this.issued} / ${s.count}`;
        else if (s.kind === "stream") body = `QUEUE: [ ${this.queue.map(c => c.toUpperCase()).join(" ")} ]  ${this.queue.length} / ${s.maxQueue}\nCLEARED: ${this.done} / ${s.count}`;
        else if (s.kind === "words") body = `WORD: ${this.word ? this.word.toUpperCase() : "..."}\nTYPED: ${this.word ? this.word.slice(0, this.pos).toUpperCase() : ""}_\nWORDS: ${this.done} / ${s.count}`;
        KC.els.displayText.textContent =
            `THE INCINERATOR — STAGE ${s.id} OF 3: ${s.name.toUpperCase()}\n\n` +
            `HEAT [${bar}] ${h}%\nMELTDOWNS: ${this.meltdowns}\n\n${body}\n\n` +
            `[Home row keys. Space or Up Arrow: repeat and heat. Tab or Slash: spell the word. Esc: leave]`;
    },

    _spell: function(word) {
        return word.toUpperCase().split("").join(" ");
    },

    // Briefing lines in turn; Enter skips to `then`.
    _brief: function(ids, then) {
        const tok = this._newToken();
        this.state = "BRIEFING"; this.won = ids[0] === "win_in";   // v3.155.0: Escape in the win speech shows the results
        let done = false;
        const finish = () => {
            if (done) return;
            done = true;
            this.briefSkip = null;
            then();
        };
        this.briefSkip = () => {
            this._newToken();
            if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
            finish();
        };
        let i = 0;
        const next = () => {
            if (this.dictationId !== tok) return;            // S2
            if (i >= ids.length) { finish(); return; }
            const id = ids[i];
            i += 1;
            this._playLine(id, tok, next);
        };
        next();
    },

    _skipBriefing: function() {
        if (this.state === "BRIEFING" && typeof this.briefSkip === "function") this.briefSkip();
    },

    _lineText: function(id) {
        const l = GAME_DATA.incinerator_lines[id];
        return l ? `${l[0]}: ${l[1]}` : "";
    },

    // One voice line: the clip inc_<id> if present, else the screen reader.
    _playLine: function(id, tok, done) {
        const cb = (typeof done === "function") ? done : function () {};
        const key = "inc_" + id;
        const text = this._lineText(id);
        if (GAME_DATA.audio_bank && GAME_DATA.audio_bank[key] && KC.audio && KC.audio.playAudio) {
            KC.audio.playAudio(key, text, () => {
                if (this.dictationId !== tok) return;        // S2
                cb();
            });
            return;
        }
        this._say(text);
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            cb();
        }, 900 + text.length * 50);
        this.timeouts.push(t);
    },

    // A line said during play, over the action (no waiting).
    _sayLine: function(id) {
        const key = "inc_" + id;
        if (GAME_DATA.audio_bank && GAME_DATA.audio_bank[key] && KC.audio && KC.audio.playSFX) KC.audio.playSFX(key);
        else this._say(this._lineText(id));
    },

    // Run fn after ms, only if still playing the same stage.
    _later: function(ms, fn) {
        const tok = this.dictationId;
        const stageIdx = this.stageIdx;
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (this.state !== "PLAYING" || this.stageIdx !== stageIdx) return;
            fn();
        }, ms);
        this.timeouts.push(t);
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

    _newToken: function() {
        const tok = (Date.now() << 0) ^ Math.floor(Math.random() * 0xffff);
        this.dictationId = tok;
        return tok;
    }
};
