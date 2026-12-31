/* mission_launch.js - v3.198.0 */
window.KC = window.KC || {};

KC.mission_launch = {
    id: "D00-MISSION-LAUNCH",
    targetCode: "",
    currentIndex: 0,
    timeRemaining: 0,
    score: 0,
    totalKeys: 0,
    errors: 0,
    codesCleared: 0,
    isActive: false,
    state: "WAITING", 
    codeLength: 4,
    zone: "Numbers (Numpad)",
    mode: "shadow", // v3.43: 'shadow' (type-along) | 'recall' (wait-for-tone) | v3.61: 'sequence' (growing chain)
    startLength: 3,       // v3.61: Sequence mode starting chain length
    repeatUsed: false,    // v3.61: Sequence mode allows one Down Arrow repeat per run
    chainBroken: false,   // v3.61: set when a wrong key ends a Sequence run
    advanceTimer: null,   // v3.61: pending auto-advance to the next link
    timerInterval: null,
    
    pools: {
        "Numbers (Numpad)": "0123456789".split(''),
        "Numbers (Number Row)": "0123456789".split(''),
        "Bottom Row": "ZXCVBNM,.".split(''),
        "Numbers and Alpha": "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(''),
        "Numbers and Symbols": "0123456789!@#$%^&*()".split(''),
        "Numbers, Letters and Symbols": "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*()".split(''),
        "Alpha and Symbols": "ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*()".split('')
    },

    getCharAudio: function(char) {
        let path = "";
        char = char.toUpperCase();
        const isBelle = (KC.state.missionParams && KC.state.missionParams.voice === "Belle");

        if (isBelle) {
            let snuKey = "";
            if (/[0-9]/.test(char)) snuKey = `num_${char}_snu`;
            else if (/[A-Z]/.test(char)) snuKey = `char_${char.toLowerCase()}_snu`;
            else {
                const symMapSnu = {
                    "!": "sym_exclamation_point", "@": "sym_at_symbol", "#": "sym_hash",
                    "$": "sym_dollar_sign", "%": "sym_percent", "^": "sym_carat",
                    "&": "sym_ampersand", "*": "sym_asterisk", "(": "sym_open_parenthesis",
                    ")": "sym_closed_parenthesis", "-": "sym_dash", "=": "sym_equals",
                    "/": "sym_forward_slash", "?": "sym_question_mark", "+": "sym_plus",
                    ",": "sym_comma", ".": "sym_period"
                };
                if(symMapSnu[char]) snuKey = `${symMapSnu[char]}_snu`;
            }

            if (snuKey && typeof GAME_DATA !== 'undefined' && GAME_DATA.audio_bank && GAME_DATA.audio_bank[snuKey]) {
                return GAME_DATA.audio_bank[snuKey];
            }
        }

        if (typeof AUDIO_MAP !== 'undefined') {
            if (AUDIO_MAP[char]) path = AUDIO_MAP[char];
            else if (AUDIO_MAP[char.toLowerCase()]) path = AUDIO_MAP[char.toLowerCase()];
        }

        if (!path) {
            if (/[0-9]/.test(char)) path = `audio/numbers/num_${char}_am`;
            else if (/[A-Z]/.test(char)) path = `audio/alpha/char_${char.toLowerCase()}_ame`;
            else {
                const symMap = {
                    "!": "sym_exclamation_point_am", "@": "sym_at_symbol_am", "#": "sym_hash_am",
                    "$": "sym_dollar_sign_am", "%": "sym_percent_am", "^": "sym_carat_am",
                    "&": "sym_ampersand_am", "*": "sym_asterisk_am", "(": "sym_open_parenthesis_am",
                    ")": "sym_close_parenthesis_am",
                    ",": "sym_comma_am", ".": "sym_period_am"
                };
                if(symMap[char]) path = `audio/symbols/${symMap[char]}`;
            }
        }
        return path;
    },

    // v3.61: Screen-reader-friendly name for a code character (punctuation by name).
    speakChar: function(ch) {
        const names = {
            ",": "comma", ".": "period", "!": "exclamation point", "@": "at sign", "#": "hash",
            "$": "dollar sign", "%": "percent", "^": "caret", "&": "ampersand", "*": "asterisk",
            "(": "open parenthesis", ")": "close parenthesis", " ": "space"
        };
        return names[ch] || ch;
    },

    // v3.61: Announce, re-sending when the text matches the last announcement so it is still read.
    say: function(text) {
        const lr = KC.els && KC.els.liveRegion;
        if (lr && lr.innerText === text) {
            lr.innerText = "";
            setTimeout(() => KC.core.announce(text), 80);
            return;
        }
        KC.core.announce(text);
    },

    // v3.197.2 (Brian): NVDA said the code just typed ("101,897") at the next
    // Space. The code is over, so the typing field is swapped for a fresh one
    // (KC.input.forgetTyped) and the result is that field's name, read once.
    // It waits a moment after the last key: NVDA must have that key first, and
    // in Shadow mode a player often types on after a wrong key.
    codeOver: function(msg) {
        clearTimeout(this.overTimer);
        this.overMsg = msg;
        this.overSaid = false;
        this._armOver();
    },

    _armOver: function() {
        clearTimeout(this.overTimer);
        const id = this.dictationId, run = this.runNo;
        this.overTimer = setTimeout(() => {
            if (!this.isActive || KC.state.status !== "ACTIVE_TYPING" || this.runNo !== run || this.dictationId !== id) return;
            if (this.state !== "DONE" && this.state !== "FAILED") return;
            if (!KC.input.forgetTyped(this.overMsg, 1) && !this.overSaid) KC.core.announce(this.overMsg);
            this.overSaid = true;
        }, 100);
    },

    /* v3.198.0 (Brian): in Shadow and Recall every character of a code is taken,
     * right or wrong, and the code is judged when it is full. No Backspace: a
     * player who cannot hear the line would lose the place. Space ends a code
     * that is a character short, and what is missing counts as wrong. */

    // How many typed characters are right. One skipped or extra key moves the
    // rest along by one, so they are matched up to two places off.
    matches: function(typed, target) {
        const row = [];
        for (let i = 0; i <= typed.length; i++) row.push(new Array(target.length + 1).fill(0));
        for (let i = 1; i <= typed.length; i++) {
            for (let j = 1; j <= target.length; j++) {
                row[i][j] = Math.max(row[i - 1][j], row[i][j - 1]);
                if (Math.abs(i - j) <= 2 && typed[i - 1] === target[j - 1]) row[i][j] = Math.max(row[i][j], row[i - 1][j - 1] + 1);
            }
        }
        return row[typed.length][target.length];
    },

    // Adds the typed characters to the run's totals, once. `asked`: how many
    // count; for a code that is not over, only those typed so far.
    tally: function(asked = this.entered.length) {
        const right = this.matches(this.entered, this.targetCode);
        this.totalKeys += asked;
        this.errors += asked - right;
        // v3.223.0: which characters were wrong. A code that is not over: only as far as it was typed.
        if (this.entered) KC.track.line(KC.mission.typetest.align(this.targetCode.slice(0, asked).toUpperCase(), this.entered), true);
        this.entered = "";
        return right;
    },

    // The first mistake in words: "Expected 7, you typed 4."
    mistakeText: function(typed, target) {
        let i = 0;
        while (i < typed.length && typed[i] === target[i]) i++;
        const name = (c) => this.speakChar(c);
        if (i >= typed.length) return `You missed ${name(target[i])}.`;
        const wrong = this.matches(typed.slice(i + 1), target.slice(i + 1));
        const skip = this.matches(typed.slice(i), target.slice(i + 1));
        const extra = this.matches(typed.slice(i + 1), target.slice(i));
        if (typed[i] === target[i + 1] && typed[i + 1] === target[i]
            && 1 + this.matches(typed.slice(i + 2), target.slice(i + 2)) >= Math.max(skip, extra)) return `You swapped ${name(target[i])} and ${name(target[i + 1])}.`;
        if (skip > wrong && skip >= extra) return `You missed ${name(target[i])}.`;
        if (extra > wrong) return `You typed an extra ${name(typed[i])}.`;
        return `Expected ${name(target[i])}, you typed ${name(typed[i])}.`;
    },

    judge: function() {
        const typed = this.entered, target = this.targetCode;
        this.shown = typed;
        const right = this.tally(target.length);
        this.score += right * 10;
        this.dictationId = (this.dictationId || 0) + 1;      // stop a code that is still being read
        this.diag('JUDGE', { typed: typed, right: right });
        if (typed === target) {
            this.state = "DONE";
            this.codesCleared++;
            this.ariaToggle = !this.ariaToggle;
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('powerup');
            this.codeOver(this.ariaToggle ? "Code accepted. Press Space for next code." : "Code verified. Press Space for next code.");
        } else {
            this.state = "FAILED";
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
            const first = target.length - right > 1 ? "First mistake: " : "";
            const text = this.mistakeText(typed, target);
            this.codeOver(`Code rejected. ${right} of ${target.length} correct. ${first}${first ? text[0].toLowerCase() + text.slice(1) : text} Press Space for next code.`);
        }
        this.updateStatus();
        this.updateDisplay();
    },

    isSequence: function() { return this.mode === "sequence"; },

    // v3.61: Best Sequence chain per zone, kept in profile.mission_records.
    getSequenceBest: function() {
        const p = KC.state.profile;
        const rec = p && p.mission_records && p.mission_records[this.id];
        return (rec && rec.sequence_best && rec.sequence_best[this.zone]) || 0;
    },

    updateStatus: function() {
        if (this.isSequence()) {
            const chain = this.codesCleared ? (this.startLength + this.codesCleared - 1) : 0;
            KC.core.updateStatusBar(`LAUNCH CODES SEQUENCE | CHAIN: ${chain} | BEST: ${this.getSequenceBest()}`);
        } else {
            KC.core.updateStatusBar(`LAUNCH CODES | SCORE: ${this.score} | TIME: ${this.timeRemaining}`);
        }
    },

    init: function(config) {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = null;
        
        this.isActive = true;
        this.runNo = (this.runNo || 0) + 1;      // v3.155.0: old timers must not touch a new run
        this.startedAt = Date.now();
        this.score = 0;
        this.totalKeys = 0;
        this.errors = 0;
        this.codesCleared = 0;
        this.timeRemaining = config.time || 120;
        this.codeLength = config.codeLength || 4;
        this.zone = config.zone || "Numbers (Numpad)";
        // v3.43: Gameplay mode. Defaults to legacy Shadow behavior.
        this.mode = (config.mode === "recall" || config.mode === "sequence") ? config.mode : "shadow";
        this.startLength = Math.min(6, Math.max(2, config.startLength || 3));
        this.repeatUsed = false;
        this.chainBroken = false;
        this.targetCode = "";
        this.entered = "";       // v3.198.0: typed so far (Shadow and Recall)
        this.shown = "";
        this.readOut = false;
        if (this.advanceTimer) clearTimeout(this.advanceTimer);
        this.advanceTimer = null;
        this.currentIndex = 0;
        this.state = "WAITING";
        
        // v3.39.4: Diagnostic and ARIA Tracking
        this.lastDiagKey = "";
        this.lastDiagTime = 0;
        this.ariaToggle = false;

        // v3.39.5-fix: Dictation token. Every call to generateCode/dictateCode bumps this.
        // playAudioSequence aborts if its captured token no longer matches, preventing
        // stale chains from writing state="TYPING" mid-dictation of a newer code.
        this.dictationId = 0;

        // v3.39.6-diag: Forensic ring buffer. Captures every dictation emission and
        // every keystroke comparison. Press F2 during the mission to dump to console.
        this._diag = [];
        this._diagMax = 300;
        
        if (this.isSequence()) {
            this.updateStatus();
            KC.els.displayText.innerHTML = `MISSION: LAUNCH CODES - SEQUENCE<br>The Core reads a chain. After the tone, type the whole chain.<br>Each round adds one link. One wrong key breaks the chain.<br>Press SPACE to hear the first chain.<br>Press DOWN ARROW to repeat the chain (once per run).`;
            const intros = (KC.state.profile && KC.state.profile.disabled_intros) || {};
            const story = intros[this.id] ? "" : "The virus knocked out the Core's security lattice. The Core is rebuilding it one link at a time. Echo each chain back after the tone, and it adds a link. ";
            this.say(`Sequence mode. ${story}Starting length ${this.startLength}. Best chain in this zone: ${this.getSequenceBest()}. Press Space to hear the first chain.`);
            return;
        }
        KC.core.updateStatusBar(`LAUNCH CODES | SCORE: 0 | TIME: ${this.timeRemaining}`);
        KC.els.displayText.innerHTML = `MISSION: LAUNCH CODES<br>Press SPACE to dictate the first code.<br>Press DOWN ARROW to repeat code (-10s penalty).`;
        
        KC.core.announce("Launch Codes mission initialized. Press Space to dictate the first code.");
    },

    start: function() {
        // v3.192.0 (Brian): 3, 2, 1, go before the first code, as in the other
        // missions. Until "go" this is still the setup, so Escape cancels it
        // (kc_input.js) and no run is saved. The clock starts after "go".
        this.state = "STARTING";
        this.isActive = false;
        KC.mission.activeHandler = null;
        KC.state.status = "MISSION_START";
        KC.mission.runCountdown(() => {
            this.isActive = true;
            this.startedAt = Date.now();
            KC.mission.activeHandler = this;
            KC.state.status = "ACTIVE_TYPING";
            if (!this.isSequence()) this.startTimer();     // v3.61: Sequence mode is untimed
            this.generateCode();
        });
    },

    startTimer: function() {
        this.timerInterval = setInterval(() => {
            if(!this.isActive) return;
            this.timeRemaining--;
            if(this.timeRemaining <= 0) {
                this.endMission();
            } else {
                KC.core.updateStatusBar(`LAUNCH CODES | SCORE: ${this.score} | TIME: ${this.timeRemaining}`);
                
                // v3.39.5: Alert Double-Beep countdown sequence
                const t = this.timeRemaining;
                if (t === 15 || t === 10 || (t <= 5 && t > 0)) {
                    if (KC.audio && KC.audio.playSynth) KC.audio.playSynth(16);
                }
            }
        }, 1000);
    },

    // v3.39.6-diag: Append a structured event to the forensic ring buffer.
    diag: function(type, data) {
        if (!this._diag) this._diag = [];
        const entry = Object.assign({
            t: new Date().toISOString().slice(11, 23),
            type: type,
            state: this.state,
            dictId: this.dictationId,
            idx: this.currentIndex,
            target: this.targetCode
        }, data || {});
        this._diag.push(entry);
        if (this._diag.length > (this._diagMax || 300)) this._diag.shift();
        // Live mirror so nothing is lost if the page crashes before dump.
        try { console.log('[LAUNCH-DIAG]', entry); } catch(_) {}
    },

    dumpDiag: function() {
        const log = this._diag || [];
        const logStr = JSON.stringify(log, null, 2);

        let ta = document.getElementById('diag-dump-area');
        if (!ta) {
            ta = document.createElement('textarea');
            ta.id = 'diag-dump-area';
            ta.style.position = 'absolute';
            ta.style.top = '10%';
            ta.style.left = '10%';
            ta.style.width = '80%';
            ta.style.height = '80%';
            ta.style.zIndex = '9999';
            ta.style.color = '#00ff00';
            ta.style.backgroundColor = '#000';
            ta.setAttribute('aria-label', 'Diagnostic Log output. The text is automatically selected. Press Control C to copy.');
            document.body.appendChild(ta);
        }
        ta.value = logStr;
        ta.style.display = 'block';
        ta.focus();
        ta.select();

        this.isActive = false; 
        KC.core.announce("Diagnostic log ready. The text is selected. Press Control C to copy, then paste it to the AI. Refresh the browser to clear.");
    },

    generateCode: function() {
        // v3.39.5-fix: Invalidate any in-flight dictation chain BEFORE building the new code.
        this.dictationId = (this.dictationId || 0) + 1;
        if (!this.isActive) return;
        if (this.advanceTimer) { clearTimeout(this.advanceTimer); this.advanceTimer = null; }
        const pool = this.pools[this.zone] || this.pools["Numbers (Numpad)"];
        const pick = () => pool[Math.floor(Math.random() * pool.length)];
        if (this.isSequence()) {
            // v3.61: Same chain each round, plus one new link at the end.
            if (!this.targetCode) {
                for (let i = 0; i < this.startLength; i++) this.targetCode += pick();
            } else {
                this.targetCode += pick();
            }
        } else {
            this.targetCode = "";
            for(let i = 0; i < this.codeLength; i++) {
                this.targetCode += pick();
            }
        }
        this.currentIndex = 0;
        this.entered = "";
        this.state = "DICTATING";
        this.diag('GENERATE', { note: 'New code built', target: this.targetCode });
        this.updateDisplay();
        this.dictateCode();
    },

    dictateCode: function() {
        if(!this.isActive) return;
        this.readOut = false;     // v3.198.0: true once the last character is being said
        
        let str = this.targetCode;
        let chunks = [];
        let i = 0;
        while(i < str.length) {
            let chunkSize = (str.length - i === 4) ? 2 : 3;
            if(str.length === 4) chunkSize = 2;
            chunks.push(str.slice(i, i + chunkSize));
            i += chunkSize;
        }

        let sequence = [];
        
        // v3.33.0: Initial 1200ms delay before dictation begins (+200ms additional SR buffer)
        sequence.push({ type: 'pause', val: 1200 });
        
        chunks.forEach((chunk, cIndex) => {
            for(let char of chunk) {
                sequence.push({ type: 'char', val: char });
            }
            if(cIndex < chunks.length - 1) {
                sequence.push({ type: 'pause', val: 200 });
            }
        });

        // v3.39.5-fix: Capture the current dictation token so the chain can
        // detect if it has been superseded by a newer dictation.
        this.playAudioSequence(sequence, 0, this.dictationId);
    },

    playAudioSequence: function(seq, index, myId) {
        // v3.26.2: Strict abort if mission ends mid-dictation
        if(!this.isActive) return; 

        // v3.39.5-fix: Stale-chain abort. If a newer dictation has started
        // (generateCode or ArrowDown bumped dictationId), this chain is dead.
        if(myId !== this.dictationId) return;
        
        if(index >= seq.length) {
            // v3.39.5-fix: Only promote to TYPING if we're still the active dictation
            // AND the state hasn't been moved elsewhere (e.g. FAILED, DONE, ended).
            if(this.state === "DICTATING") {
                this.state = "TYPING";
                // v3.43: Recall Mode end-of-dictation "Go" cue. Shadow mode plays nothing.
                // v3.43.2: Triple-fire for phase-aligned waveform summing (amplitude boost).
                if ((this.mode === "recall" || this.mode === "sequence") && KC.audio && KC.audio.playSynth) {
                    KC.audio.playSynth(23);
                    KC.audio.playSynth(23);
                    KC.audio.playSynth(23);
                }
            }
            return;
        }
        let item = seq[index];
        if(item.type === 'pause') {
            setTimeout(() => this.playAudioSequence(seq, index + 1, myId), item.val);
        } else {
            let audioPath = this.getCharAudio(item.val);
            if (index === seq.length - 1) this.readOut = true;
            // v3.39.6-diag: Log every dictation emission. char = the character the engine
            // BELIEVES it is announcing. path = the audio file actually played. If these
            // disagree with what the user hears, the audio_bank is mismapped.
            this.diag('DICTATE_EMIT', {
                char: item.val,
                path: audioPath || '(TTS fallback)',
                seqIdx: index
            });
            if (audioPath) {
                if(!audioPath.endsWith(".mp3")) audioPath += ".mp3";
                let snd = new Audio(audioPath);
                snd.volume = 1.0;
                snd.play().catch(e => {
                    console.warn("Audio playback failed, using fallback TTS.");
                    KC.core.announce(item.val);
                });
            } else {
                KC.core.announce(item.val); 
            }
            
            let charDelay = 500;
            if (!/[a-zA-Z0-9]/.test(item.val)) {
                charDelay = 1000;
            }
            setTimeout(() => this.playAudioSequence(seq, index + 1, myId), charDelay);
        }
    },

    handleInput: function(e) {
        // v3.42.1: S4 Ghost-Key Filter. Must be the absolute first gate.
        if (e.repeat) return;

        if(!this.isActive) return;

        // v3.40.3: PageUp accessible dump
        if (e.key === "PageUp") {
            e.preventDefault();
            this.dumpDiag();
            return;
        }

        // v3.39.4: Diagnostic Trap (Does NOT block input)
        const now = Date.now();
        const delta = now - this.lastDiagTime;
        if (e.key === this.lastDiagKey && delta < 60) {
            KC.core.announce(`Duplicate detected. Gap was ${delta} milliseconds.`);
        }
        this.lastDiagKey = e.key;
        this.lastDiagTime = now;

        if (e.key === " ") {
            if(!this.timerInterval && this.state === "WAITING") {
                this.start();
                return;
            }
            if (this.isSequence()) return; // v3.61: rounds advance on their own
            if(this.state === "DONE" || this.state === "FAILED") {
                this.generateCode();
            } else if (this.entered && this.readOut) {
                this.judge();      // v3.198.0: the player skipped one and is done
            }
            return;
        }

        // v3.43.1: S1 Whitelist Guard. Only the two live-input states pass through.
        // STARTING/DICTATING (before tone) are gated by recall mode below; DONE/FAILED/
        // WAITING/STARTING are all correctly rejected here.
        const allow = (this.state === "TYPING" || this.state === "DICTATING");
        if (!allow) {
            // v3.197.2: typed on after the code was over; forget that too.
            if (!this.isSequence() && e.key.length === 1 && (this.state === "DONE" || this.state === "FAILED")) this._armOver();
            return;
        }

        if (e.key === "ArrowDown" && this.isSequence()) {
            if (this.repeatUsed) {
                if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
                this.say("Repeat already used this run.");
                return;
            }
            this.repeatUsed = true;
            this.say("Repeating the chain. That was your one repeat.");
            this.currentIndex = 0;
            this.dictationId = (this.dictationId || 0) + 1;
            this.state = "DICTATING";
            this.updateDisplay();
            setTimeout(() => { if (this.isActive && this.state === "DICTATING") this.dictateCode(); }, 1200);
            return;
        }

        if (e.key === "ArrowDown") {
            this.timeRemaining -= 10;
            if (this.timeRemaining <= 0) {
                this.timeRemaining = 0;
                this.endMission();
                return;
            }
            
            KC.core.announce("Time penalty. Repeating code.");
            KC.core.updateStatusBar(`LAUNCH CODES | SCORE: ${this.score} | TIME: ${this.timeRemaining}`);

            // v3.39.5-fix: PRIMARY DESYNC FIX. Re-dictating the same code without
            // resetting currentIndex caused targetCode[N] to be compared against
            // the FIRST char the user heard. Reset position pointer + invalidate
            // any in-flight chain before kicking off the new dictation.
            this.tally();
            this.currentIndex = 0;
            this.dictationId = (this.dictationId || 0) + 1;
            this.state = "DICTATING";
            this.updateDisplay();
            this.dictateCode();
            return;
        }

        if (e.key.length === 1) {
            if(this.zone === "Numbers (Numpad)" && !e.code.startsWith("Numpad")) {
                if(KC.audio && KC.audio.playSound) KC.audio.playSound('error');
                return;
            }
            if(this.zone === "Numbers (Number Row)" && !e.code.startsWith("Digit")) {
                if(KC.audio && KC.audio.playSound) KC.audio.playSound('error');
                return;
            }

            // v3.43: RECALL MODE — Early Launch Penalty.
            // In recall mode, any zone-valid keystroke fired during DICTATING is an
            // early launch: -10s, wipe input buffer (currentIndex = 0), buzz, and
            // announce. The audio dictation is NOT aborted; the user must wait for
            // the synth_23 "Go" cue and re-type the code from the start.
            // Sentinel S2: dictationId is intentionally NOT bumped — we want the
            // current chain to keep running so the cue still fires at the end.
            // Sentinel S3: currentIndex reset to 0 to keep evaluation aligned.
            // v3.61: Sequence mode — same wait-for-tone rule, but no time penalty.
            if (this.isSequence() && this.state === "DICTATING") {
                this.currentIndex = 0;
                this.diag('EARLY_LAUNCH', { rawKey: e.key, rawCode: e.code });
                if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
                this.say("Wait for the tone, then type the whole chain.");
                this.updateDisplay();
                return;
            }

            if (this.mode === "recall" && this.state === "DICTATING") {
                this.timeRemaining -= 10;
                if (this.timeRemaining <= 0) {
                    this.timeRemaining = 0;
                    this.endMission();
                    return;
                }
                this.currentIndex = 0;
                this.diag('EARLY_LAUNCH', { rawKey: e.key, rawCode: e.code });
                KC.core.updateStatusBar(`LAUNCH CODES | SCORE: ${this.score} | TIME: ${this.timeRemaining}`);
                if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
                KC.core.announce("Early launch! 10 second penalty.");
                this.updateDisplay();
                return;
            }

            if (!this.isSequence()) {
                this.entered += e.key.toUpperCase();
                if (this.entered.length >= this.targetCode.length) { this.judge(); return; }
                // The same click for right and wrong. None while the code is read (v3.40.4).
                if (this.state !== "DICTATING" && KC.audio && KC.audio.playSound) KC.audio.playSound('click');
                this.updateDisplay();
                return;
            }

            // Sequence from here on: one wrong key breaks the chain.
            this.totalKeys++;
            let typedChar = e.key.toUpperCase();
            let targetChar = this.targetCode[this.currentIndex].toUpperCase();

            // v3.39.6-diag: Log every comparison. This is the smoking gun row.
            this.diag('KEY_COMPARE', {
                typed: typedChar,
                expected: targetChar,
                rawKey: e.key,
                rawCode: e.code,
                match: (typedChar === targetChar)
            });
            
            if (typedChar === targetChar) {
                KC.track.hit(targetChar.toLowerCase());
                this.currentIndex++;
                if (this.currentIndex === this.targetCode.length) {
                    this.state = "DONE";
                    this.codesCleared++;

                    // v3.40.4: If the user out-typed the dictation, kill the
                    // remaining audio chain so it doesn't bleed over the
                    // success announcement.
                    this.dictationId = (this.dictationId || 0) + 1;
                    
                    if (this.isSequence()) {
                        this.score += (this.targetCode.length * 10);
                        const len = this.targetCode.length;
                        this.updateStatus();
                        this.updateDisplay();
                        if (len % 5 === 0) {
                            if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
                            this.say(`Chain ${len} locked. Next link coming.`);
                        } else {
                            if (KC.audio && KC.audio.playSound) KC.audio.playSound('click');
                            this.say(`Link ${len} locked.`);
                        }
                        const myId = this.dictationId;
                        this.advanceTimer = setTimeout(() => {
                            this.advanceTimer = null;
                            if (this.isActive && this.state === "DONE" && this.dictationId === myId) this.generateCode();
                        }, 1800);
                        return;
                    }
                } else {
                    // v3.40.4: Suppress per-keystroke click while audio is still
                    // dictating, so type-along doesn't crowd the announcement channel.
                    if(this.state !== "DICTATING" && KC.audio && KC.audio.playSound) {
                        KC.audio.playSound('click');
                    }
                }
            } else {
                KC.track.miss(targetChar.toLowerCase(), typedChar.toLowerCase());
                this.state = "FAILED";
                this.errors++;

                // v3.40.4: Kill any in-flight dictation chain so remaining digits
                // don't keep announcing over the rejection message.
                this.dictationId = (this.dictationId || 0) + 1;

                if (this.isSequence()) {
                    this.chainBroken = true;
                    if (KC.audio && KC.audio.playSound) KC.audio.playSound('failure');
                    this.updateDisplay();
                    this.say(`Chain broken at link ${this.currentIndex + 1} of ${this.targetCode.length}. Expected ${this.speakChar(targetChar)}, you typed ${this.speakChar(typedChar)}.`);
                    const run = this.runNo;
                    setTimeout(() => { if (this.isActive && this.runNo === run) this.endMission(); }, 3500);
                    return;
                }
            }
            this.updateDisplay();
        }
    },

    updateDisplay: function() {
        let displayHTML = this.isSequence() ? `MISSION: LAUNCH CODES - SEQUENCE<br><br>` : `MISSION: LAUNCH CODES<br><br>`;
        if (this.isSequence()) displayHTML += `CHAIN LENGTH: ${this.targetCode.length} | BEST: ${this.getSequenceBest()}<br>`;
        displayHTML += `TARGET: [ENCRYPTED]<br>`;
        
        // Shadow and Recall show what was typed, mistakes too.
        const over = this.state === "DONE" || this.state === "FAILED";
        const typedPart = (this.isSequence() ? this.targetCode.substring(0, this.currentIndex) : over ? this.shown : this.entered)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;");
        
        if (this.state === "FAILED" && this.isSequence()) {
            displayHTML += `INPUT: ${typedPart}[X] - CHAIN BROKEN`;
        } else if (this.state === "DONE" && this.isSequence()) {
            displayHTML += `INPUT: ${typedPart} - LINK LOCKED<br><br>Next link coming.`;
        } else if (this.state === "FAILED") {
            displayHTML += `INPUT: ${typedPart} - REJECTED<br><br>Press SPACE for next code.`;
        } else if (this.state === "DONE") {
            displayHTML += `INPUT: ${typedPart} - ACCEPTED<br><br>Press SPACE for next code.`;
        } else {
            displayHTML += `INPUT: ${typedPart}_`;
        }
        
        KC.els.displayText.innerHTML = displayHTML;
    },

    endMission: function() {
        if (!this.isActive) return; // v3.61: guard double end (broken chain timer + Escape)
        if (!this.isSequence()) this.tally();    // v3.198.0: the code time ran out on
        this.isActive = false;
        clearInterval(this.timerInterval);
        this.timerInterval = null;
        clearTimeout(this.overTimer);
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report", 1);   // v3.197.2
        if (this.advanceTimer) { clearTimeout(this.advanceTimer); this.advanceTimer = null; }
        this.dictationId = (this.dictationId || 0) + 1;
        if (KC.mission) KC.mission.activeHandler = null;

        // Triple-Staggered Spatial Explosion Sequence
        const availableExplosions = [1, 2, 3, 4, 5, 6, 7];
        const picks = [];
        while(picks.length < 3) {
            const idx = Math.floor(Math.random() * availableExplosions.length);
            picks.push(availableExplosions.splice(idx, 1)[0]);
        }

        // Shot 1: Center (0) at 0ms
        KC.audio.playPannedSFX(`explode_${picks[0]}`, 0);

        // Shot 2: 60% Left (-0.6) after 300ms (150ms + 150ms injection)
        setTimeout(() => {
            KC.audio.playPannedSFX(`explode_${picks[1]}`, -0.6);
        }, 300);

        // Shot 3: 75% Right (0.75) after 700ms (300ms + 250ms + 150ms injection)
        setTimeout(() => {
            KC.audio.playPannedSFX(`explode_${picks[2]}`, 0.75);
        }, 700);

        let acc = 0;
        if (this.totalKeys > 0) {
            acc = ((this.totalKeys - this.errors) / this.totalKeys) * 100;
        }
        
        // v3.120.0: one payout rule (KC.economy). The run ends when time runs out.
        if (KC.state.profile && typeof KC.state.profile.data_blocks === "number") {
            const p = KC.state.profile;   // v3.60.0: move stray old blocks into the wallet
            if (!p.wallet) p.wallet = { data_blocks: 0 };
            p.wallet.data_blocks = (p.wallet.data_blocks || 0) + p.data_blocks;
            delete p.data_blocks;
        }
        const pay = KC.economy.pay({
            id: this.id, name: "Launch Codes", level: this.isSequence() ? "sequence" : this.codeLength,
            keySet: (KC.mission.regionsLaunch[(KC.state.missionParams || {}).regionMode || 0] || {}).name,
            // v3.169.0: Sequence has no Length row, so a chain of 7 or more counts as a full run.
            length: this.isSequence() ? (this.codesCleared && this.startLength + this.codesCleared - 1 >= 7 ? 1 : 0) : undefined,
            keys: this.totalKeys, errors: this.errors, result: "finished"
        });
        let blocksEarned = pay.blocks;
        this.numbersNote = pay.numbers;                       // v3.196.0: number row keys for The Core
        
        KC.state.status = "REPORT";
        if (this.isSequence()) {
            this.sequenceReport(acc, blocksEarned);
            return;
        }
        KC.state.reportLines = [
            ">> LAUNCH CODES: AFTER ACTION REPORT <<",
            "STATUS: TIME EXPIRED",
            `CODES CLEARED: ${this.codesCleared}`,
            `KEYSTROKES: ${this.totalKeys}`,
            `ERRORS: ${this.errors}`,
            `ACCURACY: ${acc.toFixed(1)}%`,
            `FINAL SCORE: ${this.score}`,
            `REWARD: ${blocksEarned} Data Blocks`,
            `>> NEW BALANCE: ${(KC.state.profile && KC.state.profile.wallet) ? KC.state.profile.wallet.data_blocks : 0} Data Blocks <<`,
            ...(this.numbersNote ? [this.numbersNote.toUpperCase()] : []),
            KC.RESULTS_EXIT_LINE   // v3.94.0: the last review line is the exit instruction
        ];
        KC.state.reportIndex = 0;
        
        let reportHTML = KC.state.reportLines.join("<br>") + "<br><br>[Up/Down: Review Report]";
        KC.els.displayText.innerHTML = reportHTML;
        
        setTimeout(() => {
            if (KC.state.status !== "REPORT") return;   // v3.60.0: player already left the report
            KC.core.announce(`Time expired. Mission Complete. Final Score: ${this.score}. Earned ${blocksEarned} Data Blocks. ${this.numbersNote ? this.numbersNote + " " : ""}Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
        }, 4000);
    },

    // v3.61: Sequence mode results. Longest chain = the longest chain typed back in full.
    sequenceReport: function(acc, blocksEarned) {
        const longest = this.codesCleared ? (this.startLength + this.codesCleared - 1) : 0;
        const oldBest = this.getSequenceBest();
        const isRecord = longest > oldBest;
        const p = KC.state.profile;
        if (p) {
            p.mission_records = p.mission_records || {};
            const rec = p.mission_records[this.id] || {};
            rec.sequence_best = rec.sequence_best || {};
            rec.sequence_runs = (rec.sequence_runs || 0) + 1;
            if (isRecord) rec.sequence_best[this.zone] = longest;
            p.mission_records[this.id] = rec;
            KC.core.saveProgress();
        }
        const status = this.chainBroken ? "CHAIN BROKEN" : "RUN ENDED";
        KC.state.reportLines = [
            ">> LAUNCH CODES SEQUENCE: AFTER ACTION REPORT <<",
            `STATUS: ${status}`,
            `ZONE: ${this.zone}`,
            `LONGEST CHAIN: ${longest}`,
            isRecord ? `NEW RECORD! (Previous best: ${oldBest})` : `BEST CHAIN: ${oldBest}`,
            `ROUNDS CLEARED: ${this.codesCleared}`,
            `ACCURACY: ${acc.toFixed(1)}%`,
            `REWARD: ${blocksEarned} Data Blocks`,
            `>> NEW BALANCE: ${(p && p.wallet) ? p.wallet.data_blocks : 0} Data Blocks <<`,
            ...(this.numbersNote ? [this.numbersNote.toUpperCase()] : []),
            KC.RESULTS_EXIT_LINE   // v3.94.0: the last review line is the exit instruction
        ];
        KC.state.reportIndex = 0;
        KC.els.displayText.innerHTML = KC.state.reportLines.join("<br>") + "<br><br>[Up/Down: Review Report]";
        const recordText = isRecord ? "New record! " : "";
        setTimeout(() => {
            if (KC.state.status !== "REPORT") return;
            this.say(`${status === "CHAIN BROKEN" ? "Chain broken." : "Run ended."} Longest chain: ${longest}. ${recordText}Earned ${blocksEarned} Data Blocks. ${this.numbersNote ? this.numbersNote + " " : ""}Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`);
        }, 4000);
    }
};
