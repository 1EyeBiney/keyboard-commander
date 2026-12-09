/* kc_setup_help.js - v3.70.0
 *
 * Mission setup screen help, shared by every mission setup screen (Brian,
 * 2026-12-09, after a tester froze on a setup screen with the intro off).
 *
 * 1. Idle prompt. No key for 15 seconds after the intro has finished (or
 *    after entering, when the intro is off) speaks a prompt through the
 *    screen reader and shows it on screen. Again 30 seconds later, then
 *    every 60 seconds. Any key restarts the count from 15 seconds.
 * 2. A visual-only line, "X: hear mission instructions", on every setup
 *    screen that has instructions (the display area is aria-hidden).
 * 3. X: plays the instructions when they are not playing. X while they are
 *    playing stops them and flips the saved on/off setting, and says which.
 *
 * Adding a mission: add its setup status to `screens` below with its intro
 * id and recorded clip (src) or spoken text, and call
 * KC.setupHelp.pressX() for its X key.
 */

KC.setupHelp = {
    FIRST_MS: 15000,
    SECOND_MS: 30000,
    REPEAT_MS: 60000,
    TICK_MS: 500,

    // S1 whitelist: status -> where that screen's instructions live.
    screens: {
        MISSION_START: function() {
            const l = KC.state.activeLesson;
            return l ? { id: l.id, src: l.audio_briefing || null, text: null } : null;
        },
        ARCHIVE_SETUP:  function() { return { id: KC.hub.archiveIntroId,  src: KC.hub.archiveIntroSrc,  text: null }; },
        ACOUSTIC_SETUP: function() { return { id: KC.hub.acousticIntroId, src: KC.hub.acousticIntroSrc, text: null }; },
        COMMS_SETUP:    function() { return { id: KC.hub.commsIntroId,    src: KC.hub.commsIntroSrc,    text: null }; },
        INCIN_SETUP:    function() { return { id: KC.hub.incinIntroId,    src: KC.hub.incinIntroSrc,    text: null }; },
        TYPETEST_SETUP: function() {
            return { id: KC.hub.ttIntroId, src: null, text: KC.hub.ttIntroText(), paused: KC.hub.ttPage !== null };
        },
        ENGINE_SETUP:   function() {
            return {
                id: KC.hub.engineIntroId,
                src: KC.hub.engineIntroSrc || null,
                text: KC.hub.engineIntroText || null,
                paused: KC.hub.engineHowtoIndex >= 0          // How to play pages are open
            };
        }
    },

    MSG_DEFAULT: "X: hear mission instructions",
    MSG_OFF_PROMPT: "The mission instructions are turned off. Press X to hear them.",
    MSG_NAV: "Use the Up and Down Arrows to choose, then press Enter on Start mission.",
    MSG_ON_PROMPT_X: "Press X to hear the instructions again.",
    MSG_NOW_ON: "Mission instructions on. They will play each time you open this mission.",
    MSG_NOW_OFF: "Mission instructions off.",
    MSG_STILL_OFF: "Mission instructions are still off. To turn them on, press X while they are playing.",

    current: null,       // setup status being tracked, or null
    idleSince: 0,
    prompts: 0,
    textHoldUntil: 0,    // spoken-text instructions (no clip): treated as playing until then
    hintEl: null,
    hintMode: "default", // default | prompt | status | playing
    timer: null,

    init: function() {
        this.hintEl = document.getElementById('setup-hint');
        if (this.timer) clearInterval(this.timer);
        this.timer = setInterval(() => this.tick(), this.TICK_MS);
    },

    info: function() {
        const fn = Object.prototype.hasOwnProperty.call(this.screens, KC.state.status) ? this.screens[KC.state.status] : null;
        return fn ? fn() : null;
    },

    hasInstructions: function(info) {
        return !!(info && (info.src || info.text));
    },

    isDisabled: function(id) {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[id] === true;
    },

    isPlaying: function() {
        const n = KC.audio && KC.audio.introNode;
        if (n && !n.paused && !n.ended) return true;
        return Date.now() < this.textHoldUntil;
    },

    // About 240 words a minute, a typical screen reader rate.
    speechMs: function(text) {
        const words = String(text || "").split(/\s+/).filter(Boolean).length;
        return Math.max(4000, words * 250);
    },

    say: function(text) {
        const lr = KC.els && KC.els.liveRegion;
        if (lr && lr.innerText === text) {                    // same text twice is not re-read otherwise
            lr.innerText = "";
            setTimeout(() => KC.core.announce(text), 80);
            return;
        }
        KC.core.announce(text);
    },

    showHint: function(text, mode) {
        this.hintMode = mode || "default";
        const el = this.hintEl;
        if (!el) return;
        if (el.textContent !== text) el.textContent = text;
        el.classList.toggle('setup-hint-alert', this.hintMode === "prompt" || this.hintMode === "status");
    },

    syncHint: function(info) {
        const el = this.hintEl;
        if (!el) return;
        const show = !!(this.current && this.hasInstructions(info) && !info.paused);
        if (el.hidden === show) {
            el.hidden = !show;
            if (KC.core && KC.core.fitDisplay) KC.core.fitDisplay();
        }
        if (show && this.hintMode === "playing" && !this.isPlaying()) this.showHint(this.MSG_DEFAULT);
    },

    enter: function(status, info) {
        this.current = status;
        this.idleSince = Date.now();
        this.prompts = 0;
        this.textHoldUntil = 0;
        // Engine Tuning speaks its instructions through the screen reader on
        // entry; hold the idle clock while that is likely still being read.
        if (info && !info.src && info.text && !this.isDisabled(info.id)) {
            this.textHoldUntil = Date.now() + this.speechMs(info.text);
        }
        this.showHint(this.MSG_DEFAULT);
    },

    leave: function() {
        this.current = null;
        this.textHoldUntil = 0;
        this.showHint(this.MSG_DEFAULT);
    },

    dueMs: function() {
        if (this.prompts === 0) return this.FIRST_MS;
        return this.FIRST_MS + this.SECOND_MS + (this.prompts - 1) * this.REPEAT_MS;
    },

    tick: function() {
        const info = this.info();
        if (!info) {
            if (this.current) this.leave();
            this.syncHint(null);
            return;
        }
        if (this.current !== KC.state.status) this.enter(KC.state.status, info);
        this.syncHint(info);

        const now = Date.now();
        if (info.paused || this.isPlaying()) {                // the clock starts when the intro ends
            this.idleSince = now;
            this.prompts = 0;
            return;
        }
        if (now - this.idleSince >= this.dueMs()) {
            this.prompts++;
            this.prompt(info);
        }
    },

    prompt: function(info) {
        let text;
        if (!this.hasInstructions(info))       text = this.MSG_NAV;
        else if (this.isDisabled(info.id))     text = this.MSG_OFF_PROMPT;
        else                                   text = `${this.MSG_NAV} ${this.MSG_ON_PROMPT_X}`;
        this.say(text);
        this.showHint(text, "prompt");
    },

    // Every key press, from KC.input before any screen handles it.
    activity: function() {
        if (!this.current) return;
        this.idleSince = Date.now();
        this.prompts = 0;
        if (this.hintMode === "prompt" || this.hintMode === "status") this.showHint(this.MSG_DEFAULT);
        setTimeout(() => this.tick(), 0);                     // hide the line at once when the key leaves the screen
    },

    pressX: function() {
        const info = this.info();
        if (!info || info.paused) return;
        if (!KC.state.profile) return;
        if (!this.hasInstructions(info)) {
            this.say("This mission has no recorded instructions.");
            return;
        }
        KC.state.profile.disabled_intros = KC.state.profile.disabled_intros || {};

        if (this.isPlaying()) {
            // Stop and flip the saved setting.
            if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro(false);
            this.textHoldUntil = 0;
            const turnOff = !this.isDisabled(info.id);
            KC.state.profile.disabled_intros[info.id] = turnOff;
            if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
            const msg = turnOff ? this.MSG_NOW_OFF : this.MSG_NOW_ON;
            this.say(msg);
            this.showHint(msg, "status");
            return;
        }

        // Not playing: play them once; the saved setting does not change.
        const off = this.isDisabled(info.id);
        this.showHint(`Playing mission instructions. Press X again to stop them and turn them ${off ? "on" : "off"}.`, "playing");
        if (info.src && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(info.src, () => {
                if (KC.state.status !== this.current) return;
                if (this.isDisabled(info.id)) this.say(this.MSG_STILL_OFF);
            });
        } else {
            this.textHoldUntil = Date.now() + this.speechMs(info.text);
            this.say(info.text);
        }
    }
};

KC.setupHelp.init();
