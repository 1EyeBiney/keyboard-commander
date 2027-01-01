/* mission_engine.js - v0.1.0 (game v3.66.0)
 *
 * "Engine Tuning" — the Engineering Deck (Deck 2) rhythm mission. Sits in
 * the Arcade for testing until decks are built.
 *
 * Story  : the virus knocked the engine's firing timing out. Each key fires
 *          one cylinder. Snippy has no hands, so you fire them on the beat.
 *          The engine's hum is the score you can hear: two tones wobbling
 *          against each other that merge into one clean tone as you play in
 *          time. V-Ger listens to the harmonics.
 * Modes  : Warm Up (one cylinder, every beat), Call and Response (hear a
 *          pattern, play it back), Firing Order (a word, one letter a beat).
 * Beat   : made here in Web Audio and scheduled on the audio clock, so every
 *          press is judged to the millisecond. Suno music fades out while you
 *          play (KC.bgm.duck) and comes back on the results screen.
 * Timing : each press is compared with its beat after the player's saved
 *          calibration offset (settings.engine.offset, seconds) is taken off.
 * Protect: count-in every round, first round is an unscored warm-up, wide
 *          default windows, no speed-up and no stall unless chosen.
 * Audio  : voice lines have clip keys eng_<id>; until a clip exists the screen
 *          reader reads it. Count-in uses Snippy's number clips (num_sn_1..4),
 *          letter calls use Belle's clips, or Amelia's from the Letter voice
 *          row (v3.194.0), decoded and trimmed so the letter lands on the beat. Every other sound is synthesised.
 *
 * Sentinel Compliance:
 *   S1 — strict === checks on state, keys and ids.
 *   S2 — every async step captures `dictationId` and aborts on token drift.
 *   S3 — stop() clears timeouts, the poll, the token, the audio bus.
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

// v3.195.0 (Brian): every level can use the whole set; each round deals its own keys.
GAME_DATA.engine_keysets = {
    bottom:     { name: "Bottom Row", order: ["v", "m", "c", ",", "x", ".", "z", "b", "n"] },
    homebottom: { name: "Home and Bottom Rows", order: ["f", "j", "v", "m", "d", "k", "c", ",", "s", "l", "x", ".", "a", "z", "g", "h", "b", "n"] },
    number:     { name: "Number Row", order: ["4", "7", "3", "8", "5", "6", "2", "9", "1", "0"] },
    numpad:     { name: "Numpad", order: ["4", "5", "6", "1", "2", "3", "7", "8", "9", "0"], numpad: true },
    letters:    { name: "All Letter Rows", order: ["f", "j", "d", "k", "s", "l", "a", "g", "h", "r", "u", "e", "i", "w", "o", "q", "p", "t", "y", "v", "m", "c", "x", "z", "b", "n", ",", "."] }
};
GAME_DATA.engine_keyset_order = ["bottom", "homebottom", "number", "numpad", "letters"];

// bpm = default tempo; keys = different keys in one round [least, most]; beats = bar
// length; rests = silent beats in your bar; pairs = half-beat double presses;
// breath: unused since v3.66.1; the player's first key press starts their turn.
GAME_DATA.engine_levels = [
    { n: 1, name: "Idle",          bpm: 60,  keys: [2, 2], beats: 4, rests: 0, pairs: 0, breath: true  },
    { n: 2, name: "Warm",          bpm: 70,  keys: [2, 3], beats: 4, rests: 0, pairs: 0, breath: true  },
    { n: 3, name: "Cruise",        bpm: 80,  keys: [3, 3], beats: 4, rests: 1, pairs: 0, breath: false },
    { n: 4, name: "Full Throttle", bpm: 90,  keys: [3, 3], beats: 8, rests: 2, pairs: 0, breath: false },
    { n: 5, name: "Overdrive",     bpm: 100, keys: [3, 3], beats: 8, rests: 1, pairs: 2, breath: false }
];

// Windows in milliseconds either side of the beat.
GAME_DATA.engine_timing = {
    relaxed:  { name: "Relaxed",  perfect: 80, good: 160, ok: 250 },
    standard: { name: "Standard", perfect: 50, good: 100, ok: 170 },
    precise:  { name: "Precise",  perfect: 35, good: 70,  ok: 120 }
};

GAME_DATA.engine_modes = {
    warmup: "Warm Up",
    cr:     "Call and Response",
    words:  "Firing Order"
};
GAME_DATA.engine_mode_order = ["cr", "warmup", "words"];

// Firing Order words: each has at least one bottom row letter.
GAME_DATA.engine_words = {
    short:  ["bag", "bed", "big", "box", "bus", "cab", "can", "cub", "cut", "fan", "fix", "jam", "man", "map", "mix", "mob", "net", "nut", "tax", "ten", "van", "web", "win", "zip"],
    medium: ["back", "band", "bank", "cave", "coin", "comb", "cozy", "exam", "fizz", "jazz", "lamb", "mind", "moon", "name", "next", "oven", "quiz", "snow", "vent", "wave", "zinc", "zone"],
    long:   ["brave", "cabin", "camel", "civic", "comet", "crane", "dance", "dozen", "exact", "fancy", "gizmo", "lemon", "magic", "mixer", "novel", "ocean", "panic", "zebra", "vivid", "voice"]
};

// Voice lines: [speaker, text]. Clip key = "eng_" + id.
GAME_DATA.engine_lines = {
    brief_cr:    ["Snippy", "Call and Response. Listen to my count of four, then to my firing pattern. Then it's your turn, and I wait for you. Your first key starts your turn. Keep going in time: a woodblock knocks on each of the following beats, and you press the next key with each knock. Two falling chimes end your turn. The first round is a warm-up."],
    brief_warmup:["Snippy", "Warm Up. I'll name one cylinder and count to four. Then I wait for you. Press that key to start, and keep pressing it on every woodblock knock, eight times in all. Nothing to remember, just timing."],
    brief_words: ["Snippy", "Firing Order. I'll say a word, count to four, and spell it on the beat. Then I wait for you. Your first letter starts your turn; type the rest one letter on each knock. No Enter needed."],
    brief_vger:  ["V-Ger", "I will monitor the harmonics. Fluffernaut is wearing ear protection."],
    your_turn:   ["Snippy", "Your turn. Start when you're ready."],
    guide_turn:  ["Snippy", "Now it's your turn. Take your time. Your first key starts your turn, then press the next key with each knock."],
    rush:        ["Snippy", "You're pressing a little early. Wait for the knock."],
    drag:        ["Snippy", "You're pressing a little late. Press at the same moment as the knock."],
    m25:         ["Snippy", "Twenty five percent. The engine has stopped coughing. Mostly."],
    m50:         ["Snippy", "Halfway tuned."],
    m50_vger:    ["V-Ger", "Resonance at fifty percent. Fluffernaut has stopped shrieking."],
    m75:         ["Snippy", "Seventy five percent. I can almost hear myself think."],
    m100:        ["Snippy", "Engine tuned! Listen to that."],
    m100_vger:   ["V-Ger", "Perfect harmonic lock. Fluffernaut approves."],
    stall:       ["Snippy", "The engine stalled. Same round again."],
    finish:      ["Snippy", "That was the last round. The engine is running."],
    // v3.71.0: recorded too (screen reader keeps the versions with numbers).
    guide_intro_cr:     ["Snippy", "I'll walk you through this one. This is my part, just listen: my count of four, then the pattern. Don't press anything until I say it's your turn."],
    guide_intro_warmup: ["Snippy", "I'll walk you through this one. First my count of four. Don't press anything until I say it's your turn."],
    guide_done:  ["Snippy", "That's how it works. From here on, I'll stay quiet. Now it counts."],
    next_round:  ["Snippy", "Press Enter when you're ready for the next round, or Space to hear that pattern again."],
    cal_start:   ["Snippy", "Timing check. Tap Space, or any key, with each click. Ten clicks, starting in a moment."]
};

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.engine
 * ========================================================================= */
