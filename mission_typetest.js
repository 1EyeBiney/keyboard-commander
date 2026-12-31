/* mission_typetest.js - v0.1.0 (game v3.73.0)
 *
 * "Typing Certification" — a typing speed and accuracy test for the Screen
 * Reader Fundamentals entry baseline (for now 25 net words per minute at
 * 85 percent accuracy). Sits in the Arcade for testing.
 *
 * Story  : the crew are AIs with no hands, and Commander Keyboard has been
 *          the ship's typist ever since. The player is training to take his
 *          job, so he dictates the test himself.
 * Play   : a line is spoken. The clock starts on the player's first key of
 *          the line and stops on Enter, so only typing time counts. Lines
 *          keep coming until typing time reaches the chosen length (the line
 *          in progress is finished). Tab repeats the line. Backspace is
 *          allowed. No right/wrong sounds while typing: it should feel like
 *          typing a document. Escape goes to the setup; the run is logged as unfinished.
 * Input  : letters, Space, Backspace and punctuation are NOT prevented, so
 *          they reach #input-trap and the screen reader echoes them as
 *          typed. The line typed is the trap's value when Enter is pressed.
 * Marking: each line is aligned to the expected text by edit distance, so
 *          one missed letter is one mistake, not every letter after it.
 *          Net WPM = (characters typed + 1 for each Enter) / 5 per minute,
 *          minus mistakes left in per minute. Accuracy = matching characters
 *          / aligned characters. Capitals count; a trailing space is ignored.
 * Speech : sentence levels say punctuation by name ("comma") and say
 *          "capital" before every capital letter except the line's first.
 *          The spoken text never contains the marks themselves, so the
 *          screen reader's punctuation setting cannot double them.
 *          (v3.75.0: screen reader only; the recorded-word player is unused.)
 *          "Recorded words" played Junie's recorded word clips one after
 *          another for word levels (sentences cannot be made from them).
 *
 * Setup screen (TYPETEST_SETUP) lives at the end of this file on KC.hub.
 *
 * Sentinel Compliance:
 *   S1 — strict === checks on state and keys.
 *   S2 — every async step captures `dictationId` and aborts on token drift.
 *   S3 — stop() clears timeouts, intervals, token and audio.
 *   S4 — `if (e.repeat) return;` is the first gate in handleInput (Tab is
 *        also prevented there so a held Tab cannot leave the page).
 *   S6 — exit path: stop() -> stopIntro -> stopActiveAudio -> flush -> enterHub.
 *   S7 — feedback uses KC.core.announce; no native modals.
 */

window.KC = window.KC || {};
KC.handlers = KC.handlers || {};
KC.mission  = KC.mission  || {};
window.GAME_DATA = window.GAME_DATA || {};

/* =========================================================================
 *  1. GAME DATA — word lists and lines
 *  Word levels leave out words that sound like other words (to/too/two,
 *  there/their, right/write ...), because a word heard alone has no context.
 * ========================================================================= */
