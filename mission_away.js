/* mission_away.js - v3.210.0
 * Part 3, the Away Missions: nine listening missions, the Workout and the Checkup.
 * Words are in kc_away_data.js, sound with a direction in kc_ear.js, the plan in
 * docs/missions/away_missions_plan.md.
 *
 * One engine runs them all. A round is an object made by M.make[game](S), with
 * S = { level, step }. Every step is harder than the one before it:
 *   ask      read by the screen reader before the sound
 *   need     clips and made sounds to load
 *   type     "word"  typed, then Enter        (answer, also)
 *            "key"   one key                  (keys: { key: value }, answer)
 *            "time"  Enter during the sound   (judge(contextTime))
 *            "live"  turning and walking while it sounds (key(name), judge())
 *            "meet"  only listening, not scored
 *            "cross" traffic goes on in a pattern until Up Arrow sends Mini TerraByte across (The Crossing, Level 8)
 *            "chase" four flights in a row, an arrow key for each as soon as you can tell (The Crossing, Levels 5 to 7)
 *   play()   starts the sound, returns how many seconds it lasts (or a Promise
 *            that resolves when it is over)
 *   tries    answers allowed before it tells you (2, or 1 when there are two choices)
 *   hint     said after the first miss;  tell  said after the last one
 *
 * The screen reader and the sounds take turns: nothing sounds while there is
 * something to read. In a live round the sound is hushed for the reading.
 *
 * profile.away = { rescued: { game: true }, steps: { "game|level": n }, runs: { game: n },
 *                  best: { "game|level": n }, quick: { "game|level": seconds }, seen: [fine print], checkups: [...] }
 * profile.settings.away = { ear: "both" | "one", checked: bool, levels: { game: n } }
 */

/* =========================================================================
 *  PROGRESS: which missions are open
 * ========================================================================= */
KC.away = {
    ORDER: ["left", "mug", "fine", "order", "crossing", "hold", "night", "mine", "quiet"],

    data: function() {
        const p = KC.state.profile || {}, a = p.away = p.away || {};
        ["rescued", "steps", "runs", "best", "quick", "met"].forEach(k => { a[k] = a[k] || {}; });
        a.seen = a.seen || []; a.checkups = a.checkups || [];
        return a;
    },
    settings: function() {
        const p = KC.state.profile || {};
        p.settings = p.settings || {};
        const s = p.settings.away = p.settings.away || {};
        s.ear = s.ear === "one" ? "one" : "both"; s.levels = s.levels || {}; s.scenes = s.scenes === "always" ? "always" : "first";
        return s;
    },
    // v3.222.0 (Brian): with the Bridge stations, once The Final Exam is beaten.
    open: function() { return KC.part2.open(); },
    // Each chapter has two openings: the second is for a player whose Commander
    // Keyboard is still trapped in the Archive. Either one counts as seen.
    // True when one took over; done follows it.
    story: function(done) {
        const c = this.open() && GAME_DATA.away.chapters.find(x => this.chapterOpen(x.n) && !KC.scenes.seen(x.scene) && !KC.scenes.seen(x.trapped));
        if (!c) return false;
        KC.scenes.play(KC.part2.trapped() ? c.trapped : c.scene, { onDone: done });
        return true;
    },
    rescued: function(g) { return !!this.data().rescued[g]; },
    // Counted as rescued, but the end of its story is still to come (The Crossing, until Level 9).
    storyLeft: function(g) { const d = GAME_DATA.away.games[g]; return !!(d && d.endLevel && this.rescued(g) && !this.data().met[`${g}_end`]); },
    count: function() { return this.ORDER.filter(g => this.rescued(g)).length; },
    chapterOpen: function(n) {
        return this.open() && (KC.hub.bossDev() || GAME_DATA.away.chapters.every(c => c.n >= n || c.games.every(g => this.rescued(g))));
    },
    gameOpen: function(g) {
        const c = GAME_DATA.away.chapters.find(x => x.games.includes(g));
        if (!c) return this.open() && (g !== "workout" || this.count() > 0 || KC.hub.bossDev());
        if (!this.chapterOpen(c.n)) return false;
        return g !== "quiet" || KC.hub.bossDev() || c.games.every(x => x === "quiet" || this.rescued(x));
    }
};

/* =========================================================================
 *  INPUT HANDLER. Letters and Backspace are not prevented, so the screen
 *  reader echoes them.
 * ========================================================================= */
KC.handlers.away = {
    handleInput: function(e) {
        if (e.repeat) return;                                // S4
        const m = KC.mission.away, k = e.key;
        if (k === "Escape") return;                          // ACTIVE_TYPING killswitch

        if (m.state === "COMPLETE") {
            e.preventDefault();
            if (k === "Enter") m.replayFromResults();
            else if (k === "ArrowDown") m._review(1);
            else if (k === "ArrowUp") m._review(-1);
            return;
        }
        if (typeof k !== "string" || e.ctrlKey || e.altKey || e.metaKey) return;
        const letter = /^[a-z0-9]$/i.test(k), R = m.cur;

        if (m.state === "ENDING" || (R && R.type === "word" && (m.state === "ANSWER" || m.state === "PLAYING"))) {
            if (letter) { m._type(k.toLowerCase()); return; }
            if (k === "Backspace") { m._backspace(); return; }
        }
        e.preventDefault();
        m._key(k.length === 1 ? k.toLowerCase() : k, e);
    },
    pause: function() { KC.mission.away._pause(); },
    resume: function() { KC.mission.away._resume(); },
    endMission: function() { KC.mission.away.exitToHub(); }
};

/* =========================================================================
 *  THE ENGINE
 * ========================================================================= */
