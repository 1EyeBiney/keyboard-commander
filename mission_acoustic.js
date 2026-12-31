/* mission_acoustic.js - v0.1.0 (game v3.59.0)
 *
 * "Acoustic Analysis" — Crew Quarters Deck (Deck 1) unique mission. Sits on
 * the Garbage Deck menu for testing until decks are built.
 *
 * Story  : The virus has chewed holes in the crew's voice messages. Listen to
 *          each one and type the word lost under the static, so Snippy can
 *          deliver it.
 * Play   : A crew message plays with one word (two on Level 4) replaced by
 *          static. Type the missing word and press Enter. Right: the repaired
 *          message plays clean. Wrong: knock, the screen reader says what was
 *          typed, the message plays again. 2 misses: Snippy plays the clean
 *          missing word. 3 misses: the word is told and spelled, typed to move on. Space checks a typed word like Enter, and replays
 *          when nothing is typed (v3.203.0). Quiet player: repeat after 10 s, then every 15 s. Esc: kc_abandon.js.
 * Audio  : each message has two clips, made from ONE render:
 *            aa_<id>_gap  — the message with static over the missing word(s)
 *            aa_<id>_full — the clean message (the reward)
 *          Until a clip is in audio_bank the screen reader reads the message
 *          (the gap read as "static"), so the game is playable with no audio.
 *
 * Sentinel Compliance:
 *   S1 — strict === checks on state, keys and answers.
 *   S2 — every async VO step captures `dictationId` and aborts on token drift.
 *   S3 — stop() iterates timeouts, nulls token, clears idle timer, kills audio.
 *   S4 — `if (e.repeat) return;` is the absolute first gate in handleInput.
 *   S6 — exit path: stop() -> stopIntro -> stopActiveAudio -> flush -> enterHub.
 *   S7 — feedback uses KC.core.announce; no native modals.
 *   S8 — full functional blocks; no truncation placeholders.
 */

window.KC = window.KC || {};
KC.handlers = KC.handlers || {};
KC.mission  = KC.mission  || {};

/* =========================================================================
 *  1. GAME DATA — crew messages
 *  Gaps are written {like this}. `alt` lists other answers that also count.
 *  Level 1: 3-4 letter word, home row + top row letters only (this deck's keys).
 *  Level 2: 5-7 letter word, home row + top row letters only.
 *  Level 3: any letters, longer messages.
 *  Level 4: two gaps, filled one at a time.
 * ========================================================================= */
window.GAME_DATA = window.GAME_DATA || {};

