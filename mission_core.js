/* mission_core.js - v0.1.0 (game v3.146.0)
 *
 * "The Core" — the Engineering Deck (Deck 2) boss. Beating it gives Core
 * Stability, the pass for the lift to Medbay. Plan: docs/missions/the_core_plan.md
 * (Brian approved 2026-12-17).
 *
 * Story  : The virus changed the Core's lock codes and a Glitch Swarm keeps
 *          jamming them. The Core is wobbling. Right keys steady it; misses,
 *          slow answers and a big swarm shake it. Snippy talks you through
 *          it, the Core hiccups back, and Commander Keyboard "remembers" the
 *          codes between codes.
 * Meter  : Core Stability, 100 to 0. It falls on its own, faster as a stage
 *          speeds up. The Core's hum is two tones that drift apart and throb
 *          as it wobbles, and merge into one steady note when it is stable.
 *          Snippy warns at 25. At 0 the Core breaches: only the stage you
 *          were on starts again (the Incinerator rule).
 * Stages : 1 Jammed Relays  — Snippy calls a relay (Zenith, Vector...) or
 *                              Period / Comma; type its first key. Bottom row.
 *          2 Glitch Swarm   — digits pour in at a rising pace; type the one
 *                              at the front. Number row (numpad counts too).
 *          3 Lock Codes     — six codes of six digits, read in two groups of
 *                              three. Type along at any time.
 * Controls: Space, Up Arrow or Shift Tab repeats and says the stability.
 *          Tab says the digits left (Stage 3), Slash the whole code.
 *          Enter skips a briefing. Escape: kc_abandon.js.
 * Talking task: a Crew Comms talk with V-Ger (conversation "vger" in
 *          mission_comms.js) unlocks the fight.
 * Audio  : every line has a clip key core_<line id>. Until a clip is in
 *          audio_bank the screen reader reads it. The hum is synthesised.
 *          Reused clips: Snippy's relay names (word_*), period and comma
 *          (sym_*_sn), Belle's digits (num_N_snu), Engine Tuning's stall and tuned sounds, the Incinerator
 *          alarm.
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

GAME_DATA.core_relay_keys = "zxcvbnm,.";

// Tuning. Stability is percent; rates are percent per second.
// Same shape as the Incinerator (v3.65.1), turned upside down: `drain` is
// the Incinerator's passive heat, `gain` its vent. Checked with
// tools/core_sim.js (v3.146.0): 1 s a key with 10% misses almost never
// breaches; 1.2 s with 12% misses runs low (near 40); 1.5 s with 15% misses
// breaches about 1 or 2 times in the fight, mostly in the Glitch Swarm.
GAME_DATA.core_stages = [
    {
        id: 1, kind: "calls", name: "Jammed Relays",
        count: 16, start: 80,
        drainStart: 2.0, drainEnd: 3.5,
        windowStart: 3400, windowEnd: 1900,       // ms to answer each call
        gain: 6, miss: 10, timeout: 12
    },
    {
        id: 2, kind: "stream", name: "Glitch Swarm",
        count: 30, start: 75,
        drainStart: 1.2, drainEnd: 2.0, perQueued: 0.7,
        dropStart: 2000, dropEnd: 1600,           // ms between glitches
        maxQueue: 6, overflow: 8,
        gain: 4, miss: 8
    },
    {
        id: 3, kind: "codes", name: "Lock Codes",
        count: 6, digits: 6, start: 70,
        drainStart: 1.0, drainEnd: 1.8,
        gainDigit: 1.5, gainCode: 8, miss: 6
    }
];

// Voice lines: [speaker, text]. Clip key = "core_" + id.
GAME_DATA.core_lines = {
    stage1:    ["Snippy", "Stage one. Jammed relays. I call an engine relay, and you type its first letter before it sparks out. Some calls are just period or comma. They live in the basement too."],
    stage1_in: ["The Core", "I. Am. The. Core. Hic."],
    stage2:    ["Snippy", "Stage two. The Glitch Swarm. Tiny glitches pour in as numbers. Type the one at the front to squash it. The bigger the swarm, the faster the Core wobbles."],
    stage2_in: ["The Core", "Something. Is. Nibbling. Me."],
    stage3:    ["Snippy", "Stage three. The lock codes. Six codes, six digits each, read in two groups of three. Start typing whenever you like. Tab tells you the digits left."],
    stage3_in: ["The Core", "Password. Please. Hic."],
    retry:     ["Snippy", "Core rebooted. Same stage, from the top."],
    warn_1:    ["Snippy", "Core stability critical! Steady it, Cadet!"],
    warn_2:    ["Snippy", "Twenty five percent and wobbling. Fluffernaut is hiding in a toolbox."],
    warn_3:    ["Snippy", "The Core is hiccuping. Type faster."],
    breach_1:  ["The Core", "Hic! Hic! Hiiiic!"],
    breach_2:  ["The Core", "Rebooting. Do. Not. Panic. I. Am. Panicking."],
    breach_3:  ["The Core", "Oops."],
    cleared1:  ["Snippy", "Relays unjammed. The Glitch Swarm noticed. Here it comes."],
    cleared2:  ["Snippy", "Swarm squashed. One stage left. The lock codes."],
    ck_1:      ["Commander Keyboard", "Wait, I remember now. One, two, three, four, five, six. No? Very secure, then."],
    ck_2:      ["Commander Keyboard", "It was my birthday. Or the cat's birthday. I never had a cat."],
    ck_3:      ["Commander Keyboard", "Seven, seven, seven, seven, seven. I'll know it when I hear it."],
    ck_4:      ["Commander Keyboard", "Try zero, zero, zero, zero, zero, zero. Nobody would ever guess that."],
    win_in:    ["The Core", "Hic. Ahh. All. Better."],
    win_ck:    ["Commander Keyboard", "I knew those codes all along, of course. I was testing you."],
    win_sn:    ["Snippy", "He was not."],
    win:       ["Snippy", "The Core is stable, and Fluffernaut has come out of the toolbox. Here is Core Stability, your pass for the lift to Medbay."]
};

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.core
 *  Keys the player types are NOT prevented, so the screen reader echoes them.
 * ========================================================================= */
