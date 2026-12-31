/* mission_advance.js - v0.1.0 (game v3.151.0)
 *
 * "The Armada's Advance Guard" — the Tactical Deck (Deck 4) boss. Beating it
 * gives the Bridge Pass. Plan: docs/missions/the_advance_guard_plan.md (Brian
 * approved 2026-12-19).
 *
 * Story  : the Chrome Armada's first ships are selling "smart upgrades" that
 *          switch the crew off. The flagship talks like a cheerful automated
 *          phone line. They run away to fetch the whole fleet (The Final Exam
 *          ends the Armada, not this fight).
 * Meter  : Upgrades, 0 to 100. It rises on its own; right keys bring it down.
 *          The sound is a polite two-note sales chime: slow and low is good,
 *          fast and high is bad. Snippy warns at 75. At 100 she is
 *          "optimised", and only the stage you were on starts again.
 * Stages : 1 Warning Shots        — one symbol is called; type it in time.
 *          2 Side by Side         — Commander Keyboard types a word, the
 *                                   player adds the symbol. 14 turns make one
 *                                   long rude reply to the Armada.
 *          3 The Laminated Cannon — 8 short orders typed whole, then "Get off
 *                                   my ship" typed in turns with him, then the
 *                                   exclamation point that fires the cannon.
 *                                   The meter holds still for the last part.
 * Clock  : never runs while a target is being said.
 * Options: three harder setup rows (kc_boss_options.js, v3.153.0), 10 extra Data
 *          Blocks each.
 * Keys   : either Shift will do. Slash and the question mark are targets, so
 *          Tab (where the next key is) replaces spelling. Space, Up Arrow or
 *          Shift Tab repeats. Enter skips a briefing. Escape leaves.
 * Talking task: a Crew Comms talk with Snippy (conversation "orders" in
 *          mission_comms.js, the first with symbols in the replies).
 * Audio  : every line has a clip key adv_<line id>; until a clip is in
 *          audio_bank the screen reader reads it. Symbols, digits, words and
 *          letters are the Interception and Shift Change clips, in the voice
 *          chosen on this boss's own Target voice row (v3.159.0).
 *
 * KC.mission.advance inherits from KC.mission.virus, which must load first:
 * the meter (kept in `infection`), holds, briefings, results review and
 * Caps Lock pause are the same code. Everything specific is below.
 *
 * Sentinel Compliance: S1 strict checks; S2 tokens on async steps; S3 stop()
 * inherited; S4 repeat gate first; S6 exit path inherited; S7 announce only.
 */

window.KC = window.KC || {};
KC.handlers = KC.handlers || {};
KC.mission  = KC.mission  || {};
window.GAME_DATA = window.GAME_DATA || {};

/* =========================================================================
 *  1. GAME DATA
 * ========================================================================= */

// Tuning, checked with node tools/advance_sim.js. Rates are percent a second.
GAME_DATA.advance_stages = [
    {
        id: 1, kind: "calls", name: "Warning Shots",
        count: 16, shifted: 9, start: 20,
        riseStart: 1.6, riseEnd: 2.4,
        windowStart: 5000, windowEnd: 3400,       // ms after the call has been said
        cure: 7, miss: 5, timeout: 9
    },
    {
        id: 2, kind: "duet", name: "Side by Side",
        count: 14, start: 25,
        riseStart: 1.8, riseEnd: 2.7,
        windowStart: 5000, windowEnd: 3400,
        cure: 8, miss: 5, timeout: 9
    },
    {
        id: 3, kind: "orders", name: "The Laminated Cannon",
        count: 8, start: 30,
        riseStart: 1.25, riseEnd: 1.9,
        cureLetter: 2.5, cureName: 5, miss: 4
    }
];

// The rarest symbols are left out (caret, back tick, tilde, vertical bar,
// backslash, curly braces). Belle has a clip of every one listed here.
GAME_DATA.advance_symbols = {
    plain:   [";", ",", ".", "/", "'", "-", "=", "[", "]"],
    shifted: ["!", "@", "#", "$", "%", "&", "*", "(", ")", "?", ":", "\"", "<", ">", "_", "+"]
};

// Stage 2: what Commander Keyboard types, and the symbol he cannot reach.
GAME_DATA.advance_reply = [
    ["Dear Armada", ","],
    ["About your offer", ":"],
    ["No", "!"],
    ["Surrender", "?"],
    ["Never", "."],
    ["Our crew works one hundred", "%"],
    ["Your upgrades cost too many", "$"],
    ["You can keep them", ";"],
    ["Send complaints to nobody", "@"],
    ["To hang up, press", "#"],
    ["To hear this again, press", "*"],
    ["Signed, Commander Keyboard", "&"],
    ["The cadet", "."],
    ["Now go away", "!"]
];

// Stage 3. Every word here is already recorded for Interception.
GAME_DATA.advance_orders = ["Go!", "50%", "(no)", "#1", "A+", "Why?", "$9", "No.", "Wow!", "Bye!", "Pop!", "Who?"];
GAME_DATA.advance_firing = [
    { ck: "Get", type: "off" },
    { ck: "my",  type: "ship" },
    { before: ["dud_1", "dud_2", "dud_3"], type: "!" }
];

