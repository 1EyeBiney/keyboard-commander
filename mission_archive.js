/* mission_archive.js - v0.3.0 (game v3.51.0)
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
    // ---------------- Volume 1 — Bear & Lion (only assets currently delivered) -----
    {
        id: "bear",
        word: "BEAR",
        volume: 1,
        audio: {
            cue:     "intro_bear_snu",     // Amelia/Snippy intro for the animal
            prompt:  "locate_b_snu",       // "Locate B" — first-letter prompt
            success: "success_bear_snu"    // word-complete fanfare
        }
    },
    {
        id: "lion",
        word: "LION",
        volume: 1,
        audio: {
            cue:     "intro_lion_snu",
            prompt:  "locate_l_snu",
            success: "success_lion_snu"
        }
    }
];

// Per-letter feedback is GLOBAL (not per-word) — keeps the asset bank lean.
// v3.51.0: ElevenLabs chime/knock. Set a key to null to fall back to the synth
// click engine (KC.audio.playSound 'click' / 'error').
GAME_DATA.archive_letterFeedback = {
    correct: "sfx_archive_correct",
    wrong:   "sfx_archive_wrong"
};

// Spatial nudge VO bank, addressed by distance bucket + cardinal direction.
// v3.51.0: tier 2 ("A little further ...") for `near`, tier 3 ("Much further
// ...") for `far`. `sameKey` and off-grid keys have no clip -> VO skipped.
GAME_DATA.archive_proximityVO = {
    adjacent: {  // Chebyshev distance <= 1.0
        L: "dir_left_1_snu",
        R: "dir_right_1_snu",
        U: "dir_up_1_snu",
        D: "dir_down_1_snu"
    },
    near: {      // 1.0 < dist <= 2.0
        L: "dir_left_2_snu",
        R: "dir_right_2_snu",
        U: "dir_up_2_snu",
        D: "dir_down_2_snu"
    },
    far: {       // dist > 2.0
        L: "dir_left_3_snu",
        R: "dir_right_3_snu",
        U: "dir_up_3_snu",
        D: "dir_down_3_snu"
    },
    sameKey: null,                         // edge-case (should not occur)
    offGrid: null                          // pressed key not on the map (punctuation etc.)
};

/* =========================================================================
 *  2. PROXIMITY MATRIX — Fractional [X, Y] keyboard map
 *  Y grows downward; X uses fractional offsets to model row stagger so that
 *  F→G reads as one-right and X→C reads as one-up-and-right.
 *  Modifier keys are intentionally absent — curriculum-banned as targets.
 * ========================================================================= */