KC.mission.away = {
    isActive: false,
    state: "IDLE",        // IDLE | READY | LOADING | PLAYING | ANSWER | LIVE | KNOWN | ENDING | AFTER | COMPLETE
    mode: "mission",      // mission | finale | workout | checkup | phones
    timers: [],

    ROUNDS: 10,
    WORKOUT_ROUNDS: 12,
    TOP: 7,               // the hardest step, except in The Fine Print (_top)
    READ_MS: 60,          // per letter: how long a live sound stays hushed, and the idle clock
    IDLE_MS: 20000,

    /* ---------------- a run ---------------- */

    // cfg: { game, level, then } - then: called after a passed headphone check
    init: function(cfg) {
        this.stop();
        this.game = cfg.game;
        this.mode = cfg.game === "phones" ? "phones" : cfg.game === "workout" ? "workout" : cfg.game === "checkup" ? "checkup" : cfg.game === "quiet" ? "finale" : "mission";
        this.data = this.mode === "phones" ? { id: "AWAY-PHONES", name: "Headphone check" } : GAME_DATA.away.games[cfg.game];
        this.id = this.data.id;
        this.level = cfg.level || 1;
        this.then = cfg.then || null;
        this.bags = {};
        this.lettered = false;   // the last answer was a letter or a digit
        this.cur = null;
        this.round = 0;
        this.total = { mission: this.ROUNDS, workout: this.WORKOUT_ROUNDS, finale: 6, phones: 4, checkup: 0 }[this.mode];
        this.first = 0;          // right on the first answer
        this.points = 0;         // 1 for a first answer after one listen, less after that
        this.answered = 0;
        this.keys = 0;
        this.streak = 0;
        this.clock = null; this.pace = null; this.orders = [];      // The Lost Mug, Levels 4 and 5
        this.quick = null;       // the quickest find of this run, in seconds (The Lost Mug, Levels 4 and 5)
        this.chase = { n: 0, sum: 0, ways: {}, mix: 0 };      // every flight of this run (The Crossing, Levels 5 and 6)
        this.top = null;         // the hardest round that was right on the first answer
        this.buffer = "";
        this.resultLines = null;
        this.rescuedNow = false;
        this.endedNow = false;
        this.show = 0;           // show points (On Hold, Levels 7 and 8)
        this.stopped = false; this.guessed = 0;      // The Crossing, Levels 5 to 7. On Hold: stopped is "misses"
        this.warned = 0;
        this.stage = 0; this.inStage = 0; this.stageMisses = [0, 0, 0, 0];
        this.tally = {};         // Workout: { game: [right, asked] }
        this.startTime = Date.now();
        this.isActive = true;
        const E = KC.ear;
        E.one = KC.away.settings().ear === "one" && this.mode !== "phones";
        this.need = 6;           // right on the first answer, to rescue somebody
        if (this.mode === "mission" && this.data.short && this.level >= this.data.short) { this.total = 6; this.need = 4; }      // long rounds, so fewer of them
        if (this.mode === "checkup") this._planCheckup();
        if (this.mode === "phones") this.sides = this._shuffle(["left", "right", "right", "left"]);
        if (this.mode === "mission") {
            const a = KC.away.data(), k = `${this.game}|${this.level}`;
            this.step = Math.max(0, Math.min(this._top(this.game, this.level), (a.steps[k] || 0) - 1));      // a little easier than last time
        }
    },
    start: function() {
        if (!this.isActive) return;
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(true);         // no music during a run
        if (KC.els.statusBar) KC.els.statusBar.textContent = `${this.data.name}${this.data.levels ? `, Level ${this.level}` : ""}`;
        const meet = (this.mode === "mission" || this.mode === "finale") && this.meet[this.game] && this.meet[this.game].call(this);
        const scene = this.mode === "mission" && this.data.scenes && this._scene();
        if (scene) scene.next = meet;
        this._meetNext(scene || meet);
    },
    // A scene, then the voices or vehicles, then round 1.
    _meetNext: function(meet) {
        this._quiet();
        if (this.cur && this.cur.spent) { this.cur.spent(); this.cur.spent = null; }
        if (meet) { this.cur = Object.assign({ type: "meet" }, meet); this._ready(""); }
        else this._round("");
    },
    STREET: { terra: -30, signal: 15, unit: 0, johnny: -15, holdee: 15, smack: 0 },
    TICKS: 0.16,                                             // the signal's ticks, well under the voices
    // The Crossing and On Hold: the story goes on the first time each level is played, or every time (a setup row).
    _scene: function() {
        const a = KC.away.data(), id = `${this.game === "crossing" ? "crossing2" : this.game}_${this.level}`, ear = KC.ear.one ? "one" : "both";      // 2: once more, since the lines changed
        if (a.met[id] && KC.away.settings().scenes !== "always") return null;
        const list = GAME_DATA.away[`${this.game}Story`][this.level].filter(s => !s[3] || s[3] === ear), ticks = list.some(s => s[0] === "signal");
        const clips = list.map(s => ({ id: s[1], az: this.STREET[s[0]] }));
        return { ask: "First, the story goes on. Enter skips it once it starts.", skip: true, need: clips.map(c => c.id).concat(ticks ? "aps_wait" : []),
            spent: () => { a.met[id] = true; KC.core.saveProgress(); },
            play: () => (ticks && KC.ear.play("aps_wait", { az: this.STREET.signal, gain: this.TICKS, loop: true, flat: true }), 0) || clips.reduce((t, c) => { this._mix([Object.assign({ wait: t }, c)], []); return t + KC.ear.buffers[c.id].duration + 0.4; }, 0) };
    },
    // The Fine Print goes on up to its top speed: 600 words a minute, and 900 from Level 3 (Brian: some players will go over 600).
    _top: function(game, level) { return game === "crossing" && level === 8 ? this.CROSS.cars.length - 1 : game === "fine" ? [15, 10, 10, 10, 9][level - 1] : this.TOP; },

    // The next round. `before`: what is said about the last one.
    _round: function(before) {
        this._quiet();
        if (this.cur && this.cur.spent) { this.cur.spent(); this.cur.spent = null; }
        const n = this.round + 1;
        if (this.mode === "checkup") { if (!this.plan.length) { this._checkupDone(); return; } }
        else if (this._cutOff(before)) return;
        else if (this.mode === "finale" ? this.stage > 3 : this.round >= this.total) { this._ended(before); return; }

        let R, head;
        if (this.mode === "phones") { R = this._phoneRound(this.sides[this.round]); head = `Sound ${n} of 4.`; }
        else if (this.mode === "checkup") { R = this._checkRound(); head = R.head; }
        else if (this.mode === "finale") { R = this._stageRound(); head = R.head; }
        else {
            let game = this.game, level = this.level, step = this.step;
            if (this.mode === "workout") {
                [game, level, step] = this._pick();
                head = `Round ${n} of ${this.total}, ${GAME_DATA.away.games[game].name}.`;
            } else head = (n === 1 ? `Round 1 of ${this.total}.` : `Round ${n}.`) + this._warning();
            KC.ear.muffle = [1, 0.7, 0.35][level - 1] || 0.35;
            R = this.make[game].call(this, { level, step });
            Object.assign(R, { game, level, step });
        }
        R.tries = R.tries || 2;
        this.cur = R;
        this.round = n;
        this.listens = 0;
        this.misses = 0;
        KC.ear.loadAll(R.need || []).catch(() => {});       // ready before Space is pressed
        this._ready([before, head].filter(Boolean).join(" "));
    },
    _ready: function(before) {
        this.state = "READY";
        this._clear();
        const R = this.cur;
        this.prompt = `${R.ask} ${R.press || "Press Space."}`;
        this._render();
        this._speak([before, this.prompt].filter(Boolean).join(" "));
        this._idle(() => this._speak(this.prompt));
    },

    // Space: load, then sound.
    _play: function() {
        const R = this.cur;
        this._clearTimers();
        this._quiet();
        const known = this.state === "KNOWN";
        this.state = "LOADING";
        // Space makes NVDA say the letter of the last answer and then "space". A sound that starts at once would be lost under that.
        const wait = this.lettered ? 1000 : R.game === "hold" ? 400 : 0;
        this.lettered = false;
        Promise.all([KC.ear.loadAll(R.need || []), wait ? new Promise(ok => this._later(wait, ok)) : 0]).then(() => {
            if (!this.isActive || this.cur !== R || this.state !== "LOADING") return;
            if (KC.state.status !== "ACTIVE_TYPING") { this.state = "READY"; return; }
            this.known = known;
            if (!known) this.listens += 1;
            this.pressed = null;
            this._hush();
            if (R.type === "live" && !known) {
                this.state = "LIVE"; this._render(); R.play(); this._liveIdle();
                return;
            }
            this.state = "PLAYING";
            this._render();
            const t = known && R.show ? R.show() : R.play();
            if (typeof t === "number") this._later(t * 1000 + 250, () => this._over(R));
            else t.then(() => this._later(200, () => this._over(R)), () => this._failed());
        }, () => { if (this.cur === R && this.isActive) this._failed(); });
    },
    _failed: function() {
        this.state = "READY";
        this.listens = Math.max(0, this.listens - 1);
        this._speak("That sound didn't load. Check your internet connection, then press Space to try again.");
    },
    // The sound has finished.
    _over: function(R) {
        if (this.cur !== R || this.state !== "PLAYING") return;
        KC.ear.stopAll();
        if (R.type === "chase") { this._chased(R); return; }
        if (R.type === "cross") {                             // nobody pressed a key for a long time
            this.state = this.known ? "KNOWN" : "READY";
            if (!this.known) this.listens = Math.max(0, this.listens - 1);
            this.prompt = `Take as long as you like. ${R.prompt} Press Space to hear the street again${this.known ? ", or Enter to go on" : ""}.`;
            this._render(); this._speak(this.prompt); this._idle(() => this._speak(this.prompt));
            return;
        }
        if (this.known && R.type === "time") { this._again({ ok: false, say: "You didn't press Up Arrow that time." }); return; }
        if (this.known) { this.state = "KNOWN"; this._render(); this._chime(); this._idle(() => this._speak(R.type === "key" ? `${R.prompt} Or press Enter to go on.` : "Press Enter to go on, or Space to hear it again.")); return; }
        if (R.type === "meet") { this._meetNext(R.next); return; }
        if (R.type === "time") { this._miss("You didn't press Up Arrow that time."); return; }
        this.state = "ANSWER";
        this._render();
        if (R.after) this._speak(R.prompt);
        else if (R.remind && this.round <= 3) this._speak(R.remind);      // On Hold: what to press, in the first 3 rounds
        else this._chime();     // The Fine Print's question comes after the sound
        this._idle(() => this._speak(this.buffer ? `You have typed ${this.buffer}. Press Enter to send it, or Backspace to change it.` : `${R.prompt} Space plays it again.`));
    },
    _chime: function() { if (KC.audio && KC.audio.playYourTurn) KC.audio.playYourTurn(); },

    _key: function(k, e) {
        const R = this.cur, st = this.state;
        if (this.telling) { this._told(); return; }           // any key goes on to what comes next
        if (st === "ENDING") { if (k === "Enter") this._endWord(); else if (k === " " || k === "ArrowUp" || k === "Tab") this._speak(this.prompt); else if (k === "/") this._spelled(); return; }
        if (st === "AFTER") { if (k === "Enter") this._finish(); else if (k === " " || k === "ArrowUp" || k === "Tab") this._speak(this.prompt); return; }
        if (this.won) { this._clearTimers(); this._quiet(); this.won(); return; }
        if (!R || st === "LOADING" || st === "IDLE") return;
        if (st === "READY" && R.type === "menu" && this._bid(k)) return;
        if ((st === "PLAYING" && !this.known || st === "ANSWER") && R.type === "menu" && this._menuKey(k)) return;      // Bid a Note (mission_hold.js)
        if (st === "READY") { if (k === " ") this._play(); else if (k === "Enter" || k === "ArrowUp" || k === "Tab") { this._clearTimers(); this._speak(this.prompt); } return; }
        if (this._retry(k)) return;
        if (st === "KNOWN") { if (k === "Enter") { this.lettered = false; this._goOn(); } else if (k === " ") this._play(); else if (k === "Tab" || k === "ArrowUp") this._speak(this.prompt); return; }
        if (st === "LIVE") { this._hush(); this._liveIdle(); this._liveKey(k); return; }

        if (st === "PLAYING") {
            if (R.type === "meet" && R.skip && k === "Enter") { this._clearTimers(); this._meetNext(R.next); return; }
            if (R.type === "meet") return;
            if (R.key) { R.key(k, e); return; }
            if (R.type === "time") {
                if ((k !== "ArrowUp" && k !== "Enter") || this.pressed !== null) return;      // Enter was the key until v3.239.0
                const E = KC.ear;
                this.pressed = E.now() - E.lag() - Math.min(200, window.KCClock ? KCClock.since(e) : 0) / 1000;
                if (KC.audio.playSound) KC.audio.playSound("click");
                const at = this.pressed;                      // the sound goes on, so you hear where it really was
                this._clearTimers();
                this._later(Math.max(300, (R.end - E.now()) * 1000 + 250), () => { KC.ear.stopAll(); if (this.known) this._again(R.judge(at)); else this._judge(R.judge(at)); });
                return;
            }
            if (this.known) { if (k === "Enter") { this._clearTimers(); this._quiet(); this._goOn(); } return; }      // as the prompt says
        }
        // PLAYING or ANSWER
        if (k === " ") { if (st === "ANSWER") this._play(); return; }
        if (R.type === "key" && R.keys[k] !== undefined) { this.keys += 1; this.lettered = k.length === 1; this._quiet(); this._judge({ ok: R.keys[k] === R.answer, given: R.keys[k] }); return; }
        if (R.type === "word" && k === "Enter") { if (st === "ANSWER" || this.buffer) this._submit(); return; }
        if (R.type === "word" && k === "/") { this._spelled(); return; }
        if (st === "ANSWER" && k !== "Backspace") { this._clearTimers(); this._speak(`${R.prompt} Space plays it again.`); }
    },

    /* ---------------- typed answers ---------------- */

    _clear: function() { this.buffer = ""; if (KC.input && KC.input.flush) KC.input.flush(); },
    _type: function(ch) {
        if (this.telling) { this.telling = null; this._clearTimers(); this._quiet(); }      // they know the answer already
        if (this.buffer.length >= 20) return;
        this.keys += 1;
        this.buffer += ch;
        if (KC.audio.playSound && this.state !== "PLAYING") KC.audio.playSound("click");
        this._typedIdle();
    },
    _backspace: function() {
        this.buffer = this.buffer.slice(0, -1);
        this._typedIdle();
    },
    _typedIdle: function() {
        this._render();
        if (this.state === "PLAYING") return;                 // its timer ends the sound
        this._clearTimers();
        this._idle(() => this._speak(this.buffer ? `You have typed ${this.buffer}. Press Enter to send it, or Backspace to change it.` : this.state === "ENDING" ? this.prompt : `${this.cur.prompt} Space plays it again.`));
    },
    // After a miss the answer has been told. The answer keys still work then, for practice: it doesn't change the score.
    _retry: function(k) {
        const R = this.cur, st = this.state;
        if (R.type === "menu") return this._menuLast(k);
        if (R.type !== "key" || R.keys[k] === undefined || !(st === "KNOWN" || (st === "PLAYING" && this.known))) return false;
        const g = R.keys[k];
        this._clearTimers();
        this.lettered = k.length === 1;
        this._again({ ok: g === R.answer, good: R.tell(), say: `${R.said && R.said(g) || "Not that one."} ${R.tell()}` });
        return true;
    },
    _spelled: function() { this._speak(this.buffer ? `You have typed ${this._spell(this.buffer)}.` : "Nothing typed yet."); },
    _spell: function(w) { return w.toUpperCase().split("").join(" "); },
    // Right, one letter out, or a word that sounds the same.
    _match: function(typed, answer, also, not) {
        const same = GAME_DATA.away.same[answer] || [];
        if (typed === answer || (also || []).map(a => a.replace(/[^a-z0-9]/g, "")).includes(typed) || same.includes(typed)) return true;
        return answer.length >= 4 && !(not || []).includes(typed) && KC.mission.comms._oneOff(typed, answer);
    },
    // v3.224.0: the spelling of a typed answer, for the reports.
    _track: function(typed, answer, also, not) {
        if ((not || []).includes(typed)) return;
        KC.track.word(typed, [answer].concat((also || []).map(a => a.replace(/[^a-z0-9]/g, "")), GAME_DATA.away.same[answer] || []));
    },
    _submit: function() {
        const R = this.cur, typed = this.buffer;
        if (!typed && this.mode !== "checkup") { this._quiet(); this.state = "ANSWER"; this._speak(`${R.prompt} Then press Enter. Space plays it again.`); return; }
        this._clear();
        this._quiet();
        const ok = !!typed && this._match(typed, R.answer, R.also, R.others);
        if (typed && R.answer) this._track(typed, R.answer, R.also, R.others);
        this._judge({ ok, given: typed, say: ok ? "" : `You typed ${typed}. ${R.wrong ? R.wrong(typed) : ""}`.trim() });
    },

    /* ---------------- right and wrong ---------------- */

    _judge: function(j) {
        const R = this.cur;
        this._clearTimers(R.type === "live");                 // a live sound goes on after a miss
        if (R.report) { R.report(j); this._round(""); return; }   // the checks don't say
        if (!j.ok && j.wait) { this._quiet(); KC.ear.play("rock", { gain: 0.8 }); this.state = "LOADING"; this._later(j.wait, () => { this.state = "LIVE"; this._judge({ ok: false, say: j.say }); }); return; }
        if (!j.ok) { this._miss(j.say || R.said && R.said(j.given) || "Not that one."); return; }
        this._quiet();
        if (R.found) R.found(j);
        if (KC.audio.playSound) KC.audio.playSound("success");
        const clean = this.misses === 0;
        this.points += (clean ? (this.listens <= 1 ? 1 : 0.9) : 0.4) * (R.worth ? R.worth() : 1);
        if (clean) this.first += 1;
        this._score(clean);
        if (this.mode === "finale") { this._stageWon(); return; }
        const ck = this.mode === "workout" && this.round % 4 === 0 ? this._deal("ck", GAME_DATA.away.ck) : "";
        const next = () => { this.won = null; this._round(["Right.", j.good, ck].filter(Boolean).join(" ")); };
        if (!R.win) { next(); return; }
        this.won = next;                                     // a short sound first; any key skips it
        this.state = "LOADING";
        let t = KC.ear.now() + 0.05;
        R.win.forEach(id => { if (KC.ear.buffers[id]) t = KC.ear.play(id, { az: 0, d: 1, at: t, flat: true }).end + 0.05; });
        this._later((t - KC.ear.now()) * 1000 + 50, next);
    },
    _miss: function(text) {
        const R = this.cur;
        this._clearTimers(R.type === "live" && this.misses + 1 < R.tries);
        this.misses += 1;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound("wait");
        if (this.misses === 1) this._score(false);
        this._clear();
        if (this.misses < R.tries) {
            const say = `${text} ${R.hint()}`.trim();
            if (R.type === "live") { this.state = "LIVE"; this._liveSay(say); return; }
            this.state = "ANSWER";
            this._render();
            this._speak(`${say} Press Space to hear it again.`);
            this._idle(() => this._speak(`${R.prompt} Space plays it again.`));
            return;
        }
        this._quiet();
        if (R.lost) R.lost();
        this.state = "KNOWN";
        this.prompt = `${[text, R.tell()].filter(Boolean).join(" ")} ${R.type === "time" || R.type === "cross" ? "Press Space to try it again" : R.type === "key" ? "Press Space to hear it and answer again" : "Press Space to hear it again, now that you know"}, or Enter to go on.`;
        this._render();
        this._speak(this.prompt);
        this._idle(() => this._speak("Press Enter to go on, or Space to hear it again."));
    },
    // Another try at a moving sound after a miss, as often as they like. The miss has been counted already.
    _again: function(j) {
        this._quiet();
        if (j.ok && KC.audio.playSound) KC.audio.playSound("success");
        if (j.ok && this.mode !== "finale") { this._round(`That's it. ${j.good}`); return; }
        if (!j.ok && KC.audio.playSound) KC.audio.playSound("wait");
        this.state = "KNOWN";
        this.prompt = j.ok ? `That's it. ${j.good} Press Enter to go on.` : `${j.say} Press Space to try it again, or Enter to go on.`;
        this._render();
        this._speak(this.prompt);
        this._idle(() => this._speak(j.ok ? "Press Enter to go on." : "Press Space to try it again, or Enter to go on."));
    },
    _goOn: function() {
        if (this.mode === "finale") { this._stageLost(); return; }
        this._round("");
    },
    // Once for each round: harder after two in a row, easier after a miss.
    _score: function(clean) {
        const R = this.cur;
        if (R.scored) return;
        R.scored = true;
        this.answered += 1;
        if (this.mode === "finale") return;
        const a = KC.away.data(), k = `${R.game}|${R.level}`, top = this._top(R.game, R.level);
        if (clean && (this.top === null || R.step > this.top)) this.top = R.step;
        if (clean) a.best[k] = Math.max(a.best[k] === undefined ? -1 : a.best[k], R.step);
        let next = R.step;
        if (this.mode === "workout") {
            const t = this.tally[R.game] = this.tally[R.game] || [0, 0];
            t[1] += 1; if (clean) t[0] += 1;
            next = R.step + (clean ? 1 : -1);
        } else {
            this.streak = clean ? this.streak + 1 : 0;
            if (!clean) next -= 1;
            else if ((this.data.fast || this.level >= this.data.fastFrom) && this.first === this.answered) { next += R.game === "crossing" && R.level === 8 ? 2 : 1; this.streak = 0; }      // no miss yet
            else if (this.streak >= 2) { next += 1; this.streak = 0; }
            this.step = Math.max(0, Math.min(top, next));
        }
        a.steps[k] = Math.max(0, Math.min(top, next));
    },

    /* ---------------- turning and walking ---------------- */

    _liveKey: function(k) {
        const R = this.cur;
        if (R.wait && R.wait() && k !== " " && k !== "Tab") { if (KC.audio.playSound) KC.audio.playSound("wait"); return; }
        if (k === "ArrowLeft") this._turn(-R.turn);
        else if (k === "ArrowRight") this._turn(R.turn);
        else if (k === "ArrowDown") this._turn(180);
        else if (k === "Tab") this._liveSay(`You are facing ${this._clock(R.h)}. You started at 12.${R.warm ? ` The mug is at ${R.warm()} degrees.` : ""}`);
        else if (k === " ") { if (R.space) R.space(); else this._liveSay(R.ask); }
        else if (k === "ArrowUp") { if (R.walk) R.walk(); else this._liveSay("You don't need to walk here. Turn to face it, then press Enter."); }
        else if (k === "Enter" && R.judge) { this.keys += 1; const j = R.judge(); if (j) this._judge(j); return; }      // the teapot is no answer
        else if (R.keys && R.keys[k] !== undefined) return;
        this._render();
    },
    // Turns in small pieces, so the sounds move around you and don't jump through you.
    _turn: function(deg) {
        const R = this.cur, n = Math.max(1, Math.round(Math.abs(deg) / 30));
        this.keys += 1;
        KC.ear.play("turn", { gain: 0.5, az: KC.ear.one ? 0 : deg === 180 ? 180 : deg > 0 ? 60 : -60 });
        R.h = (R.h + deg + 360) % 360;
        for (let i = 1; i <= n; i++) this._later((i - 1) * 45, () => { if (this.cur === R) R.move(KC.ear._wrap(R.h - deg * (1 - i / n))); }, true);
    },
    _clock: function(h) { const x = Math.round(h / 15) % 24, hr = Math.floor(x / 2) || 12; return x % 2 ? `half past ${hr}` : `${hr} o'clock`; },
    _rel: function(az) {
        az = KC.ear._wrap(az);
        const a = Math.abs(az), side = az < 0 ? "left" : "right";
        return a <= 20 ? "almost straight ahead" : a <= 70 ? `ahead of you, to the ${side}` : a <= 110 ? `to your ${side}` : a <= 160 ? `behind you, to the ${side}` : "right behind you";
    },
    // Hushes the room, reads, and brings the sound back. Any key brings it back sooner.
    _liveSay: function(text) {
        KC.ear.hush(true);
        this._render();
        this._speak(text);
        if (this.hushTimer) clearTimeout(this.hushTimer);
        this.hushTimer = this._later(900 + text.length * this.READ_MS, () => this._hush(), true);
    },
    _hush: function() { if (this.hushTimer) { clearTimeout(this.hushTimer); this.hushTimer = null; } KC.ear.hush(false); },
    // Nobody there: stop the sound and wait.
    _liveIdle: function() {
        if (this.liveTimer) clearTimeout(this.liveTimer);
        this.liveTimer = this._later(60000, () => {
            if (this.state !== "LIVE") return;
            this._quiet();
            this.state = "READY";
            this.listens = Math.max(0, this.listens - 1);
            this.prompt = "The sound is paused. Press Space to carry on where you were.";
            this._speak(this.prompt);
        }, true);
    },

    /* ---------------- The Quiet One: four stages ---------------- */

    STAGES: [["the crowd", 2], ["the signal", 2], ["the search", 1], ["the word", 1]],
    _stageRound: function() {
        const s = this.stage, [name, n] = this.STAGES[s];
        const step = Math.max(0, [1, 3, 5][this.level - 1] - this.stageMisses[s]);
        KC.ear.muffle = Math.min(1, [0.8, 0.5, 0.25][this.level - 1] + this.stageMisses[s] * 0.2);
        const R = this.stages[s].call(this, step);
        R.head = this.inStage === 0 ? `Stage ${s + 1} of 4, ${name}.` : `Stage ${s + 1}, round ${this.inStage + 1} of ${n}.`;
        R.game = "quiet"; R.level = this.level; R.step = step;
        if (R.type !== "live") R.tries = 1;
        return R;
    },
    _stageWon: function() {
        this.inStage += 1;
        if (this.inStage < this.STAGES[this.stage][1]) { this._round("Right."); return; }
        this.stage += 1; this.inStage = 0;
        const line = ["", "Snippy: That's it! That's somebody! Quick, it's moving!", "Amelia: It's stopped. It's somewhere close. Go and find it.", "Commander Keyboard: Is it there? Is it saying something? Listen, Cadet. Please."][this.stage] || "";
        this._round(`Right. ${this.stage < 4 ? `Stage ${this.stage} is done. ${line}` : ""}`.trim());
    },
    _stageLost: function() {
        this.stageMisses[this.stage] += 1;
        const again = this.inStage > 0;
        this.inStage = 0;
        this._round(again ? "Back to the start of this stage." : "Try this stage again.");
    },

    /* ---------------- the Workout ---------------- */

    // A game the player has opened, more often one that is still hard for them.
    _pick: function() {
        const a = KC.away.data(), lv = KC.away.settings().levels;
        const open = KC.away.ORDER.filter(g => g !== "quiet" && KC.away.gameOpen(g) && g !== this.lastPick)
            .map(g => { const level = g === "hold" && (lv[g] === 7 || lv[g] === 8) ? 6 : lv[g] || 1, step = a.steps[`${g}|${level}`] || 0; return { g, level, step, w: 1 + 2 * (1 - step / this._top(g, level)) }; });
        let r = Math.random() * open.reduce((n, o) => n + o.w, 0), o = open[open.length - 1];
        for (const x of open) { r -= x.w; if (r <= 0) { o = x; break; } }
        this.lastPick = o.g;
        return [o.g, o.level, o.step];
    },

    /* ---------------- the headphone check ---------------- */

    _phoneRound: function(side) {
        this.heard = this.heard && this.round ? this.heard : [];
        return { type: "key", need: ["warble"], keys: { ArrowLeft: "left", ArrowRight: "right", ArrowDown: "none" }, answer: side,
            prompt: "Press Left or Right Arrow for the side you heard it on, or Down Arrow if you can't tell.",
            ask: this.round === 0 ? "Put your headphones on, with the left side on your left ear. You will hear four sounds. After each one, press Left or Right Arrow for the side you heard it on, or Down Arrow if you can't tell." : "",
            play: () => { KC.ear.play("warble", { az: side === "left" ? -90 : 90 }); return 1; },
            report: (j) => { this.heard.push(j.given === "none" ? 0 : j.ok ? 1 : -1); } };
    },
    _phonesDone: function() {
        const good = this.heard.filter(x => x === 1).length, bad = this.heard.filter(x => x === -1).length, then = this.then, s = KC.away.settings();
        s.checked = good === 4;
        KC.core.saveProgress();
        if (good === 4 && then) { KC.core.announceWithNext("Your headphones are working."); then(); return; }
        const line = good === 4 ? "Your headphones are working, and they are the right way around."
            : bad === 4 ? "Your headphones are on backward. Turn them around, then do the Headphone check again."
            : "The two sides didn't come through clearly. If you are using speakers, put headphones on. If you are using headphones, Windows may be playing the same sound in both ears: look for Mono audio in Windows Settings, under Accessibility, Audio, and turn it off. If you hear on one side, set Listening to One Ear. It works just as well.";
        this._leave();
        KC.core.announceWithNext(line);
        KC.hub.awRow = good === 4 ? "start" : bad === 4 ? "phones" : "listen";
        KC.hub.enterAwaySetup(KC.hub.awGame, true);
        if (KC.els.statusBar) KC.els.statusBar.textContent = line;
    },

    /* ---------------- the Checkup ---------------- */

    _planCheckup: function() {
        const one = KC.ear.one, times = (n, x) => Array(n).fill(x);
        this.plan = times(8, "crowd").concat(one ? [] : times(10, "angle"), times(7, "speed"));
        this.total = this.plan.length;
        this.track = { crowd: { v: 2, log: [], big: true }, angle: { v: 40, log: [], run: 0, big: true }, speed: { v: 200, log: [] } };
        this.saidPart = null;
    },
    _checkRound: function() {
        const D = GAME_DATA.away, kind = this.plan.shift(), T = this.track[kind], fresh = this.saidPart !== kind;
        this.saidPart = kind;
        const parts = KC.ear.one ? 2 : 3;
        let R;
        if (kind === "crowd") {
            const w = this._deal("checkWords", D.checkWords), snr = T.v;
            R = { type: "word", answer: w, need: [`chk_w_${w}`, "babble"], prompt: "Type the word, or press Enter if you have no idea.",
                ask: fresh ? `Part 1 of ${parts}, a voice in a crowd. People are chatting, and then one clear voice says a word. Type it.` : "",
                head: fresh ? "Doctor Didja: Did you know that you can't fail this? You can't." : "Next.",
                play: () => this._mix([{ id: `chk_w_${w}`, az: 0, db: snr, wait: 0.9 }], [{ id: "babble", az: 0, loop: true }], 1.1),
                report: (j) => {
                    T.log.push(snr);
                    if (!j.ok) T.big = false;
                    T.v = snr + (j.ok ? (T.big ? -4 : -2) : 2);
                } };
        } else if (kind === "angle") {
            const deg = T.v, a = Math.random() * 30 - 15, side = Math.random() < 0.5 ? -1 : 1;
            R = { type: "key", need: ["warble"], answer: side, keys: { ArrowLeft: -1, ArrowRight: 1 }, prompt: "Which way did it move? Press Left or Right Arrow.",
                ask: fresh ? `Part 2 of ${parts}, direction. You hear a sound twice. Press Left or Right Arrow for the way it moved the second time. Guess if you aren't sure.` : "",
                head: fresh ? "Doctor Didja: Lovely ears. Both of them." : "Next.",
                play: () => { const t = KC.ear.now() + 0.1; KC.ear.play("warble", { az: a, at: t }); KC.ear.play("warble", { az: a + side * deg, at: t + 1.25 }); return 2.3; },
                report: (j) => {
                    T.log.push(deg);
                    if (!j.ok) { T.v = Math.min(80, deg * 1.5); T.run = 0; T.big = false; }
                    else if (++T.run >= (T.big ? 1 : 2)) { T.v = Math.max(1, deg * 0.62); T.run = 0; }
                } };
        } else {
            const i = this._dealIndex("checkSentences", D.checkSentences.length), s = D.checkSentences[i], wpm = T.v;
            R = Object.assign(this._speech(`chk_s_${i + 1}`, s, wpm), {
                ask: fresh ? `Part ${parts} of ${parts}, fast speech. Listen to a sentence, then answer one question with one word.` : "",
                head: fresh ? "Doctor Didja: Nearly done. This one gets quick." : "Next.",
                report: (j) => { T.log.push(j.ok ? wpm : -wpm); T.v = Math.max(120, Math.min(700, j.ok ? wpm * 1.28 : wpm / 1.18)); } });
        }
        return R;
    },
    _checkupDone: function() {
        const T = this.track, mean = a => a.reduce((x, y) => x + y, 0) / a.length;
        const now = { date: Date.now(), ear: KC.ear.one ? "one" : "both", crowd: Math.round(mean(T.crowd.log.slice(-4).concat(T.crowd.v)))};
        if (T.angle.log.length) now.angle = Math.max(1, Math.round(Math.exp(mean(T.angle.log.slice(-4).concat(T.angle.v).map(Math.log)))));
        const okay = T.speed.log.filter(x => x > 0);
        now.speed = Math.round((okay.length ? Math.max(...okay) : 0) / 5) * 5;
        const a = KC.away.data(), before = a.checkups.filter(c => c.ear === now.ear);
        a.checkups.push(now);
        if (a.checkups.length > 60) a.checkups.splice(1, 1);  // the first one stays, to compare with
        const crowd = c => c < 0 ? `a voice ${-c} decibels quieter than the crowd` : c === 0 ? "a voice as loud as the crowd" : `a voice ${c} decibels louder than the crowd`;
        const lines = [`Voice in a crowd: you followed ${crowd(now.crowd)}`];
        if (now.angle !== undefined) lines.push(`Direction: you heard a sound move by about ${now.angle} ${now.angle === 1 ? "degree" : "degrees"}`);
        const fast = n => n ? `${n} words a minute` : "no fast sentence";
        lines.push(`Fast speech: ${now.speed ? `you followed ${fast(now.speed)}` : "it got away from you today"}`);
        const f = before[0];
        if (f) {
            const day = new Date(f.date).toLocaleDateString("en-US", { month: "long", day: "numeric" });
            lines.push(`Your first Checkup, on ${day}: ${crowd(f.crowd)}${f.angle !== undefined ? `, ${f.angle} degrees` : ""}, ${fast(f.speed)}`);
            const l = before[before.length - 1];
            if (before.length > 1) lines.push(`Last time: ${crowd(l.crowd)}${l.angle !== undefined ? `, ${l.angle} degrees` : ""}, ${fast(l.speed)}`);
            lines.push("A small difference is normal from one day to the next. Look for a change that stays");
        } else lines.push("This is your starting point. Come back in a few weeks, and you'll see both");
        KC.economy.pay(Object.assign(this._info(), { result: "finished", noPay: true }));
        this._results(["The Checkup: finished"].concat(lines, "Doctor Didja: Did you know that was not a hearing test? It wasn't. But I enjoyed it."),
            `${lines.join(". ")}.`);
    },

    /* ---------------- the end of a run ---------------- */

    // All rounds done. A rescue comes first, then the report.
    _ended: function(before) {
        if (this.mode === "phones") { this._phonesDone(); return; }
        if (this._bonus()) { this._finish(before); return; }  // no rescue and no story end for knowing songs
        const a = KC.away.data();
        if (this.mode !== "workout") {
            a.runs[this.game] = (a.runs[this.game] || 0) + 1;
            let due = this.mode === "finale" || this.first >= this.need || a.runs[this.game] >= 3, told = a.rescued[this.game];
            const last = this.data.endLevel, end = `${this.game}_end`;
            if (last) {                                       // The Crossing and On Hold: any level counts, and the story ends on the last one
                if (due && !told) { a.rescued[this.game] = true; this.rescuedNow = true; KC.core.saveProgress(); }
                told = a.met[end] && KC.away.settings().scenes !== "always";
                const k = `${this.game}|${last}`;
                if (this.level === last) a.runs[k] = (a.runs[k] || 0) + 1;
                due = this.level === last && (this.first >= this.need || (a.runs[k] >= 3 && !a.met[end]));
            }
            if (due && !told) {
                if (last) { a.met[end] = true; this.endedNow = true; }
                else { a.rescued[this.game] = true; this.rescuedNow = true; }    // theirs, even if they leave during the story
                KC.core.saveProgress();
                const E = this.data.end;
                this.state = "ENDING";
                this.cur = null;
                this._clearTimers();
                this._clear();
                this.prompt = E.ask;
                this.story = E.text;
                this._render();
                const say = () => { this._speak([before, E.text, E.ask].filter(Boolean).join(" ")); this._idle(() => this._speak(E.ask), E.text.length); };
                if (E.clips) {
                    const ask = () => { this._speak(E.ask); this._idle(() => this._speak(E.ask)); };
                    this.telling = { done: ask };
                    if (before) this._speak(before);
                    this._later(before ? 1100 : 200, () => this._tell(E.clips, ask, say));
                }
                else if (E.clip) KC.ear.load(E.clip).then(b => { if (this.state !== "ENDING") return; KC.ear.play(b); this._later(b.duration * 1000 + 300, say); }, say);
                else if (this.ENDS[E.sfx]) { const b = KC.ear.synth(this.ENDS[E.sfx]); KC.ear.play(b, { gain: 0.6 }); this._later(Math.min(1.5, b.duration) * 1000 + 200, () => { KC.ear.stopAll(); say(); }); }
                else say();
                return;
            }
        }
        this._finish(before);
    },
    /* Recorded lines, one after the other, from around you. done: after the last one,
     * or as soon as a key is pressed. failed: they didn't load, so they are read. */
    _tell: function(ids, done, failed) {
        const cur = this.telling = { done };
        KC.ear.loadAll(ids).then(() => {
            if (this.telling !== cur || !this.isActive) return;
            const v = GAME_DATA.away.clips(), at = { van: 0, loud: 60, terra: -40, signal: 15, snippy: 35, junie: -45, jerry: -45, vger: 40, unit: 0, mug: 0, sale: 45, johnny: -15, holdee: 15 };
            let t = KC.ear.now() + 0.05;
            const T = (this.data.end || {}).ticks, span = {};
            ids.forEach(id => {
                const s = KC.ear.play(id, { az: at[(v[id] || {}).voice] || 0, at: t, flat: true });
                ["wait", "walk"].forEach(k => { if (T && T[k].includes(id)) span[k] = [span[k] ? span[k][0] : t, s.end]; });
                t = s.end + 0.35;
            });
            Object.keys(span).forEach(k => KC.ear.play(`aps_${k}`, { az: this.STREET.signal, gain: this.TICKS, at: span[k][0], loop: true, flat: true }).src.stop(span[k][1]));
            this._later((t - KC.ear.now()) * 1000, () => this._told());
        }, () => { if (this.telling === cur) { this.telling = null; failed(); } });
    },
    _told: function() {
        const c = this.telling;
        if (!c) return;
        this.telling = null;
        this._clearTimers();
        this._quiet();
        c.done();
    },
    ENDS: { honk: "truck", mug: "hum", bell: "bell", signal: "signal", tune: "musicbox", click: "switch", ping: "ping" },
    _endWord: function() {
        const E = this.data.end, typed = this.buffer;
        const after = E.afterTrapped && KC.part2.trapped() ? E.afterTrapped : E.after;   // v3.222.0
        if (!typed) { this._speak(E.ask); return; }
        this._clear();
        this._track(typed, E.word, E.also);
        if (!this._match(typed, E.word, E.also)) { this._render(); this._speak(`You typed ${typed}. ${E.hint}`); this._idle(() => this._speak(E.hint)); return; }
        this.state = "AFTER";
        this.story = after;
        this.prompt = `${after} Press Enter for your report.`;
        this._clearTimers();
        this._render();
        const snd = KC.ear.synth(this.game === "left" ? "honk" : "chimes");
        KC.ear.play(snd, { gain: 0.7 });
        if (E.afterClip) {                                   // one clip, or a list
            const read = () => { this._speak(this.prompt); this._idle(() => this._speak("Press Enter for your report."), after.length); };
            this._later(snd.duration * 1000 + 100, () => this._tell([].concat(E.afterClip), () => { this.prompt = `${E.afterSay} Press Enter for your report.`; read(); }, read));
            return;
        }
        this._later(snd.duration * 1000 + 100, () => { this._speak(this.prompt); this._idle(() => this._speak("Press Enter for your report."), after.length); });
    },

    // How much of the 15 for right answers: all of it from 7 in 10.
    _share: function() {
        if (this._bonus()) return 0;
        if (this.mode === "finale") return this.stageMisses.reduce((n, m) => n + Math.max(0.4, 1 - m * 0.2), 0) / 4;
        return Math.min(1, this.points / (0.7 * this.total));
    },
    _accuracy: function() {
        if (this._bonus()) return null;                       // not a score of how well they hear
        if (this.mode === "finale") return this.answered ? 100 * this.first / this.answered : null;
        return this.answered ? 100 * this.first / this.answered : null;
    },
    _info: function() {
        return { id: this.id, name: this.data.name, level: this.data.levels ? this.level : undefined, keys: 0, typed: this.keys, errors: 0,
            accuracy: this.mode === "checkup" ? null : this._accuracy(), wpm: null, awayShare: this._share(), bonus: this._speedPay(), bonusLabel: "speed", durationMs: Date.now() - this.startTime,
            noPay: this.mode === "checkup" || this.mode === "phones" };
    },
    _finish: function(before) {
        const A = KC.away, d = this.data;
        const pay = KC.economy.pay(Object.assign(this._info(), { result: this.stopped ? "failed" : this.rescuedNow ? "cleared" : "finished", firstClear: this.rescuedNow }));
        const title = `${d.name}${d.levels ? `, Level ${this.level}` : ""}`;
        const lines = [`${title}: ${this.stopped === "misses" ? "failed" : this.stopped ? "stopped for guessing" : "finished"}`];
        let score;
        if (this.mode === "finale") {
            const m = this.stageMisses.reduce((x, y) => x + y, 0);
            score = `All four stages done, with ${m === 0 ? "no misses" : m === 1 ? "one miss" : `${m} misses`}`;
        } else score = `${this.first} of ${this.stopped === "misses" ? this.answered : this.total} right on the first answer`;
        lines.push(score);
        let hard = "";
        if (this.mode === "mission" && this.top !== null) { hard = `Hardest round you got right: ${this.measure[this.game].call(this, this.top, this.level)}`; lines.push(hard); }
        let quick = "";
        if (this.quick !== null) {
            const q = KC.away.data().quick, k = `${this.game}|${this.level}|2`, old = q[k], sec = n => `${n.toFixed(1)} seconds`;
            if (old === undefined || this.quick < old) q[k] = this.quick;
            quick = `${this.level === 5 ? "Quickest pair" : "Quickest find"}: ${sec(this.quick)}${old === undefined ? "" : this.quick < old ? `, a new best. It was ${sec(old)}` : `. Your best is ${sec(old)}`}`;
            lines.push(quick);
            const p = this.pace;
            if (p && p.n) lines.push(`Average time for each pickup: ${sec(p.secs / p.n)}`);
        }
        if (this._bonus()) {
            const q = KC.away.data().quick, k = `hold|${this.level}|points`, old = q[k];
            if (old === undefined || this.show > old) q[k] = this.show;
            quick = `Show points: ${this.show} of 60${old === undefined ? "" : this.show > old ? `, a new best. It was ${old}` : `. Your best is ${old}`}`;
            lines.push(quick);
        }
        if (this.mode === "mission" && this.chase.n) {
            const c = this.chase, q = KC.away.data().quick, ear = KC.ear.one ? "one" : "both", k = `${this.game}|${this.level}|${ear}|ms`, old = q[k], mine = Math.round(c.sum / c.n), ms = x => `${Math.round(x).toLocaleString("en-US")} milliseconds`;
            if (old === undefined || mine < old) q[k] = mine;
            quick = `Average time: ${ms(mine)}${old === undefined ? "" : mine < old ? `, a new best. It was ${ms(old)}` : `. Your best is ${ms(old)}`}`;
            lines.push(quick);
            Object.keys(this.WAYS).filter(w => c.ways[w]).forEach(w => { const o = c.ways[w]; lines.push(`${this.WAYS[w]}: ${ms(o.sum / o.n)}, ${o.ok} of ${o.n} with no wrong key`); });
            if (c.mix) lines.push(`Ahead and behind mixed up: ${c.mix === 1 ? "once" : `${c.mix} times`}`);
        }
        if (this.mode === "workout") Object.keys(this.tally).forEach(g => lines.push(`${GAME_DATA.away.games[g].name}: ${this.tally[g][0]} of ${this.tally[g][1]}`));
        let news = "";
        if (this.rescuedNow) {
            const n = A.count(), who = d.who.charAt(0).toUpperCase() + d.who.slice(1);
            news = A.storyLeft(this.game) ? `That counts as a rescue, ${n} of ${A.ORDER.length}. The story goes on, and ${d.who} is set free on Level ${d.endLevel}.` : `${who} is free. ${n} of ${A.ORDER.length} rescued.`;
            const c = GAME_DATA.away.chapters.find(x => x.games.includes(this.game));
            if (c.n < 3 && c.games.every(g => A.rescued(g))) news += ` Chapter ${c.n + 1} is open.`;
            else if (this.game !== "quiet" && c.n === 3 && A.rescued("night") && A.rescued("mine")) news += " The Quiet One is open.";
            else if (n === 9) news += " That's everybody. The Workout and the Checkup are there whenever you like.";
            lines.push(news.replace(/\.$/, ""));
        } else if (this.stopped) {
            news = this.stopped === "misses" ? `${this.FAILS} rounds were missed, and that ends the run. Get ${this.need} right on the first answer to finish the level.${this.step > 0 ? " The next run starts easier." : ""}` : "Three rounds were lost to guessing, so this run doesn't count as finished.";
            lines.push(news.replace(/\.$/, ""));
        } else if (this.endedNow) {
            news = `${d.who.charAt(0).toUpperCase() + d.who.slice(1)} is free.`;
            lines.push(news.replace(/\.$/, ""));
        } else if (this.mode === "mission" && this.level === d.endLevel && A.storyLeft(this.game)) {
            const left = 3 - (A.data().runs[`${this.game}|${d.endLevel}`] || 0);
            news = `Get ${this.need} right on the first answer to set ${d.who} free, or finish ${left === 1 ? "one more run" : `${left} more runs`} of this level.`;
            lines.push(news.replace(/\.$/, ""));
        } else if (this.mode === "mission" && !A.rescued(this.game)) {
            const left = 3 - (A.data().runs[this.game] || 0);
            news = this._bonus() ? "" : `Get ${this.need} right on the first answer to rescue ${d.who}, or finish ${left === 1 ? "one more run" : `${left} more runs`}.`;
            if (news) lines.push(news.replace(/\.$/, ""));
        }
        if (this._bonus()) { news = this._bonusNews(); lines.push(news.replace(/\.$/, "")); }
        lines.push(pay.line);
        this._results(lines, [before, `${title}. ${score}.`, hard ? `${hard}.` : "", quick ? `${quick}.` : "", news, pay.line].filter(Boolean).join(" "));
    },
    _results: function(lines, spoken) {
        this._clearTimers();
        this._quiet();
        this._clear();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(false);
        this.state = "COMPLETE";
        KC.core.saveProgress();
        this.resultLines = lines.concat(KC.RESULTS_EXIT_LINE);
        this.resultIndex = 0;
        this._renderResults();
        this._say(`${spoken} Press Enter to go back to the ${this.data.name.replace(/^The /, "")} setup screen, Escape to return to the Hub, or Down Arrow to review the report.`);
    },
    _renderResults: function() {
        KC.els.displayText.textContent = `${this.resultLines.map((l, i) => (i === this.resultIndex ? "> " : "  ") + l).join("\n")}\n\n[Up/Down: Review Report]`;
    },
    _review: function(dir) {
        const n = this.resultLines.length;
        this.resultIndex = Math.max(0, Math.min(n - 1, this.resultIndex + dir));
        this._renderResults();
        this._say(`${this.resultLines[this.resultIndex].replace(/\.$/, "")}, ${this.resultIndex + 1} of ${n}`);
    },

    /* ---------------- pausing and leaving ---------------- */

    _pause: function() {
        if (this.telling && this.state === "ENDING") this.prompt = `${this.story} ${this.data.end.ask}`;     // read when they come back
        this.telling = null;
        this._clearTimers();
        this._quiet();
    },
    _resume: function() {
        if (this.won) { this._render(); this._later(1200, () => { if (this.won) this.won(); }); return; }
        if (["LOADING", "PLAYING", "LIVE"].includes(this.state)) {
            const known = this.state !== "LIVE" && this.known;
            this.state = known ? "KNOWN" : "READY";
            if (!known) { this.listens = Math.max(0, this.listens - 1); this.prompt = `${this.cur.ask || this.cur.prompt} Press Space.`; }
        }
        this._render();
        this._later(1200, () => {
            const R = this.cur;
            this._speak(this.state === "ANSWER" ? `${R.prompt} Space plays it again.` : this.prompt || "");
            this._idle(() => this._speak(this.state === "ANSWER" ? R.prompt : this.prompt));
        });
    },
    stop: function() {
        this.telling = this.won = null;
        this._clearTimers();
        this._quiet();
        this.isActive = false;
        this.state = "IDLE";
        this.cur = null;
        this.buffer = "";
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
    },
    _quiet: function() {
        if (this.voice) { this.voice.onended = this.voice.onerror = null; this.voice.pause(); this.voice = null; }
        if (this.hushTimer) { clearTimeout(this.hushTimer); this.hushTimer = null; }
        if (this.liveTimer) { clearTimeout(this.liveTimer); this.liveTimer = null; }
        if (KC.ear.out) KC.ear.stopAll();
    },
    _leave: function() {
        this.stop();
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(false);
        KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();          // S6
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush)           KC.input.flush();
    },
    exitToHub: function() { this._leave(); KC.hub.enterHub(); },
    endMission: function() { this.exitToHub(); },
    replayFromResults: function() { this._leave(); KC.hub.enterAwaySetup(KC.hub.awGame, true); },

    /* ---------------- helpers ---------------- */

    _shuffle: function(list) {
        const a = list.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
    },
    // The full instructions: in the first two rounds, and always in the Workout.
    _new: function() { return this.round < 2 || this.mode === "workout"; },
    _any: function(list) { return list[Math.floor(Math.random() * list.length)]; },
    // One from a shuffled bag; no repeats until the bag is empty.
    _deal: function(name, list) {
        if (!this.bags[name] || !this.bags[name].length) this.bags[name] = this._shuffle(list);
        return this.bags[name].pop();
    },
    // A coin that can't run away: in every ten, 4 to 6 are heads, and never more than three alike in a row.
    // With an ordinary coin, Brian once had ten of ten the same in On Hold.
    _fair: function(name) {
        if (!this.bags[name] || !this.bags[name].length) {
            const n = 4 + Math.floor(Math.random() * 3);
            let l;
            do l = this._shuffle(Array.from({ length: 10 }, (x, i) => i < n)); while (/(.)\1{3}/.test(l.map(x => x ? 1 : 0).join("")));
            this.bags[name] = l;
        }
        return this.bags[name].pop();
    },
    _dealIndex: function(name, n) { return this._deal(name, Array.from({ length: n }, (x, i) => i)); },

    _later: function(ms, fn, live) {
        const id = setTimeout(() => {
            if (!this.isActive || this.state === "COMPLETE" || KC.state.status !== "ACTIVE_TYPING") return;    // S2
            fn();
        }, ms);
        if (!live) this.timers.push(id);
        else (this.liveTimers = this.liveTimers || []).push(id);
        return id;
    },
    _clearTimers: function(keepLive) {
        this.timers.forEach(clearTimeout); this.timers = [];
        if (keepLive) return;
        (this.liveTimers || []).forEach(clearTimeout); this.liveTimers = [];
    },
    // Says something after a long silence, and again after another.
    _idle: function(fn, letters) {
        const wait = this.IDLE_MS + (letters === undefined ? (this.prompt || "").length : letters) * this.READ_MS;
        this._later(wait, () => { fn(); this._idle(fn, 100); });
    },
    _say: function(text) { KC.mission.comms._say(text); },
    _speak: function(text) { if (text) this._say(text); },

    _render: function() {
        const R = this.cur, d = this.data, st = this.state;
        const head = `${d.name.toUpperCase()}${d.levels ? ` — LEVEL ${this.level}` : ""}`;
        const count = this.mode === "finale" ? `Stage ${Math.min(4, this.stage + 1)} of 4` : R && R.type === "meet" ? "Before the first round" : `Round ${this.round} of ${this.total}`;
        let body, foot;
        if (st === "ENDING") { body = `${this.story.replace(/ ([A-Z][\w'-]*(?: [A-Z]?[\w'-]+){0,2}: )/g, "\n$1")}\n\n${this.prompt}\n\n> ${this.buffer}_`; foot = "Type one word, Enter to send, Space to repeat"; }
        else if (st === "AFTER") { body = this.story; foot = "Enter: your report | Space: repeat"; }
        else if (!R) return;
        else if (st === "READY") { body = this.prompt; foot = `${R.press ? "A number: your bid" : "Space: listen"} | Escape: leave`; }
        else if (st === "KNOWN") { body = this.prompt; foot = "Enter: go on | Space: hear it again"; }
        else if (st === "LIVE") { body = `${R.ask}\n\nYou are facing ${this._clock(R.h)}.${R.warm ? `\nThe mug is at ${R.warm()} degrees.` : ""}`; foot = `Left/Right: turn | Down: turn around${R.walk ? " | Up: walk" : ""} | ${R.space ? "Space: listen | " : ""}${R.judge ? "Enter: that's it | " : ""}Tab: which way you face`; }
        else if (R.type === "menu") { body = `${st === "PLAYING" || st === "LOADING" ? "Listen..." : R.prompt}\n\n${R.items.map((x, i) => `${i === R.at ? "> " : "  "}${x}`).join("\n")}`; foot = "Up/Down: titles | Enter: choose | Space: hear it again"; }
        else if (R.type === "word") { body = `${st === "PLAYING" ? "Listen..." : R.prompt}\n\n> ${this.buffer}_`; foot = "Type one word, Enter to send, Space to hear it again, Slash to spell what you typed"; }
        else { body = st === "PLAYING" || st === "LOADING" ? `Listen...${R.type === "time" ? "\n\nPress Up Arrow when it is right in front of you." : R.key ? `\n\n${R.prompt}` : ""}` : R.prompt; foot = "Space: hear it again | Escape: leave"; }
        KC.els.displayText.textContent = `${head}\n${st === "ENDING" || st === "AFTER" ? "" : count}\n\n${body}\n\n[${foot}]`;
    },

    /* ---------------- playing several voices ---------------- */

    /* voices and crowd: [{ id, az, db, wait, loop }]. db: how loud against one of
     * the crowd. The total always stays the same: a hard round is a quieter voice,
     * never a louder crowd. share: how many of them sound at once, 1 for all.
     * Returns the seconds it lasts. */
    _mix: function(voices, crowd, tail, share) {
        const E = KC.ear, t = E.now() + 0.08, all = voices.concat(crowd).map(v => Object.assign({ g: Math.pow(10, (v.db || 0) / 20) }, v));
        const k = 1 / Math.sqrt(all.reduce((n, v) => n + v.g * v.g, 0) * (share || 1));
        let end = 0;
        this.playing = all.map(v => {
            const s = E.play(v.id, { az: v.az || 0, d: 1, gain: v.g * k * 1.1, at: t + (v.wait || 0), loop: v.loop, flat: true });
            if (!v.loop) end = Math.max(end, s.end - t);
            return s;
        });
        return end + (tail || 0.1);
    },
    // Fast speech, with a normal pitch: an audio element can do that and Web Audio can't.
    // around(secs), if given, starts the noises, and returns how long the voice waits, in seconds.
    _speech: function(id, item, wpm, around) {
        const words = item[0].split(/\s+/).length;
        const play = around => new Promise((ok, no) => {
            const a = this.voice = new Audio(`${KC.ear.DIR}${id}.mp3`), go = () => { if (this.voice === a) a.play().catch(no); };
            a.preservesPitch = true;
            a.onended = () => { this.voice = null; KC.ear.live.forEach(s => s.setGain(0, 0.04)); ok(); };
            a.onerror = no;
            a.onloadedmetadata = () => {
                a.onloadedmetadata = null;
                a.playbackRate = Math.max(0.5, Math.min(8, wpm / (words / a.duration * 60)));
                if (around) this._later(around(a.duration / a.playbackRate) * 1000, go); else go();
            };
        });
        return { type: "word", answer: item[2], also: item[3], prompt: item[1], ask: "", need: [], after: true,
            hint: () => `It starts with ${item[2][0].toUpperCase()}. ${item[1]}`, tell: () => `The answer was ${item[2]}. ${item[1]}`,
            play: () => play(around), show: () => play() };
    }
};