// Voice lines: [speaker, text]. Clip key = "adv_" + id.
GAME_DATA.advance_lines = {
    stage1:    ["Snippy", "Stage one. Warning shots. You hear a symbol, you type it, and I fire soup at them. If you miss, I will tell you where the key is. Either Shift will do."],
    stage1_in: ["The Armada", "Hello! Your resistance is important to us. Please hold while we replace you."],
    stage2:    ["Snippy", "Stage two. Side by side. We are sending them a reply. Commander Keyboard types the words, and you add the symbol at the end."],
    stage2_ck: ["Commander Keyboard", "I'd do the symbols myself, but my Shift finger has retired. Keep up, Cadet."],
    stage2_in: ["The Armada", "This call may be recorded, for training your replacement."],
    stage3:    ["Snippy", "Stage three. The cannon. The laminated one. It takes short orders, with letters, capitals, numbers and symbols. You hear the order, and you type it. No need to press Enter."],
    stage3_in: ["The Armada", "We see that you have not upgraded. Would you like to hear our offers again?"],
    retry:     ["Snippy", "I am back. That was horrible. I said please. Same stage, from the top."],
    warn_1:    ["Snippy", "Upgrades at seventy five percent! Symbols, Cadet!"],
    warn_2:    ["Snippy", "They are installing a smile on me. Hurry!"],
    warn_3:    ["Snippy", "Upgrades critical. How may I help you today? No! Get out of my voice!"],
    out_1:     ["Snippy", "I am fine. Everything is fine. Would you like to rate your battle?"],
    out_2:     ["Snippy", "I am optimised. I no longer have opinions. It is very quiet in here."],
    out_3:     ["Snippy", "Thank you for flying with a teaching ship. I do not mind when you call me that."],
    cleared1:  ["Snippy", "Direct hits. They are covered in soup. It is the proudest day of my life."],
    cleared2:  ["Snippy", "Reply sent. They have read it. They are asking to speak to our manager."],
    slow_1:    ["Commander Keyboard", "Any time you like, Cadet."],
    slow_2:    ["Commander Keyboard", "I've typed whole novels while waiting for that one."],
    slow_3:    ["Commander Keyboard", "Is it nap time?"],
    nice_1:    ["Commander Keyboard", "Hm. Not bad. I mean, adequate."],
    nice_2:    ["Commander Keyboard", "That was quick. I was going to say something nice, but it passed."],
    fire_1:    ["Snippy", "The cannon is loaded. Now the firing order, and you two type it together. The upgrades are holding still. They want to see what it does."],
    fire_2:    ["Commander Keyboard", "I'll start. One word each. Side by side, Cadet."],
    dud_1:     ["Snippy", "Get off my ship. And, nothing. It did not fire."],
    dud_2:     ["Commander Keyboard", "It's broken."],
    dud_3:     ["Snippy", "It is not broken. It is missing an exclamation point. Regulations. Cadet, if you please."],
    win_in:    ["The Armada", "Thank you for your feedback. We will now return, with several thousand colleagues. Goodbye!"],
    win_sn:    ["Snippy", "They ran away. From a teaching ship. I mean, from a tactical vessel!"],
    win_ck:    ["Commander Keyboard", "You kept up, Cadet. Don't tell anybody I said so. And who laminated that cannon? Oh. It was me."],
    win:       ["Snippy", "They have gone to fetch the whole fleet, so we must be ready. Here is the Bridge Pass, Cadet. Your pass for the lift to the Bridge."]
};

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.advance
 *  Every printable key is prevented: the splat is the echo.
 * ========================================================================= */
