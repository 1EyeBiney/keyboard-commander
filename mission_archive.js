/* mission_archive.js - v0.9.0 (game v3.57.0)
 *
 * "The Earth Archive" — Library Mode (parallel track; does NOT feed 9-Quadrant career).
 *
 * Audience : Visually impaired users, ESL learners, absolute keyboard beginners.
 * Pacing   : Zero time pressure. Educational/exploratory.
 * Lore     : Snippy defragments Ancient Earth Archives; Amelia prompts Cadet to
 *            type simple animal names from audio cues.
 *
 * Sentinel Compliance:
 *   S1 — strict === checks on state + key matches.
 *   S2 — every async VO chain captures `dictationId` and aborts on token drift.
 *   S3 — stop() iterates timeouts, nulls token, calls stopActiveAudio().
 *   S4 — `if (e.repeat) return;` is the absolute first gate in handleInput.
 *   S6 — exit path defers to KC.input + KC.mission.abortActiveMission (engine-driven).
 *   S7 — feedback uses KC.core.announce / VO bank; no native modals.
 *   S8 — full functional blocks; no truncation placeholders.
 */

window.KC = window.KC || {};
KC.handlers = KC.handlers || {};
KC.mission  = KC.mission  || {};

/* =========================================================================
 *  1. GAME DATA — Vocabulary + Feedback Banks
 *  Additive only. Live keys must remain verbatim (audio key contract).
 * ========================================================================= */
window.GAME_DATA = window.GAME_DATA || {};

GAME_DATA.archive_vocab = [
    // ---------------- Level 1 — three-letter animals (v3.53.0) ----------------
    // Each word: animal sound, then Belle's intro ("Listen! That's a dog! Let's
    // spell dog."), then the first letter + finger guide. No per-word locate or
    // success clip: the first letter uses char_x + guide_x, and finishing the
    // word replays the animal sound.
    { id: "dog", word: "DOG", volume: 1,
      audio: { sound: "sfx_animal_dog", cue: "intro_dog_snu" } },
    { id: "cat", word: "CAT", volume: 1,
      audio: { sound: "sfx_animal_cat", cue: "intro_cat_snu" } },
    { id: "cow", word: "COW", volume: 1,
      audio: { sound: "sfx_animal_cow", cue: "intro_cow_snu" } },
    { id: "pig", word: "PIG", volume: 1,
      audio: { sound: "sfx_animal_pig", cue: "intro_pig_snu" } },
    { id: "owl", word: "OWL", volume: 1,
      audio: { sound: "sfx_animal_owl", cue: "intro_owl_snu" } },
    { id: "bee", word: "BEE", volume: 1,
      audio: { sound: "sfx_animal_bee", cue: "intro_bee_snu" } },
    { id: "hen", word: "HEN", volume: 1,
      audio: { sound: "sfx_animal_hen", cue: "intro_hen_snu" } },
    { id: "fox", word: "FOX", volume: 1,
      audio: { sound: "sfx_animal_fox", cue: "intro_fox_snu" } },

    // ---------------- Level 2 — four-letter animals (v3.54.0) ----------------
    // Bear and Lion keep their original locate and success clips; the rest play
    // like Level 1 (sound, intro, first letter + guide, sound again at the end).
    { id: "duck", word: "DUCK", volume: 2,
      audio: { sound: "sfx_animal_duck", cue: "intro_duck_snu" } },
    { id: "frog", word: "FROG", volume: 2,
      audio: { sound: "sfx_animal_frog", cue: "intro_frog_snu" } },
    { id: "wolf", word: "WOLF", volume: 2,
      audio: { sound: "sfx_animal_wolf", cue: "intro_wolf_snu" } },
    { id: "goat", word: "GOAT", volume: 2,
      audio: { sound: "sfx_animal_goat", cue: "intro_goat_snu" } },
    { id: "lamb", word: "LAMB", volume: 2,
      audio: { sound: "sfx_animal_lamb", cue: "intro_lamb_snu" } },
    { id: "crow", word: "CROW", volume: 2,
      audio: { sound: "sfx_animal_crow", cue: "intro_crow_snu" } },
    { id: "dove", word: "DOVE", volume: 2,
      audio: { sound: "sfx_animal_dove", cue: "intro_dove_snu" } },
    { id: "seal", word: "SEAL", volume: 2,
      audio: { sound: "sfx_animal_seal", cue: "intro_seal_snu" } },
    {
        id: "bear",
        word: "BEAR",
        volume: 2,
        audio: {
            cue:     "intro_bear_snu",     // Belle's intro for the animal
            prompt:  "locate_b_snu",       // "Locate B" — first-letter prompt
            success: "success_bear_snu"    // word-complete fanfare
        }
    },
    {
        id: "lion",
        word: "LION",
        volume: 2,
        audio: {
            cue:     "intro_lion_snu",
            prompt:  "locate_l_snu",
            success: "success_lion_snu"
        }
    },

    // ---------------- Level 3 — five-letter animals (v3.55.0) ----------------
    { id: "horse", word: "HORSE", volume: 3,
      audio: { sound: "sfx_animal_horse", cue: "intro_horse_snu" } },
    { id: "sheep", word: "SHEEP", volume: 3,
      audio: { sound: "sfx_animal_sheep", cue: "intro_sheep_snu" } },
    { id: "snake", word: "SNAKE", volume: 3,
      audio: { sound: "sfx_animal_snake", cue: "intro_snake_snu" } },
    { id: "mouse", word: "MOUSE", volume: 3,
      audio: { sound: "sfx_animal_mouse", cue: "intro_mouse_snu" } },
    { id: "goose", word: "GOOSE", volume: 3,
      audio: { sound: "sfx_animal_goose", cue: "intro_goose_snu" } },
    { id: "zebra", word: "ZEBRA", volume: 3,
      audio: { sound: "sfx_animal_zebra", cue: "intro_zebra_snu" } },
    { id: "whale", word: "WHALE", volume: 3,
      audio: { sound: "sfx_animal_whale", cue: "intro_whale_snu" } },
    { id: "eagle", word: "EAGLE", volume: 3,
      audio: { sound: "sfx_animal_eagle", cue: "intro_eagle_snu" } },
    { id: "hyena", word: "HYENA", volume: 3,
      audio: { sound: "sfx_animal_hyena", cue: "intro_hyena_snu" } },

    // ---------------- Level 4 — six- to eight-letter animals (v3.56.0) -------
    { id: "monkey", word: "MONKEY", volume: 4,
      audio: { sound: "sfx_animal_monkey", cue: "intro_monkey_snu" } },
    { id: "donkey", word: "DONKEY", volume: 4,
      audio: { sound: "sfx_animal_donkey", cue: "intro_donkey_snu" } },
    { id: "turkey", word: "TURKEY", volume: 4,
      audio: { sound: "sfx_animal_turkey", cue: "intro_turkey_snu" } },
    { id: "parrot", word: "PARROT", volume: 4,
      audio: { sound: "sfx_animal_parrot", cue: "intro_parrot_snu" } },
    { id: "jaguar", word: "JAGUAR", volume: 4,
      audio: { sound: "sfx_animal_jaguar", cue: "intro_jaguar_snu" } },
    { id: "rooster", word: "ROOSTER", volume: 4,
      audio: { sound: "sfx_animal_rooster", cue: "intro_rooster_snu" } },
    { id: "dolphin", word: "DOLPHIN", volume: 4,
      audio: { sound: "sfx_animal_dolphin", cue: "intro_dolphin_snu" } },
    { id: "cricket", word: "CRICKET", volume: 4,
      audio: { sound: "sfx_animal_cricket", cue: "intro_cricket_snu" } },
    { id: "elephant", word: "ELEPHANT", volume: 4,
      audio: { sound: "sfx_animal_elephant", cue: "intro_elephant_snu" } },
    { id: "squirrel", word: "SQUIRREL", volume: 4,
      audio: { sound: "sfx_animal_squirrel", cue: "intro_squirrel_snu" } }
];

