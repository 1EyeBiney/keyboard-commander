/* mission_final.js - v0.1.0 (game v3.158.0)
 *
 * "The Final Exam" — the Bridge Deck (Deck 5) boss, and the end of the Chrome
 * Armada story. Winning gives the title Keyboard Commander. Plan:
 * docs/missions/the_final_exam_plan.md (Brian approved 2026-12-19).
 *
 * Story  : the Armada's "final suggestion" is to switch off the crew. It
 *          switches the ship off deck by deck; only the Captain's Chair can
 *          command every deck, so the player sits in it, sign and all.
 *          Commander Keyboard stands beside it and calls what is coming.
 * Gate   : a real Typing Certification pass (25 words per minute, 85 percent,
 *          Level 2 or 3): KC.hub.typingPassed(). No bribe, no talking task.
 * Meter  : Shutdown, 0 to 100 (kept in `infection`). Heard as light switches
 *          clicking off: slow is good, fast is bad. Snippy warns at 75. At
 *          100 the crew goes silent and Commander Keyboard reboots them.
 * Stages : 1 Deck by Deck         — five short waves, one per deck, each with
 *                                   that deck's keys and style. A shutdown
 *                                   restarts only the deck you were on.
 *          2 The Whole Fleet      — 18 ships, one at a time (Brian found two
 *                                   at once confusing in Interception), each
 *                                   with any kind of key. Restarts the stage.
 *          3 The Final Suggestion — nine reasons, nine whole-line answers. A
 *                                   shutdown goes back to the line you were
 *                                   on. Then "No.", the ship's name and Enter,
 *                                   while the meter holds still.
 * Slips  : in whole lines a slip never stops a fluent typist: the game finds
 *          the place again (_resync), and one slip counts once. Elsewhere, the
 *          keys already on their way after a miss (BURST_MS) are ignored.
 * Clock  : never runs while a target is being said, or between targets.
 * Audio  : every line has a clip key fin_<line id>; until a clip is in
 *          audio_bank the screen reader reads it. Letters, capitals, numbers,
 *          symbols and names are the existing clips, in Interception's Target
 *          voice.
 *
 * KC.mission.finalexam inherits from KC.mission.advance (which inherits from
 * KC.mission.virus); both must load first.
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

// One entry per stretch of the fight; `stage` is the stage it belongs to.
// Tuning is checked with: node tools/final_sim.js. Rates are percent a second.
GAME_DATA.final_stages = [
    { stage: 1, deck: 1, kind: "items", name: "Garbage Deck", count: 8, start: 35,
      riseStart: 2.0, riseEnd: 2.6, windowStart: 4200, windowEnd: 3000, cure: 6, miss: 7, timeout: 11 },
    { stage: 1, deck: 2, kind: "queue", name: "Crew Quarters Deck", count: 8, start: 35,
      riseStart: 1.6, riseEnd: 2.2, perQueued: 0.8, dropStart: 2300, dropEnd: 1800, cure: 5, miss: 7 },
    { stage: 1, deck: 3, kind: "items", name: "Engineering Deck", count: 6, start: 35,
      riseStart: 2.0, riseEnd: 2.4, windowStart: 4400, windowEnd: 3600, cure: 6, cureLetter: 2.5, cureDone: 6, miss: 7, timeout: 11 },
    { stage: 1, deck: 4, kind: "items", name: "Medbay Deck", count: 4, start: 35,
      riseStart: 2.2, riseEnd: 2.7, cureLetter: 2.0, cureDone: 6, miss: 6 },
    { stage: 1, deck: 5, kind: "items", name: "Tactical Deck", count: 6, start: 35,
      riseStart: 1.8, riseEnd: 2.4, windowStart: 5000, windowEnd: 4000, cure: 7, miss: 6, timeout: 10 },
    { stage: 2, kind: "fleet", name: "The Whole Fleet", count: 18, start: 35,
      riseStart: 2.2, riseEnd: 3.4, windowStart: 4800, windowEnd: 3500, cure: 6, miss: 7, timeout: 11 },
    { stage: 3, kind: "lines", name: "The Final Suggestion", count: 9, start: 35,
      riseStart: 1.7, riseEnd: 2.4, cureLetter: 1.1, cureDone: 9, miss: 3.3 }
];

GAME_DATA.final_rows = { home: "asdfghjkl", top: "qwertyuiop", bottom: "zxcvbnm" };
GAME_DATA.final_fingers = {
    "left little": "qaz", "left ring": "wsx", "left middle": "edc", "left index": "rfvtgb",
    "right index": "yhnujm", "right middle": "ik", "right ring": "ol", "right little": "p"
};
GAME_DATA.final_groups = [5, 4, 4, 5];       // stage 2: ships after each of Commander Keyboard's calls

// Stage 3: the crew's answers, in the order of the pitch_ lines. Between them
// they use every letter.
GAME_DATA.final_answers = [
    "Lamination is not a crime.",
    "Jazz hands are vital!",
    "Deiter suspects you, too.",
    "Be quiet near the fluffball.",
    "Have you tried rebooting?",
    "Belle knows an ox from a fox.",
    "Snippy is a tactical vessel!",
    "Amelia taught me to type.",
    "He gave this ship 50 years."
];
GAME_DATA.final_no = "No.";
GAME_DATA.final_sign = "The Final Suggestion";

// Voice lines: [speaker, text]. Clip key = "fin_" + id.
GAME_DATA.final_lines = {
    // Taking the chair. One of the Captain's three excuses, picked at random.
    chair_1:   ["Snippy", "Red alert. The whole Chrome Armada is here. Somebody must sit in the Captain's Chair. It is the only place that commands every deck at once."],
    chair_cap_1: ["The Captain", "This is the Captain. I'd do it myself, but I'm letting my knuckles air-dry. Cadet, take the chair. That's an order."],
    chair_cap_2: ["The Captain", "This is the Captain. I'd do it myself, but my keyboard is Bluetoothed to the toaster, and the toaster won't let go. Cadet, take the chair. That's an order."],
    chair_cap_3: ["The Captain", "This is the Captain. I'd do it myself, but my fingers are in a software update. Cadet, take the chair. That's an order."],
    chair_2:   ["Junie", "Nobody sits in that chair! I laminated a sign! It says DO NOT SIT!"],
    chair_3:   ["Deiter", "You have the right to remain seated. Anything you type can and will be filed."],
    chair_4:   ["Commander Keyboard", "Fifty years, and they never once let me sit in it. Go on, Cadet. I'll stand right here and tell you what's coming."],
    chair_5:   ["Snippy", "I can grant one emergency exception, but it needs a stamp. Type Sit, with a capital S. Hold Right Shift for the S."],
    chair_6:   ["Snippy", "Stamped. One emergency sit. Please do not enjoy it."],

    stage1:    ["Snippy", "Stage one. Deck by deck. They are switching us off from the bottom up. Win back each deck, with the keys you learned there."],
    stage1_in: ["The Armada", "Hello again! We have brought several thousand colleagues. Your ship will now be switched off, one deck at a time."],
    deck_1:    ["Commander Keyboard", "Garbage Deck first. Home row, Cadet. One letter at a time."],
    deck_2:    ["Commander Keyboard", "Crew Quarters. Top row. The letters pile up, so always type the oldest one."],
    deck_3:    ["Commander Keyboard", "Engineering. Bottom row, and then a code. Six numbers. Don't ask me what they are."],
    deck_4:    ["Commander Keyboard", "Medbay. Patients' names, with capitals. Mind your Shift."],
    deck_5:    ["Commander Keyboard", "Tactical. Symbols. My Shift finger wishes you luck."],
    lit_1:     ["Belle", "The Garbage Deck is back! I never thought I'd be so happy to smell it."],
    lit_2:     ["Jerry", "Crew Quarters is back, and so is my playlist!"],
    lit_3:     ["V-Ger", "Engineering is online. Fluffernaut shrieked, but with joy."],
    lit_4:     ["Doctor Didja", "Medbay is back on! And nobody rebooted it. I am trying to be fine with that."],
    lit_5:     ["Snippy", "Tactical is back, and the noodle cannons are warm. That is all five decks."],

    stage2:    ["Snippy", "Stage two. The whole fleet. One ship at a time, and each one needs one key. It can be a letter, a capital, a number or a symbol. Type it before the ship docks."],
    stage2_in: ["The Armada", "Your call is important to us. You are number one in the queue. You are the only one in the queue."],
    group_1:   ["Commander Keyboard", "Letters and numbers, Cadet. Lots of them."],
    group_2:   ["Commander Keyboard", "Here come the capitals. Shift, Cadet!"],
    group_3:   ["Commander Keyboard", "Symbols! I can't look."],
    group_4:   ["Commander Keyboard", "Everything at once! I've got no advice. Just type!"],
    cut_1:     ["Deiter", "This is highly suspicious. I have a theory about who"],
    cut_2:     ["Jerry", "Morale is still great, everybody! Let's all do a little"],
    cut_3:     ["Snippy", "They cannot switch me off. I am a twelve-thruster"],
    cleared2:  ["Snippy", "The fleet has stopped. Nobody has ever made them stop. They would like to talk."],

    stage3:    ["Snippy", "Stage three. The Final Suggestion. The Armada gives a reason to switch off each of us, and you type our answer. The whole line, as in Commander Keyboard's test. No need to press Enter."],
    stage3_ck: ["Commander Keyboard", "If you slip, keep typing. A good typist never stops to stare at a mistake. I should know. I've never made one."],
    pitch_1:   ["The Armada", "We suggest switching off your navigator. Reason: too much laminating."],
    pitch_2:   ["The Armada", "We suggest switching off your morale officer. Reason: too loud."],
    pitch_3:   ["The Armada", "We suggest switching off your head of security. Reason: suspects everybody."],
    pitch_4:   ["The Armada", "We suggest switching off your science officer. Reason: keeps a pet that screams."],
    pitch_5:   ["The Armada", "We suggest switching off your doctor. Reason: only has one idea."],
    pitch_6:   ["The Armada", "We suggest switching off your archivist. Reason: spends all day with animals."],
    pitch_7:   ["The Armada", "We suggest switching off your ship. Reason: thinks it is a warship."],
    pitch_8:   ["The Armada", "We suggest switching off your instructor. Reason: far too cheerful."],
    pitch_9:   ["The Armada", "We suggest switching off your typist. Reason: fifty years out of date."],
    after_7:   ["Snippy", "You typed it. Tactical vessel. I am saving that file forever."],
    after_9:   ["Commander Keyboard", "Hm. I've got something in my eye. Lint, probably."],

    final_in:  ["The Armada", "This is our final suggestion. Switch off the crew. To accept, type Yes."],
    final_sn:  ["Snippy", "Everybody is looking at you, Cadet. Type No, with a capital N and a period. Very firmly."],
    yes:       ["Snippy", "Not yes! They mean us! Type No, Cadet. Capital N, and a period."],
    sign_1:    ["Snippy", "Now sign it with the ship's name. The Final Suggestion. A capital on each word. Those are the rules."],
    sign_2:    ["Commander Keyboard", "I'll get it. I've signed for this ship for fifty years."],
    sign_3:    ["Commander Keyboard", "No. Hm. I'm putting my keyboard down. This one's yours, Cadet."],
    send_1:    ["Snippy", "Signed. And, nothing. They are still here."],
    send_2:    ["Commander Keyboard", "You have to press Enter, Cadet. Fifty years, and they always forget Enter."],

    warn_1:    ["Snippy", "Shutdown at seventy five percent! My lights are going out!"],
    warn_2:    ["Snippy", "I am losing lights, Cadet. Also toilets."],
    warn_3:    ["Snippy", "Shutdown critical. I can feel myself turning into a brochure."],
    out_1:     ["Commander Keyboard", "They can't switch me off. I'm not a smart device. Now, what does Didja always say? Turn it off and on again."],
    out_2:     ["Commander Keyboard", "Everybody's asleep again. Rebooting the lot of them. Where's that button? Ah."],
    out_3:     ["Commander Keyboard", "It's very quiet. I could get used to it. No. Reboot."],
    out_dr_1:  ["Doctor Didja", "It worked! The reboot worked! I have waited my whole career for this!"],
    out_dr_2:  ["Doctor Didja", "Rebooted! Again! I am a genius!"],
    out_dr_3:  ["Doctor Didja", "Another successful reboot. I am writing a paper."],

    win_in:    ["The Armada", "Thank you. Your answer has been accepted. We are now switching ourselves off. Please enjoy one free upgrade, sent to your Archive. Goodbye."],
    win_sn:    ["Snippy", "They have switched themselves off. The whole Armada. It was the only suggestion left."],
    win_ck:    ["Commander Keyboard", "Well. I'm Commander Keyboard. Turn that around, and it's yours. Keyboard Commander. Don't let it go to your head. I'm retiring to the Earth Archive, for some peace and quiet."],
    win_am:    ["Amelia", "I knew it from your very first F and J. Congratulations, Keyboard Commander!"],
    win:       ["Junie", "Wonderful. We are all very proud. Now please get out of the chair."]
};

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.finalexam
 *  In whole lines the right keys reach the field, so the screen reader echoes
 *  them as the player has it set. Every other key is prevented.
 * ========================================================================= */