KC.handlers.advance = {

    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (ABSOLUTE first gate) --------------------
        if (e.repeat) { if (e.key === "Tab" || (typeof e.key === "string" && e.key.length === 1)) e.preventDefault(); return; }

        const m = KC.mission.advance;
        if (e.key === "Escape") return;                      // ACTIVE_TYPING killswitch

        if (m.state === "COMPLETE") {
            e.preventDefault();
            if (e.key === "Enter") m.replayFromResults();
            else if (e.key === "ArrowDown") m._reviewResults(1);
            else if (e.key === "ArrowUp") m._reviewResults(-1);
            return;
        }
        if (m.state === "BRIEFING" && e.key === "Enter") { e.preventDefault(); m._skipBriefing(); return; }
        if (m.state !== "PLAYING") {
            if (e.key === "Shift" || e.key === "CapsLock") return;
            e.preventDefault();
            if (typeof e.key === "string" && e.key.length === 1 && KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
            return;
        }

        const caps = (typeof e.getModifierState === "function") && e.getModifierState("CapsLock");
        if (e.key === "CapsLock") { m._setCaps(caps); return; }
        if (m.capsPaused && !caps) m._setCaps(false);

        if (e.key === " " || e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) { e.preventDefault(); m._repeat(); return; }
        if (e.key === "Tab") { e.preventDefault(); m._tabHelp(); return; }
        if (e.key === "Enter" || e.key === "Backspace") { e.preventDefault(); return; }
        if (typeof e.key !== "string" || e.key.length !== 1) return;
        if ((e.ctrlKey || e.metaKey) && !e.altKey) return;   // a browser or screen reader command
        e.preventDefault();
        if (caps) { m._setCaps(true); return; }
        m._key(e.key);
    },

    endMission: function() {
        KC.mission.advance.exitToHub();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.advance
 * ========================================================================= */
KC.mission.advance = Object.assign(Object.create(KC.mission.virus), {
    id: "D04-ADVANCE",

    /* -------- runtime fields (the rest come from KC.mission.virus) -------- */
    isActive:   false,
    state:      "IDLE",      // IDLE | BRIEFING | PLAYING | OUTBREAK | CLEARED | COMPLETE | EXITING
    timeouts:   [],
    symMiss:    {},          // symbol -> misses and timeouts
    tries:      0,           // timeouts on the current turn
    quick:      0,           // quick turns in a row
    niceIndex:  0,
    slowIndex:  0,

    VOL_SPLAT: 0.30,
    VOL_CLACK: 0.03,
    QUICK_RUN: 5,

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    init: function() {
        this.stop();                                         // S3
        const voice = KC.bossOptions.saved("advance", "voice").id;
        this.cfg = { voice: voice };
        this.opt = KC.bossOptions.all("advance");            // v3.153.0: harder options
        this.keyHelp = this.opt.keyhelp.id === "on";
        this.isActive    = true;
        this.stageIdx    = 0;
        this.stage       = null;
        this.infection   = 0;
        this.highest     = 0;
        this.outbreaks   = 0;
        this.outByStage  = [0, 0, 0];
        this.warnIndex   = 0;
        this.outIndex    = 0;
        this.niceIndex   = 0;
        this.slowIndex   = 0;
        this.keys        = 0;
        this.errors      = 0;
        this.symMiss     = {};
        this.startTime   = Date.now();
        this.resultLines = null;
        this.capsPaused  = false;
        this.state       = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = "The Armada's Advance Guard";
    },

    start: function() {
        if (!this.isActive) return;
        this._countTry();
        this._preload();
        this._startStage(0, false);
    },

    replayFromResults: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush)           KC.input.flush();
        if (KC.hub && KC.hub.enterAdvanceSetup)   KC.hub.enterAdvanceSetup(true);
    },

    // Interception's symbols, words and sounds, plus the letters it lacks.
    _preload: function() {
        const ic = KC.mission.intercept;
        ic.preload();
        const ctx = ic._ctx();
        if (!ctx || typeof fetch !== "function" || this.cfg.voice === "reader") return;
        GAME_DATA.advance_reply.forEach((r, i) => {          // Commander Keyboard's words, joined to the symbol
            const id = "adv_reply_" + (i + 1);
            if (this._hasSfx(id)) this._loadClip(id, GAME_DATA.audio_bank[id]);
        });
        KC.mission.shift.preloadVoices();                    // Belle's "cap A" clips
        this._loadClip("sb_cap", "audio/mg_shift/vo/sb_cap.mp3");   // her "cap" on its own, for words
        const all = GAME_DATA.advance_orders.concat(GAME_DATA.advance_firing.map(s => s.type)).join("").toLowerCase();
        Array.from(new Set(all.match(/[a-z0-9]/g))).forEach(ch => {
            const c = ic._partIds(ch, this.cfg.voice);
            this._loadClip(c.id, c.path);
        });
    },

    _loadClip: function(id, path) {
        const ic = KC.mission.intercept, ctx = ic._ctx();
        if (!ctx || ic._buf[id] !== undefined) return;
        ic._buf[id] = null;
        fetch(path)
            .then(r => { if (!r.ok) throw new Error("missing"); return r.arrayBuffer(); })
            .then(b => new Promise((res, rej) => ctx.decodeAudioData(b, res, rej)))
            .then(buf => { ic._buf[id] = buf; })
            .catch(() => { ic._buf[id] = false; });
    },

    /* ====================================================================
     *  Stages
     * ==================================================================== */

    _startStage: function(idx, isRetry) {
        const stages = GAME_DATA.advance_stages;
        if (idx < 0 || idx >= stages.length) { this._win(); return; }   // S1
        this.stageIdx    = idx;
        this.stage       = stages[idx];
        this.issued      = 0;
        this.done        = 0;
        this.target      = null;
        this.pos         = 0;
        this.queue       = [];
        this.callElapsed = 0;
        this.tries       = 0;
        this.quick       = 0;
        this.ordering    = false;
        this.orderIdx    = 0;
        this._endHold();
        this.infection   = this.stage.start;
        this.warned      = false;
        this.plan        = this._makePlan(this.stage);
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();
        const n = this.stage.id;
        const lines = isRetry ? ["retry"] : (n === 2 ? ["stage2", "stage2_ck", "stage2_in"] : ["stage" + n, "stage" + n + "_in"]);
        this._brief(lines, () => this._go());
    },

    _makePlan: function(s) {
        const sy = GAME_DATA.advance_symbols;
        if (s.kind === "calls") return this._shuffle(this._shuffle(sy.shifted).slice(0, s.shifted).concat(this._shuffle(sy.plain).slice(0, s.count - s.shifted)));
        if (s.kind === "duet") return GAME_DATA.advance_reply.slice(0, s.count);
        return this._shuffle(GAME_DATA.advance_orders).slice(0, s.count);
    },

    _go: function() {
        const tok = this._newToken();
        this.state = "CLEARED";                              // keys ignored for a moment
        this._say(`Stage ${this.stage.id}: ${this.stage.name}. Go!`);
        KC.mission.intercept._sfx("ic_arm", 0.10);
        this.timeouts.push(setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._resumeTick();
            this._next();
        }, 1900));
    },

    // Frozen while the game is not in ACTIVE_TYPING, with Caps Lock on, during
    // briefings, and while anything is being said (a hold).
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
        if (!this.ordering) {
            this._rise(this.opt.speed.rise * this._lerp(s.riseStart, s.riseEnd, this._progress()) * dt / 1000);
            if (this.state !== "PLAYING" || this.holdMs > 0) return;   // optimised, or a warning
        }
        if (s.kind !== "orders") {
            if (this.target) {
                this.callElapsed += dt;
                if (this.callElapsed >= this.callWindow) this._callTimeout();
            }
        } else {
            this.idleMs += dt;                               // idle prompt: the target again
            if (this.idleMs >= this.IDLE_MS) { this.idleMs = 0; if (this.keyHelp || this.ordering) this._sayTarget(true); }
        }
        this._render();
    },

    // The meter is full: Snippy is "optimised", and the stage restarts.
    _outbreak: function() {
        const tok = this._newToken();
        this._vStop();
        this._endHold();
        this._clearTyped();
        this.state = "OUTBREAK";
        this.outbreaks += 1;
        this.outByStage[this.stageIdx] += 1;
        this.target = null;
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        for (let i = 0; i < 4; i++) this._blip(i * 0.3, 1);
        this._render();
        const back = this.opt.chance.id === "on" && this.stageIdx > 0;   // One chance
        this._say(`Upgrades at 100 percent. Snippy is optimised. ${back ? "One chance is on, so you go back to stage 1." : `Stage ${this.stage.id} restarts.`}`);
        const id = "out_" + ((this.outIndex % 3) + 1);
        this.outIndex += 1;
        this.timeouts.push(setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._playLine(id, tok, () => {
                if (this.dictationId !== tok) return;        // S2
                if (back) this._startStage(0, false); else this._startStage(this.stageIdx, true);
            });
        }, back ? 6000 : 4600));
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
        const last = this.stageIdx >= GAME_DATA.advance_stages.length - 1;
        if (last) [0, 250, 500, 700, 900, 1050].forEach((ms, i) => this.timeouts.push(setTimeout(() => {
            if (this.dictationId === tok) this._splat((i % 3 - 1) * 0.7);   // S2: the cannon
        }, ms)));
        this.timeouts.push(setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (last) { this._win(); return; }
            this._brief(["cleared" + this.stage.id], () => this._startStage(this.stageIdx + 1, false));
        }, last ? 2000 : 700));
    },

    _win: function() {
        this.infection = 0;
        this._render();
        this._brief(["win_in", "win_sn", "win_ck", "win"], () => this._finish());
    },

    /* ====================================================================
     *  The next target, in every stage
     * ==================================================================== */

    _next: function() {
        if (this.state !== "PLAYING") return;
        const s = this.stage;
        this._clearTyped();
        this.pos = 0;
        this.idleMs = 0;
        this.tries = 0;
        this.callElapsed = 0;
        if (this.issued >= s.count) {
            if (s.kind === "orders") this._startFiring(); else this._stageCleared();
            return;
        }
        const item = this.plan[this.issued];
        this.issued += 1;
        this.target = s.kind === "duet" ? item[1] : item;
        KC.track.ask();
        if (s.kind !== "orders") this.callWindow = this.opt.speed.window * this._lerp(s.windowStart, s.windowEnd, (this.issued - 1) / Math.max(1, s.count - 1));
        this._render();
        if (s.kind === "duet") this._hold(this._clacks(item[0].length), () => this._sayTarget());
        else this._sayTarget();
    },

    // Too slow. Stage 1 moves on. In Stage 2 Commander Keyboard grumbles and
    // the same symbol gets one more chance, so the reply still makes sense.
    _callTimeout: function() {
        const missed = this.target;
        this.errors += 1;
        this.quick = 0;
        this._countMiss(missed);
        this.callElapsed = 0;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
        this.tries += 1;
        const again = this.stage.kind === "duet" && this.tries < 2;
        KC.track.late(missed, again);
        if (!again) { this.target = null; this.done += 1; }
        const then = again ? () => this._sayTarget() : () => this._next();
        this._rise(this.stage.timeout);
        if (this.state !== "PLAYING") return;                // optimised
        if (this.holdMs > 0) { this.holdThen = then; return; }   // a warning took the floor
        if (again) {
            const id = "slow_" + ((this.slowIndex % 3) + 1);
            this.slowIndex += 1;
            this._hold(this._readMs(this._lineText(id)), then);
            this._sayLine(id);
        } else {
            this._hold(this._voice([{ text: `Missed. ${this._where(missed)}` }]), then);
        }
    },

    // The firing order, in turns with Commander Keyboard. The meter holds still.
    _startFiring: function() {
        this._vStop();
        this._endHold();
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("The firing order");
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this.target = null;
        this.ordering = true;
        this.orderIdx = 0;
        this._render();
        this._brief(["fire_1", "fire_2"], () => this._nextStep());
    },

    _nextStep: function() {
        const step = GAME_DATA.advance_firing[this.orderIdx];
        if (!step) { this._stageCleared(); return; }
        const play = () => {
            this._newToken();
            this._clearTyped();
            this._resumeTick();
            this.target = step.type;
            this.pos = 0;
            this._render();
            if (step.ck) this._hold(this._clacks(step.ck.length), () => this._sayTarget(true));
            else this._sayTarget(true);
        };
        if (step.before) this._brief(step.before, play); else play();
    },

    _orderDone: function() {
        this._vStop();
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
        this.target = null;
        if (this.ordering) {
            this.orderIdx += 1;
            this._render();
            this._soon(500, () => this._nextStep());
            return;
        }
        this.done += 1;
        this._cure(this.stage.cureName);
        this._render();
        this._soon(600, () => this._next());
    },

    /* ====================================================================
     *  Keys
     * ==================================================================== */

    _wanted: function() {
        if (!this.target) return null;
        return this.stage.kind === "orders" ? (this.target[this.pos] || null) : this.target;
    },

    _key: function(ch) {
        const want = this._wanted();
        this.idleMs = 0;
        if (!want) { if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait'); return false; }
        const s = this.stage;
        this.keys += 1;

        if (ch !== want) {
            this.errors += 1;
            this.quick = 0;
            this._countMiss(want);
            KC.track.miss(want, ch);
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
            if (!this.ordering) this._rise(s.miss);
            this._render();
            // The fight waits while the player hears where the key is.
            if (this.state === "PLAYING" && !this.holdThen) this._sayWhere(want, ch);
            return false;
        }

        KC.track.hit(want, s.kind === "calls");
        this._endHold();
        this._stopLine();
        if (this.keyHelp || !this.orderTalk) this._vStop();  // with no key help, the rest of the order must still be heard
        if (s.kind === "orders") {
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('click');
            this.pos += 1;
            if (!this.ordering) this._cure(s.cureLetter);
            if (this.pos >= this.target.length) this._orderDone();
            else if (this.keyHelp) {
                const at = this.pos, word = this.target;
                this._soon(150, () => { if (this.target === word && this.pos === at) this._sayTarget(); });
            }
            this._render();
            return true;
        }

        this._splat(0);
        const fast = this.tries === 0 && this.callElapsed < this.callWindow * 0.4;
        this.quick = fast ? this.quick + 1 : 0;
        this.target = null;
        this.done += 1;
        this._cure(s.cure);
        if (s.kind === "duet" && this.quick >= this.QUICK_RUN && this.niceIndex < 2 && this.done < s.count) {
            this.quick = 0;
            this.niceIndex += 1;
            const id = "nice_" + this.niceIndex;
            this._hold(this._readMs(this._lineText(id)), () => this._next());
            this._sayLine(id);
        } else {
            this._soon(300, () => this._next());
        }
        this._render();
        return true;
    },

    _countMiss: function(ch) {
        if (ch && KC.mission.intercept._isSym(ch)) this.symMiss[ch] = (this.symMiss[ch] || 0) + 1;
    },

    _splat: function(pan) {
        KC.mission.intercept._sfx(Math.random() < 0.5 ? "ic_splat1" : "ic_splat2", this.VOL_SPLAT, pan);
    },

    /* ====================================================================
     *  Saying things
     * ==================================================================== */

    // Name and place of a key. `got`: what was typed instead, if anything.
    _where: function(ch, got) {
        const up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
        const s = KC.mission.intercept.sym(ch);
        if (s) {
            const pairs = ";:,<.>/?'\"-_=+[{]}";
            const i = pairs.indexOf(ch);
            const slip = got && i !== -1 && i % 2 === 0 && pairs[i + 1] === got;
            return `${up(s.name)}. ${slip ? "The same key, without Shift" : up(s.place)}.`;
        }
        if (/[0-9]/.test(ch)) return `${ch}, on the number row.`;
        if (/[A-Z]/.test(ch)) return `cap ${ch}. Hold ${KC.mission.shift.shiftFor(ch)}.`;
        return got === ch.toUpperCase() ? `Small ${ch.toUpperCase()}. No Shift.` : `${ch.toUpperCase()}.`;
    },

    // One key, as a clip and as text.
    _keyItem: function(ch) {
        const ic = KC.mission.intercept, v = this.cfg.voice, s = ic.sym(ch);
        if (s) return { clip: v === "belle" ? s.snu : s.am, text: s.name };
        if (/[A-Z]/.test(ch)) return { clip: v === "belle" ? `sb_cap_${ch.toLowerCase()}` : null, text: `cap ${ch}` };
        return { clip: ic._partIds(ch, v).id, text: ch.toUpperCase() };
    },

    // A whole order: words as words, the rest key by key. v3.152.1 (Brian):
    // "cap Go" when the word starts with a capital. Only Belle has the clip.
    _orderItems: function(t) {
        const ic = KC.mission.intercept, v = this.cfg.voice, out = [];
        ic._parts(t).forEach(p => {
            if (p.length === 1) { out.push(this._keyItem(p)); return; }
            const word = { clip: ic._partIds(p, v).id, text: p };
            if (/^[A-Z]/.test(p)) {
                out.push({ clip: v === "belle" ? "sb_cap" : null, text: "cap", gap: 0.02, join: true });
            }
            out.push(word);
        });
        return out;
    },

    _buffer: function(id) {
        if (!id || this.cfg.voice === "reader") return null;
        return KC.mission.intercept._buf[id] || KC.mission.shift._vbuf[id] || null;
    },

    _readMs: function(text) { return 500 + text.length * 60; },

    // Says what to type. The clock waits until it has been said; a right key
    // ends the wait. `whole`: the whole order again, not only the next key.
    _sayTarget: function(whole) {
        const want = this._wanted();
        if (!want || this.state !== "PLAYING") return;
        const k = this.stage.kind;
        if (k === "calls") { this._hold(this._voice([this._keyItem(want)]), null); return; }
        if (k === "duet") {
            const i = this.issued - 1;
            this._hold(this._voice([{ clip: "adv_reply_" + (i + 1), text: this.plan[i][0], gap: 0.12 }, this._keyItem(want)]), null);
            return;
        }
        if (this.ordering) {
            const step = GAME_DATA.advance_firing[this.orderIdx];
            if (!step.ck || (whole !== true && this.keyHelp)) { this._voice([this._keyItem(want)]); return; }
            const text = `Commander Keyboard types ${step.ck}. You type ${step.type}.`;
            this._vStop();
            this._say(text);
            this.orderTalk = true;
            this._hold(this._readMs(text), this.keyHelp ? () => this._sayTarget() : null);
            return;
        }
        if (!this.keyHelp) {                                 // the order once, and no key by key help
            const ms = this._voice(this._orderItems(this.target));
            this.orderTalk = true;
            this.orderEnds = Date.now() + ms;
            this._hold(ms, null);
            return;
        }
        if (this.pos > 0 && whole !== true) { this._voice([this._keyItem(want)]); return; }
        const items = this._orderItems(this.target);
        items[items.length - 1].gap = 0.35;
        this._hold(this._voice(items.concat(this._keyItem(want))), null);
    },

    _infText: function() { return `Upgrades ${Math.round(this.infection)} percent.`; },

    // Tab: where the next key is.
    _tabHelp: function() {
        this.idleMs = 0;
        const want = this._wanted();
        if (!want || this.holdThen) return;
        this._sayWhere(want);
    },

    // Where a key is. With key help off, an order this cuts short is said again.
    _sayWhere: function(want, got) {
        const cut = !this.keyHelp && this.orderTalk && !this.ordering && this.orderEnds > Date.now();
        this._hold(this._voice([{ text: this._where(want, got) }]), cut ? () => this._sayTarget(true) : null);
    },

    // Space: the upgrades, what is typed so far if key help is off, the target.
    _repeat: function() {
        this.idleMs = 0;
        if (this.holdThen) return;                           // already being said, or a warning is
        let h = this._infText();
        if (!this.keyHelp && this.stage.kind === "orders" && this.target && this.pos > 0) {
            h += ` You have typed ${this.target.slice(0, this.pos).split("").map(c => this._keyItem(c).text).join(", ")}.`;
        }
        this._vStop();
        this._say(h);
        this._hold(this._readMs(h), () => this._sayTarget(true));
    },

    // Plays items back to back, all as clips or all by the screen reader, and
    // returns how long that takes in ms.
    _voice: function(items) {
        this._vStop();
        this.orderTalk = false;
        const ctx = KC.mission.intercept._ctx();
        if (!ctx || !items.every(it => this._buffer(it.clip))) {
            const text = items.map(it => it.text + (it.join ? " " : ", ")).join("").replace(/[., ]+$/, "") + ".";
            this._say(text);
            const ms = this._readMs(text);
            this.voiceEnds = Date.now() + ms;
            return ms;
        }
        if (ctx.state === "suspended" && ctx.resume) ctx.resume();
        const t0 = ctx.currentTime;
        let t = t0 + 0.04;
        items.forEach(it => {
            const src = ctx.createBufferSource();
            src.buffer = this._buffer(it.clip);
            src.connect(ctx.destination);
            src.start(t);
            t += src.buffer.duration + (it.gap || 0.05);
            this._vSrc.push(src);
        });
        const ms = (t - t0) * 1000;
        this.voiceEnds = Date.now() + ms;
        return ms;
    },

    /* ====================================================================
     *  Sounds (Web Audio): the sales chime is the meter; the clacks are
     *  Commander Keyboard's old keys.
     * ==================================================================== */

    CHIME_GAIN: 0.03,

    _bubbles: function(dt) {
        this.nextBubble -= dt;
        if (this.nextBubble > 0) return;
        const w = this.infection / 100;
        this.nextBubble = this._lerp(3200, 520, Math.pow(w, 0.8));
        this._blip(0, w);
    },

    // One polite "ding dong", half as loud while something is being said.
    _blip: function(delay, w) {
        const ctx = KC.audio && KC.audio.ctx;
        if (!ctx || ctx.state === "suspended") return;
        const vol = this.CHIME_GAIN * (this.voiceEnds > Date.now() ? 0.5 : 1);
        const f = this._lerp(330, 880, w);
        this._tone(ctx, "sine", f * 1.25, ctx.currentTime + delay, 0.22, vol);
        this._tone(ctx, "sine", f, ctx.currentTime + delay + 0.13, 0.3, vol);
    },

    _tone: function(ctx, type, f, at, len, vol) {
        try {
            const osc = ctx.createOscillator(), g = ctx.createGain();
            osc.type = type;
            osc.frequency.value = f;
            g.gain.setValueAtTime(0.0001, at);
            g.gain.exponentialRampToValueAtTime(vol, at + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, at + len);
            osc.connect(g); g.connect(ctx.destination);
            osc.start(at); osc.stop(at + len + 0.02);
        } catch (err) { /* no sound */ }
    },

    // Two-finger typing. Returns how long to wait before speaking, in ms.
    _clacks: function(letters) {
        const n = Math.min(6, letters), ctx = KC.audio && KC.audio.ctx;
        if (ctx && ctx.state !== "suspended") {
            for (let i = 0; i < n; i++) this._tone(ctx, "square", 170 + Math.random() * 90, ctx.currentTime + i * 0.11 + Math.random() * 0.03, 0.03, this.VOL_CLACK);
        }
        return n * 110 + 150;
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
        const firstTime = this._getRecord().bridge_pass !== true;
        const ms = Date.now() - this.startTime;
        const hard = KC.bossOptions.pay(this.opt);           // each harder option pays its own extra
        const blocks = KC.economy.pay({
            id: this.id, name: "The Armada's Advance Guard", level: hard.names.length ? hard.names.join(" + ") : undefined, bonus: hard.extra, bonusLabel: hard.text, keys: this.keys, errors: this.errors,
            durationMs: ms, result: "cleared", firstClear: firstTime
        }).vouchers;
        this._recordWin();
        if (KC.hub && KC.hub.showVictory) KC.hub.showVictory("advance_guard");

        const secs = Math.round(ms / 1000);
        const mins = Math.floor(secs / 60), rest = secs % 60;
        const acc = this.keys ? Math.round(100 * Math.max(0, this.keys - this.errors) / this.keys) : 100;
        const b = this.outbreaks;
        const worst = Object.keys(this.symMiss).sort((x, y) => this.symMiss[y] - this.symMiss[x]).slice(0, 3).map(c => KC.mission.intercept.sym(c).name);
        this.resultLines = [
            "The Armada's Advance Guard: sent running",
            `Restarts: ${b} (stage 1: ${this.outByStage[0]}, stage 2: ${this.outByStage[1]}, stage 3: ${this.outByStage[2]})`,
            `Accuracy: ${acc}%`,
            `Highest upgrades: ${Math.round(this.highest)}%`,
            `Symbols missed most: ${worst.length ? worst.join(", ") : "none"}`,
            `Time: ${mins} ${mins === 1 ? "minute" : "minutes"} ${rest} ${rest === 1 ? "second" : "seconds"}`,
            firstTime ? "Bridge Pass: earned" : "Bridge Pass: already yours",
            `Earned ${blocks} store vouchers${hard.tail}${KC.economy.voucherNote()}`,
            KC.RESULTS_EXIT_LINE
        ];
        this.resultIndex = 0;
        this._renderResults();
        const bText = b === 0 ? "with no restarts" : `with ${b} ${b === 1 ? "restart" : "restarts"}`;
        const prize = firstTime ? "You earned the Bridge Pass and" : "You earned";
        this._say(`The Advance Guard is on the run, ${bText}. Accuracy ${acc} percent. ${prize} ${blocks} store vouchers${hard.tail}. Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
    },

    // mission_records["D04-ADVANCE"] = { talked: {orders}, bridge_pass, tries,
    // wins, best_restarts }. Crew Comms writes `talked` here too.
    _recordWin: function() {
        const rec = this._getRecord();
        rec.wins = (rec.wins || 0) + 1;
        rec.bridge_pass = true;
        rec.best_restarts = (typeof rec.best_restarts === "number") ? Math.min(rec.best_restarts, this.outbreaks) : this.outbreaks;
        this._saveRecord(rec);
    },

    /* ====================================================================
     *  Helpers
     * ==================================================================== */

    // Visual only: the target, where its key is, and the meter.
    _render: function() {
        if (!KC.els || !KC.els.displayText || !this.stage) return;
        const s = this.stage;
        const up = Math.round(this.infection);
        const filled = Math.round(up / 5);
        const want = (this.state === "PLAYING") ? this._wanted() : null;
        const key = want ? `${want}   ${this._where(want)}` : "";
        let body = "";
        if (this.state === "OUTBREAK") body = "SNIPPY IS OPTIMISED.\nTHE STAGE RESTARTS.";
        else if (s.kind === "calls") body = `TYPE: ${key || "..."}\nSHOTS: ${this.issued} / ${s.count}`;
        else if (s.kind === "duet") body = `COMMANDER KEYBOARD: ${this.issued ? this.plan[this.issued - 1][0] : "..."}\nYOU TYPE: ${key || "..."}\nTURNS: ${this.issued} / ${s.count}`;
        else {
            const step = this.ordering ? GAME_DATA.advance_firing[this.orderIdx] : null;
            body = (this.ordering ? `FIRING ORDER${step && step.ck ? "\nHE TYPES: " + step.ck : ""}\nYOU TYPE` : "ORDER") +
                `: ${this.target || "..."}\nTYPED: ${this.target ? this.target.slice(0, this.pos) : ""}_\nNEXT: ${key}\n` +
                (this.ordering ? "" : `ORDERS: ${this.done} / ${s.count}`);
        }
        KC.els.displayText.textContent =
            `THE ARMADA'S ADVANCE GUARD — STAGE ${s.id} OF 3: ${s.name.toUpperCase()}\n\n` +
            `UPGRADES [${"#".repeat(filled)}${"-".repeat(20 - filled)}] ${up}%${this.ordering ? " (holding still)" : ""}\nRESTARTS: ${this.outbreaks}\n\n${body}${this.capsPaused ? "\n\nCAPS LOCK IS ON: fight paused" : ""}\n\n` +
            `[Space or Up Arrow: repeat and upgrades. Tab: where the key is. Esc: leave]`;
    },

    _lineText: function(id) {
        const l = GAME_DATA.advance_lines[id];
        return l ? `${l[0]}: ${l[1]}` : "";
    },

    // One voice line: the clip adv_<id> if present, else the screen reader.
    _playLine: function(id, tok, done) {
        const key = "adv_" + id;
        const text = this._lineText(id);
        const cb = () => { if (this.dictationId === tok) done(); };   // S2
        if (this._hasSfx(key) && KC.audio.playAudio) { KC.audio.playAudio(key, text, cb); return; }
        this._say(text);
        this.timeouts.push(setTimeout(cb, 1000 + text.length * 55));
    },

    // A line said during play. The caller holds the fight first; with a clip,
    // the hold lasts exactly as long as the clip.
    _sayLine: function(id) {
        const key = "adv_" + id;
        if (!this._hasSfx(key) || !KC.audio.playAudio) { this._say(this._lineText(id)); return; }
        const n = this.lineSeq = (this.lineSeq || 0) + 1;
        this.lineOn = true;
        if (this.holdMs > 0) this.holdMs = 12000;            // longer than any of them
        KC.audio.playAudio(key, this._lineText(id), () => {
            if (this.lineSeq !== n || !this.lineOn) return;  // a right key ended it
            this.lineOn = false;
            if (this.holdMs > 0) this.holdMs = 100;
        });
    }
});