GAME_DATA.typetest = {
    levels: [
        // v3.74.0: Level 1 is short natural phrases (random words were hard
        // to remember). The id stays "words" so saved settings still match.
        { id: "words",    n: 1, name: "Common phrases",   detail: "lower case, no punctuation",         kind: "phrases" },
        { id: "sent",     n: 2, name: "Short sentences",  detail: "capitals and punctuation",           kind: "sentences" },
        // v3.76.0: the random Harder words level is gone (random words are hard
        // to remember); saved settings for it move to Harder sentences.
        { id: "hardsent", n: 3, name: "Harder sentences", detail: "longer, with harder words, colons and semicolons", kind: "sentences" }
    ],
    lengths: [
        { min: 1, name: "1 minute, quick check" },
        { min: 3, name: "3 minutes, standard test" },
        { min: 5, name: "5 minutes, full test" }
    ],
    speeds: [10, 15, 20, 25, 30, 35, 40, 45, 50, 60],
    accuracies: [70, 75, 80, 85, 90, 95],

    common: [
        "the", "and", "is", "you", "that", "it", "he", "was", "on", "are", "as", "with",
        "his", "they", "at", "this", "have", "from", "had", "word", "but", "not",
        "what", "all", "were", "when", "your", "can", "said", "use", "an", "each",
        "she", "how", "if", "will", "up", "other", "about", "out", "many", "then",
        "them", "these", "her", "make", "like", "into", "has",
        "look", "more", "go", "number", "could", "people", "my", "than", "first",
        "water", "call", "who", "oil", "now", "long", "down", "day",
        "did", "get", "come", "may", "part", "over", "sound", "take", "only",
        "little", "work", "place", "year", "live", "me", "back", "give", "most",
        "very", "after", "thing", "just", "name", "good", "man", "think", "say",
        "help", "line", "turn", "cause", "much", "mean", "move", "same", "tell",
        "boy", "follow", "came", "want", "show", "also", "around", "form", "three",
        "small", "set", "put", "end", "does", "another", "well", "large", "must", "big",
        "even", "such", "because", "ask", "went", "men", "land",
        "different", "home", "us", "kind", "hand", "picture", "again", "change", "off",
        "play", "spell", "away", "animal", "house", "point", "page", "letter",
        "mother", "answer", "found", "study", "still", "learn", "should", "world",
        "ship", "crew", "deck", "star", "door", "light", "fast", "slow", "food", "open",
        "close", "left", "keep", "stop", "start", "type", "list", "map", "lift"
    ],
    hard: [
        "navigation", "asteroid", "cafeteria", "oxygen", "telescope", "satellite",
        "gravity", "laboratory", "engineer", "captain", "emergency", "frequency",
        "magnetic", "mechanical", "electric", "temperature", "atmosphere", "keyboard",
        "computer", "calendar", "adventure", "discover", "important", "remember",
        "different", "beautiful", "question", "together", "problem", "minute",
        "message", "machine", "language", "operation", "station", "signal", "distance",
        "direction", "journey", "orbit", "planet", "galaxy", "rocket", "pressure",
        "balance", "control", "system", "program", "network", "battery", "circuit",
        "monitor", "sensor", "reactor", "shuttle", "hatchway", "corridor", "elevator",
        "security", "lieutenant", "commander", "officer", "science", "medical",
        "practice", "accurate", "certain", "complete", "careful", "comfortable",
        "dangerous", "delicate", "enormous", "familiar", "gentle", "humble",
        "invisible", "mysterious", "nervous", "ordinary", "popular",
        "quiet", "serious", "special", "strange", "terrible", "valuable", "wonderful",
        "breakfast", "chocolate", "pudding", "sandwich", "blanket", "pillow",
        "umbrella", "envelope", "notebook", "scissors", "triangle", "rectangle",
        "hundred", "thousand", "yesterday", "tomorrow", "afternoon", "evening",
        "kitchen", "library", "hospital", "factory", "garden", "village", "mountain",
        "island", "volcano", "thunder", "lightning", "rainbow", "shadow", "silence",
        "laminate", "efficiency", "precision", "dictation", "certificate"
    ],

    // v3.74.0: Level 1, short natural phrases of common words, 4 to 7
    // words, all lower case, no punctuation, no names.
    phrases: [
        "the dog ran all the way home",
        "she left the door open again",
        "we need more light in here",
        "turn left at the next door",
        "the crew is ready to go",
        "keep your hands on the keys",
        "the ship is very quiet tonight",
        "put the map back on the desk",
        "he found a cold drink",
        "my coffee is still too hot",
        "the lift is stuck again",
        "we will start again after lunch",
        "the stars look very bright",
        "this box is full of old socks",
        "the cat sat by the window",
        "please close the hatch behind you",
        "the engine makes a funny sound",
        "we have to clean the deck",
        "she likes to read at night",
        "the food is ready on the table",
        "the green light means go",
        "you can sit next to me",
        "the robot wants a hand",
        "it is time to go home",
        "they walked down the long hall",
        "the water is cold and clear",
        "he lost his keys again",
        "the red button is not a toy",
        "we fixed the broken door",
        "the lights went out for a moment",
        "she made a cake for the crew",
        "the room smells like fresh bread",
        "my hands are cold today",
        "the bird flew over the house",
        "we can play a game later",
        "this is a very big ship",
        "the boy ran to the shop",
        "put the cup in the sink",
        "the music is too loud",
        "he wrote a long letter home",
        "the plants need more water",
        "we heard a strange noise",
        "the floor is wet and slippery",
        "she found her coat on the chair",
        "the screen is very bright",
        "they sang a song together",
        "the bags are by the door",
        "we watched the sun go down",
        "the old clock is slow",
        "pick up the box and carry it",
        "the kitchen is open all day",
        "the dog wants to go outside",
        "he keeps his desk very tidy",
        "the river runs past the town",
        "we packed lunch for the trip",
        "the small fish swam away",
        "she smiled and waved at us",
        "the bus was late this morning",
        "you did a good job today",
        "the snow fell all night long"
    ],

    // v3.76.0: Level 2, short sentences of 3 to 6 words so they fit in memory.
    // Capitals: first word implied, names called out.
    sentences: [
        "Snippy broke the coffee machine.",
        "Junie laminated the menu again.",
        "Jerry loves jazz hands.",
        "Deiter found dust everywhere!",
        "Is the engine okay?",
        "Close the hatch, please.",
        "The lift is stuck.",
        "Amelia wants your report.",
        "We need a hand.",
        "The chute is jammed again.",
        "Who left pudding here?",
        "Keep your hands on home row.",
        "The ship hums softly.",
        "Snippy wants a word.",
        "Junie made a latte.",
        "Jerry sang at the meeting.",
        "Deiter sorted the sugar.",
        "Do not press that button!",
        "The stars look bright tonight.",
        "Have you been practising?",
        "The greenhouse smells nice.",
        "Is it lunch time yet?",
        "Every key helps the crew.",
        "The virus hid in comms.",
        "Be nice to Snippy.",
        "Junie keeps a spare map.",
        "Jerry wrote a vibe report.",
        "Deiter hates messy desks.",
        "The cargo bay is cold.",
        "We are out of pudding!",
        "The lights keep flickering.",
        "Amelia almost laughed.",
        "Your typing is improving.",
        "Turn left, then go straight.",
        "Who taught the toaster to talk?",
        "Stand back, it is hot.",
        "Snippy lost the key.",
        "Junie and Jerry planned a party.",
        "The night shift is quiet.",
        "Deiter checks the logs twice.",
        "Can you hear the engine?",
        "Steady typing beats rushing.",
        "Amelia gave you a star.",
        "The panel blinks green.",
        "Jerry brought snacks, thankfully.",
        "Wait here, please.",
        "Where did the cat go?",
        "Good morning, crew!"
    ],

    // v3.76.0: Level 3, longer sentences (12 to 15 words) with harder words,
    // colons and semicolons, to challenge good typists.
    hardSentences: [
        "The navigation console reported an unexpected gravitational anomaly near the uncharted asteroid field.",
        "Lieutenant Deiter alphabetized every sugar packet in the cafeteria; nobody asked him to, naturally.",
        "Attention, crew: the cafeteria will be serving synthetic chocolate pudding again this evening.",
        "Junie laminated the emergency evacuation procedures, then laminated the laminated copy for safekeeping.",
        "Snippy calculated the trajectory with remarkable precision, rounded it down, and blamed atmospheric interference.",
        "The engineering team replaced three corroded circuits, two faulty sensors, and a mysterious blown fuse.",
        "Amelia expects precision and punctuality; Deiter expects precision, punctuality, and a spotless desk.",
        "Warning: the passenger elevator is temporarily unavailable because of excessive dust in the machinery.",
        "Jerry organized an elaborate surprise party, but accidentally announced it over the main intercom.",
        "The science officer measured the temperature, atmospheric pressure, and humidity twice, then a third time.",
        "Captain, we have a significant problem: the coffee machine appears to have become sentient.",
        "Efficiency certainly matters aboard this vessel; however, accuracy matters considerably more than raw speed.",
        "The oxygen levels on the ship remain stable, although the greenhouse tomatoes strongly disagree.",
        "Before the quarterly meeting, Deiter inspected every chair, table, and windowsill for crumbs.",
        "Snippy suggested a convenient shortcut through the reactor chamber, which was not particularly helpful.",
        "Three things matter enormously on this ship: reliable timing, genuine teamwork, and plentiful pudding.",
        "The communications array finally reconnected after several frustrating hours of meticulous troubleshooting.",
        "Junie insists that every important document deserves a second, and preferably a third, lamination.",
        "Jerry rehearsed his jazz hands in the corridor; the maintenance crew applauded politely, if reluctantly.",
        "Lieutenant Deiter firmly believes that a disorganized drawer represents a genuine security vulnerability.",
        "The satellite signal was unusually weak, so the encrypted message arrived in scrambled fragments.",
        "Amelia reviewed your progress report carefully and raised one eyebrow, which counts as approval.",
        "Please remember: the incinerator is absolutely not a suitable place for disposing of leftovers.",
        "The mysterious rhythmic knocking turned out to be an elderly vending machine, once again.",
        "Commander Keyboard types remarkably quickly, but he has never once admitted making a mistake.",
        "The cargo manifest lists blankets, rechargeable batteries, imported chocolate, and exactly one umbrella.",
        "Calibrating the thrusters properly requires patience, steady hands, quiet concentration, and strong coffee.",
        "Snippy apologized for the deafening alarm; it was apparently an unannounced but scheduled test.",
        "The library terminal contains every technical manual, including the deliberately confusing ones.",
        "Your official certificate should arrive tomorrow morning, unless Snippy misplaces it somewhere again.",
        "Experienced engineers measure twice and cut once; Lieutenant Deiter measures at least four times.",
        "The greenhouse tomatoes are enormous this season, almost suspiciously so, according to Junie.",
        "Jerry composed a dramatic poem about the broken elevator; surprisingly, every single line rhymed.",
        "The medical bay is thoroughly stocked with bandages, antiseptic, blankets, and extra pillows.",
        "Typing accurately is a valuable skill; typing accurately and quickly is a genuine career.",
        "Although the corridor lights flickered ominously, the night shift remained calm and remarkably productive."
    ]
};

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.typetest
 * ========================================================================= */