GAME_DATA.acoustic_messages = [
    // ---------------- Level 1 ----------------
    { id: "l1_key",  level: 1, text: "Cadet, your room {key} is waiting at the front desk." },
    { id: "l1_tea",  level: 1, text: "The galley is out of coffee, so we only have {tea} today." },
    { id: "l1_wet",  level: 1, text: "Please walk slowly. The floor in the hall is still {wet}." },
    { id: "l1_pie",  level: 1, text: "Dessert tonight is apple {pie} with ice cream." },
    { id: "l1_rest", level: 1, text: "Lights out at ten. Keep the noise down and get some {rest}." },
    { id: "l1_toy",  level: 1, text: "Somebody left a {toy} robot in the laundry room. It keeps beeping." },
    { id: "l1_hot",  level: 1, text: "Careful, the shower water is very {hot}. Engineering is turning it down." },
    { id: "l1_salt", level: 1, text: "The soup needs more {salt}, says the cook. Sorry about lunch." },
    { id: "l1_red",  level: 1, text: "If you hear the {red} alert siren, walk to your station." },
    { id: "l1_door", level: 1, text: "Remember to lock your cabin {door} before the night shift." },
    { id: "l1_day",  level: 1, text: "Please water the plants in the garden every {day}." },
    { id: "l1_fish", level: 1, text: "The tank in the lounge is hungry. Who wants to feed the {fish}?" },
    { id: "l1_desk", level: 1, text: "Your {desk} lamp is flickering. A new bulb is on the way." },
    { id: "l1_soap", level: 1, text: "The washroom is out of {soap}. Please wash your hands in the galley." },
    { id: "l1_loud", level: 1, text: "Please turn the music down in cabin nine. It is far too {loud}." },

    // ---------------- Level 2 ----------------
    { id: "l2_guitar",  level: 2, text: "Ensign Lee brought her {guitar}. Sing along in the lounge tonight." },
    { id: "l2_quiet",   level: 2, text: "Please keep it {quiet} in the halls. The night shift is sleeping." },
    { id: "l2_water",   level: 2, text: "Don't forget to drink plenty of {water} after your workout." },
    { id: "l2_sugar",   level: 2, text: "The coffee tastes bitter. Can someone add some {sugar}?" },
    { id: "l2_paper",   level: 2, text: "The printer is out of {paper} again. Who printed four hundred cat pictures?" },
    { id: "l2_party",   level: 2, text: "Surprise birthday {party} for the captain at seven. Keep it a secret!" },
    { id: "l2_story",   level: 2, text: "Grandpa Joe will read a bedtime {story} in cabin twelve." },
    { id: "l2_pillow",  level: 2, text: "My bed has no {pillow}. Where am I supposed to rest my head?" },
    { id: "l2_ladder",  level: 2, text: "Bring a {ladder} to the lounge. The light on the high ceiling is out." },
    { id: "l2_spider",  level: 2, text: "There is a big {spider} in the shower. It has eight hairy legs." },
    { id: "l2_tired",   level: 2, text: "Cadet, you sound {tired}. Go to bed early tonight." },
    { id: "l2_sweater", level: 2, text: "Wear a warm wool {sweater}. The heater in the gym is broken.", alt: ["jumper"] },
    { id: "l2_photo",   level: 2, text: "Smile! The crew {photo} is at noon on the main deck." },
    { id: "l2_letter",  level: 2, text: "A {letter} came for you, in a real paper envelope with a stamp." },
    { id: "l2_turkey",  level: 2, text: "Thanksgiving dinner is roast {turkey} with gravy and potatoes." },

    // ---------------- Level 3 ----------------
    { id: "l3_library",   level: 3, text: "The ship's {library} is open late tonight. Please return your books by Friday." },
    { id: "l3_badge",     level: 3, text: "Lieutenant Deiter wants every crew member to wear a security {badge} at all times." },
    { id: "l3_popcorn",   level: 3, text: "Movie night in the lounge. Bring {popcorn}, a blanket and your best laugh." },
    { id: "l3_microwave", level: 3, text: "The galley {microwave} is broken. Somebody tried to heat a metal fork in it." },
    { id: "l3_elevator",  level: 3, text: "The {elevator} to Deck two is locked. Only Lieutenant Deiter can open it.", alt: ["lift"] },
    { id: "l3_teeth",     level: 3, text: "A reminder from the medbay: brush your {teeth} twice a day." },
    { id: "l3_chocolate", level: 3, text: "The snack machine took my coin and kept my {chocolate} bar." },
    { id: "l3_clothes",   level: 3, text: "Laundry day! Put your dirty {clothes} in the basket by the door." },
    { id: "l3_garden",    level: 3, text: "The {garden} on this deck grew a giant tomato. Come and see it." },
    { id: "l3_umbrella",  level: 3, text: "Bring an {umbrella}. The sprinklers in the hallway are acting up again." },
    { id: "l3_board",     level: 3, text: "Chess club meets on Tuesday. Bring your own {board} and pieces." },
    { id: "l3_noise",     level: 3, text: "The water fountain makes a strange {noise}, like a duck with a cold.", alt: ["sound"] },
    { id: "l3_blanket",   level: 3, text: "Please return the {blanket} you borrowed. It is freezing in cabin six." },
    { id: "l3_hands",     level: 3, text: "Doctor Mills says to wash your {hands} before every meal." },
    { id: "l3_toilet",    level: 3, text: "Snippy says the {toilet} on Deck four is fixed. Please stop flushing it so hard." },

    // ---------------- Level 4 — two gaps ----------------
    { id: "l4_eggs",      level: 4, text: "Breakfast today is scrambled {eggs} and buttered {toast}." },
    { id: "l4_sink",      level: 4, text: "After dinner, please put your {dirty} dishes in the {sink}." },
    { id: "l4_bridge",    level: 4, text: "The {captain} wants every officer up on the {bridge} at nine." },
    { id: "l4_cake",      level: 4, text: "Happy {birthday}, Ensign Park! There is chocolate {cake} in the lounge." },
    { id: "l4_fridge",    level: 4, text: "The ship's {cat} climbed on top of the {fridge} again and won't come down." },
    { id: "l4_jelly",     level: 4, text: "Peanut {butter} and {jelly} sandwiches are back on the lunch menu.", alt: [[], ["jam"]] },
    { id: "l4_pepper",    level: 4, text: "Salt and {pepper} are now on every {table} in the mess hall." },
    { id: "l4_music",     level: 4, text: "The {music} in the lounge is too {loud}. Please turn it down." },
    { id: "l4_bread",     level: 4, text: "Every {morning}, the cook bakes fresh {bread} in the galley oven." },
    { id: "l4_fire",      level: 4, text: "The {fire} drill starts at {noon} today. Please stay calm." },
    { id: "l4_shoes",     level: 4, text: "For inspection, tuck in your {shirt} and tie your {shoes}." },
    { id: "l4_toothpaste",level: 4, text: "Pack your {toothbrush} and {toothpaste} for your medbay check up." },
    { id: "l4_door",      level: 4, text: "Knock {twice} on the {door} before you enter the captain's room." },
    { id: "l4_midnight",  level: 4, text: "Lights {out} at {midnight}, and no loud music after that.", alt: [["off"], []] },
    { id: "l4_helmet",    level: 4, text: "Always wear your {helmet} when you go {outside} the ship." }
];

