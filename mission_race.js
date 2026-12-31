/* mission_race.js - v3.177.0 */

KC.handlers.race = {
    // State
    // sequence: [], // v2.77: Replaced with getNextWord
    currentIndex: 0,
    playerScore: 0,
    ckScore: 0,
    inputBuffer: "",
    currentWord: "", // v2.77
    
    // Stats Tracking
    startTime: 0,
    totalKeys: 0,
    errors: 0,
    
    // AI State
    ckTimer: null,
    ckProgress: 0,
    ckSpeed: 600, // ms per keystroke
    
    // Settings
    isActive: false,

    // v3.177.0 (Brian): Commander Keyboard's voice is 33% quieter than the others.
    CK_VOLUME: 0.67,

    // v3.177.0 (Brian): three voices at once is a lot for a new player, so words
    // are spelled by themselves only when the Word spelling row is On. Tab and
    // Slash spell on demand either way.
    spellingOn: function() {
        const p = KC.state.profile;
        return !!(p && p.settings && p.settings.race_spelling === true);
    },

    // v3.173.0 (Brian): help with the top row keys in the Garbage Deck's words.
    // After COACH_AFTER misses of one key, Belle says its finger guide before the
    // next word (at most COACH_MAX times a key). The results suggest where to
    // learn the keys after TIP_AFTER misses.
    HELP_KEYS: "eiouy",
    COACH_AFTER: 3,
    COACH_MAX: 2,
    TIP_AFTER: 4,
    STALL_MS: 2000,      // stuck this long in front of a help key when he wins is a miss too
    helpOn: false,
    missed: {},          // every letter missed in this race, for the session log
    coachCount: {},      // misses of a help key since its last guide
    coached: {},         // guides given
    coaching: null,      // { key, since } while Belle talks
    typedAt: 0,
    between: false,      // the word is decided and the next one has not started

    start: function(lesson) {
        this.isActive = true;
        this.playerScore = 0;
        this.ckScore = 0;
        this.currentIndex = 0;
        this.inputBuffer = "";
        this.startTime = Date.now();
        this.totalKeys = 0;
        this.errors = 0;
        this.missed = {};
        this.coachCount = {};
        this.coached = {};
        this.coaching = null;
        this.between = false;
        
        KC.state.currentStreak = 0;
        KC.state.missionMaxStreak = 0;
        
        const diff = KC.state.missionParams.difficulty || 1;
        this.ckSpeed = 2400 - (diff * 400); 
        
        const modeParams = KC.state.missionParams || {};
        const rMode = modeParams.regionMode || 0;
        this.helpOn = rMode === 0;
        
        // v2.85: Smart Voice Routing & Strict Universal Junie Enforcement
        const allAudioKeys = Object.keys(GAME_DATA.audio_bank).filter(k => k.startsWith('word_'));
        
        let pool = [];
        this.audioMap = {}; 

        for (let k of allAudioKeys) {
            // Extract the raw text word
            let rawWord = k.replace('word_ju_', '').replace('word_', '').replace('_ju', '');
            let isJunie = k.includes('_ju');
            
            // Universal Enforcement: ALL words in this mission MUST be a Junie recording
            if (!isJunie) continue;
            
            // --- v3.21.2 FIX: Correctly pass the "race" string to target the proper array ---
            if (KC.mission.isWordInZone(rawWord, rMode, "race")) {
                if (!pool.includes(rawWord)) {
                    pool.push(rawWord);
                }
                // Save the exact audio key so the engine knows which mp3 to play
                this.audioMap[rawWord] = k; 
            }
        }
        
        if (pool.length === 0) pool = ["error", "empty", "pool"];

        // v2.84: No-Repeat Shuffle Bag Logic & Dynamic Length
        this.sequence = [];
        let shuffleBag = [];
        const targetLength = lesson.drill_length || 20;

        for (let i = 0; i < targetLength; i++) {
            // Refill the bag if it is empty
            if (shuffleBag.length === 0) {
                shuffleBag = [...pool];
            }
            
            // Pull a random word from the bag and remove it
            const randIdx = Math.floor(Math.random() * shuffleBag.length);
            const selectedWord = shuffleBag.splice(randIdx, 1)[0];
            
            this.sequence.push(selectedWord);
        }

        // Sync sessionPool for getNextWord compatibility
        this.sessionPool = [...this.sequence];
        this.currentWords = pool; 

        this.render();
        this.startRound();
    },

    getNextWord: function() {
        if (!this.sessionPool || this.sessionPool.length === 0) {
            this.sessionPool = [...this.currentWords]; 
        }
        if (this.sessionPool.length === 0) return "error";
        const randomIndex = Math.floor(Math.random() * this.sessionPool.length);
        return this.sessionPool.splice(randomIndex, 1)[0];
    },

    startRound: function() {
        if (!this.isActive) return;
        
        KC.state.status = "ACTIVE_TYPING"; 
        
        if (this.currentIndex >= (KC.state.activeLesson.drill_length || 14)) {
            this.endRace();
            return;
        }

        const stuckKey = this.coachDue();
        if (stuckKey) { this.coach(stuckKey); return; }

        const word = this.getNextWord();
        if (!word || word === "error") {
            this.endRace(); // End if no words are available
            return;
        }
        this.currentWord = word;
        this.inputBuffer = "";
        this.typedAt = Date.now();
        this.between = false;
        this.ckProgress = 0;
        
        // v2.85: Use the audioMap to play the correct voice actor
        let audioKey = "word_" + this.currentWord;
        if (this.audioMap && this.audioMap[this.currentWord]) {
            audioKey = this.audioMap[this.currentWord];
        }

        this.roundLive = false;   // v3.86.0: repeat keys wait until the word has been said
        KC.audio.playAudio(audioKey, this.currentWord.toUpperCase(), () => {
            this.roundLive = true;
            this.render();
            this.runCKBehavior(this.currentWord);
            if (this.spellingOn()) this.spellWord(this.currentWord, this.currentIndex);
        });
    },

    /* --- Help with the top row keys (v3.173.0) --- */

    // The letter the player needs next; null after a typo or a finished word.
    nextLetter: function() {
        const typed = this.inputBuffer.toLowerCase(), word = (this.currentWord || "").toLowerCase();
        return typed.length < word.length && word.indexOf(typed) === 0 ? word[typed.length] : null;
    },

    noteMiss: function(key) {
        this.missed[key] = (this.missed[key] || 0) + 1;
        if (this.HELP_KEYS.includes(key)) this.coachCount[key] = (this.coachCount[key] || 0) + 1;
    },

    coachDue: function() {
        if (!this.helpOn || this.currentIndex >= (KC.state.activeLesson.drill_length || 14)) return null;
        return [...this.HELP_KEYS].find(k => (this.coachCount[k] || 0) >= this.COACH_AFTER && (this.coached[k] || 0) < this.COACH_MAX) || null;
    },

    // Belle: the letter, then its finger guide. Her time is not race time.
    coach: function(key) {
        const mine = this.coaching = { key: key, since: Date.now() };
        this.coachCount[key] = 0;
        this.coached[key] = (this.coached[key] || 0) + 1;
        KC.els.displayText.textContent = `BELLE: THE ${key.toUpperCase()} KEY\n\nListen for the finger to use. The race waits.\n\n[Enter: Skip]`;
        const live = (next) => () => { if (this.coaching === mine) next(); };
        KC.audio.playAudio(`char_${key}_snu`, key.toUpperCase(), live(() =>
            KC.audio.playAudio(`guide_${key}_snu`, "", live(() => this.endCoach()))));
    },

    stopCoach: function() {
        if (!this.coaching) return false;
        this.startTime += Date.now() - this.coaching.since;
        this.coaching = null;
        KC.audio.stopActiveAudio();
        return true;
    },

    endCoach: function() {
        if (this.stopCoach() && this.isActive) this.startRound();
    },

    helpMisses: function(missed) {
        return [...this.HELP_KEYS].reduce((n, k) => n + (missed[k] || 0), 0);
    },

    resultsTip: function() {
        if (!this.helpOn || (!Object.keys(this.coached).length && this.helpMisses(this.missed) < this.TIP_AFTER)) return "";
        const keys = [...this.HELP_KEYS].filter(k => this.missed[k]).sort((a, b) => this.missed[b] - this.missed[a]).slice(0, 3).map(k => k.toUpperCase());
        return `Tip: ${KC.call.list(keys)} gave you trouble. To learn the keys on the row above the home row, visit the Earth Archive or the Echo Chamber on the Garbage Deck.`;
    },

    spellWord: function(word, roundIndex) {
        let delay = 0;
        this.spellTimers = this.spellTimers || [];
        const isBelle = (KC.state.missionParams && KC.state.missionParams.voice === "Belle");
        
        for (let i = 0; i < word.length; i++) {
            const timer = setTimeout(() => {
                if (this.isActive && this.currentIndex === roundIndex && KC.state.status === "ACTIVE_TYPING") {
                    let audioKey = "char_" + word[i].toLowerCase();
                    if (isBelle) {
                        audioKey += "_snu";
                    }
                    KC.audio.playSFX(audioKey);
                }
            }, delay);
            this.spellTimers.push(timer);
            delay += 400; // 400ms delay between letters
        }
    },

    // v3.86.0: how many letters you have typed correctly so far (Tab spells
    // from there; after a typo it spells the whole word).
    typedPrefixLength: function() {
        const typed = this.inputBuffer.toLowerCase();
        const word = (this.currentWord || "").toLowerCase();
        if (typed.length >= word.length || word.indexOf(typed) !== 0) return 0;
        return typed.length;
    },

    // v3.86.0: spell the current word from letter `start`, cutting off any
    // spelling still in progress.
    spellFrom: function(start) {
        if (!this.isActive || !this.currentWord) return;
        if (this.spellTimers) this.spellTimers.forEach(t => clearTimeout(t));
        this.spellTimers = [];
        const word = this.currentWord;
        const roundIndex = this.currentIndex;
        const isBelle = (KC.state.missionParams && KC.state.missionParams.voice === "Belle");
        let delay = 0;
        for (let i = start; i < word.length; i++) {
            const timer = setTimeout(() => {
                if (this.isActive && this.currentIndex === roundIndex && KC.state.status === "ACTIVE_TYPING") {
                    let audioKey = "char_" + word[i].toLowerCase();
                    if (isBelle) audioKey += "_snu";
                    KC.audio.playSFX(audioKey);
                }
            }, delay);
            this.spellTimers.push(timer);
            delay += 400;
        }
    },

    // v3.86.0: Junie says the word again, then it is spelled if spelling is on.
    sayWordAgain: function() {
        if (!this.isActive || !this.currentWord) return;
        if (this.spellTimers) this.spellTimers.forEach(t => clearTimeout(t));
        this.spellTimers = [];
        const roundIndex = this.currentIndex;
        let audioKey = "word_" + this.currentWord;
        if (this.audioMap && this.audioMap[this.currentWord]) audioKey = this.audioMap[this.currentWord];
        KC.audio.playAudio(audioKey, this.currentWord.toUpperCase(), () => {
            if (this.isActive && this.currentIndex === roundIndex && this.spellingOn()) this.spellFrom(0);
        });
    },

    runCKBehavior: function(word) {
        if (this.ckTimer) clearTimeout(this.ckTimer);
        
        const tick = () => {
            if (!this.isActive || KC.state.status !== "ACTIVE_TYPING") return;
            
            // v1.72.6: Hesitation Logic
            if (Math.random() < 0.3) {
                 const mutterKeys = [
                     "ck_mut_ack1", "ck_mut_ack2", "ck_mut_ah1", "ck_mut_ah2",
                     "ck_mut_foo1", "ck_mut_hmm1", "ck_mut_hmm2", "ck_mut_ick1",
                     "ck_mut_oh1", "ck_mut_oh2", "ck_mut_oh3",
                     "ck_mut_umm1", "ck_mut_umm2", "ck_mut_umm3", "ck_mut_umm4",
                     "ck_mut_woah1", "ck_mut_woah2"
                 ];
                 const randKey = mutterKeys[Math.floor(Math.random() * mutterKeys.length)];
                 KC.audio.playSFX(randKey, this.CK_VOLUME);
                 
                 this.ckTimer = setTimeout(tick, this.ckSpeed * 0.6);
                 return; 
            }
            
            this.ckProgress++;
            const charIndex = this.ckProgress - 1;
            if (charIndex < word.length) {
                const char = word[charIndex];
                if (GAME_DATA.audio_bank["ck_char_" + char]) {
                     KC.audio.playSFX("ck_char_" + char, this.CK_VOLUME);
                }
                
                // v2.69: Increased delay slightly to 120ms so the key click is clearly audible AFTER CK speaks the letter
                setTimeout(() => {
                    if (!this.isActive || KC.state.status !== "ACTIVE_TYPING") return;
                    const keyNum = Math.floor(Math.random() * 7) + 1;
                    KC.audio.playSFX("sfx_key_" + keyNum);
                }, 120);
            }

            this.render();

            if (this.ckProgress >= word.length) {
                this.resolveRound("CK");
            } else {
                this.ckTimer = setTimeout(tick, this.ckSpeed);
            }
        };

        this.ckTimer = setTimeout(tick, this.ckSpeed);
    },

    handleInput: function(e) {
        // v3.42.3: S4 Ghost-Key Filter. Must be the absolute first gate.
        if (e.repeat) return;

        if (!this.isActive) return;

        if (this.coaching) {
            e.preventDefault();
            if (e.key === "Enter") this.endCoach(); else KC.audio.playSound('wait');
            return;
        }

        // v3.173.0: the last word is over. A second Space used to score it twice.
        if (this.between) { e.preventDefault(); return; }

        // v3.86.0 (Brian): the repeat keys from Typing Certification. Commander
        // Keyboard keeps typing while you listen, so a repeat costs time.
        // Tab spells the rest of the word from where you are; Shift Tab or Up
        // Arrow says the word again; Slash spells the whole word.
        if (e.key === "Tab" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!this.roundLive) { KC.audio.playSound('wait'); return; }
            if (e.key === "ArrowUp" || e.shiftKey) this.sayWordAgain();
            else this.spellFrom(this.typedPrefixLength());
            return;
        }
        if (e.key === "/") {
            e.preventDefault();
            if (!this.roundLive) { KC.audio.playSound('wait'); return; }
            this.spellFrom(0);
            return;
        }

        if (e.key === " " || e.key === "Enter") {
            const target = this.currentWord;
            if (this.inputBuffer.toLowerCase().trim() === target.toLowerCase()) {
                this.resolveRound("PLAYER");
            } else {
                KC.audio.playSound('error');
                this.errors++;
                this.inputBuffer = "";
                this.typedAt = Date.now();
                this.render();
            }
            return;
        }

        if (e.key === "Backspace") {
            this.inputBuffer = this.inputBuffer.slice(0, -1);
            this.typedAt = Date.now();
            KC.audio.playSound('click');
            this.render();
            return;
        }

        if (e.key.length === 1) {
            const want = this.nextLetter();
            if (want && e.key.toLowerCase() !== want) { this.noteMiss(want); KC.track.miss(want, e.key.toLowerCase()); }
            else if (want) KC.track.hit(want);
            this.inputBuffer += e.key;
            this.typedAt = Date.now();
            this.totalKeys++;
            KC.audio.playSound('click');
            this.render();
        }
    },

    resolveRound: function(winner) {
        if (this.ckTimer) clearTimeout(this.ckTimer);
        this.between = true;
        
        if (winner === "PLAYER") {
            this.playerScore++;
            
            // v1.74.0: Streak Tracking (Words Won)
            KC.state.currentStreak++;
            if (KC.state.currentStreak > KC.state.missionMaxStreak) {
                KC.state.missionMaxStreak = KC.state.currentStreak;
            }
            
            KC.audio.playSound('success');
        } else {
            this.ckScore++;
            const want = this.nextLetter();
            if (want && this.inputBuffer && this.HELP_KEYS.includes(want) && Date.now() - this.typedAt >= this.STALL_MS) { this.noteMiss(want); KC.track.late(want); }
            
            // v1.74.0: Streak Reset
            KC.state.currentStreak = 0;
            
            KC.audio.playSound('failure'); 
            KC.core.announce("Point to Commander.");
        }

        this.currentIndex++;
        // Let "Point to Commander" finish before Belle speaks.
        setTimeout(() => this.startRound(), winner !== "PLAYER" && this.coachDue() ? 1500 : 500);
    },

    endRace: function(aborted = false) {
        this.isActive = false;
        
        // Clear all ghost audio timers
        if (this.ckTimer) clearTimeout(this.ckTimer);
        if (this.spellTimers) {
            this.spellTimers.forEach(t => clearTimeout(t));
            this.spellTimers = [];
        }
        
        // Stats Calculation
        const durationMs = Date.now() - this.startTime;
        const durationMin = durationMs / 60000;
        const wpm = durationMin > 0 ? Math.round((this.totalKeys / 5) / durationMin) : 0;
        const rate = durationMs > 0 ? (this.totalKeys / (durationMs / 1000)).toFixed(2) : 0;   // v3.223.0: keys a second, as in every other report
        const acc = this.totalKeys > 0 ? Math.round(((this.totalKeys - this.errors) / this.totalKeys) * 100) : 0;
        
        // Time String
        const totalSec = Math.floor(durationMs / 1000);
        const mm = Math.floor(totalSec / 60);
        const ss = totalSec % 60;
        const timeStr = `${mm}m ${ss}s`;
        
        // Grade Calculation
        const grade = KC.mission.calculateGrade(acc, wpm);
        
        KC.state.stats.errors = this.errors; 
        KC.state.stats.totalKeys = this.totalKeys;

        let result = "DRAW";
        let audioCue = "ck_begrudge"; 
        let rewardLog = [];
        
        const scoreString = `(${this.playerScore}-${this.ckScore})`;
        
        // v3.120.0: one payout rule (KC.economy). A finished race pays, won or lost;
        // leaving early pays nothing. No Glitch penalty any more.
        if (aborted) {
            result = "ABORTED";
            audioCue = "ck_taunt"; // CK mocks you for fleeing
        } else if (this.playerScore > this.ckScore) {
            result = "VICTORY";
            audioCue = "ck_begrudge";
        } else {
            result = "DEFEAT";
            audioCue = "ck_taunt";
        }
        const lesson = KC.state.activeLesson || {};
        const pay = KC.economy.pay({
            id: lesson.id || "D00-MISSION-RACE", name: "Keyboard Commander race",
            level: (KC.state.missionParams || {}).difficulty, keySet: KC.mission.regionName(),
            keys: this.totalKeys, errors: this.errors, wpm: wpm, durationMs: durationMs, missed: this.missed,
            result: aborted ? "left" : "finished", won: this.playerScore > this.ckScore
        });
        rewardLog.push(pay.line);


        // v3.65.6: ck_taunt / ck_begrudge are now real clips, so the result and score
        // go on the report card instead of relying on the spoken fallback.
        const resultText = `${result}. Final Score: You ${this.playerScore}, Commander ${this.ckScore}.`;
        KC.audio.playAudio(audioCue, resultText, () => {
             KC.mission.showReportCard(acc, rate, KC.state.missionMaxStreak, grade, timeStr, `MISSION COMPLETE. ${resultText}`, rewardLog, this.resultsTip());
        });
        if (KC.audio.activeAudio) KC.audio.activeAudio.volume = this.CK_VOLUME;   // his closing line
    },

    render: function() {
        if (!this.isActive) return;
        
        const word = this.currentWord || "---";
        
        let html = `<div class="mission-header">>> RACE IN PROGRESS <<</div>`;
        html += `<div class="race-score">YOU: ${this.playerScore} | CK: ${this.ckScore}</div>`;
        html += `<div class="race-arena">`;
        html += `<div class="target-word">${word.toUpperCase()}</div>`;
        html += `<div class="player-lane">YOU: <span class="input-text">${this.inputBuffer}</span></div>`;
        
        const ckText = word.substring(0, this.ckProgress);
        html += `<div class="ck-lane">CK:  <span class="ck-text">${ckText}</span></div>`;
        html += `</div>`;
        html += `<div class="mission-footer">Word ${this.currentIndex + 1} of ${KC.state.activeLesson.drill_length || 14}</div>`;

        KC.els.displayText.innerHTML = html;
    }
};