KC.handlers.engine = {

    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (ABSOLUTE first gate) --------------------
        if (e.repeat) return;

        const m = KC.mission.engine;

        // v3.66.1: Tab would move focus out of the game and drop the screen
        // reader out of focus mode, so it never leaves the page here.
        if (e.key === "Tab") {
            e.preventDefault();
            if (m.state === "CALIBRATE") m._calTap(e);
            return;
        }

        // Esc is handled by the engine's ACTIVE_TYPING killswitch.
        if (e.key === "Escape") return;

        if (m.state === "COMPLETE") {
            e.preventDefault();
            if (e.key === "Enter") m.replayFromResults();
            else if (e.key === "ArrowDown") m._reviewResults(1);
            else if (e.key === "ArrowUp") m._reviewResults(-1);
            return;
        }

        if (m.state === "CALIBRATE") {
            e.preventDefault();
            // Any key counts as a tap (Brian used Tab).
            if (e.key === " " || e.key === "Enter" || (typeof e.key === "string" && e.key.length === 1)) m._calTap(e);
            return;
        }

        if (m.state === "BRIEFING") {
            e.preventDefault();
            if (e.key === "Enter") m._skipBriefing();
            return;
        }

        if (m.state === "WAITING") {
            e.preventDefault();
            if (e.key === "Enter") m._nextRound();
            else if (e.key === " ") m._replay();
            return;
        }

        if (m.state === "YOURTURN") {
            e.preventDefault();
            if (e.key === " ") m._replay(true);
            else if (typeof e.key === "string" && e.key.length === 1) m._firstKey(e);
            return;
        }

        if (m.state === "ROUND") {
            if (typeof e.key === "string" && e.key.length === 1) {
                e.preventDefault();                          // keep #input-trap empty
                if (e.key !== " ") m._key(e);
            }
            return;
        }

        // Announcing, summary, replay: keys do nothing.
        if (typeof e.key === "string" && e.key.length === 1) e.preventDefault();
    },

    endMission: function() {
        KC.mission.engine.exitToHub();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.engine
 * ========================================================================= */
KC.mission.engine = {
    id: "D02-ENGINE",

    /* -------- runtime fields -------- */
    isActive:    false,
    state:       "IDLE",   // IDLE | BRIEFING | ANNOUNCE | CALL | YOURTURN | ROUND | SUMMARY | WAITING | REPLAY | COMPLETE | CALIBRATE | EXITING
    dictationId: null,
    timeouts:    [],
    pollTimer:   null,
    briefSkip:   null,

    cfg:         null,
    level:       null,
    win:         null,     // timing windows in seconds
    bpm:         60,
    pool:        [],
    round:       0,
    totalRounds: 8,
    tune:        0,
    maxTune:     0,
    milestones:  {},
    lastPattern: null,
    lastWord:    "",
    events:      [],
    respStart:   0,
    respEnd:     0,
    roundEnd:    0,
    offsets:     [],
    totals:      null,
    stalls:      0,
    STALL_FROM:  25,         // percent tuned: below this a poor round never stalls the engine
    STALL_COST:  10,         // percent lost with each stall
    startTime:   0,
    resultLines: null,
    resultIndex: 0,

    bus:         null,     // this round's sounds (disconnect to cancel)
    master:      null,
    hum:         null,
    noiseBuf:    null,
    buffers:     {},       // key -> { buf, offset }

    POLL_MS:     25,

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    init: function(cfg) {
        this.stop();                                         // S3
        this.calibrating = false;
        this.calBack = null;
        this.isActive = true;
        this.cfg = Object.assign({ mode: "cr", level: 1, keys: "bottom", tempo: "auto", voice: "belle", timing: "relaxed", between: "wait", challenge: "off" }, cfg || {});
        if (this.cfg.mode === "words") this.cfg.keys = "letters";
        this.level = GAME_DATA.engine_levels[Math.max(0, Math.min(4, (this.cfg.level | 0) - 1))];
        const t = GAME_DATA.engine_timing[this.cfg.timing] || GAME_DATA.engine_timing.relaxed;
        this.win = { perfect: t.perfect / 1000, good: t.good / 1000, ok: t.ok / 1000 };
        this.bpm = (this.cfg.tempo === "auto") ? this.level.bpm : Math.max(40, Math.min(160, Number(this.cfg.tempo) || this.level.bpm));
        const set = GAME_DATA.engine_keysets[this.cfg.keys] || GAME_DATA.engine_keysets.bottom;
        this.keyset = set;
        this.pool = set.order.slice();
        this.bag = [];
        this.round = 0;
        this.shownRound = 0;
        this.tune = 0;
        this.maxTune = 0;
        this.milestones = {};
        this.lastPattern = null;
        this.lastWord = "";
        this.stalls = 0;
        this.again = false;
        this.usedWords = [];
        this.totals = { notes: 0, perfect: 0, good: 0, ok: 0, missed: 0, wrong: 0, extra: 0, offsets: [] };
        this.startTime = Date.now();
        this.resultLines = null;
        this.state = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = "Engine Tuning";
    },

    start: function() {
        if (!this.isActive) return;
        const ctx = this._ctx();
        if (!ctx) { this._say("Sound is not available, so Engine Tuning cannot run."); return; }
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(true);
        // v3.66.2: the very first play talks the player through the warm-up.
        this.guided = this._getRecord().guided_done !== true;
        this._startHum();
        const tok = this._newToken();
        let loaded = false, briefed = false;
        const go = () => { if (loaded && briefed && this.dictationId !== null) this._startRound(); };
        this._loadBuffers().then(() => { loaded = true; this._startRoom(); go(); });
        const ids = ["brief_" + this.cfg.mode];
        if (this.cfg.mode === "cr") ids.push("brief_vger");
        this._brief(ids, () => { briefed = true; this.state = "ANNOUNCE"; go(); });
        this._render();
        return tok;
    },

    stop: function() {
        this.state = "EXITING";
        this.dictationId = null;
        if (Array.isArray(this.timeouts)) this.timeouts.forEach(clearTimeout);
        this.timeouts = [];
        if (this.pollTimer) clearInterval(this.pollTimer);
        this.pollTimer = null;
        this.briefSkip = null;
        this._cancelBus();
        this._stopHum();
        if (this.master) { try { this.master.disconnect(); } catch (err) { /* gone */ } }
        this.master = null;
        if (this.limiter) { try { this.limiter.disconnect(); } catch (err) { /* gone */ } }
        this.limiter = null;
        if (this.isActive && KC.bgm && KC.bgm.duck) KC.bgm.duck(false);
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
        if (this.calBack) { const back = this.calBack; this.calBack = null; back(); return; }
        if (KC.hub && KC.hub.enterEngineSetup)    KC.hub.enterEngineSetup(true);
    },

    /* ====================================================================
     *  Patterns
     * ==================================================================== */

    // Deal n different keys. Every key in the set comes up once before any
    // comes back, so a run covers the set and no two runs are the same.
    _dealKeys: function(n) {
        const out = [];
        while (out.length < Math.min(n, this.pool.length)) {
            if (!this.bag.length) {
                const a = this.pool.filter(k => out.indexOf(k) === -1);
                for (let i = a.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [a[i], a[j]] = [a[j], a[i]];
                }
                this.bag = a;
            }
            out.push(this.bag.pop());
        }
        return out;
    },

    // A pattern: { beats, notes: [{ t (beats), k }], rests: [t], word, key }.
    _makePattern: function(depth) {
        depth = depth || 0;
        const L = this.level;
        const rnd = (a) => a[Math.floor(Math.random() * a.length)];

        if (this.cfg.mode === "warmup") {
            const k = this._dealKeys(1)[0];
            const notes = [];
            for (let i = 0; i < 8; i++) notes.push({ t: i, k: k });
            return { beats: 8, notes: notes, rests: [], key: k, call: false };
        }

        if (this.cfg.mode === "words") {
            const list = L.n <= 2 ? GAME_DATA.engine_words.short : (L.n === 3 ? GAME_DATA.engine_words.medium : GAME_DATA.engine_words.long);
            let choices = list.filter(w => this.usedWords.indexOf(w) === -1);
            if (!choices.length) { this.usedWords = []; choices = list.slice(); }
            const w = rnd(choices);
            this.usedWords.push(w);
            const notes = w.split("").map((ch, i) => ({ t: i, k: ch }));
            const beats = w.length <= 4 ? 4 : 8;
            const rests = [];
            for (let i = w.length; i < beats; i++) rests.push(i);
            return { beats: beats, notes: notes, rests: rests, word: w, call: true };
        }

        // Call and Response.
        const beats = L.beats;
        let slots = [];
        for (let i = 0; i < beats; i++) slots.push(i);
        // Rests never on the first beat.
        const rests = [];
        let tries = 0;
        while (rests.length < L.rests && tries < 50) {
            tries += 1;
            const r = 1 + Math.floor(Math.random() * (beats - 1));
            if (rests.indexOf(r) === -1) rests.push(r);
        }
        slots = slots.filter(s => rests.indexOf(s) === -1);
        let times = slots.slice();
        // Half-beat pairs: an extra press half a beat after a played beat.
        if (L.pairs > 0) {
            const cands = slots.filter(s => s < beats - 1 && rests.indexOf(s + 1) === -1).sort(() => Math.random() - 0.5);
            cands.slice(0, L.pairs).forEach(s => times.push(s + 0.5));
            times.sort((a, b) => a - b);
        }
        let notes;
        if (L.n === 1) {
            // Two keys: AABB, ABAB, ABBA, AAAB...
            const [a, b] = this._dealKeys(2);
            const shapes = [[a, a, b, b], [a, b, a, b], [a, b, b, a], [b, b, a, a], [b, a, b, a], [a, a, a, b], [b, b, b, a]];
            const shape = rnd(shapes);
            notes = times.map((t, i) => ({ t: t, k: shape[i % 4] }));
        } else {
            // 2 or 3 different keys per pattern, so it can be remembered.
            const [least, most] = L.keys;
            const pick = this._dealKeys(least + Math.floor(Math.random() * (most - least + 1)));
            let tries2 = 0;
            do {                                              // until every dealt key is in the pattern
                let prev = null, run = 0;
                notes = times.map((t) => {
                    let k = rnd(pick);
                    if (k === prev && run >= 2) k = pick.find(x => x !== prev) || k;
                    run = (k === prev) ? run + 1 : 1;
                    prev = k;
                    return { t: t, k: k };
                });
                tries2 += 1;
            } while (tries2 < 50 && !pick.every(k => notes.some(n => n.k === k)));
        }
        const sig = notes.map(n => n.t + n.k).join("|");
        if (this.lastPattern && sig === this.lastPattern.sig && depth < 5) return this._makePattern(depth + 1);
        return { beats: beats, notes: notes, rests: rests.sort((a, b) => a - b), call: true, sig: sig };
    },

    /* ====================================================================
     *  Rounds
     * ==================================================================== */

    _startRound: function() {
        if (!this.isActive) return;
        const tok = this._newToken();
        this.state = "ANNOUNCE";
        this._clearTyped();
        const again = this.again;                             // v3.190.0: a stalled round plays its own pattern again
        this.again = false;
        const p = again ? this.pattern : this._makePattern();
        this.tuneBefore = this.tune;
        this.pattern = p;
        this.lastPattern = p;
        this.shownRound = this.round;
        const n = this.round + 1;
        const head = (this.round === 0) ? `Warm-up round, 1 of ${this.totalRounds}.` : `Round ${n} of ${this.totalRounds}${again ? " again" : ""}.`;
        let text;
        if (this.cfg.mode === "warmup") text = `${head} Cylinder ${this._keyName(p.key)}.`;
        else if (this.cfg.mode === "words") text = `${head} ${p.word}.`;
        else text = `${head} Listen.`;
        // Guided first round: Snippy's recorded walk-through after the round
        // name (screen reader text when there is no clip).
        const guideId = this._guidedNow() ? (this.cfg.mode === "warmup" ? "guide_intro_warmup" : "guide_intro_cr") : null;
        const guideClip = guideId && this._hasClip("eng_" + guideId);
        if (guideId && !guideClip) text += " " + GAME_DATA.engine_lines[guideId][1];
        this._say(text);
        this._render();
        if (guideClip) {
            this._timeout(700 + text.length * 45, tok, () => this._playLine(guideId, tok, () => this._preview(tok, 300)));
            return;
        }
        this._preview(tok, 900 + text.length * 45);
    },

    // Hear the key or word too, once the screen reader has had a moment,
    // then Snippy's count-in and pattern.
    _preview: function(tok, wait) {
        const p = this.pattern;
        if (this.cfg.mode === "warmup") {
            this._timeout(wait, tok, () => this._playLetterNow(p.key));
            wait += 900;
        } else if (this.cfg.mode === "words" && this._hasClip("word_ju_" + p.word)) {
            this._timeout(wait - 300, tok, () => KC.audio.playSFX("word_ju_" + p.word));
            wait += 700;
        }
        this._timeout(wait, tok, () => this._scheduleRound(tok));
    },

    _scheduleRound: function(tok) {
        const ctx = this._ctx();
        if (!ctx || this.dictationId !== tok) return;        // S2
        const p = this.pattern;
        const spb = 60 / this.bpm;
        const T0 = ctx.currentTime + 0.15;
        const callBeats = p.call ? p.beats : 0;
        // v3.66.1: count-in = clicks + Snippy's 1 2 3 4; Snippy's pattern =
        // no clicks, only the cylinders. v3.68.x (Brian chose Option A): then
        // the game WAITS. The player's first key press starts their turn, and
        // the woodblock knocks carry on from that press at the same tempo, so
        // nothing depends on catching a cue or on screen reader speech timing.
        const turnBeat = 4 + callBeats;
        const at = (b) => T0 + b * spb;

        this._newBus();
        for (let b = 0; b < turnBeat; b++) {
            this._thump(at(b), b < 4 ? 0.14 : 0.16);
            if (b < 4) this._click(at(b), false, b === 0);
        }
        // Count-in: Snippy's one, two, three, four.
        for (let i = 0; i < 4; i++) this._playBuffer("num_sn_" + (i + 1), at(i), 0, 0.9);
        // The call.
        if (p.call) {
            this._callNotes(p.notes, t => at(4 + t));
        }
        // Snippy's part is over: a rising chime (extra, never the only cue).
        this._chime(at(turnBeat), 523);
        this._chime(at(turnBeat + 0.25), 784);
        this.state = "CALL";
        this._render();
        this._timeout(Math.max(0, (at(turnBeat) - ctx.currentTime) * 1000), tok, () => this._awaitFirst(tok));
    },

    // Snippy's pattern: each cylinder, with its letter unless the player chose
    // tones only. A letter ends when the next one starts, so fast ones stay clear.
    _callNotes: function(notes, at) {
        notes.forEach((nt, i) => {
            this._cylinder(nt.k, at(nt.t), "clean");
            if (this.cfg.voice === "tones") return;
            const next = notes[i + 1];
            this._playBuffer(this._letterKey(nt.k), at(nt.t), this._pan(nt.k) * 0.5, 0.95, 0, next ? at(next.t) - at(nt.t) : 0);
        });
    },

    // The clip that names a key, in the chosen voice (Belle unless Amelia is chosen).
    _letterKey: function(k) {
        if (this.cfg && this.cfg.voice === "amelia") return "char_" + k;
        if (k === ",") return "sym_comma_snu";
        if (k === ".") return "sym_period_snu";
        return (/^[0-9]$/.test(k) ? "num_" : "char_") + k + "_snu";
    },

    // Your turn: nothing happens until the first key press.
    _awaitFirst: function(tok) {
        if (this.dictationId !== tok) return;                 // S2
        this.state = "YOURTURN";
        this._clearTyped();
        this._render();
        if (this._guidedNow()) this._sayLine("guide_turn");
        else this._sayLine("your_turn");
        this._remindFirst(tok, 9000);
    },

    // Idle reminder that names the first key, then every 12 seconds.
    _remindFirst: function(tok, ms) {
        this._timeout(ms, tok, () => {
            if (this.state !== "YOURTURN") return;
            const k = this.pattern && this.pattern.notes[0] ? this.pattern.notes[0].k : "";
            this._say(`Start with ${this._keyName(k)} when you're ready. Space hears the pattern again.`);
            this._remindFirst(tok, 12000);
        });
    },

    _firstKey: function(e) {
        const ctx = this._ctx();
        if (!ctx || this.state !== "YOURTURN") return;
        const tok = this._newToken();
        const p = this.pattern;
        const spb = 60 / this.bpm;
        const lag = KCClock.since(e) / 1000;
        // Beat 0 of your bar is the moment of this press (heard time).
        const t0 = ctx.currentTime - lag - this._offset();
        const at = (b) => t0 + b * spb;

        this._newBus();
        for (let b = 1; b < p.beats; b++) {
            this._thump(at(b), 0.22);
            this._hiss(at(b - 0.5));
            this._tock(at(b), false, p.rests.indexOf(b) !== -1);
        }
        this._hiss(at(p.beats - 0.5));
        // End of your bar.
        this._chime(at(p.beats), 784, 0.1);   // v3.71.1: was 0.06
        this._chime(at(p.beats + 0.25), 523, 0.1);

        this.events = p.notes.map(nt => ({ time: at(nt.t), k: nt.k, judged: false, grade: null, pressed: null, off: 0 }));
        this.restSlots = p.rests.map(r => ({ time: at(r), hit: false }));
        // Windows shrink at fast tempos so they never overlap the next beat.
        const times = this.events.map(ev => ev.time).concat(this.restSlots.map(r => r.time)).sort((a, b) => a - b);
        let minGap = spb;
        for (let i = 1; i < times.length; i++) minGap = Math.min(minGap, times[i] - times[i - 1]);
        const scale = Math.min(1, (0.45 * minGap) / this.win.ok);
        this.rw = { perfect: this.win.perfect * scale, good: this.win.good * scale, ok: this.win.ok * scale };
        this.respStart = at(0);
        this.respEnd = at(p.beats - 1);
        this.roundEnd = at(p.beats);
        this.roundStats = { perfect: 0, good: 0, ok: 0, missed: 0, wrong: [], extra: 0, rest: 0, offsets: [] };

        this.state = "ROUND";
        this._render();
        this._key(e);                                         // judges the first press (on time by definition)
        if (this.pollTimer) clearInterval(this.pollTimer);
        this.pollTimer = setInterval(() => this._poll(tok), this.POLL_MS);
    },

    // Heard time: the audio clock minus the player's calibration offset.
    _heardNow: function() {
        const ctx = this._ctx();
        return ctx ? ctx.currentTime - this._offset() : 0;
    },

    _poll: function(tok) {
        if (this.dictationId !== tok || this.state !== "ROUND") return;   // S2
        if (!KC.state || KC.state.status !== "ACTIVE_TYPING") { this._halt(); return; }
        const now = this._heardNow();
        this.events.forEach(ev => {
            if (!ev.judged && now > ev.time + this.rw.ok) {
                ev.judged = true;
                ev.grade = "miss";
                this.roundStats.missed += 1;
                this._track(ev, { late: true });
                this._cough();
                this._addTune(-2);
            }
        });
        if (now > this.respEnd + this.rw.ok + 0.05) this._endRound();
    },

    // Focus lost mid-round: drop the round quietly; it restarts when the
    // player is back (the hub's focus handling sets PAUSED).
    _halt: function() {
        if (this.pollTimer) clearInterval(this.pollTimer);
        this.pollTimer = null;
        this._cancelBus();
        this.state = "WAITING";
    },

    _key: function(e) {
        const ctx = this._ctx();
        if (!ctx) return;
        let k = (typeof e.key === "string") ? e.key.toLowerCase() : "";
        if (this.keyset && this.keyset.numpad && !(e.code || "").startsWith("Numpad")) k = "!row";   // number row, not the numpad
        const lag = KCClock.since(e) / 1000;
        const t = ctx.currentTime - lag - this._offset();
        if (t < this.respStart - this.rw.ok || t > this.respEnd + this.rw.ok) return;   // during the call: ignored

        // Nearest open beat (or rest) within the OK window.
        let best = null, bestD = Infinity, bestRest = false;
        this.events.forEach(ev => {
            if (ev.judged) return;
            const d = Math.abs(t - ev.time);
            if (d < bestD) { bestD = d; best = ev; bestRest = false; }
        });
        this.restSlots.forEach(r => {
            const d = Math.abs(t - r.time);
            if (d < bestD) { bestD = d; best = r; bestRest = true; }
        });
        if (!best || bestD > this.rw.ok) {
            this.roundStats.extra += 1;
            this._cough();
            this._addTune(-2);
            return;
        }
        if (bestRest) {
            this.roundStats.rest += 1;
            this._clank(true);
            this._addTune(-2);
            return;
        }
        const ev = best;
        ev.judged = true;
        ev.pressed = k;
        ev.off = t - ev.time;
        if (k !== ev.k) {
            ev.grade = "wrong";
            this.roundStats.wrong.push({ need: ev.k, got: k });
            this._track(ev, { got: k });
            this._clank(false);
            this._addTune(-2);
            return;
        }
        let grade = "ok";
        if (bestD <= this.rw.perfect) grade = "perfect";
        else if (bestD <= this.rw.good) grade = "good";
        ev.grade = grade;
        this.roundStats[grade] += 1;
        this._track(ev, { right: true });
        this.roundStats.offsets.push(ev.off);
        const now = ctx.currentTime;
        this._cylinder(k, now, grade === "ok" ? "rattle" : "clean");
        if (grade === "perfect") this._sparkle(now + 0.02);
        this._addTune(grade === "perfect" ? 4 : (grade === "good" ? 3 : 1));
    },

    // v3.224.0: for the reports; the warm-up doesn't count. A beat has no time to find a key.
    _track: function(ev, o) {
        if (this.round === 0) return;
        const pad = this.keyset && this.keyset.numpad;
        if (o.got) o.got = o.got === "!row" ? "Number row" : pad ? `Numpad ${o.got}` : o.got;
        KC.track.add(pad ? `Numpad ${ev.k}` : ev.k, o);
    },

    _addTune: function(x) {
        if (this.round === 0) return;                         // warm-up doesn't count
        this.tune = Math.max(0, Math.min(100, this.tune + x));
        if (this.tune > this.maxTune) this.maxTune = this.tune;
        this._updateHum();
        this._render();
    },

    _endRound: function() {
        if (this.pollTimer) clearInterval(this.pollTimer);
        this.pollTimer = null;
        const tok = this._newToken();
        this.state = "SUMMARY";
        this._clearTyped();
        const s = this.roundStats;
        const notes = this.events.length;
        const hits = s.perfect + s.good + s.ok;
        const scored = this.round > 0;
        if (scored) {
            const T = this.totals;
            T.notes += notes; T.perfect += s.perfect; T.good += s.good; T.ok += s.ok;
            T.missed += s.missed; T.wrong += s.wrong.length; T.extra += s.extra + s.rest;
            T.offsets = T.offsets.concat(s.offsets);
        }
        const avg = s.offsets.length ? s.offsets.reduce((a, b) => a + b, 0) / s.offsets.length : 0;

        let text;
        let guideDoneClip = false;
        if (!scored && this._guidedNow()) {
            guideDoneClip = this._hasClip("eng_guide_done");
            text = guideDoneClip
                ? `Warm-up done: ${hits} out of ${notes}.`
                : `Warm-up done: ${hits} out of ${notes}. That's how it works. From here on, I'll stay quiet. Now it counts.`;
            this._markGuided();
        } else if (!scored) text = `Warm-up done: ${hits} out of ${notes}. Now it counts.`;
        else {
            text = `${hits} out of ${notes}.`;
            if (hits === notes && s.ok === 0 && Math.abs(avg) < 0.04) text += " Right on the beat.";
        }
        if (s.wrong.length) text += ` That was ${this._keyName(s.wrong[0].got)}. You needed ${this._keyName(s.wrong[0].need)}.`;
        if (s.rest > 0) text += " Careful, some beats are rests.";
        const lines = [];
        if (guideDoneClip) lines.push("guide_done");
        if (s.offsets.length >= 2 && avg < -0.06) lines.push("rush");
        else if (s.offsets.length >= 2 && avg > 0.06) lines.push("drag");

        // Milestones, said between rounds only.
        [25, 50, 75, 100].forEach(m => {
            if (this.tune >= m && !this.milestones[m]) {
                this.milestones[m] = true;
                // v3.72.0: the engine roars at 100; Fluffernaut chatters
                // before V-Ger's 50 line and giggles after the 100 line.
                if (m === 100) lines.push("sfx_tuned");
                lines.push("m" + m);
                if (m === 50) lines.push("fluff_chatter");
                if (m === 50 || m === 100) lines.push("m" + m + "_vger");
                if (m === 100) lines.push("fluff_giggle");
            }
        });

        // Engine Stall (a Challenge choice). v3.190.0 (Twig, Brian): with the engine
        // at least STALL_FROM percent tuned, a round with fewer than half the beats
        // right stalls it, and the same round plays again. It used to need a fall to 0,
        // which hardly ever happened. Each stall costs STALL_COST, so it always ends.
        const stallOn = this.cfg.challenge === "stall" || this.cfg.challenge === "both";
        let stalled = false;
        if (scored && stallOn && this.tuneBefore >= this.STALL_FROM && hits * 2 < notes) {
            stalled = true;
            this.again = true;
            this.stalls += 1;
            this.tune = Math.max(0, this.tune - this.STALL_COST);
            text += " Fewer than half.";
            this._updateHum();
            lines.length = 0;
            lines.push("fluff_growl", "stall");
            if (this.buffers.eng_sfx_stall) this._playBuffer("eng_sfx_stall", 0, 0, 1);
            else this._cough();
        }
        const speedOn = this.cfg.challenge === "speed" || this.cfg.challenge === "both";
        if (scored && speedOn && !stalled) this.bpm = Math.min(160, this.bpm + 3);

        if (!stalled) this.round += 1;
        const last = this.round >= this.totalRounds;
        if (last) lines.push("finish");
        this._render();

        this._say(text);
        this._timeout(700 + text.length * 45, tok, () => {
            this._playLines(lines, tok, () => {
                if (last) { this._finish(); return; }
                if (this.cfg.between === "auto") {
                    this._timeout(900, tok, () => this._startRound());
                } else {
                    this.state = "WAITING";
                    this._render();
                    if (stalled) this._say(`Engine ${Math.round(this.tune)} percent tuned. Press Enter to play round ${this.round + 1} again, or Space to hear that pattern again.`);
                    else if (this._hasClip("eng_next_round")) this._sayLine("next_round");
                    else this._say(`Press Enter when you're ready for round ${this.round + 1}, or Space to hear that pattern again.`);
                }
            });
        });
    },

    _nextRound: function() {
        if (this.state !== "WAITING") return;
        this._startRound();
    },

    // Space between rounds (or while waiting for your first key): hear the
    // pattern again. fromTurn = go back to waiting for your first key.
    _replay: function(fromTurn) {
        this.replayFromTurn = (fromTurn === true);
        const ctx = this._ctx();
        const p = this.pattern;
        if (!ctx || !p) { this._say(`Engine ${Math.round(this.tune)} percent tuned.`); return; }
        const tok = this._newToken();
        this.state = "REPLAY";
        if (p.call === false) {
            this._playLetterNow(p.key);
            this._timeout(900, tok, () => this._endReplay(tok));
            return;
        }
        const spb = 60 / this.bpm;
        const T0 = ctx.currentTime + 0.1;
        this._newBus();
        for (let b = 0; b < p.beats; b++) this._thump(T0 + b * spb, 0.16);
        this._callNotes(p.notes, t => T0 + t * spb);
        this._timeout((p.beats * spb + 0.4) * 1000, tok, () => this._endReplay(tok));
    },

    _endReplay: function(tok) {
        if (this.dictationId !== tok) return;                 // S2
        const p = this.pattern;
        const spell = p.call ? `The keys were ${p.notes.map(n => this._keyName(n.k)).join(", ")}.` : `Cylinder ${this._keyName(p.key)}.`;
        if (this.replayFromTurn) {
            this.state = "YOURTURN";
            this._render();
            this._say(`${spell} Your turn. Start when you're ready.`);
            this._remindFirst(tok, 12000);
            return;
        }
        this.state = "WAITING";
        this._say(`${spell} Engine ${Math.round(this.tune)} percent tuned. Press Enter when you're ready for round ${this.round + 1}.`);
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */

    _finish: function() {
        this._newToken();
        if (this.pollTimer) clearInterval(this.pollTimer);
        this.pollTimer = null;
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
        this.state = "COMPLETE";
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(false);
        this._fadeHum();

        const T = this.totals;
        const hits = T.perfect + T.good + T.ok;
        const acc = T.notes ? Math.round(100 * hits / T.notes) : 0;
        const score = T.perfect * 3 + T.good * 2 + T.ok;
        const tune = Math.round(this.tune);

        // Rewards: 1 per Perfect or Good, finish bonus 5 x level, and 10 the
        // first time this mode and level reach 100 percent.
        const rec = this._getRecord();
        rec.tuned = rec.tuned || {};
        const tunedKey = this.cfg.mode + "|" + this.level.n;
        const firstTuned = this.maxTune >= 100 && rec.tuned[tunedKey] !== true;
        // v3.120.0: one payout rule (KC.economy). Accuracy is notes hit on the beat.
        const pay = KC.economy.pay({
            id: this.id, name: "Engine Tuning", level: this.cfg.mode + " " + this.level.n, keySet: this.cfg.keys,
            keys: T.notes, accuracy: acc, durationMs: this.startTime ? Date.now() - this.startTime : undefined,
            result: "finished", firstClear: firstTuned
        });
        const blocks = pay.blocks;
        const p = KC.state && KC.state.profile;

        const bestKey = this.cfg.mode + "|" + this.level.n + "|" + this.cfg.keys;
        rec.best = rec.best || {};
        const prev = rec.best[bestKey];
        const isBest = !prev || score > (prev.score || 0);
        if (isBest) rec.best[bestKey] = { score: score, accuracy: acc, tune: tune };
        if (firstTuned) rec.tuned[tunedKey] = true;
        rec.plays = (rec.plays || 0) + 1;
        if (p) {
            p.mission_records = p.mission_records || {};
            p.mission_records[this.id] = rec;
            if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        }

        const avg = T.offsets.length ? T.offsets.reduce((a, b) => a + b, 0) / T.offsets.length : 0;
        const ms = Math.round(Math.abs(avg) * 1000);
        let habit = "right on the beat on average";
        if (avg < -0.03) habit = `slightly early on average, about ${ms} milliseconds`;
        if (avg > 0.03) habit = `slightly late on average, about ${ms} milliseconds`;
        if (!T.offsets.length) habit = "no hits to measure";
        const best = rec.best[bestKey];
        this.resultLines = [
            `Engine Tuning: ${GAME_DATA.engine_modes[this.cfg.mode]}, level ${this.level.n} ${this.level.name}, ${this.keyset.name}`,
            `Accuracy: ${acc}% (${hits} of ${T.notes} beats)`,
            `Perfect ${T.perfect}, Good ${T.good}, OK ${T.ok}, Missed ${T.missed}, Wrong key ${T.wrong}, Extra presses ${T.extra}`,
            `Timing: ${habit}`,
            `Engine tuned: ${tune}%` + (this.maxTune > tune ? ` (peak ${Math.round(this.maxTune)}%)` : ""),
            `Score: ${score}` + (isBest ? " (new best)" : `, best ${best.score}`),
            `Tempo: ${Math.round(this.bpm)} beats a minute`,
            `Earned ${blocks} Data Blocks` + (firstTuned ? ` (includes ${KC.economy.FIRST_CLEAR} for your first full tune at this level)` : "")
        ].concat(pay.numbers ? pay.numbers.replace(/\.$/, "") : []);
        if (this.cfg.challenge === "stall" || this.cfg.challenge === "both") this.resultLines.splice(-1, 0, `Engine stalls: ${this.stalls}`);
        this.resultLines.push(KC.RESULTS_EXIT_LINE);   // v3.94.0: the last review line is the exit instruction
        this.resultIndex = 0;
        this._renderResults();
        this._say(`Engine Tuning complete. Accuracy ${acc} percent. Engine ${tune} percent tuned. You earned ${blocks} Data Blocks. ${pay.numbers ? pay.numbers + " " : ""}Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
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

    _guidedNow: function() {
        return this.guided === true && this.round === 0;
    },

    _markGuided: function() {
        this.guided = false;
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        const rec = this._getRecord();
        rec.guided_done = true;
        p.mission_records[this.id] = rec;
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    // mission_records["D02-ENGINE"] = { plays, best: {"mode|level|keys": {score, accuracy, tune}}, tuned: {"mode|level": true} }
    _getRecord: function() {
        const p = KC.state && KC.state.profile;
        const recs = (p && p.mission_records) ? p.mission_records : {};
        return Object.assign({}, recs[this.id] || {});
    },

    /* ====================================================================
     *  Timing calibration: tap Space with 10 clicks; the first 2 are lead-in.
     * ==================================================================== */

    CAL_CLICKS: 10,
    CAL_GAP: 0.75,

    // back: where to go afterward, when it was not started from Engine Tuning (The Crossing).
    startCalibration: function(back) {
        this.stop();
        this.calBack = back || null;
        this.isActive = true;
        this.cfg = this.cfg || {};
        const ctx = this._ctx();
        if (!ctx) { this._say("Sound is not available."); return; }
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(true);
        const tok = this._newToken();
        this.state = "CALIBRATE";
        this.calibrating = true;                              // v3.155.0: a timing check is not a run
        this.calTaps = [];
        this.calTimes = [];
        if (KC.els && KC.els.displayText) KC.els.displayText.textContent = `${this.calBack ? "THE CROSSING" : "ENGINE TUNING"} — TIMING CHECK\n\nTap SPACE (or any key) with each click.\n\n[Esc: leave]`;
        const calClip = this._hasClip("eng_cal_start");
        this._sayLine("cal_start");
        this._timeout(calClip ? 7600 : 3800, tok, () => {
            const c = this._ctx();
            const T0 = c.currentTime + 0.2;
            this._newBus();
            for (let i = 0; i < this.CAL_CLICKS; i++) {
                const t = T0 + i * this.CAL_GAP;
                this.calTimes.push(t);
                this._click(t, false, i === 0);
                this._thump(t, 0.2);
            }
            const end = T0 + (this.CAL_CLICKS - 1) * this.CAL_GAP + 0.6;
            this._timeout((end - c.currentTime) * 1000, tok, () => this._calDone(tok));
        });
    },

    _calTap: function(e) {
        const ctx = this._ctx();
        if (!ctx || !this.calTimes || !this.calTimes.length) return;
        const lag = KCClock.since(e) / 1000;
        const t = ctx.currentTime - lag;
        let bi = -1, bd = Infinity;
        this.calTimes.forEach((ct, i) => { const d = t - ct; if (Math.abs(d) < Math.abs(bd)) { bd = d; bi = i; } });
        if (bi >= 2 && Math.abs(bd) < this.CAL_GAP * 0.45) this.calTaps.push(bd);
    },

    _calDone: function(tok) {
        if (this.dictationId !== tok) return;                 // S2
        this._cancelBus();
        const taps = this.calTaps.slice().sort((a, b) => a - b);
        let text;
        if (taps.length < 4) {
            text = "I didn't hear enough taps. Nothing was changed. Try again from the setup menu.";
        } else {
            const med = taps[Math.floor(taps.length / 2)];
            const s = KC.mission.engine._settings();
            s.offset = Math.max(-0.2, Math.min(0.45, med));
            if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
            const ms = Math.round(Math.abs(s.offset) * 1000);
            if (s.offset > 0.02) text = `Your sound arrives about ${ms} milliseconds late. I'll allow for that.`;
            else if (s.offset < -0.02) text = `You tap about ${ms} milliseconds early. I'll allow for that.`;
            else text = "Your timing is right on. No adjustment needed.";
        }
        this.state = "SUMMARY";
        this._say(text);
        this._timeout(1200 + text.length * 50, tok, () => {
            this.stop();
            if (KC.mission) KC.mission.activeHandler = null;
            if (KC.input && KC.input.flush) KC.input.flush();
            if (this.calBack) { const back = this.calBack; this.calBack = null; back(); return; }
            if (KC.hub && KC.hub.enterEngineSetup) KC.hub.enterEngineSetup(true, true);
        });
    },

    /* ====================================================================
     *  Settings
     * ==================================================================== */

    _settings: function() {
        const p = KC.state && KC.state.profile;
        if (!p) return {};
        p.settings = p.settings || {};
        p.settings.engine = p.settings.engine || {};
        return p.settings.engine;
    },

    // Seconds to take off every press. Before calibrating: the browser's own
    // output latency estimate.
    _offset: function() {
        const s = this._settings();
        if (typeof s.offset === "number") return s.offset;
        const ctx = this._ctx();
        return ctx ? (ctx.outputLatency || ctx.baseLatency || 0) : 0;
    },

    /* ====================================================================
     *  Sound (Web Audio)
     * ==================================================================== */

    _ctx: function() {
        const ctx = KC.audio && KC.audio.ctx;
        if (ctx && ctx.state === "suspended") ctx.resume();
        return ctx || null;
    },

    _out: function() {
        const ctx = this._ctx();
        if (!ctx) return null;
        if (!this.master) {
            this.master = ctx.createGain();
            this.master.gain.value = 0.8;           // v3.71.1: was 0.9 (the limiter adds gain)
            // v3.71.1: the game-made sounds were raised, so a fast limiter
            // keeps loud moments (a chord of cylinders) from distorting.
            if (ctx.createDynamicsCompressor) {
                const lim = ctx.createDynamicsCompressor();
                lim.threshold.value = -8; lim.knee.value = 2; lim.ratio.value = 20;
                lim.attack.value = 0.002; lim.release.value = 0.12;
                this.master.connect(lim); lim.connect(ctx.destination);
                this.limiter = lim;
            } else this.master.connect(ctx.destination);
        }
        return this.master;
    },

    _newBus: function() {
        this._cancelBus();
        const ctx = this._ctx();
        const out = this._out();
        if (!ctx || !out) return;
        this.bus = ctx.createGain();
        this.bus.gain.value = 1;
        this.bus.connect(out);
    },

    _cancelBus: function() {
        if (this.bus) { try { this.bus.disconnect(); } catch (err) { /* gone */ } }
        this.bus = null;
    },

    // Immediate feedback sounds go straight to the master, not the round bus.
    _dest: function(scheduled) {
        if (scheduled && this.bus) return this.bus;
        return this._out();
    },

    _noise: function() {
        const ctx = this._ctx();
        if (this.noiseBuf || !ctx) return this.noiseBuf;
        const len = ctx.sampleRate;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
        return buf;
    },

    // v3.71.1 (Brian: too quiet next to the recorded voices): every
    // game-made sound is raised by FX_GAIN (2.5 = about 8 dB louder).
    FX_GAIN: 2.5,

    _env: function(g, when, peak, dur) {
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(peak * this.FX_GAIN, when + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    },

    _click: function(when, bright, accent) {
        const ctx = this._ctx(), dest = this._dest(true);
        if (!ctx || !dest) return;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = bright ? "triangle" : "sine";
        o.frequency.value = bright ? (accent ? 2400 : 2000) : (accent ? 1500 : 1000);
        this._env(g, when, bright ? 0.26 : 0.2, 0.05);     // v3.71.1: was 0.16 / 0.12
        o.connect(g); g.connect(dest);
        o.start(when); o.stop(when + 0.06);
    },

    // Your bar's beat: a woodblock tock, clearly unlike the count-in click.
    // A rest beat gets a soft, low tock.
    _tock: function(when, accent, rest) {
        const ctx = this._ctx(), dest = this._dest(true), buf = this._noise();
        if (!ctx || !dest || !buf) return;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(rest ? 520 : 880, when);
        o.frequency.exponentialRampToValueAtTime(rest ? 400 : 700, when + 0.05);
        this._env(g, when, rest ? 0.05 : (accent ? 0.3 : 0.22), 0.07);
        o.connect(g); g.connect(dest);
        o.start(when); o.stop(when + 0.08);
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ng = ctx.createGain();
        s.buffer = buf;
        f.type = "bandpass"; f.frequency.value = rest ? 900 : 1800; f.Q.value = 4;
        this._env(ng, when, rest ? 0.03 : 0.14, 0.03);
        s.connect(f); f.connect(ng); ng.connect(dest);
        s.start(when, Math.random() * 0.5); s.stop(when + 0.04);
    },

    // A bell-like chime: rising pair = your turn, falling pair = bar over.
    _chime: function(when, freq, vol) {
        const ctx = this._ctx(), dest = this._dest(true);
        if (!ctx || !dest) return;
        [1, 2.01].forEach((m, i) => {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = "sine";
            o.frequency.value = freq * m;
            this._env(g, when, (vol || 0.16) / (i + 1), 0.45);   // v3.71.1: was 0.1
            o.connect(g); g.connect(dest);
            o.start(when); o.stop(when + 0.5);
        });
    },

    _thump: function(when, vol) {
        const ctx = this._ctx(), dest = this._dest(true);
        if (!ctx || !dest) return;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(130, when);
        o.frequency.exponentialRampToValueAtTime(45, when + 0.12);
        this._env(g, when, vol, 0.16);
        o.connect(g); g.connect(dest);
        o.start(when); o.stop(when + 0.18);
    },

    _hiss: function(when) {
        const ctx = this._ctx(), dest = this._dest(true), buf = this._noise();
        if (!ctx || !dest || !buf) return;
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        s.buffer = buf;
        f.type = "highpass"; f.frequency.value = 5000;
        this._env(g, when, 0.035, 0.07);
        s.connect(f); f.connect(g); g.connect(dest);
        s.start(when, Math.random() * 0.5); s.stop(when + 0.08);
    },

    // Column 0 (Q A Z 1) to 9 (P ; / 0): pitch rises and the sound moves
    // from left to right across the keyboard.
    _keyPos: function(k) {
        const rows = { num: "1234567890", top: "qwertyuiop", home: "asdfghjkl;", bottom: "zxcvbnm,./" };
        const base = { num: 392, top: 330, home: 262, bottom: 196 };
        for (const r in rows) {
            const c = rows[r].indexOf(k);
            if (c !== -1) return { col: c, base: base[r] };
        }
        return { col: 4, base: 262 };
    },

    _pan: function(k) {
        return -0.8 + 1.6 * this._keyPos(k).col / 9;
    },

    _freq: function(k) {
        const pos = this._keyPos(k);
        const penta = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
        return pos.base * Math.pow(2, penta[pos.col] / 12);
    },

    // A cylinder firing: a piston thump plus the key's own tone, panned.
    // "rattle" (an OK hit) adds a short buzz.
    _cylinder: function(k, when, kind) {
        const ctx = this._ctx();
        const scheduled = when > ctx.currentTime + 0.02;
        const dest = this._dest(scheduled);
        if (!ctx || !dest) return;
        const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (pan) { pan.pan.value = this._pan(k); pan.connect(dest); }
        const out = pan || dest;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "triangle";
        o.frequency.value = this._freq(k);
        this._env(g, when, 0.2, 0.22);
        o.connect(g); g.connect(out);
        o.start(when); o.stop(when + 0.24);
        const t = ctx.createOscillator(), tg = ctx.createGain();
        t.type = "sine";
        t.frequency.setValueAtTime(160, when);
        t.frequency.exponentialRampToValueAtTime(55, when + 0.1);
        this._env(tg, when, 0.3, 0.13);
        t.connect(tg); tg.connect(out);
        t.start(when); t.stop(when + 0.15);
        if (kind === "rattle") {
            const buf = this._noise();
            const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ng = ctx.createGain();
            s.buffer = buf;
            f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 3;
            this._env(ng, when + 0.02, 0.12, 0.12);
            s.connect(f); f.connect(ng); ng.connect(out);
            s.start(when + 0.02, Math.random() * 0.5); s.stop(when + 0.16);
        }
    },

    _sparkle: function(when) {
        const ctx = this._ctx(), dest = this._dest(false);
        if (!ctx || !dest) return;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(2600, when);
        o.frequency.exponentialRampToValueAtTime(3400, when + 0.08);
        this._env(g, when, 0.1, 0.1);            // v3.71.1: sparkle was 0.05
        o.connect(g); g.connect(dest);
        o.start(when); o.stop(when + 0.11);
    },

    // The engine coughs: a missed beat, or a press too far off the beat.
    _cough: function() {
        // v3.72.0: a recorded sputter when loaded, at a slightly random speed.
        if (this.buffers && this.buffers.eng_sfx_sputter) {
            this._playBuffer("eng_sfx_sputter", 0, 0, this.SPUTTER_VOL, 0.9 + Math.random() * 0.2);
            return;
        }
        const ctx = this._ctx(), dest = this._dest(false), buf = this._noise();
        if (!ctx || !dest || !buf) return;
        const when = ctx.currentTime + 0.005;
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        s.buffer = buf;
        f.type = "lowpass";
        f.frequency.setValueAtTime(900, when);
        f.frequency.exponentialRampToValueAtTime(150, when + 0.22);
        this._env(g, when, 0.35, 0.25);
        s.connect(f); f.connect(g); g.connect(dest);
        s.start(when, Math.random() * 0.5); s.stop(when + 0.27);
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(90, when);
        o.frequency.exponentialRampToValueAtTime(45, when + 0.2);
        this._env(og, when, 0.08, 0.22);
        o.connect(og); og.connect(dest);
        o.start(when); o.stop(when + 0.24);
    },

    // Wrong key: a metal clank (the Incinerator's, when present). soft = a
    // press on a rest beat.
    _clank: function(soft) {
        if (!soft) {
            const key = "inc_sfx_clank_" + (Math.floor(Math.random() * 3) + 1);
            if (this._hasClip(key)) { KC.audio.playSFX(key); return; }
        }
        const ctx = this._ctx(), dest = this._dest(false);
        if (!ctx || !dest) return;
        const when = ctx.currentTime + 0.005;
        [523, 1307, 2113].forEach((f, i) => {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = "square";
            o.frequency.value = f;
            this._env(g, when, (soft ? 0.03 : 0.07) / (i + 1), soft ? 0.1 : 0.25);
            o.connect(g); g.connect(dest);
            o.start(when); o.stop(when + 0.27);
        });
    },

    // The tuning hum: two sawtooth tones that wobble against each other.
    // The wobble slows as the tune rises; at 100 a soft fifth joins in.
    BASE_HZ: 82.41,
    HUM_GAIN: 0.08,             // v3.71.1: was 0.05 (about 4 dB louder)

    _startHum: function() {
        this._stopHum();
        const ctx = this._ctx(), out = this._out();
        if (!ctx || !out) return;
        try {
            const g = ctx.createGain();
            g.gain.value = 0;
            const lp = ctx.createBiquadFilter();
            lp.type = "lowpass"; lp.frequency.value = 420;
            const a = ctx.createOscillator(), b = ctx.createOscillator(), c = ctx.createOscillator();
            a.type = "sawtooth"; b.type = "sawtooth"; c.type = "triangle";
            a.frequency.value = this.BASE_HZ;
            b.frequency.value = this.BASE_HZ + 6;
            c.frequency.value = this.BASE_HZ * 3;     // a fifth, an octave up
            const cg = ctx.createGain();
            cg.gain.value = 0;
            a.connect(lp); b.connect(lp); c.connect(cg); cg.connect(g);
            lp.connect(g); g.connect(out);
            a.start(); b.start(); c.start();
            g.gain.setTargetAtTime(this.HUM_GAIN, ctx.currentTime, 0.6);
            this.hum = { g, lp, a, b, c, cg };
            this._updateHum();
        } catch (err) {
            console.warn("Engine hum failed:", err);
            this.hum = null;
        }
    },

    _updateHum: function() {
        const h = this.hum, ctx = this._ctx();
        if (!h || !ctx) return;
        const t = this.tune / 100;
        const now = ctx.currentTime;
        h.b.frequency.setTargetAtTime(this.BASE_HZ + 0.15 + 5.5 * (1 - t), now, 0.4);
        h.lp.frequency.setTargetAtTime(380 + 260 * t, now, 0.4);
        h.cg.gain.setTargetAtTime(t >= 1 ? 0.05 : 0, now, 0.8);
        this._updateRoom();
    },

    _fadeHum: function() {
        this._stopRoom(true);
        const h = this.hum, ctx = this._ctx();
        if (!h || !ctx) return;
        h.g.gain.setTargetAtTime(0, ctx.currentTime, 0.5);
        const hum = h;
        setTimeout(() => {
            try { hum.a.stop(); hum.b.stop(); hum.c.stop(); hum.g.disconnect(); } catch (err) { /* gone */ }
            if (this.hum === hum) this.hum = null;
        }, 2500);
    },

    // v3.72.0: the engine room (a recorded loop) under the hum. It is
    // rough and a little fast while out of tune and settles as you tune.
    ROOM_GAIN: 0.4,
    SPUTTER_VOL: 1.6,

    _startRoom: function() {
        this._stopRoom();
        const ctx = this._ctx(), out = this._out(), b = this.buffers && this.buffers.eng_sfx_room;
        if (!ctx || !out || !b || !this.isActive) return;
        const src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = b.buf;
        src.loop = true;
        g.gain.value = 0;
        src.connect(g); g.connect(out);
        src.start();
        this.room = { src, g };
        this._updateRoom(true);
    },

    _updateRoom: function(first) {
        const r = this.room, ctx = this._ctx();
        if (!r || !ctx) return;
        const t = this.tune / 100;
        r.g.gain.setTargetAtTime(this.ROOM_GAIN * (1 - 0.45 * t), ctx.currentTime, first ? 1 : 0.6);
        r.src.playbackRate.setTargetAtTime(1.06 - 0.1 * t, ctx.currentTime, 0.6);
    },

    _stopRoom: function(fade) {
        const r = this.room, ctx = this._ctx();
        this.room = null;
        if (!r) return;
        if (fade && ctx) {
            r.g.gain.setTargetAtTime(0, ctx.currentTime, 0.5);
            setTimeout(() => { try { r.src.stop(); r.g.disconnect(); } catch (err) { /* gone */ } }, 2500);
            return;
        }
        try { r.src.stop(); r.g.disconnect(); } catch (err) { /* gone */ }
    },

    _stopHum: function() {
        this._stopRoom();
        const h = this.hum;
        this.hum = null;
        if (!h) return;
        try { h.a.stop(); h.b.stop(); h.c.stop(); h.g.disconnect(); } catch (err) { /* gone */ }
    },

    /* ---- Decoded clips: count-in and letters, trimmed to their onset ---- */

    _loadBuffers: function() {
        const ctx = this._ctx();
        if (!ctx) return Promise.resolve();
        const keys = ["num_sn_1", "num_sn_2", "num_sn_3", "num_sn_4"];
        const set = GAME_DATA.engine_keysets[this.cfg.keys] || GAME_DATA.engine_keysets.bottom;
        set.order.forEach(k => keys.push(this._letterKey(k)));
        keys.push("eng_sfx_sputter", "eng_sfx_stall", "eng_sfx_room");
        const extra = {};
        Object.keys(extra).forEach(k => keys.push(k));
        const path = (k) => (GAME_DATA.audio_bank && GAME_DATA.audio_bank[k]) || extra[k];
        const jobs = keys.filter(k => !this.buffers[k] && path(k)).map(k =>
            fetch(path(k)).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(buf => {
                const d = buf.getChannelData(0);
                let i = 0;
                while (i < d.length && Math.abs(d[i]) < 0.03) i++;
                this.buffers[k] = { buf: buf, offset: Math.max(0, i / buf.sampleRate - 0.01) };
            }).catch(err => console.warn("Engine clip failed:", k, err))
        );
        // Never hold the game up for more than 4 seconds.
        return Promise.race([Promise.all(jobs), new Promise(res => setTimeout(res, 4000))]);
    },

    _playBuffer: function(key, when, pan, vol, rate, maxLen) {
        const b = this.buffers[key];
        const ctx = this._ctx();
        const scheduled = ctx && when > ctx.currentTime + 0.02;
        const dest = this._dest(scheduled);
        if (!b || !ctx || !dest) return;
        const s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = b.buf;
        if (rate) s.playbackRate.value = rate;
        g.gain.value = vol;
        let out = dest;
        if (pan && ctx.createStereoPanner) {
            const p = ctx.createStereoPanner();
            p.pan.value = pan;
            p.connect(dest);
            out = p;
        }
        s.connect(g); g.connect(out);
        const t0 = Math.max(when, ctx.currentTime);
        s.start(t0, b.offset);
        if (maxLen > 0 && b.buf.duration - b.offset > maxLen) {
            g.gain.setValueAtTime(vol, t0 + Math.max(0, maxLen - 0.03));
            g.gain.linearRampToValueAtTime(0, t0 + maxLen);
            s.stop(t0 + maxLen + 0.01);
        }
    },

    _playLetterNow: function(k) {
        const ctx = this._ctx();
        const key = this._letterKey(k);
        if (this.buffers[key] && ctx) this._playBuffer(key, ctx.currentTime + 0.02, 0, 0.95);
        else if (this._hasClip(key)) KC.audio.playSFX(key);
    },

    /* ====================================================================
     *  Helpers
     * ==================================================================== */

    _keyName: function(k) {
        const names = { ",": "comma", ".": "period", ";": "semicolon", "/": "slash", "!row": "a number row key, use the numpad" };
        if (!k) return "nothing";
        return names[k] || k.toUpperCase();
    },

    _hasClip: function(key) {
        return !!(GAME_DATA.audio_bank && GAME_DATA.audio_bank[key] && KC.audio && KC.audio.playSFX);
    },

    _clearTyped: function() {
        if (KC.input && KC.input.flush) KC.input.flush();
        setTimeout(() => { if (KC.input && KC.input.flush) KC.input.flush(); }, 0);
    },

    // Visual only. Low-vision players see the tune bar and the phase.
    _render: function() {
        if (!KC.els || !KC.els.displayText || !this.cfg || this.state === "COMPLETE" || this.state === "CALIBRATE") return;
        const t = Math.round(this.tune);
        const filled = Math.round(t / 5);
        const bar = "#".repeat(filled) + "-".repeat(20 - filled);
        const p = this.pattern;
        let body = "";
        if (this.state === "ROUND" && p) {
            const pat = [];
            for (let b = 0; b < p.beats; b++) {
                const here = p.notes.filter(n => Math.floor(n.t) === b).map(n => this._keyName(n.k));
                pat.push(here.length ? here.join("+") : "rest");
            }
            body = `PATTERN: ${pat.join("  ")}`;
        } else if (this.state === "YOURTURN") {
            body = "YOUR TURN: press the first key when you're ready. [Space: hear the pattern again]";
        } else if (this.state === "WAITING") {
            body = "[Enter: next round | Space: hear the pattern again]";
        } else if (this.state === "BRIEFING") {
            body = "[Enter: skip briefing]";
        }
        const r = (typeof this.shownRound === "number") ? this.shownRound : this.round;
        const head = r === 0 ? "WARM-UP ROUND" : `ROUND ${r + 1} OF ${this.totalRounds}`;
        KC.els.displayText.textContent =
            `ENGINE TUNING — ${GAME_DATA.engine_modes[this.cfg.mode].toUpperCase()}, LEVEL ${this.level.n}\n\n` +
            `${head}   TEMPO ${Math.round(this.bpm)}\nENGINE [${bar}] ${t}%\n\n${body}\n\n` +
            `[${this.keyset ? this.keyset.name : ""} keys. Esc: leave]`;
    },

    _brief: function(ids, then) {
        const tok = this._newToken();
        this.state = "BRIEFING";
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
        this._playLines(ids, tok, finish);
    },

    _skipBriefing: function() {
        if (this.state === "BRIEFING" && typeof this.briefSkip === "function") this.briefSkip();
    },

    _playLines: function(ids, tok, done) {
        let i = 0;
        const next = () => {
            if (this.dictationId !== tok) return;            // S2
            if (i >= ids.length) { done(); return; }
            const id = ids[i];
            i += 1;
            this._playLine(id, tok, next);
        };
        next();
    },

    _lineText: function(id) {
        const l = GAME_DATA.engine_lines[id];
        return l ? `${l[0]}: ${l[1]}` : "";
    },

    _playLine: function(id, tok, done) {
        const cb = (typeof done === "function") ? done : function () {};
        const key = "eng_" + id;
        // v3.72.0: sound effects in a line list (sfx_*, fluff_*) play as
        // clips and are skipped when missing; they never carry meaning.
        if (/^(sfx|fluff)_/.test(id)) {
            if (!this._hasClip(key) || !KC.audio.playAudio) { cb(); return; }
            KC.audio.playAudio(key, "", () => {
                if (this.dictationId !== tok) return;        // S2
                cb();
            });
            return;
        }
        const text = this._lineText(id);
        if (GAME_DATA.audio_bank && GAME_DATA.audio_bank[key] && KC.audio && KC.audio.playAudio) {
            KC.audio.playAudio(key, text, () => {
                if (this.dictationId !== tok) return;        // S2
                cb();
            });
            return;
        }
        this._say(text);
        this._timeout(900 + text.length * 50, tok, cb);
    },

    _sayLine: function(id) {
        const key = "eng_" + id;
        if (this._hasClip(key)) KC.audio.playSFX(key);
        else this._say(GAME_DATA.engine_lines[id] ? GAME_DATA.engine_lines[id][1] : "");
    },

    _timeout: function(ms, tok, fn) {
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            fn();
        }, Math.max(0, ms));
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