/* =========================================================================
 *  MEETING THE VOICE: before the first round. Knowing a voice makes it easier
 *  to follow in a crowd.
 * ========================================================================= */
KC.mission.away.meet = {
    left: function() {
        const id = this.level > 3 ? "van_copy" : "van_meet";
        return { ask: this.level > 3 ? "First, S2Van has something to tell you." : "First, meet S2Van on his own.", need: [id], play: () => this._mix([{ id, az: -60 }], []) };
    },
    // The first time, the crew arrives in a little scene. After that, only their names.
    order: function() {
        const D = GAME_DATA.away, a = KC.away.data(), who = Object.keys(D.crew), at = k => this.SPOTS[who.indexOf(k)] || 0;
        const names = who.map(k => [`order_${k}_meet`, at(k)]), len = id => KC.ear.buffers[id].duration;
        const line = (list, t) => list.reduce((t, [id, az]) => { this._mix([{ id, az, wait: t }], []); return t + len(id) + 0.35; }, t);
        if (this.level > 3) {                                // Unit 42 explains, the first time, and then the names
            const id = `order_level_${this.level}`, fresh = !a.met[id];
            return { ask: fresh ? "First, Unit 42 has something to tell you. Enter skips it once it starts." : "First, everybody says who they are, from left to right.", skip: fresh,
                need: names.map(n => n[0]).concat(fresh ? id : []), play: () => line((fresh ? [[id, 0]] : []).concat(names), 0),
                spent: () => { if (fresh) { a.met[id] = true; KC.core.saveProgress(); } } };
        }
        if (a.met.order === 2) return { ask: "First, everybody says who they are, from left to right.", need: names.map(n => n[0]), play: () => line(names, 0) };
        const scene = D.orderScene.map((s, i) => [`order_open_${i + 1}`, at(s[0])]), foods = this._shuffle(D.menu);
        const all = who.map((k, i) => ({ id: `order_${k}_${foods[i]}`, az: at(k) }));
        return { ask: "First, the crew arrives at the drive-through. Enter skips the scene once it starts.", skip: true,
            need: ["order_truck"].concat(scene.map(s => s[0]), all.map(v => v.id)),
            spent: () => { a.met.order = 2;   /* 2: once more, since the pauses were added */ KC.core.saveProgress(); },
            play: () => {
                this._mix([{ id: "order_truck", az: -20 }], []);
                const t = line(scene.slice(0, 7), 3.4);
                this._mix(all.map((v, i) => Object.assign({ wait: t + i * 0.08 }, v)), []);
                return line(scene.slice(7), t + Math.max(...all.map(v => len(v.id))) + 0.9);
            } };
    },
    mine: function() {
        if (this.level !== 3) return null;
        return { ask: "First, hear all three walls: rock, then metal, then ice.", need: ["ping", "rock", "metal", "ice", "plain"],
            play: () => { const t = KC.ear.now() + 0.1; ["rock", "metal", "ice"].forEach((m, i) => this._pingWall(m, 0, t + i * 1.9)); return 5.6; } };
    },
    crossing: function() {                                   // Busy Street: know the four by ear first
        if (this.level > 7) return { skip: true, need: ["mini_roll", "mini_bonk", "mini_yay"],
            ask: "Please remember, this is a pretend street. Real traffic has no pattern like this, so never cross a real street this way. First, meet Mini TerraByte. You hear him roll, then get bonked, then cheer on the other side. Enter skips it once it starts.",
            play: () => { const t = KC.ear.now() + 0.1; ["mini_roll", "mini_bonk", "mini_yay"].forEach((id, i) => KC.ear.play(id, { az: 0, d: 1, at: t + i * 1.9, flat: true })); return 5.6; } };
        const fly = KC.ear.one ? ["closer", "away"] : ["left", "right", "ahead", "behind"], ship = this.level === 6 || this.level === 7;
        if (ship || (this.level === 5 && KC.ear.one)) return { skip: true, need: [ship ? this.CROSS.ship : "cross_car"],
            ask: `First, ${ship ? "the ship" : "a car"} ${KC.ear.one ? "comes closer, and then goes away" : "flies left, then right, then ahead, then behind you"}. Enter skips it once it starts.`,
            play: () => {
                fly.forEach((dir, i) => { const t = KC.ear.now() + 0.1 + i * 2.9, s = KC.ear.fly(ship ? this.CROSS.ship : "cross_car", { dir, hold: 0.8, at: t, gain: ship ? 1.1 : 1.5, street: !ship }); s.src.stop(t + 2.6); this._later((t + 2.4 - KC.ear.now()) * 1000, () => s.stop()); });
                return fly.length * 2.9;
            } };
        if (this.level !== 4) return null;
        const ids = Object.keys(this.VEHICLES).map(k => `cross_${k}`);
        return { ask: "First, all four drive past you, one at a time, in this order: car, truck, streetcar, bicycle. Enter skips them once they start.", skip: true, need: ids,
            play: () => { const t = KC.ear.now() + 0.1; ids.forEach((id, i) => KC.ear.drive(id, { at: t + i * 2.8, from: -7.5, to: 7.5, depth: 2.5, secs: 2.5, gain: 1.5 })); return 11; } };
    },
    quiet: () => ({ ask: "First, the voice on its own, as loud as we can make it. This is who you are listening for.", need: ["call_meet"], play: function() { return KC.mission.away._mix([{ id: "call_meet", az: 0 }], []); } })
};

