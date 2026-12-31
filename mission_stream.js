/* mission_stream.js - v3.201.0 */

KC.handlers.stream = {
    // State
    isActive: false,
    buffer: [],      
    dropTimer: null, 
    phaseTimer: null,
    startTime: 0,    
    
    // Config
    maxSize: 6,     
    currentSpeed: 1600, 
    initialSpeed: 1600,
    phaseDuration: 10000, 
    winTime: 30000,  
    activeKeys: "",  
    
    // Stats
    phase: 1,
    score: 0,
    
    stop: function() {
        this.isActive = false;
        if (this.dropTimer) clearTimeout(this.dropTimer);
        this.dropTimer = null;
        if (this.phaseTimer) clearTimeout(this.phaseTimer);
        this.phaseTimer = null;
        this.pausedAt = 0;
        this.breakTo = 0;
        this.closing = false;
        this.buffer = [];
    },

    // v3.200.0 (Brian): the time is up. Nothing more drops; clearing what is left
    // wins. Before, characters kept coming until the queue happened to be empty.
    IDLE_MS: 5000,
    closeStream: function() {
        if (this.buffer.length === 0) { this.endMission(true); return; }
        if (!this.closing) {
            this.closing = true;
            KC.core.announce(`Time. Nothing more is coming. Clear the last ${this.buffer.length}.`);
            this.render();
        } else this.speakTarget(this.buffer[0].char);         // no key for a while
        this.waitForKey();
    },
    waitForKey: function() {
        clearTimeout(this.dropTimer);
        this.dropTimer = setTimeout(() => this.triggerDrop(), this.IDLE_MS);
    },

    // v3.199.1 (Brian): characters kept dropping while the game was paused, so a
    // run failed with no key accepted. From KC.input, when focus leaves the page.
    pause: function() {
        if (this.ending || this.pausedAt || !(this.isActive || this.breakTo)) return;
        this.pausedAt = Date.now();
        clearTimeout(this.dropTimer);
        clearTimeout(this.phaseTimer);
        this.dropTimer = this.phaseTimer = null;
    },

    // Enter carries on: the time away never happened, and the target is said again.
    resume: function() {
        if (!this.pausedAt) return;
        const away = Date.now() - this.pausedAt, left = this.breakEnds - this.pausedAt;
        this.pausedAt = 0;
        this.startTime += away;
        KC.state.stats.startTime += away;
        if (this.breakTo) {
            this.breakEnds += away;
            this.phaseTimer = setTimeout(() => this.resumeStream(this.breakTo), Math.max(1000, left));
            return;
        }
        this.dropTimer = setTimeout(() => {
            if (this.buffer.length > 0) {
                this.buffer[0].activeTime = Date.now();
                this.speakTarget(this.buffer[0].char);
            }
            this.dropTimer = setTimeout(() => this.triggerDrop(), this.currentSpeed);
        }, 1000);                                             // after "Resumed."
    },

    start: function(lesson) {
        this.stop(); 
        this.isActive = false; 
        this.ending = false;     // v3.155.0: true while the report is on its way
        this.phase = 1;
        this.score = 0;
        
        // Reset Global Stats
        KC.state.status = "ACTIVE_TYPING";
        KC.state.stats = { startTime: Date.now(), totalKeys: 0, errors: 0, missed: {} };
        KC.state.currentStreak = 0;
        KC.state.missionMaxStreak = 0;

        // 1. Difficulty -> Base Speed
        const diff = KC.state.missionParams.difficulty || 1;
        const diffMap = [1600, 1400, 1200, 1000, 800];
        this.currentSpeed = diffMap[diff - 1] || 1600;
        this.initialSpeed = this.currentSpeed;
        
        // 2. Length -> Phase Duration
        const mode = KC.state.missionParams.lengthMode || 0;
        if (mode === 0) this.phaseDuration = 10000;       
        else if (mode === 1) this.phaseDuration = 20000;  
        else this.phaseDuration = 30000;                 
        
        this.winTime = this.phaseDuration * 3;

        // 3. Centralized Keyboard Mapping
        this.activeKeys = KC.mission.getActiveKeys();
        
        // v3.177.0 (Brian): kc_mission_core.js has already played 3, 2, 1, go;
        // counting again here made players hear it twice.
        this.render();
        this.startPhaseBreak(1);
        // v3.199.1: focus left during 3, 2, 1, so no key would arrive.
        if (!document.hasFocus()) KC.input.handleFocusLoss();
    },

    startPhaseBreak: function(targetPhase) {
        this.isActive = false;
        if (this.dropTimer) {
            clearTimeout(this.dropTimer);
            this.dropTimer = null;
        }
        this.buffer = [];
        
        if (targetPhase > 1) {
            this.playResonanceCascade();
        }
        
        KC.audio.playAudio("phase_" + targetPhase + "_snu", "Phase " + targetPhase);
        
        this.breakTo = targetPhase;
        this.breakEnds = Date.now() + 4000;
        this.phaseTimer = setTimeout(() => { 
            this.resumeStream(targetPhase); 
        }, 4000);
    },

    resumeStream: function(targetPhase) {
        this.phase = targetPhase;
        this.breakTo = 0;
        
        if (targetPhase === 1) {
            this.startTime = Date.now();
        } else {
            this.startTime += 4000; // Offset timer so the break doesn't drain the clock
        }
        
        this.isActive = true;
        this.triggerDrop();
    },

    // Custom Web Audio Drops based on Severity
    playDropSound: function(severity) {
        if (!KC.audio.ctx) return;
        if (KC.audio.ctx.state === 'suspended') KC.audio.ctx.resume();
        
        const osc = KC.audio.ctx.createOscillator();
        const gain = KC.audio.ctx.createGain();
        osc.connect(gain);
        gain.connect(KC.audio.ctx.destination);
        const now = KC.audio.ctx.currentTime;
        
        if (severity <= 3) {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (severity === 4) {
            osc.type = 'square';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(50, now + 0.15);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.15);
        } else if (severity >= 5) {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.linearRampToValueAtTime(100, now + 0.2);
            gain.gain.setValueAtTime(0.4, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
            osc.start(now);
            osc.stop(now + 0.2);
        }
    },

    // v3.45.1: Harmonic cascade played at the start of each new phase.
    playResonanceCascade: function() {
        if (!KC.audio.ctx) return;
        if (KC.audio.ctx.state === 'suspended') KC.audio.ctx.resume();
        const now = KC.audio.ctx.currentTime;
        [1,2,3,4,5,6,7,8].forEach((n, i) => {
            const osc = KC.audio.ctx.createOscillator();
            const gain = KC.audio.ctx.createGain();
            osc.type = 'sine';
            const t = now + (i * 0.28);
            const dur = 1.5 - (i * 0.12);
            osc.frequency.setValueAtTime(110 * n, t);
            gain.gain.setValueAtTime(0.12, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + dur);
            osc.connect(gain); gain.connect(KC.audio.ctx.destination);
            osc.start(t); osc.stop(t + dur);
        });
    },

    triggerDrop: function() {
        if (!this.isActive) return;
        if (this.phase === 3 && Date.now() - this.startTime >= this.winTime) { this.closeStream(); return; }

        const charIndex = Math.floor(Math.random() * this.activeKeys.length);
        const char = this.activeKeys[charIndex];
        
        this.buffer.push({ char: char, activeTime: null });
        const size = this.buffer.length;

        // Custom Escalating Audio
        this.playDropSound(size);

        // TTS Warning Triggers
        if (size === 4) KC.core.announce("Warning.");
        if (size === 5) KC.core.announce("Critical.");

        if (size === 1) {
            this.buffer[0].activeTime = Date.now();
            KC.track.ask();
            this.speakTarget(char);
        }

        this.render();

        if (size >= this.maxSize) {
            this.triggerOverflow();
            return;
        }

        if (this.dropTimer) clearTimeout(this.dropTimer);
        this.dropTimer = setTimeout(() => this.triggerDrop(), this.currentSpeed);
    },

    handleInput: function(e) {
        // v3.42.2: S4 Ghost-Key Filter. Must be the absolute first gate.
        if (e.repeat) return;

        if (!this.isActive) return;
        const inputChar = e.key.toLowerCase();
        
        if (inputChar === "escape") return;
        if (["shift", "control", "alt", "capslock", "tab", "meta"].includes(e.key.toLowerCase())) return;

        if (inputChar === " ") {
            if (this.buffer.length > 0) {
                KC.core.announce(`Queue at ${this.buffer.length}. Target is ${this.buffer[0].char.toUpperCase()}`);
            } else {
                KC.core.announce("Buffer empty.");
            }
            return;
        }

        if (this.buffer.length > 0) {
            const target = this.buffer[0];
            
            KC.state.stats.totalKeys++;   // v3.196.2: wrong keys too, as in every other mission

            // v3.196.2: named keys such as "Enter" and "Home" have capitals in the key sets.
            if (inputChar === target.char.toLowerCase()) {
                // Correct
                KC.track.hit(KC.handlers.reflex._trackName(target.char), true);
                KC.state.currentStreak++;
                if (KC.state.currentStreak > KC.state.missionMaxStreak) {
                    KC.state.missionMaxStreak = KC.state.currentStreak;
                }
                
                const rt = Date.now() - target.activeTime;
                this.awardScore(rt);
                
                KC.audio.playSound('success');
                this.buffer.shift(); 
                
                if (this.buffer.length > 0) {
                    this.buffer[0].activeTime = Date.now();
                    KC.track.ask();
                    this.speakTarget(this.buffer[0].char);
                }
                
                this.checkGameState();
                
            } else {
                // Incorrect
                KC.track.miss(KC.handlers.reflex._trackName(target.char), KC.handlers.reflex._trackName(e.key));
                KC.state.stats.errors++;
                if (this.buffer[0]) { const m = KC.state.stats.missed || (KC.state.stats.missed = {}); const t = String(this.buffer[0].char).toLowerCase(); m[t] = (m[t] || 0) + 1; }   // v3.120.0
                KC.state.currentStreak = 0;
                this.score -= 50; 
                
                KC.audio.playSound('error');
                this.speakTarget(target.char);
            }
        } else {
            KC.audio.playSound('error');
        }
        
        if (this.closing && this.isActive) this.waitForKey();
        this.render();
    },

    checkGameState: function() {
        const elapsed = Date.now() - this.startTime;
        
        if (elapsed >= this.winTime && this.buffer.length === 0) {
            this.endMission(true);
            return;
        }
        
        if (elapsed >= this.phaseDuration * 2 && this.phase === 2) {
            this.startPhaseBreak(3);
        } else if (elapsed >= this.phaseDuration && this.phase === 1) {
            this.startPhaseBreak(2);
        }
    },

    awardScore: function(rt) {
        if (rt < 500) {
            this.score += 100; 
        } else if (rt < 1000) {
            this.score += 50;  
        } else {
            this.score += 20;  
        }
    },

    speakTarget: function(char) {
        const isBelle = (KC.state.missionParams && KC.state.missionParams.voice === "Belle");
        let audioKey = "";

        if (isBelle) {
            if (/^[0-9]$/.test(char)) {
                audioKey = `num_${char}_snu`;
            } else if (/^[a-zA-Z]$/.test(char)) {
                audioKey = `char_${char.toLowerCase()}_snu`;
            } else if (/^F\d+$/.test(char)) {
                audioKey = `fun_${char.slice(1)}_snu`;   // v3.197.1
            } else {
                const symMapSnu = {
                    "!": "sym_exclamation_point", "@": "sym_at_symbol", "#": "sym_hash",
                    "$": "sym_dollar_sign", "%": "sym_percent", "^": "sym_carat",
                    "&": "sym_ampersand", "*": "sym_asterisk", "(": "sym_open_parenthesis",
                    ")": "sym_closed_parenthesis", "-": "sym_dash", "=": "sym_equals",
                    "/": "sym_forward_slash", "?": "sym_question_mark", "+": "sym_plus",
                    ".": "sym_period",
                    "Enter": "mod_enter", "Insert": "mod_insert", "Delete": "mod_delete", "Home": "mod_home", "End": "mod_end",
                    "PageUp": "mod_page_up", "PageDown": "mod_page_down", "ArrowUp": "mod_up_arrow", "ArrowDown": "mod_down_arrow",
                    "ArrowLeft": "mod_left_arrow", "ArrowRight": "mod_right_arrow"
                };
                if (symMapSnu[char]) {
                    audioKey = `${symMapSnu[char]}_snu`;
                }
            }
        } else {
            audioKey = "char_" + char.toLowerCase();
        }

        // v3.197.0: Amelia says a key that Belle has no clip for.
        if (!(GAME_DATA.audio_bank || {})[audioKey]) audioKey = "char_" + char.toLowerCase();

        if (audioKey && GAME_DATA.audio_bank && GAME_DATA.audio_bank[audioKey]) {
            KC.audio.playSFX(audioKey);
        } else {
            KC.core.announce(char.toUpperCase());
        }
    },

    // v3.201.0 (Brian): an overflow after phase 1 with clean typing is not a failure.
    partlyDone: function() {
        const s = KC.state.stats;
        return this.phase >= 2 && s.totalKeys > 0
            && Math.round((s.totalKeys - s.errors) / s.totalKeys * 100) >= KC.economy.TABLE.cleanWin;
    },

    triggerOverflow: function() {
        const partly = this.partlyDone();
        this.stop(); 
        this.ending = true;
        
        KC.core.announce(partly ? `Buffer overflow in phase ${this.phase}.` : "BUFFER OVERFLOW. SYSTEM CRASH.");
        const randSad = Math.floor(Math.random() * 6) + 1;
        KC.audio.playSFX(`8bit_sadness${randSad}`);
        
        setTimeout(() => {
            if (partly) KC.mission.completeLesson("partial");
            else KC.mission.triggerMissionFail();
        }, 1500);
    },

    endMission: function(success) {
        this.stop(); 
        
        if (success) {
            this.ending = true;
            let performanceKey = (this.score > 2000) ? "triumph" : "neutral";
            const randNum = Math.floor(Math.random() * 6) + 1;
            KC.audio.playSFX(`8bit_${performanceKey}${randNum}`);

            // v3.120.0: paid by KC.economy in completeLesson (one rule for every mission).
            
            setTimeout(() => {
                KC.mission.completeLesson();
            }, 4000);
        }
    },

    render: function() {
        const displayBuffer = this.buffer.map(item => item.char).join(" ").toUpperCase();
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const remaining = Math.floor((this.winTime - (Date.now() - this.startTime)) / 1000);
        const safeRem = this.closing ? 0 : remaining > 0 ? remaining : (this.winTime/1000);

        let content = `>> DATA DUMP: PHASE ${this.phase} <<\n`;
        content += `TIME REMAINING: ${safeRem}s\n`;
        content += `SCORE: ${this.score}\n`;
        content += `BUFFER LOAD: ${this.buffer.length} / ${this.maxSize}\n\n`;
        content += `[ ${displayBuffer} ]`;
        
        KC.els.displayText.textContent = content;
    }
};