// v3.53.0: Words per play for each level. A play shuffles the level's pool and
// takes this many, so replays meet different animals and none repeat within a
// play. A level missing here plays its whole pool (shuffled).
GAME_DATA.archive_levelPick = { 1: 5, 2: 5, 3: 5, 4: 5 };

// Per-letter feedback is GLOBAL (not per-word) — keeps the asset bank lean.
// v3.51.0: ElevenLabs chime/knock. Set a key to null to fall back to the synth
// click engine (KC.audio.playSound 'click' / 'error').
GAME_DATA.archive_letterFeedback = {
    correct: "sfx_archive_correct",
    wrong:   "sfx_archive_wrong"
};

// v3.52.0: Wrong-key dialog, played as separate Belle clips in a row:
//   near miss (within 2 rows and 2 keys): encouragement, "That was X", a move
//   far miss: far encouragement, "That was X", "Head back to the home row",
//             then the target letter's finger guide (no key counting).
// Encouragement is picked at random, never the same clip twice in a row.
GAME_DATA.archive_missVO = {
    encNear:  ["enc_almost_snu", "enc_close_snu", "enc_so_close_snu",
               "enc_nearly_snu", "enc_just_about_snu", "enc_almost_there_snu"],
    encFar:   ["enc_not_quite_snu", "enc_not_that_one_snu", "enc_try_again_snu"],
    backHome: "back_home_snu",
    // "That was X" for keys that are not a letter or digit.
    wasNamed: { ";": "was_semicolon_snu", ",": "was_comma_snu", ".": "was_period_snu",
                "/": "was_slash_snu", " ": "was_space_snu" },
    wasOther: "was_other_snu"
};

/* =========================================================================
 *  2. TYPING GRID — [column, row] in touch-typing finger columns
 *  Columns 1-10 follow the fingers (1 = Q A Z, 4 = R F V, 5 = T G B,
 *  7 = U J M, 10 = P ; /), rows 0-3 run number row to bottom row. Whole
 *  numbers, so F -> B reads "down one row, one key to the right".
 *  Modifier keys are intentionally absent — curriculum-banned as targets.
 * ========================================================================= */