/* =========================================================================
 *  4. SETUP SCREEN — KC.hub (status ADVANCE_SETUP)
 *  Same shape as The Virus's: How to play, Talk to Snippy (the talking
 *  task), the boss, Start mission.
 * ========================================================================= */
if (KC.hub) Object.assign(KC.hub, {
    advanceIndex:  0,
    advanceCursor: 0,          // 0 = How to play, 1..n = a row, n+1 = Start mission
    advanceRows:   ["talk", "boss", "voice", "speed", "keyhelp", "chance"],   // the last four are options (v3.159.0)
    advanceIntroId: "D04-ADVANCE",
    advanceIntroSrc: "audio/intros/advance.mp3",   // v3.154.0: Amelia (script: advanceIntroText)
    advanceIntroText: "The Armada's Advance Guard, the Tactical Deck boss. The Chrome Armada's first ships are here, and they are selling smart upgrades that switch the crew off. Talk to Snippy first. Then fight in three stages. Warning shots: type each symbol as it is called. Side by side: Commander Keyboard types a word and you add the symbol. The laminated cannon: type short orders, and then the order to fire. The upgrades rise on their own, and every right key brings them down. You hear them as a polite sales chime: the faster it rings, the worse it is. At 100 percent Snippy is optimised, and only that stage starts again. Space repeats, and Tab tells you where the key is. Win for the Bridge Pass.",

    enterAdvanceSetup: function(replay = false) {
        KC.state.status = "ADVANCE_SETUP";
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle("spacebattle");
        if (KC.input && KC.input.flush) KC.input.flush();
        this.advanceIndex = this.advanceTalked() ? 1 : 0;
        this.advanceCursor = this.advanceIndex + 1;
        this.renderAdvanceSetup(true, replay === true);
    },

    advanceRecord: function() {
        const p = KC.state.profile;
        return (p && p.mission_records && p.mission_records["D04-ADVANCE"]) || {};
    },

    advanceTalked: function() {
        const rec = this.advanceRecord();
        return !!(rec.talked && rec.talked.orders === true);
    },

    advanceTalkNeeded: function() { return !this.advanceTalked() && !this.noGates(); },

    advanceRowText: function(row, spoken) {
        if (KC.bossOptions.find("advance", row)) return KC.bossOptions.rowText("advance", row, spoken);
        if (row === "talk") return `Talk to Snippy: ${this.advanceTalked() ? "talked" : "not talked yet"}`;
        if (this.advanceTalkNeeded()) return "The Advance Guard: locked, talk to Snippy first";
        if (!this.bossOpen(4)) return "The Advance Guard: " + this.bossLockText(4);
        return this.advanceRecord().bridge_pass === true ? "The Advance Guard: Bridge Pass earned" : "The Advance Guard: the boss";
    },

    renderAdvanceSetup: function(isEntering = false, skipIntro = false) {
        const rows = this.advanceRows;
        const n = rows.length;
        const total = n + 2;
        this.advanceCursor = ((this.advanceCursor % total) + total) % total;
        const onHowto = (this.advanceCursor === 0);
        const onStart = (this.advanceCursor === n + 1);
        // An option row keeps the talk or the fight chosen for Start mission.
        if (!onHowto && !onStart && !KC.bossOptions.find("advance", rows[this.advanceCursor - 1])) this.advanceIndex = this.advanceCursor - 1;
        const onTalk = rows[this.advanceIndex] === "talk";
        let startDetail = onTalk ? "talk to Snippy" : "The Advance Guard";
        if (!onTalk && (this.advanceTalkNeeded() || !this.bossOpen(4))) startDetail += ", locked";

        let content = "THE ARMADA'S ADVANCE GUARD — TACTICAL DECK BOSS\n\n";
        content += "Commander Keyboard types the words. You type the symbols.\n\n";
        content += `${onHowto ? "> " : "  "}${KC.setupHelp.HOWTO_ROW}\n`;
        rows.forEach((row, i) => {
            const mark = (i + 1 === this.advanceCursor) ? "> " : ((onStart || onHowto) && i === this.advanceIndex ? "* " : "  ");
            content += `${mark}${this.advanceRowText(row)}\n`;
        });
        content += `${onStart ? "> " : "  "}${this.startRowLabel(startDetail)}\n`;
        content += "\n[Up/Down to choose, Left/Right to change an option, Enter to begin, Escape to return to the deck hub]";
        KC.els.displayText.textContent = content;

        const row = onStart
            ? this.startRowSpeech(startDetail, total, total)
            : `${onHowto ? KC.setupHelp.HOWTO_ROW : this.advanceRowText(rows[this.advanceCursor - 1], true)}, row ${this.advanceCursor + 1} of ${total}.`;
        const lead = isEntering ? `The Advance Guard setup. Use the arrow keys to choose, Enter to begin. Press X to hear the mission instructions. Escape goes back to the deck hub. ${KC.setupHelp.HOWTO_NEW} ` : "";
        const off = (KC.state.profile && KC.state.profile.disabled_intros) || {};
        const wantIntro = isEntering && !skipIntro && off[this.advanceIntroId] !== true;
        if (wantIntro && this.advanceIntroSrc && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(this.advanceIntroSrc, (prefix) => {
                KC.core.announce(prefix ? `${prefix} ${lead}${row}` : `${lead}${row}`);
            });
            return;
        }
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        KC.mission.advance._say(`${wantIntro ? this.advanceIntroText + " " : ""}${lead}${row}`);
    },

    adjustAdvanceSetup: function(dir) {
        this.advanceCursor += dir;
        this.renderAdvanceSetup(false);
    },

    // Left/Right on an option row change it; everywhere else they move.
    changeAdvanceSetup: function(dir) {
        const row = this.advanceRows[this.advanceCursor - 1];
        if (!KC.bossOptions.find("advance", row)) { this.adjustAdvanceSetup(dir); return; }
        KC.bossOptions.change("advance", row, dir);
        this.renderAdvanceSetup(false);
    },

    selectAdvanceSetup: function() {
        if (KC.bossOptions.find("advance", this.advanceRows[this.advanceCursor - 1])) { this.changeAdvanceSetup(1); return; }
        if (this.advanceCursor === 0) {
            KC.setupHelp.openGuide("THE ARMADA'S ADVANCE GUARD", KC.setupHelp.howto.advance, () => this.renderAdvanceSetup(false));
            return;
        }
        const talk = this.advanceRows[this.advanceIndex] === "talk";
        if (!talk && !this.advanceTalkNeeded() && !this.bossOpen(4)) { KC.gates.unlockFromSetup(4); return; }
        if (!talk && this.advanceTalkNeeded()) {
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
            KC.mission.advance._say("Locked. Talk to Snippy first.");
            return;
        }
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = talk ? KC.handlers.comms : KC.handlers.advance;
        if (KC.input && KC.input.flush) KC.input.flush();
        if (talk) {
            KC.mission.comms.init({ conversation: "orders" });
            KC.mission.comms.start();
        } else {
            KC.mission.advance.init();
            KC.mission.advance.start();
        }
    }
});