/* =========================================================================
 *  THE ROUNDS
 * ========================================================================= */
Object.assign(KC.mission.away, {
    SPOTS: [-75, -38, 0, 38, 75],     // Jerry, Junie, Deiter, Amelia, V-Ger

    LEFT: { snr: [4, 1, -2, -5, -8, -11, -14, -17], sep: [90, 60, 45, 32, 24, 17, 12, 8], snr3: [2, 0, -2, -4, -6, -8, -10, -12], one: [3, 0, -3, -5, -7, -9, -11, -13],
        // Levels 4 and 5. swaps: how often they trade places; near: where they finish, to each side;
        // gap: how far apart the two openings are (1: one after the other); snr5: S2Van against each other voice;
        // far: One Ear, how much quieter the recording is.
        swaps: [1, 1, 1, 2, 2, 2, 3, 3], near: [45, 38, 32, 27, 22, 18, 14, 11], gap: [1, 1, 0.7, 0.5, 0.35, 0.2, 0, 0], snr5: [4, 3, 2, 1, 0, -1, -2, -3], far: [12, 10, 8, 7, 6, 5, 4, 3] },
    ORDERS: { n: [1, 2, 3], more: [[2, 2, 2, 3, 3, 3, 4, 4], [1, 1, 2, 2, 3, 3, 4, 4]], snr: [[3, 0, -3, -6, -8, -10, -12, -14], [6, 3, 0, -2, -4, -6, -8, -10], [6, 4, 2, 0, -2, -3, -5, -6], [6, 4, 2, 0, -2, -3, -4, -6], [6, 5, 3, 2, 0, -1, -3, -5]], squeeze: [1, 0.85, 0.7, 0.58, 0.48, 0.4, 0.33, 0.27] },
    CROSS: { arc: [70, 50, 35, 25, 18, 13, 9, 6], near: [4, 3, 2.4, 2, 1.7, 1.5, 1.35, 1.25], tol: [0.5, 0.42, 0.36, 0.31, 0.27, 0.23, 0.2, 0.17], gap: [0.5, 0.7, 0.9, 1.1, 1.3, 1.5, 1.8, 2.1],
        others: [1, 1, 2, 2, 2, 3, 3, 3], apart: [1.6, 1.4, 1.2, 1, 0.85, 0.72, 0.6, 0.5], db: [4, 3, 2, 1, 0, -1, -2, -3],
        goal: { 5: [1500, 1250, 1050, 900, 780, 680, 600, 520], 6: [2000, 1650, 1400, 1200, 1050, 920, 800, 700], 7: [2200, 1850, 1600, 1400, 1250, 1100, 980, 880] }, dull: [1, 1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4], ship: "ship_2",
        // Level 8: how many vehicles, how many false gaps, the seconds you have to start across, the seconds between them, how soon you hear them, and how fast they go.
        // A false gap stays silent for 2.05 - warn seconds. From step 3 on that is as long as `open`, so waiting for a long silence doesn't help.
        cars: [2, 3, 3, 4, 4, 5, 5, 6, 6, 6, 7, 7], holes: [0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3], open: [1.7, 1.4, 1.1, 1, 0.95, 0.9, 0.85, 0.8, 0.72, 0.65, 0.58, 0.5], beat: [1.05, 1, 0.95, 0.92, 0.9, 0.86, 0.82, 0.78, 0.74, 0.7, 0.66, 0.62],
        warn: [2.4, 2.1, 0.95, 0.95, 0.95, 0.94, 0.92, 0.9, 0.88, 0.86, 0.83, 0.8], speed: [6, 7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5],
        // Level 9: the short pattern, and how many times it goes around in the long one
        two: { cars: [3, 3, 4, 4, 4, 3, 3, 4], turns: [2, 2, 2, 2, 2, 3, 3, 3], beat: [1.3, 1.25, 1.2, 1.1, 1.05, 1.05, 1, 0.95], open: [1.6, 1.4, 1.2, 1.05, 0.9, 0.85, 0.7, 0.6], warn: [1.1, 1.05, 1, 0.95, 0.9, 0.9, 0.85, 0.8] } },
    HOLD: { semi: [4, 3, 2, 1.5, 1, 0.7, 0.5, 0.35], late: [0.2, 0.16, 0.13, 0.1, 0.08, 0.06, 0.05, 0.04] },
    NIGHT: { 1: [120, 100, 85, 70, 60, 52, 46, 40], 2: [90, 75, 62, 52, 45, 40, 35, 30], 3: [110, 95, 82, 70, 60, 52, 46, 40], near: [4, 3, 2.5, 2.1, 1.8, 1.6, 1.45, 1.3] },
    MINE: { diff: [0.45, 0.35, 0.26, 0.19, 0.14, 0.1, 0.075, 0.055], open: [1.0, 0.8, 0.65, 0.52, 0.43, 0.36, 0.31, 0.27], blur: [0, 0.2, 0.35, 0.47, 0.57, 0.66, 0.73, 0.79] },

    _last: function(sentence) { return sentence.toLowerCase().replace(/[^a-z ]/g, "").split(" ").pop(); },
    _db: function(n) { return n < 0 ? `${-n} decibels quieter than` : n === 0 ? "as loud as" : `${n} decibels louder than`; }
});

/* The Left Turn, Levels 4 and 5. Everybody says what he is and then two sentences,
 * and everybody finishes together. The bus and the vans have the same voice, so after
 * the opening the only way to keep the bus is to follow him as he moves. */
