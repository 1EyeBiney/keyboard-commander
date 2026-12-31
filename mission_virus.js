/* mission_virus.js - v0.1.0 (game v3.149.0)
 *
 * "The Virus" — the Medbay Deck (Deck 3) boss. Beating it gives the Antivirus
 * Patch, the pass for the lift to Tactical. Plan: docs/missions/the_virus_plan.md
 * (Brian approved 2026-12-18).
 *
 * Story  : The virus came aboard in a fish tank screensaver. It bubbles, and
 *          it talks like a smug relaxation app. It eats small letters, but
 *          capitals are too big for it to swallow, so capitals are the medicine.
 * Meter  : Infection, 0 to 100. It rises on its own, faster as a stage goes
 *          on; right keys bring it down. The sound is bubbles: slow and low
 *          when the infection is low, fast, high and crowded as it climbs.
 *          Snippy warns at 75. At 100 there is an outbreak: only the stage
 *          you were on starts again (the Incinerator rule).
 * Stages : 1 Pop the Bubbles — Belle calls one capital; type it in time.
 *          2 The Outbreak    — capitals and small letters, mixed, stream in;
 *                              type the one at the front. Wrong case = miss.
 *          3 The Cure        — 8 first names with their capital, then the
 *                              uninstall order, Belle spelling each letter:
 *                              Uninstall Relaxing Aquarium Deluxe. The
 *                              infection holds still for the order.
 * Shift  : left-hand letters take Right Shift, right-hand letters Left Shift.
 *          Wrong Shift: the letter counts, Didja zaps, infection +ZAP_RISE.
 *          Follows Shift Change's Shift Shocks, Belle and Didja settings.
 * Controls: Space, Up Arrow or Shift Tab repeats and says the infection.
 *          Tab says what is left of a name or word, Slash spells it.
 *          Enter skips a briefing. Escape: kc_abandon.js.
 * Talking task: a Crew Comms talk with Doctor Didja (conversation "didja" in
 *          mission_comms.js, the first that needs capitals) unlocks the fight.
 * Audio  : every line has a clip key virus_<line id>. Until a clip is in
 *          audio_bank the screen reader reads it. The bubbles are synthesised.
 *          Reused clips (no new recording): Belle's capitals, small letters
 *          and names, and Didja's zap and "small" clips, from Shift Change.
 *
 * Sentinel Compliance:
 *   S1 — strict === checks on state, keys and stage ids.
 *   S2 — every async step captures `dictationId` and aborts on token drift.
 *   S3 — stop() clears timeouts, the tick, the token, listeners and all audio.
 *   S4 — `if (e.repeat)` is the absolute first gate in handleInput.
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

// Tuning. Infection is percent; rates are percent per second. `rise` is The
// Core's drain and `cure` its gain, the other way up. Windows are longer than
// the Core's because a capital takes two hands. Check: node tools/virus_sim.js
GAME_DATA.virus_stages = [
    {
        id: 1, kind: "calls", name: "Pop the Bubbles",
        count: 16, start: 20,
        riseStart: 1.6, riseEnd: 2.6,
        windowStart: 3800, windowEnd: 2300,       // ms to answer each call
        cure: 6, miss: 7, timeout: 10
    },
    {
        id: 2, kind: "stream", name: "The Outbreak",
        count: 30, capitals: 15, start: 25,
        riseStart: 1.0, riseEnd: 1.7, perQueued: 0.6,
        dropStart: 2400, dropEnd: 1950,           // ms between letters
        maxQueue: 6, overflow: 8,
        cure: 4, miss: 6
    },
    {
        id: 3, kind: "names", name: "The Cure",
        count: 8, start: 30,
        riseStart: 0.7, riseEnd: 1.25,
        cureLetter: 1.2, cureName: 5, miss: 5
    }
];

// v3.150.2 (Brian): harder options, each a setup row with its own extra Data
// Blocks for a win. The easier choice comes first and is the default.
// Saved as profile.settings.virus = { spelling, speed, strict }.
GAME_DATA.virus_options = {
    voice: { name: "Prompt voice", plain: true, choices: [   // v3.159.0: no longer borrowed from Shift Change
        { id: "belle",  name: "Belle",         bonus: 0, text: "she says what to type" },
        { id: "reader", name: "Screen reader", bonus: 0, text: "it says what to type" } ] },
    spelling: { name: "Spelling help", choices: [
        { id: "on",     name: "On",  bonus: 0,  text: "Belle spells every name and word" },
        { id: "off",    name: "Off", bonus: 10, text: "Belle says each name and word, and does not spell it", label: "Spelling help off" } ] },
    speed: { name: "Infection speed", choices: [
        { id: "steady", name: "Steady", bonus: 0,  text: "the normal speed", rise: 1, window: 1, drop: 1 },
        { id: "fast",   name: "Fast",   bonus: 10, text: "the infection rises faster, and the letters come sooner", label: "Fast infection", rise: 1.5, window: 0.85, drop: 0.75 } ] },
    strict: { name: "Strict Shift", choices: [
        { id: "off",    name: "Off", bonus: 0,  text: "a wrong Shift key still types the letter" },
        { id: "on",     name: "On",  bonus: 10, text: "a wrong Shift key does not count, and you type the letter again", label: "Strict Shift" } ] }
};

// The program's full name, as the uninstall order.
GAME_DATA.virus_order = ["Uninstall", "Relaxing", "Aquarium", "Deluxe"];

// Voice lines: [speaker, text]. Clip key = "virus_" + id.
GAME_DATA.virus_lines = {
    stage1:    ["Snippy", "Stage one. Pop the bubbles. The virus eats small letters, but capitals get stuck in its throat. Belle calls a capital, and you type it before the bubble gets away. Remember to hold Shift with your other hand."],
    stage1_in: ["The Virus", "Welcome to your calm place. Breathe in. Breathe out. Delete your files."],
    stage2:    ["Snippy", "Stage two. The outbreak. Capitals and small letters, all mixed up. Type the one at the front. If Belle says cap, use Shift. If she doesn't, let go of it."],
    stage2_in: ["The Virus", "You seem tense. Let me relax your whole ship."],
    stage3:    ["Snippy", "Stage three. The cure. The virus has made eight patients' names small. Type each name with its capital to cure them. Belle will spell it for you. No need to press Enter."],
    stage3_off: ["Snippy", "Stage three. The cure. The virus has made eight patients' names small. Type each name with its capital to cure them. Spelling help is off, so listen closely. No need to press Enter."],
    stage3_in: ["The Virus", "Names are so heavy. Let them float away."],
    retry:     ["Snippy", "Quarantine restored. Same stage, from the top."],
    warn_1:    ["Snippy", "Infection at seventy five percent! Capitals, Cadet!"],
    warn_2:    ["Snippy", "It is getting very bubbly in here."],
    warn_3:    ["Snippy", "Infection critical. Doctor Didja is hiding behind a smaller doctor."],
    out_1:     ["The Virus", "Ahh. Feel your files drift away."],
    out_2:     ["The Virus", "So calm. So wet."],
    out_3:     ["The Virus", "You did your best. That is what makes it so relaxing."],
    cleared1:  ["Snippy", "Bubbles popped. Now it is angry. In a very soothing way."],
    cleared2:  ["Snippy", "Outbreak contained. One stage left. The patients need their names back."],
    order_1:   ["Snippy", "Patients cured. Now I can uninstall it for good. I just need the program's full name. Does anybody know its full name? Anybody?"],
    order_2:   ["Commander Keyboard", "Hypothetically. If somebody had installed some fish. It might have been called Relaxing Aquarium Deluxe."],
    order_3:   ["Snippy", "Hypothetically, I am writing that down. Cadet, type the uninstall order, one word at a time, with a capital on each. Belle will spell it for you. The infection is holding still. Start with Uninstall. Capitalized, of course."],
    order_3_off: ["Snippy", "Hypothetically, I am writing that down. Cadet, type the uninstall order, one word at a time, with a capital on each. The infection is holding still. Start with Uninstall. Capitalized, of course."],
    beg_1:     ["The Virus", "Let us not rush into this."],
    beg_2:     ["The Virus", "I do not feel relaxed."],
    beg_3:     ["The Virus", "Not the little castle!"],
    win_in:    ["The Virus", "Goodbye. You have been. Very. Stressful."],
    win_ck:    ["Commander Keyboard", "It was me. It said Deluxe. I thought Deluxe meant safe. And it had a little castle."],
    win_sn:    ["Snippy", "He typed it in with two fingers. I am adding this to the file."],
    win_dr:    ["Doctor Didja", "It is cured! Without a reboot! I must lie down."],
    win:       ["Snippy", "The virus is gone, Cadet. Here is the Antivirus Patch, your pass for the lift to Tactical."]
};

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.virus
 *  Right keys are NOT prevented, so the screen reader echoes them.
 * ========================================================================= */
