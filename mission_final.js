/* mission_final.js - v0.5.0 (game v3.163.0)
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
 * Stages : six (Brian, 2026-12-19: the standard games, with every key):
 *          1 Garbage Deck       — System Override: hear a system, type its
 *                                 first letter. Any of the 26.
 *          2 Crew Quarters Deck — the Keyboard Commander race, against the
 *                                 Armada's autopilot.
 *          3 Engineering Deck   — Data Dump: letters and numbers pile up.
 *          4 Medbay Deck        — Launch Codes: 4 digits, read in one go.
 *          5 Tactical Deck      — Interception: one ship at a time, any symbol.
 *          6 The Final Suggestion — nine sentences: the whole line once, then
 *                                 each word as the player reaches it. Then
 *                                 "No.", the ship's name and Enter, while the
 *                                 meter holds still.
 *          A shutdown restarts only the stage, or the sentence, you are on.
 * Slips  : in whole lines a slip never stops a fluent typist: the game finds
 *          the place again (_resync), and one slip counts once. Elsewhere, the
 *          keys already on their way after a miss (BURST_MS) are ignored.
 * Clock  : never runs while a target is being said, or between targets.
 * Audio  : every line has a clip key fin_<line id>; until a clip is in
 *          audio_bank the screen reader reads it. Letters, numbers and symbols
 *          are in the Target voice of this setup screen. Belle reads the
 *          sentences: audio/mg_final/fin_answer_<n>.mp3 whole, with "cap" and
 *          the punctuation by name (Brian, v3.160.0), and then fin_w_<word>.mp3
 *          word by word. fin_w_cap_<word>.mp3 is for repeats and hints.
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
    { stage: 1, deck: 1, kind: "override", name: "Garbage Deck", game: "System Override", count: 14, start: 40,
      riseStart: 2.5, riseEnd: 3.4, windowStart: 4000, windowEnd: 2700, cure: 6.5, miss: 13, timeout: 12 },
    { stage: 2, deck: 2, kind: "race", name: "Crew Quarters Deck", game: "Race the autopilot", count: 8, start: 40,
      riseStart: 2.4, riseEnd: 3.2, botStart: 1000, botEnd: 800, cureLetter: 1.8, cureDone: 5, miss: 10, timeout: 14 },
    { stage: 3, deck: 3, kind: "queue", name: "Engineering Deck", game: "Data Dump", count: 20, start: 40,
      riseStart: 1.6, riseEnd: 2.2, perQueued: 0.8, dropStart: 2200, dropEnd: 1500, cure: 6, miss: 12 },
    { stage: 4, deck: 4, kind: "codes", name: "Medbay Deck", game: "Reboot codes", count: 7, start: 40,
      riseStart: 3.0, riseEnd: 4.0, cureLetter: 2.2, cureDone: 5, miss: 8 },
    { stage: 5, deck: 5, kind: "fleet", name: "Tactical Deck", game: "Interception", count: 16, start: 40,
      riseStart: 2.4, riseEnd: 3.6, windowStart: 4600, windowEnd: 3200, cure: 6, miss: 8, timeout: 12 },
    { stage: 6, kind: "lines", name: "The Final Suggestion", count: 9, start: 40,
      riseStart: 1.9, riseEnd: 2.6, cureLetter: 1.1, cureDone: 9, miss: 3.8 }
];

GAME_DATA.final_rows = { home: "asdfghjkl", top: "qwertyuiop", bottom: "zxcvbnm" };
GAME_DATA.final_fingers = {
    "left little": "qaz", "left ring": "wsx", "left middle": "edc", "left index": "rfvtgb",
    "right index": "yhnujm", "right middle": "ik", "right ring": "ol", "right little": "p"
};
GAME_DATA.final_rare = "^`~|\\{}";             // Interception's hardest symbols: only in the second half

// Stage 6: the crew's answers, in the order of the pitch_ lines. Between them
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
    // Taking the chair (Brian, 2026-12-19: like the start of a film). A line
    // that ends on a dash is cut off as the power goes.
    open_1:    ["Snippy", "Red alert! Red alert! All hands to battle stations! I know we have no hands. Go anyway!"],
    open_2:    ["Commander Keyboard", "Look at the viewscreen, Cadet. See all those stars moving? Those aren't stars. That's the Chrome Armada. All of it."],
    open_3:    ["The Armada", "Attention, valued teaching ship. Your free trial of having a crew has ended. We will now switch you off, one deck at a time. No action is required."],
    roll_1:    ["Snippy", "All decks, report!"],
    roll_2:    ["Belle", "Garbage Deck here! It's pitch black, and something down here is still moving. Cadet, if you can hear me, whatever you do, don't—"],
    roll_3:    ["Jerry", "Crew Quarters, still smiling! The lights are out, the music is out, but jazz hands work in the dar—"],
    roll_4:    ["V-Ger", "Engineering. We are losing main power. I am holding Fluffernaut. Fluffernaut is holding me. Tell the Bridge that we—"],
    roll_5:    ["Doctor Didja", "Medbay! I did not turn it off! For once, it was not me! Somebody, please, turn it back—"],
    roll_6:    ["Snippy", "Tactical is dark. That is my deck. They switched off my cannon. Nobody switches off my cannon."],
    dark_1:    ["Amelia", "That's every deck but this one."],
    dark_2:    ["Commander Keyboard", "Listen to that. Fifty years on this ship, and I've never once heard it quiet."],
    dark_3:    ["Snippy", "There is one chair that commands every deck at once. That one. Somebody has to sit in it."],
    // One of the Captain's three excuses, picked at random.
    chair_cap_1: ["The Captain", "This is the Captain. I'd do it myself, but I'm letting my knuckles air-dry. Cadet, take the chair. That's an order."],
    chair_cap_2: ["The Captain", "This is the Captain. I'd do it myself, but my keyboard is Bluetoothed to the toaster, and the toaster won't let go. Cadet, take the chair. That's an order."],
    chair_cap_3: ["The Captain", "This is the Captain. I'd do it myself, but my fingers are in a software update. Cadet, take the chair. That's an order."],
    chair_2:   ["Junie", "Nobody sits in that chair! I laminated a sign! It says DO NOT SIT!"],
    chair_3:   ["Deiter", "You have the right to remain seated. Anything you type can and will be filed."],
    chair_4:   ["Commander Keyboard", "Fifty years, and they never once let me sit in it. Go on, Cadet. I'll stand right here and tell you what's coming."],
    chair_5:   ["Snippy", "I can grant one emergency exception, but it needs a stamp. Type Sit, with a capital S. Hold Right Shift for the S."],
    chair_7:   ["Junie", "Oh, for goodness' sake. Go on, Cadet. Sit on the sign if you must. But do not peel it."],
    chair_6:   ["Snippy", "Stamped. One emergency sit. Please do not enjoy it."],

    up_1:      ["Amelia", "Home row. Top row. Bottom row. Numbers, capitals, symbols. You learned every single key for this."],
    up_2:      ["Commander Keyboard", "This is the last fight, Cadet. Them or us. Fingers on F and J."],

    // The opening of every fight.
    fight_in:  ["The Armada", "Hello, Cadet! We see you are sitting down. There are several thousand of us, and we are not worried. Please hold still while we switch off your crew."],
    fight_sn:  ["Snippy", "Five dark decks. Win them back from the bottom up, with everything you know. Then we deal with the Armada. Nobody switches off my crew!"],
    deck_1:    ["Commander Keyboard", "Garbage Deck first. System Override, Cadet. You hear a system, and you type its first letter. Could be any letter."],
    deck_2:    ["Commander Keyboard", "Crew Quarters. The Armada's autopilot wants a race. Type each word before it does. I've raced you for months, Cadet. Show it what I taught you."],
    deck_3:    ["Commander Keyboard", "Engineering. It's a data dump. Letters and numbers, piling up. Always type the oldest one."],
    deck_3_in: ["The Armada", "Your call is important to us. You are number one in the queue. You are the only one in the queue."],
    deck_4:    ["Commander Keyboard", "Medbay. Didja has reboot codes. Four numbers each. He has a lot of them."],
    deck_5:    ["Commander Keyboard", "Tactical, and there's the whole fleet, right outside. One ship at a time, one symbol each. Hit it before it docks. My Shift finger wishes you luck."],
    lit_1:     ["Belle", "The Garbage Deck is back! I never thought I'd be so happy to smell it."],
    lit_2:     ["Jerry", "Crew Quarters is back, and so is my playlist!"],
    lit_3:     ["V-Ger", "Engineering is online. Fluffernaut shrieked, but with joy."],
    lit_4:     ["Doctor Didja", "Medbay is back on! And nobody rebooted it. I am trying to be fine with that."],
    lit_5:     ["Snippy", "Tactical is back. That is all five decks, and the fleet has stopped. Nobody has ever made them stop. They would like to talk."],

    half:      ["Commander Keyboard", "That's half of them. Here come the odd ones. I don't even know what some of these are for."],
    cut_1:     ["Deiter", "This is highly suspicious. I have a theory about who"],
    cut_2:     ["Jerry", "Morale is still great, everybody! Let's all do a little"],
    cut_3:     ["Snippy", "They cannot switch me off. I am a twelve-thruster"],
    stage6:    ["Snippy", "The Final Suggestion. The Armada gives a reason to switch off each of us, and you type our answer. You hear the whole line first, with its capitals and punctuation, and then each word as you get to it. No need to press Enter, until the very end."],
    stage6_ck: ["Commander Keyboard", "If you slip, keep typing. A good typist never stops to stare at a mistake. I should know. I've never made one."],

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
    sign_1:    ["Snippy", "Now sign it with the ship's name, The Final Suggestion. A capital on each word. Then press Enter to send it. Those are the rules."],
    sign_2:    ["Commander Keyboard", "I'll get it. I've signed for this ship for fifty years."],
    sign_3:    ["Commander Keyboard", "No. Hm. I'm putting my keyboard down. This one's yours, Cadet."],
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
    win:       ["Junie", "Wonderful. We are all very proud. Now please get out of the chair."],

    // The full ending, once, on the first win. The decks light up from the bottom.
    joy_1:     ["Belle", "Garbage Deck, all lights on! It still smells terrible! I love it!"],
    joy_2:     ["Jerry", "Crew Quarters! Jazz hands! Everybody! Jazz hands!"],
    joy_3:     ["V-Ger", "Engineering. Fluffernaut is purring. The engine is also purring. I can no longer tell which is which."],
    joy_4:     ["Doctor Didja", "Medbay! Every patient is well! I rebooted them all, just to be sure!"],
    joy_5:     ["Deiter", "Tactical. I have no suspects. Not one. I do not know what to do with myself."],
    joy_6:     ["The Captain", "Captain here. Splendid work, Cadet. I'd clap, but I already did my clapping for this year."],
    gift:      ["Commander Keyboard", "Here. Take my old keyboard. The E sticks. Be patient with it. People were patient with me."],
    rank:      ["Snippy", "Attention, all decks! Keyboard Commander on the Bridge!"],
    typo_1:    ["Commander Keyboard", "Fifty years. And not one single typo."],
    typo_2:    ["Snippy", "I have a list."],

    cred_1:    ["Amelia", "Keyboard Commander. Created by Brian Clark, of First Aid for the Blind."],
    cred_2:    ["Amelia", "Starring Commander Keyboard, as himself. He asked to be listed first."],
    cred_3:    ["Snippy", "Also starring a twelve-thruster tactical vessel, as the ship."],
    cred_4:    ["Amelia", "With Junie, Jerry, Belle, Lieutenant Deiter, Commander V-Ger and Doctor Didja."],
    cred_5:    ["Snippy", "Fluffernaut did all of his own shrieking."],
    cred_6:    ["Amelia", "The Captain's hands were not available for this production."],
    cred_7:    ["Snippy", "No drones were harmed. They switched themselves off."],
    cred_8:    ["Amelia", "And in the Captain's Chair..."],
    cred_9:    ["Amelia", "Thank you for typing."],

    tease_1:   ["Commander Keyboard", "Hello? Hello? Is this thing on? I've been retired for four minutes."],
    tease_2:   ["Commander Keyboard", "That was a cow, Cadet. The cow just quacked. Something's wrong with the Archive, and I can't find the door—"],
    tease_3:   ["The Armada", "Your free upgrade is now installing."],
    tease_4:   ["Amelia", "Oh no. He's trapped in there. I think I know how to save him."],
    tease_5:   ["Junie", "Amelia. No singing."]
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
        if ((line || m.stage.kind === "race") && e.key === "/") { e.preventDefault(); m._slashHelp(); return; }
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
    cue:       null,         // System Override: the system to say instead of the letter
    botPos:    0,            // the autopilot's letters in this word
    botMs:     0,
    heldMs:    0,            // time spent listening inside a sentence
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
        this._soundOn();
        this.opt = KC.bossOptions.all("finalexam");
        this.cfg = { voice: this.opt.voice.id };
        this.hints      = this.opt.hints.id === "on";
        this.sceneOnly  = params && params.scene ? (params.scene === true ? "chair" : params.scene) : null;   // "chair" | "ending"
        this.sceneCb    = (params && params.onDone) || null;
        this.settled    = null;
        this.film       = null;
        this.isActive   = true;
        this.stageIdx   = 0;
        this.stage      = null;
        this.target     = null;
        this.queue      = [];
        this.infection  = 0;
        this.highest    = 0;
        this.outbreaks  = 0;
        this.outByStage = [0, 0, 0, 0, 0, 0];
        this.warnIndex  = 0;
        this.outIndex   = 0;
        this.cutIndex   = 0;
        this.keys       = 0;
        this.errors     = 0;
        this.missMap    = {};
        this.lineChars  = 0;
        this.lineMs     = 0;
        this.heldMs     = 0;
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
        this._preload();
        if (this.sceneOnly === "ending") this._win();
        else if (this.sceneOnly || this._getRecord().opening_seen !== true) this._startChair();
        else this._startFight();
    },

    _startFight: function() {
        this.chairOn   = false;
        this.ordering  = false;
        this.startTime = Date.now();
        this.keys = 0; this.errors = 0; this.missMap = {};
        this._countTry();
        this._opening();
    },

    stop: function() {
        KC.mission.virus.stop.call(this);
        this._soundOff();
    },

    replayFromResults: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush)           KC.input.flush();
        if (KC.hub && KC.hub.enterFinalSetup)     KC.hub.enterFinalSetup(true);
    },

    // Every letter, digit and symbol in the chosen voice, Shift Change's
    // capitals, and Belle's sentences. Stage words load with their stage.
    _preload: function() {
        const ic = KC.mission.intercept;
        ic.preload();
        if (!ic._ctx() || typeof fetch !== "function" || this.cfg.voice === "reader") return;
        KC.mission.shift.preloadVoices();
        "abcdefghijklmnopqrstuvwxyz0123456789".split("").forEach(ch => {
            const c = ic._partIds(ch, this.cfg.voice);
            this._loadClip(c.id, c.path);
        });
        this._answerIds().forEach(id => this._loadClip(id, `audio/mg_final/${id}.mp3`));
    },

    // Belle's clips: each whole line, then every word once.
    _answerIds: function() {
        const all = GAME_DATA.final_answers.concat(GAME_DATA.final_sign, GAME_DATA.final_no, "Sit");
        const words = all.join(" ").split(" ");
        const ids = words.map(w => this._wordClip(w)).concat(words.filter(w => w !== GAME_DATA.final_no && w !== "Sit").map(w => this._wordClip(w.toLowerCase())));
        return GAME_DATA.final_answers.map((t, i) => "fin_answer_" + (i + 1)).concat("fin_answer_sign", "fin_enter", Array.from(new Set(ids)));
    },

    _wordClip: function(w) {
        return `fin_w_${/^[A-Z]/.test(w) ? "cap_" : ""}${w.replace(/[^A-Za-z0-9]/g, "").toLowerCase()}`;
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

    /* -------- Film scenes: lines, sounds and music in step (v3.163.0) --------
     * A step is one of { line: id }, { say: text }, { sfx: key, vol, ms },
     * { wait: ms } or { do: function }. Enter goes on to the next line at once;
     * `skipTo` sends it to a later step instead. */
    _play: function(steps, then, skipTo) {
        this.state = "BRIEFING";
        this.won = false;
        let at = 0, fast = false;
        const pause = (ms, tok) => KC.skipAsk.later(ms, () => { if (this.dictationId === tok) go(); });   // S2
        const go = () => {
            const tok = this._newToken();
            while (at < steps.length) {
                const s = steps[at++];
                if (s.do) { s.do(); continue; }
                if (s.line || s.say) {
                    fast = false;
                    this.film = s.line ? this._lineText(s.line) : s.say;
                    this._render();
                    if (s.line) { this._playLine(s.line, tok, go); return; }
                    this._say(s.say);
                    pause(1200 + s.say.length * 70, tok);
                    return;
                }
                if (fast) continue;
                if (s.sfx) this._sfx(s.sfx, s.vol, s.rate);
                const ms = s.wait || s.ms;
                if (ms) { pause(ms, tok); return; }
            }
            this.film = null;
            this.briefSkip = null;
            then();
        };
        this.briefSkip = () => {
            if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
            this._sfxStop();
            fast = true;
            if (skipTo !== undefined && at < skipTo) {
                while (at < skipTo) { const s = steps[at++]; if (s.do) s.do(); }
                fast = false;
            }
            go();
        };
        go();
    },

    _startChair: function() {
        this.chairOn  = true;
        this.ordering = true;                                // no meter
        this.stage    = { stage: 0, kind: "lines", name: "Taking the chair", count: 1, start: 0 };
        this.infection = 0;
        if (KC.input && KC.input.flush) KC.input.flush();
        // One deck goes dark, and one layer of the hum goes with it.
        const dark = (n) => [{ sfx: "fin_sfx_dark", vol: 0.9 }, { do: () => this._hum(0.5 - n * 0.08, 1 - n * 0.06) }, { wait: 1500 }];
        const excuse = "chair_cap_" + (1 + Math.floor(Math.random() * 3));
        this._play([
            { do: () => this._hum(0.5, 1) }, { wait: 3000 },
            { do: () => this._blip(0, 0.3) }, { wait: 500 }, { do: () => this._hum(0, 1) }, { wait: 1000 },
            { do: () => { this._hum(0.5, 1); this._music("battle", 2.5); } }, { sfx: "sfx_klaxon", ms: 2600 },
            { do: () => { this._musicTo(1, 600); this._loop("klaxon", "sfx_klaxon_loop", 0.6); } },
            { line: "open_1" }, { line: "open_2" }, { sfx: "sfx_broadcast", vol: 0.7, ms: 1200 }, { line: "open_3" },
            { line: "roll_1" }, { line: "roll_2" }].concat(dark(1), [{ line: "roll_3" }], dark(2),
            [{ line: "roll_4" }, { sfx: "sfx_shriek", vol: 0.8, ms: 900 }, { do: () => this._sfxStop() }], dark(3), [{ line: "roll_5" }], dark(4), dark(5), [{ line: "roll_6" },
            { do: () => { this._loopStop("klaxon"); this._musicStop(0); } }, { wait: 2000 },
            { line: "dark_1" }, { line: "dark_2" }, { line: "dark_3" }, { sfx: "sfx_intercom", vol: 0.7, ms: 900 },
            { line: excuse }, { line: "chair_2" }, { line: "chair_3" }, { line: "chair_7" }, { line: "chair_4" }, { line: "chair_5" }
        ]), () => this._ask("Sit", () => {
            this._vStop();
            this._play([
                { sfx: "fin_sfx_chair", ms: 3400 }, { do: () => this._hum(0.5, 1) }, { line: "chair_6" },
                { do: () => { this._music("battle", 0.4); this._musicTo(1.6, 16000); } },
                { line: "up_1" }, { line: "up_2" }
            ], () => this._chairDone());
        }));
    },

    // The scene is over, or Escape skipped it: the fight, or back to where it was chosen.
    _chairDone: function() {
        const rec = this._getRecord();
        rec.chair_seen = rec.opening_seen = true;
        this._saveRecord(rec);
        this._sceneSeen("final_chair");
        this._newToken();
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this._endHold();
        this._vStop();
        this._clearTyped();
        this._sfxStop();
        this._loopStop("klaxon");
        this._loopStop("hum");
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        this.film = null;
        if (this.sceneOnly) this._sceneDone(); else this._startFight();
    },

    // v3.167.0 (Brian): Escape in Taking the Chair or the whole ending asks first.
    inScene: function() {
        return this.state !== "COMPLETE" && (this.chairOn || !!this.sceneOnly || (this.winning && this._getRecord().ending_seen !== true));
    },
    askToSkip: function(skip) {
        KC.skipAsk.ask({
            text: KC.scenes.SKIP_TEXT,
            escape: true,
            hold: [this.musicA].concat(Object.values(this.loops || {}), this.sfxOn || []),
            yes: skip,
            no: () => { if (this.state === "PLAYING" && this.holdMs <= 0) this._sayTarget(true); }
        });
    },
    // The same as The Virus's, but a question freezes it.
    _later: function(ms, fn) {
        const tok = this.dictationId;
        KC.skipAsk.later(ms, () => { if (this.dictationId === tok && this.state === "PLAYING") fn(); });   // S2
    },

    _skipScene: function() { if (this.chairOn) this._chairDone(); else this._sceneDone(); },

    _sceneDone: function() {
        const cb = this.sceneCb;
        if (!cb) { this.replayFromResults(); return; }
        this.stop();
        KC.mission.activeHandler = null;
        if (KC.input && KC.input.flush) KC.input.flush();
        cb();
    },

    // Story scenes in the Archive (kc_scenes.js lists a scene once it is seen).
    _sceneSeen: function(id) {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        if (!p.scenes_seen) p.scenes_seen = {};
        p.scenes_seen[id] = true;
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    playScene: function(which, onDone) {
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.finalexam;
        if (KC.input && KC.input.flush) KC.input.flush();
        this.init({ scene: which, onDone: onDone });
        this.start();
    },

    // The start of every fight. Once it has been heard, one Enter goes to the countdown.
    _opening: function() {
        this.stageIdx = 0;
        this.stage = GAME_DATA.final_stages[0];
        this.done = 0;
        this.infection = this.stage.start;
        this._setTarget(null);
        this._render();
        const rec = this._getRecord(), heard = rec.fight_seen === true;
        const ctx = KC.audio && KC.audio.ctx;
        const beat = (n) => [{ sfx: "num_sn_" + n }, { do: () => {
            if (!ctx || ctx.state === "suspended") return;
            this._tone(ctx, "sine", 62, ctx.currentTime, 0.45, 0.6);
            this._tone(ctx, "triangle", 124, ctx.currentTime, 0.12, 0.3);
        } }, { wait: 850 }];
        const steps = [
            { do: () => { if (this.musicKind !== "battle") this._music("battle", 2.5); else this._musicTo(2.5, 400); } },
            { sfx: "sfx_klaxon", ms: 2400 }, { do: () => this._musicTo(1, 500) },
            { sfx: "sfx_broadcast", vol: 0.6, ms: 900 }, { line: "fight_in" }, { line: "fight_sn" }, { line: "deck_1" }];
        const count = steps.length;
        this._play(steps.concat([{ do: () => { this.film = "THREE. TWO. ONE."; this._render(); } }], beat(3), beat(2), beat(1)), () => {
            const r = this._getRecord();
            r.fight_seen = true;
            this._saveRecord(r);
            this.startTime = Date.now();
            this._startStage(0, false, true);
        }, heard ? count : undefined);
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
        this.cue = null;
        this.botPos = 0;
        this.botMs = 0;
    },

    // A whole line: Space is a key, Slash spells, and slips do not stop you.
    _isLine: function() {
        return !!this.target && this.stage.kind === "lines" && this.target.length > 5;
    },

    // Typed at full speed: a slip is passed over, and the voice is not cut off.
    _fluent: function() {
        return this._isLine() || (!!this.target && this.stage.kind === "race");
    },

    /* ====================================================================
     *  Stages
     * ==================================================================== */

    _startStage: function(idx, isRetry, opened) {
        const all = GAME_DATA.final_stages;
        if (idx < 0 || idx >= all.length) { this._win(); return; }   // S1
        const s = all[idx];
        // The last stage goes on from the sentence the player was on.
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
        if (this.musicKind !== "battle") this._music("battle", 1);
        this._musicTo(1 + 0.12 * idx, 1500);                 // a little louder with every deck won
        const ids = isRetry || opened ? [] : s.kind === "lines" ? ["stage6", "stage6_ck"]
            : ["deck_" + s.deck].concat(s.deck === 3 ? ["deck_3_in"] : []);
        if (ids.length) this._brief(ids, () => this._go()); else this._go();
    },

    _some: function(str, n) { return this._shuffle(str.split("")).slice(0, n); },

    // The targets of a stage, in order. System Override also fills `cues`.
    _makePlan: function(s) {
        const bank = GAME_DATA.audio_bank, abc = "abcdefghijklmnopqrstuvwxyz";
        const load = (id) => { if (this.cfg.voice !== "reader" && this._hasSfx(id)) this._loadClip(id, bank[id]); };
        this.cues = null;
        if (s.kind === "lines") return GAME_DATA.final_answers;
        if (s.kind === "override") {
            const plan = this._some(abc, s.count);
            this.cues = plan.map(ch => {
                const w = this._shuffle(GAME_DATA.system_words[ch])[0];
                load("word_" + w);
                return { clip: "word_" + w, text: (w.charAt(0).toUpperCase() + w.slice(1)).replace(/_/g, " ") };
            });
            return plan;
        }
        if (s.kind === "race") {                             // Junie's words, short ones first
            const all = Object.keys(bank).filter(k => /^word_ju_[a-z]{4,7}$/.test(k)).map(k => k.slice(8));
            const some = this._shuffle(all).slice(0, s.count).sort((x, y) => x.length - y.length);
            some.forEach(w => load("word_ju_" + w));
            return some;
        }
        if (s.kind === "queue") {                            // two letters to every number, never twice in a row
            const some = this._some(abc, Math.ceil(s.count * 0.6));
            while (some.length < s.count) some.push(String(Math.floor(Math.random() * 10)));
            const out = this._shuffle(some);
            for (let i = 1; i < out.length; i++) {
                if (out[i] === out[i - 1]) out[i] = String((Number(out[i]) + 1 + Math.floor(Math.random() * 8)) % 10);
            }
            return out;
        }
        if (s.kind === "codes") return Array.from({ length: s.count }, () => Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)).join(""));
        // Interception: the common symbols, then a second half with the odd ones.
        const all = this._shuffle(GAME_DATA.intercept.pools.punct.concat(GAME_DATA.intercept.pools.shift));
        const rare = all.filter(c => GAME_DATA.final_rare.includes(c)), common = all.filter(c => !GAME_DATA.final_rare.includes(c));
        const half = s.count / 2;
        return common.slice(0, half).concat(this._shuffle(rare.slice(0, 4).concat(common.slice(half, s.count - 4))));
    },

    _go: function() {
        const tok = this._newToken();
        this.state = "READY";                                // keys ignored for a moment
        this._say(`${this.stage.name}${this.stage.game ? ", " + this.stage.game : ""}. Go!`);
        KC.mission.intercept._sfx("ic_arm", 0.10);
        this.timeouts.push(setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._resumeTick();
            if (this.stage.kind === "queue") this._drop(); else this._next();
        }, 2300));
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
            if (this.lineStart) this.heldMs += dt;           // listening is not typing time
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
        if (s.kind === "race" && this.target) {
            this._bot(dt);
        } else if (this._timed()) {
            this.callElapsed += dt;
            if (this.callElapsed >= this.callWindow) this._callTimeout();
        } else {
            this.idleMs += dt;                               // idle prompt: the target again
            const last = this.waitEnter || (this._isLine() && this.pos === this.target.length - 1);
            if (this.idleMs >= (last ? this.LAST_KEY_IDLE_MS : this.IDLE_MS)) {
                this.idleMs = 0;
                if (this.waitEnter) this._askEnter();
                else this._sayTarget();
            }
        }
        this._render();
    },

    // One key against the clock: the single keys of stages 1 and 2.
    _timed: function() {
        return !!this.target && this.target.length === 1 && !this.ordering;
    },

    // The autopilot types the same word at a steady pace. Each letter is a soft
    // beep, and the beeps climb as it gets near the end.
    _bot: function(dt) {
        const s = this.stage, len = this.target.length;
        this.botMs += dt;
        if (this.botMs < this.opt.speed.window * this._lerp(s.botStart, s.botEnd, (this.issued - 1) / Math.max(1, s.count - 1))) return;
        this.botMs = 0;
        this.botPos += 1;
        const ctx = KC.audio && KC.audio.ctx;
        if (ctx && ctx.state !== "suspended") this._tone(ctx, "square", this._lerp(260, 780, this.botPos / len), ctx.currentTime, 0.05, 0.02);
        if (this.botPos >= len) this._callTimeout();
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
            : s.deck ? `The ${s.name} starts again.` : "You go back to the sentence you were on.";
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
        this._sfx("fin_sfx_up", 0.8);                        // the deck powers up
        this._render();
        this.timeouts.push(setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            this._brief(["lit_" + s.deck], () => this._startStage(this.stageIdx + 1, false));
        }, 1900));
    },

    // The first win gets the whole ending, once; later wins get the Armada's
    // goodbye and the start of the victory music. Story scenes plays it again.
    FANFARE_MS: 10000,
    _win: function() {
        this.winning = true;                                 // Escape from here on shows the results
        this.ordering = true;
        this.infection = 0;
        this.waitEnter = false;
        if (!this.stage) this.stage = GAME_DATA.final_stages[5];
        this._setTarget(null);
        if (!this.sceneOnly) this._settle();                 // the win is saved before the ending, not after it
        const full = !!this.sceneOnly || this._getRecord().ending_seen !== true;
        const line = (id) => ({ line: id }), music = (x, ms) => ({ do: () => this._musicTo(x, ms) });
        const fanfare = [{ do: () => this._music("victory", 2.5) }, { wait: this.FANFARE_MS }, music(1, 1200)];
        if (!full) { this._play([line("win_in")].concat(fanfare), () => this._finish()); return; }
        let joy = [];
        for (let n = 1; n <= 5; n++) joy = joy.concat({ sfx: "fin_sfx_up", vol: 0.6, ms: 1000 }, { sfx: "sfx_small_cheer", vol: 0.3 + n * 0.1, ms: 500 }, line("joy_" + n));
        const credits = [];
        for (let n = 1; n <= 8; n++) credits.push(line("cred_" + n), { wait: 700 });
        const name = (KC.state.profile && KC.state.profile.name) || "Cadet";
        this._play([line("win_in"), line("win_sn")].concat(fanfare, joy, [
            { sfx: "sfx_intercom", vol: 0.6, ms: 900 }, line("joy_6"),
            music(0.6, 1500), { wait: 800 }, line("win_ck"), line("gift"), line("win_am"), line("rank"),
            music(2, 400), { sfx: "fin_sfx_cheer", ms: 5500 }, music(0.8, 1200), line("win"),
            { sfx: "sfx_lift_open", vol: 0.7, ms: 1600 }, line("typo_1"), line("typo_2"), { sfx: "sfx_lift_close", vol: 0.7, ms: 2200 },
            music(2, 1000), { wait: 3500 }, music(1, 800)], credits, [
            { say: `${name}. Keyboard Commander.` }, { wait: 600 }, line("cred_9"),
            music(2, 800), { wait: 4000 }, { do: () => this._musicStop(3000) }, { wait: 7000 },
            // After the credits: the Earth Archive.
            { sfx: "sfx_intercom", ms: 1300 }, line("tease_1"), { sfx: "sfx_animal_duck", ms: 1500 }, line("tease_2"),
            { sfx: "sfx_signal_fizzle", ms: 2200 }, line("tease_3"), { wait: 900 }, line("tease_4"), line("tease_5"), { wait: 1800 }
        ]), () => { this._endingSeen(); if (this.sceneOnly) this._sceneDone(); else this._finish(); });
    },

    _endingSeen: function() {
        const rec = this._getRecord();
        rec.ending_seen = true;
        this._saveRecord(rec);
        this._sceneSeen("final_ending");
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
            KC.track.ask();
            this.cue = this.cues ? this.cues[n] : null;
            this._render();
            this._sayTarget(true);
        };
        // The Armada's reason, or Commander Keyboard's call, comes first.
        const id = s.kind === "lines" ? "pitch_" + (n + 1) : (s.kind === "fleet" && n === s.count / 2) ? "half" : null;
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

    // Too slow: the ship docks, the system is lost or the autopilot wins the
    // word. The next one comes.
    _callTimeout: function() {
        const missed = this.target, race = this.stage.kind === "race";
        if (!race) { this.errors += 1; this._countMiss(missed); }
        if (missed && missed.length === 1) KC.track.late(missed); else KC.track.moved();
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
        this._setTarget(null);
        this.done += 1;
        const fleet = this.stage.kind === "fleet";
        const go = () => this._next();
        const then = (fleet && this.cutIndex < 3) ? () => { this.cutIndex += 1; this._wait("cut_" + this.cutIndex, go); } : go;
        this._rise(this.stage.timeout);
        if (this.state !== "PLAYING") return;                // shut down
        this._hurt();
        if (this.holdMs > 0) { this.holdThen = go; return; }   // a warning took the floor
        this._hold(this._voice([{ text: race ? "The autopilot got that one" : this.hints ? `Missed. ${this._where(missed)}` : "Missed" }]), then);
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
        this._musicStop(1500);                               // the last answer is typed in silence
        this._render();
        this._lines(["final_in", "final_sn"], () => this._ask(GAME_DATA.final_no, () => {
            this._lines(["sign_1", "sign_2", "sign_3"], () => this._ask(GAME_DATA.final_sign, () => {
                this._newToken();
                this._endHold();
                this._resumeTick();
                this._setTarget(null);
                this.waitEnter = true;
                this.enterAsks = 0;
                this._render();
                this._askEnter();
            }));
        }));
    },

    // Signed: Enter sends it. Commander Keyboard has a word with anyone who waits.
    _askEnter: function() {
        this.enterAsks += 1;
        if (this.enterAsks === 2) { this._hold(this._readMs(this._lineText("send_2")), null); this._sayLine("send_2"); return; }
        this._hold(this._voice([{ clip: "fin_enter", text: "Now press Enter to send it" }]), null);
    },

    _sent: function() {
        const tok = this._newToken();
        this.waitEnter = false;
        this._vStop();
        this._stopLine();
        this.winning = true;
        this.state = "CLEARED";
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this._render();
        const at = (ms, fn) => KC.skipAsk.later(ms, () => { if (this.dictationId === tok) fn(); });   // S2
        // The loudest Enter key in space, and its echo. Then the fleet goes out, ship by ship.
        [1, 0.5, 0.25, 0.12].forEach((v, i) => at(i * 260, () => this._sfx("sfx_lock_clunk", v)));
        at(1900, () => {
            if (KC.audio && KC.audio.playSynth) KC.audio.playSynth(18);
            for (let i = 0; i < 12; i++) this._blip(0.2 + i * 0.22, 1 - i / 12);
        });
        [1.3, 1, 0.75].forEach((r, i) => at(1900 + i * 900, () => this._sfx("inc_sfx_powerdown", 0.8, r)));
        at(6000, () => this._win());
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
        if (ch === want) { KC.track.hit(want, this.stage.kind !== "queue" && this.target.length === 1); this.keys += 1; this._right(1); return true; }

        const line = this._fluent(), now = Date.now();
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
                if (this.missRun === 0) { this._miss(want, ""); if (this.state !== "PLAYING") return false; }
                this.keys += 1;
                const left = on === 2 ? want : "";
                KC.track.moved();
                KC.track.hit(ch);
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

    _miss: function(want, ch) {
        KC.track.miss(want, ch);
        this.keys += 1;
        this.errors += 1;
        this.missRun += 1;
        this.lastMiss = Date.now();
        this._countMiss(want);
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
        if (!this.ordering) { this._rise(this.stage.miss); this._hurt(); }
        this._render();
    },

    _right: function(n) {
        const s = this.stage;
        const line = this._isLine(), keep = this._fluent() || this._isCode(), from = line ? this._wordStart() : 0;
        this._endHold();
        this._stopLine();
        if (!keep) this._vStop();                            // a code, a word or a line can be typed while it is read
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
        if (line && this.pos === 0) { this.lineStart = Date.now(); this.heldMs = 0; }
        if (!line && KC.audio && KC.audio.playSound) KC.audio.playSound('click');
        this.pos += n;
        if (!this.ordering) this._cure(s.cureLetter * n);
        this._render();
        if (this.pos >= this.target.length) { this._whole(); return; }
        if (line && this._wordStart() !== from) this._sayTarget("word");   // the next word
    },

    // A word, a code or a line is complete.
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
            this.lineMs += Date.now() - this.lineStart - this.heldMs;
            this.heldMs = 0;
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

    _isCode: function() { return !!this.target && /^[0-9]{4}$/.test(this.target); },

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

    // One word of a line, from position `at`, with "cap" before a capital and
    // its punctuation by name.
    _wordItems: function(at) {
        const w = this.target.slice(at).split(" ")[0], word = w.replace(/[^A-Za-z0-9]/g, "");
        return [{ clip: this._wordClip(w), text: (/^[A-Z]/.test(w) ? "cap " : "") + word }]
            .concat(w.slice(word.length).split("").map(c => this._keyItem(c)));
    },

    // Every word from position `at` to the end.
    _restItems: function(at) {
        let items = [];
        while (at < this.target.length) {
            items = items.concat(this._wordItems(at));
            const next = this.target.indexOf(" ", at);
            if (next === -1) break;
            at = next + 1;
        }
        return items;
    },

    // The word alone: the capitals and punctuation were said with the whole line.
    _plainWord: function() {
        const w = this.target.slice(this._wordStart()).split(" ")[0].replace(/[^A-Za-z0-9]/g, "");
        return { clip: this._wordClip(w.toLowerCase()), text: w };
    },

    _wordStart: function() {
        return this.target.lastIndexOf(" ", this.pos - 1) + 1;
    },

    // What to type. The clock waits until it has been said; a right key ends
    // the wait. `whole`: all of it again, not only what is left.
    _sayTarget: function(whole) {
        const want = this._wanted();
        if (!want || this.state !== "PLAYING") return;
        const t = this.target, k = this.stage.kind;
        if (k === "queue" || t.length === 1) { this._hold(this._voice([this.cue || this._keyItem(want)]), null); return; }
        if (this._isCode()) {
            const items = t.slice(whole === true ? 0 : this.pos).split("").map(d => this._keyItem(d));
            items.forEach(it => { it.gap = 0.12; });
            this._hold(this._voice(items), null);
            return;
        }
        if (k === "race") {                                  // the word, then its letters while the race is on
            const spell = t.slice(whole === true ? 0 : this.pos).split("").map(c => Object.assign(this._keyItem(c), { gap: 0.12 }));
            if (whole !== true) { this._voice(spell); return; }
            const word = { clip: "word_ju_" + t, text: t, gap: 0.2 };
            this._voice([word].concat(spell));
            const buf = this._buffer(word.clip);
            this._hold(buf ? buf.duration * 1000 + 100 : this._readMs(t), null);
            return;
        }
        if (!this._isLine()) { this._hold(this._voice(this._wordItems(0)), null); return; }   // "No." and "Sit"
        if (whole === true) {                                // all of it, then the word the player is on
            const i = GAME_DATA.final_answers.indexOf(t);
            const clip = i !== -1 ? "fin_answer_" + (i + 1) : "fin_answer_sign";
            const all = this._buffer(clip) ? [{ clip: clip, text: t }]
                : this._restItems(0).concat(i === -1 ? { clip: null, text: "then press Enter" } : []);
            all[all.length - 1].gap = 0.45;
            this._hold(this._voice(all.concat(this._plainWord())), null);
            return;
        }
        // On reaching a word, only the word. After a pause, also what is easy to
        // forget: a capital, or the punctuation that comes next.
        const pause = whole !== "word";
        this._hold(this._voice(pause && /[^A-Za-z0-9 ]/.test(want) ? [this._keyItem(want)]
            : pause && /[A-Z]/.test(want) ? this._wordItems(this._wordStart()) : [this._plainWord()]), null);
    },

    // The rest of a sentence, word by word.
    _sayRest: function() { this._hold(this._voice(this._restItems(this._wordStart())), null); },

    _infText: function() { return `Shutdown ${Math.round(this.infection)} percent.`; },

    // Space (not in lines), Up Arrow, Shift Tab: the meter, then the target.
    _repeat: function() {
        this.idleMs = 0;
        if (this.waitEnter) { this._hold(this._voice([{ clip: "fin_enter", text: "Now press Enter to send it" }]), null); return; }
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
        if (this._isLine()) { this._sayRest(); return; }
        if (this._isCode() || this.stage.kind === "race") { this._sayTarget(); return; }
        this._sayWhere(want);
    },

    // Slash, in a line or the race: spells the word being typed.
    _slashHelp: function() {
        this.idleMs = 0;
        if (!this._wanted() || this.holdThen) return;
        const at = this._isLine() ? this._wordStart() : 0;
        const word = this.target.slice(at).split(" ")[0];
        this._hold(this._voice(word.split("").map(c => this._keyItem(c))), null);
    },

    _sayWhere: function(want, got) {
        // A code this cuts short is said again from where the player is.
        const cut = this._isCode() && this.voiceEnds > Date.now();
        this._hold(this._voice([{ text: this._where(want, got) }]), cut ? () => this._sayTarget() : null);
    },

    /* ====================================================================
     *  Sounds (Web Audio): light switches clicking off are the meter.
     * ==================================================================== */

    // Film sound (v3.163.0): this boss plays its own music, so it can crash in,
    // drop under speech and stop dead. The game's music waits (ducked) until the
    // boss is left. Volume is the player's own music volume times `level`.
    // Brian's victory song goes in audio/music/bmu_victory.mp3; until it is
    // there, one of his Space Wonder songs plays.
    VICTORY_SRC: "audio/music/bmu_victory.mp3",
    HUM_SRC: "audio/mg_engine/eng_sfx_room.mp3",

    _soundOn: function() {
        this._soundOff();
        this.ownSound = true;
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(true);
    },

    _soundOff: function() {
        this._musicStop(0);
        Object.keys(this.loops || {}).forEach(k => this._loopStop(k));
        this._sfxStop();
        if (this.ownSound && KC.bgm && KC.bgm.duck) KC.bgm.duck(false);
        this.ownSound = false;
    },

    _run: function(a) {
        const p = a.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
        return a;
    },

    _musicVol: function(level) {
        const b = KC.bgm, base = b && b.volumeStages ? b.volumeStages[b.currentVolumeIndex] : 0.1;
        return Math.max(0, Math.min(0.7, base * level));
    },

    _music: function(kind, level) {
        this._musicStop(0);
        const song = (style) => `audio/music/mu_${style}${1 + Math.floor(Math.random() * 8)}.mp3`;
        const a = new Audio(kind === "victory" ? this.VICTORY_SRC : song("spacebattle"));
        if (kind === "victory") {
            a.loop = true;
            a.onerror = () => { a.onerror = null; if (this.musicA === a) { a.src = song("spacewonder"); this._run(a); } };
        } else a.onended = () => { if (this.musicA === a) { a.src = song("spacebattle"); this._run(a); } };
        a.volume = this._musicVol(level);
        this.musicA = this._run(a);
        this.musicKind = kind;
        this.musicLevel = level;
    },

    _musicTo: function(level, ms, then) {
        const a = this.musicA, from = this.musicLevel, n = Math.max(1, Math.round(ms / 50));
        if (this.musicTimer) clearInterval(this.musicTimer);
        this.musicTimer = null;
        if (!a) return;
        let i = 0;
        this.musicTimer = setInterval(() => {
            if (KC.skipAsk.held) return;                     // a question is up
            i += 1;
            this.musicLevel = from + (level - from) * i / n;
            a.volume = this._musicVol(this.musicLevel);
            if (i >= n) { clearInterval(this.musicTimer); this.musicTimer = null; if (then) then(); }
        }, 50);
    },

    _musicStop: function(ms) {
        const end = () => {
            if (this.musicTimer) clearInterval(this.musicTimer);
            this.musicTimer = null;
            if (this.musicA) { this.musicA.onended = this.musicA.onerror = null; this.musicA.pause(); }
            this.musicA = null;
            this.musicKind = null;
        };
        if (ms && this.musicA) this._musicTo(0, ms, end); else end();
    },

    // Sounds that can be stopped.
    _sfx: function(key, vol, rate) {
        const path = GAME_DATA.audio_bank[key];
        if (!path) return;
        const a = new Audio(path);
        a.volume = vol === undefined ? 1 : vol;
        if (rate) { a.preservesPitch = false; a.playbackRate = rate; }
        this.sfxOn = (this.sfxOn || []).filter(x => !x.ended && !x.paused).concat(a);
        this._run(a);
    },
    _sfxStop: function() { (this.sfxOn || []).forEach(a => a.pause()); this.sfxOn = []; },

    _loop: function(name, key, vol) {
        this._loopStop(name);
        const a = new Audio(GAME_DATA.audio_bank[key] || key);
        a.loop = true;
        a.volume = vol;
        this.loops = this.loops || {};
        this.loops[name] = this._run(a);
    },
    _loopStop: function(name) {
        if (!this.loops || !this.loops[name]) return;
        this.loops[name].pause();
        delete this.loops[name];
    },

    // The ship's hum: quieter and lower as decks go dark.
    _hum: function(vol, rate) {
        if (!this.loops || !this.loops.hum) this._loop("hum", this.HUM_SRC, vol);
        const a = this.loops.hum;
        a.volume = vol;
        a.preservesPitch = false;
        a.playbackRate = rate;
    },

    CLICK_GAIN: 0.5,         // Brian, 2026-12-19: as loud as The Virus's bubbles, was 0.09

    _bubbles: function(dt) {
        this.nextBubble -= dt;
        if (this.nextBubble > 0) return;
        const w = this.infection / 100;
        this.nextBubble = this._lerp(2800, 320, Math.pow(w, 0.8));
        this._blip(0, w);
    },

    // A mistake: a quick run of switches, at full volume even during speech, so
    // the damage is heard at once (Brian, 2026-12-19).
    _hurt: function() {
        if (this.state !== "PLAYING") return;                // shut down: that has its own clicks
        const w = this.infection / 100;
        for (let i = 0; i < 4; i++) this._blip(0.12 + i * 0.1, w, true);
        this.nextBubble = 520 + this._lerp(2800, 320, Math.pow(w, 0.8));
    },

    // One switch: click, clack. Quieter while something is being said. The fade
    // is slow for its length: a sound this short gets louder by lasting longer.
    _blip: function(delay, w, full) {
        const ctx = KC.audio && KC.audio.ctx;
        if (!ctx || ctx.state === "suspended") return;
        const vol = this.CLICK_GAIN * (!full && this.voiceEnds > Date.now() ? 0.55 : 1);
        const at = ctx.currentTime + delay;
        const tick = (f, t, len) => {
            const osc = ctx.createOscillator(), g = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.value = f;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(vol, t + 0.003);
            g.gain.exponentialRampToValueAtTime(vol * 0.02, t + len);
            g.gain.linearRampToValueAtTime(0, t + len + 0.01);
            osc.connect(g); g.connect(ctx.destination);
            osc.start(t); osc.stop(t + len + 0.02);
        };
        try {
            tick(this._lerp(1100, 1700, w), at, 0.04);
            tick(this._lerp(420, 620, w), at + 0.05, 0.09);
        } catch (err) { /* no click */ }
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */

    // The run is won: pay and save it once, before the ending plays.
    _settle: function() {
        if (this.settled) return this.settled;
        const firstTime = this._getRecord().commander !== true;
        const ms = Date.now() - this.startTime;
        const acc = this.keys ? Math.round(100 * Math.max(0, this.keys - this.errors) / this.keys) : 100;
        const wpm = this.lineMs > 0 ? Math.floor((this.lineChars / 5) / (this.lineMs / 60000)) : 0;
        const hard = KC.bossOptions.pay(this.opt);           // each harder option pays its own extra
        const blocks = KC.economy.pay({
            id: this.id, name: "The Final Exam", level: hard.names.length ? hard.names.join(" + ") : undefined, bonus: hard.extra, bonusLabel: hard.text,
            keys: this.keys, errors: this.errors, wpm: wpm || null, missed: this.missMap,
            durationMs: ms, result: "cleared", firstClear: firstTime
        }).vouchers;
        this._recordWin();
        this.settled = { firstTime: firstTime, ms: ms, acc: acc, wpm: wpm, hard: hard, blocks: blocks };
        return this.settled;
    },

    _finish: function() {
        const { firstTime, ms, acc, wpm, hard, blocks } = this._settle();
        this._endingSeen();                                  // Escape skips the rest of it
        this._newToken();
        this._vStop();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        this._sfxStop();
        this._loopStop("klaxon");
        this._loopStop("hum");
        if (this.musicKind === "victory") this._musicTo(1, 800); else this._soundOff();
        this.film = null;
        this.briefSkip = null;
        this._clearTyped();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");
        this.state = "COMPLETE";
        if (KC.hub && KC.hub.showVictory) KC.hub.showVictory("final_exam");

        const secs = Math.round(ms / 1000);
        const mins = Math.floor(secs / 60), rest = secs % 60;
        const b = this.outbreaks;
        const worst = Object.keys(this.missMap).sort((x, y) => this.missMap[y] - this.missMap[x]).slice(0, 3).map(c => this._keyItem(c).text);
        this.resultLines = [
            "The Final Exam: passed",
            firstTime ? "Title: Keyboard Commander, earned" : "Title: Keyboard Commander, already yours",
            `Restarts: ${b}${b ? ` (${GAME_DATA.final_stages.filter(s => this.outByStage[s.stage - 1]).map(s => `${s.name} ${this.outByStage[s.stage - 1]}`).join(", ")})` : ""}`,
            `Accuracy: ${acc}%`,
            `Speed on the sentences: ${wpm} words per minute`,
            `Highest shutdown: ${Math.round(this.highest)}%`,
            `Keys missed most: ${worst.length ? worst.join(", ") : "none"}`,
            `Time: ${mins} ${mins === 1 ? "minute" : "minutes"} ${rest} ${rest === 1 ? "second" : "seconds"}`,
            `Earned ${blocks} store vouchers${hard.tail}${KC.economy.voucherNote()}`,
            KC.RESULTS_EXIT_LINE
        ];
        this.resultIndex = 0;
        this._renderResults();
        const bText = b === 0 ? "with no restarts" : `with ${b} ${b === 1 ? "restart" : "restarts"}`;
        this._say(`You passed The Final Exam, ${bText}. ${firstTime ? "You are now the Keyboard Commander. " : ""}Accuracy ${acc} percent. ${wpm} words per minute on the sentences. You earned ${blocks} store vouchers${hard.tail}. Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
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
        if (this.film) { KC.els.displayText.textContent = `THE FINAL EXAM\n\n${this.film}\n\n[Enter: next line. Esc: ${this.chairOn || this.winning ? "skip the scene" : "leave"}]`; return; }
        const s = this.stage;
        const up = Math.round(this.infection), filled = Math.round(up / 5);
        const want = (this.state === "PLAYING") ? this._wanted() : null;
        let body = "";
        if (this.state === "OUTBREAK") body = "THE CREW IS SWITCHED OFF.\nCOMMANDER KEYBOARD IS REBOOTING THEM.";
        else if (this.waitEnter) body = `${GAME_DATA.final_no} ${GAME_DATA.final_sign}\n\nPRESS ENTER TO SEND IT`;
        else if (s.kind === "queue") body = `TYPE THE FIRST: [ ${this.queue.join(" ")} ]\nWON BACK: ${this.done} / ${s.count}`;
        else if (s.kind === "lines" || s.kind === "race" || s.kind === "codes") {
            body = `TYPE: ${this.target || "..."}\nTYPED: ${this.target ? this.target.slice(0, this.pos) : ""}_` + (want ? `\nNEXT: ${want === " " ? "Space" : want + "   " + this._where(want)}` : "");
            if (s.kind === "race") body += `\nAUTOPILOT: ${this.target ? this.target.slice(0, this.botPos) : ""}_`;
            if (!this.ordering) body += `\n${s.kind === "lines" ? "ANSWERS" : "DONE"}: ${this.done} / ${s.count}`;
        } else body = `TYPE: ${want ? `${this.cue ? this.cue.text + ": " : ""}${want}   ${this._where(want)}` : "..."}\n${s.kind === "fleet" ? "SHIPS" : "KEYS"}: ${this.issued} / ${s.count}`;
        const lit = s.deck ? s.deck - 1 : s.stage === 0 ? 0 : 5;
        const decks = this.chairOn ? "" : "DECKS: " + ["Garbage", "Crew", "Engineering", "Medbay", "Tactical"].map((d, i) => `${d} ${i < lit ? "ON" : "off"}`).join(" | ") + "\n";
        const meter = this.chairOn ? "" : `SHUTDOWN [${"#".repeat(filled)}${"-".repeat(20 - filled)}] ${up}%${this.ordering ? " (holding still)" : ""}\nRESTARTS: ${this.outbreaks}\n\n`;
        const keys = s.kind === "lines" ? "Up Arrow: repeat. Tab: the rest of the line. Slash: spell the word. Esc: leave" : "Space or Up Arrow: repeat and shutdown. Tab: where the key is. Esc: leave";
        KC.els.displayText.textContent =
            `THE FINAL EXAM — ${this.chairOn ? "" : `STAGE ${s.stage} OF 6: `}${s.name.toUpperCase()}${s.game ? ", " + s.game.toUpperCase() : ""}\n\n${decks}${meter}${body}${this.capsPaused ? "\n\nCAPS LOCK IS ON: fight paused" : ""}\n\n[${keys}]`;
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
 *  How to play, Taking the chair (the opening scene), the boss, four
 *  options, Start mission. Locked until the typing test is passed.
 * ========================================================================= */
if (KC.hub) Object.assign(KC.hub, {
    finalIndex:  1,
    finalCursor: 0,            // 0 = How to play, 1..n = a row, n+1 = Start mission
    finalRows:   ["chair", "boss", "voice", "speed", "hints", "chance"],   // the last four are options
    finalIntroId: "D05-FINAL",
    finalIntroSrc: "audio/intros/final.mp3",   // v3.160.0: Amelia (script: finalIntroText)
    finalIntroText: "The Final Exam, the Bridge Deck boss. The whole Chrome Armada is here, and it wants to switch off the crew. Take the Captain's Chair, and win back the ship in six stages. System Override: hear a system, type its first letter. A race: type each word before the Armada's autopilot does. Data Dump: letters and numbers pile up, and you type the oldest. Reboot codes: four numbers at a time. Interception: one ship at a time, one symbol each. And the Final Suggestion: the Armada gives a reason to switch off each of the crew, and you type the answer, word by word. The shutdown rises on its own, and every right key brings it down. You hear it as light switches clicking off: the faster they click, the worse it is. At 100 percent the crew is switched off, and you go back to the stage or the sentence you were on. Win, and you are the Keyboard Commander.",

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

    finalRowText: function(row, spoken) {
        if (KC.bossOptions.find("finalexam", row)) return KC.bossOptions.rowText("finalexam", row, spoken);
        const open = this.bossOpen(5);
        if (row === "chair") return `Taking the chair, the opening scene: ${!open ? "locked" : this.finalRecord().opening_seen === true ? "hear it again" : "not played yet. It also plays before your first fight"}`;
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
            : `${onHowto ? KC.setupHelp.HOWTO_ROW : this.finalRowText(rows[this.finalCursor - 1], true)}, row ${this.finalCursor + 1} of ${total}.`;
        const lead = isEntering ? `The Final Exam setup. Use the arrow keys to choose, Enter to begin. Press X to hear the mission instructions. Escape goes back to the deck hub. ${KC.setupHelp.HOWTO_NEW} ` : "";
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

// Story scenes in the Archive: the opening and the ending, once heard.
GAME_DATA.scenes = GAME_DATA.scenes || {};
GAME_DATA.scenes.final_chair  = { title: "The Final Exam: Taking the Chair", custom: (done) => KC.mission.finalexam.playScene("chair", done) };
GAME_DATA.scenes.final_ending = { title: "The Final Exam: the ending", custom: (done) => KC.mission.finalexam.playScene("ending", done) };