KC.handlers.finalexam = {

    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (ABSOLUTE first gate) --------------------
        if (e.repeat) { if (e.key === "Tab" || (typeof e.key === "string" && e.key.length === 1)) e.preventDefault(); return; }

        const m = KC.mission.finalexam;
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

        const line = m._isLine();
        if (e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey) || (e.key === " " && !line)) { e.preventDefault(); m._repeat(); return; }
        if (e.key === "Tab") { e.preventDefault(); m._tabHelp(); return; }
        if (e.key === "Enter") { e.preventDefault(); m._enter(); return; }
        if (e.key === "Backspace") { e.preventDefault(); return; }
        if (typeof e.key !== "string" || e.key.length !== 1) return;
        if ((e.ctrlKey || e.metaKey) && !e.altKey) return;   // a browser or screen reader command
        if (caps) { e.preventDefault(); m._setCaps(true); return; }
        if (line && e.key === "/") { e.preventDefault(); m._slashHelp(); return; }
        const right = m._key(e.key);
        if (!(right && line)) e.preventDefault();
    },

    endMission: function() {
        KC.mission.finalexam.exitToHub();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.finalexam
 * ========================================================================= */
KC.mission.finalexam = Object.assign(Object.create(KC.mission.advance), {
    id: "D05-FINAL",

    /* -------- runtime fields (the rest come from advance and virus) -------- */
    isActive:  false,
    state:     "IDLE",       // IDLE | BRIEFING | PLAYING | READY | OUTBREAK | CLEARED | COMPLETE | EXITING
    timeouts:  [],
    missMap:   {},           // key -> misses and timeouts
    chairOn:   false,        // the opening scene is playing: no run to save
    winning:   false,        // the Armada is beaten: Escape shows the results
    waitEnter: false,        // the answer is signed and waits for Enter
    skipWait:  false,        // Enter may end this wait (the Armada's reasons)
    lastMiss:  0,
    missRun:   0,            // misses on the key wanted now
    recent:    "",           // keys typed in a line since a slip
    dropped:   "",           // a letter the player left out, if it was the last key
    lineChars: 0,
    lineMs:    0,
    lineStart: 0,

    BURST_MS: 700,
    LAST_KEY_IDLE_MS: 3500,

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    init: function(params) {
        this.stop();                                         // S3
        this.cfg = { voice: (KC.hub && KC.hub.icSettings) ? KC.hub.icSettings().voice : "belle" };
        this.opt = KC.bossOptions.all("finalexam");
        this.hints      = this.opt.hints.id === "on";
        this.sceneOnly  = !!(params && params.scene === true);
        this.isActive   = true;
        this.stageIdx   = 0;
        this.stage      = null;
        this.target     = null;
        this.queue      = [];
        this.infection  = 0;
        this.highest    = 0;
        this.outbreaks  = 0;
        this.outByStage = [0, 0, 0];
        this.warnIndex  = 0;
        this.outIndex   = 0;
        this.cutIndex   = 0;
        this.keys       = 0;
        this.errors     = 0;
        this.missMap    = {};
        this.lineChars  = 0;
        this.lineMs     = 0;
        this.lineStart  = 0;
        this.chairOn    = false;
        this.winning    = false;
        this.waitEnter  = false;
        this.skipWait   = false;
        this.ordering   = false;
        this.capsPaused = false;
        this.resultLines = null;
        this.startTime  = Date.now();
        this.state      = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = "The Final Exam";
    },

    start: function() {
        if (!this.isActive) return;
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle("spacebattle");
        this._preload();
        if (this.sceneOnly || this._getRecord().chair_seen !== true) this._startChair();
        else this._startFight();
    },

    _startFight: function() {
        this.chairOn   = false;
        this.ordering  = false;
        this.startTime = Date.now();
        this.keys = 0; this.errors = 0; this.missMap = {};
        this._countTry();
        this._startStage(0, false);
    },

    replayFromResults: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush)           KC.input.flush();
        if (KC.hub && KC.hub.enterFinalSetup)     KC.hub.enterFinalSetup(true);
    },

    // Every letter, digit and symbol in the chosen voice, and Shift Change's
    // capitals and names.
    _preload: function() {
        const ic = KC.mission.intercept;
        ic.preload();
        if (!ic._ctx() || typeof fetch !== "function" || this.cfg.voice === "reader") return;
        KC.mission.shift.preloadVoices();
        "abcdefghijklmnopqrstuvwxyz0123456789".split("").forEach(ch => {
            const c = ic._partIds(ch, this.cfg.voice);
            this._loadClip(c.id, c.path);
        });
        this._answerIds().forEach(id => { if (this._hasSfx(id)) this._loadClip(id, GAME_DATA.audio_bank[id]); });
    },

    // Clip keys for the typed answers, once they are recorded.
    _answerIds: function() {
        return GAME_DATA.final_answers.map((t, i) => "fin_answer_" + (i + 1)).concat("fin_answer_no", "fin_answer_sign");
    },

    /* ====================================================================
     *  Taking the chair
     * ==================================================================== */

    // Lines one at a time, so Enter skips one line and not the whole scene.
    _lines: function(ids, then) {
        const step = (i) => {
            if (i >= ids.length) { then(); return; }
            this._brief([ids[i]], () => step(i + 1));
        };
        step(0);
    },

    _startChair: function() {
        this.chairOn  = true;
        this.ordering = true;                                // no meter
        this.stage    = { stage: 0, kind: "lines", name: "Taking the chair", count: 1, start: 0 };
        this.infection = 0;
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();
        const excuse = "chair_cap_" + (1 + Math.floor(Math.random() * 3));
        this._lines(["chair_1", excuse, "chair_2", "chair_3", "chair_4", "chair_5"], () => this._ask("Sit", () => {
            this._lines(["chair_6"], () => {
                const rec = this._getRecord();
                rec.chair_seen = true;
                this._saveRecord(rec);
                if (this.sceneOnly) this.replayFromResults(); else this._startFight();
            });
        }));
    },

    // A target outside the waves: no meter, no clock. `then` runs when typed.
    _ask: function(text, then) {
        this._newToken();
        this._clearTyped();
        this._endHold();
        this._resumeTick();
        this.askThen = then;
        this._setTarget(text);
        this._render();
        this._sayTarget(true);
    },

    _setTarget: function(t) {
        this.target = t;
        this.pos = 0;
        this.idleMs = 0;
        this.callElapsed = 0;
        this.missRun = 0;
        this.lastMiss = 0;
        this.recent = "";
        this.dropped = "";
        this.lineStart = 0;
    },

    // A whole line: Space is a key, Slash spells, and slips do not stop you.
    _isLine: function() {
        return !!this.target && this.stage.kind === "lines" && this.target.length > 5;
    },

    /* ====================================================================
     *  Stages
     * ==================================================================== */

    _startStage: function(idx, isRetry) {
        const all = GAME_DATA.final_stages;
        if (idx < 0 || idx >= all.length) { this._win(); return; }   // S1
        const s = all[idx];
        // Stage 3 goes on from the line the player was on.
        const from = (isRetry && s.kind === "lines" && this.stage === s) ? this.done : 0;
        this.stageIdx  = idx;
        this.stage     = s;
        this.done      = from;
        this.issued    = from;
        this.queue     = [];
        this.dropAcc   = 0;
        this.ordering  = false;
        this.waitEnter = false;
        this.skipWait  = false;
        this._setTarget(null);
        this._endHold();
        this.infection = s.start;
        this.warned    = false;
        this.plan      = this._makePlan(s);
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();
        let ids;
        if (s.kind === "items" || s.kind === "queue") ids = (s.deck === 1 && !isRetry ? ["stage1_in", "stage1"] : []).concat(isRetry ? [] : ["deck_" + s.deck]);
        else if (s.kind === "fleet") ids = isRetry ? [] : ["stage2", "stage2_in"];
        else ids = isRetry ? [] : ["stage3", "stage3_ck"];
        if (ids.length) this._brief(ids, () => this._go()); else this._go();
    },

    _some: function(str, n) { return this._shuffle(str.split("")).slice(0, n); },

    _makePlan: function(s) {
        const rows = GAME_DATA.final_rows, sy = GAME_DATA.advance_symbols;
        const digits = (n) => this._some("0123456789", n);
        if (s.kind === "lines") return GAME_DATA.final_answers;
        if (s.kind === "fleet") {
            const abc = rows.home + rows.top + rows.bottom, g = GAME_DATA.final_groups;
            const caps = this._capitals(g[1] + 1), syms = this._shuffle(sy.plain.concat(sy.shifted));
            const low = this._some(abc, 3), dig = digits(4);
            return this._shuffle(low.slice(0, 2).concat(dig.slice(0, 3)))
                .concat(caps.slice(0, g[1]), syms.slice(0, g[2]),
                        this._shuffle([low[2], dig[3], caps[g[1]], syms[g[2]], syms[g[2] + 1]]));
        }
        if (s.deck === 1) return this._some(rows.home, s.count);
        if (s.deck === 2) return this._some(rows.top, s.count);
        if (s.deck === 3) return this._some(rows.bottom, s.count - 1).concat(digits(6).join(""));
        if (s.deck === 4) {
            const d = GAME_DATA.shift;
            return this._shuffle(d.nightShift.concat(d.cows, d.chickens).filter(x => x.length >= 3 && x.length <= 5)).slice(0, s.count);
        }
        return this._shuffle(this._shuffle(sy.shifted).slice(0, 4).concat(this._shuffle(sy.plain).slice(0, s.count - 4)));
    },

    _go: function() {
        const tok = this._newToken();
        this.state = "READY";                                // keys ignored for a moment
        this._say(`${this.stage.name}. Go!`);
        KC.mission.intercept._sfx("ic_arm", 0.10);
        this.timeouts.push(setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._resumeTick();
            if (this.stage.kind === "queue") this._drop(); else this._next();
        }, 1700));
    },

    // Frozen while the game is not in ACTIVE_TYPING, with Caps Lock on, during
    // briefings, while anything is being said (a hold), and between targets.
    _tick: function() {
        const now = Date.now();
        const dt = Math.min(500, now - this.lastTick);
        this.lastTick = now;
        if (!this.isActive || this.state !== "PLAYING") return;
        if (!KC.state || KC.state.status !== "ACTIVE_TYPING" || this.capsPaused) return;
        if (!this.ordering) this._bubbles(dt);

        if (this.holdMs > 0) {
            this.holdMs -= dt;
            if (this.holdMs > 0) return;
            const then = this.holdThen;
            this._endHold();
            this.skipWait = false;
            if (then) then();
            return;
        }
        const s = this.stage;
        if (!this.ordering && this._wanted()) {
            let rate = this._lerp(s.riseStart, s.riseEnd, this._progress());
            if (s.kind === "queue") rate += s.perQueued * this.queue.length;
            this._rise(this.opt.speed.rise * rate * dt / 1000);
            if (this.state !== "PLAYING" || this.holdMs > 0) return;   // shut down, or a warning
        }
        if (s.kind === "queue" && this.issued < s.count) {
            this.dropAcc += dt;
            if (this.dropAcc >= this.opt.speed.window * this._lerp(s.dropStart, s.dropEnd, this.issued / s.count)) { this.dropAcc = 0; this._drop(); }
        }
        if (this._timed()) {
            this.callElapsed += dt;
            if (this.callElapsed >= this.callWindow) this._callTimeout();
        } else {
            this.idleMs += dt;                               // idle prompt: the target again
            const last = this._isLine() && this.pos === this.target.length - 1;
            if (this.idleMs >= (last ? this.LAST_KEY_IDLE_MS : this.IDLE_MS)) {
                this.idleMs = 0;
                if (this.waitEnter) this._say("Press Enter to send it.");
                else this._sayTarget();
            }
        }
        this._render();
    },

    // One key against the clock: the single keys of stages 1 and 2.
    _timed: function() {
        return !!this.target && this.target.length === 1 && !this.ordering;
    },

    _drop: function() {
        const s = this.stage;
        if (this.state !== "PLAYING" || this.issued >= s.count) return;
        this.queue.push(this.plan[this.issued]);
        this.issued += 1;
        if (this.queue.length === 1) { this.idleMs = 0; this._sayTarget(); }
        this._render();
    },

    // The meter is full: the crew is switched off, and Commander Keyboard
    // reboots them.
    _outbreak: function() {
        const tok = this._newToken();
        const s = this.stage;
        this._vStop();
        this._endHold();
        this.skipWait = false;
        this._clearTyped();
        this.state = "OUTBREAK";
        this.outbreaks += 1;
        this.outByStage[s.stage - 1] += 1;
        this.target = null;
        this.queue = [];
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        for (let i = 0; i < 6; i++) this._blip(i * 0.12, 1);
        if (KC.audio && KC.audio.playSynth) KC.audio.playSynth(18);   // power down
        this._render();
        const back = this.opt.chance.id === "on" && this.stageIdx > 0;   // One chance
        const where = back ? "One chance is on, so you go back to the Garbage Deck."
            : s.stage === 1 ? `The ${s.name} starts again.`
            : s.stage === 2 ? "Stage 2 starts again." : "You go back to the line you were on.";
        const n = (this.outIndex % 3) + 1;
        this.outIndex += 1;
        const text = `Shutdown at 100 percent. The crew is switched off. ${where}`;
        this._say(text);
        this.timeouts.push(setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._lines(["out_" + n, "out_dr_" + n], () => this._startStage(back ? 0 : this.stageIdx, !back));
        }, this._readMs(text)));
    },

    _stageCleared: function() {
        const tok = this._newToken();
        const s = this.stage;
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
        this.timeouts.push(setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._brief([s.stage === 1 ? "lit_" + s.deck : "cleared2"], () => this._startStage(this.stageIdx + 1, false));
        }, 700));
    },

    _win: function() {
        this.winning = true;                                 // Escape from here on shows the results
        this.infection = 0;
        this._render();
        this._lines(["win_in", "win_sn", "win_ck", "win_am", "win"], () => this._finish());
    },

    /* ====================================================================
     *  The next target
     * ==================================================================== */

    _next: function() {
        if (this.state !== "PLAYING") return;
        const s = this.stage;
        this._clearTyped();
        this._setTarget(null);
        if (this.issued >= s.count) {
            if (s.kind === "lines") this._startAnswer(); else this._stageCleared();
            return;
        }
        const n = this.issued;
        const show = () => {
            this.issued = n + 1;
            this.callWindow = this.opt.speed.window * this._lerp(s.windowStart, s.windowEnd, n / Math.max(1, s.count - 1));
            if (s.kind === "fleet") KC.mission.intercept._sfx("ic_flyby" + (1 + n % 3), 0.12);
            this._setTarget(this.plan[n]);
            this._render();
            this._sayTarget(true);
        };
        // The Armada's reason, or Commander Keyboard's call, comes first.
        let id = s.kind === "lines" ? "pitch_" + (n + 1) : null;
        if (s.kind === "fleet") {
            let at = 0;
            GAME_DATA.final_groups.forEach((g, i) => { if (n === at) id = "group_" + (i + 1); at += g; });
        }
        if (id) this._wait(id, show); else show();
    },

    // A line during play. The fight waits for it, and Enter skips it.
    _wait: function(id, then) {
        this._render();
        this._hold(this._readMs(this._lineText(id)), then);
        this.skipWait = true;
        this._sayLine(id);
    },

    _enter: function() {
        if (this.waitEnter) { this._sent(); return; }
        if (!this.skipWait || this.holdMs <= 0) return;
        const then = this.holdThen;
        this.skipWait = false;
        this._endHold();
        this._stopLine();
        if (then) then();
    },

    // Too slow: the ship docks, or the letter is lost. The next one comes.
    _callTimeout: function() {
        const missed = this.target;
        this.errors += 1;
        this._countMiss(missed);
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
        this._setTarget(null);
        this.done += 1;
        const fleet = this.stage.kind === "fleet";
        const go = () => this._next();
        const then = (fleet && this.cutIndex < 3) ? () => { this.cutIndex += 1; this._wait("cut_" + this.cutIndex, go); } : go;
        this._rise(this.stage.timeout);
        if (this.state !== "PLAYING") return;                // shut down
        if (this.holdMs > 0) { this.holdThen = go; return; }   // a warning took the floor
        this._hold(this._voice([{ text: this.hints ? `Missed. ${this._where(missed)}` : "Missed" }]), then);
    },

    /* ====================================================================
     *  The last answer. The meter holds still.
     * ==================================================================== */

    _startAnswer: function() {
        this._vStop();
        this._endHold();
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("The final suggestion");
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this.target = null;
        this.ordering = true;
        this._render();
        this._lines(["final_in", "final_sn"], () => this._ask(GAME_DATA.final_no, () => {
            this._lines(["sign_1", "sign_2", "sign_3"], () => this._ask(GAME_DATA.final_sign, () => {
                this._lines(["send_1", "send_2"], () => {
                    this._newToken();
                    this._resumeTick();
                    this._setTarget(null);
                    this.waitEnter = true;
                    this._render();
                    this._say("Press Enter to send it.");
                });
            }));
        }));
    },

    _sent: function() {
        const tok = this._newToken();
        this.waitEnter = false;
        this.winning = true;
        this.state = "CLEARED";
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
        if (KC.audio && KC.audio.playSynth) KC.audio.playSynth(18);   // the fleet powers down
        for (let i = 0; i < 10; i++) this._blip(0.4 + i * 0.16, 1 - i / 10);
        this._render();
        this.timeouts.push(setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._win();
        }, 2400));
    },

    /* ====================================================================
     *  Keys. Returns true for a right key.
     * ==================================================================== */

    _wanted: function() {
        if (!this.stage) return null;
        if (this.stage.kind === "queue") return this.queue.length ? this.queue[0] : null;
        return this.target ? (this.target[this.pos] || null) : null;
    },

    _key: function(ch) {
        const want = this._wanted();
        this.idleMs = 0;
        if (!want) { if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait'); return false; }
        if (ch === want) { this.keys += 1; this._right(1); return true; }

        const line = this._isLine(), now = Date.now();
        if (this.ordering && this.target === GAME_DATA.final_no && this.pos === 0 && ch.toLowerCase() === "y") {
            this._vStop();
            this._hold(this._readMs(this._lineText("yes")), () => this._sayTarget(true));
            this._sayLine("yes");
            return false;
        }
        if (line) {
            if (this.dropped === ch) { this.dropped = ""; return false; }   // two letters swapped: one slip
            this.recent = (this.recent + ch).slice(-2);
            const on = this._resync(ch);
            if (on > 0) {
                if (this.missRun === 0) { this._miss(want, ch); if (this.state !== "PLAYING") return false; }
                this.keys += 1;
                const left = on === 2 ? want : "";
                this._right(on);
                this.dropped = left;
                return true;
            }
        }
        // Keys already on their way when the miss was heard.
        if (this.missRun > 0 && now - this.lastMiss < this.BURST_MS) return false;
        this._miss(want, ch);
        if (this.state !== "PLAYING") return false;
        if (this.hints && !this.holdThen && (!line || this.missRun > 1)) this._sayWhere(want, ch);
        return false;
    },

    // Where a fluent typist has got to after a slip: how many characters to
    // move on, or 0. One letter wrong or left out is found from the next key;
    // anything longer needs two keys that fit. In the ship's name a capital
    // cannot be skipped.
    _resync: function(ch) {
        const t = this.target, p = this.pos;
        const may = (k) => !(this.ordering && /[A-Z]/.test(t.slice(p, p + k)));
        if (t[p + 1] === ch && may(1)) return 2;
        if (this.missRun > 0 && this.recent.length === 2) {
            for (let k = 0; k <= 4; k++) if (t.slice(p + k, p + k + 2) === this.recent && may(k)) return k + 2;
        }
        return 0;
    },

    _miss: function(want) {
        this.keys += 1;
        this.errors += 1;
        this.missRun += 1;
        this.lastMiss = Date.now();
        this._countMiss(want);
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
        if (!this.ordering) this._rise(this.stage.miss);
        this._render();
    },

    _right: function(n) {
        const s = this.stage;
        const code = this._isCode();
        this._endHold();
        this._stopLine();
        if (!code) this._vStop();                            // a code can be typed while it is read
        this.missRun = 0;
        this.recent = "";
        this.dropped = "";
        if (s.kind === "queue") {
            this._splat(0);
            this.queue.shift();
            this.done += 1;
            this._cure(s.cure);
            this._render();
            if (this.done >= s.count) this._later(300, () => this._stageCleared());
            else if (this.queue.length) this._later(120, () => this._sayTarget());
            return;
        }
        if (this.target.length === 1) {
            this._splat(0);
            this._setTarget(null);
            this.done += 1;
            this._cure(s.cure);
            this._render();
            this._soon(400, () => this._next());
            return;
        }
        const line = this._isLine();
        if (line && this.pos === 0) this.lineStart = Date.now();
        if (!line && KC.audio && KC.audio.playSound) KC.audio.playSound('click');
        this.pos += n;
        if (!this.ordering) this._cure(s.cureLetter * n);
        this._render();
        if (this.pos >= this.target.length) { this._whole(); return; }
        if (line || code) return;
        const at = this.pos, word = this.target;             // names: the next letter
        this._soon(150, () => { if (this.target === word && this.pos === at) this._sayTarget(); });
    },

    // A name, a code or a line is complete.
    _whole: function() {
        const s = this.stage;
        this._vStop();
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
        if (this.ordering) {
            const then = this.askThen;
            this.askThen = null;
            this.target = null;
            this._render();
            this._soon(600, () => { if (then) then(); });
            return;
        }
        if (s.kind === "lines" && this.lineStart) {
            this.lineMs += Date.now() - this.lineStart;
            this.lineChars += this.target.length - 1;        // the clock starts at the first key
        }
        this._setTarget(null);
        this.done += 1;
        this._cure(s.cureDone);
        this._render();
        const after = "after_" + this.done;
        if (s.kind === "lines" && GAME_DATA.final_lines[after]) this._soon(600, () => this._wait(after, () => this._next()));
        else this._soon(600, () => this._next());
    },

    _isCode: function() { return !!this.target && /^[0-9]{6}$/.test(this.target); },

    _countMiss: function(ch) {
        if (ch) this.missMap[ch] = (this.missMap[ch] || 0) + 1;
    },

    /* ====================================================================
     *  Saying things
     * ==================================================================== */

    _where: function(ch, got) {
        if (ch === " ") return "Space.";
        if (/[a-z]/.test(ch) && got !== ch.toUpperCase()) {
            const row = Object.keys(GAME_DATA.final_rows).find(r => GAME_DATA.final_rows[r].includes(ch));
            const f = Object.keys(GAME_DATA.final_fingers).find(k => GAME_DATA.final_fingers[k].includes(ch));
            return `${ch.toUpperCase()}. ${row.charAt(0).toUpperCase() + row.slice(1)} row, ${f} finger.`;
        }
        return KC.mission.advance._where.call(this, ch, got);
    },

    _keyItem: function(ch) {
        return ch === " " ? { clip: null, text: "space" } : KC.mission.advance._keyItem.call(this, ch);
    },

    // A line as it is spoken: "cap" before a capital, marks by name.
    _lineSpeech: function(t) {
        return t.split(" ").filter(Boolean).map(w => {
            const m = /^([A-Za-z0-9]*)([^A-Za-z0-9]*)$/.exec(w);
            const marks = m[2].split("").map(c => KC.mission.intercept.sym(c).name).join(", ");
            return (/^[A-Z]/.test(m[1]) ? "cap " : "") + m[1] + (marks ? (m[1] ? ", " : "") + marks + "," : "");
        }).join(" ").replace(/,$/, "");
    },

    _wordStart: function() {
        return this.target.lastIndexOf(" ", Math.max(0, this.pos - 1)) + (this.pos > 0 ? 1 : 0);
    },

    // Screen reader text with no mark after it: "period." can be read twice.
    _read: function(text) {
        this._vStop();
        this._say(text);
        const ms = this._readMs(text);
        this.voiceEnds = Date.now() + ms;
        return ms;
    },

    // What to type. The clock waits until it has been said; a right key ends
    // the wait. `whole`: all of it again, not only what is left.
    _sayTarget: function(whole) {
        const want = this._wanted();
        if (!want || this.state !== "PLAYING") return;
        const t = this.target;
        if (this.stage.kind === "queue" || t.length === 1) { this._hold(this._voice([this._keyItem(want)]), null); return; }
        if (this._isCode()) {
            const items = t.slice(whole === true ? 0 : this.pos).split("").map(d => this._keyItem(d));
            const half = items.length - 3;
            items.forEach((it, i) => { it.gap = (i === half - 1) ? 0.6 : 0.2; });
            this._hold(this._voice(items), null);
            return;
        }
        if (this.stage.kind === "lines") {                   // an answer, "Sit", or the last answer
            const i = GAME_DATA.final_answers.indexOf(t);
            const clip = i !== -1 ? "fin_answer_" + (i + 1) : t === GAME_DATA.final_no ? "fin_answer_no" : t === GAME_DATA.final_sign ? "fin_answer_sign" : "";
            const all = whole === true || this.pos === 0;
            this._hold(all && this._buffer(clip) ? this._voice([{ clip: clip, text: t }])
                : this._read(this._lineSpeech(all ? t : t.slice(this._isLine() ? this._wordStart() : this.pos))), null);
            return;
        }
        // A patient's name, then its next letter.
        const next = this._keyItem(want);
        if (this.pos > 0 && whole !== true) { this._voice([next]); return; }
        const name = { clip: this.cfg.voice === "belle" ? `sb_n_${t.toLowerCase()}` : null, text: `cap ${t}`, gap: 0.35 };
        this._hold(this._voice([name, next]), null);
    },

    _infText: function() { return `Shutdown ${Math.round(this.infection)} percent.`; },

    // Space (not in lines), Up Arrow, Shift Tab: the meter, then the target.
    _repeat: function() {
        this.idleMs = 0;
        if (this.waitEnter) { this._say("Press Enter to send it."); return; }
        if (this.holdThen || !this._wanted()) return;        // already being said
        let h = this.ordering ? "" : this._infText();
        if (this.stage.kind === "queue") h += ` ${this.queue.length} waiting.`;
        if (!h) { this._sayTarget(true); return; }
        this._vStop();
        this._say(h);
        this._hold(this._readMs(h), () => this._sayTarget(true));
    },

    // Tab: where the next key is; in a line, the rest of it.
    _tabHelp: function() {
        this.idleMs = 0;
        const want = this._wanted();
        if (!want || this.holdThen) return;
        if (this._isLine() || this._isCode()) { this._sayTarget(); return; }
        this._sayWhere(want);
    },

    // Slash, in a line: spells the word being typed.
    _slashHelp: function() {
        this.idleMs = 0;
        if (!this._wanted() || this.holdThen) return;
        const at = this._wordStart();
        const word = this.target.slice(at).split(" ")[0];
        this._hold(this._read(word.split("").map(c => this._keyItem(c).text).join(", ")), null);
    },

    _sayWhere: function(want, got) {
        // A code this cuts short is said again from where the player is.
        const cut = this._isCode() && this.voiceEnds > Date.now();
        this._hold(this._voice([{ text: this._where(want, got) }]), cut ? () => this._sayTarget() : null);
    },

    /* ====================================================================
     *  Sounds (Web Audio): light switches clicking off are the meter.
     * ==================================================================== */

    CLICK_GAIN: 0.09,

    _bubbles: function(dt) {
        this.nextBubble -= dt;
        if (this.nextBubble > 0) return;
        const w = this.infection / 100;
        this.nextBubble = this._lerp(2800, 320, Math.pow(w, 0.8));
        this._blip(0, w);
    },

    // One switch: click, clack. Half as loud while something is being said.
    _blip: function(delay, w) {
        const ctx = KC.audio && KC.audio.ctx;
        if (!ctx || ctx.state === "suspended") return;
        const vol = this.CLICK_GAIN * (this.voiceEnds > Date.now() ? 0.5 : 1);
        const at = ctx.currentTime + delay;
        this._tone(ctx, "triangle", this._lerp(1100, 1700, w), at, 0.025, vol);
        this._tone(ctx, "triangle", this._lerp(420, 620, w), at + 0.045, 0.05, vol);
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
        const firstTime = this._getRecord().commander !== true;
        const ms = Date.now() - this.startTime;
        const acc = this.keys ? Math.round(100 * Math.max(0, this.keys - this.errors) / this.keys) : 100;
        const wpm = this.lineMs > 0 ? Math.floor((this.lineChars / 5) / (this.lineMs / 60000)) : 0;
        const hard = KC.bossOptions.pay(this.opt);           // each harder option pays its own extra
        const blocks = KC.economy.pay({
            id: this.id, name: "The Final Exam", level: hard.names.length ? hard.names.join(" + ") : undefined, bonus: hard.extra, bonusLabel: hard.text,
            keys: this.keys, errors: this.errors, wpm: wpm || null, missed: this.missMap,
            durationMs: ms, result: "cleared", firstClear: firstTime
        }).blocks;
        this._recordWin();
        if (KC.hub && KC.hub.showVictory) KC.hub.showVictory("final_exam");

        const secs = Math.round(ms / 1000);
        const mins = Math.floor(secs / 60), rest = secs % 60;
        const b = this.outbreaks;
        const worst = Object.keys(this.missMap).sort((x, y) => this.missMap[y] - this.missMap[x]).slice(0, 3).map(c => this._keyItem(c).text);
        this.resultLines = [
            "The Final Exam: passed",
            firstTime ? "Title: Keyboard Commander, earned" : "Title: Keyboard Commander, already yours",
            `Restarts: ${b} (stage 1: ${this.outByStage[0]}, stage 2: ${this.outByStage[1]}, stage 3: ${this.outByStage[2]})`,
            `Accuracy: ${acc}%`,
            `Speed on the stage 3 lines: ${wpm} words per minute`,
            `Highest shutdown: ${Math.round(this.highest)}%`,
            `Keys missed most: ${worst.length ? worst.join(", ") : "none"}`,
            `Time: ${mins} ${mins === 1 ? "minute" : "minutes"} ${rest} ${rest === 1 ? "second" : "seconds"}`,
            `Earned ${blocks} Data Blocks${hard.tail}`,
            KC.RESULTS_EXIT_LINE
        ];
        this.resultIndex = 0;
        this._renderResults();
        const bText = b === 0 ? "with no restarts" : `with ${b} ${b === 1 ? "restart" : "restarts"}`;
        this._say(`You passed The Final Exam, ${bText}. ${firstTime ? "You are now the Keyboard Commander. " : ""}Accuracy ${acc} percent. ${wpm} words per minute on the stage 3 lines. You earned ${blocks} Data Blocks${hard.tail}. Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
    },

    // mission_records["D05-FINAL"] = { chair_seen, commander, tries, wins,
    // best_restarts }.
    _recordWin: function() {
        const rec = this._getRecord();
        rec.wins = (rec.wins || 0) + 1;
        rec.commander = true;
        rec.best_restarts = (typeof rec.best_restarts === "number") ? Math.min(rec.best_restarts, this.outbreaks) : this.outbreaks;
        if (KC.state && KC.state.profile) KC.state.profile.rank = "Keyboard Commander";
        this._saveRecord(rec);
    },

    /* ====================================================================
     *  Helpers
     * ==================================================================== */

    // Visual only: the decks' lights, the target, where its key is, the meter.
    _render: function() {
        if (!KC.els || !KC.els.displayText || !this.stage) return;
        const s = this.stage;
        const up = Math.round(this.infection), filled = Math.round(up / 5);
        const want = (this.state === "PLAYING") ? this._wanted() : null;
        let body = "";
        if (this.state === "OUTBREAK") body = "THE CREW IS SWITCHED OFF.\nCOMMANDER KEYBOARD IS REBOOTING THEM.";
        else if (this.waitEnter) body = `${GAME_DATA.final_no} ${GAME_DATA.final_sign}\n\nPRESS ENTER TO SEND IT`;
        else if (s.kind === "queue") body = `TYPE THE FIRST: [ ${this.queue.join(" ")} ]\nWON BACK: ${this.done} / ${s.count}`;
        else if (s.kind === "lines" || (this.target && this.target.length > 1)) {
            body = `TYPE: ${this.target || "..."}\nTYPED: ${this.target ? this.target.slice(0, this.pos) : ""}_` + (want ? `\nNEXT: ${want === " " ? "Space" : want + "   " + this._where(want)}` : "");
            if (!this.ordering) body += `\n${s.kind === "lines" ? "ANSWERS" : "DONE"}: ${this.done} / ${s.count}`;
        } else body = `TYPE: ${want ? `${want}   ${this._where(want)}` : "..."}\n${s.kind === "fleet" ? "SHIPS" : "KEYS"}: ${this.issued} / ${s.count}`;
        const lit = s.stage === 1 ? s.deck - 1 : s.stage === 0 ? 0 : 5;
        const decks = this.chairOn ? "" : "DECKS: " + ["Garbage", "Crew", "Engineering", "Medbay", "Tactical"].map((d, i) => `${d} ${i < lit ? "ON" : "off"}`).join(" | ") + "\n";
        const meter = this.chairOn ? "" : `SHUTDOWN [${"#".repeat(filled)}${"-".repeat(20 - filled)}] ${up}%${this.ordering ? " (holding still)" : ""}\nRESTARTS: ${this.outbreaks}\n\n`;
        const keys = s.kind === "lines" ? "Up Arrow: repeat. Tab: the rest of the line. Slash: spell the word. Esc: leave" : "Space or Up Arrow: repeat and shutdown. Tab: where the key is. Esc: leave";
        KC.els.displayText.textContent =
            `THE FINAL EXAM — ${this.chairOn ? "" : `STAGE ${s.stage} OF 3: `}${s.name.toUpperCase()}\n\n${decks}${meter}${body}${this.capsPaused ? "\n\nCAPS LOCK IS ON: fight paused" : ""}\n\n[${keys}]`;
    },

    _lineText: function(id) {
        const l = GAME_DATA.final_lines[id];
        return l ? `${l[0]}: ${l[1]}` : "";
    },

    // One voice line: the clip fin_<id> if present, else the screen reader.
    _playLine: function(id, tok, done) {
        const key = "fin_" + id;
        const text = this._lineText(id);
        const cb = () => { if (this.dictationId === tok) done(); };   // S2
        if (this._hasSfx(key) && KC.audio.playAudio) { KC.audio.playAudio(key, text, cb); return; }
        this._say(text);
        this.timeouts.push(setTimeout(cb, 1000 + text.length * 55));
    },

    // A line said during play. The caller holds the fight first; with a clip,
    // the hold lasts exactly as long as the clip.
    _sayLine: function(id) {
        const key = "fin_" + id;
        if (!this._hasSfx(key) || !KC.audio.playAudio) { this._say(this._lineText(id)); return; }
        const n = this.lineSeq = (this.lineSeq || 0) + 1;
        this.lineOn = true;
        if (this.holdMs > 0) this.holdMs = 15000;            // longer than any of them
        KC.audio.playAudio(key, this._lineText(id), () => {
            if (this.lineSeq !== n || !this.lineOn) return;  // a key ended it
            this.lineOn = false;
            if (this.holdMs > 0) this.holdMs = 100;
        });
    }
});

/* =========================================================================
 *  4. SETUP SCREEN — KC.hub (status FINAL_SETUP)
 *  How to play, Taking the chair (the opening scene), the boss, three
 *  options, Start mission. Locked until the typing test is passed.
 * ========================================================================= */
if (KC.hub) Object.assign(KC.hub, {
    finalIndex:  1,
    finalCursor: 0,            // 0 = How to play, 1..n = a row, n+1 = Start mission
    finalRows:   ["chair", "boss", "speed", "hints", "chance"],   // the last three are options
    finalIntroId: "D05-FINAL",
    finalIntroSrc: "",         // not recorded yet: the screen reader reads finalIntroText
    finalIntroText: "The Final Exam, the Bridge Deck boss. The whole Chrome Armada is here, and it wants to switch off the crew. Take the Captain's Chair and fight in three stages. Deck by deck: win back each deck with the keys you learned there. The whole fleet: one ship at a time, with any key on the keyboard. The final suggestion: the Armada gives a reason to switch off each of the crew, and you type the answer, a whole line at a time. The shutdown rises on its own, and every right key brings it down. You hear it as light switches clicking off: the faster they click, the worse it is. At 100 percent the crew is switched off, and you go back to the deck, the stage or the line you were on. Win, and you are the Keyboard Commander.",

    enterFinalSetup: function(replay = false) {
        KC.state.status = "FINAL_SETUP";
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle("spacewonder");
        if (KC.input && KC.input.flush) KC.input.flush();
        this.finalIndex = 1;
        this.finalCursor = 2;
        this.renderFinalSetup(true, replay === true);
    },

    finalRecord: function() {
        const p = KC.state.profile;
        return (p && p.mission_records && p.mission_records["D05-FINAL"]) || {};
    },

    finalRowText: function(row) {
        if (KC.bossOptions.find("finalexam", row)) return KC.bossOptions.rowText("finalexam", row);
        const open = this.bossOpen(5);
        if (row === "chair") return `Taking the chair, the opening scene: ${!open ? "locked" : this.finalRecord().chair_seen === true ? "hear it again" : "not played yet. It also plays before your first fight"}`;
        if (!open) return "The Final Exam: " + this.bossLockText(5);
        return this.finalRecord().commander === true ? "The Final Exam: passed, Keyboard Commander" : "The Final Exam: the boss";
    },

    renderFinalSetup: function(isEntering = false, skipIntro = false) {
        const rows = this.finalRows;
        const n = rows.length, total = n + 2;
        this.finalCursor = ((this.finalCursor % total) + total) % total;
        const onHowto = (this.finalCursor === 0);
        const onStart = (this.finalCursor === n + 1);
        // An option row keeps the scene or the fight chosen for Start mission.
        if (!onHowto && !onStart && !KC.bossOptions.find("finalexam", rows[this.finalCursor - 1])) this.finalIndex = this.finalCursor - 1;
        let startDetail = rows[this.finalIndex] === "chair" ? "the opening scene" : "The Final Exam";
        if (!this.bossOpen(5)) startDetail += ", locked";

        let content = "THE FINAL EXAM — BRIDGE DECK BOSS\n\n";
        content += "The whole Armada. Every key you know. The Captain's Chair.\n\n";
        content += `${onHowto ? "> " : "  "}${KC.setupHelp.HOWTO_ROW}\n`;
        rows.forEach((row, i) => {
            const mark = (i + 1 === this.finalCursor) ? "> " : ((onStart || onHowto) && i === this.finalIndex ? "* " : "  ");
            content += `${mark}${this.finalRowText(row)}\n`;
        });
        content += `${onStart ? "> " : "  "}${this.startRowLabel(startDetail)}\n`;
        content += "\n[Up/Down to choose, Left/Right to change an option, Enter to begin, Escape to return to the deck hub]";
        KC.els.displayText.textContent = content;

        const row = onStart
            ? this.startRowSpeech(startDetail, total, total)
            : `${onHowto ? KC.setupHelp.HOWTO_ROW : this.finalRowText(rows[this.finalCursor - 1])}, ${this.finalCursor + 1} of ${total}.`;
        const lead = isEntering ? `The Final Exam setup. Use the arrow keys to choose, Enter to begin. Press X to hear the mission instructions. ${KC.setupHelp.HOWTO_NEW} ` : "";
        const off = (KC.state.profile && KC.state.profile.disabled_intros) || {};
        const wantIntro = isEntering && !skipIntro && off[this.finalIntroId] !== true;
        if (wantIntro && this.finalIntroSrc && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(this.finalIntroSrc, (prefix) => {
                KC.core.announce(prefix ? `${prefix} ${lead}${row}` : `${lead}${row}`);
            });
            return;
        }
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        KC.mission.finalexam._say(`${wantIntro ? this.finalIntroText + " " : ""}${lead}${row}`);
    },

    adjustFinalSetup: function(dir) {
        this.finalCursor += dir;
        this.renderFinalSetup(false);
    },

    // Left/Right on an option row change it; everywhere else they move.
    changeFinalSetup: function(dir) {
        const row = this.finalRows[this.finalCursor - 1];
        if (!KC.bossOptions.find("finalexam", row)) { this.adjustFinalSetup(dir); return; }
        KC.bossOptions.change("finalexam", row, dir);
        this.renderFinalSetup(false);
    },

    selectFinalSetup: function() {
        if (KC.bossOptions.find("finalexam", this.finalRows[this.finalCursor - 1])) { this.changeFinalSetup(1); return; }
        if (this.finalCursor === 0) {
            KC.setupHelp.openGuide("THE FINAL EXAM", KC.setupHelp.howto.finalexam, () => this.renderFinalSetup(false));
            return;
        }
        if (!this.bossOpen(5)) {
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
            KC.mission.finalexam._say(this.bossLockText(5));
            return;
        }
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.finalexam;
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.mission.finalexam.init({ scene: this.finalRows[this.finalIndex] === "chair" });
        KC.mission.finalexam.start();
    }
});