KC.handlers.virus = {

    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (ABSOLUTE first gate) --------------------
        if (e.repeat) { if (e.key === "Tab" || (typeof e.key === "string" && e.key.length === 1)) e.preventDefault(); return; }

        const m = KC.mission.virus;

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

        // Caps Lock: the fight waits until it is off.
        const caps = (typeof e.getModifierState === "function") && e.getModifierState("CapsLock");
        if (e.key === "CapsLock") { m._setCaps(caps); return; }
        if (m.capsPaused && !caps) m._setCaps(false);

        // Repeat keys (v3.86.0 standard).
        if (e.key === " " || e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
            e.preventDefault();
            m._repeat();
            return;
        }
        if (e.key === "Tab") { e.preventDefault(); m._tabHelp(); return; }
        if (e.key === "/" || e.key === "?") { e.preventDefault(); m._slashHelp(); return; }

        if (typeof e.key === "string" && /^[A-Za-z]$/.test(e.key)) {
            if (caps) { e.preventDefault(); m._setCaps(true); return; }
            if (!m._key(e.key)) e.preventDefault();          // only right letters reach the field
            return;
        }
        if (e.key === "Enter" || e.key === "Backspace" || (typeof e.key === "string" && e.key.length === 1)) e.preventDefault();
    },

    endMission: function() {
        KC.mission.virus.exitToHub();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.virus
 * ========================================================================= */
KC.mission.virus = {
    id: "D03-VIRUS",

    /* -------- runtime fields -------- */
    isActive:    false,
    state:       "IDLE",     // IDLE | BRIEFING | PLAYING | OUTBREAK | CLEARED | COMPLETE | EXITING
    dictationId: null,
    timeouts:    [],
    tickTimer:   null,
    lastTick:    0,
    briefSkip:   null,
    cfg:         { shocks: true, belle: true, didja: true },

    stageIdx:    0,
    stage:       null,
    infection:   0,
    highest:     0,
    warned:      false,
    warnIndex:   0,
    outIndex:    0,
    outbreaks:   0,
    outByStage:  [0, 0, 0],
    keys:        0,
    errors:      0,
    zaps:        0,
    stageZaps:   0,
    capMiss:     {},         // capital letter -> misses and timeouts
    startTime:   0,
    capsPaused:  false,
    shiftHeld:   { left: false, right: false },

    // per stage
    issued:      0,
    done:        0,
    plan:        [],         // stages 1 and 2: the letters to come; stage 3: names
    target:      null,       // stage 1: the letter; stage 3: the name or word
    pos:         0,
    queue:       [],         // stage 2
    callElapsed: 0,
    callWindow:  0,
    dropAcc:     0,
    ordering:    false,      // stage 3: typing the uninstall order
    orderIdx:    0,
    idleMs:      0,
    holdMs:      0,          // the fight waits while something is being said
    holdThen:    null,
    nextBubble:  0,

    TICK_MS: 100,
    WARN_AT: 75,
    WARN_RESET: 60,
    ZAP_RISE: 3,
    ZAP_LECTURES: 3,         // per stage; later zaps are just the sound
    IDLE_MS: 8000,
    HINT_MS: 6000,           // uninstall order: a pause this long and Belle gives the next letter

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    // The chosen setting of one option; the first (easier) when none is saved.
    savedOption: function(key) {
        const s = (KC.state && KC.state.profile && KC.state.profile.settings && KC.state.profile.settings.virus) || {};
        const list = GAME_DATA.virus_options[key].choices;
        return list.find(c => c.id === s[key]) || list[0];
    },

    init: function() {
        this.stop();                                         // S3
        const s = (KC.state && KC.state.profile && KC.state.profile.settings && KC.state.profile.settings.shift) || {};
        this.cfg = { shocks: s.shocks !== false, belle: this.savedOption("voice").id !== "reader", didja: true };
        this.opt = {};
        Object.keys(GAME_DATA.virus_options).forEach(k => { this.opt[k] = this.savedOption(k); });
        this.spells = this.opt.spelling.id === "on";
        this.strict = this.opt.strict.id === "on";
        this.isActive    = true;
        this.stageIdx    = 0;
        this.infection   = 0;
        this.highest     = 0;
        this.outbreaks   = 0;
        this.outByStage  = [0, 0, 0];
        this.warnIndex   = 0;
        this.outIndex    = 0;
        this.keys        = 0;
        this.errors      = 0;
        this.zaps        = 0;
        this.capMiss     = {};
        this.startTime   = Date.now();
        this.resultLines = null;
        this.capsPaused  = false;
        this.shiftHeld   = { left: false, right: false };
        this.state       = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = "The Virus";
    },

    start: function() {
        if (!this.isActive) return;
        this._countTry();
        KC.mission.shift._listenShift.call(this, true);      // which Shift is held
        KC.mission.shift.preloadVoices();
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
        this._endHold();
        if (KC.mission.shift) KC.mission.shift._listenShift.call(this, false);
        this._vStop();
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
        if (KC.hub && KC.hub.enterVirusSetup)     KC.hub.enterVirusSetup(true);
    },

    /* ====================================================================
     *  Stages
     * ==================================================================== */

    _startStage: function(idx, isRetry) {
        const stages = GAME_DATA.virus_stages;
        if (idx < 0 || idx >= stages.length) { this._win(); return; }   // S1
        this.stageIdx    = idx;
        this.stage       = stages[idx];
        this.issued      = 0;
        this.done        = 0;
        this.target      = null;
        this.pos         = 0;
        this.queue       = [];
        this.callElapsed = 0;
        this.dropAcc     = 0;
        this.ordering    = false;
        this.orderIdx    = 0;
        this.stageZaps   = 0;
        this._endHold();
        this.infection   = this.stage.start;
        this.warned      = false;
        this.plan        = this._makePlan(this.stage);
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();

        const n = this.stage.id;
        const lines = isRetry ? ["retry"] : [(n === 3 && !this.spells) ? "stage3_off" : "stage" + n, "stage" + n + "_in"];
        this._brief(lines, () => this._go());
    },

    _shuffle: function(a) {
        a = a.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    },

    // Capitals are split evenly between the hands, so both Shift keys get
    // the same work.
    _capitals: function(n) {
        const left = GAME_DATA.shift.leftHand.split("");
        const right = "abcdefghijklmnopqrstuvwxyz".split("").filter(c => left.indexOf(c) === -1);
        const half = Math.ceil(n / 2);
        return this._shuffle(this._shuffle(left).slice(0, half).concat(this._shuffle(right).slice(0, n - half))).map(c => c.toUpperCase());
    },

    _makePlan: function(s) {
        if (s.kind === "calls") return this._capitals(s.count);
        if (s.kind === "stream") {
            const abc = this._shuffle("abcdefghijklmnopqrstuvwxyz".split(""));
            const list = this._capitals(s.capitals).concat(abc.slice(0, s.count - s.capitals));
            // No letter twice running, in either case.
            let p = this._shuffle(list);
            for (let t = 0; t < 50 && p.some((c, i) => i > 0 && c.toLowerCase() === p[i - 1].toLowerCase()); t++) p = this._shuffle(list);
            return p;
        }
        const d = GAME_DATA.shift;
        const names = d.crew.concat(d.nightShift, d.cows, d.chickens).filter(x => x.length <= 6);
        return this._shuffle(names).slice(0, s.count);
    },

    // A rising "power up" tone, then play begins.
    _go: function() {
        const tok = this._newToken();
        this.state = "CLEARED";                    // keys ignored for a moment
        this._say(`Stage ${this.stage.id}: ${this.stage.name}. Go!`);
        if (KC.audio && KC.audio.playSynth) KC.audio.playSynth(17);
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._resumeTick();
            if (this.stage.kind === "calls")  this._nextCall();
            if (this.stage.kind === "stream") this._drop();
            if (this.stage.kind === "names")  this._nextName();
        }, 1700);
        this.timeouts.push(t);
    },

    _resumeTick: function() {
        this.state = "PLAYING";
        this.lastTick = Date.now();
        this.idleMs = 0;
        this.nextBubble = 0;
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = setInterval(() => this._tick(), this.TICK_MS);
    },

    _progress: function() {
        return Math.max(0, Math.min(1, this.done / Math.max(1, this.stage.count)));
    },

    _lerp: function(a, b, p) { return a + (b - a) * p; },

    // The infection rises on its own; stage 1 bubbles get away; stage 2
    // letters arrive. Frozen while the game is not in ACTIVE_TYPING (focus
    // lost), with Caps Lock on, during briefings and while a hold lasts.
    _tick: function() {
        const now = Date.now();
        const dt = Math.min(500, now - this.lastTick);
        this.lastTick = now;
        if (!this.isActive || this.state !== "PLAYING") return;
        if (!KC.state || KC.state.status !== "ACTIVE_TYPING" || this.capsPaused) return;
        this._bubbles(dt);

        if (this.holdMs > 0) {
            this.holdMs -= dt;
            if (this.holdMs > 0) return;
            const then = this.holdThen;
            this._endHold();
            if (then) then();
            return;
        }

        const s = this.stage;
        // The uninstall order has no timer (Brian): only mistakes raise it.
        if (!this.ordering) {
            let rate = this._lerp(s.riseStart, s.riseEnd, this._progress());
            if (s.kind === "stream") rate += s.perQueued * this.queue.length;
            this._rise(rate * this.opt.speed.rise * dt / 1000);
            if (this.state !== "PLAYING") return;           // outbreak
            if (this.holdMs > 0) return;                    // a warning is being said
        }

        if (s.kind === "calls" && this.target) {
            this.callElapsed += dt;
            if (this.callElapsed >= this.callWindow) this._callTimeout();
        } else if (s.kind === "stream" && this.issued < s.count) {
            this.dropAcc += dt;
            const interval = this.opt.speed.drop * this._lerp(s.dropStart, s.dropEnd, this.issued / s.count);
            if (this.dropAcc >= interval) { this.dropAcc = 0; this._drop(); }
        }

        // Idle prompt: the target again, as in the other missions.
        if (s.kind !== "calls") {
            this.idleMs += dt;
            if (this.idleMs >= (this.ordering ? this.HINT_MS : this.IDLE_MS)) { this.idleMs = 0; this._sayTarget(false, this.ordering); }
        }
        this._render();
    },

    _rise: function(x) {
        this.infection = Math.max(0, Math.min(100, this.infection + x));
        if (this.infection > this.highest) this.highest = this.infection;
        if (this.infection >= 100) { this._outbreak(); return; }
        if (!this.warned && this.infection >= this.WARN_AT) {
            this.warned = true;
            const id = "warn_" + ((this.warnIndex % 3) + 1);
            this.warnIndex += 1;
            const alarm = this._hasSfx("inc_sfx_alarm") ? 900 : 0;
            if (alarm) KC.audio.playSFX("inc_sfx_alarm");
            this._vStop();
            // The fight waits for the warning, so it never covers Belle.
            this._hold(alarm + 400 + this._lineText(id).length * 55, this.holdThen || (() => this._sayTarget()));
            this._later(alarm, () => { if (this.holdMs > 0) this._sayLine(id); });
        }
    },

    _cure: function(x) {
        this.infection = Math.max(0, this.infection - x);
        if (this.warned && this.infection < this.WARN_RESET) this.warned = false;
    },

    // The fight waits `ms`, then runs `then`. A right key ends it early.
    _hold: function(ms, then) {
        this.holdMs = ms;
        this.holdThen = then || null;
    },
    _endHold: function() {
        this.holdMs = 0;
        this.holdThen = null;
    },
    // Run fn in ms; if the fight is already waiting, when the wait ends.
    _soon: function(ms, fn) {
        if (this.holdMs > 0) { this.holdThen = fn; return; }
        this._later(ms, fn);
    },

    _outbreak: function() {
        const tok = this._newToken();
        this._vStop();
        this._endHold();
        this._clearTyped();
        this.state = "OUTBREAK";
        this.outbreaks += 1;
        this.outByStage[this.stageIdx] += 1;
        this.target = null;
        this.queue = [];
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        for (let i = 0; i < 14; i++) this._blip(i * 0.07, 1);
        this._render();
        // In the uninstall order only the order restarts, not the patients.
        const order = this.ordering;
        this._say(order ? "Outbreak! The uninstall order restarts." : `Outbreak! Stage ${this.stage.id} restarts.`);
        const id = "out_" + ((this.outIndex % 3) + 1);
        this.outIndex += 1;
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._playLine(id, tok, () => {
                if (this.dictationId !== tok) return;        // S2
                if (order) {
                    this.orderIdx = 0;
                    this.infection = this.stage.start;
                    this.warned = false;
                    this._nextWord();
                    return;
                }
                this._startStage(this.stageIdx, true);
            });
        }, 2600);
        this.timeouts.push(t);
    },

    _stageCleared: function() {
        const tok = this._newToken();
        this._vStop();
        this._endHold();
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Stage clear");
        this.state = "CLEARED";
        this.target = null;
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
        this._render();
        const last = this.stageIdx >= GAME_DATA.virus_stages.length - 1;
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (last) { this._win(); return; }
            this._brief(["cleared" + this.stage.id], () => this._startStage(this.stageIdx + 1, false));
        }, 700);
        this.timeouts.push(t);
    },

    _win: function() {
        this.infection = 0;
        this._render();
        this._brief(["win_in", "win_ck", "win_sn", "win_dr", "win"], () => this._finish());
    },

    // Keys reach #input-trap so the screen reader echoes them; empty it as
    // play moves on, or the results screen reads them all back (v3.65.1).
    _clearTyped: function() {
        if (KC.input && KC.input.flush) KC.input.flush();
        setTimeout(() => { if (KC.input && KC.input.flush) KC.input.flush(); }, 0);
    },

    /* ====================================================================
     *  Stage 1 — Pop the Bubbles (calls)
     * ==================================================================== */

    _nextCall: function() {
        if (this.state !== "PLAYING") return;
        this._clearTyped();
        const s = this.stage;
        if (this.issued >= s.count) { this._stageCleared(); return; }
        this.target = this.plan[this.issued];
        this.issued += 1;
        this.callElapsed = 0;
        this.callWindow = this.opt.speed.window * this._lerp(s.windowStart, s.windowEnd, (this.issued - 1) / Math.max(1, s.count - 1));
        KC.track.ask();
        this._sayTarget();
        this._render();
    },

    _callTimeout: function() {
        const missed = this.target;
        KC.track.late(missed);
        this.target = null;
        this.errors += 1;
        this._countCapMiss(missed);
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
        this._rise(this.stage.timeout);
        if (this.state !== "PLAYING") return;
        if (this.holdMs <= 0) this._say(`Missed ${this._label(missed)}.`);
        this._soon(1200, () => this._nextCall());
    },

    /* ====================================================================
     *  Stage 2 — The Outbreak (stream)
     * ==================================================================== */

    _drop: function() {
        if (this.state !== "PLAYING") return;
        const s = this.stage;
        if (this.issued >= s.count) return;
        if (this.queue.length >= s.maxQueue) {
            this._blip(0, 1); this._blip(0.06, 1);
            this._rise(s.overflow);
            return;
        }
        this.queue.push(this.plan[this.issued]);
        this.issued += 1;
        if (this.queue.length === 1) { this.idleMs = 0; this._sayTarget(); }
        this._render();
    },

    /* ====================================================================
     *  Stage 3 — The Cure (names, then the uninstall order)
     * ==================================================================== */

    _nextName: function() {
        if (this.state !== "PLAYING") return;
        if (this.done >= this.stage.count) { this._startOrder(); return; }
        this._clearTyped();
        this.target = this.plan[this.done];
        this.pos = 0;
        this.idleMs = 0;
        this._sayTarget();
        this._render();
    },

    _startOrder: function() {
        this._vStop();
        this._endHold();
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("The uninstall order");
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this.target = null;
        this.ordering = true;
        this.orderIdx = 0;
        // Mistakes count here too, so nobody starts the order close to an outbreak.
        this.infection = Math.min(this.infection, this.stage.start);
        this.warned = false;
        this._render();
        this._brief(["order_1", "order_2", this.spells ? "order_3" : "order_3_off"], () => this._nextWord());
    },

    _nextWord: function() {
        if (this.orderIdx >= GAME_DATA.virus_order.length) { this._stageCleared(); return; }
        this._newToken();
        this._clearTyped();
        this._resumeTick();
        this.target = GAME_DATA.virus_order[this.orderIdx];
        this.pos = 0;
        this._sayTarget();
        this._render();
    },

    _wordDone: function() {
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
        this.target = null;
        if (!this.ordering) {
            this.done += 1;
            this._cure(this.stage.cureName);
            this._render();
            this._soon(600, () => this._nextName());
            return;
        }
        this.orderIdx += 1;
        this._render();
        if (this.orderIdx >= GAME_DATA.virus_order.length) { this._later(400, () => this._stageCleared()); return; }
        // The virus begs between the words. Enter skips it.
        this._later(500, () => this._brief(["beg_" + this.orderIdx], () => this._nextWord()));
    },

    /* ====================================================================
     *  Keys. Returns true for a right letter (it reaches the field).
     * ==================================================================== */

    _wanted: function() {
        const k = this.stage.kind;
        if (k === "calls") return this.target;
        if (k === "stream") return this.queue.length ? this.queue[0] : null;
        return this.target ? this.target[this.pos] : null;
    },

    _key: function(ch) {
        const want = this._wanted();
        this.idleMs = 0;
        if (!want) { if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait'); return false; }
        const s = this.stage;
        this.keys += 1;

        if (ch !== want) {
            this.errors += 1;
            this._countCapMiss(want);
            KC.track.miss(want, ch);
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
            this._rise(s.miss);
            this._render();
            if (this.state === "PLAYING" && !this.holdThen) this._correct(ch, want);
            return false;
        }

        if (this.strict && this._handWrong(want)) { KC.track.miss(want, "other Shift"); this._refuse(want); return false; }
        KC.track.hit(want, s.kind === "calls");

        this._endHold();
        this._vStop();
        this._stopLine();
        const zapped = this._handWrong(want);
        if (zapped) {
            this.zaps += 1;
            this.stageZaps += 1;
        } else if (KC.audio && KC.audio.playSound) KC.audio.playSound('click');

        if (s.kind === "calls") {
            this.target = null;
            this.done += 1;
            this._cure(s.cure);
            this._after(zapped, want, 250, () => this._nextCall());
        } else if (s.kind === "stream") {
            this.queue.shift();
            this.done += 1;
            this._cure(s.cure);
            this._clearTyped();
            this._after(zapped, want, 0, this.done >= s.count ? () => this._stageCleared() : () => this._sayTarget());
        } else {
            this.pos += 1;
            this._cure(s.cureLetter);
            if (this.pos >= this.target.length) {
                this._after(zapped, want, 0, () => this._wordDone());
            } else if (!this.spells) {
                this._after(zapped, want, 0, null);
            } else {
                // Belle gives the next letter once the key's echo has begun.
                // (v3.150.1, Brian: patients' names too, not only the order.)
                const at = this.pos, word = this.target;
                this._after(zapped, want, 180, () => { if (this.target === word && this.pos === at) this._sayTarget(); });
            }
        }
        this._render();
        return true;
    },

    // Strict Shift: the wrong Shift key is a miss. A zap, then the letter and
    // the Shift it needs, while the fight waits.
    _refuse: function(ch) {
        this.errors += 1;
        this.zaps += 1;
        this._countCapMiss(ch);
        KC.mission.shift._sfx(Math.random() < 0.5 ? "sc_zap1" : "sc_zap2", 0.25);
        this._rise(this.ZAP_RISE);
        this._render();
        if (this.state !== "PLAYING" || this.holdThen) return;   // outbreak, or a line has the floor
        const left = this._shiftFor(ch) === "Left Shift";
        this._hold(this._voice([this._letterItem(ch), { id: left ? "sb_hold_left" : "sb_hold_right", text: `Hold ${this._shiftFor(ch)}.` }]), null);
    },

    // What follows a right letter. After a wrong Shift, Didja's zap is heard
    // first while the fight waits; after a few per stage it is only the sound.
    _after: function(zapped, ch, ms, then) {
        if (!zapped) {
            if (!then) return;
            if (ms > 0) this._soon(ms, then); else then();
            return;
        }
        KC.mission.shift._sfx(Math.random() < 0.5 ? "sc_zap1" : "sc_zap2", 0.25);
        this._rise(this.ZAP_RISE);
        if (this.state !== "PLAYING") return;                // outbreak
        if (this.holdMs > 0) { if (then) this.holdThen = then; return; }   // a warning took the floor
        let wait = 400;
        if (this.stageZaps <= this.ZAP_LECTURES) {
            const left = this._shiftFor(ch) === "Left Shift";
            wait = 150 + this._voice([
                { id: left ? "sd_zap_left" : "sd_zap_right", text: `Clear! Zap! ${this._shiftFor(ch)} for` },
                { id: `sd_cap_${ch.toLowerCase()}`, text: `${ch}.` }
            ]);
        }
        this._hold(wait, then);
    },

    // A miss: what was wanted, and the Shift key if the capital was missed.
    // The fight waits for it, so it costs the miss and no more.
    _correct: function(got, want) {
        const isCap = /[A-Z]/.test(want);
        let items = [this._letterItem(want)];
        if (isCap && got === want.toLowerCase()) {
            const left = this._shiftFor(want) === "Left Shift";
            items.push({ id: left ? "sb_hold_left" : "sb_hold_right", text: `Hold ${this._shiftFor(want)}.` });
        } else if (!isCap && got === want.toUpperCase()) {
            items = [{ id: `sd_small_${want}`, text: `Small ${want.toUpperCase()}.` }];
        }
        this._hold(this._voice(items), null);
    },

    _countCapMiss: function(ch) {
        if (ch && /[A-Z]/.test(ch)) this.capMiss[ch] = (this.capMiss[ch] || 0) + 1;
    },

    _shiftFor: function(ch) { return KC.mission.shift.shiftFor(ch); },

    // True when a capital was typed with the Shift on its own hand.
    _handWrong: function(ch) {
        if ((!this.cfg.shocks && !this.strict) || !/[A-Z]/.test(ch)) return false;
        const l = this.shiftHeld.left, r = this.shiftHeld.right;
        if (!l && !r) return false;                          // unknown
        return !(this._shiftFor(ch) === "Right Shift" ? r : l);
    },

    _setCaps: function(on) {
        if (on && !this.capsPaused) {
            this.capsPaused = true;
            this._vStop();
            this._say("Caps Lock is on, so the fight is paused. Turn Caps Lock off and use Shift.");
        } else if (!on && this.capsPaused) {
            this.capsPaused = false;
            this.lastTick = Date.now();
            this._say("Caps Lock off. Fighting on.");
            this._hold(1800, this.holdThen || (() => this._sayTarget()));
        }
        this._render();
    },

    /* ====================================================================
     *  Saying things
     * ==================================================================== */

    _label: function(ch) { return /[A-Z]/.test(ch) ? `cap ${ch}` : ch.toUpperCase(); },

    _letterItem: function(ch) {
        const low = ch.toLowerCase();
        return { id: /[A-Z]/.test(ch) ? `sb_cap_${low}` : `char_${low}_snu`, text: `${this._label(ch)}.` };
    },

    _spellItems: function(w) {
        return w.split("").map(ch => this._letterItem(ch));
    },

    // What to type now, in Belle's voice.
    // `whole`: say a patient's name again too, not only its next letter.
    // `hint`: the next letter, even with spelling help off.
    _sayTarget: function(whole, hint) {
        const want = this._wanted();
        if (!want || this.state !== "PLAYING") return;
        if (this.stage.kind !== "names") { this._voice([this._letterItem(want)]); return; }
        if (!this.ordering && (this.pos === 0 || whole === true)) {
            // A name, then its next letter. The fight waits while Belle says
            // them; a right key ends the wait, so nobody has to listen.
            this._hold(this._voice([{ id: `sb_n_${this.target.toLowerCase()}`, text: `cap ${this.target}.` }].concat(this.spells ? [this._letterItem(want)] : [])), null);
            return;
        }
        if (!this.ordering && !this.spells) { this._voice([{ id: `sb_n_${this.target.toLowerCase()}`, text: `cap ${this.target}.` }]); return; }
        if (this.pos > 0 && (this.spells || hint)) { this._voice([this._letterItem(want)]); return; }
        // A new word of the order: the word, then its first letter.
        const word = this.target;
        this._vStop();
        if (this.cfg.belle && this._hasSfx("virus_word_" + word.toLowerCase())) KC.audio.playSFX("virus_word_" + word.toLowerCase());
        else this._say(`Type cap ${word}.`);
        if (this.spells || hint) this._later(2300, () => { if (this.target === word && this.pos === 0) this._voice([this._letterItem(want)]); });
    },

    _infText: function() {
        return `Infection ${Math.round(this.infection)} percent.`;
    },

    // Space: the infection, then what to type. The screen reader goes first
    // and the fight waits, so Belle is never talked over.
    _repeat: function() {
        this.idleMs = 0;
        if (this.holdThen) return;                           // already being said, or a warning or zap is
        let h = this._infText();
        if (this.stage.kind === "stream") h += ` ${this.queue.length} waiting.`;
        if (this.stage.kind === "names" && !this.spells && this.pos > 0) h += ` You have typed ${this.target.slice(0, this.pos).toUpperCase().split("").join(", ")}.`;
        this._vStop();
        this._say(h);
        this._hold(500 + h.length * 55, () => this._sayTarget(true));
    },

    _tabHelp: function() { this._spellHelp(this.pos); },
    _slashHelp: function() { this._spellHelp(0); },

    _spellHelp: function(from) {
        this.idleMs = 0;
        if (this.stage.kind !== "names" || !this.target || !this.spells) { this._repeat(); return; }   // no spelling when the option is off
        if (this.holdThen) return;
        this._hold(this._voice(this._spellItems(this.target.slice(from))), null);
    },

    /* ====================================================================
     *  Clips: Belle's and Didja's from Shift Change, decoded once and shared
     *  with it. A missing clip (or voice off) goes to the screen reader.
     * ==================================================================== */
    _vSrc: [],
    voiceEnds: 0,

    _vHas: function(id) {
        if (id.indexOf("sd_") === 0 ? !this.cfg.didja : !this.cfg.belle) return false;
        return !!KC.mission.shift._vbuf[id];
    },

    _vStop: function() {
        (this._vSrc || []).forEach(s => { try { s.stop(); } catch (err) { /* done */ } });
        this._vSrc = [];
        this.voiceEnds = 0;
    },

    // Plays the items back to back and returns how long they take, in ms.
    // All clips, or all screen reader: never half and half.
    _voice: function(items) {
        this._vStop();
        const ctx = KC.mission.shift._vCtx();
        if (!ctx || !items.every(it => this._vHas(it.id))) {
            const text = items.map(it => it.text).join(" ");
            this._say(text);
            return 500 + text.length * 60;
        }
        if (ctx.state === "suspended" && ctx.resume) ctx.resume();
        const t0 = ctx.currentTime;
        let t = t0 + 0.04;
        items.forEach(it => {
            const src = ctx.createBufferSource();
            src.buffer = KC.mission.shift._vbuf[it.id];
            src.connect(ctx.destination);
            src.start(t);
            t += src.buffer.duration + 0.05;
            this._vSrc.push(src);
        });
        const ms = (t - t0) * 1000;
        this.voiceEnds = Date.now() + ms;
        return ms;
    },

    /* ====================================================================
     *  Bubbles (Web Audio): the infection meter.
     * ==================================================================== */

    BUBBLE_GAIN: 0.55,       // Brian, 2026-12-19: 50 percent louder to the ear, was 0.3

    _bubbles: function(dt) {
        this.nextBubble -= dt;
        if (this.nextBubble > 0) return;
        const w = this.infection / 100;
        this.nextBubble = this._lerp(1300, 130, Math.pow(w, 0.8)) * (0.6 + Math.random() * 0.8);
        this._blip(0, w);
    },

    // One bubble: a short rising blip. Softer while Belle is talking.
    _blip: function(delay, w) {
        const ctx = KC.audio && KC.audio.ctx;
        if (!ctx || ctx.state === "suspended") return;
        try {
            const now = ctx.currentTime + delay;
            const f = this._lerp(220, 750, w) * (0.75 + Math.random() * 0.5);
            const osc = ctx.createOscillator(), g = ctx.createGain();
            const vol = this.BUBBLE_GAIN * (this.voiceEnds > Date.now() ? 0.55 : 1);
            osc.type = "sine";
            osc.frequency.setValueAtTime(f, now);
            osc.frequency.exponentialRampToValueAtTime(f * 2.2, now + 0.09);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.exponentialRampToValueAtTime(vol, now + 0.015);
            // A slower fade: a sound this short gets louder by lasting longer too.
            g.gain.exponentialRampToValueAtTime(vol * 0.02, now + 0.115);
            g.gain.linearRampToValueAtTime(0, now + 0.13);
            osc.connect(g); g.connect(ctx.destination);
            osc.start(now); osc.stop(now + 0.14);
        } catch (err) { /* no bubble */ }
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */

    _finish: function() {
        this._newToken();
        this._vStop();
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");
        this.state = "COMPLETE";
        const firstTime = this._getRecord().antivirus_patch !== true;
        const ms = Date.now() - this.startTime;
        // v3.150.2: each harder option pays its own extra.
        const hard = Object.keys(this.opt).map(k => this.opt[k]).filter(c => c.bonus > 0);
        const extra = hard.reduce((sum, c) => sum + c.bonus, 0);
        const names = hard.map(c => c.label);
        const hardText = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] || "");
        const blocks = KC.economy.pay({
            id: this.id, name: "The Virus", level: hard.length ? names.join(" + ") : undefined, bonus: extra, bonusLabel: hardText, keys: this.keys, errors: this.errors,
            durationMs: ms, result: "cleared", firstClear: firstTime
        }).vouchers;
        this._recordWin();
        if (KC.hub && KC.hub.showVictory) KC.hub.showVictory("virus");

        const secs = Math.round(ms / 1000);
        const mins = Math.floor(secs / 60), rest = secs % 60;
        const time = `${mins} ${mins === 1 ? "minute" : "minutes"} ${rest} ${rest === 1 ? "second" : "seconds"}`;
        const acc = this.keys ? Math.round(100 * Math.max(0, this.keys - this.errors) / this.keys) : 100;
        const b = this.outbreaks;
        const worst = Object.keys(this.capMiss).sort((x, y) => this.capMiss[y] - this.capMiss[x]).slice(0, 3);
        this.resultLines = [
            "The Virus: uninstalled",
            `Outbreaks: ${b} (stage 1: ${this.outByStage[0]}, stage 2: ${this.outByStage[1]}, stage 3: ${this.outByStage[2]})`,
            `Accuracy: ${acc}%`,
            `Highest infection: ${Math.round(this.highest)}%`
        ];
        if (this.cfg.shocks || this.strict) this.resultLines.push(`Wrong Shift keys: ${this.zaps}`);
        this.resultLines.push(
            `Capitals missed most: ${worst.length ? worst.join(", ") : "none"}`,
            `Time: ${time}`,
            firstTime ? "Antivirus Patch: earned" : "Antivirus Patch: already yours",
            `Earned ${blocks} store vouchers${extra ? `, with ${extra} extra for ${hardText}` : ""}${KC.economy.voucherNote()}`,
            KC.RESULTS_EXIT_LINE
        );
        this.resultIndex = 0;
        this._renderResults();
        const bText = b === 0 ? "with no outbreaks" : `with ${b} ${b === 1 ? "outbreak" : "outbreaks"}`;
        const prize = firstTime ? "You earned the Antivirus Patch and" : "You earned";
        this._say(`The virus is uninstalled, ${bText}. Accuracy ${acc} percent. ${prize} ${blocks} store vouchers${extra ? `, with ${extra} extra for ${hardText}` : ""}. Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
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

    // mission_records["D03-VIRUS"] = { talked: {didja}, antivirus_patch,
    // tries, wins, best_outbreaks }. Crew Comms writes `talked` here too.
    _getRecord: function() {
        const p = KC.state && KC.state.profile;
        const recs = (p && p.mission_records) ? p.mission_records : {};
        return Object.assign({}, recs[this.id] || {});
    },

    _saveRecord: function(rec) {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        p.mission_records[this.id] = rec;
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    _countTry: function() {
        const rec = this._getRecord();
        rec.tries = (rec.tries || 0) + 1;
        this._saveRecord(rec);
    },

    _recordWin: function() {
        const rec = this._getRecord();
        rec.wins = (rec.wins || 0) + 1;
        rec.antivirus_patch = true;
        rec.best_outbreaks = (typeof rec.best_outbreaks === "number") ? Math.min(rec.best_outbreaks, this.outbreaks) : this.outbreaks;
        this._saveRecord(rec);
    },

    /* ====================================================================
     *  Helpers
     * ==================================================================== */

    _hasSfx: function(key) {
        return !!(GAME_DATA.audio_bank && GAME_DATA.audio_bank[key] && KC.audio && KC.audio.playSFX);
    },

    // Visual only. Low-vision and sighted players see the target, which
    // Shift it takes, and the infection bar.
    _render: function() {
        if (!KC.els || !KC.els.displayText || !this.stage) return;
        const inf = Math.round(this.infection);
        const filled = Math.round(inf / 5);
        const bar = "#".repeat(filled) + "-".repeat(20 - filled);
        const s = this.stage;
        const want = (this.state === "PLAYING") ? this._wanted() : null;
        const shift = want ? (/[A-Z]/.test(want) ? `${want}: ${this._shiftFor(want)}` : `${want}: no Shift`) : "";
        let body = "";
        if (this.state === "OUTBREAK") body = "!!! OUTBREAK !!!\nTHE STAGE RESTARTS.";
        else if (s.kind === "calls") body = `TYPE: ${this.target || "..."}\n${shift}\nBUBBLES: ${this.issued} / ${s.count}`;
        else if (s.kind === "stream") body = `TYPE THE FIRST: [ ${this.queue.join(" ")} ]\n${shift}\nCLEANED: ${this.done} / ${s.count}`;
        else body = `${this.ordering ? "UNINSTALL ORDER" : "PATIENT"}: ${this.target || "..."}\nTYPED: ${this.target ? this.target.slice(0, this.pos) : ""}_\n${shift}\n` +
            (this.ordering ? `WORDS: ${this.orderIdx} / ${GAME_DATA.virus_order.length}` : `CURED: ${this.done} / ${s.count}`);
        KC.els.displayText.textContent =
            `THE VIRUS — STAGE ${s.id} OF 3: ${s.name.toUpperCase()}\n\n` +
            `INFECTION [${bar}] ${inf}%${this.ordering ? " (only mistakes raise it)" : ""}\nOUTBREAKS: ${this.outbreaks}\n\n${body}${this.capsPaused ? "\n\nCAPS LOCK IS ON: fight paused" : ""}\n\n` +
            `[Space or Up Arrow: repeat and infection. Tab: the rest of the word. Slash: spell it. Esc: leave]`;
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
        const l = GAME_DATA.virus_lines[id];
        return l ? `${l[0]}: ${l[1]}` : "";
    },

    // One voice line: the clip virus_<id> if present, else the screen reader.
    _playLine: function(id, tok, done) {
        const key = "virus_" + id;
        const text = this._lineText(id);
        const cb = () => { if (this.dictationId === tok) done(); };   // S2
        if (this._hasSfx(key) && KC.audio.playAudio) { KC.audio.playAudio(key, text, cb); return; }
        this._say(text);
        this.timeouts.push(setTimeout(cb, 1000 + text.length * 55));
    },

    // A line said during play (the caller holds the fight for it).
    _sayLine: function(id) {
        const key = "virus_" + id;
        if (this._hasSfx(key) && KC.audio.playAudio) { this.lineOn = true; KC.audio.playAudio(key, this._lineText(id), () => { this.lineOn = false; }); }
        else this._say(this._lineText(id));
    },

    // A key press ends a warning clip, so it never talks over Belle.
    _stopLine: function() {
        if (!this.lineOn) return;
        this.lineOn = false;
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
    },

    // Run fn after ms, only if still playing the same stretch.
    _later: function(ms, fn) {
        const tok = this.dictationId;
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (this.state !== "PLAYING") return;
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

/* =========================================================================
 *  4. SETUP SCREEN — KC.hub (status VIRUS_SETUP)
 *  Same shape as The Core's: How to play, Talk to Doctor Didja (the talking
 *  task), The Virus, Start mission. The fight stays locked until Didja is
 *  talked to and the boss is open.
 * ========================================================================= */
if (KC.hub) Object.assign(KC.hub, {
    virusIndex:  0,
    virusCursor: 0,            // 0 = How to play, 1..n = a row, n+1 = Start mission
    virusRows:   ["talk", "boss", "voice", "spelling", "speed", "strict"],   // the last four are options (v3.159.0)
    virusIntroId: "D03-VIRUS",
    virusIntroSrc: "audio/intros/virus.mp3",   // v3.152.0: Amelia (script: virusIntroText)
    virusIntroText: "The Virus, the Medbay Deck boss. The virus is cornered in Medbay quarantine. It eats small letters, but capitals are too big for it to swallow, so capitals are the medicine. Talk to Doctor Didja first. Then cure the ship in three stages: pop the bubbles with capitals, hold back an outbreak of capitals and small letters, and give eight patients their names back. The infection rises on its own, and every right key brings it down. You hear it as bubbles: the faster they come, the worse it is. At 100 percent there is an outbreak, and only that stage starts again. Space repeats and tells you the infection. Beat it for the Antivirus Patch, the pass for the lift to Tactical.",

    enterVirusSetup: function(replay = false) {
        KC.state.status = "VIRUS_SETUP";
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle("shift");   // until Brian's bmu_virus songs exist
        if (KC.input && KC.input.flush) KC.input.flush();
        this.virusIndex = this.virusTalked() ? 1 : 0;
        this.virusCursor = this.virusIndex + 1;
        this.renderVirusSetup(true, replay === true);
    },

    virusRecord: function() {
        const p = KC.state.profile;
        return (p && p.mission_records && p.mission_records["D03-VIRUS"]) || {};
    },

    virusTalked: function() {
        const rec = this.virusRecord();
        return !!(rec.talked && rec.talked.didja === true);
    },

    virusTalkNeeded: function() { return !this.virusTalked() && !this.noGates(); },

    virusRowText: function(row, spoken) {
        const o = GAME_DATA.virus_options[row];
        if (o) {
            return KC.bossOptions.describe(o, KC.mission.virus.savedOption(row), spoken);
        }
        if (row === "talk") return `Talk to Doctor Didja: ${this.virusTalked() ? "talked" : "not talked yet"}`;
        if (this.virusTalkNeeded()) return "The Virus: locked, talk to Doctor Didja first";
        if (!this.bossOpen(3)) return "The Virus: " + this.bossLockText(3);
        return this.virusRecord().antivirus_patch === true ? "The Virus: Antivirus Patch earned" : "The Virus: the boss";
    },

    renderVirusSetup: function(isEntering = false, skipIntro = false) {
        const rows = this.virusRows;
        const n = rows.length;
        const total = n + 2;
        this.virusCursor = ((this.virusCursor % total) + total) % total;
        const onHowto = (this.virusCursor === 0);
        const onStart = (this.virusCursor === n + 1);
        // An option row keeps the talk or the fight chosen for Start mission.
        if (!onHowto && !onStart && !GAME_DATA.virus_options[rows[this.virusCursor - 1]]) this.virusIndex = this.virusCursor - 1;
        const onTalk = rows[this.virusIndex] === "talk";
        let startDetail = onTalk ? "talk to Doctor Didja" : "The Virus";
        if (!onTalk && (this.virusTalkNeeded() || !this.bossOpen(3))) startDetail += ", locked";

        let content = "THE VIRUS — MEDBAY DECK BOSS\n\n";
        content += "The virus eats small letters. Capitals are the medicine.\n\n";
        content += `${onHowto ? "> " : "  "}${KC.setupHelp.HOWTO_ROW}\n`;
        rows.forEach((row, i) => {
            const mark = (i + 1 === this.virusCursor) ? "> " : ((onStart || onHowto) && i === this.virusIndex ? "* " : "  ");
            content += `${mark}${this.virusRowText(row)}\n`;
        });
        content += `${onStart ? "> " : "  "}${this.startRowLabel(startDetail)}\n`;
        content += "\n[Up/Down to choose, Left/Right to change an option, Enter to begin, Escape to return to the deck hub]";
        KC.els.displayText.textContent = content;

        const row = onStart
            ? this.startRowSpeech(startDetail, total, total)
            : `${onHowto ? KC.setupHelp.HOWTO_ROW : this.virusRowText(rows[this.virusCursor - 1], true)}, row ${this.virusCursor + 1} of ${total}.`;
        const lead = isEntering ? `The Virus setup. Use the arrow keys to choose, Enter to begin. Press X to hear the mission instructions. Escape goes back to the deck hub. ${KC.setupHelp.HOWTO_NEW} ` : "";
        const off = (KC.state.profile && KC.state.profile.disabled_intros) || {};
        const wantIntro = isEntering && !skipIntro && off[this.virusIntroId] !== true;
        if (wantIntro && this.virusIntroSrc && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(this.virusIntroSrc, (prefix) => {
                KC.core.announce(prefix ? `${prefix} ${lead}${row}` : `${lead}${row}`);
            });
            return;
        }
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        KC.mission.virus._say(`${wantIntro ? this.virusIntroText + " " : ""}${lead}${row}`);
    },

    adjustVirusSetup: function(dir) {
        this.virusCursor += dir;
        this.renderVirusSetup(false);
    },

    // Left/Right on an option row change it; everywhere else they move.
    changeVirusSetup: function(dir) {
        const row = this.virusRows[this.virusCursor - 1];
        const o = GAME_DATA.virus_options[row];
        if (!o) { this.adjustVirusSetup(dir); return; }
        const i = o.choices.indexOf(KC.mission.virus.savedOption(row));
        const n = o.choices.length;
        const s = KC.state.profile.settings = KC.state.profile.settings || {};
        s.virus = Object.assign({}, s.virus, { [row]: o.choices[(i + dir + n) % n].id });
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        this.renderVirusSetup(false);
    },

    selectVirusSetup: function() {
        if (GAME_DATA.virus_options[this.virusRows[this.virusCursor - 1]]) { this.changeVirusSetup(1); return; }
        if (this.virusCursor === 0) {
            KC.setupHelp.openGuide("THE VIRUS", KC.setupHelp.howto.virus, () => this.renderVirusSetup(false));
            return;
        }
        const talk = this.virusRows[this.virusIndex] === "talk";
        if (!talk && !this.virusTalkNeeded() && !this.bossOpen(3)) { KC.gates.unlockFromSetup(3); return; }
        if (!talk && this.virusTalkNeeded()) {
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
            KC.mission.virus._say("Locked. Talk to Doctor Didja first.");
            return;
        }
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = talk ? KC.handlers.comms : KC.handlers.virus;
        if (KC.input && KC.input.flush) KC.input.flush();
        if (talk) {
            KC.mission.comms.init({ conversation: "didja" });
            KC.mission.comms.start();
        } else {
            KC.mission.virus.init();
            KC.mission.virus.start();
        }
    }
});