KC.mission.away._rushHour = function(S) {
    const D = GAME_DATA.away, T = this.LEFT, one = KC.ear.one, s = S.step, five = S.level === 5, V = D.vanLines, L = D.loudLines;
    const bus = [this._dealIndex("vanLines", V.length), this._dealIndex("vanLines", V.length)], used = bus.slice();
    if (bus[0] === bus[1]) bus[1] = used[1] = (bus[0] + 1) % V.length;      // only when the bag is refilled
    // The others' sentences are about as long as his, so everybody talks the whole time.
    const like = (list, i, not) => {
        const pick = this._any(list.map((x, j) => [Math.abs(x.length - V[i].length), j]).filter(x => !not.includes(x[1])).sort((a, b) => a[0] - b[0]).slice(0, 8))[1];
        not.push(pick);
        return pick;
    };
    const vans = Array.from({ length: five && s >= 5 ? 2 : 1 }, () => bus.map(i => like(V, i, used))), usedLoud = [];
    const van = l => l.map(i => `van_s_${i + 1}`), last = i => this._last(V[i]), answer = last(bus[1]);
    const who = [{ open: "van_bus", ids: van(bus), db: five && !one ? T.snr5[s] : 0 }].concat(vans.map(l => ({ open: "van_van", ids: van(l), db: one ? -T.far[s] : 0 })));
    const loud = five ? bus.map(i => like(L, i, usedLoud)) : [];
    if (five) who.push({ ids: loud.map(i => `loud_s_${i + 1}`), db: one ? 3 - T.far[s] : 0 });
    const copies = vans.reduce((l, v) => l.concat(v), []).map(last), hers = loud.map(i => this._last(L[i])), first = last(bus[0]), n = who.length;
    const order = this._shuffle(who.filter(w => w.open)), BREATH = 0.25;
    // Where each of them is: before the first trade, and after each one.
    const swaps = one ? 0 : T.swaps[s], spots = Array.from({ length: n }, (x, i) => -1 + 2 * i / (n - 1)), places = [this._shuffle(spots)];
    for (let k = 1; k <= swaps; k++) {
        let next;
        do next = this._shuffle(spots); while (next[0] === places[k - 1][0]);           // the bus always moves
        places.push(next);
    }
    const az = (i, k) => swaps ? places[k][i] * (90 + (T.near[s] - 90) * k / swaps) : 0;
    return { type: "word", answer, others: copies.concat(hers, first), need: who.reduce((l, w) => l.concat(w.open || [], w.ids), []),
        ask: this._new() ? "Follow the one who says he is a bus. He says two sentences. Type his very last word." : "Follow the bus.",
        prompt: "Type the very last word the bus said.",
        wrong: (w) => this._match(w, first) ? "That was the end of his first sentence." : copies.some(o => this._match(w, o)) ? "That was the recording." : hers.some(o => this._match(w, o)) ? "That was the loudspeaker." : "",
        hint: () => `It starts with ${answer[0].toUpperCase()}, and has ${answer.length} letters.`,
        tell: () => `The bus said ${answer}, spelled ${this._spell(answer)}.`,
        play: () => {
            const len = id => KC.ear.buffers[id].duration, clips = [], talks = w => len(w.ids[0]) + BREATH + len(w.ids[1]);
            let t = 0;
            order.forEach(w => { w.at = t; t += (len(w.open) + 0.15) * T.gap[s]; });
            const end = Math.max(...order.map(w => w.at + len(w.open))) + 0.2 + Math.max(...who.map(talks));
            who.forEach((w, i) => {
                if (w.open) clips.push({ i, id: w.open, wait: w.at, db: w.db });
                clips.push({ i, id: w.ids[0], wait: end - talks(w), db: w.db }, { i, id: w.ids[1], wait: end - len(w.ids[1]), db: w.db });
            });
            const secs = this._mix(clips.map(c => Object.assign({ az: az(c.i, 0) }, c)), [], 0, n / clips.length), now = this.playing;
            // The trades are over about two thirds of the way through what he says.
            const his = talks(who[0]), each = 0.6 * his / Math.max(1, swaps), slide = Math.min(0.7, each * 0.8);
            for (let k = 1; k <= swaps; k++) for (let j = 1; j <= 14; j++) {
                this._later((end - his * 0.92 + each * (k - 1) + slide * j / 14) * 1000, () => {
                    clips.forEach((c, m) => { if (!now[m].dead) now[m].place(az(c.i, k - 1) + (az(c.i, k) - az(c.i, k - 1)) * j / 14); });
                }, true);
            }
            return secs;
        } };
};

KC.mission.away.make = {

    left: function(S) {
        const D = GAME_DATA.away, T = this.LEFT, one = KC.ear.one, L = S.level;
        if (L > 3) return this._rushHour(S);
        let id, loud, answer, other, snr, sep;
        if (L === 1) {
            answer = this._deal("van", D.vanWords); other = this._deal("loud", D.loudWords);
            id = `van_w_${answer}`; loud = `loud_w_${other}`; snr = T.snr[S.step]; sep = 80;
        } else {
            const i = this._dealIndex("vanLines", D.vanLines.length), j = this._dealIndex("loudLines", D.loudLines.length);
            answer = this._last(D.vanLines[i]); other = this._last(D.loudLines[j]);
            id = `van_s_${i + 1}`; loud = `loud_s_${j + 1}`; snr = one ? T.one[S.step] : T.snr3[S.step]; sep = T.sep[S.step];
        }
        const side = L === 1 ? -1 : this._any([-1, 1]), what = L === 1 ? "word" : "last word";
        const where = one ? "" : L === 3 ? `S2Van starts on your ${side < 0 ? "left" : "right"}, and they trade places.` : `S2Van is on your ${side < 0 ? "left" : "right"}.`;
        return { type: "word", answer, others: [other], need: [id, loud],
            ask: this._new() ? `${where} Type ${L === 1 ? "his word" : "the last word he says"}.`.trim() : where || `Type his ${what}.`,
            prompt: `Type S2Van's ${what}.`,
            wrong: (w) => this._match(w, other) ? "That was the loudspeaker." : "",
            hint: () => `It starts with ${answer[0].toUpperCase()}, and has ${answer.length} letters.`,
            tell: () => `S2Van said ${answer}, spelled ${this._spell(answer)}.`,
            play: () => {
                // They finish together, so his last word is never on its own.
                const B = KC.ear.buffers, x = B[id].duration, y = B[loud].duration, all = Math.max(x, y);
                const t = this._mix([{ id, az: side * sep, db: snr, wait: all - x }], [{ id: loud, az: -side * sep, wait: all - y }]);
                if (L === 3 && !one) {
                    const [a, b] = this.playing, half = (all - Math.min(x, y) * 0.6) * 1000;      // both slide across
                    for (let i = 1; i <= 10; i++) this._later(half + i * 60, () => { const x = side * sep * (1 - i / 5); a.place(x); b.place(-x); }, true);
                }
                return t;
            } };
    },

    order: function(S) {
        const D = GAME_DATA.away, T = this.ORDERS, L = S.level, who = Object.keys(D.crew);
        const target = this._deal("who", who), n = L > 3 ? T.more[L - 4][S.step] : T.n[L - 1] + (L > 1 && S.step >= 3 ? 1 : 0);
        const people = [target].concat(this._shuffle(who.filter(k => k !== target)).slice(0, n));
        // What everybody asks for, in order. Only Level 4 has more than one each. Nobody else ever asks for the answer.
        const turns = people.map(() => L !== 4 ? 1 : Math.random() < 0.3 ? 1 : S.step >= 4 && Math.random() < 0.5 ? 3 : 2);
        const [answer, ...rest] = this._shuffle(D.menu);
        let f = 0;
        const foods = turns.map((t, i) => Array.from({ length: t }, (x, q) => i === 0 && q === t - 1 ? answer : rest[f++ % rest.length]));
        const squeeze = L === 3 ? T.squeeze[S.step] : 1;
        const spots = L === 5 ? this._shuffle(this.SPOTS) : people.map(k => this.SPOTS[who.indexOf(k)] * squeeze);
        const name = D.crew[target].name, db = T.snr[L - 1][S.step];
        const said = people.map((k, i) => foods[i].map((x, q) => `${L === 5 ? "say" : "order"}_${k}_${q ? "change_" : ""}${x}`));
        const need = [].concat(...said), kitchen = L > 1 && L < 5;
        const play = () => {
            // Everybody finishes together, so nobody's food is left in the clear (Brian).
            const len = id => KC.ear.buffers[id].duration, gap = 0.15, long = said.map(s => s.reduce((t, id) => t + len(id) + gap, -gap)), end = Math.max(...long), v = [];
            said.forEach((s, i) => { let t = end - long[i]; s.forEach(id => { v.push({ id, az: spots[i], db: i ? 0 : db, wait: t }); t += len(id) + gap; }); });
            // Each person counts once for the loudness, however many times they change their mind.
            const p = x => Math.pow(10, x / 10), noise = kitchen ? p(-9) : 0, all = v.reduce((t, x) => t + p(x.db), noise), once = p(db) + people.length - 1 + noise;
            return this._mix(v, kitchen ? [{ id: "kitchen", db: -9, loop: true }] : [], 0, once / all);
        };
        return { type: "word", answer, others: [].concat(...foods).filter(x => x !== answer), need: need.concat(kitchen ? "kitchen" : []),
            ask: `${name}'s order.`, prompt: L === 4 ? `What did ${name} want in the end? Type one word.` : `What did ${name} ask for? Type one word.`,
            wrong: (w) => {
                if (foods[0].slice(0, -1).some(x => this._match(w, x))) return `${name} said that first, and then changed it.`;
                const i = foods.findIndex((x, i) => i > 0 && x.some(y => this._match(w, y)));
                return i > 0 ? `That was ${D.crew[people[i]].name}.` : "";
            },
            hint: () => `It starts with ${answer[0].toUpperCase()}, and has ${answer.length} letters.`,
            tell: () => turns[0] > 1 ? `${name} asked for the ${foods[0].slice(0, -1).join(", then the ")}, and then wanted the ${answer}.` : `${name} asked for the ${answer}.`,
            play };
    },

    fine: function(S) {
        const D = GAME_DATA.away, a = KC.away.data();
        let left = D.fine.map((f, i) => i).filter(i => !a.seen.includes(i));
        if (!left.length) { a.seen = a.seen.slice(-10); left = D.fine.map((f, i) => i).filter(i => !a.seen.includes(i)); }
        const i = this._any(left), L = S.level, wpm = this._wpm(S.step, L), item = D.fine[i];
        a.seen.push(i);
        let line = -1;
        if (L === 5) {                                       // never a line with the answer in it
            const ok = D.saleLines.map((s, n) => n).filter(n => !this._words(D.saleLines[n]).some(w => w === item[2] || item[3].includes(w)) && n !== this.lastSale);
            line = this.lastSale = this._any(ok);
        }
        const R = this._speech(`fine_${i + 1}`, item, wpm, L > 3 ? secs => this._break(secs, S.step, line) : null);
        if (L > 3) R.need = this.BREAK.ids.concat(line < 0 ? [] : [`sale_${line + 1}`]);
        if (line >= 0) {
            R.others = this._words(D.saleLines[line]);
            R.wrong = typed => R.others.includes(typed) ? "That was Steve." : "";
        }
        R.ask = !this._new() ? `${wpm} words a minute.` : L < 4 ? `${wpm} words a minute. Listen, and then you get a question.`
            : `${wpm} words a minute. Follow Terry, the fast voice, not ${L === 5 ? "Steve or the noises" : "the noises"}. Then you get a question.`;
        return R;
    },
    crossing: function(S) {
        const T = this.CROSS, E = KC.ear, L = S.level, kind = this._deal("cars", ["car", "truck", "tram", "bike"]), id = `cross_${kind}`;
        const what = { car: "A car", truck: "A truck", tram: "A streetcar", bike: "A bicycle" }[kind];
        if (L === 4) return this._busy(kind, S.step);
        if (L > 7) return this._street(S);
        if (L > 4) return this._chase(S);
        if (L === 1 && E.one) {
            const k = T.near[S.step], far = 4 * k, coming = this._fair("coming"), d = 4;
            // A straight line past the listener, cut off before it passes.
            const a = Math.sqrt(Math.max(0, far * far - 9)), b = Math.sqrt(d * d - 9);
            return { type: "key", tries: 1, keys: { ArrowUp: "coming", ArrowDown: "going" }, answer: coming ? "coming" : "going", need: [id],
                ask: `${what}. Up Arrow for closer, or Down Arrow for going away.`, prompt: "Was it coming closer? Press Up Arrow. Going away? Press Down Arrow.",
                said: () => "Not that way.", tell: () => coming ? "It was coming closer. It got louder." : "It was going away. It got softer.",
                play: () => { E.drive(id, coming ? { from: a, to: b, depth: 3, secs: 2 } : { from: b, to: a, depth: 3, secs: 2 }); return 2.1; } };
        }
        if (L === 1) {
            const dir = this._fair("way") ? 1 : -1, x = 4 * Math.tan(T.arc[S.step] * Math.PI / 180);
            return { type: "key", tries: 1, keys: { ArrowLeft: -1, ArrowRight: 1 }, answer: dir, need: [id],
                ask: `${what}. Left or Right Arrow for the way it goes.`, prompt: "Which way did it go? Press Left or Right Arrow.",
                said: () => "Not that way.", tell: () => `It went to the ${dir < 0 ? "left" : "right"}.`,
                play: () => { E.drive(id, { from: -dir * x, to: dir * x, depth: 4, secs: 2 }); return 2.1; } };
        }
        return this._pass(id, S.step, L === 3 ? T.gap[S.step] : 0, `${what}.`);
    },
    hold: function(S) {
        const T = this.HOLD, E = KC.ear, L = S.level;
        if (L > 3) return this._holdShow(S);                  // mission_hold.js
        if (L === 3) {
            const bar = 1 + Math.floor(Math.random() * 4), beat = this._any([1, 2, 3]), secs = S.late || T.late[S.step], root = this._any([57, 60, 62]);
            const notes = Array.from({ length: 16 }, (x, i) => root + (i % 4 === 0 ? 12 : [0, 4, 7, 4][i % 4]));
            return { type: "key", tries: 2, remind: this.REMIND[3], keys: { 1: 1, 2: 2, 3: 3, 4: 4 }, answer: bar, ask: "Four bars.", prompt: "Which bar stumbled? Press 1, 2, 3 or 4.",
                said: (g) => `Bar ${g} was steady.`, hint: () => bar <= 2 ? "It was in the first half." : "It was in the second half.", tell: () => `It was bar ${bar}.`,
                play: () => { const b = E.tune(notes, 0.34, { note: (bar - 1) * 4 + beat, secs }); E.play(b, { az: 0 }); return b.duration + 0.1; } };
        }
        const root = this._any([60, 62, 64, 65]), scale = [0, 2, 4, 5, 7, 9, 12];
        const notes = [];
        while (notes.length < 5) { const n = root + this._any(scale); if (n !== notes[notes.length - 1]) notes.push(n); }
        const note = Math.floor(Math.random() * 5), diff = L === 2 || this._fair("same"), other = notes.slice();
        if (diff) other[note] += T.semi[S.step] * this._any([-1, 1]);
        const play = () => { const a = E.tune(notes, 0.42), b = E.tune(other, 0.42), t = E.now() + 0.1; E.play(a, { at: t }); E.play(b, { at: t + a.duration + 0.55 }); return a.duration + b.duration + 0.7; };
        if (L === 1) return { type: "key", tries: 1, remind: this.REMIND[1], keys: { s: "same", d: "different" }, answer: diff ? "different" : "same", play,
            ask: this._new() ? "The tune plays twice." : "Same or different?", prompt: "Was it the same both times? Press S for same, or D for different.",
            said: () => "", tell: () => diff ? `They were different. Note ${note + 1} changed.` : "They were the same." };
        return { type: "key", tries: 2, keys: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 }, answer: note + 1, remind: this.REMIND[2], play, ask: this._new() ? "The tune plays twice, and one note changes." : "Which note?",
            prompt: "Which note changed? Press its number, 1 to 5.", said: (g) => `Note ${g} stayed the same.`,
            hint: () => other[note] > notes[note] ? "The one that changed went up." : "The one that changed went down.", tell: () => `It was note ${note + 1}.` };
    },

    mug: function(S) {
        const L = S.level;
        if (L > 3) return this._going(S);
        return this._search({ id: "mug_song", name: "the mug", step: S.step, walk: L > 1, dist: L === 1 ? 2 : 3 + S.step,
            noise: L === 3 ? this._shuffle(["mug_clock", "mug_coffee", "mug_toy", "mug_phone"]).slice(0, S.step >= 4 ? 3 : 2) : [], loud: 0.4 + S.step * 0.08,
            steps: ["mug_step_1", "mug_step_2", "mug_step_3", "mug_step_4"], wall: "mug_wall", win: ["mug_clink", this._deal("mugOh", ["mug_oh_1", "mug_oh_2", "mug_oh_3"])],
            tol: L === 1 ? [30, 30, 23, 23, 16, 16, 16, 16][S.step] : 0, ask: this._new() ? (L === 1 ? "Turn to face the singing, then press Enter." : "Turn and walk to the singing, then press Enter.") : "The mug is singing." });
    },

    night: function(S) {
        const E = KC.ear, L = S.level, T = this.NIGHT;
        const names = { tick: "the clock", gurgle: "the fountain", musicbox: "the music box", buzz: "the neon sign", fan: "the fan" };
        const ids = this._shuffle(Object.keys(names)).slice(0, L === 2 ? 4 : 3);
        if (E.one) {
            const who = Math.floor(Math.random() * ids.length), k = T.near[S.step], near = this._fair("near"), keys = {};
            ids.forEach((x, i) => { keys[i + 1] = i + 1; });
            const one = (t, moved) => { ids.forEach((id, i) => { const s = E.play(id, { loop: true, at: t + i * 1.6, d: moved && i === who ? (near ? Math.max(0.4, 3.6 / k - 0.6) : 3.6 * k - 0.6) : 3 }); s.src.stop(t + i * 1.6 + 1.3); }); return ids.length * 1.6; };
            return { type: "key", tries: 2, keys, answer: who + 1, need: ids.concat("switch"),
                ask: this._new() ? "The exhibits play one after another. After the lights go off and on, one of them is nearer or farther away." : `${ids.length} exhibits.`,
                prompt: `Which exhibit moved? Press its number, 1 to ${ids.length}.`, said: (g) => `Number ${g}, ${names[ids[g - 1]]}, did not move.`,
                hint: () => near ? "The one that moved came closer." : "The one that moved went farther away.", tell: () => `It was number ${who + 1}, ${names[ids[who]]}. It ${near ? "came closer" : "went farther away"}.`,
                play: () => { const t = E.now() + 0.1, a = one(t, false); E.play("switch", { at: t + a, gain: 0.6 }); E.play("switch", { at: t + a + 0.9, gain: 0.6 }); return a + 1.4 + one(t + a + 1.4, true); } };
        }
        // Around you, well apart; the mover ends up well apart from the others too.
        const move = T[L][S.step], apart = L === 2 ? 60 : 80, far = (a, b) => Math.abs(E._wrap(a - b));
        let at, who, to;
        for (let n = 0; n < 4000; n++) {
            at = [];
            for (let g = 0; at.length < ids.length && g < 60; g++) { const a = Math.floor(Math.random() * 24) * 15; if (at.every(b => far(a, b) >= apart)) at.push(a); }
            who = Math.floor(Math.random() * ids.length);
            if (at.length < ids.length) continue;
            to = at[who] + move * this._any([-1, 1]);
            if (at.every((b, i) => i === who || far(to, b) >= 45)) break;
        }
        const turned = L === 3 ? this._any([-90, 90, 60, -60]) : 0;
        const R = { type: "live", turn: 15, h: 0, need: ids.concat("switch"), wait: () => !R.lit, goal: () => to,
            ask: this._new() ? (L === 3 ? "Listen to where everything is. You are turned, the lights go off and on, and one exhibit has moved. Face it and press Enter." : "Listen to where everything is. The lights go off and on, and one exhibit has moved. Face it and press Enter.") : `${ids.length} exhibits.`,
            hint: () => `It was ${names[ids[who]]} that moved. Turn to face it.`,
            tell: () => `It was ${names[ids[who]]}, now ${this._rel(to - R.h)}.`,
            move: (h) => { if (R.src) R.src.forEach((s, i) => s.place(R.now[i] - h, 1.6)); },
            play: () => { if (R.lit) { R._on(true); return; } R.space(); },
            _on: (after) => {
                E.stopAll();
                R.now = at.map((a, i) => after && i === who ? to : a);
                R.src = ids.map((id, i) => E.play(id, { loop: true, az: E._wrap(R.now[i] - R.h), d: 1.6, gain: 0.62 }));
            },
            // The whole thing from the start.
            space: () => {
                this._clearTimers();
                this._liveIdle();
                R.h = 0; R.lit = false;
                R._on(false);
                let t = 4500;
                if (turned) { for (let i = 1; i <= 30; i++) this._later(t + i * 60, () => { R.h = (turned * i / 30 + 360) % 360; R.move(R.h); }, true); t += 3000; }
                this._later(t, () => { E.stopAll(); E.play("switch", { gain: 0.6 }); R.src = null; }, true);
                this._later(t + 1000, () => { E.play("switch", { gain: 0.6 }); }, true);
                this._later(t + 1150, () => { R.h = (turned + 360) % 360; R._on(true); R.lit = true; this._render(); }, true);
            },
            judge: () => {
                const near = ids.map((id, i) => [Math.abs(E._wrap((R.now ? R.now[i] : at[i]) - R.h)), i]).sort((a, b) => a[0] - b[0])[0];
                if (near[1] === who && near[0] <= 23) return { ok: true, good: `It was ${names[ids[who]]}.` };
                return { ok: false, say: near[0] <= 30 && near[1] !== who ? `That is ${names[ids[near[1]]]}. It hasn't moved.` : "Nothing is straight ahead of you there." };
            },
            show: () => { R.h = (to + 360) % 360; R._on(true); return 3.5; } };
        return R;
    },

    mine: function(S) {
        const E = KC.ear, L = S.level, T = this.MINE;
        if (L === 1) {
            const near = 0.16, far = near + T.diff[S.step], left = this._fair("wall"), dl = left ? near : far, dr = left ? far : near;
            const echo = (t, d, az) => E.play("plain", { at: t + d, az, gain: 1.1 * Math.pow(near / d, 0.6) });
            return { type: "key", tries: 1, need: ["ping", "plain"], keys: { ArrowLeft: "left", ArrowRight: "right" }, answer: left ? "left" : "right",
                ask: this._new() ? (E.one ? "Two pings. The first is the left wall, and the second is the right wall. Which wall is nearer?" : "One ping, and an echo from each side. Which wall is nearer?") : "Which wall?",
                prompt: "Which wall is nearer? Press Left or Right Arrow.", said: () => "Not that one.", tell: () => `The ${left ? "left" : "right"} wall is nearer. Its echo came sooner.`,
                play: () => {
                    const t = E.now() + 0.1;
                    E.play("ping", { at: t, gain: 0.7 });
                    if (!E.one) { echo(t, dl, -85); echo(t, dr, 85); return 1.4; }
                    echo(t, dl, 0); E.play("ping", { at: t + 1.5, gain: 0.7 }); echo(t + 1.5, dr, 0);
                    return 2.9;
                } };
        }
        if (L === 3) {
            const mat = this._deal("wall", ["rock", "metal", "ice"]);
            return { type: "key", tries: 2, need: ["ping", "rock", "metal", "ice", "plain"], keys: { r: "rock", m: "metal", i: "ice" }, answer: mat,
                ask: "Rock, metal or ice?", prompt: "What is the wall made of? Press R for rock, M for metal, or I for ice.", said: (g) => `Not ${g}.`,
                hint: () => ({ rock: "It is the dull one.", metal: "It keeps ringing.", ice: "It is thin and bright." })[mat], tell: () => `It was ${mat}.`,
                play: () => { this._pingWall(mat, T.blur[S.step], E.now() + 0.1); return 1.7; } };
        }
        // A cave with one opening.
        const open = (1 + Math.floor(Math.random() * 11)) * 30, late = T.open[S.step];
        const R = { type: "live", turn: 30, h: 0, goal: () => open, need: ["ping", "plain", "rock"],
            ask: this._new() ? "Find the opening. Space sends a ping. The late echo comes from the opening. Turn until it is straight ahead, then press Up Arrow to walk through." : "Find the opening.",
            hint: () => `The opening is ${this._rel(open - R.h)}.`, tell: () => `The opening was ${this._rel(open - R.h)}.`,
            move: () => {}, play: () => R.space(),
            space: () => {
                E.stopAll();
                const t = E.now() + 0.05;
                E.play("ping", { at: t, gain: 0.6 });
                (E.one ? [0] : [-90, -45, 0, 45, 90, 180]).forEach(a => {
                    if (Math.abs(E._wrap(open - R.h - a)) < 23) return;
                    E.play("plain", { at: t + 0.13 + Math.random() * 0.012, az: a, gain: E.one ? 0.8 : 0.32 });
                });
                const az = E._wrap(open - R.h);
                if (!E.one || Math.abs(az) <= 90) E.play("plain", { at: t + 0.13 + late, az, gain: 0.75 });
            },
            walk: () => { this.keys += 1; this._judge(R.judge()); },
            judge: () => {
                if (Math.abs(E._wrap(open - R.h)) < 16) return { ok: true, good: "You walk through." };
                return { ok: false, wait: 550, say: "Bump. That's a wall." };
            },
            show: () => { R.h = open; R.space(); return 1.8; } };
        return R;
    }
};

