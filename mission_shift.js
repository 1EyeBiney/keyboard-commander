/* mission_shift.js - v0.1.0 (game v3.80.0)
 *
 * "Shift Change" — the Medbay Deck mission that teaches the Shift key:
 * capital letters, typed with the Shift key on the opposite hand.
 * Sits in the Arcade for testing. Plan: docs/missions/shift_change_plan.md
 *
 * Story  : Doctor Didja Reboot, Medbay's wildly unqualified doctor AI ("Have
 *          you rebooted yet?"), needs every chart typed with proper capitals.
 *          He has no hands. Patients pile into the waiting room.
 * Play   : each patient is one target. Level 1 single capital letters,
 *          Level 2 easy first names, Level 3 short medical logs where only
 *          names, places and days get capitals. Every key is checked as it
 *          is typed: a right key goes through to #input-trap (the screen
 *          reader echoes it); a wrong key is stopped and named in plain words.
 * Shift  : left-hand letters take Right Shift, right-hand letters Left
 *          Shift. Which Shift is held is tracked from ShiftLeft/ShiftRight
 *          key events (kc_input drops Shift before handlers, so this file
 *          listens on window itself). A wrong Shift with Shift Shocks on: the
 *          letter counts and a zap plays. (v3.93.0: keys are no longer
 *          ignored after a zap; they were lost silently, so the game fell a
 *          letter or more behind the player.)
 * Room   : 5 seats. Patients arrive on a timer (from the first key typed);
 *          a full room makes the longest waiting patient (not the one being
 *          treated) walk out. 3 walkouts end the shift. Sounds tell the room:
 *          door + patient sound on arrival, a murmur that grows, a monitor
 *          beep at 4 and 5, a slam on a walkout. The screen reader also warns
 *          (Room updates setting) and Down Arrow says the room at any time.
 * Caps   : Caps Lock pauses the room; capitals typed with it do not count.
 *
 * Setup screen (SHIFT_SETUP) lives at the end of this file on KC.hub.
 *
 * Sentinel Compliance:
 *   S1 — strict === checks on state and keys.
 *   S2 — async steps capture `dictationId` and abort on token drift.
 *   S3 — stop() clears timeouts, intervals, listeners, loops and audio.
 *   S4 — `if (e.repeat) return;` is the first gate in handleInput.
 *   S6 — exit path: stop() -> stopIntro -> stopActiveAudio -> flush -> enterHub.
 *   S7 — feedback uses KC.core.announce; no native modals.
 */

window.KC = window.KC || {};
KC.handlers = KC.handlers || {};
KC.mission  = KC.mission  || {};
window.GAME_DATA = window.GAME_DATA || {};

/* =========================================================================
 *  1. GAME DATA
 *  No word appears both with and without a capital (Brian, 2026-12-10).
 *  No hyphens or apostrophes, so every target is letters and spaces.
 * ========================================================================= */
GAME_DATA.shift = {
    levels: [
        { id: "letters", n: 1, name: "Capital letters", detail: "one capital letter at a time" },
        { id: "names",   n: 2, name: "First names", detail: "one easy first name at a time" },
        { id: "notes",   n: 3, name: "Medical logs", detail: "short medical logs for Doctor Didja, where names, rooms and days get capitals" }
    ],
    rooms: [
        { id: "normal",   name: "Normal" },
        { id: "busy",     name: "Busy, patients arrive faster" },
        { id: "practice", name: "Practice, the next patient comes when you finish" }
    ],
    patientCounts: [10, 20, 30],
    // v3.84.0 (Brian): off by default; Tab or Slash spells on request.
    spellModes: [
        { id: "never",  name: "Off, Tab or Slash spells on request" },
        { id: "first",  name: "First time a name appears" },
        { id: "always", name: "Always" }
    ],
    // v3.89.0 (Brian): Belle says what to type; Doctor Didja says the rest.
    voiceModes: [
        { id: "belle",  name: "Belle" },
        { id: "reader", name: "Screen reader" }
    ],
    // v3.91.0 (Brian): arrivals are never spoken; the door sound says it, and
    // Down Arrow gives the count. Warnings wait until Belle has finished.
    roomSpeech: [
        { id: "warn",  name: "Warnings only" },
        { id: "off",   name: "Off, sounds only" }
    ],

    leftHand: "qwertasdfgzxcvb",
    homeRow: "ASDFGHJKL",

    // v3.82.0 (Brian): no ranks or titles, and nothing hard to spell. This is
    // a Shift key drill, not a spelling test. Every name and word is short
    // and spelled the way it sounds. Titles stay listed only so they are
    // never spelled out if one is ever used.
    titles: [],
    // Easy first names: crew and night shift crew.
    crew: ["Amelia", "Jerry", "Snippy", "Hope", "Belle"],
    nightShift: ["Sam", "Max", "Rosa", "Omar", "Nina", "Leo", "Ava", "Ben", "Lily",
        "Zoe", "Hugo", "Ruby", "Felix", "Iris", "Otto", "Ivan", "Gus", "Tess",
        "Ella", "Finn", "Gwen", "Hank", "Jack", "Kate", "Liam", "Milo", "Ned",
        "Pete", "Rex", "Tara", "Vera", "Walt", "Zack", "Dan", "Kim", "Tom",
        "Ann", "Bob", "Pam", "Ted", "Tim", "Jill", "Nick", "Fred", "Molly"],
    // Greenhouse patients: space cows and the contract chickens.
    cows: ["Bessie", "Daisy", "Clover", "Buttercup"],
    chickens: ["Nugget", "Peck", "Cluck", "Coco"],
    places: ["Medbay", "Bridge", "Arcade", "Greenhouse", "Garbage Deck"],
    planets: ["Earth", "Mars", "Venus", "Pluto"],
    days: ["Monday", "Tuesday", "Thursday", "Friday", "Saturday", "Sunday"],
    months: ["January", "March", "April", "June", "July", "August", "October", "November", "December"],

    // Level 3 medical logs (v3.88.0, Brian): Doctor Didja dictates what he
    // did for a patient, a crew member or ship AI. P person, Q a second
    // person, L room. About 30 percent also end "on {D}". Short, easy words,
    // no apostrophes or possessives, and no lower case word here is ever a
    // name or room elsewhere (no hope, max, jack, bridge, deck).
    // v3.90.0 (Brian): 5 typed words at most. Built only from pieces
    // already recorded, so the room logs reuse "sent", "took" and "to the".
    logs: [
        // Treatments
        "ran a scan on {P}",
        "gave {P} a new fan",
        "cleaned the fan of {P}",
        "gave {P} more memory",
        "patched the code of {P}",
        "dusted the keys of {P}",
        "reset the clock of {P}",
        "oiled the gears of {P}",
        "rebooted {P} two times",
        "wiped a virus off {P}",
        "gave {P} an update",
        "put new screws in {P}",
        // Faults
        "hard drive failed on {P}",
        "{P} has a hot chip",
        "{P} lost a file",
        "{P} will not boot",
        "{P} has a bug",
        "{P} keeps beeping",
        "{P} has low power",
        "{P} has a cracked screen",
        "{P} has a virus",
        "{P} did not reboot yet",
        // Rooms (one-word rooms only, to stay at 5 words)
        "sent {P} to the {L}",
        "took {P} to the {L}",
        // Two patients
        "{P} gave {Q} a virus"
    ],
    maxLogWords: 5,
};

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.shift
 * ========================================================================= */