KC.mission.archive_keyGrid = {
    // Row 0 — Number row
    "1":[1,0], "2":[2,0], "3":[3,0], "4":[4,0], "5":[5,0],
    "6":[6,0], "7":[7,0], "8":[8,0], "9":[9,0], "0":[10,0],

    // Row 1 — Top row
    "Q":[1,1], "W":[2,1], "E":[3,1], "R":[4,1], "T":[5,1],
    "Y":[6,1], "U":[7,1], "I":[8,1], "O":[9,1], "P":[10,1],

    // Row 2 — Home row
    "A":[1,2], "S":[2,2], "D":[3,2], "F":[4,2], "G":[5,2],
    "H":[6,2], "J":[7,2], "K":[8,2], "L":[9,2], ";":[10,2],

    // Row 3 — Bottom row
    "Z":[1,3], "X":[2,3], "C":[3,3], "V":[4,3], "B":[5,3],
    "N":[6,3], "M":[7,3], ",":[8,3], ".":[9,3], "/":[10,3]
};

/* =========================================================================
 *  3. INPUT HANDLER — KC.handlers.archive
 *  Dual-attachment per .rules/namespacing.md: input/event orchestration only.
 * ========================================================================= */
KC.handlers.archive = {

    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (ABSOLUTE first gate) --------------------
        if (e.repeat) return;

        const m = KC.mission.archive;

        // Esc hands the wheel to engine-level S6 killswitch.
        // (kc_input.js ACTIVE_TYPING branch fires the ordered teardown, then
        //  KC.mission.abortActiveMission() calls this handler's endMission.)
        if (e.key === "Escape") return;

        // v3.51.0: Home Row Intro — Enter skips it; other keys get the wait tick.
        // v3.57.0: the spacebar reminder skips the same way.
        if (m.state === "HOME_ROW" || m.state === "TIP") {
            e.preventDefault();
            if (e.key === "Enter") {
                if (m.state === "HOME_ROW") m._skipHomeRow(); else m._skipSpaceTip();
            } else if (KC.audio && KC.audio.playSound) {
                KC.audio.playSound('wait');
            }
            return;
        }

        // v3.50.0: Results screen. v3.60.0: Enter goes back to the setup
        // screen to play again; Escape (engine killswitch) returns to the Hub.
        // v3.62.0: Up/Down read the results one line at a time.
        if (m.state === "COMPLETE") {
            e.preventDefault();
            if (e.key === "Enter") m.replayFromResults();
            else if (e.key === "ArrowDown") m._reviewResults(1);
            else if (e.key === "ArrowUp") m._reviewResults(-1);
            return;
        }

        // v3.86.0 (Brian): Up Arrow or Shift Tab says the animal word again
        // and spells it, then the current letter. Space still says just the
        // current letter. (No Slash here: new typists hit it by mistake.)
        if (e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
            e.preventDefault();
            if (m.state === "LISTENING") m._sayWordAgain();
            else if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
            return;
        }

        // Single-character printable keys only. Reject Tab, arrows, F-keys, etc.
        if (typeof e.key !== "string" || e.key.length !== 1) return;

        // Keep typed characters out of #input-trap (prevents screen reader
        // character echo and buffer build-up while VO is playing).
        e.preventDefault();

        // ---- S1: Whitelist — input only graded in LISTENING state ----------
        // v3.57.0: Spacebar replays the current letter (and its finger guide
        // unless the guide is Off). Never graded, never counted as a miss.
        if (e.key === " " && m.state === "LISTENING") {
            m._replayCurrentLetter(m.guideMode !== "off");
            return;
        }

        if (m.state !== "LISTENING") {
            // Input blocked while VO chains are in flight (per cadence ruling).
            // v3.50.0: soft tick tells the player the key was heard but ignored.
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
            return;
        }

        m._grade(e.key.toUpperCase());
    },

    // v3.50.0: Engine hook. KC.mission.abortActiveMission() calls endMission on
    // KC.mission.activeHandler (this object). Without it the engine fell through
    // to triggerMissionFail(): F rating, +5 Glitch, career history write.
    endMission: function() {
        KC.mission.archive.exitToHub();
    }
};

/* =========================================================================
 *  4. MISSION CORE — KC.mission.archive
 *  Game-loop logic, state machine, distance math.
 * ========================================================================= */