/* The four stages of The Quiet One; the step is how hard. */
KC.mission.away.stages = [
    function(step) {
        const D = GAME_DATA.away, w = this._deal("caller", D.callerWords), who = this._shuffle(Object.keys(D.crew)).slice(0, 3), foods = this._shuffle(D.menu);
        const crowd = who.map((k, i) => ({ id: `order_${k}_${foods[i]}`, az: [-75, 75, -30][i] })), db = [2, 0, -2, -4, -6, -8, -10, -12][step];
        return { type: "word", answer: w, others: foods.slice(0, 3), need: [`call_${w}`].concat(crowd.map(c => c.id)), ask: "One quiet word, among the crew.", prompt: "What did the quiet voice say? Type one word.",
            wrong: () => "", tell: () => `The voice said ${w}.`, play: () => this._mix([{ id: `call_${w}`, az: 20, db, wait: 0.55 }], crowd) };
    },
    function(step) { return this._pass("signal", step, this.CROSS.gap[Math.max(0, step - 1)], "The signal is moving, and it cuts out on the way. Press Enter when it should be right in front of you."); },
    function(step) {
        return this._search({ id: "signal", name: "the signal", step, walk: true, dist: 4 + step, noise: [], loud: 0, cut: true, ask: "The signal is close. Turn and walk to it, then press Enter. It cuts in and out." });
    },
    function(step) {
        const db = [0, -3, -5, -7, -9, -11, -12, -13][step];
        return { type: "word", answer: "hello", also: ["hallo", "helo", "hullo"], need: ["call_hello", "static"], ask: "One last word, under the static.", prompt: "What did the voice say? Type one word.",
            wrong: () => "", tell: () => "Snippy: I've cleaned it up a little. Try once more.",
            play: () => this._mix([{ id: "call_hello", az: 0, db, wait: 1.2 }], [{ id: "static", loop: true }], 0.8) };
    }
];