KC.handlers.shift = {
    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (first gate). A held Tab never leaves.
        if (e.repeat) { if (e.key === "Tab" || (typeof e.key === "string" && e.key.length === 1)) e.preventDefault(); return; }
        KC.mission.shift.onKey(e);
    },
    endMission: function() {
        KC.mission.shift.escape();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.shift
 * ========================================================================= */
KC.mission.shift = {
    id: "D03-SHIFT",

    /* -------- runtime fields -------- */
    isActive:    false,
    state:       "IDLE",      // IDLE | OPENING | LINE | DONE_LINE | FINISHING | COMPLETE | EXITING
    dictationId: null,
    timeouts:    [],
    tickTimer:   null,
    idleTimer:   null,

    SEATS:       5,
    // v3.85.0 and v3.87.0 (Brian): background sounds sit well under the screen reader.
    // The door (patient arriving) and the "next" chime stay as they were.
    VOL_PATIENT: 0.08,       // moo, cluck, robot, cough (0.8, then 0.25 in v3.85.0)
    VOL_MONITOR: 0.06,       // beeps at 4 and 5 waiting (0.55, then 0.18)
    VOL_WALKOUT: 0.25,       // door slam (0.8, then 0.45)
    VOL_ZAP:     0.25,       // Shift Shock (0.8, then 0.45)
    MAX_WALKOUTS: 3,
    ZAP_MS:      1000,
    IDLE_MS:     10000,
    TICK_MS:     100,
    RECENT_MAX:  50,

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */
    init: function(cfg) {
        this.stop();                                          // S3
        this.isActive = true;
        this.cfg = Object.assign({ level: "letters", room: "normal", patients: 20, shocks: true, spell: "never", roomSpeech: "warn", voice: "belle", didja: true }, cfg || {});
        const d = GAME_DATA.shift;
        this.level = d.levels.find(l => l.id === this.cfg.level) || d.levels[0];
        this.queue = [];            // patients in the room; queue[0] is being treated
        this.treated = 0;
        this.walkouts = 0;
        this.spawned = 0;
        this.walkoutNames = [];
        this.pos = 0;               // characters of queue[0].text typed right
        this.wordMisses = 0;
        this.started = false;       // the room runs from the first key typed
        this.activeMs = 0;          // room time, without pauses
        this.firstKeyAt = 0;
        this.endAt = 0;
        this.nextArrival = 0;
        this.arrivalGap = 0;
        this.lastTick = 0;
        this.beepAt = 0;
        this.zapUntil = 0;
        this.capsPaused = false;
        this.spelled = {};
        this.recent = [];
        this.warned4 = false;
        // Stats
        this.keys = 0; this.goodKeys = 0;
        this.capTotal = 0; this.capFirst = 0;
        this.capHandRight = 0; this.capHandTotal = 0;
        this.zaps = 0;
        this.typos = 0;             // v3.93.0: small typos, counted quietly
        this.extraCaps = 0;         // capitals typed where none belonged
        this.errPatients = 0;       // patients with any mistake
        this.patientErr = false;
        this.typed = "";
        this.capMiss = {};          // capital letter -> mistakes
        this.zapMiss = {};          // capital letter -> zaps
        this.mistakeLog = [];
        this.posMissed = false;
        this.shiftHeld = { left: false, right: false };
        this.resultLines = null;
        this.resultIndex = 0;
        this.state = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = "Shift Change";
    },

    start: function() {
        if (!this.isActive) return;
        // v3.81.0: the mission music plays on under the shift (not ducked).
        if (KC.input && KC.input.flush) KC.input.flush();
        this._listenShift(true);
        this._startLoops();
        const tok = this._newToken();
        this.state = "OPENING";
        this._admit();                                        // the first patient
        this._render();
        const rec = this._getRecord();
        const first = rec.history.length === 0;
        const open = first
            ? "Doctor Didja Reboot: Welcome, welcome to Medbay! Have you rebooted yet? No matter. Type each chart exactly. Left hand letters take Right Shift, right hand letters take Left Shift. Tab spells the word you are on and says the rest, Shift Tab says it all, Down Arrow tells you the waiting room. Patients start arriving when you type your first key."
            : "Doctor Didja Reboot: Back again! Have you rebooted yet? The waiting room opens with your first key.";
        this.state = "LINE";
        const notes = this.level.id === "notes";
        this.preloadVoices();
        this._speak([
            this._D(first ? "sd_greet_first" : "sd_greet_back", open),
            this._D(notes ? "sd_auto_send" : "sd_auto_none", notes ? "Press Enter to send each log." : "No Enter needed: the next patient comes by itself."),
            this._D("sd_first", "First patient,")
        ].concat(this._patientIntro(this.queue[0])));
        this._armIdle(tok);
        this.tickTimer = setInterval(() => this._tick(), this.TICK_MS);
        return tok;
    },

    stop: function() {
        this.state = "EXITING";
        this.dictationId = null;
        if (Array.isArray(this.timeouts)) this.timeouts.forEach(clearTimeout);
        this.timeouts = [];
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this._clearIdle();
        this._listenShift(false);
        this._stopLoops();
        this._vStop();
        this._vPending = null;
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

    // Escape: during a shift with patients treated, end it and show results;
    // otherwise (nothing done yet, or on the results screen) go to the hub.
    escape: function() {
        if ((this.state === "LINE" || this.state === "DONE_LINE") && this.treated > 0) {
            if (KC.state) KC.state.status = "ACTIVE_TYPING";
            this._finish("You ended the shift.");
            return;
        }
        this.exitToHub();
    },

    replayFromResults: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush)           KC.input.flush();
        if (KC.hub && KC.hub.enterShiftSetup)     KC.hub.enterShiftSetup(true);
    },

    /* ====================================================================
     *  Targets
     * ==================================================================== */
    _pick: function(list) { return list[Math.floor(Math.random() * list.length)]; },

    // A fresh pick, not one of the last few (so targets do not repeat soon).
    _fresh: function(make) {
        let t = make();
        for (let i = 0; i < 12 && this.recent.indexOf(t) !== -1; i++) t = make();
        this.recent.push(t);
        if (this.recent.length > 8) this.recent.shift();
        return t;
    },

    _makeTarget: function() {
        const d = GAME_DATA.shift;
        const lv = this.level.id;
        if (lv === "letters") {
            // The first 8 come from the home row, then any letter.
            const src = (this.spawned < 8) ? d.homeRow : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            return { text: this._fresh(() => this._pick(src.split(""))), kind: this._kindFor(null) };
        }
        if (lv === "names") {
            // v3.82.0: one easy first name per patient.
            const all = d.crew.concat(d.nightShift, d.cows, d.chickens);
            const text = this._fresh(() => this._pick(all));
            const kind = d.cows.indexOf(text) !== -1 ? "cow" : (d.chickens.indexOf(text) !== -1 ? "chicken" : "person");
            return { text: text, kind: this._kindFor(kind) };
        }
        // Medical logs (v3.88.0). v3.89.0: each log keeps its pieces (segs),
        // so Belle can say it from recorded parts.
        let segs = null;
        const slug = (x) => this._vSlug(x);
        const text = this._fresh(() => {
            const people = d.crew.concat(d.nightShift);
            const p = this._pick(people);
            let q = this._pick(people);
            while (q === p) q = this._pick(people);
            const words = [];
            segs = [];
            const add = (txt, id) => {
                const w = txt.split(" ");
                segs.push({ id: id, w0: words.length, w1: words.length + w.length });
                w.forEach(x => words.push(x));
            };
            const tpl = this._pick(d.logs);
            // Words the pattern has after the room slot, counting each slot as one.
            const tplWords = (() => { const i = tpl.indexOf("{L}"); return i === -1 ? 0 : tpl.slice(i).replace(/\{[A-Z]\}/g, "X").split(" ").length; })();
            tpl.split(/(\{[A-Z]\})/).map(x => x.trim()).filter(Boolean).forEach(x => {
                if (x === "{P}") add(p, `sb_n_${slug(p)}`);
                else if (x === "{Q}") add(q, `sb_n_${slug(q)}`);
                else if (x === "{L}") {
                    // A room that keeps the log within maxLogWords.
                    const room = words.length + (tplWords - 1);
                    const fits = d.places.filter(r => room + r.split(" ").length <= d.maxLogWords);
                    const r = this._pick(fits.length ? fits : d.places);
                    add(r, `sb_r_${slug(r)}`);
                }
                else add(x, `sb_p_${slug(x)}`);
            });
            // A day ("on Friday", 2 words) only where the log has room for it.
            if (words.length + 2 <= d.maxLogWords && Math.random() < 0.5) { const day = this._pick(d.days); add(`on ${day}`, `sb_d_${slug(day)}`); }
            return words.join(" ");
        });
        return { text: text, kind: this._kindFor("person"), segs: segs };
    },

    // The sound a patient makes on arrival.
    _kindFor: function(kind) {
        if (kind === "cow" || kind === "chicken") return kind;
        return this._pick(["robot", "cough", "cow", "chicken"]);
    },

    // Whether a capitalised word gets spelled the first time (names only;
    // titles, places, days, months and planets are everyday words).
    _isName: function(w) {
        const d = GAME_DATA.shift;
        if (d.titles.indexOf(w) !== -1) return false;
        if (d.days.indexOf(w) !== -1 || d.months.indexOf(w) !== -1 || d.planets.indexOf(w) !== -1) return false;
        const placeWords = d.places.join(" ").split(" ");
        if (placeWords.indexOf(w) !== -1) return false;
        return /^[A-Z][a-z]+$/.test(w);
    },

    // Spoken form: "cap" before every capital (v3.88.0, Brian: shorter than "capital") (lines may start lower case).
    speechFor: function(text) {
        if (text.length === 1 && /[A-Z]/.test(text)) return `cap ${text}`;
        return text.split(" ").map(w => /^[A-Z]/.test(w) ? `cap ${w}` : w).join(" ");
    },

    _spellWord: function(w) {
        return w.split("").map(ch => /[A-Z]/.test(ch) ? `cap ${ch}` : ch.toUpperCase()).join(", ");
    },

    // What is said when a patient comes up: the target and, for names not
    // heard yet this shift (Spell names setting), their spelling.
    // v3.89.0: a list of voice items (see _speak).
    _patientIntro: function(p) {
        if (!p) return [];
        const out = this._targetItems(p, 0);
        if (p.text.length > 1 && this.cfg.spell !== "never") {
            p.text.split(" ").forEach(w => {
                if (!this._isName(w)) return;
                if (this.cfg.spell === "first" && this.spelled[w]) return;
                this.spelled[w] = true;
                out.push(this._B(`sb_n_${this._vSlug(w)}`, `. ${w}`), this._B("sb_spelled", "is spelled"));
                this._spellItems(w).forEach(x => out.push(x));
            });
        }
        return out;
    },

    /* ====================================================================
     *  The waiting room
     * ==================================================================== */
    // Seconds between arrivals at the start, by level and room speed.
    _baseGap: function() {
        const base = { letters: 5000, names: 8000, notes: 12000 }[this.level.id] || 6000;
        return (this.cfg.room === "busy") ? base * 0.75 : base;
    },

    _admit: function() {
        const p = this._makeTarget();
        p.id = ++this.spawned;
        p.name = this._patientName(p);
        this.queue.push(p);
        return p;
    },

    // A display name for walkout lines.
    _patientName: function(p) {
        const d = GAME_DATA.shift;
        const w = p.text.split(" ").find(x => this._isName(x));
        if (w) return w;
        if (p.kind === "cow") return this._pick(d.cows);
        if (p.kind === "chicken") return this._pick(d.chickens);
        return this._pick(d.nightShift);
    },

    _needed: function() {
        // Patients still to come so the shift can reach its count.
        return this.cfg.patients - this.treated - this.queue.length;
    },

    _arrive: function() {
        if (this._needed() <= 0) return;
        let left = null;
        if (this.queue.length >= this.SEATS) {
            // Full: the longest waiting patient (not the one being treated) walks out.
            left = this.queue.splice(1, 1)[0];
            this.walkouts += 1;
            this.walkoutNames.push(left.name);
        }
        const p = this._admit();
        this._sfx("sc_door");
        const t = setTimeout(() => this._sfx(`sc_${p.kind}${(p.kind === "cow" || p.kind === "chicken") ? (Math.random() < 0.5 ? 1 : 2) : ""}`, this.VOL_PATIENT), 350);
        this.timeouts.push(t);
        this._roomChanged();
        if (left) {
            const t2 = setTimeout(() => this._sfx("sc_walkout", this.VOL_WALKOUT), 700);
            this.timeouts.push(t2);
            if (this.cfg.roomSpeech !== "off") this._speakAfter([this._D(`sd_walk${Math.min(3, this.walkouts)}`, `Walkout! ${left.name} left without rebooting. ${this.walkouts} of ${this.MAX_WALKOUTS}.`)]);
            if (this.walkouts >= this.MAX_WALKOUTS) {
                const t3 = setTimeout(() => { if (this.state === "LINE" || this.state === "DONE_LINE") this._finish("Three walkouts. The shift is over."); }, 1500);
                this.timeouts.push(t3);
            }
            this._render();
            return;
        }
        const n = this.queue.length;
        if (this.cfg.roomSpeech === "warn" && n === this.SEATS - 1 && !this.warned4) { this.warned4 = true; this._speakAfter([this._D("sd_almost_full", "Room almost full.")]); }
        else if (this.cfg.roomSpeech === "warn" && n === this.SEATS) this._speakAfter([this._D("sd_full", "Room full.")]);
        if (n < this.SEATS - 1) this.warned4 = false;
        this._render();
    },

    _tick: function() {
        const now = performance.now();
        const dt = this.lastTick ? now - this.lastTick : 0;
        this.lastTick = now;
        if (!this.started || this.capsPaused) return;
        if (this.state !== "LINE" && this.state !== "DONE_LINE") return;
        if (this.walkouts >= this.MAX_WALKOUTS) return;          // the shift is ending
        this.activeMs += dt;
        if (this.cfg.room !== "practice" && this.activeMs >= this.nextArrival) {
            this._arrive();
            // A little faster with every arrival, down to 70 percent.
            this.arrivalGap = Math.max(this._baseGap() * 0.7, this.arrivalGap * 0.97);
            this.nextArrival = this.activeMs + this.arrivalGap;
        }
        // Monitor beep: every 900 ms with 4 waiting, 500 ms with a full room.
        const n = this.queue.length;
        if (n >= this.SEATS - 1) {
            const gap = (n >= this.SEATS) ? 500 : 900;
            if (now - this.beepAt >= gap) { this.beepAt = now; this._sfx("sc_monitor", this.VOL_MONITOR); }
        }
        if (this.activeMs % 1000 < this.TICK_MS) this._render();
    },

    _startRoom: function() {
        if (this.started) return;
        this.started = true;
        this.firstKeyAt = performance.now();
        this.lastTick = performance.now();
        this.arrivalGap = this._baseGap();
        this.nextArrival = this.arrivalGap;
        this._roomChanged();
    },

    roomStatus: function() {
        const n = this.queue.length;
        const waiting = Math.max(0, n - 1);
        const left = this.cfg.patients - this.treated;
        let s = `${waiting} waiting behind this patient, ${n} of ${this.SEATS} seats. ${this.walkouts} of ${this.MAX_WALKOUTS} walkouts. ${this.treated} treated, ${left} to go.`;
        if (!this.started && this.cfg.room !== "practice") s += " The room opens with your first key.";
        return s;
    },

    /* ====================================================================
     *  Sounds (audio/mg_shift). Sounds add to speech; nothing needs them.
     * ==================================================================== */
    _sfx: function(key, vol) {
        const path = GAME_DATA.audio_bank && GAME_DATA.audio_bank[key];
        if (!path) return;
        try {
            const a = new Audio(path);
            a.volume = (typeof vol === "number") ? vol : 0.8;
            a.play().catch(() => {});
        } catch (err) { /* no audio */ }
    },

    _startLoops: function() {
        this._stopLoops();
        const mk = (key) => {
            const path = GAME_DATA.audio_bank && GAME_DATA.audio_bank[key];
            if (!path) return null;
            const a = new Audio(path);
            a.loop = true;
            a.volume = 0;
            a.play().catch(() => {});
            return a;
        };
        this.loopLow = mk("sc_murmur_low");
        this.loopBusy = mk("sc_murmur_busy");
    },

    _stopLoops: function() {
        [this.loopLow, this.loopBusy].forEach(a => { if (a) { try { a.pause(); } catch (err) { /* gone */ } } });
        this.loopLow = null;
        this.loopBusy = null;
    },

    // Murmur: quiet with 1 or 2 seated, busier from 3, packed at 5.
    // v3.85.0: about a third of the old level (Brian could not hear speech).
    _roomChanged: function() {
        const n = this.started ? this.queue.length : 0;
        if (this.loopLow) this.loopLow.volume = n >= 1 ? Math.min(0.06, 0.02 + 0.01 * n) : 0;
        if (this.loopBusy) this.loopBusy.volume = n >= 3 ? Math.min(0.07, (n - 2) * 0.023) : 0;
    },

    /* ====================================================================
     *  Shift keys
     * ==================================================================== */
    _listenShift: function(on) {
        if (this._shiftDown) {
            window.removeEventListener("keydown", this._shiftDown, true);
            window.removeEventListener("keyup", this._shiftUp, true);
            window.removeEventListener("blur", this._shiftBlur);
            this._shiftDown = this._shiftUp = this._shiftBlur = null;
        }
        if (!on) return;
        this._shiftDown = (e) => {
            if (e.code === "ShiftLeft") this.shiftHeld.left = true;
            else if (e.code === "ShiftRight") this.shiftHeld.right = true;
        };
        this._shiftUp = (e) => {
            if (e.code === "ShiftLeft") this.shiftHeld.left = false;
            else if (e.code === "ShiftRight") this.shiftHeld.right = false;
            if (e.key === "Shift" && !e.shiftKey) { this.shiftHeld.left = false; this.shiftHeld.right = false; }
        };
        this._shiftBlur = () => { this.shiftHeld.left = false; this.shiftHeld.right = false; };
        window.addEventListener("keydown", this._shiftDown, true);
        window.addEventListener("keyup", this._shiftUp, true);
        window.addEventListener("blur", this._shiftBlur);
    },

    // "Left Shift" or "Right Shift" for a letter.
    shiftFor: function(ch) {
        return GAME_DATA.shift.leftHand.indexOf(ch.toLowerCase()) !== -1 ? "Right Shift" : "Left Shift";
    },

    // Whether the Shift actually held suits the letter; null when unknown.
    _handOk: function(ch) {
        const wantRight = this.shiftFor(ch) === "Right Shift";
        const l = this.shiftHeld.left, r = this.shiftHeld.right;
        if (!l && !r) return null;
        return wantRight ? r : l;
    },

    /* ====================================================================
     *  Keys
     * ==================================================================== */
    onKey: function(e) {
        const k = e.key;
        if (k === "Tab") {
            e.preventDefault();
            if (this.state === "LINE" || this.state === "DONE_LINE") { if (e.shiftKey) this.repeatAll(); else this.repeatRest(); }
            return;
        }
        if (k === "Escape") return;                           // ACTIVE_TYPING router

        if (this.state === "COMPLETE") {
            e.preventDefault();
            if (k === "Enter") this.replayFromResults();
            else if (k === "ArrowDown") this._reviewResults(1);
            else if (k === "ArrowUp") this._reviewResults(-1);
            return;
        }
        if (this.state !== "LINE" && this.state !== "DONE_LINE") {
            if (k === "Enter" || k === "Backspace" || (typeof k === "string" && k.length === 1)) e.preventDefault();
            return;
        }

        if (k === "ArrowDown") { e.preventDefault(); this._speak([this._T(this.roomStatus())]); return; }
        if (k === "ArrowUp") { e.preventDefault(); this.repeatAll(); return; }
        if (k === "/") { e.preventDefault(); this.spellCurrent(); return; }
        if (k === "Backspace") { e.preventDefault(); return; }    // only right keys are ever in the box

        // Caps Lock: pause the room until it is off.
        const caps = (typeof e.getModifierState === "function") && e.getModifierState("CapsLock");
        if (k === "CapsLock") {
            this._setCaps(caps);
            return;
        }
        if (this.capsPaused && !caps && typeof k === "string" && k.length === 1) this._setCaps(false);

        if (k === "Enter") {
            e.preventDefault();
            this._clearIdle();
            const p = this.queue[0];
            if (!p) return;
            if (this.state === "DONE_LINE") {
                if (this.level.id === "notes") this._treat();
                return;                                      // Levels 1 and 2 move on by themselves
            }
            // v3.83.0: Enter before typing anything says the patient again.
            // Levels 1 and 2 move on by themselves, so an Enter pressed out
            // of habit after a name made the screen reader stop speaking just
            // as the next patient was announced (Brian's test).
            if (this.pos === 0) { this._speak(this._targetItems(p, 0)); this._armIdle(this.dictationId); return; }
            // v3.93.0 (Brian): never stuck. Enter sends an unfinished entry;
            // the rest counts as one typo, and any capitals left as missed.
            this._finishEarly(p);
            return;
        }

        if (typeof k !== "string" || k.length !== 1) return;

        if (caps && /[A-Za-z]/.test(k)) {
            e.preventDefault();
            this._setCaps(true);
            return;
        }


        this._clearIdle();
        this._startRoom();
        const p = this.queue[0];
        if (!p) { e.preventDefault(); return; }
        if (this.state === "DONE_LINE") {
            e.preventDefault();
            if (this.level.id === "notes") this._speak([this._D("sd_log_done", "That log is done. Press Enter to send it.")]);
            return;
        }
        const want = p.text[this.pos];
        this.keys += 1;
        const isCap = /[A-Z]/.test(want);

        if (k !== want) {
            // v3.93.0 (Brian): this mission judges capitals, not spelling.
            // A capital mistake (missed capital, or a capital where none
            // belongs) gets a correction and one retry; anything else is a
            // small typo, counted quietly, and typing carries on.
            const kCap = /[A-Z]/.test(k);
            if (isCap || (kCap && want !== " ")) { e.preventDefault(); this._capMistake(k, want, p); return; }
            this._typo(k, want, p);
            return;
        }

        // Right key: let it through for the screen reader echo.
        // v3.93.0: a correction or reminder still talking is now out of date.
        if (this._vStale) this._vStop();
        this.goodKeys += 1;
        if (isCap) {
            this.capTotal += 1;
            if (!this.posMissed) this.capFirst += 1;
            const ok = this._handOk(want);
            if (ok !== null) {
                this.capHandTotal += 1;
                if (ok) this.capHandRight += 1;
            }
            if (ok === false && this.cfg.shocks) this._zap(want);
        }
        this.posMissed = false;
        this.pos += 1;
        this.typed += k;
        this._afterAdvance(p);
    },

    // After the position moves on: the entry may be complete.
    _afterAdvance: function(p) {
        if (this.pos >= p.text.length) {
            if (this.level.id === "notes") {
                this.state = "DONE_LINE";
                const t = setTimeout(() => this._render(), 0);
                this.timeouts.push(t);
            } else {
                this.state = "DONE_LINE";
                const tok = this.dictationId;
                const t = setTimeout(() => { if (this.dictationId === tok && this.state === "DONE_LINE") this._treat(); }, 180);
                this.timeouts.push(t);
            }
        } else {
            const t = setTimeout(() => this._render(), 0);
            this.timeouts.push(t);
        }
        this._armIdle(this.dictationId);
    },

    // v3.93.0: a small typo. No speech and no retyping. A wrong letter takes
    // its place; Space where a letter was due skips to the next word; an
    // extra letter where Space was due is dropped.
    _typo: function(k, want, p) {
        if (this._vStale) this._vStop();
        this.typos += 1;
        this.patientErr = true;
        this.mistakeLog.push({ want: want, got: k, text: p.text });
        if (want === " ") { this._armIdle(this.dictationId); return; }
        if (k === " ") {
            const sp = p.text.indexOf(" ", this.pos);
            const end = (sp === -1) ? p.text.length : sp + 1;
            // Capitals skipped over still count as missed.
            p.text.slice(this.pos, end).split("").forEach(ch => { if (/[A-Z]/.test(ch)) { this.capTotal += 1; this.capMiss[ch] = (this.capMiss[ch] || 0) + 1; } });
            this.typed += p.text.slice(this.pos, end).replace(/[^ ]/g, "_");
            this.pos = end;
        } else {
            this.typed += k;
            this.pos += 1;
        }
        this.posMissed = false;
        this._afterAdvance(p);
    },

    // v3.93.0: a capital mistake. Doctor Didja corrects it and the player
    // gets one more try; a second miss is typed for them, and they go on.
    _capMistake: function(k, want, p) {
        const isCap = /[A-Z]/.test(want);
        this.patientErr = true;
        this.mistakeLog.push({ want: want, got: k, text: p.text });
        if (!this.posMissed) {
            if (isCap) this.capMiss[want] = (this.capMiss[want] || 0) + 1;
            else this.extraCaps += 1;
            this.posMissed = true;
            this._sayMistake(k, want, p);
            this._armIdle(this.dictationId);
            return;
        }
        // Second miss: typed for you.
        if (isCap) this.capTotal += 1;
        this.posMissed = false;
        this.typed += want;
        this.pos += 1;
        this._speak([this._keyItem(want), this._T("typed for you. Keep going.")], true);
        this._afterAdvance(p);
    },

    // Enter before the end (Level 3), or nothing left to judge: send it.
    _finishEarly: function(p) {
        const rest = p.text.slice(this.pos);
        rest.split("").forEach(ch => { if (/[A-Z]/.test(ch)) { this.capTotal += 1; this.capMiss[ch] = (this.capMiss[ch] || 0) + 1; } });
        if (rest.replace(/ /g, "")) this.typos += 1;
        this.patientErr = true;
        this._treat();
    },

    _setCaps: function(on) {
        if (on && !this.capsPaused) {
            this.capsPaused = true;
            this._speak([this._D("sd_caps_on", "Caps Lock is on. Everyone is shouting! The waiting room is paused. Turn Caps Lock off, then keep typing.")]);
        } else if (!on && this.capsPaused) {
            this.capsPaused = false;
            this.lastTick = performance.now();
            this._speak([this._D("sd_caps_off", "Caps Lock off. Thank you. Back to work.")]);
        }
        this._render();
    },

    _zap: function(ch) {
        this.zaps += 1;
        this.zapMiss[ch] = (this.zapMiss[ch] || 0) + 1;
        this.zapUntil = performance.now() + this.ZAP_MS;
        this._sfx(Math.random() < 0.5 ? "sc_zap1" : "sc_zap2", this.VOL_ZAP);
        const left = this.shiftFor(ch) === "Left Shift";
        this._speak([this._D(left ? "sd_zap_left" : "sd_zap_right", `Clear! Zap! ${this.shiftFor(ch)} for`), this._D(`sd_cap_${ch.toLowerCase()}`, `${ch}.`)]);
    },

    keyLabel: function(ch) {
        if (ch === " ") return "Space";
        if (/[A-Z]/.test(ch)) return `cap ${ch}`;
        if (/[a-z]/.test(ch)) return `small ${ch}`;
        const names = { ",": "comma", ".": "period", "/": "slash", ";": "semicolon", "'": "apostrophe", "-": "dash" };
        return names[ch] || ch;
    },

    // The word you are in and its index.
    _wordAt: function(p) {
        const before = p.text.slice(0, this.pos);
        const idx = before.split(" ").length - 1;
        return { idx: idx, word: p.text.split(" ")[idx] || "" };
    },

    // v3.89.0: Doctor Didja says the correction ("in Jerry" is screen reader
    // only); Belle spells the rest of the word.
    _sayMistake: function(got, want, p) {
        const items = [this._keyItem(got, ","), this._D("sd_needed", "needed")];
        let wantText = this.keyLabel(want);
        let spell = [];
        if (want !== " " && p.text.length > 1) {
            const w = this._wordAt(p);
            wantText += ` in ${w.word}`;
        }
        const it = this._keyItem(want);
        it.text = wantText + ".";
        items.push(it);
        spell.forEach(x => items.push(x));
        if (/[A-Z]/.test(want) && got.toLowerCase() === want.toLowerCase()) {
            const left = this.shiftFor(want) === "Left Shift";
            items.push(this._D(left ? "sd_hold_left" : "sd_hold_right", `Hold ${this.shiftFor(want)}.`));
        }
        this._speak(items, true);
    },

    // Doctor Didja's name for a key: small d, cap D, Space.
    _keyItem: function(ch, after) {
        let id = null;
        if (ch === " ") id = "sd_space";
        else if (/[A-Z]/.test(ch)) id = `sd_cap_${ch.toLowerCase()}`;
        else if (/[a-z]/.test(ch)) id = `sd_small_${ch}`;
        return { id: id, text: this.keyLabel(ch) + (after || "") };
    },

    _nextItem: function() {
        const p = this.queue[0];
        const ch = p ? p.text[this.pos] : undefined;
        if (ch === undefined) return this._T("press Enter");
        return this._keyItem(ch);
    },

    _nextHint: function() {
        const p = this.queue[0];
        if (!p) return "";
        const ch = p.text[this.pos];
        if (ch === undefined) return "press Enter";
        if (ch === " ") return "Space";
        return this.keyLabel(ch);
    },

    /* ====================================================================
     *  Treating a patient
     * ==================================================================== */
    _treat: function() {
        const p = this.queue.shift();
        if (!p) return;
        this.treated += 1;
        if (this.patientErr) this.errPatients += 1;
        this.patientErr = false;
        this.typed = "";
        this.pos = 0;
        this.wordMisses = 0;
        this.posMissed = false;
        if (KC.input && KC.input.flush) KC.input.flush();
        this._sfx("sc_treated", 0.6);
        this._roomChanged();
        if (this.treated >= this.cfg.patients) { this._finish("Shift complete."); return; }
        if (this.queue.length === 0 || this.cfg.room === "practice") {
            if (this.queue.length === 0) {
                this._admit();
                if (this.cfg.room !== "practice") {
                    this._sfx("sc_door");
                    if (this.started) this.nextArrival = this.activeMs + this.arrivalGap;
                }
            }
        }
        this.state = "LINE";
        const tok = this._newToken();
        this._roomChanged();
        this._render();
        const leads = ["Next!", "Next patient.", "Next please!", "Excellent. Next!", "Rebooted. Next!"];
        const li = Math.floor(Math.random() * leads.length);
        this._speak([this._D(`sd_next${li + 1}`, leads[li])].concat(this._patientIntro(this.queue[0])));
        this._armIdle(tok);
    },

    repeatAll: function() {
        const p = this.queue[0];
        if (!p) return;
        this._clearIdle();
        this._speak(this._targetItems(p, 0));
        this._armIdle(this.dictationId);
    },

    // Tab: the rest from the word you are on.
    // v3.82.0 (Brian): the word Tab and Slash work on. A word whose letters
    // are all typed counts as done, so they move on to the next word even
    // before Space. needSpace: that Space is still to type.
    _tabWord: function(p) {
        const words = p.text.split(" ");
        let idx = p.text.slice(0, this.pos).split(" ").length - 1;
        let needSpace = false;
        if (p.text[this.pos] === " ") { idx += 1; needSpace = true; }
        return { idx: Math.min(idx, words.length - 1), words: words, needSpace: needSpace };
    },

    // Tab: spell the word you are on, then say the rest of the target.
    // "get the bag for Amelia" after typing get: "T, H, E. Then: bag for cap Amelia".
    repeatRest: function() {
        const p = this.queue[0];
        if (!p) return;
        this._clearIdle();
        if (this.state === "DONE_LINE") { this._speak([this._D("sd_everything", "That is everything. Press Enter to send it.")]); return; }
        if (p.text.length === 1) { this._speak(this._letterHold(p.text)); this._armIdle(this.dictationId); return; }
        const t = this._tabWord(p);
        const items = t.needSpace ? [this._B("sb_space_then", "Space, then")] : [];
        this._spellItems(t.words[t.idx]).forEach(x => items.push(x));
        if (t.idx + 1 < t.words.length) {
            items.push(this._B("sb_then", "Then:"));
            this._targetItems(p, t.idx + 1).forEach(x => items.push(x));
        }
        this._speak(items);
        this._armIdle(this.dictationId);
    },

    // Slash: spell the word you are on, nothing more.
    spellCurrent: function() {
        const p = this.queue[0];
        if (!p) return;
        this._clearIdle();
        if (this.state === "DONE_LINE") { this._speak([this._D("sd_everything", "That is everything. Press Enter to send it.")]); return; }
        if (p.text.length === 1) { this._speak(this._letterHold(p.text)); return; }
        const t = this._tabWord(p);
        const w = t.words[t.idx];
        const items = t.needSpace ? [this._B("sb_space_then", "Space, then")] : [];
        this._spellItems(w, `${w} spelled `).forEach(x => items.push(x));
        this._speak(items);
        this._armIdle(this.dictationId);
    },

    _clearIdle: function() {
        if (this.idleTimer) clearTimeout(this.idleTimer);
        this.idleTimer = null;
    },

    // 10 seconds with no key: the target again, with a hint for the next capital.
    _armIdle: function(tok) {
        this._clearIdle();
        // v3.92.0: while a voice speaks, the 10 seconds wait for its end.
        if (this._vBusy() || this._vPending) { this._idleAfterVoice = tok; return; }
        this.idleTimer = setTimeout(() => {
            this.idleTimer = null;
            if (this.dictationId !== tok || (this.state !== "LINE" && this.state !== "DONE_LINE")) return;   // S2
            // v3.92.0 (Brian): no reminder before the first key of the shift,
            // and never while a voice is speaking or waiting to speak. Then
            // the full 10 seconds start again from the end of that voice.
            if (!this.started) return;
            if (this._vBusy() || this._vPending) { this._idleAfterVoice = tok; return; }
            const p = this.queue[0];
            if (!p) return;
            if (this.state === "DONE_LINE") { this._speak([this._D("sd_send_log", "Press Enter to send the log.")]); this._armIdle(tok); return; }
            const rest = p.text.slice(this.pos);
            const cap = rest.split("").find(ch => /[A-Z]/.test(ch));
            const hint = cap ? `${cap} takes ${this.shiftFor(cap)}. ` : "";
            this._speak([this._D("sd_waiting", "Doctor Didja is waiting.")].concat(this._targetItems(p, 0), [this._T(`${hint}Next key: ${this._nextHint()}.`)]), true);
            this._armIdle(tok);
        }, this.IDLE_MS);
        this.timeouts.push(this.idleTimer);
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */
    _finish: function(why) {
        if (this.state === "FINISHING" || this.state === "COMPLETE") return;
        const tok = this._newToken();
        this._clearIdle();
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this._stopLoops();
        this.state = "FINISHING";
        this.endAt = performance.now();
        // v3.93.0: capitals typed where none belonged count against it too.
        const capDen = this.capTotal + this.extraCaps;
        const capAcc = capDen ? Math.floor(this.capFirst / capDen * 100) : 0;
        const acc = this.keys ? Math.floor(this.goodKeys / this.keys * 100) : 0;
        const hand = this.capHandTotal ? Math.floor(this.capHandRight / this.capHandTotal * 100) : 100;
        const mins = this.firstKeyAt ? Math.max(1, this.endAt - this.firstKeyAt) / 60000 : 0;
        const wpm = mins > 0 ? Math.floor((this.goodKeys / 5) / mins) : 0;
        const ready = this.capTotal >= 5 && capAcc >= 85 && this.walkouts < this.MAX_WALKOUTS;
        const rec = this._getRecord();
        const prev = rec.history.length ? rec.history[rec.history.length - 1] : null;
        const clear = (this.treated >= this.cfg.patients) && this.walkouts === 0 && capAcc >= 85 && (!this.cfg.shocks || hand >= 80);
        const firstClear = clear && !rec.cleared[this.level.id];
        // v3.120.0: one payout rule (KC.economy). Ending the shift yourself pays nothing.
        const shiftResult = why === "You ended the shift." ? "left" : (this.walkouts >= this.MAX_WALKOUTS ? "failed" : (clear ? "cleared" : "finished"));
        const pay = KC.economy.pay({
            id: this.id, name: "Shift Change", level: this.level.id, keys: this.keys,
            errors: this.keys - this.goodKeys, accuracy: capAcc, wpm: wpm,
            durationMs: this.firstKeyAt ? this.endAt - this.firstKeyAt : undefined,
            result: shiftResult, firstClear: firstClear, missed: this.capMiss
        });
        const blocks = pay.blocks;
        this._record({
            date: new Date().toISOString(), level: this.level.id, room: this.cfg.room,
            patients: this.cfg.patients, treated: this.treated, walkouts: this.walkouts,
            capAcc: capAcc, acc: acc, hand: hand, zaps: this.zaps, wpm: wpm,
            shocks: this.cfg.shocks
        }, clear);

        const top = (map) => Object.keys(map).map(k => [k, map[k]]).sort((a, b) => b[1] - a[1]).slice(0, 3);
        const missTop = top(this.capMiss);
        const zapTop = top(this.zapMiss);
        const fmt = (list) => list.length ? list.map(([k, n]) => `${k} ${n} ${n === 1 ? "time" : "times"}`).join(", ") : "none";
        let verdict;
        if (ready) verdict = "Excellent shift! Your capitals are healthy, and ready for Typing Certification.";
        else if (this.walkouts >= this.MAX_WALKOUTS) verdict = "Too many walkouts! I prescribe a calmer waiting room, or Practice. And a reboot.";
        else if (this.capTotal >= 5) verdict = "Not bad. I prescribe one more shift. And a reboot.";
        else verdict = "Too few capitals to judge. Have you rebooted yet? Try a longer shift.";

        this.resultLines = [
            `${why} ${this.treated} of ${this.cfg.patients} patients treated, ${this.walkouts} ${this.walkouts === 1 ? "walkout" : "walkouts"}.`,
            `Capital accuracy: ${capAcc} percent, ${this.capFirst} of ${this.capTotal} capitals right first time${this.extraCaps ? `, and ${this.extraCaps} ${this.extraCaps === 1 ? "capital" : "capitals"} where none belonged` : ""}.`,
            `Small typos: ${this.typos}, not counted against your capitals.`
        ];
        if (this.cfg.shocks) {
            this.resultLines.push(`Correct Shift hand: ${this.capHandRight} of ${this.capHandTotal} capitals.`);
            this.resultLines.push(`Shift Shocks: ${this.zaps}${zapTop.length ? `, most on ${fmt(zapTop)}` : ""}.`);
        }
        this.resultLines.push(`Speed: ${wpm} ${wpm === 1 ? "word" : "words"} per minute.`);
        this.resultLines.push(`Capitals missed most: ${fmt(missTop)}.`);
        this.resultLines.push(`Doctor Didja says: ${verdict}`);
        let compare = "First shift saved. Open History on the setup screen to hear your shifts.";
        if (prev) {
            const dc = capAcc - prev.capAcc;
            compare = `Since your last shift: capital accuracy ${dc === 0 ? "the same" : `${dc > 0 ? "up" : "down"} ${Math.abs(dc)} percent`}.`;
        }
        this.resultLines.push(compare);
        this.resultLines.push(blocks > 0 ? `Earned ${blocks} Data Blocks${firstClear ? `, including ${KC.economy.FIRST_CLEAR} for your first clear shift on this level` : ""}.` : "No Data Blocks this time.");
        this.resultLines.push(`Shifts finished: ${rec.shifts + 1}. Five shifts unlock The Virus, the Medbay boss, when the deck opens.`);
        this.resultLines.push(KC.RESULTS_EXIT_LINE);   // v3.94.0: the last review line is the exit instruction
        this.resultIndex = 0;

        const numbers = `${this.treated} of ${this.cfg.patients} treated, ${this.walkouts} ${this.walkouts === 1 ? "walkout" : "walkouts"}. Capital accuracy ${capAcc} percent.${this.cfg.shocks ? ` Shift Shocks ${this.zaps}.` : ""}`;
        const whyId = { "Shift complete.": "sd_why_complete", "You ended the shift.": "sd_why_ended", "Three walkouts. The shift is over.": "sd_why_walkouts" }[why] || null;
        const vId = ready ? "sd_v_ready" : (this.walkouts >= this.MAX_WALKOUTS ? "sd_v_walkouts" : (this.capTotal >= 5 ? "sd_v_notbad" : "sd_v_few"));
        this._sfx(ready ? "sc_treated" : "sc_walkout", 0.6);
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
            this.state = "COMPLETE";
            this._renderResults();
            this._speak([this._D(whyId, why), this._D(vId, verdict), this._T(`${numbers} Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`)]);
        }, 500);
        this.timeouts.push(t);
        this._renderResults();
    },

    _renderResults: function() {
        if (!KC.els || !KC.els.displayText || !this.resultLines) return;
        const body = this.resultLines.map((l, i) => (i === this.resultIndex ? "> " : "  ") + l).join("\n");
        KC.els.displayText.textContent = `SHIFT CHANGE — RESULTS\n\n${body}\n\n[Up/Down: Review Report]`;
    },

    _reviewResults: function(dir) {
        if (!this.resultLines) return;
        const n = this.resultLines.length;
        this.resultIndex = Math.max(0, Math.min(n - 1, this.resultIndex + dir));
        this._renderResults();
        this._speak([this._T(`${this.resultLines[this.resultIndex]} ${this.resultIndex + 1} of ${n}.`)]);
    },

    REWARD_FIRST_CLEAR: 20,

    _payReward: function(blocks) {
        const p = KC.state && KC.state.profile;
        if (p && p.wallet && blocks > 0) p.wallet.data_blocks = (p.wallet.data_blocks || 0) + blocks;
    },

    _getRecord: function() {
        const p = KC.state && KC.state.profile;
        const recs = (p && p.mission_records) ? p.mission_records : {};
        const rec = recs[this.id] || {};
        return {
            history: Array.isArray(rec.history) ? rec.history : [],
            cleared: (rec.cleared && typeof rec.cleared === "object") ? rec.cleared : {},
            shifts: typeof rec.shifts === "number" ? rec.shifts : 0
        };
    },

    // mission_records["D03-SHIFT"] = { history: [...last 50], cleared: {level: true}, shifts }.
    _record: function(entry, clear) {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        const rec = this._getRecord();
        const cleared = Object.assign({}, rec.cleared);
        if (clear) cleared[this.level.id] = true;
        p.mission_records[this.id] = {
            history: rec.history.concat([entry]).slice(-this.RECENT_MAX),
            cleared: cleared,
            shifts: rec.shifts + 1
        };
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    /* ====================================================================
     *  Helpers
     * ==================================================================== */
    // Visual only (sighted players): the chart, each capital's Shift key, the room.
    _render: function() {
        if (!KC.els || !KC.els.displayText) return;
        if (this.state === "COMPLETE" || this.state === "FINISHING") return;
        const p = this.queue[0];
        if (!p) return;
        const typed = this.typed || "";
        const caps = [];
        p.text.split("").forEach(ch => { if (/[A-Z]/.test(ch) && caps.indexOf(ch) === -1) caps.push(ch); });
        const capLine = caps.map(ch => `${ch}: ${this.shiftFor(ch)}`).join("   ");
        const n = this.queue.length;
        const seats = "[" + "#".repeat(n) + "-".repeat(Math.max(0, this.SEATS - n)) + "]";
        const room = this.cfg.room === "practice" ? "Practice: no waiting room" : `Waiting room: ${n} of ${this.SEATS} ${seats}${this.started ? "" : " (opens with your first key)"}`;
        const keysHelp = this.level.id === "notes" ? "Type the log, Enter: send" : "Type it";
        KC.els.displayText.textContent = `SHIFT CHANGE — ${this.level.name.toUpperCase()}\n\nPATIENT ${this.treated + 1} OF ${this.cfg.patients}\n\n${p.text}\n\n> ${typed}_\n\n${capLine}\n\n${room}\nWalkouts: ${this.walkouts} of ${this.MAX_WALKOUTS}   Shift Shocks: ${this.zaps}${this.capsPaused ? "\n\nCAPS LOCK IS ON: room paused" : ""}${performance.now() < this.zapUntil ? "\n\nZAP! Rebooting your keyboard..." : ""}\n\n[${keysHelp} | Tab: spell word + rest | Shift+Tab: all | /: spell | Down: waiting room | Escape: end shift]`;
    },

    /* ====================================================================
     *  Voices (v3.89.0, Brian): Belle says what to type, Doctor Didja says
     *  everything else. An utterance is a list of { id, text } items. The
     *  clips play back to back; from the first item with no clip (voice
     *  off, not loaded yet, or text only) the rest goes to the screen
     *  reader once the clips end. Prompt voice: Screen reader and Doctor
     *  Didja voice: Off make everything text, exactly as before.
     * ==================================================================== */
    VOICE_DIR: "audio/mg_shift/vo/",
    VOL_VOICE: 1.0,
    DIDJA_IDS: ["greet_first", "greet_back", "auto_send", "auto_none", "first",
        "next1", "next2", "next3", "next4", "next5", "walk1", "walk2", "walk3",
        "almost_full", "full", "caps_on", "caps_off", "zap_left", "zap_right",
        "needed", "space", "hold_left", "hold_right", "rest", "notdone",
        "log_done", "everything", "send_log", "waiting",
        "why_complete", "why_ended", "why_walkouts",
        "v_ready", "v_walkouts", "v_notbad", "v_few"],
    _vbuf: {},
    _vSrc: [],
    _vTok: 0,

    _B: function(id, text) { return { id: id, text: text }; },
    _D: function(id, text) { return { id: id, text: text }; },
    _T: function(text) { return { id: null, text: text }; },
    _vSlug: function(x) { return String(x).toLowerCase().replace(/[^a-z ]/g, "").trim().replace(/ +/g, "_"); },
    _vPath: function(id) { return id.indexOf("char_") === 0 ? `audio/alpha/${id}.mp3` : `${this.VOICE_DIR}${id}.mp3`; },

    _vCtx: function() {
        if (KC.audio && KC.audio.ctx) return KC.audio.ctx;
        if (!this._ctx) {
            const C = window.AudioContext || window.webkitAudioContext;
            if (!C) return null;
            this._ctx = new C();
        }
        return this._ctx;
    },

    _vAllIds: function() {
        const d = GAME_DATA.shift;
        const ids = [];
        const abc = "abcdefghijklmnopqrstuvwxyz".split("");
        abc.forEach(c => ids.push(`sb_cap_${c}`, `char_${c}_snu`, `sd_cap_${c}`, `sd_small_${c}`));
        this.DIDJA_IDS.forEach(x => ids.push(`sd_${x}`));
        ["then", "space_then", "spelled", "hold_left", "hold_right"].forEach(x => ids.push(`sb_${x}`));
        d.crew.concat(d.nightShift, d.cows, d.chickens).forEach(n => ids.push(`sb_n_${this._vSlug(n)}`));
        const pieces = {};
        d.logs.forEach(t => t.split(/\{[A-Z]\}/).map(x => x.trim()).filter(Boolean).forEach(x => { pieces[x] = true; }));
        Object.keys(pieces).forEach(x => ids.push(`sb_p_${this._vSlug(x)}`));
        d.places.forEach(x => ids.push(`sb_r_${this._vSlug(x)}`));
        d.days.forEach(x => ids.push(`sb_d_${this._vSlug(x)}`));
        return ids;
    },

    // Fetch and decode every clip once (about 235 small files).
    preloadVoices: function() {
        const ctx = this._vCtx();
        if (!ctx || typeof fetch !== "function") return;
        this._vAllIds().forEach(id => {
            if (this._vbuf[id] !== undefined) return;
            this._vbuf[id] = null;                                // loading
            fetch(this._vPath(id))
                .then(r => { if (!r.ok) throw new Error("missing"); return r.arrayBuffer(); })
                .then(b => new Promise((res, rej) => ctx.decodeAudioData(b, res, rej)))
                .then(buf => { this._vbuf[id] = this._vTrim(buf); })
                .catch(() => { this._vbuf[id] = false; });
        });
    },

    // Cut the silence at both ends so pieces join closely.
    _vTrim: function(buf) {
        const ch = buf.getChannelData(0), n = ch.length, th = 0.01;
        let a = 0, b = n - 1;
        while (a < n && Math.abs(ch[a]) < th) a++;
        while (b > a && Math.abs(ch[b]) < th) b--;
        const pad = Math.floor(buf.sampleRate * 0.02);
        a = Math.max(0, a - pad);
        b = Math.min(n - 1, b + pad * 3);
        if (b - a < 200) return buf;
        const out = this._vCtx().createBuffer(buf.numberOfChannels, b - a + 1, buf.sampleRate);
        for (let c = 0; c < buf.numberOfChannels; c++) out.getChannelData(c).set(buf.getChannelData(c).subarray(a, b + 1));
        return out;
    },

    _vOn: function(id) {
        if (!id || !this.cfg) return false;
        const didja = id.indexOf("sd_") === 0;
        if (didja ? !this.cfg.didja : this.cfg.voice !== "belle") return false;
        return !!this._vbuf[id];
    },

    _vBusy: function() { return !!(this._vSrc && this._vSrc.length); },

    // Room news (warnings, walkouts) waits for the line being spoken, so it
    // never cuts off Belle. Only the latest waiting news is kept.
    _speakAfter: function(items) {
        if (this._vBusy()) { this._vPending = items; return; }
        this._speak(items);
    },

    _vStop: function() {
        this._vTok += 1;
        this._vStale = false;
        (this._vSrc || []).forEach(s => { try { s.onended = null; s.stop(); } catch (err) { /* done */ } });
        this._vSrc = [];
    },

    // stale: true for corrections and reminders, which stop (and drop any
    // screen reader rest) as soon as the player types a right key.
    _speak: function(items, stale) {
        this._vStop();
        this._vStale = !!stale;
        const posAt = this.pos;
        items = (items || []).filter(Boolean);
        let i = 0;
        while (i < items.length && this._vOn(items[i].id)) i++;
        const rest = items.slice(i).map(x => x.text).filter(Boolean).join(" ").replace(/ +\./g, ".").trim();
        const ctx = (i > 0) ? this._vCtx() : null;
        if (!ctx) { if (rest) this._say(rest); this._vStale = false; return; }
        if (ctx.state === "suspended" && ctx.resume) ctx.resume();
        const tok = this._vTok;
        let t = ctx.currentTime + 0.05;
        let prev = null;
        items.slice(0, i).forEach(it => {
            const who = it.id.indexOf("sd_") === 0 ? "d" : "b";
            if (prev) t += (prev !== who) ? 0.18 : 0.05;          // a breath when the voice changes
            prev = who;
            const src = ctx.createBufferSource();
            src.buffer = this._vbuf[it.id];
            const g = ctx.createGain();
            g.gain.value = this.VOL_VOICE;
            src.connect(g);
            g.connect(ctx.destination);
            src.start(t);
            t += src.buffer.duration;
            this._vSrc.push(src);
        });
        const last = this._vSrc[this._vSrc.length - 1];
        last.onended = () => {
            if (this._vTok !== tok) return;
            this._vSrc = [];
            const wasStale = this._vStale;
            this._vStale = false;
            if (rest && !(wasStale && this.pos !== posAt)) this._say(rest);
            const next = this._vPending;
            this._vPending = null;
            if (next && this.isActive && (this.state === "LINE" || this.state === "DONE_LINE")) { this._speak(next); return; }
            const wait = this._idleAfterVoice;
            this._idleAfterVoice = null;
            if (wait && wait === this.dictationId && this.isActive) this._armIdle(wait);
        };
    },

    // Belle's spelling of a word: cap J, E, R, R, Y.
    _spellItems: function(w, lead) {
        const L = String(w).split("");
        return L.map((ch, i) => {
            const cap = /[A-Z]/.test(ch);
            const id = cap ? `sb_cap_${ch.toLowerCase()}` : (/[a-z]/.test(ch) ? `char_${ch}_snu` : null);
            return { id: id, text: `${i === 0 && lead ? lead : ""}${cap ? `cap ${ch}` : ch.toUpperCase()}${i < L.length - 1 ? "," : "."}` };
        });
    },

    // Level 1 Tab and Slash: cap F, hold Right Shift.
    _letterHold: function(ch) {
        const left = this.shiftFor(ch) === "Left Shift";
        return [this._B(`sb_cap_${ch.toLowerCase()}`, `cap ${ch},`), this._B(left ? "sb_hold_left" : "sb_hold_right", `hold ${this.shiftFor(ch)}`)];
    },

    // A target's pieces: letters and names are one piece; logs keep theirs.
    _segs: function(p) {
        if (p.segs) return p.segs;
        if (p.text.length === 1) return [{ id: `sb_cap_${p.text.toLowerCase()}`, w0: 0, w1: 1 }];
        return [{ id: `sb_n_${this._vSlug(p.text)}`, w0: 0, w1: p.text.split(" ").length }];
    },

    // Belle says the target from word `from` on. A piece cut in the middle
    // (Tab partway through a phrase) goes to the screen reader.
    _targetItems: function(p, from) {
        from = from || 0;
        const words = p.text.split(" ");
        const out = [];
        this._segs(p).forEach(sg => {
            if (sg.w1 <= from) return;
            const w0 = Math.max(sg.w0, from);
            const text = this.speechFor(words.slice(w0, sg.w1).join(" "));
            out.push({ id: (w0 === sg.w0) ? sg.id : null, text: text });
        });
        return out;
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
 *  4. SETUP SCREEN — KC.hub (status SHIFT_SETUP)
 *  Rows: How to play, Level, Waiting room, Patients, Shift Shocks, Spell
 *  names, Room updates, History, Start mission. Saved in profile.settings.shift.
 * ========================================================================= */
Object.assign(KC.hub, {
    scIndex: 0,
    scRows: ["howto", "level", "room", "patients", "shocks", "spell", "roomSpeech", "voice", "didja", "history", "start"],
    scIntroSrc: "audio/intros/shift_didja.mp3",   // v3.89.0: Doctor Didja's recorded intro
    scIntroId: "D03-SHIFT",
    scPage: null,             // null | "history"
    scPageIndex: 0,

    scIntroText: function() {
        return "Shift Change, in Medbay. I am Doctor Didja Reboot, the ship's new doctor. My advice for every patient: have you rebooted yet? I have no hands, so you type my charts, and every name, room and day needs its capital. Use the Shift key on the other hand: left hand letters take Right Shift, right hand letters take Left Shift. Wrong Shift, and my Reboot Paddles zap your keyboard. Patients keep arriving. If the waiting room fills, someone walks out, and three walkouts end the shift. Caps Lock is shouting, so leave it off. New here? Choose How to play, the first row.";
    },

    scHowto: [
        "The goal. Doctor Didja Reboot has no hands, so you type his patient charts. Each patient is one target. Type it exactly and the patient goes home.",
        "Each patient. Doctor Didja says the target. The word cap comes before every capital letter: cap Jerry means type Jerry with a capital J. To hear a word spelled, press Tab or Slash. The Spell names row can make him spell names by himself.",
        "Right and wrong. This mission checks capitals, not spelling. A wrong small letter is counted quietly and you keep going; you never type it again. A capital mistake, such as small d where cap D was needed, or a capital where none belongs, is not typed, and Doctor Didja corrects you, for example: small d, needed cap D. You get one more try. Miss it again and he types it for you, and you carry on. Backspace is never needed.",
        "The Shift rule. Hold the Shift key on the other hand from the letter. Letters typed with your left hand, Q W E R T, A S D F G and Z X C V B, take Right Shift. Letters typed with your right hand, Y U I O P, H J K L, N and M, take Left Shift. That keeps both hands on the home row.",
        "Shift Shock. With Shift Shocks on, using the wrong Shift key still types the letter, but Doctor Didja shouts Clear! and zaps your keyboard. Keep typing; the zap only costs you a moment of noise. You hear, for example: Clear! Zap! Left Shift for J.",
        "Caps Lock. Capitals must come from Shift. If Caps Lock is on, the waiting room pauses and Doctor Didja tells you. Turn it off and keep typing.",
        "The waiting room. It has 5 seats, and patients start arriving with your first key. Each arrival makes a door sound and a patient sound: a moo, a cluck, a robot beep or a cough. A murmur gets busier as seats fill, and a monitor beeps when 4 or 5 are waiting. If a patient arrives to a full room, the one who waited longest walks out with a door slam. Three walkouts end the shift. Down Arrow tells you the room at any time. Practice sends the next patient only when you finish one.",
        "Keys. In Levels 1 and 2 the next patient comes by itself as soon as you finish typing; no Enter needed. Pressing Enter before you start typing says the patient again. Tab spells the word you are on, then says the rest of the log. Once you have typed all of a word, Tab moves on to the next one. Shift Tab or Up Arrow says the whole target again. Slash also spells the word you are on. In Level 3, press Enter to send each log; Enter sends it even if it is not finished, and the rest counts as a typo. Escape ends the shift and shows your results.",
        "Voices. Belle, the Earth Archivist, says what to type: the targets and the spelling. Doctor Didja says everything else: greetings, corrections, zaps and results. In Level 3, Belle puts each log together from recorded pieces. Numbers, such as the waiting room count and your results, come from your screen reader. To hear it all from your screen reader instead, set Prompt voice to Screen reader and Doctor Didja voice to Off.",
        "Levels. Level 1 is single capital letters, home row first. Level 2 is one easy first name at a time, such as Jerry or Daisy. Level 3 is short medical logs of 5 words or fewer, such as hard drive failed on Amelia, where only names, rooms and days get capitals.",
        "Your results. Patients treated, walkouts, capital accuracy, small typos, how often you used the correct Shift hand, your Shift Shocks, speed, and the capitals you missed most. With 85 percent capital accuracy or more, your capitals are ready for Typing Certification. Each shift is saved in History, row 10."
    ],

    scSettings: function() {
        const d = { level: "letters", room: "normal", patients: 20, shocks: true, spell: "never", roomSpeech: "warn", voice: "belle", didja: true };
        const p = KC.state && KC.state.profile;
        if (!p) return Object.assign({}, d);
        p.settings = p.settings || {};
        p.settings.shift = p.settings.shift || {};
        const s = p.settings.shift;
        Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
        // v3.84.0: the old default (spell the first time) becomes off, once.
        if (s.spellV2 !== true) { s.spell = "never"; s.spellV2 = true; }
        // v3.91.0: "Every patient" is gone; arrivals are not spoken.
        if (s.roomSpeech === "every") s.roomSpeech = "warn";
        return s;
    },

    enterShiftSetup: function(replay = false) {
        KC.state.status = "SHIFT_SETUP";
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle("shift");     // v3.81.0: Brian's music
        if (KC.input && KC.input.flush) KC.input.flush();
        this.scPage = null;
        if (!replay) this.scIndex = 0;
        this.scSkipIntro = (replay === true);
        this.renderShiftSetup(true);
        this.scSkipIntro = false;
    },

    scPos: function(list, v) {
        const i = list.indexOf(v);
        return `${(i === -1 ? 0 : i) + 1} of ${list.length}`;
    },

    scRowText: function(row, spoken) {
        const s = this.scSettings();
        const d = GAME_DATA.shift;
        const pos = (txt) => spoken ? `, ${txt}` : "";
        switch (row) {
            case "howto": return KC.setupHelp ? KC.setupHelp.HOWTO_ROW : "How to play";
            case "level": {
                const L = d.levels.find(x => x.id === s.level) || d.levels[0];
                return `Level ${L.n}: ${L.name}, ${L.detail}${pos(this.scPos(d.levels.map(x => x.id), L.id))}`;
            }
            case "room": {
                const R = d.rooms.find(x => x.id === s.room) || d.rooms[0];
                return `Waiting room: ${R.name}${pos(this.scPos(d.rooms.map(x => x.id), R.id))}`;
            }
            case "patients": return `Patients per shift: ${s.patients}${pos(this.scPos(d.patientCounts, s.patients))}`;
            case "shocks": return `Shift Shocks: ${s.shocks ? "On, a wrong Shift key gets a zap" : "Off, any Shift key is fine"}${pos(s.shocks ? "1 of 2" : "2 of 2")}`;
            case "spell": {
                const S = d.spellModes.find(x => x.id === s.spell) || d.spellModes[0];
                return `Spell names: ${S.name}${pos(this.scPos(d.spellModes.map(x => x.id), S.id))}`;
            }
            case "roomSpeech": {
                const R = d.roomSpeech.find(x => x.id === s.roomSpeech) || d.roomSpeech[0];
                return `Room updates spoken: ${R.name}${pos(this.scPos(d.roomSpeech.map(x => x.id), R.id))}`;
            }
            case "voice": {
                const V = d.voiceModes.find(x => x.id === s.voice) || d.voiceModes[0];
                return `Prompt voice, what to type: ${V.name}${pos(this.scPos(d.voiceModes.map(x => x.id), V.id))}`;
            }
            case "didja": return `Doctor Didja voice: ${s.didja ? "On" : "Off, screen reader"}${pos(s.didja ? "1 of 2" : "2 of 2")}`;
            case "history": {
                const n = KC.mission.shift._getRecord().history.length;
                return n ? `History: ${n} ${n === 1 ? "shift" : "shifts"} saved, press Enter to review` : "History: no shifts saved yet";
            }
            case "start": return this.startRowLabel("Shift Change");
        }
        return "";
    },

    // Doctor Didja's recorded intro, unless his voice is turned off.
    scIntroSrcNow: function() {
        return this.scSettings().didja ? this.scIntroSrc : null;
    },

    isShiftIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.scIntroId] === true;
    },

    renderShiftSetup: function(isEntering = false) {
        const rows = this.scRows;
        const n = rows.length;
        this.scIndex = ((this.scIndex % n) + n) % n;
        let content = "SHIFT CHANGE — MEDBAY, DOCTOR DIDJA REBOOT\n\n";
        content += "Type each patient's chart with proper capitals. Shift on the other hand.\n\n";
        rows.forEach((row, i) => {
            content += `${i === this.scIndex ? "> " : "  "}${this.scRowText(row, false)}\n`;
        });
        content += "\n[Up/Down: row | Left/Right: change | Enter: start | Escape: return to the deck hub]";
        KC.els.displayText.textContent = content;

        const row = (rows[this.scIndex] === "start")
            ? this.startRowSpeech("Shift Change", this.scIndex + 1, n)
            : `${this.scRowText(rows[this.scIndex], true)}, row ${this.scIndex + 1} of ${n}.`;
        const lead = isEntering ? "Shift Change setup. Up and Down choose a row, Left and Right change it, Enter starts. Press X to hear the mission instructions. " : "";
        const announceText = `${lead}${row}`;
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        if (isEntering) KC.mission.shift.preloadVoices();
        if (isEntering && !this.scSkipIntro && !this.isShiftIntroDisabled()) {
            if (this.scIntroSrcNow() && KC.audio && KC.audio.playIntro) {
                KC.audio.playIntro(this.scIntroSrcNow(), (prefix) => {
                    KC.core.announce(prefix ? `${prefix} ${announceText}` : announceText);
                });
                return;
            }
            KC.mission.shift._say(`${this.scIntroText()} ${announceText}`);
            return;
        }
        KC.mission.shift._say(announceText);
    },

    moveShiftSetup: function(dir) {
        this.scIndex += dir;
        this.renderShiftSetup(false);
    },

    changeShiftSetup: function(dir) {
        const row = this.scRows[this.scIndex];
        const s = this.scSettings();
        const d = GAME_DATA.shift;
        const step = (list, v) => {
            const i = list.indexOf(v);
            return list[Math.max(0, Math.min(list.length - 1, (i === -1 ? 0 : i) + dir))];
        };
        if (row === "level") s.level = step(d.levels.map(x => x.id), s.level);
        else if (row === "room") s.room = step(d.rooms.map(x => x.id), s.room);
        else if (row === "patients") s.patients = step(d.patientCounts, s.patients);
        else if (row === "shocks") s.shocks = step([true, false], s.shocks);
        else if (row === "spell") s.spell = step(d.spellModes.map(x => x.id), s.spell);
        else if (row === "roomSpeech") s.roomSpeech = step(d.roomSpeech.map(x => x.id), s.roomSpeech);
        else if (row === "voice") s.voice = step(d.voiceModes.map(x => x.id), s.voice);
        else if (row === "didja") s.didja = step([true, false], s.didja);
        else { this.renderShiftSetup(false); return; }
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        this.renderShiftSetup(false);
    },

    scHistoryLines: function() {
        const levels = GAME_DATA.shift.levels;
        return KC.mission.shift._getRecord().history.slice().reverse().map(h => {
            const dt = new Date(h.date);
            const when = isNaN(dt.getTime()) ? "" : dt.toLocaleDateString(undefined, { month: "long", day: "numeric" }) + ", ";
            const lv = (levels.find(l => l.id === h.level) || { name: "Shift" }).name;
            return `${when}${lv}: ${h.treated} of ${h.patients} treated, ${h.walkouts} walkouts, capital accuracy ${h.capAcc} percent${h.shocks ? `, ${h.zaps} Shift Shocks` : ""}.`;
        });
    },

    openShiftHistory: function() {
        if (KC.mission.shift._getRecord().history.length === 0) {
            KC.mission.shift._say("No shifts saved yet. Finish a shift and it appears here.");
            return;
        }
        this.scPage = "history";
        this.scPageIndex = 0;
        this.stepShiftPage(0);
    },

    stepShiftPage: function(dir) {
        const lines = this.scHistoryLines();
        const n = lines.length;
        this.scPageIndex = Math.max(0, Math.min(n - 1, this.scPageIndex + dir));
        const i = this.scPageIndex;
        KC.els.displayText.textContent = `SHIFT CHANGE — HISTORY, NEWEST FIRST\n\nSHIFT ${i + 1} OF ${n}\n\n${lines[i]}\n\n[Down: next | Up: previous | Enter or Escape: back to the menu]`;
        let tail = "";
        if (i === 0 && dir === 0) tail = " Down Arrow for the next one. Enter or Escape goes back to the menu.";
        else if (i === n - 1 && dir !== 0) tail = " That's the last one. Enter or Escape goes back to the menu.";
        const head = (i === 0 && dir === 0) ? "History, newest first. " : "";
        KC.mission.shift._say(`${head}Shift ${i + 1} of ${n}. ${lines[i]}${tail}`);
    },

    closeShiftPage: function() {
        this.scPage = null;
        this.renderShiftSetup(false);
    },

    selectShiftSetup: function() {
        const row = this.scRows[this.scIndex];
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        if (KC.setupHelp) KC.setupHelp.textHoldUntil = 0;
        if (row === "howto") {
            KC.setupHelp.openGuide("SHIFT CHANGE", this.scHowto, () => this.renderShiftSetup(false));
            return;
        }
        if (row === "history") { this.openShiftHistory(); return; }
        const s = this.scSettings();
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.shift;
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.mission.shift.init({ level: s.level, room: s.room, patients: s.patients, shocks: s.shocks, spell: s.spell, roomSpeech: s.roomSpeech, voice: s.voice, didja: s.didja });
        KC.mission.shift.start();
    }
});