KC.handlers.typetest = {

    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (first gate). A held Tab is still kept
        // from moving focus out of the game.
        if (e.repeat) { if (e.key === "Tab") e.preventDefault(); return; }

        const m = KC.mission.typetest;

        // Tab never leaves the page. v3.74.0: Tab says the rest of the line,
        // Shift+Tab the whole line.
        if (e.key === "Tab") {
            e.preventDefault();
            if (m.state === "LINE") { if (e.shiftKey) m.repeatLine(); else m.repeatRest(); }
            return;
        }

        // v3.75.0: Slash spells the word you are on (Shift+Slash still types
        // a question mark). Slash never appears in a line, so it is not typed.
        // Backslash, next to Enter, does nothing and is not typed.
        if (e.key === "/") {
            e.preventDefault();
            if (m.state === "LINE") m.spellWord();
            return;
        }
        if (e.key === "\\") { e.preventDefault(); return; }

        // Esc is handled by the ACTIVE_TYPING killswitch.
        if (e.key === "Escape") return;

        if (m.state === "COMPLETE") {
            e.preventDefault();
            if (e.key === "Enter") m.replayFromResults();
            else if (e.key === "ArrowDown") m._reviewResults(1);
            else if (e.key === "ArrowUp") m._reviewResults(-1);
            return;
        }

        if (m.state !== "LINE") {
            // Opening or results line playing: keep the trap empty.
            if (e.key === "Enter" || (typeof e.key === "string" && e.key.length === 1)) e.preventDefault();
            if (e.key === "Enter" && m.state === "OPENING") m._stopCk();   // v3.78.0: skip his greeting
            return;
        }

        m._logKey(e.key);

        if (e.key === "Enter") {
            e.preventDefault();
            m.requestSubmit();
            return;
        }

        // Typing: let the key through to #input-trap (screen reader echo).
        if (e.key === "Backspace" || (typeof e.key === "string" && e.key.length === 1)) {
            m.onTypingKey(e.key);
        }
    },

    endMission: function() {
        KC.mission.typetest.exitToHub();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.typetest
 * ========================================================================= */
KC.mission.typetest = {
    id: "D00-TYPETEST",

    /* -------- runtime fields -------- */
    isActive:    false,
    state:       "IDLE",     // IDLE | OPENING | LINE | FINISHING | COMPLETE | EXITING
    dictationId: null,
    timeouts:    [],
    clockTimer:  null,
    idleTimer:   null,
    wordAudios:  [],

    cfg:         null,
    level:       null,
    lengthMs:    180000,
    line:        "",
    lineNo:      0,
    lineStart:   0,          // performance.now() of the line's first key, 0 = not started
    typingMs:    0,
    backspaces:  0,
    results:     [],         // per line: { expected, typed, ms, ops }
    deck:        [],         // sentences still to use this test
    minuteSaid:  0,
    resultLines: null,
    resultIndex: 0,

    IDLE_MS:     15000,
    RECENT_MAX:  50,

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    init: function(cfg) {
        this.stop();                                         // S3
        this.isActive = true;
        this.cfg = Object.assign({ length: 3, level: "words", voice: "reader", speed: 25, accuracy: 85 }, cfg || {});
        const levels = GAME_DATA.typetest.levels;
        if (this.cfg.level === "hardwords") this.cfg.level = "hardsent";   // v3.76.0: level removed
        this.level = levels.find(l => l.id === this.cfg.level) || levels[0];
        this.lengthMs = Math.max(1, this.cfg.length | 0) * 60000;
        this.line = "";
        this.lineNo = 0;
        this.lineStart = 0;
        this.typingMs = 0;
        this.backspaces = 0;
        this.results = [];
        this.keyLog = [];
        this.lineEnd = 0;
        this.submitTimer = null;
        this.pauseFrom = 0;
        this.pauseTo = 0;
        this.pausedMs = 0;
        this.deck = [];
        this.minuteSaid = this.lengthMs / 60000;
        this.resultLines = null;
        this.resultIndex = 0;
        this.state = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = "Typing Certification";
    },

    start: function() {
        if (!this.isActive) return;
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(true);
        if (KC.input && KC.input.flush) KC.input.flush();
        // Text can also arrive without a key press (dictation, paste,
        // an on-screen keyboard): it starts the clock too.
        if (KC.els && KC.els.inputTrap) {
            this._onInput = () => {
                if (this.state !== "LINE") return;
                if (this.lineStart === 0) { this._clearIdle(); this._stopCk(true); this.lineStart = performance.now(); this.pausedMs = 0; }
                else this._closePause(performance.now());
                this._render();
            };
            KC.els.inputTrap.addEventListener("input", this._onInput);
        }
        const tok = this._newToken();
        this.state = "OPENING";
        this.line = this._nextLine();
        this.lineNo = 1;
        this._render();
        const rec = this._getRecord();
        // v3.78.0: Commander Keyboard's recorded greeting first (Enter skips
        // it), then the screen reader. Keys stay with the screen reader so
        // the recording never needs changing when controls change.
        let open, clips;
        if (rec.history.length === 0) {
            clips = ["tt_first_ck"];
            open = "Tab hears the rest of a line, Shift Tab the whole line, and Slash, the question mark key without Shift, spells the word you're on. The clock stops while you listen. First line.";
        } else {
            clips = ["tt_again1_ck", "tt_again2_ck", "tt_again3_ck"];
            open = "First line.";
        }
        this._ckMutter(clips, tok, () => {
            if (this.dictationId !== tok) return;            // S2
            this._speakLine(tok, open);
        });
        return tok;
    },

    stop: function() {
        this.state = "EXITING";
        this.dictationId = null;
        if (Array.isArray(this.timeouts)) this.timeouts.forEach(clearTimeout);
        this.timeouts = [];
        if (this.clockTimer) clearInterval(this.clockTimer);
        this.clockTimer = null;
        this.submitTimer = null;
        this._clearIdle();
        this._stopWords();
        if (this._onInput && KC.els && KC.els.inputTrap) KC.els.inputTrap.removeEventListener("input", this._onInput);
        this._onInput = null;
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
        if (KC.hub && KC.hub.enterTypetestSetup)  KC.hub.enterTypetestSetup(true);
    },

    /* ====================================================================
     *  Lines
     * ==================================================================== */

    // v3.75.0 (Brian): the test uses screen reader speech and the screen
    // only. The recorded-word player below is kept but never used.
    _usesRecorded: function() {
        return false;
    },

    _shuffle: function(a) {
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    },

    _nextLine: function() {
        const d = GAME_DATA.typetest;
        if (this.level.kind === "sentences" || this.level.kind === "phrases") {
            if (this.deck.length === 0) {
                const src = (this.level.kind === "phrases") ? d.phrases : ((this.level.id === "hardsent") ? d.hardSentences : d.sentences);
                this.deck = this._shuffle(src.slice());
                // Do not open a refilled deck with the line just typed.
                if (this.deck.length > 1 && this.deck[this.deck.length - 1] === this.line) this.deck.unshift(this.deck.pop());
            }
            return this.deck.pop();
        }
        const pool = this._usesRecorded() ? this._recPool() : ((this.level.id === "hardwords") ? d.hard : d.common);
        const words = [];
        while (words.length < this.level.size) {
            const w = pool[Math.floor(Math.random() * pool.length)];
            if (words.indexOf(w) === -1) words.push(w);
        }
        return words.join(" ");
    },

    // The words Junie recorded for the race (audio_bank word_* with _ju).
    // Common level: short everyday words; harder level: longer ones.
    // Sound-alike words (inn, holy, yolk, muscle...) are not listed.
    REC_COMMON: ["back", "bad", "bag", "bank", "base", "bed", "beg", "black", "blue", "bone", "book",
        "brave", "cab", "cage", "call", "can", "case", "cave", "change", "cold", "come", "coin",
        "cloud", "dad", "dance", "dart", "dash", "data", "date", "done", "drag", "draw", "each",
        "face", "fact", "fade", "fall", "fast", "feed", "field", "film", "five", "flag", "flash",
        "fuel", "game", "gas", "gate", "gear", "give", "glad", "glass", "gone", "half", "hand",
        "have", "heat", "hill", "home", "hook", "hop", "hull", "hum", "jump", "kind", "kit",
        "land", "laser", "launch", "link", "lion", "lip", "lock", "long", "look", "loop", "love",
        "milk", "mind", "miss", "moon", "oil", "once", "onion", "pill", "pilot", "pool", "pop",
        "port", "pull", "pulse", "puppy", "radar", "raft", "rate", "safe", "salad", "save",
        "scan", "seat", "ship", "small", "soon", "sound", "star", "the", "them", "then", "voice",
        "warp", "zone"],
    REC_HARD: ["abundance", "access", "asteroid", "available", "balance", "balloon", "banana",
        "beacon", "believe", "business", "canvas", "cargo", "cinema", "climax", "cocoon", "common",
        "cousin", "damage", "decimal", "deploy", "digital", "domain", "double", "encryption",
        "evidence", "excess", "fighter", "finish", "global", "hostile", "ignition", "immune",
        "island", "jettison", "junction", "jungle", "kilowatt", "kinetic", "legend", "lesson",
        "lollipop", "mainframe", "manage", "middle", "million", "mission", "navigation", "network",
        "neutrino", "nibble", "opinion", "orbit", "outpost", "override", "oxygen", "patrol",
        "payload", "phaser", "plasma", "portal", "propulsion", "quantum", "quarantine", "quasar",
        "reactor", "repair", "savage", "second", "sensors", "signal", "stellar", "sudden", "surge",
        "target", "telemetry", "thruster", "upgrade", "uplink", "utilities", "vacuum", "vector",
        "velocity", "visual", "waveform", "waypoint", "weapons", "zenith"],

    _recMap: function() {
        if (this._recMapCache) return this._recMapCache;
        const map = {};
        const bank = GAME_DATA.audio_bank || {};
        Object.keys(bank).forEach(k => {
            if (k.indexOf("word_") !== 0) return;
            const path = String(bank[k]);
            if (path.indexOf("_ju") === -1) return;
            const w = k.replace("word_ju_", "").replace("word_", "").replace("_ju", "");
            if (!map[w]) map[w] = path;
        });
        this._recMapCache = map;
        return map;
    },

    _recPool: function() {
        const map = this._recMap();
        const list = (this.level && this.level.id === "hardwords") ? this.REC_HARD : this.REC_COMMON;
        return list.filter(w => typeof map[w] === "string");
    },

    // What the speaker says for a line: punctuation by name, "capital" before
    // every capital letter except the line's first. No marks in the result.
    speechFor: function(line, startsLine) {
        const lineStart = (startsLine !== false);
        const names = { ",": "comma", ".": "period", "?": "question mark", "!": "exclamation point", ":": "colon", ";": "semicolon", "'": "apostrophe", "-": "dash" };
        const out = [];
        const re = /[A-Za-z]+|[,.?!:;'\-]/g;
        let m;
        while ((m = re.exec(line)) !== null) {
            const tok = m[0];
            if (Object.prototype.hasOwnProperty.call(names, tok)) { out.push(names[tok]); continue; }
            if ((m.index > 0 || !lineStart) && /[A-Z]/.test(tok[0])) out.push("capital");
            out.push(tok);
        }
        return out.join(" ");
    },

    // Speaks the current line (optionally after a lead-in), then waits.
    _speakLine: function(tok, lead) {
        this.state = "LINE";
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();
        this._startClockDisplay();
        const speech = this.speechFor(this.line);
        const prefix = lead ? `${lead} ` : "";
        if (this._usesRecorded()) {
            if (lead) {
                this._say(lead);
                // Give the screen reader time to finish the lead-in first.
                const t = setTimeout(() => {
                    if (this.dictationId !== tok) return;    // S2
                    this._playWords(this.line.split(" "), tok);
                }, Math.min(9000, 900 + lead.length * 55));
                this.timeouts.push(t);
            } else {
                this._playWords(this.line.split(" "), tok);
            }
        } else {
            this._say(`${prefix}${speech}`);
        }
        this._armIdle(tok);
    },

    repeatLine: function() {
        this._stopCk(true);                                  // v3.78.0: cut off his idle nudge
        if (this.state !== "LINE") return;
        this._clearIdle();
        const words = this.line.split(" ");
        this._pauseFor(this._wordsMs(words.length));
        if (this._usesRecorded()) {
            this._playWords(words, this.dictationId);
            return;
        }
        this._say(this.speechFor(this.line));
    },

    // Index of the expected word the player is on: count the words typed
    // (runs of spaces count once), so an earlier mistake does not move it.
    _wordIndex: function() {
        const raw = (KC.els && KC.els.inputTrap) ? String(KC.els.inputTrap.value || "") : "";
        const v = raw.replace(/^\s+/, "");
        if (v === "") return 0;
        const parts = v.split(/\s+/);
        let k = parts.length - 1;                             // a trailing space leaves an empty last part
        // v3.75.0: a word whose letters are all typed counts as finished even
        // before Space, so Tab and Slash move on to the next word.
        const words = this.line.split(" ");
        const letters = (w) => String(w || "").replace(/[^A-Za-z]/g, "").length;
        const cur = parts[k];
        if (cur !== "" && k < words.length && letters(cur) >= letters(words[k])) k += 1;
        return k;
    },

    // Names of the punctuation that ends word k-1 but is not typed yet,
    // when its letters are all typed and Space has not been pressed.
    _missingTail: function(k) {
        const raw = (KC.els && KC.els.inputTrap) ? String(KC.els.inputTrap.value || "") : "";
        if (k < 1 || raw === "" || /\s$/.test(raw)) return "";
        const words = this.line.split(" ");
        const want = (String(words[k - 1] || "").match(/[^A-Za-z]+$/) || [""])[0];
        if (!want) return "";
        const parts = raw.replace(/^\s+/, "").split(/\s+/);
        const got = (String(parts[parts.length - 1] || "").match(/[^A-Za-z]+$/) || [""])[0];
        if (got.length >= want.length) return "";
        const names = { ",": "comma", ".": "period", "?": "question mark", "!": "exclamation point", ":": "colon", ";": "semicolon", "'": "apostrophe", "-": "dash" };
        return want.slice(got.length).split("").map(ch => names[ch] || ch).join(" ");
    },

    // Tab: only the part of the line not typed yet, from the word you are on.
    repeatRest: function() {
        this._stopCk(true);                                  // v3.78.0: cut off his idle nudge
        if (this.state !== "LINE") return;
        this._clearIdle();
        const words = this.line.split(" ");
        const k = this._wordIndex();
        if (k === 0) { this.repeatLine(); return; }
        // Letters of the last word typed but its punctuation not yet: say the
        // missing marks first ("comma then the menu period").
        const tail = this._missingTail(k);
        if (k >= words.length) {
            if (tail) { this._pauseFor(this._wordsMs(1)); this._say(tail); return; }
            this._say("That was the last word. Press Enter to send the line. Shift Tab hears the whole line.");
            return;
        }
        const rest = words.slice(k);
        this._pauseFor(this._wordsMs(rest.length + (tail ? 1 : 0)));
        if (tail) { this._say(`${tail} ${this.speechFor(rest.join(" "), false)}`); return; }
        if (this._usesRecorded()) {
            this._playWords(rest, this.dictationId);
            return;
        }
        this._say(this.speechFor(rest.join(" "), false));
    },

    // Slash: spell the word you are on, saying capital where needed and
    // punctuation by name.
    spellWord: function() {
        this._stopCk(true);                                  // v3.78.0: cut off his idle nudge
        if (this.state !== "LINE") return;
        this._clearIdle();
        const words = this.line.split(" ");
        let idx = this._wordIndex();
        // A word still missing its punctuation is not finished: spell it.
        if (idx > 0 && this._missingTail(idx)) idx -= 1;
        if (idx >= words.length) {
            this._say("That was the last word. Press Enter to send the line. Shift Tab hears the whole line.");
            return;
        }
        const w = words[idx];
        const names = { ",": "comma", ".": "period", "?": "question mark", "!": "exclamation point", ":": "colon", ";": "semicolon", "'": "apostrophe", "-": "dash" };
        const letters = [];
        w.split("").forEach(ch => {
            if (Object.prototype.hasOwnProperty.call(names, ch)) letters.push(`then ${names[ch]}`);
            else if (/[A-Z]/.test(ch)) letters.push(`capital ${ch}`);
            else letters.push(ch.toUpperCase());
        });
        const plain = w.replace(/[^A-Za-z]/g, "");
        this._pauseFor(this.SPELL_BASE_MS + letters.length * this.SPELL_LETTER_MS);
        this._say(`${plain} spelled ${letters.join(" ")}`);
    },

    /* ====================================================================
     *  Clock pauses (v3.74.0)
     *  While a repeat or a spelling is spoken the clock stops. The game
     *  cannot hear when speech ends, so the pause lasts an estimate from the
     *  number of words or letters; any key ends it at once.
     * ==================================================================== */
    WORD_BASE_MS: 600,
    WORD_MS: 450,
    SPELL_BASE_MS: 900,
    SPELL_LETTER_MS: 500,

    _wordsMs: function(n) { return this.WORD_BASE_MS + n * this.WORD_MS; },

    _pauseFor: function(ms) {
        if (this.lineStart === 0) return;                    // clock not running yet
        const now = performance.now();
        this._closePause(now);
        this.pauseFrom = now;
        this.pauseTo = now + ms;
    },

    _closePause: function(at) {
        if (!this.pauseFrom) return;
        this.pausedMs += Math.max(0, Math.min(at, this.pauseTo) - this.pauseFrom);
        this.pauseFrom = 0;
        this.pauseTo = 0;
    },

    // Running time of the current line so far, without pauses.
    _lineElapsed: function(at) {
        if (this.lineStart === 0) return 0;
        let paused = this.pausedMs;
        if (this.pauseFrom) paused += Math.max(0, Math.min(at, this.pauseTo) - this.pauseFrom);
        return Math.max(0, at - this.lineStart - paused);
    },

    /* ====================================================================
     *  Typing
     * ==================================================================== */

    onTypingKey: function(key) {
        this._clearIdle();
        this._stopCk(true);
        this._closePause(performance.now());
        if (this.lineStart === 0) { this.lineStart = performance.now(); this.pausedMs = 0; }
        if (key === "Backspace") this.backspaces += 1;
        // The key reaches the input after this handler; draw it then.
        const t = setTimeout(() => this._render(), 0);
        this.timeouts.push(t);
    },

    // v3.73.1: Enter waits a moment before the line is read, so a key
    // pressed just before Enter (often the final period, for a fast typist
    // with a screen reader in between) still lands in this line.
    SUBMIT_GRACE_MS: 120,

    requestSubmit: function() {
        if (this.submitTimer) return;
        const tok = this.dictationId;
        this.lineEnd = performance.now();                       // the clock stops at Enter itself
        this.submitTimer = setTimeout(() => {
            this.submitTimer = null;
            if (this.dictationId !== tok || this.state !== "LINE") return;   // S2
            this.submitLine();
        }, this.SUBMIT_GRACE_MS);
        this.timeouts.push(this.submitTimer);
    },

    // Diagnostics: the keys of each line, saved with the latest test only.
    _logKey: function(key) {
        if (!Array.isArray(this.keyLog)) this.keyLog = [];
        if (this.keyLog.length < 600) this.keyLog.push(key === " " ? "Space" : key);
    },

    _typed: function() {
        const v = (KC.els && KC.els.inputTrap) ? String(KC.els.inputTrap.value || "") : "";
        return v.replace(/\s+$/, "");                           // a trailing space is not a mistake
    },

    submitLine: function() {
        const typed = this._typed();
        const end = this.lineEnd || performance.now();
        this.lineEnd = 0;
        if (this.lineStart === 0 || typed === "") {
            this._say("Type the line first, then press Enter. Shift Tab hears it again.");
            return;
        }
        const ms = Math.max(1, this._lineElapsed(end));
        this.pauseFrom = 0; this.pauseTo = 0; this.pausedMs = 0;
        this.typingMs += ms;
        this.results.push({ expected: this.line, typed: typed, ms: ms, ops: this.align(this.line, typed), keys: (this.keyLog || []).join(" ") });
        KC.track.line(this.results[this.results.length - 1].ops);   // v3.223.0
        this.keyLog = [];
        this.lineStart = 0;
        this._stopWords();
        this._clearIdle();
        if (KC.input && KC.input.flush) KC.input.flush();

        if (this.typingMs >= this.lengthMs) { this._finish(); return; }

        const tok = this._newToken();
        this.line = this._nextLine();
        this.lineNo += 1;
        // Whole minutes left, said once each, in 3 and 5 minute tests.
        // v3.78.0: Commander Keyboard says them (recorded), then the line.
        let minClip = null;
        const left = Math.ceil((this.lengthMs - this.typingMs) / 60000);
        if (this.lengthMs >= 180000 && left < this.minuteSaid && left >= 1 && left <= 4) {
            this.minuteSaid = left;
            minClip = `tt_min${left}_ck`;
        }
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (!minClip) { this._speakLine(tok, ""); return; }
            this._ckMutter([minClip], tok, () => {
                if (this.dictationId !== tok) return;        // S2
                this._speakLine(tok, "");
            });
        }, 250);
        this.timeouts.push(t);
        this.state = "OPENING";
        this._render();
    },

    /* ====================================================================
     *  Marking — edit distance alignment
     *  Returns ops: [{ t: "ok"|"sub"|"del"|"ins"|"swap", e, c }] where e is
     *  the expected character and c the typed one (two of each for a swap).
     * ==================================================================== */

    align: function(expected, typed) {
        const a = expected, b = typed;
        const n = a.length, m = b.length;
        const d = [];
        for (let i = 0; i <= n; i++) { d.push(new Array(m + 1).fill(0)); d[i][0] = i; }
        for (let j = 0; j <= m; j++) d[0][j] = j;
        for (let i = 1; i <= n; i++) {
            for (let j = 1; j <= m; j++) {
                const cost = (a[i - 1] === b[j - 1]) ? 0 : 1;
                d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
                // Two letters swapped (teh for the) is one mistake.
                if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && a[i - 1] !== a[i - 2]) {
                    d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
                }
            }
        }
        const ops = [];
        let i = n, j = m;
        while (i > 0 || j > 0) {
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && a[i - 1] !== a[i - 2] && d[i][j] === d[i - 2][j - 2] + 1) {
                ops.push({ t: "swap", e: a[i - 2] + a[i - 1], c: b[j - 2] + b[j - 1] }); i -= 2; j -= 2;
            } else if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && d[i][j] === d[i - 1][j - 1]) {
                ops.push({ t: "ok", e: a[i - 1], c: b[j - 1] }); i--; j--;
            } else if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + 1) {
                ops.push({ t: "sub", e: a[i - 1], c: b[j - 1] }); i--; j--;
            } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
                ops.push({ t: "del", e: a[i - 1], c: "" }); i--;
            } else {
                ops.push({ t: "ins", e: "", c: b[j - 1] }); j--;
            }
        }
        return ops.reverse();
    },

    // Plain words for each mistake in a line, e.g. "period missing after
    // console", "R instead of T in cargo", "extra space after the".
    describeMistakes: function(expected, ops) {
        const wordAt = (idx) => {
            const words = [];
            const re = /[A-Za-z]+/g;
            let m;
            while ((m = re.exec(expected)) !== null) words.push({ w: m[0], s: m.index, e: m.index + m[0].length });
            let inside = words.find(x => idx >= x.s && idx < x.e);
            if (inside) return { w: inside.w, inside: true };
            let before = null;
            words.forEach(x => { if (x.e <= idx) before = x; });
            if (before) return { w: before.w, inside: false };
            return { w: words.length ? words[0].w : "", inside: false };
        };
        const parts = [];
        let ei = 0;
        ops.forEach(o => {
            if (o.t === "ok") { ei += 1; return; }
            if (o.t === "swap") { parts.push(`swapped letters in ${wordAt(ei).w}`); ei += 2; return; }
            if (o.t === "ins") {
                const at = wordAt(Math.max(0, ei - 1));
                parts.push(`extra ${this.keyLabel(o.c)} ${(at.inside && /[A-Za-z]/.test(o.c)) ? "in" : "after"} ${at.w}`);
                return;
            }
            const at = wordAt(ei);
            const where = `${at.inside ? "in" : "after"} ${at.w}`;
            if (o.t === "del") parts.push(`${this.keyLabel(o.e)} missing ${where}`);
            else if (o.c.toLowerCase() === o.e.toLowerCase()) parts.push(`${o.e === o.e.toUpperCase() ? "capital" : "lowercase"} ${o.e.toUpperCase()} needed ${where}`);
            else parts.push(`${this.keyLabel(o.c)} instead of ${this.keyLabel(o.e)} ${where}`);
            ei += 1;
        });
        return parts.join(", ");
    },

    keyLabel: function(ch) {
        const names = { " ": "Space", ",": "comma", ".": "period", "?": "question mark", "!": "exclamation point", ":": "colon", ";": "semicolon", "'": "apostrophe", "-": "dash" };
        if (Object.prototype.hasOwnProperty.call(names, ch)) return names[ch];
        if (/[a-z]/i.test(ch)) return ch.toUpperCase();
        return ch;
    },

    stats: function() {
        let typedChars = 0, errors = 0, matches = 0, aligned = 0;
        const missed = {};
        const bump = (k) => { missed[k] = (missed[k] || 0) + 1; };
        this.results.forEach(r => {
            typedChars += r.typed.length + 1;                // + Enter
            r.errors = 0;
            r.ops.forEach(o => {
                aligned += 1;
                if (o.t === "ok") { matches += 1; return; }
                if (o.t === "swap") { aligned += 1; matches += 1; errors += 1; r.errors += 1; bump("swapped letters"); return; }
                errors += 1; r.errors += 1;
                if (o.t === "ins") { bump("extra keys"); return; }
                if (o.t === "sub" && o.c.toLowerCase() === o.e.toLowerCase()) { bump("capital letters"); return; }
                bump(this.keyLabel(o.e));
            });
        });
        const minutes = Math.max(this.typingMs, 1) / 60000;
        const gross = (typedChars / 5) / minutes;
        const net = Math.max(0, gross - errors / minutes);
        const acc = aligned > 0 ? (matches / aligned) * 100 : 0;
        const top = Object.keys(missed).map(k => [k, missed[k]]).sort((x, y) => y[1] - x[1]);
        return { typedChars, errors, matches, aligned, minutes, gross, net, acc, top };
    },

    practiceFor: function(label) {
        if (!label) return "No mistakes left in. Try a harder level or a longer test.";
        const rows = { top: "qwertyuiop", home: "asdfghjkl", bottom: "zxcvbnm" };
        if (/^[A-Z]$/.test(label)) {
            const l = label.toLowerCase();
            const row = rows.top.indexOf(l) !== -1 ? "top" : (rows.home.indexOf(l) !== -1 ? "home" : "bottom");
            return `Practise ${label} with the ${row} row in System Override, or find it in the Earth Archive.`;
        }
        if (label === "Space") return "Practise whole words with a space after each in the Keyboard Commander race.";
        if (label === "capital letters") return "For capitals, hold Shift with the other hand: left Shift for right-hand letters, right Shift for left-hand letters. No mission drills capitals yet.";
        if (label === "swapped letters") return "Letters were swapped, like t e h for the. Slow down a little: accuracy first, then speed.";
        if (label === "extra keys") return "Extra keys were typed. Slow down a little and finish each word before the next.";
        return `Find the ${label} key in the Echo Chamber, where nothing is scored.`;
    },

    _fmtTime: function(ms) {
        const s = Math.round(ms / 1000);
        const m = Math.floor(s / 60), r = s % 60;
        if (m === 0) return `${r} seconds`;
        return `${m} ${m === 1 ? "minute" : "minutes"}${r ? ` ${r} ${r === 1 ? "second" : "seconds"}` : ""}`;
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */

    _finish: function() {
        const tok = this._newToken();
        this._clearIdle();
        if (this.clockTimer) clearInterval(this.clockTimer);
        this.clockTimer = null;
        this.state = "FINISHING";
        const s = this.stats();
        const net = Math.floor(s.net);                       // shown as whole numbers, never rounded up into a pass
        const acc = Math.floor(s.acc);
        const met = (s.net >= this.cfg.speed) && (s.acc >= this.cfg.accuracy);
        const rec = this._getRecord();
        const prev = rec.history.length ? rec.history[rec.history.length - 1] : null;
        const firstMet = met && rec.met_once !== true;
        const blocks = this._payReward(met, firstMet);
        const entry = {
            date: new Date().toISOString(), length: this.cfg.length, level: this.level.id,
            net: net, acc: acc, gross: Math.floor(s.gross), errors: s.errors,
            lines: this.results.length, ms: Math.round(this.typingMs),
            speed: this.cfg.speed, accuracy: this.cfg.accuracy, met: met
        };
        const wasOpen = KC.hub.typingPassed();               // v3.158.0: what opens The Final Exam
        this._record(entry, met);
        const opens = KC.hub.isRealPass(entry) && !wasOpen;
        const finalLine = opens ? "This pass opens The Final Exam, the boss on the Bridge Deck."
            : (met && !KC.hub.typingPassed()) ? "The Final Exam, on the Bridge Deck, needs 25 words per minute at 85 percent on Level 2 or Level 3." : "";

        const top3 = s.top.slice(0, 3);
        const missedText = top3.length ? top3.map(([k, n]) => `${k} ${n} ${n === 1 ? "time" : "times"}`).join(", ") : "none";
        const why = [];
        if (s.net < this.cfg.speed) { const k = Math.max(1, this.cfg.speed - net); why.push(`speed is ${k} ${k === 1 ? "word" : "words"} per minute short`); }
        if (s.acc < this.cfg.accuracy) why.push(`accuracy is ${Math.max(1, this.cfg.accuracy - acc)} percent short`);
        const verdict = met ? "Meets the target" : `Not yet: ${why.join(", and ")}`;

        let compare;
        if (!prev) compare = "First test saved. Open History on the setup screen to hear your tests.";
        else {
            const dn = net - prev.net, da = acc - prev.acc;
            const word = (v, unit) => v === 0 ? `same ${unit}` : `${v > 0 ? "up" : "down"} ${Math.abs(v)} ${unit}`;
            compare = `Since your last test: speed ${word(dn, dn === 1 || dn === -1 ? "word per minute" : "words per minute")}, accuracy ${word(da, "percent")}.`;
        }

        this.resultLines = [
            `Result: ${verdict}`,
            `Net speed: ${net} words per minute, target ${this.cfg.speed}`,
            `Accuracy: ${acc} percent, target ${this.cfg.accuracy}`,
            `Raw speed: ${Math.floor(s.gross)} words per minute, before mistakes are taken off`,
            `Mistakes left in: ${s.errors}, in ${s.typedChars - this.results.length} characters typed`,
            `Backspace presses: ${this.backspaces}`,
            `Typing time: ${this._fmtTime(this.typingMs)}, ${this.results.length} ${this.results.length === 1 ? "line" : "lines"}, ${GAME_DATA.typetest.levels.find(l => l.id === this.level.id).name}`,
            `Most missed: ${missedText}`,
            `Practice: ${this.practiceFor(top3.length ? top3[0][0] : null)}`,
            compare,
            blocks > 0 ? `Earned ${blocks} Data Blocks${firstMet ? `, including ${KC.economy.FIRST_CLEAR} for meeting the target the first time` : ""}` : "No Data Blocks this time"
        ];
        if (finalLine) this.resultLines.splice(1, 0, finalLine);
        // Every line with a mistake, so the player (or teacher) can compare.
        let bad = 0;
        this.results.forEach((r, i) => {
            if (!r.errors) return;
            bad += 1;
            this.resultLines.push(`Line ${i + 1}, ${r.errors} ${r.errors === 1 ? "mistake" : "mistakes"}: ${this.describeMistakes(r.expected, r.ops)}. Expected: ${r.expected} You typed: ${r.typed}`);
        });
        if (bad === 0) this.resultLines.push("Every line was typed exactly right.");
        this.resultLines.push(KC.RESULTS_EXIT_LINE);   // v3.94.0: the last review line is the exit instruction
        this.resultIndex = 0;

        const summary = `Test complete. ${verdict}. Net speed ${net} words per minute, target ${this.cfg.speed}. Accuracy ${acc} percent, target ${this.cfg.accuracy}. Most missed: ${missedText}.${finalLine ? " " + finalLine : ""}`;
        const clip = firstMet ? ["tt_passfirst_ck"] : (met ? ["tt_pass1_ck", "tt_pass2_ck"] : ["tt_notyet1_ck", "tt_notyet2_ck"]);
        this._ckMutter(clip, tok, () => {
            if (this.dictationId !== tok) return;            // S2
            if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
            this.state = "COMPLETE";
            this._renderResults();
            this._say(`${summary} Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
        });
        this._renderResults();
    },

    _renderResults: function() {
        if (!KC.els || !KC.els.displayText || !this.resultLines) return;
        const body = this.resultLines.map((l, i) => (i === this.resultIndex ? "> " : "  ") + l).join("\n");
        KC.els.displayText.textContent = `TYPING CERTIFICATION — RESULTS\n\n${body}\n\n[Up/Down: Review Report]`;
    },

    _reviewResults: function(dir) {
        if (!this.resultLines) return;
        const n = this.resultLines.length;
        this.resultIndex = Math.max(0, Math.min(n - 1, this.resultIndex + dir));
        this._renderResults();
        // Report lines say punctuation by name too, for the line review.
        let text = this.resultLines[this.resultIndex];
        const mm = /^(Line \d+, \d+ mistakes?: .*?\.) Expected: (.*) You typed: (.*)$/.exec(text);
        // v3.73.1: no punctuation mark right after a spoken line: a screen
        // reader set to read all punctuation said "period" there, so a line
        // missing its period sounded as if it had one.
        if (mm) {
            this._say(`${mm[1]} Expected: ${this.speechFor(mm[2])} end of line. You typed: ${this.speechFor(mm[3]) || "nothing"} end of line. ${this.resultIndex + 1} of ${n}.`);
            return;
        }
        this._say(`${text}, ${this.resultIndex + 1} of ${n}`);
    },

    // Data Blocks (economy on hold): 10 per finished test, plus 40 the first
    // time the target is met.
    REWARD_TEST: 10,
    REWARD_FIRST_MET: 40,

    // v3.120.0: one payout rule (KC.economy). Meeting the target the first time is a first clear.
    _payReward: function(met, firstMet) {
        const s = this.stats();
        const missed = {};
        (s.top || []).forEach(([k, n]) => { missed[k] = n; });
        const pay = KC.economy.pay({
            id: this.id, name: "Typing Certification", level: this.level && this.level.id,
            keys: s.typedChars, errors: s.errors, accuracy: s.acc, wpm: s.net, durationMs: this.typingMs,
            result: met ? "passed" : "finished", firstClear: firstMet, missed: missed
        });
        this.payLine = pay.line;
        return pay.blocks;
    },

    _getRecord: function() {
        const p = KC.state && KC.state.profile;
        const recs = (p && p.mission_records) ? p.mission_records : {};
        const rec = recs[this.id] || {};
        return { history: Array.isArray(rec.history) ? rec.history : [], met_once: rec.met_once === true, certified: rec.certified === true };
    },

    // mission_records["D00-TYPETEST"] = { history: [...last 50], met_once,
    // certified }. certified: a real pass, kept after its test leaves the history.
    _record: function(entry, met) {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        const rec = this._getRecord();
        // Line details (expected, typed, keys pressed) are kept for the latest
        // test only, to look into marking questions without filling storage.
        const old = rec.history.map(h => { const c = Object.assign({}, h); delete c.detail; return c; });
        entry.detail = this.results.map(r => ({ e: r.expected, t: r.typed, k: r.keys || "" }));
        KC.track.test(p, entry);                             // v3.223.0: before the history below has it
        const history = old.concat([entry]).slice(-this.RECENT_MAX);
        p.mission_records[this.id] = { history: history, met_once: rec.met_once || met, certified: KC.hub.typingPassed() || KC.hub.isRealPass(entry) };
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    /* ====================================================================
     *  Helpers
     * ==================================================================== */

    // Visual only. Sighted and low-vision players see the line and their text.
    _render: function() {
        if (!KC.els || !KC.els.displayText) return;
        if (this.state === "COMPLETE" || this.state === "FINISHING") return;
        const typed = (KC.els.inputTrap && (this.state === "LINE")) ? KC.els.inputTrap.value : "";
        const total = this.lengthMs / 60000;
        KC.els.displayText.textContent = `TYPING CERTIFICATION — ${this.level.name.toUpperCase()}\n\nLINE ${this.lineNo}\n\n${this.line}\n\n> ${typed}_\n\n[Type the line, Enter: next line | Tab: rest of the line | Shift+Tab: whole line | /: spell the word | Escape: back to the setup]\n\nTyping time ${this._clock(this.typingMs + this._lineElapsed(performance.now()))} of ${total}:00${this.pauseFrom && performance.now() < this.pauseTo ? " (paused while listening)" : ""}`;
    },

    _clock: function(ms) {
        const s = Math.floor(ms / 1000);
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    },

    _startClockDisplay: function() {
        if (this.clockTimer) return;
        this.clockTimer = setInterval(() => {
            if (this.state === "LINE" && this.lineStart) this._render();
        }, 1000);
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
    },

    _clearIdle: function() {
        if (this.idleTimer) clearTimeout(this.idleTimer);
        this.idleTimer = null;
    },

    // A player who has not started a line after 15 seconds hears how to
    // carry on, once per line. The clock is not running then.
    _armIdle: function(tok) {
        this._clearIdle();
        this.idleTimer = setTimeout(() => {
            this.idleTimer = null;
            if (this.dictationId !== tok || this.state !== "LINE" || this.lineStart !== 0) return;   // S2
            // v3.78.0: his recorded nudge, then the key reminder. Typing
            // during the clip cuts it off (see _stopCk).
            this._ckMutter(["tt_idle_ck"], tok, () => {
                if (this.dictationId !== tok || this.state !== "LINE" || this.lineStart !== 0) return;   // S2
                this._say("Shift Tab hears the line again.");
            });
        }, this.IDLE_MS);
        this.timeouts.push(this.idleTimer);
    },

    // One of Commander Keyboard's short sounds, then done (or straight to
    // done when the clip is missing).
    _ckMutter: function(keys, tok, done) {
        const list = keys.filter(k => GAME_DATA.audio_bank && GAME_DATA.audio_bank[k]);
        if (!list.length || !KC.audio || !KC.audio.playAudio) { done(); return; }
        const k = list[Math.floor(Math.random() * list.length)];
        let called = false;
        const once = () => { if (called) return; called = true; this._ckSkip = null; done(); };
        // silent: stop him without running what comes after (the player is typing).
        this._ckSkip = (silent) => {
            if (KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
            if (silent) { called = true; this._ckSkip = null; } else once();
        };
        KC.audio.playAudio(k, "", once);
        const t = setTimeout(() => { if (this.dictationId === tok) once(); }, 14000);  // never hang on a clip
        this.timeouts.push(t);
    },

    // v3.78.0: a key cuts off Commander Keyboard (Enter during the opening,
    // or typing during his idle nudge). The follow-up still runs.
    _stopCk: function(silent) {
        if (this._ckSkip) this._ckSkip(silent === true);
    },

    // Recorded words one after another (Junie's race clips). Typing may
    // start while they play; Tab starts them again.
    _playWords: function(words, tok) {
        this._stopWords();
        const map = this._recMap();
        const auds = words.map(w => {
            const src = map[w];
            if (!src) return null;
            const a = new Audio(src);
            a.preload = "auto";
            return a;
        });
        this.wordAudios = auds.filter(Boolean);
        let i = 0;
        const next = () => {
            if (this.dictationId !== tok) return;            // S2
            while (i < auds.length && !auds[i]) i++;
            if (i >= auds.length) return;
            const a = auds[i++];
            a.onended = () => {
                const t = setTimeout(next, this.WORD_GAP_MS);
                this.timeouts.push(t);
            };
            a.play().catch(() => next());
        };
        next();
    },

    WORD_GAP_MS: 120,

    _stopWords: function() {
        (this.wordAudios || []).forEach(a => { try { a.onended = null; a.pause(); } catch (err) { /* gone */ } });
        this.wordAudios = [];
    }
};

/* =========================================================================
 *  4. SETUP SCREEN — KC.hub (status TYPETEST_SETUP)
 *  Rows: How to play, Length, Level, Target speed, Target
 *  accuracy, History, Start mission. Choices saved in
 *  profile.settings.typetest.
 * ========================================================================= */
Object.assign(KC.hub, {
    ttIndex: 0,
    ttRows: ["howto", "length", "level", "speed", "accuracy", "history", "start"],
    ttIntroId: "D00-TYPETEST",
    ttIntroSrc: "audio/intros/typetest_ck.mp3",   // v3.79.0: Commander Keyboard's recorded intro
    ttPage: null,             // null | "howto" | "history"
    ttPageIndex: 0,

    ttIntroText: function() {
        const s = this.ttSettings();
        return `Typing Certification. The crew are AIs with no hands, and Commander Keyboard has been the ship's typist ever since. He is not giving up the job easily. To earn it, pass his test. He reads a line, you type it exactly and press Enter. Only your typing time counts. The target is ${s.speed} words per minute at ${s.accuracy} percent accuracy. New here? Choose How to play, the first row.`;
    },

    ttHowto: [
        "Commander Keyboard reads one line at a time. Type it exactly as you hear it, then press Enter for the next line. When he talks before a line, Enter skips what he is saying.",
        "Your clock starts on your first key of each line and stops when you press Enter. Listening time is never counted, so you can hear the whole line before you start.",
        "Hearing it again. Tab says the rest of the line, from the word you are on. Shift Tab says the whole line. Slash spells the word you are on, letter by letter, and says capital where one is needed. Slash is the question mark key, pressed without Shift; with Shift it still types a question mark. Once you have typed all the letters of a word, Tab and Slash move on to the next word, even before you press Space. Your clock stops while these are spoken, and starts again with your next key.",
        "Backspace fixes mistakes, as in a document. Fixing takes time, and mistakes you leave in count against you. There are no right or wrong sounds while you type.",
        "Punctuation. The sentence levels say punctuation by name: comma, period, question mark, exclamation point, colon and semicolon. Those are marks to type, not words to spell. When you hear comma, press the comma key.",
        "Capitals. Every line starts with a capital letter, so the first word is never called out. Every other capital is called out with the word capital before it. Capital Junie means type Junie with a capital J.",
        "Levels. Level 1 is short everyday phrases, all lower case with no punctuation. Level 2 is short sentences with capitals and punctuation. Level 3 is longer sentences with harder words, colons and semicolons, for strong typists.",
        "The test ends when your typing time reaches the length you chose, after the line you are on. Escape goes back to the setup screen. The test is saved as unfinished, earns no Data Blocks and does not appear in History.",
        "Your results. Net speed in words per minute, where every 5 characters count as one word and mistakes left in are taken off. Then accuracy, whether you meet the target, the keys you missed most with a mission to practise, and every line with a mistake. Each test is saved in History, row 6."
    ],


    ttSettings: function() {
        const p = KC.state && KC.state.profile;
        if (!p) return { length: 3, level: "words", voice: "reader", speed: 25, accuracy: 85 };
        p.settings = p.settings || {};
        p.settings.typetest = p.settings.typetest || {};
        const s = p.settings.typetest;
        const d = { length: 3, level: "words", voice: "reader", speed: 25, accuracy: 85 };
        Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
        if (s.level === "hardwords") s.level = "hardsent";        // v3.76.0: level removed
        // v3.225.0 (Brian): an instructor's target is used instead of the student's choice.
        const t = KC.instructor.target(p);
        if (t) { s.speed = t.speed; s.accuracy = t.accuracy; }
        return s;
    },

    enterTypetestSetup: function(replay = false) {
        KC.state.status = "TYPETEST_SETUP";
        if (KC.input && KC.input.flush) KC.input.flush();
        this.ttPage = null;
        if (!replay) this.ttIndex = 0;
        this.ttSkipIntro = (replay === true);
        this.renderTypetestSetup(true);
        this.ttSkipIntro = false;
    },

    ttPos: function(list, v) {
        const i = list.indexOf(v);
        return `${(i === -1 ? 0 : i) + 1} of ${list.length}`;
    },

    ttRowText: function(row, spoken) {
        const s = this.ttSettings();
        const d = GAME_DATA.typetest;
        const pos = (txt) => spoken ? `, ${txt}` : "";
        const goal = (txt) => KC.instructor.target(KC.state.profile) ? ", set by your instructor" : pos(txt);
        switch (row) {
            case "howto": return "How to play, press Enter for a step-by-step guide";
            case "length": {
                const L = d.lengths.find(x => x.min === s.length) || d.lengths[1];
                return `Length: ${L.name}${pos(this.ttPos(d.lengths.map(x => x.min), L.min))}`;
            }
            case "level": {
                const L = d.levels.find(x => x.id === s.level) || d.levels[0];
                return `Level ${L.n}: ${L.name}, ${L.detail}${pos(this.ttPos(d.levels.map(x => x.id), L.id))}`;
            }
            case "speed": return `Target speed: ${s.speed} words per minute${goal(this.ttPos(d.speeds, s.speed))}`;
            case "accuracy": return `Target accuracy: ${s.accuracy} percent${goal(this.ttPos(d.accuracies, s.accuracy))}`;
            case "history": {
                const n = KC.mission.typetest._getRecord().history.length;
                return n ? `History: ${n} ${n === 1 ? "test" : "tests"} saved, press Enter to review` : "History: no tests saved yet";
            }
            case "start": return this.startRowLabel("Typing Certification");
        }
        return "";
    },

    isTypetestIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.ttIntroId] === true;
    },

    renderTypetestSetup: function(isEntering = false) {
        const rows = this.ttRows;
        const n = rows.length;
        this.ttIndex = ((this.ttIndex % n) + n) % n;
        let content = "TYPING CERTIFICATION — COMMANDER KEYBOARD'S TEST\n\n";
        content += "He reads a line. You type it and press Enter.\n\n";
        rows.forEach((row, i) => {
            content += `${i === this.ttIndex ? "> " : "  "}${this.ttRowText(row, false)}\n`;
        });
        content += "\n[Up/Down: row | Left/Right: change | Enter: start | Escape: return to the deck hub]";
        KC.els.displayText.textContent = content;

        const row = (rows[this.ttIndex] === "start")
            ? this.startRowSpeech("Typing Certification", this.ttIndex + 1, n)
            : `${this.ttRowText(rows[this.ttIndex], true)}, row ${this.ttIndex + 1} of ${n}.`;
        const lead = isEntering ? "Typing Certification setup. Up and Down choose a row, Left and Right change it, Enter starts. Press X to hear the mission instructions. Escape goes back to the deck hub. " : "";
        const announceText = `${lead}${row}`;
        if (isEntering && !this.ttSkipIntro && !this.isTypetestIntroDisabled()) {
            if (this.ttIntroSrc && KC.audio && KC.audio.playIntro) {
                // The target can change, so the screen reader says it after his recording.
                const st = this.ttSettings();
                const after = `The target is ${st.speed} words per minute at ${st.accuracy} percent accuracy. ${announceText}`;
                KC.audio.playIntro(this.ttIntroSrc, (prefix) => {
                    KC.core.announce(prefix ? `${prefix} ${after}` : after);
                });
                return;
            }
            KC.mission.typetest._say(`${this.ttIntroText()} ${announceText}`);
            return;
        }
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        KC.mission.typetest._say(announceText);
    },

    moveTypetestSetup: function(dir) {
        this.ttIndex += dir;
        this.renderTypetestSetup(false);
    },

    changeTypetestSetup: function(dir) {
        const row = this.ttRows[this.ttIndex];
        const s = this.ttSettings();
        const d = GAME_DATA.typetest;
        // Lists stop at their ends (no wrap), so a value is never a surprise.
        const step = (list, v) => {
            const i = list.indexOf(v);
            return list[Math.max(0, Math.min(list.length - 1, (i === -1 ? 0 : i) + dir))];
        };
        if (row === "length") s.length = step(d.lengths.map(x => x.min), s.length);
        else if (row === "level") s.level = step(d.levels.map(x => x.id), s.level);
        else if ((row === "speed" || row === "accuracy") && KC.instructor.target(KC.state.profile)) { this.renderTypetestSetup(false); return; }
        else if (row === "speed") s.speed = step(d.speeds, s.speed);
        else if (row === "accuracy") s.accuracy = step(d.accuracies, s.accuracy);
        else { this.renderTypetestSetup(false); return; }
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        this.renderTypetestSetup(false);
    },

    // How to play and History pages: Up/Down step, Enter or Escape back.
    ttPageLines: function() {
        if (this.ttPage === "howto") return this.ttHowto;
        const hist = KC.mission.typetest._getRecord().history.slice().reverse();
        const levels = GAME_DATA.typetest.levels;
        return hist.map(h => {
            const dt = new Date(h.date);
            const when = isNaN(dt.getTime()) ? "" : dt.toLocaleDateString(undefined, { month: "long", day: "numeric" }) + ", ";
            const found = levels.find(l => l.id === h.level);
            const lv = found ? found.name : (h.level === "hardwords" ? "Harder words (retired level)" : "Typing");
            return `${when}${h.length} minute ${lv} test: ${h.net} words per minute, ${h.acc} percent accuracy, ${h.met ? "met" : "did not meet"} the target of ${h.speed} and ${h.accuracy}.`;
        });
    },

    openTypetestPage: function(page) {
        if (page === "history" && KC.mission.typetest._getRecord().history.length === 0) {
            KC.mission.typetest._say("No tests saved yet. Finish a test and it appears here.");
            return;
        }
        this.ttPage = page;
        this.ttPageIndex = 0;
        this.stepTypetestPage(0);
    },

    stepTypetestPage: function(dir) {
        const lines = this.ttPageLines();
        const n = lines.length;
        this.ttPageIndex = Math.max(0, Math.min(n - 1, this.ttPageIndex + dir));
        const i = this.ttPageIndex;
        const title = (this.ttPage === "howto") ? "HOW TO PLAY" : "HISTORY, NEWEST FIRST";
        const label = (this.ttPage === "howto") ? "Step" : "Test";
        KC.els.displayText.textContent = `TYPING CERTIFICATION — ${title}\n\n${label.toUpperCase()} ${i + 1} OF ${n}\n\n${lines[i]}${(this.ttPage === "howto" && i === n - 1) ? "\n\n" + KC.setupHelp.HOWTO_LAST : ""}\n\n${(this.ttPage === "howto") ? KC.setupHelp.HOWTO_FOOTER : "[Down: next | Up: previous | Enter, Left or Escape: back to the menu]"}`;
        let tail = "";
        // v3.77.0: How to play pages use the standard lines (kc_setup_help.js).
        if (this.ttPage === "howto") {
            if (i === n - 1) tail = ` ${KC.setupHelp.HOWTO_LAST}`;
            else if (i === 0 && dir === 0) tail = ` ${KC.setupHelp.HOWTO_FIRST}`;
        }
        else if (i === 0 && dir === 0) tail = " Down Arrow for the next one. Enter, Left Arrow or Escape goes back to the menu.";
        else if (i === n - 1 && dir !== 0) tail = " That's the last one. Enter, Left Arrow or Escape goes back to the menu.";
        const head = (this.ttPage === "history" && i === 0 && dir === 0) ? "History, newest first. " : "";
        KC.mission.typetest._say(`${head}${label} ${i + 1} of ${n}. ${lines[i]}${tail}`);
    },

    closeTypetestPage: function() {
        this.ttPage = null;
        this.renderTypetestSetup(false);
    },

    selectTypetestSetup: function() {
        const row = this.ttRows[this.ttIndex];
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        if (KC.setupHelp) KC.setupHelp.textHoldUntil = 0;
        if (row === "howto") { this.openTypetestPage("howto"); return; }
        if (row === "history") { this.openTypetestPage("history"); return; }
        const s = this.ttSettings();
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.typetest;
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.mission.typetest.init({ length: s.length, level: s.level, speed: s.speed, accuracy: s.accuracy });
        KC.mission.typetest.start();
    }
});