Object.assign(KC.mission.away, {
    /* The commercial around the small print: noises on both sides, and on Level 5 the
     * salesman, Steve. db: how loud against the reader, by step. lead: how long before him. */
    BREAK: { ids: ["ad_jingle", "ad_till", "ad_chainsaw", "ad_cheer", "ad_phone", "ad_firetruck", "ad_airhorn", "ad_drumroll"], every: 0.6, lead: 0.6,
        noise: s => Math.min(-3, -14 + 1.6 * s), sale: s => Math.min(-2, -9 + s) },
    _words: function(s) { return s.toLowerCase().replace(/[^a-z ]/g, "").split(" "); },
    _break: function(secs, step, line) {
        const E = KC.ear, B = this.BREAK, t0 = E.now() + 0.05, amp = db => Math.pow(10, db / 20);
        let side = this._any([-1, 1]);
        if (line >= 0) E.play(`sale_${line + 1}`, { az: side * 70, at: t0, gain: amp(B.sale(step)), flat: true });
        for (let t = line >= 0 ? B.lead / 2 : 0; t < B.lead + secs - 0.15; t += B.every) {
            side = -side;
            E.play(this._deal("ads", B.ids), { az: side * (50 + Math.random() * 60), at: t0 + t, gain: amp(B.noise(step)), flat: true });
        }
        return B.lead;
    },
    _wpm: function(step, level) { return Math.min(level > 2 ? 900 : 600, Math.round([150, 250, 350, 350, 400][level - 1] * Math.pow(1.1, step) / 5) * 5); },

    // A ping at a wall of rock, metal or ice, blurred toward the same plain echo.
    _pingWall: function(mat, blur, t) {
        const E = KC.ear;
        E.play("ping", { at: t, gain: 0.6 });
        E.play(mat, { at: t + 0.4, gain: 1.1 * (1 - blur) });
        if (blur) E.play("plain", { at: t + 0.4, gain: 0.9 * blur });
    },

    // Something drives past; press Up Arrow as it passes. gap: seconds of silence before that, and just as many after it.
    _pass: function(id, step, gap, ask) {
        const E = KC.ear, dir = this._any([-1, 1]), speed = 5 + Math.random() * 3, before = Math.max(1.9, gap + 1.3) + Math.random() * 0.9, after = gap ? Math.max(1.5, gap + 1) : 1.5;
        const tol = this.CROSS.tol[step] + gap * 0.18, ms = x => Math.round(Math.abs(x) * 1000).toLocaleString("en-US");
        const R = { type: "time", tries: 1, need: [id], ask: `${ask} Press Up Arrow ${gap ? "when it should be" : "as it passes"} right in front of you.`,
            prompt: "Press Up Arrow as it passes right in front of you.",
            tell: () => "It is right in front of you when it sounds the same in both ears, and is loudest.",
            judge: (at) => { const x = at - R.t0; return { ok: Math.abs(x) <= tol, good: `${ms(x)} milliseconds ${x < 0 ? "early" : "late"}.`, say: `You were ${ms(x)} milliseconds too ${x < 0 ? "early" : "late"}.` }; },
            play: () => {
                const s = E.drive(id, { from: -dir * speed * before, to: dir * speed * after, depth: 2.5, secs: before + after, gain: 1.5, gap: gap ? [before - gap, before + gap] : null });
                R.t0 = s.start + before; R.end = s.end;
                return before + after + 0.1;
            } };
        return R;
    },

    // Busy Street: several vehicles pass, and only one of them counts.
    VEHICLES: { car: "car", truck: "truck", tram: "streetcar", bike: "bicycle" },
    _busy: function(kind, step) {
        const E = KC.ear, T = this.CROSS, tol = T.tol[step], name = this.VEHICLES[kind], gap = T.apart[step], side = this._any([-1, 1]), ms = x => Math.round(Math.abs(x) * 1000).toLocaleString("en-US");
        // Never closer together than twice the tolerance, so a press on the wrong one is always a miss.
        const off = [0, side * gap, -side * gap, this._any([-2, 2]) * gap].map((x, i) => i ? x * (1 + Math.random() * 0.15) : 0);
        const who = [kind].concat(this._shuffle(Object.keys(this.VEHICLES).filter(k => k !== kind)).slice(0, T.others[step]));
        const before = Math.max(2.6, 1 - Math.min(...off.slice(0, who.length))) + Math.random() * 0.8, after = Math.max(1.6, 0.8 + Math.max(...off.slice(0, who.length)));
        const cars = who.map((k, i) => ({ id: `cross_${k}`, dir: this._any([-1, 1]), speed: 5 + Math.random() * 3, off: off[i], g: Math.pow(10, (i ? 0 : T.db[step]) / 20) }));
        const loud = 1.5 / Math.sqrt(cars.reduce((n, c) => n + c.g * c.g, 0) / 1.5);
        const R = { type: "time", tries: 1, need: cars.map(c => c.id), ask: `Listen for the ${name}. Press Up Arrow as it passes right in front of you.`,
            prompt: `Press Up Arrow as the ${name} passes right in front of you.`,
            tell: () => `Listen only for the ${name}. It is right in front of you when it sounds the same in both ears, and is loudest.`,
            judge: (at) => {
                const x = at - R.t0, other = cars.findIndex((c, i) => i && Math.abs(x - c.off) <= tol), when = `${ms(x)} milliseconds`;
                return { ok: Math.abs(x) <= tol, good: `${when} ${x < 0 ? "early" : "late"}.`, say: `${other > 0 ? `That was the ${this.VEHICLES[who[other]]}. ` : ""}You were ${when} too ${x < 0 ? "early" : "late"}.` };
            },
            play: () => {
                const at = E.now() + 0.1, secs = before + after;
                cars.forEach(c => E.drive(c.id, { at, secs, from: -c.dir * c.speed * (before + c.off), to: c.dir * c.speed * (after - c.off), depth: 2.5, gain: loud * c.g }));
                R.t0 = at + before; R.end = at + secs;
                return secs + 0.15;
            } };
        return R;
    },

    /* Levels 5 to 7. Something waits in the center and then leaves. The clock runs from the moment it
     * moves to the right arrow key. A wrong key adds half a second, so guessing never pays.
     * The speed is always the same, so that times can be compared from run to run. */
    STRIKES: 2,               // wrong keys and false starts that end a round
    TOO_SOON: 150,            // milliseconds: nobody can have heard the way yet
    GUESSED: 3,               // rounds lost to guessing that end the run
    FLIGHTS: 4,
    TURNS: 6,                 // in each round of Zigzag, Level 7
    ROOM: 5,                  // the zigzag ship only turns where it has 3 steps left to fly
    WAYS: { left: "Left", right: "Right", ahead: "Ahead", behind: "Behind", closer: "Coming closer", away: "Going away" },
    _chase: function(S) {
        const E = KC.ear, T = this.CROSS, one = E.one, ship = S.level >= 6, zig = S.level === 7 && !one, count = zig ? this.TURNS : this.FLIGHTS, goal = T.goal[S.level][S.step];
        const keys = one ? { ArrowUp: "closer", ArrowDown: "away" } : ship ? { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "ahead", ArrowDown: "behind" } : { ArrowLeft: "left", ArrowRight: "right" };
        const ways = Object.values(keys), kinds = Object.keys(this.VEHICLES), ids = ship ? [T.ship] : kinds.map(k => `cross_${k}`);
        const arrows = one ? "Up Arrow if it comes closer, or Down Arrow if it goes away" : ship ? "the arrow key for the way it went: Left, Right, Up for ahead, or Down for behind" : "Left or Right Arrow for the way it went";
        const R = { type: "chase", goal, need: ids.concat("lock"), flights: [], strikes: 0, jumped: 0, tell: () => "",
            prompt: `Press ${arrows}.`,
            ask: `${this._new() ? `${zig ? `The ship flies off from the center. Each time you are right, it turns and goes another way from where it is, ${count} times in all` : `${ship ? "The ship waits in the center, then flies off" : "Each one waits in front of you, then drives off"}, ${count} times in a row`}. As soon as you can tell, press ${arrows}. But wait until you know: two wrong keys or false starts end the round. ` : ""}Beat ${goal.toLocaleString("en-US")} milliseconds.` };
        let done = null, cur = null, last = null, craft = null, bounce = 0;
        const hold = () => 0.5 + Math.random() * 2.5;         // nobody can learn the wait
        // A wrong key, or a key too soon to have heard anything. The second one ends the round.
        const strike = () => {
            R.strikes += 1;
            if (KC.audio.playSound) KC.audio.playSound("wait");
            if (R.strikes < this.STRIKES) return false;
            if (cur) cur.s.stop();
            cur = null; craft = null; R.out = true; this._clearTimers();
            done();
            return true;
        };
        const next = () => {
            if (R.flights.length >= count) { cur = null; if (craft) craft.stop(); craft = null; done(); return; }
            // The ship never leaves the same way twice in a row. With only two ways, that would give it away.
            const room = w => !craft || [0, 1].every(i => Math.abs(craft.p[i] + E.FLY[w][i] * 3) <= this.ROOM || !E.FLY[w][i]);
            const dir = this._any(ways.filter(w => ways.length < 3 || (w !== last && room(w))));
            last = dir;
            if (zig && craft) craft.turn(dir);
            else if (zig) craft = E.rove(T.ship, { dir, hold: hold(), gain: 1.1, speed: 3.5, muffle: T.dull[S.step] });
            const s = zig ? craft : E.fly(ship ? T.ship : `cross_${this._deal("stream", kinds)}`, { dir, hold: hold(), street: !ship, gain: ship ? 1.1 : 1.5, muffle: T.dull[S.step] });
            const f = cur = { dir, go: s.go, s, wrong: 0, mix: 0 };
            this._later((s.go - E.now() + 6) * 1000, () => { if (cur === f) end(f, 6000, true); });
        };
        const end = (f, ms, late) => {
            cur = null;
            f.ms = ms + f.wrong * 500; f.late = late; bounce = E.now();
            R.flights.push(f);
            if (!zig) f.s.stop();
            if (late) { if (KC.audio.playSound) KC.audio.playSound("wait"); } else E.play("lock", { flat: true, gain: 1.2 });
            if (zig) next(); else this._later(late ? 500 : 180, next);      // the zigzag ship turns on the key itself
        };
        R.play = () => { R.flights = []; R.strikes = 0; R.out = false; last = craft = null; return new Promise(ok => { done = ok; next(); }); };
        R.key = (k, e) => {
            const way = keys[k], f = cur;
            if (!way || !f) return;
            this.keys += 1;
            const ms = (E.now() - E.lag() - f.go) * 1000 - Math.min(200, window.KCClock ? KCClock.since(e) : 0);
            if (ms < this.TOO_SOON) {                         // a false start: it begins again, and leaves another way
                if (E.now() - bounce < 0.2) return;           // the last key, pressed twice
                R.jumped += 1;
                if (strike()) return;
                this._clearTimers();
                cur = null;
                if (zig && f.go <= bounce + 0.1) { next(); return; }      // in the air: it turns again at once
                if (zig) { craft.stop(); craft = null; } else f.s.stop();
                this._later(500, next);
                return;
            }
            if (way === f.dir) { end(f, ms); return; }
            f.wrong += 1;
            if ([way, f.dir].sort().join() === "ahead,behind") { f.mix += 1; this.chase.mix += 1; }
            strike();
        };
        R.now = () => cur;                                    // for the robot player
        R.keyFor = way => Object.keys(keys).find(k => keys[k] === way);
        return R;
    },
    _chased: function(R) {
        const c = this.chase, n = R.flights.length, sum = list => list.reduce((t, x) => t + x, 0);
        const wrong = sum(R.flights.map(f => f.wrong)), late = R.flights.filter(f => f.late).length, avg = Math.round(sum(R.flights.map(f => f.ms)) / n), ok = !wrong && !late && avg <= R.goal;
        R.flights.forEach(f => {
            const w = c.ways[f.dir] = c.ways[f.dir] || { n: 0, sum: 0, ok: 0 };
            w.n += 1; w.sum += f.ms; if (!f.wrong && !f.late) w.ok += 1;
            c.n += 1; c.sum += f.ms;
        });
        if (R.out) {                                          // two strikes: no points for this one
            this.misses = 1;
            this.guessed += 1;
            this._score(false);
            const why = R.jumped === 2 ? "Two false starts." : R.jumped ? "A false start and a wrong key." : "Two wrong keys.";
            if (this.mode === "mission" && this.guessed >= this.GUESSED) { this._stopped(why); return; }
            const left = this.GUESSED - this.guessed;
            this._round(`${why} That round is over. Wait until you know.${this.mode === "mission" ? ` ${left === 1 ? "One more round like that ends" : `${left} more rounds like that end`} the run.` : ""}`);
            return;
        }
        if (KC.audio.playSound) KC.audio.playSound(ok ? "success" : "wait");
        this.misses = ok ? 0 : 1;
        this.points += ok ? 1 : wrong || late ? 0.4 : 0.7;
        if (ok) this.first += 1;
        this._score(ok);
        const time = `${avg.toLocaleString("en-US")} milliseconds on average.`;
        this._round(late === n ? "You didn't press the right arrow key in time." : `${ok ? "Right." : wrong ? `${wrong === 1 ? "One wrong key" : `${wrong} wrong keys`}.` : late ? `${late === 1 ? "One" : late} got away.` : "All right, but not fast enough."} ${time}`);
    },

    // Three rounds lost to guessing: TerraByte stops the traffic. Not a finished run, but the right answers pay.
    _stopped: function(why) {
        this._quiet();
        this.cur = null;
        this.state = "AFTER";
        this.stopped = true;
        this.story = "TerraByte: Stop! Stop the traffic! You are guessing, cadet. Guessing is my job. Wait until you know, and then we try again.";
        this.prompt = `${this.story} Press Enter for your report.`;
        this._clearTimers();
        this._render();
        this._tell(["cross_guess"], () => this._finish(`${why} The run is over.`), () => this._finish(`${why} The run is over. Wait until you know, and then try again.`));
    },

    /* Levels 8 and 9. Traffic goes around in a pattern, and Up Arrow sends Mini TerraByte across.
     * Level 8: one lane, so many vehicles and then a gap. With every step up, the gap is shorter and everything is faster.
     * Level 9: two lanes. The short pattern goes one way and has a gap every time around. The long one goes the other
     * way, and takes as long as two or three short ones. It leaves only one of those gaps empty.
     * The vehicles are heard `warn` seconds before they pass. Without a gap, the next one always comes too soon. */
    _oneWay: function(step) {
        const T = this.CROSS, n = T.cars[step], holes = T.holes[step], kinds = Object.keys(this.VEHICLES), dir = this._any([-1, 1]), C = 2, FALSE = C + 0.05;
        // The vehicles come in groups with a false gap after each, and the safe gap after the last. What comes before the
        // safe gap is never the same as before a false one: another vehicle at first, later only another group.
        const end = this._deal("last", kinds), same = (a, b) => a.join() === b.join();
        let groups;
        do {
            const size = Array.from({ length: holes + 1 }, () => 1);
            for (let i = holes + 1; i < n; i++) size[Math.floor(Math.random() * size.length)] += 1;
            groups = size.map((k, g) => Array.from({ length: k }, (x, i) => g === holes && i === k - 1 ? end : this._any(kinds)));
        } while (groups.slice(0, -1).some(g => step < 8 ? g[g.length - 1] === end : same(g, groups[holes])) || (step < 5 && groups.flat().filter(k => k === end).length > 1));
        const cars = [];
        let t = 0;
        groups.forEach((g, j) => { g.forEach((k, i) => { if (i) t += T.beat[step]; cars.push({ t, k, dir }); }); if (j < holes) t += FALSE; });
        const say = g => g.map(k => this.VEHICLES[k]).join(", ");
        return { C, dir, cars, groups, loop: t + T.open[step] + C + 0.15, warn: T.warn[step], speed: T.speed[step], after: 1.3, wait: 120, from: step < 3 ? 0 : -1,
            tell: `The pattern is ${groups.map((g, j) => `${say(g)}, then ${j < holes ? "a false gap" : "the safe gap"}`).join(", ")}.` };
    },
    _twoWay: function(step) {
        const T = this.CROSS.two, C = 2, n = T.cars[step], beat = T.beat[step], turns = T.turns[step], gap = T.open[step] + C + 0.15, short = (n - 1) * beat + gap;
        const right = Array.from({ length: n }, () => this._any(["car", "truck"])), safe = Math.floor(Math.random() * turns), cars = [];
        // What comes the other way, between the cars, each time around. The safe time around never sounds like another one.
        let left;
        do left = Array.from({ length: turns }, () => Array.from({ length: n - 1 }, () => Math.random() < 0.7 ? this._any(["tram", "bike"]) : ""));
        while (!left[safe].some(Boolean) || left.some((l, i) => i !== safe && l.join() === left[safe].join()));
        const block = Array.from({ length: turns }, () => this._any(["tram", "bike"]));
        for (let i = 0; i < turns; i++) {
            right.forEach((k, q) => { cars.push({ t: i * short + q * beat, k, dir: 1 }); if (left[i][q]) cars.push({ t: i * short + (q + 0.5) * beat, k: left[i][q], dir: -1 }); });
            if (i !== safe) cars.push({ t: i * short + (n - 1) * beat + C + 0.05, k: block[i], dir: -1 });        // as late as it can, so the false gap sounds like the safe one for longer
        }
        const say = l => l.filter(Boolean).map(k => this.VEHICLES[k]).join(", ") || "nothing", others = [...new Set(left.filter((l, i) => i !== safe).map(say))];
        return { C, cars, loop: turns * short, warn: T.warn[step], speed: 11, after: 0.9, wait: 150, from: -1, turns, false: i => i !== safe,
            tell: `Going right, every time: ${say(right)}, then a gap. Coming the other way, before the safe gap: ${say(left[safe])}. Before ${turns === 2 ? "the false gap" : "a false gap"}: ${others.join(", or ")}.` };
    },
    _street: function(S) {
        const E = KC.ear, two = S.level === 9, P = two ? this._twoWay(S.step) : this._oneWay(S.step), C = P.C, cars = P.cars, n = cars.length, loud = 1.1, passes = [];
        let done = null, i = 0, at = 0, until = 0, gone = false;
        const again = this._new(), R = { type: "cross", tries: 1, need: Object.keys(this.VEHICLES).map(k => `cross_${k}`).concat("mini_roll", "mini_bonk", "mini_yay"),
            prompt: two ? "Press Up Arrow when the safe gap comes." : "Press Up Arrow when the safe gap comes.",
            ask: two ? (again ? "Cars and trucks go right. Streetcars and bicycles go left. Only one gap is safe, and the others only sound safe. Listen to the whole pattern, which can take half a minute. Then press Up Arrow as the safe gap begins. It takes Mini TerraByte two seconds to cross." : "A new street.")
                : again ? "Traffic goes by in a pattern that repeats, with one safe gap in it. Listen until you know it. Then press Up Arrow as the safe gap begins, and Mini TerraByte rolls across. It takes him two seconds. Later there are false gaps, which are too short." : "A new pattern.",
            bonks: 0,
            tell: () => R.bonks > 1 ? P.tell : "" };             // the pattern is a clue, and only the second miss earns it (Brian)
        R.plan = P;                                           // for the tests
        const fill = () => {
            while (at < E.now() + 4.5) {                       // always far enough ahead to know what he will meet
                const before = Math.min(P.warn, at - E.now() - 0.05), c = cars[i % n], next = cars[(i + 1) % n];
                E.drive(`cross_${c.k}`, { at: at - before, secs: before + P.after, from: -c.dir * P.speed * before, to: c.dir * P.speed * P.after, depth: 2.5, gain: loud });
                passes.push({ at, k: c.k });
                i += 1;
                at += next.t - c.t + (i % n ? 0 : P.loop);
            }
            if (E.now() > until && !gone) { gone = true; done(); return; }
            if (!gone) this._later(200, fill);
        };
        const meets = t => passes.find(p => p.at > t - 0.05 && p.at < t + C + 0.1);
        R.play = () => {
            passes.length = 0; gone = false;
            i = P.from < 0 ? Math.floor(Math.random() * n) : P.from;      // later it starts anywhere in the pattern
            at = E.now() + 0.9; until = at + P.wait;
            return new Promise(ok => { done = ok; fill(); });
        };
        R.free = t => !meets(t);                              // for the robot player
        R.key = (k, e) => {
            if (k !== "ArrowUp" || gone) return;
            gone = true;
            this.keys += 1;
            this._clearTimers();
            const t = E.now() - E.lag() - Math.min(200, window.KCClock ? KCClock.since(e) : 0) / 1000, hit = meets(t), now = E.now() + 0.02;
            const stop = hit ? Math.max(now + 0.15, hit.at) : now + C, roll = E.play("mini_roll", { az: 0, d: 1, at: now, gain: 1.2, flat: true, loop: C > 1 });
            roll.dist.gain.cancelScheduledValues(0);
            roll.dist.gain.setValueAtTime(1, now); roll.dist.gain.linearRampToValueAtTime(0.35, now + C);      // away from you, to the other side
            roll.src.stop(stop + 0.02);
            const sound = E.play(hit ? "mini_bonk" : "mini_yay", { az: 0, d: 1, at: stop, gain: 1, flat: true });
            this._later((stop - E.now()) * 1000 + 150, () => E.live.slice().forEach(s => { if (s !== sound) s.stop(); }));
            this._later((sound.end - E.now()) * 1000 + 150, () => {
                E.stopAll();
                if (hit) R.bonks += 1;
                const j = { ok: !hit, good: "He made it across.", say: hit ? `Bonk. The ${this.VEHICLES[hit.k]} got him. He's fine.` : "" };
                if (hit && this.known) j.say = `${j.say} ${R.tell()}`.trim();
                if (this.known) this._again(j); else this._judge(j);
            });
        };
        return R;
    },

    // Turn and walk to a sound. o: { id, name, step, walk, dist, noise, loud, tol, cut, ask }
    _search: function(o) {
        const E = KC.ear, rad = Math.PI / 180, b = (2 + Math.floor(Math.random() * 21)) * 15;
        const pos = [Math.sin(b * rad) * o.dist, Math.cos(b * rad) * o.dist];
        const others = o.noise.map((id, i) => { const a = b + (o.apart || 70) + i * 90 + Math.random() * (o.apart ? 200 : 40), d = o.apart ? o.dist : 2.5 + Math.random() * 3; return { id, p: [Math.sin(a * rad) * d, Math.cos(a * rad) * d] }; });
        const R = { type: "live", turn: 15, h: 0, me: [0, 0], need: [o.id, "turn", "lock"].concat(o.noise, o.steps || "step", o.wall || [], o.win || []), ask: o.ask, win: o.win };
        const from = Math.random();                         // a song starts somewhere else each time
        const rel = (p, h) => { const x = p[0] - R.me[0], y = p[1] - R.me[1]; return [E._wrap(Math.atan2(x, y) / rad - h), Math.hypot(x, y)]; };
        R.at = h => rel(pos, h);
        R.other = i => rel(others[i].p, R.h);
        R.roll = n => { pos[0] += Math.cos(b * rad) * n; pos[1] -= Math.sin(b * rad) * n; };      // sideways, seen from the start
        R.move = (h) => {
            if (!R.src) return;
            const [az, d] = rel(pos, h);
            R.src.place(az, d);
            R.rest.forEach((s, i) => { const [a, e] = rel(others[i].p, h); s.place(a, e); });
        };
        R.play = () => {
            E.stopAll();
            const [az, d] = rel(pos, R.h);
            R.src = E.play(o.id, { loop: true, az, d, gain: 1, offset: from * (E.buffers[o.id] ? E.buffers[o.id].duration : 0) });
            R.rest = others.map(x => { const [a, e] = rel(x.p, R.h); return E.play(x.id, { loop: true, az: a, d: e, gain: o.loud }); });
            if (o.cut) { let on = true; const flip = () => { on = !on; R.src.setGain(on ? 1 : 0, 0.04); this._later(on ? 1500 : 900, flip, true); }; this._later(1500, flip, true); }
            // One Ear: ticks that speed up as you turn toward it.
            if (E.one) { const tick = () => { const a = Math.abs((R.aim ? R.aim() : rel(pos, R.h))[0]); E.play("lock", { gain: 0.35, flat: true, d: 1 }); this._later(a < 16 ? 110 : 160 + a * 4, tick, true); }; this._later(300, tick, true); }
        };
        const err = () => rel(pos, R.h);
        if (o.walk) R.walk = () => {
            this.keys += 1;
            const [az, d] = err();
            R.me = [R.me[0] + Math.sin(R.h * rad), R.me[1] + Math.cos(R.h * rad)];
            const foot = o.steps ? o.steps[R.foot = ((R.foot || 0) + 1 + Math.floor(Math.random() * (o.steps.length - 1))) % o.steps.length] : "step";
            E.play(foot, { gain: 0.7 });
            if (Math.hypot(R.me[0], R.me[1]) > o.dist + 6) { R.me = [R.me[0] - Math.sin(R.h * rad), R.me[1] - Math.cos(R.h * rad)]; const say = () => this._liveSay("That's the wall. Turn around.");
                if (!o.wall) { say(); return; }
                E.play(o.wall, { gain: 0.8, flat: true });
                clearTimeout(R.thud);                          // one reading, however often they walk into it
                R.thud = this._later(700, () => { if (this.cur === R && this.state === "LIVE") say(); });
                return;
            }
            R.move(R.h);
        };
        R.judge = () => {
            const [az, d] = err();
            if (o.walk ? d <= 1.3 : Math.abs(az) <= o.tol) return { ok: true };
            return { ok: false, say: o.walk ? "You reach out, and there is nothing there." : "Not quite." };
        };
        const steps = d => `${Math.max(1, Math.round(d))} ${Math.round(d) <= 1 ? "step" : "steps"} away`;
        R.hint = () => { const [az, d] = err(); return `${o.name.charAt(0).toUpperCase() + o.name.slice(1)} is ${this._rel(az)}${o.walk ? `, about ${steps(d)}` : ""}.`; };
        R.tell = R.hint;
        R.show = () => { R.h = (Math.round(err()[0] + R.h) + 360) % 360; R.play(); return 3; };
        return R;
    },

    /* The Lost Mug, Levels 4 and 5: the mug cools from 57 degrees, and at 20 the time is up.
     * The clock only runs while the player can hear the room, and it adapts to them: a quick
     * find makes the next one shorter, and running out of time makes it longer. The mug is
     * on a trolley. On Level 5 the player picks up the mug and the teapot, in a given order. */
    COLD: { first: { 4: 30, 5: 45 }, least: { 4: 8, 5: 14 }, most: 90, quick: 0.8, late: 1.3, dist: [3, 4, 4, 5, 6, 6, 7, 8],
        roll: [0.15, 0.18, 0.21, 0.25, 0.28, 0.32, 0.36, 0.4], hot: 57, end: 20, slip: 5, pay: [[9, 15], [12, 10], [15, 5]] },
    // "mug" or "tea" first; mixed, and never the same more than twice in a row.
    _firstUp: function() {
        const l = this.orders = this.orders || [], n = l.length;
        const x = n > 1 && l[n - 1] === l[n - 2] ? (l[n - 1] === "mug" ? "tea" : "mug") : Math.random() < 0.5 ? "mug" : "tea";
        l.push(x);
        return x;
    },
    // The speed bonus: by the average time for one pickup.
    _speedPay: function() {
        const p = this.pace, x = p && p.n && this.mode === "mission" ? this.COLD.pay.find(r => p.secs / p.n <= r[0]) : null;
        return x ? x[1] : 0;
    },
    _going: function(S) {
        const E = KC.ear, T = this.COLD, L = S.level, five = L === 5, span = T.hot - T.end;
        if (this.clock === null) this.clock = T.first[L];
        const secs = this.clock, left = five ? (this._firstUp() === "mug" ? ["mug", "tea"] : ["tea", "mug"]) : ["mug"];
        const order = left[0] === "mug" ? "Mug first, then the teapot." : "Teapot first, then the mug.";
        const R = this._search({ id: "mug_song_dry", name: "the mug", step: S.step, walk: true, dist: T.dist[S.step], noise: five ? ["tea_hum"] : [], loud: 1, apart: 80,
            steps: ["mug_step_1", "mug_step_2", "mug_step_3", "mug_step_4"], wall: "mug_wall", win: ["mug_clink"],
            ask: five ? (this._new() ? `The mug sings and the teapot hums. Pick up both before they get cold. ${order}` : order)
                : this._new() ? "The mug is on a moving trolley. Walk to the singing before it gets cold, then press Enter." : "The mug is going cold." });
        const calls = (secs < 20 ? [] : [[50, "mug_cold_1"], [40, "mug_cold_2"]]).concat([[30, "mug_cold_3"]]);      // three calls would fill a short round
        const oh = this._deal("mugOh", ["mug_oh_1", "mug_oh_2", "mug_oh_3"]), WAIT = ["tea_wait", "tea_1", "tea_2", "tea_3"];
        const play = R.play, move = R.move;
        let t = 0, hold = 0, off = false, won = false, chain = null, slips = 0, dir = Math.random() < 0.5 ? -1 : 1, rolled = 0, last = 0, steam = null, cart = null, said = [];
        const temp = () => T.hot - span * Math.min(1, t / secs);
        const at = x => !left.includes(x) ? [0, 1] : x === "mug" ? R.at(R.h) : R.other(0);       // what they carry is with them
        KC.ear.muffle = 0.7;
        R.need = R.need.concat("steam", oh, "mug_won_1", "mug_won_2", "mug_cold_4", calls.map(c => c[1]), "mug_trolley", five ? WAIT.concat("mug_wait", "mug_both", "tea_yes", "tea_both") : []);
        R.warm = () => Math.round(off ? T.hot : temp());
        R.aim = () => at(left[0] || "mug");
        // Everything the mug takes along: its steam, its trolley and what it says.
        R.move = h => { move(h); const [az, d] = left.includes("mug") ? R.at(h) : [0, 1]; [steam, cart].concat(said).forEach(s => { if (s && !s.dead) s.place(az, d); }); };
        const tunes = () => [R.src].concat(R.rest).filter(s => s && !s.dead);
        const mood = () => {
            const k = off ? 0 : (T.hot - temp()) / span, c = E.ctx().currentTime;
            tunes().forEach(s => s.src.playbackRate.setTargetAtTime(1 - 0.16 * k, c, 0.4));
            if (!steam.dead) steam.setGain(0.3 * (1 - 0.8 * k), 0.4);
        };
        // Somebody talks, and the tunes wait. First a clink, if something was picked up.
        const talk = (id, p, clink) => {
            const from = clink ? E.play("mug_clink", { az: 0, d: 1, flat: true }).end : E.now() + 0.03;
            const s = E.play(id, { az: p[0], d: Math.min(p[1], 3), gain: 1.1, at: from });
            tunes().forEach(x => x.setGain(0.15, 0.05));
            this._later((s.end - E.now()) * 1000 + 100, () => { if (this.cur === R && this.state === "LIVE") tunes().forEach(x => x.setGain(1, 0.1)); }, true);
            return s;
        };
        // What has been picked up makes no more noise.
        const silence = () => {
            if (!left.includes("mug")) [R.src, steam, cart].forEach(s => { if (s) s.stop(); });
            if (five && !left.includes("tea")) R.rest.forEach(s => s.stop());
        };
        const late = () => {
            off = true;
            if (cart) { cart.stop(); cart = null; }
            mood();
            const s = talk("mug_cold_4", at("mug"));
            said = [s];
            R.tries = 3;                                     // the clock was one of them
            if (this.misses === 0) this._score(false);
            this.misses += 1;
            this._later((s.end - E.now()) * 1000 + 200, () => { if (this.cur === R && this.state === "LIVE") this._liveSay(`The time is up, and the clock is off. ${R.hint()}`); }, true);
        };
        const tick = () => {
            if (this.cur !== R || this.state !== "LIVE" || off) return;
            chain = this._later(100, tick, true);
            const now = E.now(), dt = Math.min(0.3, now - last);
            last = now;
            if (this.hushTimer || now < hold) return;        // reading, or one of them is talking to the player
            const was = temp();
            t += dt;
            if (left.includes("mug")) {
                rolled += dt * T.roll[S.step];
                if (rolled > 4) { rolled = 0; dir = -dir; }
                R.roll(dt * T.roll[S.step] * dir);
                R.move(R.h);
            }
            if (Math.round(was) !== Math.round(temp())) { mood(); this._render(); }
            if (t >= secs) { late(); return; }
            const c = calls.find(x => was > x[0] && temp() <= x[0]);
            if (c) said = [talk(c[1], at("mug"))];
        };
        R.play = () => {
            play();
            const [az, d] = at("mug");
            steam = E.play("steam", { loop: true, az, d, gain: 0.3 });
            cart = off ? null : E.play("mug_trolley", { loop: true, az, d, gain: 0.6 });
            said = [];
            mood();
            silence();
            clearTimeout(chain);
            last = E.now();
            if (!off) chain = this._later(100, tick, true);
        };
        const name = x => x === "mug" ? "the mug" : "the teapot";
        R.hint = () => { const x = left[0], [az, d] = at(x), n = Math.max(1, Math.round(d)); return `${x === "mug" ? "The mug" : "The teapot"} is ${this._rel(az)}, about ${n} ${n === 1 ? "step" : "steps"} away.`; };
        R.tell = R.hint;
        R.show = () => { off = true; R.h = (Math.round(R.aim()[0] + R.h) + 360) % 360; R.play(); return 3; };       // no clock when they hear the answer
        R.judge = () => {
            if (E.now() < hold) return null;
            const near = left.filter(x => at(x)[1] <= 1.3).sort((a, b) => at(a)[1] - at(b)[1]);
            if (!near.length) return { ok: false, say: `You reach out, and there is nothing there.${five ? ` You want ${name(left[0])} now.` : ""}` };
            if (near.includes(left[0])) {                    // both in reach: they get the one they want
                const x = left[0];
                if (left.length === 1) return { ok: true };
                left.shift();
                silence();
                R.ask = `Now ${name(left[0])}.`;
                hold = talk(x === "mug" ? oh : "tea_yes", [0, 1], true).end;
            } else {
                hold = talk(near[0] === "mug" ? "mug_wait" : WAIT[Math.min(3, slips)], at(near[0])).end;
                slips += 1;
                if (!off) { t = Math.min(secs - 0.2, t + secs * T.slip / span); mood(); }
            }
            this._render();
            return null;
        };
        R.found = j => {
            const w = temp(), x = left[0];
            won = true;
            if (five) R.win = ["mug_clink", x === "tea" ? "tea_both" : off ? oh : "mug_both"];
            else R.win = ["mug_clink", off ? oh : w >= 47 && w <= 51 ? "mug_won_1" : w < 32 ? "mug_won_2" : oh];
            if (off) return;
            j.good = `${t.toFixed(1)} seconds, at ${Math.round(w)} degrees.`;
            if (this.mode === "mission" && this.misses === 0) this.quick = Math.min(this.quick === null ? Infinity : this.quick, Math.round(t * 10) / 10);
        };
        // The round is over: the next clock, and the average for the speed bonus.
        R.spent = () => {
            const n = five ? 2 : 1, ok = won && !off, p = this.pace = this.pace || { secs: 0, n: 0 };
            p.n += n;
            p.secs += ok ? t : Math.max(secs, 20 * n);       // a short clock that ran out is no quick find
            if (ok && t < secs * 2 / 3) this.clock = Math.max(T.least[L], secs * T.quick);
            else if (off && t >= secs) this.clock = Math.min(T.most, secs * T.late);
        };
        return R;
    },

    // The hardest round that was right, in plain words.
    measure: {
        left: function(s, L) {
            if (L > 3) return KC.ear.one ? `the recording ${this.LEFT.far[s]} decibels quieter than S2Van` : `${["one trade", "two trades", "three trades"][this.LEFT.swaps[s] - 1]}, finishing ${this.LEFT.near[s]} degrees from the middle`;
            return L === 1 || KC.ear.one ? `S2Van ${this._db(L === 1 ? this.LEFT.snr[s] : this.LEFT.one[s])} the loudspeaker` : `the two voices ${this.LEFT.sep[s] * 2} degrees apart, with S2Van ${this._db(this.LEFT.snr3[s])} the loudspeaker`;
        },
        mug: function(s, L) { return L === 1 ? `step ${s + 1} of 8` : L > 3 ? `${L === 5 ? "the mug and the teapot" : "the mug"} ${this.COLD.dist[s]} steps away, step ${s + 1} of 8` : `the mug ${3 + s} steps away`; },
        fine: function(s, L) { return `${this._wpm(s, L)} words a minute`; },
        order: function(s, L) { return `one voice ${this._db(this.ORDERS.snr[L - 1][s])} each of the others`; },
        crossing: function(s, L) { return L === 1 ? `step ${s + 1} of 8` : L === 2 ? `within ${Math.round(this.CROSS.tol[s] * 1000)} milliseconds` : L === 4 ? `one out of ${this.CROSS.others[s] + 1} vehicles` : L === 9 ? `a two-way street with ${this.CROSS.two.turns[s]} gaps, one of them safe, and ${this.CROSS.two.open[s]} seconds to start across` : L === 8 ? `a pattern of ${this.CROSS.cars[s]} vehicles, with ${this.CROSS.open[s]} seconds to start across` : L > 4 ? `${L === 7 && !KC.ear.one ? this.TURNS : this.FLIGHTS} in a row, within ${this.CROSS.goal[L][s].toLocaleString("en-US")} milliseconds on average` : `${this.CROSS.gap[s]} seconds of silence`; },
        hold: function(s, L) {
            const T = this.SHOW[L], semi = n => `a change of ${n} ${n === 1 ? "semitone" : "semitones"}`;
            if (L === 4) return `${semi(T.semi[s])}, through step ${s + 1} of 8 of the static`;
            if (L === 5) return `${semi(T.semi[s])}, with Johnny at step ${s + 1} of 8`;
            if (L === 6) return `a stumble of ${Math.round(T.late[s] * 1000)} milliseconds in a noisy studio`;
            if (L === 7 || L === 8) return `a song with no more than ${T.most[s]} notes${L === 8 ? `, at step ${s + 1} of 8` : ""}`;
            if (L === 9) return `${semi(T.semi[s])}, with ${KC.ear.one ? `two tunes, at step ${s + 1} of 8` : T.side[s] ? "the tunes " + 2 * T.side[s] + " degrees apart" : "both tunes in the same place"}`;
            return L === 3 ? `a stumble of ${Math.round(this.HOLD.late[s] * 1000)} milliseconds` : `a change of ${this.HOLD.semi[s]} ${this.HOLD.semi[s] === 1 ? "semitone" : "semitones"}`;
        },
        night: function(s, L) { return KC.ear.one ? `step ${s + 1} of 8` : `a move of ${this.NIGHT[L][s]} degrees`; },
        mine: function(s) { return `step ${s + 1} of 8`; }
    }
});