// Snippy's lines before the clean missing word on a 2nd miss (random, never
// the same twice in a row). Script voice/scripts/acoustic_snippy_01.txt.
GAME_DATA.acoustic_hintVO = [
    "aa_hint_1_sn", "aa_hint_2_sn", "aa_hint_3_sn", "aa_hint_4_sn",
    "aa_hint_5_sn", "aa_hint_6_sn", "aa_hint_7_sn", "aa_hint_8_sn"
];

// Messages per play for each level (shuffled grab bag, no repeats in a play).
GAME_DATA.acoustic_levelPick = { 1: 6, 2: 6, 3: 6, 4: 6 };

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.acoustic
 *  Dual-attachment per .rules/namespacing.md: input/event orchestration only.
 *  Letters and Backspace are NOT prevented, so they reach #input-trap and the
 *  screen reader echoes them as typed (same as Keyboard Commander's race).
 * ========================================================================= */
KC.handlers.acoustic = {

    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (ABSOLUTE first gate) --------------------
        if (e.repeat) return;

        const m = KC.mission.acoustic;

        // Esc is handled by the engine's ACTIVE_TYPING killswitch, which calls
        // endMission below.
        if (e.key === "Escape") return;

        // Space tip — Enter skips it; other keys get the wait tick.
        if (m.state === "TIP") {
            e.preventDefault();
            if (e.key === "Enter") m._skipTip();
            else if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
            return;
        }

        // Results screen — Enter: setup screen to play again (v3.60.0).
        // Escape is the engine killswitch -> Hub.
        // v3.62.0: Up/Down read the results one line at a time.
        if (m.state === "COMPLETE") {
            e.preventDefault();
            if (e.key === "Enter") m.replayFromResults();
            else if (e.key === "ArrowDown") m._reviewResults(1);
            else if (e.key === "ArrowUp") m._reviewResults(-1);
            return;
        }

        if (m.state !== "LISTENING") {
            // Between messages (the repaired message is playing): ignore keys.
            e.preventDefault();
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
            return;
        }

        if (e.key === "Enter") {
            e.preventDefault();
            m._submit();
            return;
        }

        // v3.203.0 (Brian): Space after a typed word checks it, like Enter. It
        // used to replay and keep the letters, so a tester who ended each word
        // with Space never had one checked, and his tries ran together.
        if (e.key === " " && m.buffer !== "") {
            e.preventDefault();
            m._submit();
            return;
        }
        // v3.86.0 (Brian): Shift Tab or Up Arrow replay the message, like
        // Space. Slash spells what you have typed so far (once the word has
        // been given on the 3rd miss, it spells that word). Plain Tab does
        // nothing here: spelling the missing word would give it away.
        if (e.key === " " || e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
            e.preventDefault();
            m._replayMessage();
            return;
        }
        if (e.key === "/") {
            e.preventDefault();
            m._spellTyped();
            return;
        }

        if (e.key === "Backspace") {
            m._backspace();
            return;
        }

        // Letters and the apostrophe only. Everything else is ignored.
        if (typeof e.key === "string" && e.key.length === 1 && /^[a-zA-Z']$/.test(e.key)) {
            m._typeChar(e.key.toLowerCase());
            return;
        }
        if (typeof e.key === "string" && e.key.length === 1) e.preventDefault();
    },

    // Engine hook: KC.mission.abortActiveMission() calls endMission on the
    // active handler (Esc). Penalty-free, no fail screen.
    endMission: function() {
        KC.mission.acoustic.exitToHub();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.acoustic
 * ========================================================================= */
KC.mission.acoustic = {
    id: "D01-MISSION-ACOUSTIC",

    /* -------- runtime fields -------- */
    isActive:      false,
    state:         "IDLE",     // IDLE | TIP | PLAYING | LISTENING | REPAIRED | COMPLETE | EXITING
    dictationId:   null,       // S2 cancellation token
    timeouts:      [],         // S3 timer registry
    idleTimer:     null,
    queue:         [],         // this play's messages
    msgIndex:      0,
    gapIndex:      0,          // which gap of the current message (Level 4 has two)
    current:       null,       // { id, text, answers: [[...],[...]], spokenGap, spokenFull, display }
    buffer:        "",
    gapMisses:     0,          // misses on the current gap
    revealed:      false,      // the word was given on the 3rd miss
    hintDue:       false,      // 2nd miss: the clean word has not been heard to its end yet
    lastHint:      null,       // last Snippy hint line (no repeats in a row)
    level:         1,
    firstTry:      0,          // gaps right on the first try
    solved:        [0, 0, 0, 0],   // words right on the first try, the second, after Snippy's hint, after being told
    totalGaps:     0,
    totalMisses:   0,

    IDLE_FIRST_MS:  10000,
    IDLE_REPEAT_MS: 15000,

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    init: function(config) {
        this.stop();                                         // S3

        const all = Array.isArray(GAME_DATA.acoustic_messages) ? GAME_DATA.acoustic_messages : [];
        const lvl = (config && typeof config.level === "number") ? config.level : 1;
        const pool = all.filter(msg => msg.level === lvl);

        for (let i = pool.length - 1; i > 0; i--) {           // Fisher-Yates
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
        }
        const picks = GAME_DATA.acoustic_levelPick || {};
        const n = (typeof picks[lvl] === "number") ? picks[lvl] : pool.length;
        this.queue = pool.slice(0, n).map(msg => this._parse(msg));

        this.isActive    = true;
        this.level       = lvl;
        this.msgIndex    = 0;
        this.gapIndex    = 0;
        this.current     = null;
        this.buffer      = "";
        this.gapMisses   = 0;
        this.revealed    = false;
        this.firstTry    = 0;
        this.solved      = [0, 0, 0, 0];
        this.totalGaps   = 0;
        this.totalMisses = 0;
        this.keys        = 0;                // v3.155.0: for the session log
        this.startTime   = Date.now();
        this.state       = "IDLE";
        this._renderStatusBar();
    },

    start: function() {
        if (!this.isActive) return;
        if (!this.queue.length) {
            if (KC.core && KC.core.announce) this._say("No messages found. Returning to Hub.");
            const t = setTimeout(() => this.exitToHub(), 1800);
            this.timeouts.push(t);
            return;
        }
        this._playTip();
    },

    // Once per session: how to play. Enter skips. Uses a clip when one exists,
    // otherwise the screen reader reads it.
    _playTip: function() {
        this.state = "TIP";
        const tok = this._newToken();
        const tip = "Type the missing word and press Enter. Press the Spacebar any time to hear the message again.";
        if (KC.els && KC.els.displayText) {
            KC.els.displayText.textContent = `${tip}\n\n[Press Enter to skip]`;
        }
        this._playClip("aa_tip", tip, 4500, () => {
            if (this.dictationId !== tok) return;            // S2
            this._beginMessage(0);
        });
    },

    _skipTip: function() {
        if (this.state !== "TIP") return;                    // S1
        this._newToken();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        this._beginMessage(0);
    },

    stop: function() {
        this.state = "EXITING";
        this.dictationId = null;
        if (Array.isArray(this.timeouts)) this.timeouts.forEach(clearTimeout);
        this.timeouts = [];
        this._clearIdle();
        this.isActive = false;
        this.current  = null;
        this.buffer   = "";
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
        if (KC.hub && KC.hub.enterAcousticSetup)  KC.hub.enterAcousticSetup(true);
    },

    /* ====================================================================
     *  Messages
     * ==================================================================== */

    // "Lunch is {pizza} today." -> answers [["pizza"]], spoken with "static".
    _parse: function(msg) {
        const answers = [];
        const alts = Array.isArray(msg.alt) ? msg.alt : [];
        let gapNo = 0;
        const spokenGap = msg.text.replace(/\{([^}]+)\}/g, (all, word) => {
            const a = [word.toLowerCase()];
            // alt is either a flat list (one-gap message) or a list per gap.
            const extra = Array.isArray(alts[gapNo]) ? alts[gapNo]
                        : (gapNo === 0 && alts.length && typeof alts[0] === "string") ? alts : [];
            extra.forEach(x => { if (typeof x === "string") a.push(x.toLowerCase()); });
            answers.push(a);
            gapNo += 1;
            return "static";
        });
        const spokenFull = msg.text.replace(/\{([^}]+)\}/g, "$1");
        return { id: msg.id, text: msg.text, answers: answers, spokenGap: spokenGap, spokenFull: spokenFull };
    },

    _beginMessage: function(idx) {
        if (idx >= this.queue.length) {
            this._onComplete();
            return;
        }
        this.msgIndex  = idx;
        this.gapIndex  = 0;
        this.current   = this.queue[idx];
        this._resetGap();
        this._renderStatusBar();
        this._render();
        this._playGapMessage(this.IDLE_FIRST_MS);
    },

    _resetGap: function() {
        this.buffer    = "";
        this.gapMisses = 0;
        this.revealed  = false;
        this.hintDue   = false;
        if (KC.input && KC.input.flush) KC.input.flush();
    },

    // Plays the message with static. Input is armed at once, so a player who
    // already knows the word can type over it; the idle timer arms when the
    // clip ends.
    _playGapMessage: function(nextIdleMs) {
        if (!this.current) return;
        this._clearIdle();
        const tok = this._newToken();
        this.state = "LISTENING";
        const wait = (typeof nextIdleMs === "number") ? nextIdleMs : this.IDLE_FIRST_MS;
        const est = 1500 + this.current.spokenGap.length * 60;
        this._playClip(`aa_${this.current.id}_gap`, this.current.spokenGap, est, () => {
            if (this.dictationId !== tok) return;            // S2
            this._armIdle(wait);
        });
    },

    _replayMessage: function() {
        if (this.state !== "LISTENING") return;              // S1
        // v3.203.0: a replay key during the 2nd miss hint used to cancel it for
        // good. Now it starts the hint again until the word has been heard.
        if (this.hintDue) {
            this._clearIdle();
            this._playWordHint(null, this.current.answers[this.gapIndex][0], this._newToken());
            return;
        }
        this._playGapMessage(this.IDLE_FIRST_MS);
    },

    // v3.86.0: Slash.
    _spellTyped: function() {
        if (this.state !== "LISTENING") return;              // S1
        this._clearIdle();
        const spell = (w) => w.toUpperCase().split("").join(" ");
        let msg;
        if (this.revealed) {
            const word = this.current.answers[this.gapIndex][0];
            msg = `The word is ${word}, spelled ${spell(word)}.` + (this.buffer ? ` You have typed ${spell(this.buffer)}.` : "");
        } else {
            msg = this.buffer ? `You have typed ${spell(this.buffer)}.` : "Nothing typed yet.";
        }
        this._say(msg);
        this._armIdle(this.IDLE_FIRST_MS);
    },

    /* ====================================================================
     *  Typing
     * ==================================================================== */

    _typeChar: function(ch) {
        this._clearIdle();
        this.keys += 1;
        this.buffer += ch;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('click');
        this._render();
        this._armIdle(this.IDLE_FIRST_MS);
    },

    _backspace: function() {
        this._clearIdle();
        if (this.buffer.length) {
            this.buffer = this.buffer.slice(0, -1);
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
        }
        this._render();
        this._armIdle(this.IDLE_FIRST_MS);
    },

    _submit: function() {
        this._clearIdle();
        const typed = this.buffer.trim().toLowerCase();
        if (typed === "") {
            if (KC.core && KC.core.announce) this._say("Type the missing word first, then press Enter.");
            this._armIdle(this.IDLE_FIRST_MS);
            return;
        }
        const answers = this.current.answers[this.gapIndex] || [];
        KC.track.word(typed, answers);                       // v3.224.0
        if (answers.indexOf(typed) !== -1) {                 // S1: exact match only
            this._onCorrect();
        } else {
            this._onWrong(typed);
        }
    },

    _onCorrect: function() {
        const tok = this._newToken();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
        this.totalGaps += 1;
        this.solved[Math.min(this.gapMisses, 3)] += 1;
        if (this.gapMisses === 0 && !this.revealed) this.firstTry += 1;

        // More gaps in this message (Level 4): move to the next one.
        if (this.gapIndex + 1 < this.current.answers.length) {
            this.gapIndex += 1;
            this._resetGap();
            this.state = "LISTENING";
            this._render();
            if (KC.core && KC.core.announce) this._say("Correct. Now the second missing word.");
            this._armIdle(this.IDLE_FIRST_MS);
            return;
        }

        // Message repaired: the clean version plays, then the next message.
        this.state = "REPAIRED";
        this.buffer = "";
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render(true);
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            const est = 1500 + this.current.spokenFull.length * 60;
            this._playClip(`aa_${this.current.id}_full`, this.current.spokenFull, est, () => {
                if (this.dictationId !== tok) return;        // S2
                const t2 = setTimeout(() => {
                    if (this.dictationId !== tok) return;    // S2
                    this._beginMessage(this.msgIndex + 1);
                }, 700);
                this.timeouts.push(t2);
            });
        }, 600);
        this.timeouts.push(t);
    },

    // Hint ladder (Brian, 7 Dec 2026):
    //   miss 1: "You typed X. Try again." then the message replays.
    //   miss 2: "You typed X." then a Snippy line (random, never the same
    //           twice in a row) and the missing word itself, clipped clean
    //           from the same take (aa_<id>_w<n>).
    //   miss 3: the word is told and spelled; type it to move on.
    _onWrong: function(typed) {
        const tok = this._newToken();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        const wrongKey = GAME_DATA.archive_letterFeedback && GAME_DATA.archive_letterFeedback.wrong;
        if (wrongKey && KC.audio && KC.audio.playSFX) KC.audio.playSFX(wrongKey);
        else if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');

        this.gapMisses   += 1;
        this.hintDue      = (this.gapMisses === 2);
        this.totalMisses += 1;
        const word = this.current.answers[this.gapIndex][0];
        this.buffer = "";
        if (KC.input && KC.input.flush) KC.input.flush();
        this.state = "LISTENING";
        this._render();

        if (this.gapMisses === 2) {
            this._playWordHint(typed, word, tok);
            return;
        }

        let msg = `You typed ${typed}. Try again.`;
        if (this.gapMisses >= 3) {
            this.revealed = true;
            msg = `You typed ${typed}. The word is ${word}, spelled ${word.toUpperCase().split("").join(" ")}. Type ${word} and press Enter.`;
        }
        if (KC.core && KC.core.announce) this._say(msg);

        // Replay the message once the screen reader has had time to speak,
        // unless the player has already started typing.
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (this.state !== "LISTENING") return;          // S1
            if (this.buffer !== "") return;
            this._playGapMessage(this.IDLE_FIRST_MS);
        }, 1200 + msg.length * 55);
        this.timeouts.push(t);
    },

    // 2nd miss: Snippy's line, then the clean missing word. Missing clips fall
    // back to the screen reader so the hint still works before audio exists.
    _playWordHint: function(typed, word, tok) {
        if (typed && KC.core && KC.core.announce) this._say(`You typed ${typed}.`);
        const lines = GAME_DATA.acoustic_hintVO || [];
        let pick = null;
        if (lines.length) {
            pick = lines[Math.floor(Math.random() * lines.length)];
            if (lines.length > 1 && pick === this.lastHint) pick = lines[(lines.indexOf(pick) + 1) % lines.length];
            this.lastHint = pick;
        }
        const wordKey = `aa_${this.current.id}_w${this.gapIndex + 1}`;
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            const playWord = () => {
                if (this.dictationId !== tok) return;        // S2
                this._playClip(wordKey, `The missing word is ${word}.`, 2500, () => {
                    if (this.dictationId !== tok) return;    // S2
                    this.hintDue = false;
                    this._armIdle(this.IDLE_FIRST_MS);
                });
            };
            if (pick) this._playClip(pick, "Snippy recovered the missing word. Listen.", 2500, playWord);
            else playWord();
        }, typed ? 1400 + typed.length * 80 : 0);
        this.timeouts.push(t);
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */

    _onComplete: function() {
        this._newToken();
        this._clearIdle();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
        this.state = "COMPLETE";
        const msgs = this.queue.length;
        const gaps = this.totalGaps;
        const first = this.firstTry;
        const blocks = this._payReward();
        this._recordPlay();

        const msgTxt = (msgs === 1) ? "1 message" : `${msgs} messages`;
        const firstTxt = `${first} of ${gaps} words on the first try`;
        this.resultLines = [
            "Messages restored",
            `Level ${this.level}`,
            `Messages restored: ${msgs}`,
            `First try: ${first} of ${gaps}`,
            ...["Second try", "After Snippy's hint", "After being told the word"]
                .map((t, i) => [t, this.solved[i + 1]]).filter(x => x[1] > 0).map(x => `${x[0]}: ${x[1]} of ${gaps}`),
            `Misses: ${this.totalMisses}`,
            this.payLine || `Earned ${blocks} Data Blocks`
        ];
        this.resultLines.push(KC.RESULTS_EXIT_LINE);   // v3.94.0: the last review line is the exit instruction
        this.resultIndex = 0;
        this._renderResults();
        if (KC.core && KC.core.announce) {
            this._say(`All messages delivered. You restored ${msgTxt}, with ${firstTxt}. ${this.payLine} Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
        }
    },

    // v3.62.0: results screen review, one line per Up/Down press.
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

    // v3.120.0: one payout rule (KC.economy). Accuracy is words right first try.
    // v3.204.0 (Brian): finishing always pays. Every word adds a share, by how
    // many tries it took (KC.economy.TABLE.words).
    _payReward: function() {
        const acc = this.totalGaps ? (100 * this.firstTry / this.totalGaps) : 0;
        const credit = KC.economy.TABLE.words.credit;
        const share = this.totalGaps ? this.solved.reduce((n, c, i) => n + c * credit[i], 0) / this.totalGaps : 0;
        const pay = KC.economy.pay({
            wordShare: share,
            id: this.id, name: "Acoustic Analysis", level: this.level,
            accuracy: acc, keys: 0, typed: this.keys, durationMs: Date.now() - this.startTime, result: "finished",
            // v3.169.0: a level is won the first time half its words are right first try.
            firstClear: acc >= KC.economy.TABLE.minAccuracy && !((((KC.state.profile.mission_records || {})[this.id] || {}).best_first_try || {})[`level_${this.level}`] >= KC.economy.TABLE.minAccuracy)
        });
        this.payLine = pay.line;
        return pay.blocks;
    },

    // Counts finished plays.
    // Saving here also commits the Data Blocks from _payReward.
    _recordPlay: function() {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        const rec = p.mission_records[this.id] || { completions: 0, best_first_try: {} };
        rec.completions = (rec.completions || 0) + 1;
        rec.best_first_try = rec.best_first_try || {};
        const key = `level_${this.level}`;
        const pct = this.totalGaps ? Math.round(100 * this.firstTry / this.totalGaps) : 0;
        if (typeof rec.best_first_try[key] !== "number" || pct > rec.best_first_try[key]) {
            rec.best_first_try[key] = pct;
        }
        p.mission_records[this.id] = rec;
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    /* ====================================================================
     *  Helpers
     * ==================================================================== */

    // Visual only (textContent). The sentence is shown with blanks for
    // low-vision players; the screen reader is not routed here.
    _render: function(repaired) {
        if (!KC.els || !KC.els.displayText || !this.current) return;
        let gapNo = 0;
        const shown = this.current.text.replace(/\{([^}]+)\}/g, (all, word) => {
            const here = gapNo;
            gapNo += 1;
            if (repaired === true || here < this.gapIndex) return word.toUpperCase();
            if (here === this.gapIndex) return "[ " + (this.buffer ? this.buffer : "_____") + " ]";
            return "[ _____ ]";
        });
        const n = this.current.answers.length;
        const head = `MESSAGE ${this.msgIndex + 1} OF ${this.queue.length}` + (n > 1 ? ` — GAP ${this.gapIndex + 1} OF ${n}` : "");
        const foot = (repaired === true) ? "Message repaired." : "[Type the word, Enter or Space to check, Up Arrow to replay, Slash to spell what you typed, Esc to leave]";
        KC.els.displayText.textContent = `${head}\n\n${shown}\n\n${foot}`;
    },

    _renderStatusBar: function() {
        if (!KC.els || !KC.els.statusBar) return;
        KC.els.statusBar.textContent = `Acoustic Analysis — Level ${this.level}`;
    },

    // v3.59.1: Screen readers skip a live-region update whose text is the
    // same as before (e.g. "You typed tee. Try again." twice). Repeated text
    // is cleared first and written back a moment later so it is always read.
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
    },

    _clearIdle: function() {
        if (this.idleTimer) clearTimeout(this.idleTimer);
        this.idleTimer = null;
    },

    _armIdle: function(ms) {
        this._clearIdle();
        if (!this.isActive || this.state !== "LISTENING") return;    // S1
        this.idleTimer = setTimeout(() => {
            this.idleTimer = null;
            if (!this.isActive || this.state !== "LISTENING") return;  // S1
            // v3.203.0: a word is typed but not checked. Say so, instead of
            // replaying the message as if nothing had been typed.
            if (this.buffer !== "") {
                this._say(`You have typed ${this.buffer}. Press Enter or Space to check it, or Backspace to change it.`);
                this._armIdle(this.IDLE_REPEAT_MS);
                return;
            }
            this._playGapMessage(this.IDLE_REPEAT_MS);
        }, ms);
        this.timeouts.push(this.idleTimer);
    },

    // Plays an audio_bank clip; if it is missing, the screen reader reads
    // `text` and the callback fires after `estMs` (a rough speaking time).
    _playClip: function(key, text, estMs, callback) {
        const cb = (typeof callback === "function") ? callback : function () {};
        const has = GAME_DATA.audio_bank && GAME_DATA.audio_bank[key];
        if (has && KC.audio && typeof KC.audio.playAudio === "function") {
            KC.audio.playAudio(key, "", cb);
            return;
        }
        if (KC.core && KC.core.announce) this._say(text);
        const t = setTimeout(cb, estMs);
        this.timeouts.push(t);
    }
};