KC.mission.archive = {
    id: "D00-MISSION-ARCHIVE",

    /* -------- runtime fields -------- */
    isActive:        false,
    state:           "IDLE",      // IDLE | HOME_ROW | TIP | PROMPTING | LISTENING | FEEDBACK_WRONG | WORD_COMPLETE | COMPLETE | EXITING
    dictationId:     null,        // S2 cancellation token
    timeouts:        [],          // S3 timer registry
    vocab:           [],          // active queue (volume-filtered upstream by setup)
    wordIndex:       0,
    letterIndex:     0,
    currentWord:     null,        // cached vocab record
    consecutiveMisses: 0,         // resets on correct letter; triggers cue replay at 3
    activeVolume:    null,        // captured from init config; drives status bar
    totalMisses:     0,           // v3.50.0: session total for the results screen
    guideMode:       "every",     // v3.51.0: finger guide after correct letters — "every" | "off" (v3.52.0)
    lastEncouragement: null,      // v3.52.0: avoids the same encouragement twice in a row
    homeRow:         true,        // v3.51.0: play home_row_snu before the first word
    idleTimer:       null,        // v3.57.0: repeats the letter + guide when the player goes quiet

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    init: function(config) {
        this.stop();                              // S3: thorough teardown first

        const allVocab = (typeof GAME_DATA !== "undefined" && Array.isArray(GAME_DATA.archive_vocab))
            ? GAME_DATA.archive_vocab : [];

        // Volume gating (default = all). Setup screen will pass {volume:1|2|3}.
        const volFilter = (config && config.volume) || null;
        const pool = volFilter
            ? allVocab.filter(w => w.volume === volFilter)
            : allVocab.slice();

        // v3.53.0: grab bag. Shuffle the level's pool (Fisher-Yates) and take
        // the level's pick count, so each play meets a different set of animals
        // with no repeats inside a play.
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
        }
        const picks = GAME_DATA.archive_levelPick || {};
        const n = (volFilter && typeof picks[volFilter] === "number") ? picks[volFilter] : pool.length;
        this.vocab = pool.slice(0, n);

        this.isActive          = true;
        this.wordIndex         = 0;
        this.letterIndex       = 0;
        this.currentWord       = null;
        this.consecutiveMisses = 0;
        this.activeVolume      = volFilter;
        this.totalMisses       = 0;
        this.keysTyped         = 0;        // v3.120.0: for the session log
        this.startedAt         = Date.now();
        this.state             = "IDLE";

        // v3.51.0: S1 whitelist on the guide mode; anything else -> "every".
        // v3.52.0: "After a miss" removed (misses always get directions).
        const gm = (config && config.guideMode) || "every";
        this.guideMode = (gm === "off") ? "off" : "every";
        this.homeRow   = !(config && config.homeRow === false);

        // v3.47.2: paint status bar at session start. textContent only — no
        // ARIA route (Belle's VO is the auditory channel; we must not double-talk).
        this._renderStatusBar();

        if (KC.core && KC.core.announce) {
            KC.core.announce("Earth Archive online. Snippy is defragmenting. Listen carefully.");
        }
    },

    start: function() {
        if (!this.isActive) return;
        if (!this.vocab.length) {
            // Accessibility Spoke: route copy through the assertive #live-region
            // (KC.core.announce), NOT directly into displayText alone. Brief
            // delay lets the screen reader complete the announcement before
            // the Hub render swallows focus context.
            if (KC.core && KC.core.announce) {
                KC.core.announce("Archive empty. Returning to Hub.");
            }
            const t = setTimeout(() => {
                this.exitToHub();
            }, 1800);
            this.timeouts.push(t);                              // S3: tracked for stop()
            return;
        }
        if (this.homeRow) {
            this._playHomeRow();
            return;
        }
        this._playSpaceTip();
    },

    // v3.51.0: Home Row Intro. Belle walks the player onto the home row once
    // per session. Enter skips it (KC.handlers.archive). S2 token gated.
    _playHomeRow: function() {
        this.state = "HOME_ROW";
        const tok = this._newToken();
        if (KC.els && KC.els.displayText) {
            KC.els.displayText.textContent =
                "HOME ROW\n\nFind the bumps on F and J.\nLeft hand: A S D F\nRight hand: J K L ;\n\n[Press Enter to skip]";
        }
        this._playKey("home_row_snu", () => {
            if (this.dictationId !== tok) return;            // S2 gate
            this._playSpaceTip();
        });
    },

    _skipHomeRow: function() {
        if (this.state !== "HOME_ROW") return;               // S1
        this._newToken();                                    // S2: kill the intro's callback
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        this._playSpaceTip();
    },

    // v3.57.0: Spacebar reminder, once per session, after the home row intro
    // (or first, when the intro is Off) and before the first animal.
    // Enter skips it. S2 token gated.
    _playSpaceTip: function() {
        this.state = "TIP";
        const tok = this._newToken();
        if (KC.els && KC.els.displayText) {
            KC.els.displayText.textContent =
                "Press the Spacebar any time to hear the current letter again.\n\n[Press Enter to skip]";
        }
        this._playKey("space_tip_snu", () => {
            if (this.dictationId !== tok) return;            // S2 gate
            this._beginWord(0);
        });
    },

    _skipSpaceTip: function() {
        if (this.state !== "TIP") return;                    // S1
        this._newToken();                                    // S2
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (this.afterTip) { this._renderWord(); this.afterTip(); return; }
        this._beginWord(0);
    },

    stop: function() {
        // S3: lifecycle reset — clear EVERY timer, null the S2 token, kill audio.
        this.state = "EXITING";
        this.dictationId = null;                  // invalidates every in-flight VO callback
        if (Array.isArray(this.timeouts)) {
            this.timeouts.forEach(clearTimeout);
        }
        this.timeouts          = [];
        this._clearIdle();
        this.isActive          = false;
        this.afterTip          = null;
        this.currentWord       = null;
        this.wordIndex         = 0;
        this.letterIndex       = 0;
        this.consecutiveMisses = 0;

        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        this.state = "IDLE";
    },

    // v3.50.0: Clean, penalty-free return to Hub. Used by Esc (via
    // KC.handlers.archive.endMission), the results screen and the empty-volume
    // path. stop() first (S3), then the S6 killswitch order.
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

    // v3.60.0: Results screen Enter. Same teardown as exitToHub, then the
    // Earth Archive setup screen (level kept, intro skipped) instead of the Hub.
    replayFromResults: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush)           KC.input.flush();
        if (KC.hub && KC.hub.enterArchiveSetup)   KC.hub.enterArchiveSetup(true);
    },

    /* ====================================================================
     *  Word / Letter pacing
     * ==================================================================== */

    _beginWord: function(idx) {
        if (idx >= this.vocab.length) {
            this._onArchiveComplete();
            return;
        }
        this.wordIndex         = idx;
        this.letterIndex       = 0;
        this.currentWord       = this.vocab[idx];
        this.consecutiveMisses = 0;
        this._renderWord();                       // v3.47.2: visual-only repaint
        if (idx === 2 && this._ckExtra()) return;
        this._promptCurrentWord();
    },

    // v3.206.0 (Brian): after The Final Exam, Commander Keyboard turns up once in a run:
    // trapped and glitched, or, once he is free, spoiling the next animal.
    // Read by the screen reader until it is recorded; Belle waits for it.
    _ckExtra: function() {
        const line = KC.part2 ? KC.part2.archiveLine(this.currentWord.word) : "";
        if (!line) return false;
        this.state = "TIP";                       // Enter moves on, as in Belle's tip
        const tok = this._newToken();
        this.afterTip = () => { this.afterTip = null; this._promptCurrentWord(); };
        KC.core.announce(line);
        if (KC.els && KC.els.displayText) KC.els.displayText.textContent = `${line}\n\n[Press Enter to skip]`;
        this.timeouts.push(setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2 gate
            this._renderWord();
            this.afterTip();
        }, 1500 + line.length * 65));
        return true;
    },

    // Plays:  cue (animal intro) -> prompt -> arm LISTENING.
    // Prompt is "Locate <first letter>" on letter 1; on a 3-miss replay partway
    // through a word (v3.50.0) it is the CURRENT letter's clip instead.
    // Every step is gated by the captured dictation token (S2).
    _promptCurrentWord: function() {
        this.state = "PROMPTING";
        const tok = this._newToken();
        const word = this.currentWord;
        if (!word) return;

        const onPromptDone = () => {
            if (this.dictationId !== tok) return;       // S2 gate
            this.state = "LISTENING";
            this._armIdle(this.IDLE_FIRST_MS);
        };

        const onCueDone = () => {
            if (this.dictationId !== tok) return;       // S2 gate
            if (this.letterIndex === 0 && word.audio.prompt) {
                this._playKey(word.audio.prompt, onPromptDone);
            } else {
                // v3.51.0: a mid-word replay (3 misses) also gets the finger
                // guide unless the guide is Off. Input arms when the letter
                // is spoken; the guide plays on and the next key cuts it off.
                const letter = word.word.charAt(this.letterIndex);
                this._playLetter(letter, () => {
                    if (this.dictationId !== tok) return;   // S2 gate
                    onPromptDone();
                    if (this.guideMode !== "off") this._playGuide(letter, () => {
                        if (this.dictationId === tok) this._armIdle(this.IDLE_FIRST_MS);
                    });
                });
            }
        };

        // v3.53.0: animal sound first (when the word has one), then Belle's intro.
        if (word.audio.sound) {
            this._playSound(word.audio.sound, () => {
                if (this.dictationId !== tok) return;   // S2 gate
                this._playKey(word.audio.cue, onCueDone);
            });
        } else {
            this._playKey(word.audio.cue, onCueDone);
        }
    },

    /* ====================================================================
     *  Grading & Feedback (called from KC.handlers.archive.handleInput)
     * ==================================================================== */

    _grade: function(pressedUpper) {
        this._clearIdle();                                   // v3.57.0: any key resets the quiet timer
        const word = this.currentWord;
        if (!word) return;
        const target = word.word.charAt(this.letterIndex);   // canonical UPPERCASE

        if (pressedUpper === target) {                       // S1: strict ===
            KC.track.hit(target.toLowerCase());
            this._onCorrect();
        } else {
            KC.track.miss(target.toLowerCase(), pressedUpper.toLowerCase());
            this._onWrong(pressedUpper, target);
        }
    },

    _onCorrect: function() {
        this.consecutiveMisses = 0;
        const tok = this._newToken();                        // S2: kills any in-flight clip chain

        const okKey = GAME_DATA.archive_letterFeedback.correct;
        if (okKey && KC.audio && KC.audio.playSFX) {
            KC.audio.playSFX(okKey);
        } else if (KC.audio && KC.audio.playSound) {
            KC.audio.playSound('click');           // synth fallback (zero latency)
        }

        // v3.50.0: advance immediately (no 300ms dead zone that dropped keys).
        this.letterIndex += 1;
        this._renderWord();

        if (this.letterIndex >= this.currentWord.word.length) {
            this.state = "WORD_COMPLETE";
            // Short gap so the click is heard before the success VO.
            const t = setTimeout(() => {
                if (this.dictationId !== tok) return;        // S2 gate
                this._onWordComplete();
            }, 250);
            this.timeouts.push(t);
        } else {
            // v3.50.0: speak the next letter. Input stays armed while it plays;
            // the next keystroke's VO cuts it off via playAudio's stopActiveAudio.
            // v3.51.0: in "every" mode the finger guide follows the letter.
            this.state = "LISTENING";
            const letter = this.currentWord.word.charAt(this.letterIndex);
            const armIdle = () => {
                if (this.dictationId === tok) this._armIdle(this.IDLE_FIRST_MS);
            };
            if (this.guideMode === "every") {
                this._playLetter(letter, () => {
                    if (this.dictationId !== tok) return;    // S2 gate
                    this._playGuide(letter, armIdle);
                }, true);
            } else {
                this._playLetter(letter, armIdle, true);
            }
        }
    },

    // v3.52.0: Wrong-key dialog. Input re-arms straight away, so the next
    // keystroke cuts the dialog off (playAudio's stopActiveAudio + S2 token).
    // On the 3rd miss in a row input stays blocked; the dialog finishes and
    // the word's cue + current letter replay.
    _onWrong: function(pressedUpper, targetUpper) {
        this.state = "FEEDBACK_WRONG";
        this.consecutiveMisses += 1;
        this.totalMisses += 1;
        const tok = this._newToken();

        const wrongKey = GAME_DATA.archive_letterFeedback.wrong;
        if (wrongKey && KC.audio && KC.audio.playSFX) {
            KC.audio.playSFX(wrongKey);
        } else if (KC.audio && KC.audio.playSound) {
            KC.audio.playSound('error');           // synth fallback
        }

        const clips = this._missClips(pressedUpper, targetUpper);
        const reachedRetryCap = (this.consecutiveMisses >= 3);
        if (!reachedRetryCap) this.state = "LISTENING";      // re-arm same letter

        const onDialogDone = () => {
            if (this.dictationId !== tok) return;            // S2 gate
            if (reachedRetryCap) {
                // 3-miss policy: replay original cue + prompt, reset counter.
                this.consecutiveMisses = 0;
                this._promptCurrentWord();                   // bumps token internally
            } else {
                this._armIdle(this.IDLE_FIRST_MS);
            }
        };

        // Small gap so the knock doesn't smear into Belle.
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2 gate
            this._playChain(clips, tok, onDialogDone);
        }, 250);
        this.timeouts.push(t);
    },

    _onWordComplete: function() {
        this.state = "WORD_COMPLETE";
        const tok = this._newToken();
        const word = this.currentWord;

        const onSuccessDone = () => {
            if (this.dictationId !== tok) return;            // S2 gate
            this._beginWord(this.wordIndex + 1);
        };

        // v3.53.0: words without a success clip replay their animal sound.
        if (word.audio.success) {
            this._playKey(word.audio.success, onSuccessDone);
        } else if (word.audio.sound) {
            this._playSound(word.audio.sound, onSuccessDone);
        } else {
            onSuccessDone();
        }
    },

    // v3.50.0: Results screen. Library mode: no wallet or career writes.
    // Enter (handled in KC.handlers.archive) or Esc returns to Hub, penalty-free.
    _onArchiveComplete: function() {
        this._newToken();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
        this.state = "COMPLETE";
        const words  = this.vocab.length;
        const misses = this.totalMisses;
        // v3.120.0: library mode still pays nothing (Brian, 2026-12-16), but the
        // run goes in the session log and counts toward the Garbage Deck goal.
        if (KC.economy) {
            const letters = this.vocab.reduce((n, w) => n + w.word.length, 0);
            KC.economy.pay({ id: this.id, name: "The Earth Archive", level: this.activeVolume || "all",
                keys: letters + misses, errors: misses, durationMs: Date.now() - (this.startedAt || Date.now()),
                result: "finished", noPay: true });
        }
        const wordTxt = (words === 1) ? "1 word" : `${words} words`;
        const missTxt = (misses === 1) ? "1 miss" : `${misses} misses`;

        this.resultLines = ["Archive restored", `Words restored: ${words}`, `Misses: ${misses}`];
        this.resultLines.push(KC.RESULTS_EXIT_LINE);   // v3.94.0: the last review line is the exit instruction
        this.resultIndex = 0;
        this._renderResults();
        if (KC.core && KC.core.announce) {
            this._sayResult(`Archive defragmentation complete. Snippy is pleased. You restored ${wordTxt} with ${missTxt}. Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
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
        this._sayResult(`${this.resultLines[this.resultIndex]}, ${this.resultIndex + 1} of ${n}`);
    },

    // Announce, re-sending when the text matches the last announcement so it is still read.
    _sayResult: function(text) {
        const lr = KC.els && KC.els.liveRegion;
        if (lr && lr.innerText === text) {
            lr.innerText = "";
            setTimeout(() => KC.core.announce(text), 80);
            return;
        }
        KC.core.announce(text);
    },

    /* ====================================================================
     *  Wrong-key dialog (Typing Grid)
     * ==================================================================== */

    // Returns { near, dx, dy }: +dx = target is RIGHT of pressed, +dy =
    // target is DOWN. near = within 2 rows and 2 keys. Keys off the grid
    // (space, other symbols) are never near.
    _distance: function(pressed, targetUpper) {
        const grid = KC.mission.archive_keyGrid;
        const a = grid[pressed];
        const b = grid[targetUpper];
        if (!a || !b) return { near: false, dx: 0, dy: 0 };   // S1: no direction to give
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const near = (Math.abs(dx) <= 2 && Math.abs(dy) <= 2 && !(dx === 0 && dy === 0));
        return { near: near, dx: dx, dy: dy };
    },

    // Picks a random clip from `list`, never the same one twice in a row.
    _pickEncouragement: function(list) {
        if (!Array.isArray(list) || !list.length) return null;
        let pick = list[Math.floor(Math.random() * list.length)];
        if (list.length > 1 && pick === this.lastEncouragement) {
            pick = list[(list.indexOf(pick) + 1) % list.length];
        }
        this.lastEncouragement = pick;
        return pick;
    },

    // "That was X" clip for the key the player pressed.
    _wasClip: function(pressed) {
        const bank = GAME_DATA.archive_missVO;
        if (/^[A-Z]$/.test(pressed)) return `was_${pressed.toLowerCase()}_snu`;
        if (/^[0-9]$/.test(pressed)) return `was_${pressed}_snu`;
        if (Object.prototype.hasOwnProperty.call(bank.wasNamed, pressed)) return bank.wasNamed[pressed];
        return bank.wasOther;
    },

    // "move_u1_r1_snu" style key: rows first, then keys.
    _moveClip: function(dx, dy) {
        const parts = [];
        if (dy !== 0) parts.push((dy < 0 ? "u" : "d") + Math.abs(dy));
        if (dx !== 0) parts.push((dx > 0 ? "r" : "l") + Math.abs(dx));
        return `move_${parts.join("_")}_snu`;
    },

    // Builds the ordered clip list for one miss.
    _missClips: function(pressed, targetUpper) {
        const bank = GAME_DATA.archive_missVO;
        const dist = this._distance(pressed, targetUpper);
        const clips = [];
        if (dist.near) {
            clips.push(this._pickEncouragement(bank.encNear));
            clips.push(this._wasClip(pressed));
            clips.push(this._moveClip(dist.dx, dist.dy));
        } else {
            clips.push(this._pickEncouragement(bank.encFar));
            clips.push(this._wasClip(pressed));
            clips.push(bank.backHome);
            clips.push(`guide_${targetUpper.toLowerCase()}_snu`);
        }
        return clips.filter(k => typeof k === "string" && GAME_DATA.audio_bank && GAME_DATA.audio_bank[k]);
    },

    // Plays clips one after another. Empty fallback so an interrupted clip is
    // never read late by the screen reader. Every step is S2 token gated.
    _playChain: function(clips, tok, onDone) {
        const step = (i) => {
            if (this.dictationId !== tok) return;            // S2 gate
            if (i >= clips.length) {
                if (typeof onDone === "function") onDone();
                return;
            }
            if (KC.audio && typeof KC.audio.playAudio === "function") {
                KC.audio.playAudio(clips[i], "", () => step(i + 1));
            } else {
                step(i + 1);
            }
        };
        step(0);
    },
    /* ====================================================================
     *  Internal helpers
     * ==================================================================== */

    // Paints the masked word into #display-text. Visual-only per Accessibility
    // Spoke (v3.47.2): textContent route, NEVER KC.core.announce — Belle's VO
    // owns the auditory channel and we must not double-speak.
    _renderWord: function() {
        if (!KC.els || !KC.els.displayText) return;
        const word = this.currentWord;
        if (!word) return;
        const w = word.word;
        const idx = this.letterIndex;
        const parts = [];
        for (let i = 0; i < w.length; i++) {
            parts.push(i < idx ? w.charAt(i) : "_");
        }
        // Two-space separator reads as discrete slots in monospace terminal.
        KC.els.displayText.textContent = parts.join("  ");
    },

    // Paints #status-bar with the active volume. Visual-only.
    _renderStatusBar: function() {
        if (!KC.els || !KC.els.statusBar) return;
        const v = this.activeVolume;
        const tag = (typeof v === "number") ? `Level ${v}` : "Library";
        KC.els.statusBar.textContent = `The Earth Archive — ${tag}`;
    },

    // Mints a fresh S2 token. Bumping invalidates every prior in-flight chain.
    _newToken: function() {
        const tok = (Date.now() << 0) ^ Math.floor(Math.random() * 0xffff);
        this.dictationId = tok;
        return tok;
    },

    // v3.50.0: Speaks a single letter with Belle's letter clip (char_x_snu).
    // Falls back to the screen reader if the clip is not in audio_bank.
    // v3.51.0: `quiet` = true forces the empty fallback even with a callback
    // (used when the callback only chains the finger guide), so a fast
    // typist's interrupted clip is never read out late by the screen reader.
    _playLetter: function(letter, callback, quiet) {
        const key = `char_${letter.toLowerCase()}_snu`;
        const hasClip = (typeof GAME_DATA !== "undefined" && GAME_DATA.audio_bank && GAME_DATA.audio_bank[key]);
        if (hasClip && KC.audio && typeof KC.audio.playAudio === "function") {
            // Fire-and-forget clips (no callback) pass an empty fallback: a fast
            // typist's next keystroke interrupts the clip, and playAudio would
            // otherwise announce the stale letter through the screen reader.
            const fallback = (typeof callback === "function" && quiet !== true) ? letter : "";
            KC.audio.playAudio(key, fallback, callback);
            return;
        }
        if (KC.core && KC.core.announce) KC.core.announce(letter);
        if (typeof callback === "function") {
            const t = setTimeout(callback, 600);
            this.timeouts.push(t);
        }
    },

    // v3.51.0: Belle's finger-placement guide for one letter (guide_x_snu).
    // Empty fallback: if the clip is missing or interrupted, say nothing
    // rather than read a stale hint through the screen reader.
    _playGuide: function(letter, callback) {
        const key = `guide_${letter.toLowerCase()}_snu`;
        const hasClip = (typeof GAME_DATA !== "undefined" && GAME_DATA.audio_bank && GAME_DATA.audio_bank[key]);
        if (hasClip && KC.audio && typeof KC.audio.playAudio === "function") {
            KC.audio.playAudio(key, "", callback);
            return;
        }
        if (typeof callback === "function") {
            const t = setTimeout(callback, 50);
            this.timeouts.push(t);
        }
    },

    // v3.57.0: Quiet-player help. After a letter is called and the player
    // types nothing for IDLE_FIRST_MS, the letter and its finger guide repeat
    // (guide even when the setting is Off); then every IDLE_REPEAT_MS, so a
    // player who walked away hears where they are when they come back.
    IDLE_FIRST_MS:  10000,
    IDLE_REPEAT_MS: 15000,

    _clearIdle: function() {
        if (this.idleTimer) clearTimeout(this.idleTimer);
        this.idleTimer = null;
    },

    _armIdle: function(ms) {
        this._clearIdle();
        if (!this.isActive || this.state !== "LISTENING") return;   // S1
        this.idleTimer = setTimeout(() => {
            this.idleTimer = null;
            if (!this.isActive || this.state !== "LISTENING") return; // S1
            this._replayCurrentLetter(true, this.IDLE_REPEAT_MS);
        }, ms);
        this.timeouts.push(this.idleTimer);                   // S3: tracked for stop()
    },

    // v3.57.0: Says the current letter again (spacebar or quiet timer), with
    // the finger guide when withGuide is true. Input stays armed; the next key
    // cuts it off. When the clips finish, the quiet timer re-arms.
    _replayCurrentLetter: function(withGuide, nextIdleMs) {
        const word = this.currentWord;
        if (!word || this.state !== "LISTENING") return;    // S1
        this._clearIdle();
        const tok = this._newToken();                        // S2: cuts any clip in flight
        const letter = word.word.charAt(this.letterIndex);
        const wait = (typeof nextIdleMs === "number") ? nextIdleMs : this.IDLE_FIRST_MS;
        const armIdle = () => {
            if (this.dictationId === tok) this._armIdle(wait);
        };
        if (withGuide) {
            this._playLetter(letter, () => {
                if (this.dictationId !== tok) return;        // S2 gate
                this._playGuide(letter, armIdle);
            }, true);
        } else {
            this._playLetter(letter, armIdle, true);
        }
    },

    // v3.86.0: Up Arrow. Belle's intro for the animal ("Let's spell dog"),
    // the word spelled with her letter clips, then the current letter (with
    // its finger guide unless the guide is off). Input stays armed; the next
    // key cuts it off.
    _sayWordAgain: function() {
        const word = this.currentWord;
        if (!word || this.state !== "LISTENING") return;    // S1
        this._clearIdle();
        const tok = this._newToken();                        // S2: cuts any clip in flight
        const bank = (typeof GAME_DATA !== "undefined" && GAME_DATA.audio_bank) || {};
        const letters = word.word.split("").map(ch => `char_${ch.toLowerCase()}_snu`);
        const clips = [word.audio.cue].concat(letters).filter(k => typeof k === "string" && bank[k]);
        if (clips.length < letters.length + 1 && KC.core && KC.core.announce) {
            KC.core.announce(`${word.word}, ${word.word.split("").join(" ")}`);
        }
        this._playChain(clips, tok, () => {
            if (this.dictationId !== tok) return;            // S2 gate
            this._replayCurrentLetter(this.guideMode !== "off");
        });
    },

    // v3.53.0: Animal sound. Empty fallback (never read a key name aloud);
    // the callback still fires if the clip is missing so the chain never stalls.
    _playSound: function(key, callback) {
        const cb = (typeof callback === "function") ? callback : function () {};
        const hasClip = (typeof GAME_DATA !== "undefined" && GAME_DATA.audio_bank && GAME_DATA.audio_bank[key]);
        if (hasClip && KC.audio && typeof KC.audio.playAudio === "function") {
            KC.audio.playAudio(key, "", cb);
            return;
        }
        const t = setTimeout(cb, 50);
        this.timeouts.push(t);
    },

    // Thin wrapper over KC.audio.playAudio with an announce-fallback. Callback
    // fires whether the asset resolved or fell back to ARIA, so chains never
    // stall when a key is missing from audio_bank.
    _playKey: function(key, callback) {
        const cb = (typeof callback === "function") ? callback : function () {};
        if (KC.audio && typeof KC.audio.playAudio === "function") {
            KC.audio.playAudio(key, key /* fallbackText */, cb);
        } else {
            // Pure-fallback safety: schedule cb so callers never deadlock.
            const t = setTimeout(cb, 50);
            this.timeouts.push(t);
        }
    }
};