/* The menu with all of them is a tab of kc_bridge.js. */
Object.assign(KC.hub, {
    /* =====================================================================
     *  SETUP SCREEN, shared by all of them (status AWAY_SETUP)
     * ===================================================================== */
    awGame: "left",
    awRow: "howto",

    awayData: function() { return GAME_DATA.away.games[this.awGame]; },
    awayLevels: function() { return (this.awayData().levels || [1]).length; },
    awayLevelText: function() { const d = this.awayData(), n = this.awayLevel(); return KC.away.settings().ear === "one" && d.levelsOne && d.levelsOne[n] || d.levels[n - 1]; },
    awayLevel: function() { return Math.max(1, Math.min(this.awayLevels(), KC.away.settings().levels[this.awGame] | 0 || 1)); },
    awaySetupRows: function() {
        const d = this.awayData(), one = KC.away.settings().ear === "one";
        return ["howto"].concat(d.levels ? "level" : [], d.scenes ? "scenes" : [], d.timing ? "timing" : [], d.phones ? "listen" : [], d.phones && !one ? "phones" : [], "start");
    },
    enterAwaySetup: function(game, replay = false) {
        this.awGame = game;
        KC.state.status = "AWAY_SETUP";
        if (KC.input && KC.input.flush) KC.input.flush();
        if (!replay) this.awRow = "howto";
        this.renderAwaySetup(true, replay);
    },
    awayStartName: function() { const d = this.awayData(); return d.levels ? `${d.name}, Level ${this.awayLevel()}` : d.name; },
    awayRowText: function(row, spoken) {
        const s = KC.away.settings();
        if (row === "howto") return KC.setupHelp.HOWTO_ROW;
        if (row === "level") return `Level: ${this.awayLevel()}${spoken ? `, ${this.awayLevel()} of ${this.awayLevels()}` : ""}`;
        if (row === "listen") return `Listening: ${s.ear === "one" ? "One Ear" : "Headphones"}${spoken ? `, ${s.ear === "one" ? 2 : 1} of 2` : ""}`;
        if (row === "scenes") return `Story scenes: ${s.scenes === "always" ? "every time" : "first time only"}${spoken ? `, ${s.scenes === "always" ? 2 : 1} of 2` : ""}`;
        if (row === "timing") return `Calibrate timing: ${this.engineCalibrated() ? "done" : "not done yet"}`;
        if (row === "phones") return `Headphone check: ${s.checked ? "passed" : "not done yet"}`;
        return this.startRowLabel(this.awayStartName());
    },
    awayRowHelp: function(row) {
        const d = this.awayData();
        if (row === "level") return this.awayLevelText();
        if (row === "listen") return KC.away.settings().ear === "one" ? "For one ear, one earphone, or speakers. What is in front of you is loud and clear, and what is behind you is soft and dull. It pays the same."
            : "Sounds have a direction, so you need headphones on both ears.";
        if (row === "scenes") return KC.away.settings().scenes === "always" ? "The scene plays before the level every time, and the ending after Level 9 too. Enter skips a scene once it starts." : "A scene of the story plays the first time you start a level.";
        if (row === "timing") return `${this.engineCalibrated() ? "Do it again when you change headphones." : "Wireless headphones play late, and this makes up for it."} Press Enter, then tap Space with ten clicks. Engine Tuning uses the same setting.`;
        if (row === "phones") return "Four short sounds, to see that left and right are working. Enter starts it.";
        return "";
    },
    renderAwaySetup: function(isEntering = false, skipIntro = false) {
        const d = this.awayData(), rows = this.awaySetupRows(), n = rows.length;
        if (!rows.includes(this.awRow)) this.awRow = "howto";
        if (isEntering) KC.core.updateStatusBar();
        const row = this.awRow, i = rows.indexOf(row), help = this.awayRowHelp(row);
        KC.els.displayText.textContent = `${d.name.toUpperCase()} — AWAY MISSIONS\n\n${d.about}\n\n${rows.map(r => `${r === row ? "> " : "  "}${this.awayRowText(r)}`).join("\n")}\n\n${help || (d.levels ? this.awayLevelText() : "")}\n\n[Up/Down: row | Left/Right: change | Enter: select | Escape: back to ${KC.bridge.backTo()}]`;
        const line = row === "start" ? this.startRowSpeech(this.awayStartName(), i + 1, n) : `${this.awayRowText(row, true)}, row ${i + 1} of ${n}. ${help}`.trim();
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        const wanted = isEntering && !skipIntro && !KC.setupHelp.isDisabled(d.id), intro = wanted && !d.introSrc ? `${d.intro} ` : "";
        const lead = isEntering ? `${d.name} setup. ${skipIntro ? "" : `Up and Down choose a row, Left and Right change it, Enter starts. Press X to hear the mission instructions. Escape goes back to ${KC.bridge.backTo()}. New here? Choose How to play, the first row.`}` : "";
        if (wanted && d.introSrc) {                                          // Amelia, then the setup screen
            KC.audio.playIntro(d.introSrc, (prefix) => KC.mission.away._say(`${prefix ? prefix + " " : ""}${lead}${line}`));
            return;
        }
        KC.mission.away._say(`${intro}${lead}${line}`);
    },
    moveAwaySetup: function(dir) {
        const rows = this.awaySetupRows(), n = rows.length;
        this.awRow = rows[((rows.indexOf(this.awRow) + dir) % n + n) % n];
        this.renderAwaySetup();
    },
    changeAwaySetup: function(dir) {
        const s = KC.away.settings();
        if (this.awRow === "level") s.levels[this.awGame] = Math.max(1, Math.min(this.awayLevels(), this.awayLevel() + dir));
        if (this.awRow === "scenes") s.scenes = dir > 0 ? "always" : "first";
        if (this.awRow === "listen") s.ear = dir > 0 ? "one" : "both";
        KC.core.saveProgress();
        this.renderAwaySetup();
    },
    awayGuide: function() {
        const D = GAME_DATA.away, d = this.awayData();
        const shared = d.extra ? [] : d.finale ? D.howtoShared.slice(0, 2).concat("Data Blocks. Finishing pays 20, and up to 15 more the fewer times you miss.") : D.howtoShared;
        return d.howto.concat(shared, d.phones ? [D.howtoPhones] : [], this.awGame === "workout" ? ["Data Blocks. Finishing pays 20, and right answers add up to 15 more."] : [],
            ["Escape goes back to the setup screen. The run is saved as unfinished and earns no Data Blocks. That's the last step. Press Escape to return to the mission setup screen."]);
    },
    selectAwaySetup: function() {
        const d = this.awayData(), s = KC.away.settings();
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        KC.setupHelp.textHoldUntil = 0;
        if (this.awRow === "howto") { KC.setupHelp.openGuide(d.name.toUpperCase(), this.awayGuide(), () => this.renderAwaySetup()); return; }
        if (this.awRow === "level" || this.awRow === "listen" || this.awRow === "scenes") { this.renderAwaySetup(); return; }
        if (this.awRow === "timing") {
            const game = this.awGame;
            KC.state.status = "ACTIVE_TYPING";
            KC.mission.activeHandler = KC.handlers.engine;
            if (KC.input && KC.input.flush) KC.input.flush();
            KC.mission.engine.startCalibration(() => this.enterAwaySetup(game, true));
            return;
        }
        const go = (game, then) => {
            KC.state.status = "ACTIVE_TYPING";
            KC.mission.activeHandler = KC.handlers.away;
            if (KC.input && KC.input.flush) KC.input.flush();
            KC.mission.away.init({ game, level: this.awayLevel(), then });
            KC.mission.away.start();
        };
        const run = () => go(this.awGame);
        if (this.awRow === "phones") go("phones");
        else if (d.phones && s.ear === "both" && !s.checked) go("phones", run);      // the first time
        else run();
    }
});