KC.handlers.core = {

    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (ABSOLUTE first gate) --------------------
        if (e.repeat) return;

        const m = KC.mission.core;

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

        // Repeat keys (v3.86.0 standard): Space, Up Arrow, Shift Tab repeat;
        // Tab says the digits left, Slash the whole code (Stage 3).
        if (e.key === " " || e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
            e.preventDefault();
            m._repeat();
            return;
        }
        if (e.key === "Tab" || e.key === "/") {
            e.preventDefault();
            if (m.stage && m.stage.kind === "codes" && m.code) m._spellCode(e.key === "Tab");
            else m._repeat();
            return;
        }

        if (typeof e.key === "string" && e.key.length === 1) {
            const k = e.key.toLowerCase();
            const kind = m.stage ? m.stage.kind : "";
            if (kind === "calls" && /^[a-z,.0-9]$/.test(k)) { m._key(k); return; }
            if ((kind === "stream" || kind === "codes") && /^[0-9]$/.test(k)) { m._key(k); return; }
            e.preventDefault();
            if ((kind === "stream" || kind === "codes") && /^[a-z]$/.test(k)) m._say("Numbers only. Use the number row.");
        }
    },

    endMission: function() {
        KC.mission.core.exitToHub();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.core
 * ========================================================================= */
KC.mission.core = {
    id: "D02-CORE",

    /* -------- runtime fields -------- */
    isActive:    false,
    state:       "IDLE",     // IDLE | BRIEFING | PLAYING | BREACH | CLEARED | COMPLETE | EXITING
    dictationId: null,
    readId:      null,       // Stage 3: the code being read
    timeouts:    [],
    tickTimer:   null,
    lastTick:    0,
    briefSkip:   null,

    stageIdx:    0,
    stage:       null,
    stability:   100,
    lowest:      100,
    warned:      false,
    warnIndex:   0,
    breachIndex: 0,
    breaches:    0,
    breachByStage: [0, 0, 0],
    keys:        0,
    errors:      0,
    startTime:   0,
    ckLeft:      [],

    // per stage
    issued:      0,
    done:        0,
    target:      null,       // stage 1: the key to type
    callWord:    "",
    callElapsed: 0,
    callWindow:  0,
    lastKey:     "",
    pools:       {},
    queue:       [],         // stage 2
    dropAcc:     0,
    code:        null,       // stage 3: the code being typed
    pos:         0,

    TICK_MS: 100,
    WARN_AT: 25,
    WARN_RESET: 40,
    // v3.147.0 (Brian): Belle reads the digits. SAY_MS is how long her voice
    // lasts in each clip (the clips end in silence), so the silence after every
    // digit is the same. `digit` and `group` are those silences.
    SAY_MS: [565, 290, 380, 360, 355, 360, 505, 575, 250, 595],
    PACES: {
        steady: { name: "Steady", digit: 400, group: 1000, bonus: 0 },
        quick:  { name: "Quick",  digit: 130, group: 430,  bonus: 10 }
    },
    paceId:      "steady",
    readCount:   0,
    reading:     false,      // Stage 3: the code is still being read
    firstRead:   false,      // ...for the first time (no Space yet)

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    init: function() {
        this.stop();                                         // S3
        this.isActive    = true;
        this.stageIdx    = 0;
        this.stability   = 100;
        this.lowest      = 100;
        this.breaches    = 0;
        this.breachByStage = [0, 0, 0];
        this.warnIndex   = 0;
        this.breachIndex = 0;
        this.keys        = 0;
        this.errors      = 0;
        this.startTime   = Date.now();
        this.resultLines = null;
        this.ckLeft      = [];
        this.paceId      = this.savedPace();
        this.opt         = KC.bossOptions.all("core");      // v3.151.1
        this.state       = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = "The Core";
    },

    // The Number pace row on the setup screen (profile.settings.core.pace).
    savedPace: function() {
        const s = KC.state && KC.state.profile && KC.state.profile.settings;
        return (s && s.core && s.core.pace === "quick") ? "quick" : "steady";
    },

    start: function() {
        if (!this.isActive) return;
        this._countTry();
        this._startHum();
        this._startStage(0, false);
    },

    stop: function() {
        this.state = "EXITING";
        this.dictationId = null;
        this.readId = null;
        if (Array.isArray(this.timeouts)) this.timeouts.forEach(clearTimeout);
        this.timeouts = [];
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this.briefSkip = null;
        this._stopHum();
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
        if (KC.hub && KC.hub.enterCoreSetup)      KC.hub.enterCoreSetup(true);
    },

    /* ====================================================================
     *  Stages
     * ==================================================================== */

    _startStage: function(idx, isRetry) {
        const stages = GAME_DATA.core_stages;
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
        this.code        = null;
        this.pos         = 0;
        this.readId      = null;
        this.stability   = this.stage.start;
        this.warned      = false;
        if (this.stage.kind === "codes") this.ckLeft = ["ck_1", "ck_2", "ck_3", "ck_4"];
        this._updateHum();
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
            if (this.stage.kind === "codes")  this._nextCode();
        }, 1400);
        this.timeouts.push(t);
    },

    _progress: function() {
        return Math.max(0, Math.min(1, this.done / Math.max(1, this.stage.count)));
    },

    _lerp: function(a, b, p) { return a + (b - a) * p; },

    // Stability falls on its own; stage 1 calls spark out; stage 2 glitches
    // arrive. Frozen while the game is not in ACTIVE_TYPING (focus lost) and
    // during briefings and Commander Keyboard's interruptions.
    _tick: function() {
        const now = Date.now();
        if (!this.isActive || this.state !== "PLAYING") { this.lastTick = now; return; }
        if (!KC.state || KC.state.status !== "ACTIVE_TYPING") { this.lastTick = now; return; }
        const dt = Math.min(500, now - this.lastTick);
        this.lastTick = now;
        const s = this.stage;
        const p = this._progress();

        let rate = this._lerp(s.drainStart, s.drainEnd, p);
        if (s.kind === "stream") rate += s.perQueued * this.queue.length;
        // v3.147.0: half speed while a new code is first read out, so the long
        // pauses don't cost a player who hears the whole code before typing.
        if (s.kind === "codes" && this.firstRead && this.reading && this.readId !== null) rate *= 0.5;
        this._lose(rate * dt / 1000);
        if (this.state !== "PLAYING") return;               // breached

        if (s.kind === "calls" && this.target) {
            this.callElapsed += dt;
            if (this.callElapsed >= this.callWindow) this._callTimeout();
        } else if (s.kind === "stream" && this.issued < s.count) {
            this.dropAcc += dt;
            const interval = this.opt.swarm.drop * this._lerp(s.dropStart, s.dropEnd, this.issued / s.count);
            if (this.dropAcc >= interval) { this.dropAcc = 0; this._drop(); }
        }
        this._render();
    },

    _lose: function(x) {
        this.stability = Math.max(0, Math.min(100, this.stability - x));
        if (this.stability < this.lowest) this.lowest = this.stability;
        this._updateHum();
        if (this.stability <= 0) { this._breach(); return; }
        if (!this.warned && this.stability <= this.WARN_AT) {
            this.warned = true;
            const id = "warn_" + ((this.warnIndex % 3) + 1);
            this.warnIndex += 1;
            if (this._hasSfx("inc_sfx_alarm")) {
                KC.audio.playSFX("inc_sfx_alarm");
                this._later(900, () => this._sayLine(id));
            } else {
                this._sayLine(id);
            }
        } else if (this.warned && this.stability > this.WARN_RESET) {
            this.warned = false;
        }
    },

    _gain: function(x) {
        this.stability = Math.min(100, this.stability + x);
        this._updateHum();
        if (this.warned && this.stability > this.WARN_RESET) this.warned = false;
    },

    _breach: function() {
        const tok = this._newToken();
        this.readId = null;
        this._clearTyped();
        this.state = "BREACH";
        this.breaches += 1;
        this.breachByStage[this.stageIdx] += 1;
        this.target = null;
        this.code = null;
        this.queue = [];
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (this._hasSfx("eng_sfx_stall")) KC.audio.playSFX("eng_sfx_stall");
        else if (KC.audio && KC.audio.playSound) KC.audio.playSound('failure');
        this._render();
        this._say(`Core breach! Stage ${this.stage.id} restarts.`);
        const id = "breach_" + ((this.breachIndex % 3) + 1);
        this.breachIndex += 1;
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._playLine(id, tok, () => {
                if (this.dictationId !== tok) return;        // S2
                this._startStage(this.stageIdx, true);
            });
        }, 2600);
        this.timeouts.push(t);
    },

    _stageCleared: function() {
        const tok = this._newToken();
        this.readId = null;
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Stage clear");   // v3.148.0
        this.state = "CLEARED";
        this.target = null;
        this.code = null;
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
        this._render();
        const last = this.stageIdx >= GAME_DATA.core_stages.length - 1;
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (last) { this._win(); return; }
            this._brief(["cleared" + this.stage.id], () => this._startStage(this.stageIdx + 1, false));
        }, 700);
        this.timeouts.push(t);
    },

    _win: function() {
        this.stability = 100;
        this._updateHum();
        if (this._hasSfx("eng_sfx_tuned")) KC.audio.playSFX("eng_sfx_tuned");
        this._brief(["win_in", "win_ck", "win_sn", "win"], () => this._finish());
    },

    // Keys reach #input-trap so the screen reader echoes them; empty it as
    // play moves on, or the results screen reads them all back (v3.65.1).
    _clearTyped: function() {
        if (KC.input && KC.input.flush) KC.input.flush();
        setTimeout(() => { if (KC.input && KC.input.flush) KC.input.flush(); }, 0);
    },

    _pick: function(chars) {
        let k;
        do { k = chars[Math.floor(Math.random() * chars.length)]; } while (k === this.lastKey && chars.length > 1);
        this.lastKey = k;
        return k;
    },

    /* ====================================================================
     *  Stage 1 — Jammed Relays (calls)
     * ==================================================================== */

    _nextCall: function() {
        if (this.state !== "PLAYING") return;
        this._clearTyped();
        const s = this.stage;
        if (this.issued >= s.count) { this._stageCleared(); return; }
        const k = this._pick(GAME_DATA.core_relay_keys);
        this.target = k;
        this.callWord = this._relayWord(k);
        this.issued += 1;
        this.callElapsed = 0;
        this.callWindow = this._lerp(s.windowStart, s.windowEnd, (this.issued - 1) / Math.max(1, s.count - 1));
        this._speakCall();
        KC.track.ask();
        this._render();
    },

    _relayWord: function(k) {
        if (k === ".") return "period";
        if (k === ",") return "comma";
        const all = (GAME_DATA.system_words && GAME_DATA.system_words[k]) ? GAME_DATA.system_words[k] : [];
        if (!all.length) return "";
        if (!this.pools[k] || this.pools[k].length === 0) this.pools[k] = all.slice();
        const i = Math.floor(Math.random() * this.pools[k].length);
        return this.pools[k].splice(i, 1)[0];
    },

    _keyName: function(k) {
        if (k === ".") return "period";
        if (k === ",") return "comma";
        return k.toUpperCase();
    },

    _speakCall: function() {
        const w = this.callWord;
        const key = (w === "period" || w === "comma") ? "sym_" + w + "_sn" : "word_" + w;
        if (w && this._hasSfx(key)) {
            KC.audio.playSFX(key);
        } else {
            this._say(w ? w.charAt(0).toUpperCase() + w.slice(1).replace(/_/g, " ") + "." : this._keyName(this.target));
        }
    },

    _callTimeout: function() {
        const missed = this.target;
        KC.track.late(missed);
        this.target = null;
        this.errors += 1;
        this._spark();
        this._say(`Sparked out. That was ${this._keyName(missed)}.`);
        this._lose(this.stage.timeout);
        if (this.state !== "PLAYING") return;
        this._later(900, () => this._nextCall());
    },

    /* ====================================================================
     *  Stage 2 — Glitch Swarm (stream)
     * ==================================================================== */

    _drop: function() {
        if (this.state !== "PLAYING") return;
        const s = this.stage;
        if (this.issued >= s.count) return;
        if (this.queue.length >= s.maxQueue) {
            // Swarm full: the new glitch bites the Core instead.
            this._glitchSound(true);
            this._say("Swarm full!");
            this._lose(s.overflow);
            return;
        }
        const k = this._pick("0123456789");
        this.queue.push(k);
        this.issued += 1;
        this._glitchSound(false);
        if (this.queue.length === 1) this._speakDigit(k);
        this._render();
    },

    _digitPath: function(d) {
        return "audio/numbers/num_" + d + "_snu.mp3";
    },

    // One digit, in Belle's voice.
    _speakDigit: function(d) {
        try {
            const a = new Audio(this._digitPath(d));
            a.volume = 1.0;
            a.play().catch(() => this._say(d));
        } catch (err) {
            this._say(d);
        }
    },

    // A glitch arriving: a quick chirp, lower as the swarm grows.
    _glitchSound: function(full) {
        const ctx = KC.audio && KC.audio.ctx;
        if (!ctx) return;
        if (ctx.state === "suspended") ctx.resume();
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const now = ctx.currentTime;
        const f = full ? 140 : 1500 - this.queue.length * 150 + Math.random() * 200;
        osc.type = full ? "sawtooth" : "square";
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.setValueAtTime(f * 1.5, now + 0.03);
        osc.frequency.exponentialRampToValueAtTime(Math.max(80, f / 2), now + 0.1);
        g.gain.setValueAtTime(full ? 0.18 : 0.07, now);
        g.gain.exponentialRampToValueAtTime(0.005, now + 0.11);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.12);
    },

    // A relay sparking out.
    _spark: function() {
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
    },

    /* ====================================================================
     *  Stage 3 — Lock Codes (codes)
     * ==================================================================== */

    _nextCode: function() {
        if (this.state !== "PLAYING") return;
        if (this.done >= this.stage.count) { this._stageCleared(); return; }
        this._clearTyped();
        let c = "";
        for (let i = 0; i < this.stage.digits; i++) c += String(Math.floor(Math.random() * 10));
        this.code = c;
        this.pos = 0;
        this.issued += 1;
        this.firstRead = true;
        this._render();
        this._readCode(c, 0);
    },

    // Reads code digits from `from`, in groups of three, at the chosen pace.
    // A new reading (Space) or the end of the code stops an old one.
    _readCode: function(c, from) {
        const rid = this._newReadId();
        const tok = this.dictationId;
        const pace = this.PACES[this.paceId];
        let i = from;
        this.reading = true;
        const step = () => {
            if (this.readId !== rid || this.dictationId !== tok) return;   // S2
            if (i >= c.length) { this.reading = false; return; }
            const d = c[i];
            i += 1;
            this._speakDigit(d);
            const gap = (i < c.length && i % 3 === 0) ? pace.group : pace.digit;
            this._timer(this.SAY_MS[Number(d)] + gap, step);
        };
        this._timer(250, step);
    },

    _newReadId: function() {
        this.readCount += 1;                  // never reused, so an old reading can't wake up
        this.readId = this.readCount;
        return this.readId;
    },

    _codeSpoken: function(c) {
        return c.slice(0, 3).split("").join(" ") + ", " + c.slice(3).split("").join(" ");
    },

    // On screen: the code, or with Codes read once, hidden after the reading.
    _codeShown: function() {
        const c = (this.opt.once.id === "on" && !this.reading) ? "??????" : this.code;
        return c.slice(0, 3) + " " + c.slice(3);
    },

    _codeDone: function() {
        this.readId = null;
        this.code = null;
        this.done += 1;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
        this._gain(this.stage.gainCode);
        this._render();
        if (this.done >= this.stage.count) { this._later(500, () => this._stageCleared()); return; }
        // Commander Keyboard tries to "remember" after codes 1, 3 and 5.
        if (this.done % 2 === 1 && this.ckLeft.length) {
            const id = this.ckLeft.splice(Math.floor(Math.random() * this.ckLeft.length), 1)[0];
            this._later(500, () => {
                this._brief([id], () => {
                    this.state = "PLAYING";
                    this.lastTick = Date.now();
                    this._nextCode();
                });
            });
            return;
        }
        this._later(700, () => this._nextCode());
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
                this._gain(s.gain);
                this._render();
                this._later(250, () => this._nextCall());
            } else {
                KC.track.miss(this.target, ch);
                this._miss(s.miss);
                if (this.state === "PLAYING" && this.target) this._say(`Type ${this._keyName(this.target)}.`);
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
                this._gain(s.gain);
                if (this.done >= s.count) { this._stageCleared(); return; }
                if (this.queue.length) this._speakDigit(this.queue[0]);
                this._render();
            } else {
                KC.track.miss(this.queue[0], ch);
                this._miss(s.miss);
                if (this.state === "PLAYING" && this.queue.length) this._speakDigit(this.queue[0]);
            }
            return;
        }

        if (s.kind === "codes") {
            if (!this.code) { if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait'); return; }
            this.keys += 1;
            if (ch === this.code[this.pos]) {
                KC.track.hit(ch);
                this.pos += 1;
                this._gain(s.gainDigit);
                if (this.pos >= this.code.length) { this._codeDone(); return; }
                if (KC.audio && KC.audio.playSound) KC.audio.playSound('click');
                this._render();
            } else {
                KC.track.miss(this.code[this.pos], ch);
                this._miss(s.miss);
                if (this.state === "PLAYING" && this.code) {
                    // Still being read: Belle picks up again from the digit
                    // you need, so the rest of the code isn't lost.
                    if (this.reading && this.readId !== null) { this._readCode(this.code, this.pos); return; }
                    this._say(`Next digit: ${this.code[this.pos]}.`);
                }
            }
        }
    },

    _miss: function(x) {
        this.errors += 1;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
        this._lose(x);
        this._render();
    },

    _stabText: function() {
        return `Stability ${Math.round(this.stability)} percent.`;
    },

    // Space: what to type now, and the stability.
    _repeat: function() {
        const h = this._stabText();
        const s = this.stage;
        if (s.kind === "calls" && this.target) {
            this._speakCall();
            this._say(`Type ${this._keyName(this.target)}. ${h}`);
        } else if (s.kind === "stream") {
            if (this.queue.length) {
                this._speakDigit(this.queue[0]);
                this._say(`Front: ${this.queue[0]}. ${this.queue.length} in the swarm. ${h}`);
            } else {
                this._say(`Swarm empty. ${h}`);
            }
        } else if (s.kind === "codes" && this.code) {
            const typed = this.pos ? ` You have typed ${this.pos} of 6.` : "";
            if (this.opt.once.id === "on") { this._say(`${h}${typed} Codes are read once.`); return; }   // v3.151.1
            this._say(`${h}${typed}`);
            this.firstRead = false;
            this._readCode(this.code, 0);
        } else {
            this._say(h);
        }
    },

    // Stage 3. Tab (restOnly) says the digits still to type; Slash the whole code.
    _spellCode: function(restOnly) {
        if (!this.code) return;
        // v3.151.1: a wrong digit still tells you the one you need.
        if (this.opt.once.id === "on") { this._say(`Codes are read once. You have typed ${this.pos} of 6. If you forget, guess, and you hear the digit you need.`); return; }
        this.readId = null;
        if (restOnly && this.pos > 0) {
            this._say(`Digits left: ${this.code.slice(this.pos).split("").join(" ")}.`);
        } else {
            this._say(`The code: ${this._codeSpoken(this.code)}.`);
        }
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */

    _finish: function() {
        this._newToken();
        this._stopHum();
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
        this.state = "COMPLETE";
        const rec = this._getRecord();
        const firstTime = rec.core_stability !== true;
        const pace = this.PACES[this.paceId];
        const hard = KC.bossOptions.pay(this.opt, [{ bonus: pace.bonus, label: `${pace.name} number pace` }]);   // v3.151.1
        const pay = KC.economy.pay({
            id: this.id, name: "The Core", level: [this.paceId].concat(KC.bossOptions.pay(this.opt).names).join(" + "), bonus: hard.extra, bonusLabel: hard.text, keys: this.keys, errors: this.errors,
            durationMs: Date.now() - this.startTime, result: "cleared", firstClear: firstTime
        });
        const blocks = pay.vouchers;
        this._recordWin();
        if (KC.hub && KC.hub.showVictory) KC.hub.showVictory("core");

        const secs = Math.round((Date.now() - this.startTime) / 1000);
        const mins = Math.floor(secs / 60), rest = secs % 60;
        const time = `${mins} ${mins === 1 ? "minute" : "minutes"} ${rest} ${rest === 1 ? "second" : "seconds"}`;
        const acc = this.keys ? Math.round(100 * Math.max(0, this.keys - this.errors) / this.keys) : 100;
        const b = this.breaches;
        this.resultLines = [
            "The Core: stable",
            `Core breaches: ${b} (stage 1: ${this.breachByStage[0]}, stage 2: ${this.breachByStage[1]}, stage 3: ${this.breachByStage[2]})`,
            `Accuracy: ${acc}%`,
            `Lowest stability: ${Math.round(this.lowest)}%`,
            `Time: ${time}`,
            firstTime ? "Core Stability: earned" : "Core Stability: already yours",
            `Number pace: ${pace.name}`,
            `Earned ${blocks} store vouchers${hard.tail}${KC.economy.voucherNote()}`
        ];
        this.resultLines.push(KC.RESULTS_EXIT_LINE);
        this.resultIndex = 0;
        this._renderResults();
        const bText = b === 0 ? "with no breaches" : `with ${b} ${b === 1 ? "breach" : "breaches"}`;
        const prize = firstTime ? "You earned Core Stability and" : "You earned";
        this._say(`The Core is stable, ${bText}. Accuracy ${acc} percent. ${prize} ${blocks} store vouchers${hard.tail}. Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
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

    // mission_records["D02-CORE"] = { talked: {vger}, core_stability,
    // tries, wins, best_breaches }. Crew Comms writes `talked` here too.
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
        rec.core_stability = true;
        rec.best_breaches = (typeof rec.best_breaches === "number") ? Math.min(rec.best_breaches, this.breaches) : this.breaches;
        p.mission_records[this.id] = rec;
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    /* ====================================================================
     *  The Core's hum (Web Audio): two tones that drift apart and throb as
     *  stability falls, and merge into one steady note when it is stable.
     * ==================================================================== */

    BASE_HZ: 98,
    HUM_GAIN: 0.06,

    _startHum: function() {
        this._stopHum();
        const ctx = KC.audio && KC.audio.ctx;
        if (!ctx) return;
        if (ctx.state === "suspended") ctx.resume();
        try {
            const master = ctx.createGain();
            master.gain.value = 0;
            master.connect(ctx.destination);
            const throb = ctx.createGain();            // the wobble: gain swayed by an LFO
            throb.gain.value = 1;
            throb.connect(master);
            const lp = ctx.createBiquadFilter();
            lp.type = "lowpass"; lp.frequency.value = 500;
            lp.connect(throb);
            const a = ctx.createOscillator(), b = ctx.createOscillator();
            a.type = "sawtooth"; b.type = "sawtooth";
            a.frequency.value = this.BASE_HZ;
            b.frequency.value = this.BASE_HZ + 4;
            a.connect(lp); b.connect(lp);
            const lfo = ctx.createOscillator();
            lfo.type = "sine"; lfo.frequency.value = 1;
            const depth = ctx.createGain();
            depth.gain.value = 0;
            lfo.connect(depth); depth.connect(throb.gain);
            a.start(); b.start(); lfo.start();
            master.gain.setTargetAtTime(this.HUM_GAIN, ctx.currentTime, 0.6);
            this.hum = { master, throb, lp, a, b, lfo, depth };
            this._updateHum();
        } catch (err) {
            console.warn("Core hum failed:", err);
            this.hum = null;
        }
    },

    _updateHum: function() {
        const h = this.hum;
        const ctx = KC.audio && KC.audio.ctx;
        if (!h || !ctx) return;
        const w = 1 - this.stability / 100;           // 0 = steady, 1 = about to breach
        const now = ctx.currentTime;
        h.b.frequency.setTargetAtTime(this.BASE_HZ + 0.2 + 8 * w, now, 0.4);
        h.lp.frequency.setTargetAtTime(360 + 500 * w, now, 0.4);
        h.lfo.frequency.setTargetAtTime(0.6 + 3 * w, now, 0.4);
        h.depth.gain.setTargetAtTime(0.55 * w, now, 0.4);
    },

    _stopHum: function() {
        const h = this.hum;
        this.hum = null;
        if (!h) return;
        try { h.a.stop(); h.b.stop(); h.lfo.stop(); h.master.disconnect(); } catch (err) { /* already stopped */ }
    },

    /* ====================================================================
     *  Helpers
     * ==================================================================== */

    _hasSfx: function(key) {
        return !!(GAME_DATA.audio_bank && GAME_DATA.audio_bank[key] && KC.audio && KC.audio.playSFX);
    },

    // Visual only. Low-vision players see the stability bar and the target.
    _render: function() {
        if (!KC.els || !KC.els.displayText || !this.stage) return;
        const st = Math.round(this.stability);
        const filled = Math.round(st / 5);
        const bar = "#".repeat(filled) + "-".repeat(20 - filled);
        let body = "";
        const s = this.stage;
        if (this.state === "BREACH") body = "!!! CORE BREACH !!!\nREBOOTING. STAGE RESTARTS.";
        else if (s.kind === "calls") body = `TARGET: ${this.target ? this._keyName(this.target).toUpperCase() + "  (" + this.callWord.toUpperCase().replace(/_/g, " ") + ")" : "..."}\nCALLS: ${this.issued} / ${s.count}`;
        else if (s.kind === "stream") body = `SWARM: [ ${this.queue.join(" ")} ]  ${this.queue.length} / ${s.maxQueue}\nSQUASHED: ${this.done} / ${s.count}`;
        else if (s.kind === "codes") body = `CODE: ${!this.code ? "..." : this._codeShown()}\nTYPED: ${this.code ? this.code.slice(0, this.pos) : ""}_\nCODES: ${this.done} / ${s.count}`;
        const keys = s.kind === "calls" ? "Bottom row keys, period and comma" : "Number keys";
        KC.els.displayText.textContent =
            `THE CORE — STAGE ${s.id} OF 3: ${s.name.toUpperCase()}\n\n` +
            `STABILITY [${bar}] ${st}%\nBREACHES: ${this.breaches}\n\n${body}\n\n` +
            `[${keys}. Space or Up Arrow: repeat and stability. ${this.opt.once.id === "on" ? "" : "Tab: digits left. "}${this.opt.once.id === "on" ? "" : "Slash: the whole code. "}Esc: leave]`;
    },

    // Briefing lines in turn; Enter skips to `then`.
    _brief: function(ids, then) {
        const tok = this._newToken();
        this.readId = null;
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
        const l = GAME_DATA.core_lines[id];
        return l ? `${l[0]}: ${l[1]}` : "";
    },

    // One voice line: the clip core_<id> if present, else the screen reader.
    _playLine: function(id, tok, done) {
        const cb = (typeof done === "function") ? done : function () {};
        const key = "core_" + id;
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
        const key = "core_" + id;
        if (this._hasSfx(key)) KC.audio.playSFX(key);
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

    // A plain timer that stop() clears (the reading checks its own ids).
    _timer: function(ms, fn) {
        const t = setTimeout(fn, ms);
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