KC.mission.archive_keyGrid = {
    // Row 1 — Number row (y=0)
    "1":[0.00,0], "2":[1.00,0], "3":[2.00,0], "4":[3.00,0], "5":[4.00,0],
    "6":[5.00,0], "7":[6.00,0], "8":[7.00,0], "9":[8.00,0], "0":[9.00,0],

    // Row 2 — QWERTY row (y=1, +0.50 stagger)
    "Q":[0.50,1], "W":[1.50,1], "E":[2.50,1], "R":[3.50,1], "T":[4.50,1],
    "Y":[5.50,1], "U":[6.50,1], "I":[7.50,1], "O":[8.50,1], "P":[9.50,1],

    // Row 3 — Home row (y=2, +0.75 stagger)
    "A":[0.75,2], "S":[1.75,2], "D":[2.75,2], "F":[3.75,2], "G":[4.75,2],
    "H":[5.75,2], "J":[6.75,2], "K":[7.75,2], "L":[8.75,2],

    // Row 4 — Bottom row (y=3, +1.25 stagger)
    "Z":[1.25,3], "X":[2.25,3], "C":[3.25,3], "V":[4.25,3],
    "B":[5.25,3], "N":[6.25,3], "M":[7.25,3]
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
        if (m.state === "HOME_ROW") {
            e.preventDefault();
            if (e.key === "Enter") {
                m._skipHomeRow();
            } else if (KC.audio && KC.audio.playSound) {
                KC.audio.playSound('wait');
            }
            return;
        }

        // v3.50.0: Results screen — Enter returns to Hub.
        if (m.state === "COMPLETE") {
            if (e.key === "Enter") {
                e.preventDefault();
                m.exitToHub();
            }
            return;
        }

        // Single-character printable keys only. Reject Tab, arrows, F-keys, etc.
        if (typeof e.key !== "string" || e.key.length !== 1) return;

        // Keep typed characters out of #input-trap (prevents screen reader
        // character echo and buffer build-up while VO is playing).
        e.preventDefault();

        // ---- S1: Whitelist — input only graded in LISTENING state ----------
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
    state:           "IDLE",      // IDLE | HOME_ROW | PROMPTING | LISTENING | FEEDBACK_WRONG | WORD_COMPLETE | COMPLETE | EXITING
    dictationId:     null,        // S2 cancellation token
    timeouts:        [],          // S3 timer registry
    vocab:           [],          // active queue (volume-filtered upstream by setup)
    wordIndex:       0,
    letterIndex:     0,
    currentWord:     null,        // cached vocab record
    consecutiveMisses: 0,         // resets on correct letter; triggers cue replay at 3
    activeVolume:    null,        // captured from init config; drives status bar
    totalMisses:     0,           // v3.50.0: session total for the results screen
    guideMode:       "every",     // v3.51.0: finger guide — "every" | "miss" | "off"
    homeRow:         true,        // v3.51.0: play home_row_snu before the first word

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    init: function(config) {
        this.stop();                              // S3: thorough teardown first

        const allVocab = (typeof GAME_DATA !== "undefined" && Array.isArray(GAME_DATA.archive_vocab))
            ? GAME_DATA.archive_vocab : [];

        // Volume gating (default = all). Setup screen will pass {volume:1|2|3}.
        const volFilter = (config && config.volume) || null;
        this.vocab = volFilter
            ? allVocab.filter(w => w.volume === volFilter)
            : allVocab.slice();

        this.isActive          = true;
        this.wordIndex         = 0;
        this.letterIndex       = 0;
        this.currentWord       = null;
        this.consecutiveMisses = 0;
        this.activeVolume      = volFilter;
        this.totalMisses       = 0;
        this.state             = "IDLE";

        // v3.51.0: S1 whitelist on the guide mode; anything else -> "every".
        const gm = (config && config.guideMode) || "every";
        this.guideMode = (gm === "miss" || gm === "off") ? gm : "every";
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
        this._beginWord(0);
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
            this._beginWord(0);
        });
    },

    _skipHomeRow: function() {
        if (this.state !== "HOME_ROW") return;               // S1
        this._newToken();                                    // S2: kill the intro's callback
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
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
        this.isActive          = false;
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
        this._promptCurrentWord();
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
        };

        const onCueDone = () => {
            if (this.dictationId !== tok) return;       // S2 gate
            if (this.letterIndex === 0) {
                this._playKey(word.audio.prompt, onPromptDone);
            } else {
                // v3.51.0: a mid-word replay (3 misses) also gets the finger
                // guide unless the guide is Off. Input arms when the letter
                // is spoken; the guide plays on and the next key cuts it off.
                const letter = word.word.charAt(this.letterIndex);
                this._playLetter(letter, () => {
                    if (this.dictationId !== tok) return;   // S2 gate
                    onPromptDone();
                    if (this.guideMode !== "off") this._playGuide(letter);
                });
            }
        };

        this._playKey(word.audio.cue, onCueDone);
    },

    /* ====================================================================
     *  Grading & Feedback (called from KC.handlers.archive.handleInput)
     * ==================================================================== */

    _grade: function(pressedUpper) {
        const word = this.currentWord;
        if (!word) return;
        const target = word.word.charAt(this.letterIndex);   // canonical UPPERCASE

        if (pressedUpper === target) {                       // S1: strict ===
            this._onCorrect();
        } else {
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
            if (this.guideMode === "every") {
                this._playLetter(letter, () => {
                    if (this.dictationId !== tok) return;    // S2 gate
                    this._playGuide(letter);
                }, true);
            } else {
                this._playLetter(letter);
            }
        }
    },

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

        const dist  = this._distance(pressedUpper, targetUpper);
        const voKey = this._pickProximityVO(dist);             // may be null
        const reachedRetryCap = (this.consecutiveMisses >= 3);

        const onSpatialDone = () => {
            if (this.dictationId !== tok) return;            // S2 gate
            if (reachedRetryCap) {
                // 3-miss policy: replay original cue + prompt, reset counter.
                this.consecutiveMisses = 0;
                this._promptCurrentWord();                   // bumps token internally
            } else {
                this.state = "LISTENING";                    // re-arm same letter
                // v3.51.0: finger guide for the target after a miss (Every
                // letter and After a miss modes). Fire-and-forget: input is
                // armed and the next keystroke cuts it off.
                if (this.guideMode !== "off") this._playGuide(targetUpper);
            }
        };

        // Small gap so buzz doesn't smear into the spatial VO.
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2 gate
            if (voKey) {
                this._playKey(voKey, onSpatialDone);
            } else {
                onSpatialDone();                             // no asset -> skip cleanly
            }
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

        this._playKey(word.audio.success, onSuccessDone);
    },

    // v3.50.0: Results screen. Library mode: no wallet or career writes.
    // Enter (handled in KC.handlers.archive) or Esc returns to Hub, penalty-free.
    _onArchiveComplete: function() {
        this._newToken();
        this.state = "COMPLETE";
        const words  = this.vocab.length;
        const misses = this.totalMisses;
        const wordTxt = (words === 1) ? "1 word" : `${words} words`;
        const missTxt = (misses === 1) ? "1 miss" : `${misses} misses`;

        if (KC.els && KC.els.displayText) {
            KC.els.displayText.textContent =
                `ARCHIVE RESTORED\n\nWords restored: ${words}\nMisses: ${misses}\n\n[Press Enter to return to the Hub]`;
        }
        if (KC.core && KC.core.announce) {
            KC.core.announce(`Archive defragmentation complete. Snippy is pleased. You restored ${wordTxt} with ${missTxt}. Press Enter to return to the Hub.`);
        }
    },

    /* ====================================================================
     *  Distance Math (Proximity Matrix)
     * ==================================================================== */

    // Returns { bucket, dx, dy } where +dx = target is RIGHT of pressed,
    // +dy = target is DOWN from pressed.  Bucket via Chebyshev distance.
    _distance: function(pressedUpper, targetUpper) {
        const grid = KC.mission.archive_keyGrid;
        const a = grid[pressedUpper];
        const b = grid[targetUpper];
        if (!a || !b) {
            return { bucket: "offGrid", dx: 0, dy: 0 };      // S1: no direction to give
        }
        const dx   = b[0] - a[0];
        const dy   = b[1] - a[1];
        const cheb = Math.max(Math.abs(dx), Math.abs(dy));

        let bucket;
        if (cheb === 0)        bucket = "sameKey";
        else if (cheb <= 1.0)  bucket = "adjacent";
        else if (cheb <= 2.0)  bucket = "near";
        else                   bucket = "far";

        return { bucket: bucket, dx: dx, dy: dy };
    },

    // Maps a {bucket, dx, dy} into a single audio_bank key.
    _pickProximityVO: function(dist) {
        const bank = GAME_DATA.archive_proximityVO;
        if (dist.bucket === "offGrid") return bank.offGrid;
        if (dist.bucket === "sameKey") return bank.sameKey;

        // Direction selection — vertical wins ties of equal magnitude.
        const tier = bank[dist.bucket];                      // adjacent | near | far
        if (!tier) return null;
        const horizDominant = Math.abs(dist.dx) > Math.abs(dist.dy);
        if (horizDominant) {
            return dist.dx > 0 ? tier.R : tier.L;
        } else {
            return dist.dy > 0 ? tier.D : tier.U;
        }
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
        const tag = (typeof v === "number") ? `Volume ${v}` : "Library";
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
