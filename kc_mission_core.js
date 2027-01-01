/* kc_mission_core.js - v3.43.1 */

KC.handlers = KC.handlers || {}; 

// v3.94.0 (Brian, 2026-12-10): the last line of every mission's results review
// is the exit instruction. Enter goes to that mission's setup screen, never a new round.
KC.RESULTS_EXIT_LINE = "Press Enter to return to the mission setup, or Escape to return to the deck hub.";

KC.mission = {
    activeHandler: null,
    setupCursor: 0,

    // v3.21.4: Vowel Injection Patch — vowels natively embedded in left/right/both strings
    regionsRace: [
        { name: "Home Row (+Vowels)",                 left: "asdfgaeiouy",           right: "hjklaeiouy",        both: "asdfghjklaeiouy",                 isExpert: false },
        { name: "Top & Home Row (+Vowels)",           left: "qwertasdfgaeiouy",      right: "yuiophjklaeiouy",   both: "qwertyuiopasdfghjklaeiouy",       isExpert: false },
        { name: "Top & Home (Expert, +Vowels)",       left: "qwertasdfgaeiouy",      right: "yuiophjklaeiouy",   both: "qwertyuiopasdfghjklaeiouy",       isExpert: true },
        { name: "Home & Bottom Row (+Vowels)",        left: "asdfgzxcvbaeiouy",      right: "hjklnmaeiouy",      both: "asdfghjklzxcvbnmaeiouy",          isExpert: false },
        { name: "Home & Bottom (Expert, +Vowels)",    left: "asdfgzxcvbaeiouy",      right: "hjklnmaeiouy",      both: "asdfghjklzxcvbnmaeiouy",          isExpert: true },
        { name: "All Alpha",                          left: "qwertasdfgzxcvb",       right: "yuiophjklnm",       both: "qwertyuiopasdfghjklzxcvbnm",      isExpert: false },
        { name: "All Alpha (Expert)",                 left: "qwertasdfgzxcvb",       right: "yuiophjklnm",       both: "qwertyuiopasdfghjklzxcvbnm",      isExpert: true }
    ],

    regionsComprehensive: [
        // Alpha Quadrants (1-4)
        { name: "Home Row",          left: "asdfg",           right: "hjkl",        both: ["a","s","d","f","g","h","j","k","l"],                                                                                                                                    isExpert: false },
        { name: "Top & Home Row",    left: "qwertasdfg",      right: "yuiophjkl",   both: ["q","w","e","r","t","y","u","i","o","p","a","s","d","f","g","h","j","k","l"],                                                                                            isExpert: false },
        { name: "Home & Bottom Row", left: "asdfgzxcvb",      right: "hjklnm",      both: ["a","s","d","f","g","h","j","k","l","z","x","c","v","b","n","m"],                                                                                                        isExpert: false },
        { name: "All Alpha",         left: "qwertasdfgzxcvb", right: "yuiophjklnm", both: ["q","w","e","r","t","y","u","i","o","p","a","s","d","f","g","h","j","k","l","z","x","c","v","b","n","m"],                                                                isExpert: false },
        // Data Quadrants (5-8)
        { name: "Number Row",             left: "12345", right: "67890", both: ["1","2","3","4","5","6","7","8","9","0"],                                                                                                                                            isExpert: false },
        { name: "Shift Symbols",          left: "!@#$%", right: "^&*()", both: ["!","@","#","$","%","^","&","*","(",")"],                                                                                                                                            isExpert: false },
        { name: "Punctuation & Brackets", left: "~`-_=+[{", right: "]}\\|;:'\",.<>/?", both: "~`-_=+[{]}\\|;:'\",.<>/?" },
        { name: "Numpad",                 left: "",      right: "",      both: ["0","1","2","3","4","5","6","7","8","9","/","*","-","+",".","Enter"],                                                                                                                isExpert: false, forceBoth: true },
        // Control Quadrants (9-10). No Insert: JAWS and NVDA use it as their own key, so the game never gets it (v3.238.1).
        { name: "Function Keys",          left: "",      right: "",      both: ["F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","F12"],                                                                                                                     isExpert: false, forceBoth: true },
        { name: "Navigation & Editing",     left: "",      right: "",      both: ["Delete","Home","End","PageUp","PageDown","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"],                                                                                          isExpert: false, forceBoth: true }
    ],

    regionsLaunch: [
        { name: "Numbers (Numpad)",                 forceBoth: true },
        { name: "Numbers (Number Row)",             forceBoth: true },
        { name: "Bottom Row",                       forceBoth: true },   // v3.61: Z to M, comma, period
        { name: "Numbers and Alpha",                forceBoth: true },
        { name: "Numbers and Symbols",              forceBoth: true },
        { name: "Numbers, Letters and Symbols",     forceBoth: true },
        { name: "Alpha and Symbols",                forceBoth: true }
    ],

    getRegions: function(lesson) {
        if (lesson && lesson.generator === "race") {
            return this.regionsRace;
        }
        if (lesson && (lesson.generator === "launch" || lesson.id === "D00-MISSION-LAUNCH")) {
            return this.regionsLaunch;
        }
        if (lesson && (lesson.generator === "reflex" || lesson.generator === "stream")) {
            return this.regionsComprehensive;
        }
        return this.regionsRace;
    },

    getActiveKeys: function() {
        const params = KC.state.missionParams || {};
        const lesson = KC.state.activeLesson;
        const currentRegions = this.getRegions(lesson);
        
        // Safety Catch: The "State Carryover" Trap
        let rMode = params.regionMode || 0;
        if (rMode >= currentRegions.length) rMode = 0; 
        
        const region = currentRegions[rMode] || currentRegions[0];
        if (region.forceBoth) return region.both;   // v3.196.2: these sets have no left or right half
        if (params.reflexMode === 0) return region.left;
        if (params.reflexMode === 1) return region.right;
        return region.both;
    },

    isWordInZone: function(word, regionMode, generatorType) {
        let regions = generatorType === "race" ? this.regionsRace : this.regionsComprehensive;
        let targetRegion = regions[regionMode];
        if (!targetRegion) return false;

        let lowerWord = word.toLowerCase();

        // --- v3.21.0: EXPERT QUADRANT LOGIC ---
        if (!targetRegion.isExpert && lowerWord.length > 5) return false;
        if (targetRegion.isExpert && lowerWord.length <= 5) return false;

        // --- v3.21.3: STRICT HAND MODE ENFORCEMENT ---
        // 0: Left, 1: Right, 2: Both
        let params = KC.state.missionParams || {};
        let handMode = params.reflexMode !== undefined ? params.reflexMode : 2;
        
        let validChars = targetRegion.both;
        if (handMode === 0) validChars = targetRegion.left;
        else if (handMode === 1) validChars = targetRegion.right;

        // --- CHARACTER CHECK ---
        for (let i = 0; i < lowerWord.length; i++) {
            let char = lowerWord[i];
            
            // Allow hyphens globally for compound words
            if (char === '-') continue;

            if (Array.isArray(validChars)) {
                 if (!validChars.includes(char)) return false;
            } else {
                 if (validChars.indexOf(char) === -1) return false;
            }
        }
        return true;
    },

    loadLesson: function(target_id, overrideParams) {
        const lesson = GAME_DATA.lessons[target_id];
        if (!lesson) {
            KC.core.announce("Error: Mission data corrupted. Returning to Hub.");
            setTimeout(() => KC.hub.enterHub(), 1000);
            return;
        }

        KC.state.activeLesson = lesson;
        
        let defaultVoice = KC.state.profile.settings.preferred_voice || "Belle";
        if (defaultVoice === "Per-Mission") {
            defaultVoice = KC.state.profile.settings.mission_voices[target_id] || "Belle";
        }
        
        KC.state.missionParams = {
            regionMode: lesson.params?.regionMode || 0,
            reflexMode: lesson.params?.reflexMode || 2,
            difficulty: lesson.params?.difficulty || 3,
            lengthMode: 1,
            codeLength: lesson.params?.codeLength || 4,
            launchMode: lesson.params?.launchMode || "shadow",
            seqStartLength: 3,   // v3.61: Sequence mode starting chain length (2-6)
            voice: defaultVoice
        };
        // v3.118.0: a deck hub row can start a standard mission on that deck's keys.
        if (overrideParams) {
            if (typeof overrideParams.regionMode === "number") KC.state.missionParams.regionMode = overrideParams.regionMode;
            if (typeof overrideParams.difficulty === "number") KC.state.missionParams.difficulty = overrideParams.difficulty;
        }

        KC.gates.fitSet(lesson, KC.state.missionParams);     // v3.169.0: key sets open deck by deck

        this.setupCursor = 0;

        // --- v3.20.0 Contextual BGM Routing ---
        if (KC.bgm && typeof KC.bgm.switchToStyle === 'function') {
            if (lesson.generator === "reflex") {
                KC.bgm.switchToStyle("systems");
            } else if (lesson.generator === "stream") {
                KC.bgm.switchToStyle("data");
            } else if (lesson.generator === "race" || lesson.id === "D00-MISSION-RACE") {
                KC.bgm.switchToStyle("keyboard");
            }
        }

        if (lesson.type === "tutorial") {
             // v3.119.0: tutorial lessons play inside the scene player.
             const steps = GAME_DATA.scenes.tutorial.steps;
             KC.scenes.play("tutorial", { startAt: Math.max(0, steps.indexOf(target_id)) });
        } else if (lesson.type === "deck_end") {
             this.completeDeck(KC.state.profile.currentLessonIndex + 1);
        } else {
             this.renderMissionStart(KC.state.activeLesson);
        }
    },

    renderMissionStart: function(lesson, silent = false, navOnly = false) {
        KC.core.stopNagTimer();
        KC.state.status = "MISSION_START";
        KC.state.activeLesson = lesson;

        if (!KC.state.missionParams) {
            KC.state.missionParams = { reflexMode: 0, regionMode: 0, lengthMode: 0, difficulty: 1 };
        }

        const params = KC.state.missionParams;
        const isRace = (lesson.generator === "race") || (lesson.id === "D00-MISSION-RACE");
        const isReflex = (lesson.generator === "reflex");
        const isStream = (lesson.generator === "stream");
        const isLaunch = (lesson.generator === "launch") || (lesson.id === "D00-MISSION-LAUNCH");

        // Apply theme class to body
        document.body.classList.remove('theme-race', 'theme-reflex', 'theme-stream');
        if (isRace)        document.body.classList.add('theme-race');
        else if (isReflex) document.body.classList.add('theme-reflex');
        else if (isStream) document.body.classList.add('theme-stream');

        // Safety Catch: The "State Carryover" Trap
        const currentRegions = this.getRegions(lesson);
        let rMode = params.regionMode || 0;
        if (rMode >= currentRegions.length) { rMode = 0; params.regionMode = 0; }
        const region = currentRegions[rMode] || currentRegions[0];

        // Hand Mode label
        const hands = ["Left Hand", "Right Hand", "Both Hands"];
        const handLabel = (isLaunch || (region && region.forceBoth)) ? "Both Hands (Fixed)" : hands[params.reflexMode || 0];

        // Tactical Voice
        const tacticalVoices = ["Amelia", "Belle"];
        const voiceLabel = params.voice || "Amelia";

        // Length Logic
        let lenLabel = "";
        if (isRace) {
            if (params.lengthMode === 0) { lesson.drill_length = 8;  lenLabel = "SHORT (8)"; }
            else if (params.lengthMode === 1) { lesson.drill_length = 14; lenLabel = "MEDIUM (14)"; }
            else                              { lesson.drill_length = 20; lenLabel = "LONG (20)"; }
        } else if (isStream) {
            if (params.lengthMode === 0) lenLabel = "SHORT (3x10s)";
            else if (params.lengthMode === 1) lenLabel = "MEDIUM (3x20s)";
            else                              lenLabel = "LONG (3x30s)";
        } else if (isLaunch && params.launchMode === "sequence") {
            lenLabel = "UNTIMED (Sequence)";
        } else if (isLaunch) {
            if (params.lengthMode === 0) { lesson.drill_length = 30;  lenLabel = "SHORT (30s)"; }
            else if (params.lengthMode === 1) { lesson.drill_length = 60; lenLabel = "MEDIUM (60s)"; }
            else                              { lesson.drill_length = 120; lenLabel = "LONG (120s)"; }
        } else {
            if (params.lengthMode === 0) { lesson.drill_length = 12; lenLabel = "SHORT (12)"; }
            else if (params.lengthMode === 1) { lesson.drill_length = 24; lenLabel = "MEDIUM (24)"; }
            else                              { lesson.drill_length = 36; lenLabel = "LONG (36)"; }
        }

        // Difficulty Logic
        let diffName = "";
        let diffFloor = 0;
        if (isRace) {
            const raceSpeed = 2400 - (params.difficulty * 400);
            const speedSec = (raceSpeed / 1000).toFixed(1);
            const raceTitles = { 1: "CADET", 2: "ENSIGN", 3: "VETERAN", 4: "ELITE", 5: "COMMANDER" };
            diffName = `${raceTitles[params.difficulty]} (${speedSec}s)`;
            diffFloor = raceSpeed;
        } else if (isReflex) {
            diffName = KC.handlers.reflex.levelLabel(params.difficulty);   // v3.181.0
        } else {
            const diffMap = {
                1: { name: "NOVICE (1600ms)",    floor: 3000 },
                2: { name: "STANDARD (1400ms)",  floor: 2500 },
                3: { name: "HARD (1200ms)",       floor: 2000 },
                4: { name: "ELITE (1000ms)",      floor: 1500 },
                5: { name: "COMMANDER (800ms)",   floor: 1200 }
            };
            const d = diffMap[params.difficulty] || diffMap[1];
            diffName = d.name;
            diffFloor = d.floor;
        }
        lesson.time_floor = diffFloor;

        // Cursor bounds
        // v3.76.0: row 0 = How to play (H = 1) for missions with a guide; the
        // setting rows follow it, in the order of _settingRows().
        const H = this._howtoOffset();
        const settings = this._settingRows();
        const settingRowCount = settings.length + H;
        // v3.68.0: Start mission is the last row (standard for every setup menu).
        const exitRow  = settingRowCount;      // EXIT TO DECK HUB row index
        const startRow = settingRowCount + 1;  // START MISSION row index
        const maxCursor = startRow;

        if (this.setupCursor > maxCursor) this.setupCursor = 0;
        if (this.setupCursor < 0)         this.setupCursor = maxCursor;
        const c = this.setupCursor;

        // v3.49.1: \u0001 / \u0002 mark the selected row so it can be scrolled into view after rendering
        const R = (rowIdx, label) => (c === rowIdx) ? `\u0001> ${label}\u0002` : `  ${label}`;

        let content = `MISSION BRIEFING: ${lesson.name.toUpperCase()}\n`;
        content += `${lesson.briefing || "No intel available."}\n\n`;
        content += `[ MISSION CONFIGURATION ]\n`;
        if (H) content += R(0, KC.setupHelp.HOWTO_ROW) + '\n';
        const oldSet = KC.gates.setIsOld(lesson.id, rMode) ? KC.gates.OLD_NOTE : "";   // v3.169.0
        const launchModeLabel = (params.launchMode === "recall") ? "Recall" : (params.launchMode === "sequence") ? "Sequence" : "Shadow";
        const regionText = region ? region.name : "N/A";
        // Each setting: its name on screen, its spoken name, its value.
        const info = {
            region:     ["Quadrant:    ", "Quadrant",       regionText + (oldSet ? `, ${oldSet}` : "")],
            hand:       ["Hand Mode:   ", "Hand Mode",      handLabel],
            difficulty: ["Difficulty:  ", "Difficulty",     diffName],
            length:     ["Length:      ", "Length",         lenLabel],
            voice:      ["Tact. Voice: ", "Tactical Voice", voiceLabel],
            spelling:   ["Word Spelling: ", "Word spelling", isRace && KC.handlers.race.spellingOn() ? "On" : "Off"],
            code:       params.launchMode === "sequence" ? ["Start Length: ", "Start Length", `${params.seqStartLength || 3}`]
                                                         : ["Code Length: ", "Code Length", `${params.codeLength || 4}`],
            mode:       ["Mode:        ", "Mode",           launchModeLabel]
        };
        settings.forEach((k, i) => {
            const value = k === "region" ? regionText + (oldSet ? ` (${oldSet})` : "") : info[k][2];
            content += R(H + i, info[k][0] + value) + '\n';
        });
        content += R(exitRow,  `[ EXIT TO DECK HUB ]`) + '\n';
        content += R(startRow, `[ START MISSION ]`) + '\n';
        const rowLabels = settings.map(k => info[k][1]);
        const rowValues = settings.map(k => info[k][2]);
        if (H) { rowLabels.unshift(KC.setupHelp.HOWTO_ROW); rowValues.unshift(""); }   // v3.76.0
        rowLabels.push("Exit to Deck Hub"); rowValues.push("");
        rowLabels.push("Start mission");    rowValues.push("");

        const introMap = {
            "D00-MISSION-REFLEX": "audio/intros/systems.mp3",
            "D00-MISSION-RACE": "audio/intros/keyboard.mp3",
            "ARC-STREAM-01": "audio/intros/data.mp3",
            "D00-MISSION-LAUNCH": "audio/intros/launch.mp3"
        };
        if (!lesson.audio_briefing && introMap[lesson.id]) lesson.audio_briefing = introMap[lesson.id];

        KC.state.profile.disabled_intros = KC.state.profile.disabled_intros || {};

        // v3.27.2: Restore visual footer instructions
        let displayHTML = content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
        displayHTML = displayHTML.replace('\u0001', '<span id="setup-cursor">').replace('\u0002', '</span>');
        displayHTML += "<br><br>[Up/Down: Navigate | Left/Right: Adjust | Enter: Start | Esc: Deck Hub]";
        KC.els.displayText.innerHTML = displayHTML;
        // v3.49.1: Keep the selected row visible when the setup screen is taller than the viewport
        const cursorRow = document.getElementById('setup-cursor');
        if (cursorRow && cursorRow.scrollIntoView) cursorRow.scrollIntoView({ block: 'nearest' });

        // cancel any pending intro callbacks if navigating
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();

        // v3.29.0: Switch to Ambient Mission BGM on entry
        if (!silent && !navOnly) {
            const ambientMap = {
                "D00-MISSION-REFLEX": "systems",
                "D00-MISSION-RACE": "keyboard",
                "ARC-STREAM-01": "data",
                "D00-MISSION-LAUNCH": "launch"
            };
            if (KC.bgm && KC.bgm.switchToStyle) {
                let targetAmbient = ambientMap[lesson.id] || "default";
                if (targetAmbient === "launch" && KC.state.missionParams && KC.state.missionParams.launchMode === "sequence") targetAmbient = "sequence"; // v3.67.0
                KC.bgm.switchToStyle(targetAmbient);
            }
        }

        // v3.61: Announce the row's position, e.g. "Mode: Sequence, 7 of 9".
        // v3.180.0 (Brian): the choice's own number too, e.g. "Difficulty: CADET (2.0s), 1 of 5, row 4 of 9".
        const rowVal = rowValues[this.setupCursor];
        const choice = this._choicePos(settings[this.setupCursor - H]);
        let announceText = `${rowLabels[this.setupCursor]}${rowVal ? ": " + rowVal : ""}${choice ? ", " + choice : ""}, ${this.setupCursor === startRow ? "" : "row "}${this.setupCursor + 1} of ${rowLabels.length}`;
        if (this.setupCursor === startRow) announceText += `. ${KC.hub.startRowHint.replace(/\.$/, "")}`;   // v3.68.0

        if (!silent && !navOnly) {
            let instructions = "Use Arrow keys to adjust. Press Enter to start.";
            announceText = `${lesson.name} Setup. ${instructions} ${announceText}. Press X to hear the mission instructions. Escape goes back to the deck hub.${H ? " " + KC.setupHelp.HOWTO_NEW : ""}`;

            if (!KC.state.profile.disabled_intros[lesson.id] && lesson.audio_briefing) {
                if (KC.audio && KC.audio.playIntro) {
                    KC.audio.playIntro(this.introFor(lesson), (prefix) => {
                        let finalAnnounce = prefix ? (prefix + " " + announceText) : announceText;
                        KC.core.announce(finalAnnounce);
                    });
                } else {
                    KC.core.announce(announceText);
                }
            } else {
                KC.core.announce(announceText);
            }
        } else if (!silent) {
            this._say(announceText);
        }
    },

    // v3.173.0 (Brian): on the Garbage Deck's keys the race adds Amelia's line about
    // the vowels, and where to learn them, to its intro.
    VOWEL_INTRO: "audio/intros/keyboard_vowels.mp3",
    introFor: function(lesson) {
        const src = lesson.audio_briefing || null;
        const vowels = src && lesson.id === "D00-MISSION-RACE" && ((KC.state.missionParams || {}).regionMode || 0) === 0;
        return vowels ? [src, this.VOWEL_INTRO] : src;
    },

    // v3.61: Announce, re-sending when the text matches the last announcement so it is still read.
    _say: function(text) {
        const lr = KC.els && KC.els.liveRegion;
        if (lr && lr.innerText === text) {
            lr.innerText = "";
            setTimeout(() => KC.core.announce(text), 80);
            return;
        }
        KC.core.announce(text);
    },

    // The setting rows of this mission's setup screen, in order. v3.180.0 and v3.181.0
    // (Brian): no row that only repeats another, or that changes nothing in play. So
    // the race has no Speed, System Override no Window, Launch Codes no Difficulty.
    _settingRows: function() {
        if (this._isLaunchMission()) return ["region", "hand", "length", "voice", "code", "mode"];
        const rows = ["region", "hand", "difficulty", "length", "voice"];
        return this._isRaceMission() ? rows.concat("spelling") : rows;
    },

    // v3.180.0 (Brian): "2 of 5" for the choice on a setting row. Empty for a row
    // with nothing to choose, and for the rows that are not settings.
    _choicePos: function(row) {
        const lesson = KC.state.activeLesson, p = KC.state.missionParams || {};
        const at = (i, n) => `${i + 1} of ${n}`;
        switch (row) {
            case "region": {
                const open = KC.gates.openSets(lesson.id);
                const list = open.length ? open : this.getRegions(lesson).map((r, i) => i);
                return at(Math.max(0, list.indexOf(p.regionMode || 0)), list.length);
            }
            case "hand": {
                const region = this.getRegions(lesson)[p.regionMode || 0];
                return (this._isLaunchMission() || (region && region.forceBoth)) ? "" : at(p.reflexMode || 0, 3);
            }
            case "difficulty": return at((p.difficulty || 1) - 1, 5);
            case "length":     return this._isSequenceMode() ? "" : at(p.lengthMode || 0, 3);
            case "voice":      return at(p.voice === "Belle" ? 1 : 0, 2);
            case "spelling":   return at(KC.handlers.race.spellingOn() ? 1 : 0, 2);
            case "code":       return this._isSequenceMode() ? at((p.seqStartLength || 3) - 2, 5) : at((p.codeLength || 4) - 4, 9);
            case "mode":       return at(Math.max(0, ["shadow", "recall", "sequence"].indexOf(p.launchMode || "shadow")), 3);
        }
        return "";
    },

    _isSequenceMode: function() {
        return this._isLaunchMission() && KC.state.missionParams && KC.state.missionParams.launchMode === "sequence";
    },

    changeMissionSetting: function(dir) {
        if (KC.audio.playSynth) KC.audio.playSynth(34); else KC.audio.playSound('click'); 
        
        const lesson = KC.state.activeLesson;
        const currentRegions = this.getRegions(lesson);
        let rMode = KC.state.missionParams.regionMode || 0;
        if (rMode >= currentRegions.length) rMode = 0;
        
        // Lock out hand selection for Launch Codes mission
        const currentMission = KC.state.activeLesson && KC.state.activeLesson.id;
        if (currentMission === "D00-MISSION-LAUNCH") {
            KC.core.announce("Left Hand and Right Hand not available for this mission. Locked to Both Hands.");
            return;
        }

        // Lock out hand selection if the region forces both hands
        if (currentRegions[rMode] && currentRegions[rMode].forceBoth) {
            KC.core.announce(`${currentRegions[rMode].name} utilizes all keys.`);
            return;
        }

        let current = KC.state.missionParams.reflexMode || 0;
        current += dir;

        if (current < 0) current = 2; 
        if (current > 2) current = 0;

        KC.state.missionParams.reflexMode = current;
        this.renderMissionStart(KC.state.activeLesson, true);
        
        const hands = ["Left Hand", "Right Hand", "Both Hands"];
        this._say(`${hands[current]}, ${this._choicePos("hand")}`);
    },

    changeMissionRegion: function(dir) {
        if (KC.audio.playSynth) KC.audio.playSynth(34); else KC.audio.playSound('click'); 
        
        const lesson = KC.state.activeLesson;
        const currentRegions = this.getRegions(lesson);
        
        // v3.169.0: only the sets of the decks reached so far.
        const open = KC.gates.openSets(lesson.id);
        const list = open.length ? open : currentRegions.map((r, i) => i);
        const at = list.indexOf(KC.state.missionParams.regionMode || 0);
        const place = (at + dir + list.length) % list.length;
        const current = list[place];
        
        KC.state.missionParams.regionMode = current;
        
        this.renderMissionStart(KC.state.activeLesson, true);
        
        const regionName = currentRegions[current].name;
        const old = KC.gates.setIsOld(lesson.id, current) ? `, ${KC.gates.OLD_NOTE}` : "";
        const more = list.length === 1 ? ". More open as you climb the ship" : "";
        this._say(`Target Zone: ${regionName}${old}, ${place + 1} of ${list.length}${more}`);
    },

    changeMissionLength: function(dir) {
        // v3.61: Sequence mode has no clock.
        if (this._isSequenceMode()) {
            KC.audio.playSound('error');
            this._say("Length: Untimed in Sequence mode. The run ends when the chain breaks.");
            return;
        }
        if (KC.audio.playSynth) {
            if (dir > 0) KC.audio.playSynth(3);
            else KC.audio.playSynth(4);
        } else {
            KC.audio.playSound('click'); 
        }
        
        let current = KC.state.missionParams.lengthMode;
        current += dir;
        if (current < 0) current = 2;
        if (current > 2) current = 0;
        KC.state.missionParams.lengthMode = current;
        this.renderMissionStart(KC.state.activeLesson, true);
        
        const isRace = (KC.state.activeLesson.id === "D00-MISSION-RACE") || (KC.state.activeLesson.generator === "race");
        const isStream = (KC.state.activeLesson.generator === "stream");
        const isLaunch = (KC.state.activeLesson.generator === "launch") || (KC.state.activeLesson.id === "D00-MISSION-LAUNCH");

        let label = "";
        if (isStream) {
            if (current === 0) label = "SHORT (3x10s)";
            else if (current === 1) label = "MEDIUM (3x20s)";
            else label = "LONG (3x30s)";
        } else if (isLaunch) {
            if (current === 0) label = "SHORT (30 Seconds)";
            else if (current === 1) label = "MEDIUM (60 Seconds)";
            else label = "LONG (120 Seconds)";
        } else if (isRace) {
            if (current === 0) label = "SHORT (8 Words)";
            else if (current === 1) label = "MEDIUM (14 Words)";
            else label = "LONG (20 Words)";
        } else {
            if (current === 0) label = "SHORT (12 Items)";
            else if (current === 1) label = "MEDIUM (24 Items)";
            else label = "LONG (36 Items)";
        }
        this._say(`Length set to ${label}, ${this._choicePos("length")}`);
    },

    changeDifficulty: function(dir) {
        if (KC.audio.playSynth) KC.audio.playSynth(57); else KC.audio.playSound('click');
        let current = KC.state.missionParams.difficulty;
        current += dir;
        if (current < 1) current = 5;
        if (current > 5) current = 1;
        KC.state.missionParams.difficulty = current;
        this.renderMissionStart(KC.state.activeLesson, true);

        const isRace = (KC.state.activeLesson.generator === "race") || (KC.state.activeLesson.id === "D00-MISSION-RACE");
        let desc = "";
        if (isRace) {
            const raceSpeed = 2400 - (current * 400);
            const speedSec = (raceSpeed / 1000).toFixed(1);
            const raceTitles = { 1: "CADET", 2: "ENSIGN", 3: "VETERAN", 4: "ELITE", 5: "COMMANDER" };
            desc = `${raceTitles[current]} (${speedSec}s)`;
        } else if (KC.state.activeLesson.generator === "reflex") {
            desc = KC.handlers.reflex.levelLabel(current);
        } else {
            const diffMap = { 1: "NOVICE (1600ms)", 2: "STANDARD (1400ms)", 3: "HARD (1200ms)", 4: "ELITE (1000ms)", 5: "COMMANDER (800ms)" };
            desc = diffMap[current];
        }
        this._say(`Difficulty: ${desc}, ${this._choicePos("difficulty")}`);
    },

    _isLaunchMission: function() {
        const lesson = KC.state.activeLesson;
        if (!lesson) return false;
        return (lesson.generator === "launch") || (lesson.id === "D00-MISSION-LAUNCH");
    },

    _isRaceMission: function() {
        const lesson = KC.state.activeLesson;
        return !!lesson && ((lesson.generator === "race") || (lesson.id === "D00-MISSION-RACE"));
    },

    // v3.76.0: 1 when row 0 is How to play (missions with a guide), else 0.
    _howtoOffset: function() {
        return (KC.setupHelp && KC.setupHelp.lessonHowtoKey(KC.state.activeLesson)) ? 1 : 0;
    },

    _getMaxCursor: function() {
        return this._getStartRow();
    },

    // v3.68.0: Start mission is the last row; Exit to Deck Hub sits just above it.
    _getStartRow: function() {
        return this._getExitRow() + 1;
    },

    _getExitRow: function() {
        return this._settingRows().length + this._howtoOffset();
    },

    // v3.76.0: Enter on the How to play row opens the mission's guide.
    openHowto: function() {
        const lesson = KC.state.activeLesson;
        const key = KC.setupHelp ? KC.setupHelp.lessonHowtoKey(lesson) : null;
        if (!key) return;
        const titles = { reflex: "SYSTEM OVERRIDE", race: "KEYBOARD COMMANDER RACE", stream: "DATA DUMP", launch: "LAUNCH CODES" };
        KC.setupHelp.openGuide(titles[key], KC.setupHelp.howto[key], () => {
            this.renderMissionStart(KC.state.activeLesson, false, true);
        });
    },

    adjustCurrentRow: function(dir) {
        const c = this.setupCursor;
        const startRow = this._getStartRow();
        const exitRow  = this._getExitRow();
        if (c === startRow || c === exitRow) return; // no adjustment on action rows
        const H = this._howtoOffset();                // v3.76.0: row 0 is How to play
        if (H && c === 0) return;
        this._adjustSettingRow(c - H, dir);
    },

    _adjustSettingRow: function(c, dir) {
        switch (this._settingRows()[c]) {
            case "region":     this.changeMissionRegion(dir); break;
            case "hand":       this.changeMissionSetting(dir); break;
            case "difficulty": this.changeDifficulty(dir); break;
            case "length":     this.changeMissionLength(dir); break;
            case "voice":      this.changeVoice(dir); break;
            case "spelling":   this.changeRaceSpelling(); break;
            case "code":       this.changeCodeLength(dir); break;
            case "mode":       this.changeLaunchMode(dir); break;
        }
    },

    // v3.177.0 (Brian): Word spelling in the race, Off unless the player turns it on.
    changeRaceSpelling: function() {
        if (KC.audio.playSynth) KC.audio.playSynth(34); else KC.audio.playSound('click');
        const on = !KC.handlers.race.spellingOn();
        KC.state.profile.settings.race_spelling = on;
        KC.core.saveProgress();
        this.renderMissionStart(KC.state.activeLesson, true);
        this._say(on
            ? `Word spelling: On. ${KC.state.missionParams.voice || "Amelia"} spells each word after Junie says it. 2 of 2`
            : "Word spelling: Off. You hear only the word. Tab or Slash spells it when you ask. 1 of 2");
    },

    changeCodeLength: function(dir) {
        if (KC.audio.playSynth) KC.audio.playSynth(34); else KC.audio.playSound('click');
        // v3.61: In Sequence mode this row is the starting chain length, 2 to 6.
        if (this._isSequenceMode()) {
            let n = (KC.state.missionParams.seqStartLength || 3) + dir;
            if (n < 2) n = 6;
            if (n > 6) n = 2;
            KC.state.missionParams.seqStartLength = n;
            this.renderMissionStart(KC.state.activeLesson, true);
            this._say(`Start Length: ${n}, ${n - 1} of 5`);
            return;
        }
        let current = KC.state.missionParams.codeLength || 4;
        current += dir;
        if (current < 4) current = 12;
        if (current > 12) current = 4;
        KC.state.missionParams.codeLength = current;
        this.renderMissionStart(KC.state.activeLesson, true);
        this._say(`Code Length: ${current}, ${current - 3} of 9`);
    },

    // v3.43: Toggle between Shadow Mode (type-along) and Recall Mode (working-memory).
    changeLaunchMode: function(dir) {
        if (KC.audio.playSynth) KC.audio.playSynth(34); else KC.audio.playSound('click');
        const modes = ["shadow", "recall", "sequence"];
        let current = modes.indexOf(KC.state.missionParams.launchMode || "shadow");
        if (current < 0) current = 0;
        current += dir;
        if (current < 0) current = modes.length - 1;
        if (current >= modes.length) current = 0;
        KC.state.missionParams.launchMode = modes[current];
        // v3.67.0: Sequence mode has its own music; Shadow and Recall use Launch music.
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle(modes[current] === "sequence" ? "sequence" : "launch");
        this.renderMissionStart(KC.state.activeLesson, true);
        const announceMap = {
            shadow: "Shadow Mode. Type-along permitted during dictation.",
            recall: "Recall Mode. Wait for the launch tone before typing.",
            sequence: "Sequence Mode. The Core reads a chain, you type it all back after the tone, and each round adds one link. One wrong key breaks the chain. Untimed."
        };
        this._say(`${announceMap[modes[current]]} ${current + 1} of ${modes.length}`);
    },

    changeVoice: function(dir) {
        if (KC.audio.playSynth) KC.audio.playSynth(62); else KC.audio.playSound('click');
        const tacticalVoices = ["Amelia", "Belle"];
        let current = tacticalVoices.indexOf(KC.state.missionParams.voice || "Amelia");
        current += dir;
        if (current < 0) current = tacticalVoices.length - 1;
        if (current >= tacticalVoices.length) current = 0;
        KC.state.missionParams.voice = tacticalVoices[current];
        this.renderMissionStart(KC.state.activeLesson, true);
        this._say(`Tactical Voice: ${tacticalVoices[current]}, ${this._choicePos("voice")}`);
    },

    executeMission: function() {
        if (KC.state.profile.settings && KC.state.profile.settings.preferred_voice === "Per-Mission") {
            if (!KC.state.profile.settings.mission_voices) KC.state.profile.settings.mission_voices = {};
            KC.state.profile.settings.mission_voices[KC.state.activeLesson.id] = KC.state.missionParams.voice;
            KC.core.saveProgress();
        }
        // v3.31.0: Trigger dynamic BGM transition with ambient map fallback
        const lesson = KC.state.activeLesson;
        if (KC.bgm && KC.bgm.switchToStyle) {
            const ambientMap = {
                "D00-MISSION-REFLEX": "systems",
                "D00-MISSION-RACE": "keyboard",
                "ARC-STREAM-01": "data",
                "D00-MISSION-LAUNCH": "launch"
            };
            let targetStyle = lesson && lesson.bgm_style ? lesson.bgm_style : (ambientMap[lesson.id] || "arcade");
            if (targetStyle === "launch" && KC.state.missionParams && KC.state.missionParams.launchMode === "sequence") targetStyle = "sequence"; // v3.67.0
            KC.bgm.switchToStyle(targetStyle);
        }

        if (!lesson) {
            console.error("Launch Failed: No activeLesson in state.");
            KC.hub.enterHub();
            return;
        }

        // Apply mission theme class to body
        document.body.classList.remove('theme-race', 'theme-reflex', 'theme-stream', 'theme-launch');
        if (lesson.generator === "race" || lesson.id === "D00-MISSION-RACE") {
            document.body.classList.add('theme-race');
        } else if (lesson.generator === "reflex") {
            document.body.classList.add('theme-reflex');
        } else if (lesson.generator === "stream") {
            document.body.classList.add('theme-stream');
        } else if (lesson.generator === "launch" || lesson.id === "D00-MISSION-LAUNCH") {
            document.body.classList.add('theme-launch');
        }

        // v3.25.0: Launch Codes uses its own init/handleInput pattern; its countdown runs after the first Space (v3.192.0)
        if (lesson.generator === "launch" || lesson.id === "D00-MISSION-LAUNCH") {
            const launchRegions = this.regionsLaunch;
            const rMode = KC.state.missionParams.regionMode || 0;
            const zoneName = (launchRegions[rMode] && launchRegions[rMode].name) ? launchRegions[rMode].name : "Numbers (Numpad)";

            let timeLimit = 30;
            if (KC.state.missionParams.lengthMode === 1) timeLimit = 60;
            if (KC.state.missionParams.lengthMode === 2) timeLimit = 120;

            const config = {
                time: timeLimit,
                codeLength: KC.state.missionParams.codeLength || 4,
                zone: zoneName,
                mode: KC.state.missionParams.launchMode || "shadow",
                startLength: KC.state.missionParams.seqStartLength || 3
            };
            KC.state.status = "ACTIVE_TYPING";
            this.activeHandler = KC.mission_launch;
            KC.mission_launch.init(config);
            return;
        }

        // v2.87: Safety check for handler existence before starting countdown
        const handler = (lesson.generator === "race") ? KC.handlers.race :
                        (lesson.generator === "stream") ? KC.handlers.stream :
                        (lesson.generator === "reflex") ? KC.handlers.reflex :
                        (lesson.generator === "echoc") ? KC.handlers.echoc : null;

        if (!handler) {
            KC.core.announce("Error: This mission lacks a valid engine handler. Returning to Deck Menu.");
            console.error("Handler missing for generator:", lesson.generator);
            setTimeout(() => KC.hub.enterHub(), 1500);
            return;
        }

        // v2.87: Clean countdown launch with no redundant announcements
        this.runCountdown(() => {
            KC.state.status = "ACTIVE_TYPING";
            this.activeHandler = handler;
            handler.start(lesson);
        });
    },

    handleInput: function(e) {
        if (this.activeHandler && KC.state.status === "ACTIVE_TYPING") {
            this.activeHandler.handleInput(e);
        }
    },

    updateInstability: function(isError) {
        if (!KC.state.instability || !KC.state.instability.active) return false;
        
        const tiers = [0, 0.15, 0.3, 0.5]; 
        
        if (isError) {
            KC.state.instability.tier++;
            KC.state.instability.recoveryStreak = 0; 
            
            if (KC.state.instability.tier >= 4) {
                this.triggerExplosion();
                return true; 
            }
        } else {
            KC.state.instability.recoveryStreak++;
            if (KC.state.instability.recoveryStreak >= 5) {
                if (KC.state.instability.tier > 0) {
                    KC.state.instability.tier--;
                    KC.state.instability.recoveryStreak = 0;
                }
            }
        }
        
        const vol = tiers[KC.state.instability.tier] !== undefined ? tiers[KC.state.instability.tier] : 0.5;
        KC.audio.setHazardIntensity(vol);
        return false;
    },

    // Escape in a mission: one rule for every mission (v3.155.0, kc_abandon.js).
    abortActiveMission: function() {
        KC.abandon.run();
    },

    triggerExplosion: function() {
        KC.audio.stopHazardLoop(0.1);
        
        const randEx = Math.floor(Math.random() * 7) + 1;
        KC.audio.playSFX(`sfx_explode_${randEx}`);
        
        KC.state.status = "FAIL_STATE";
        const payLine = this.payFailure();   // v3.120.0: logs the run; no Glitch penalty any more
        
        KC.els.displayText.textContent = "!!! CRITICAL FAILURE !!!\nSYSTEM OVERLOAD DETECTED\nREACTOR BREACH";
        
        const run = this.runSoFar();
        setTimeout(() => {
            this.showReportCard(run.acc, run.rate, run.streak, "F (SYSTEM DESTROYED)", run.time, "CRITICAL FAILURE", [payLine]);
        }, 2000); 
    },

    triggerMissionFail: function() {
        KC.state.status = "FAIL_STATE"; 
        KC.audio.stopActiveAudio();
        KC.audio.stopHazardLoop(0.5);
        
        const payLine = this.payFailure();   // v3.120.0: logs the run; no Glitch penalty any more
        
        const failureLog = [
            payLine
        ];
        const run = this.runSoFar();
        this.showReportCard(run.acc, run.rate, run.streak, "F (SYSTEM OFFLINE)", run.time, "MISSION CRITICAL FAILURE", failureLog);
    },

    // v3.196.2 (Brian): a failed run's report shows what was typed, not zeros.
    runSoFar: function() {
        const st = KC.state.stats || {}, total = st.totalKeys || 0, err = st.errors || 0;
        const secs = st.startTime ? (Date.now() - st.startTime) / 1000 : 0;
        return {
            acc: total > 0 ? Math.max(0, Math.round(((total - err) / total) * 100)) : 0,
            rate: secs > 0 ? (total / secs).toFixed(2) : 0,
            streak: KC.state.missionMaxStreak || 0,
            time: `${Math.floor(secs / 60)}m ${Math.floor(secs % 60)}s`
        };
    },

    // v3.120.0: the key set name for reports and the session log.
    regionName: function() {
        const lesson = KC.state.activeLesson;
        const regions = this.getRegions(lesson) || [];
        const r = regions[(KC.state.missionParams && KC.state.missionParams.regionMode) || 0];
        return r ? r.name : "General";
    },

    // v3.120.0: a failed shared mission is logged. v3.205.0: it pays a little (KC.economy).
    payFailure: function() {
        const lesson = KC.state.activeLesson || {};
        const st = KC.state.stats || {};
        return KC.economy.pay({
            id: lesson.id, name: lesson.name, level: (KC.state.missionParams || {}).difficulty,
            keySet: this.regionName(), keys: st.totalKeys, errors: st.errors,
            durationMs: st.startTime ? Date.now() - st.startTime : undefined, result: "failed", missed: st.missed
        }).line;
    },

    calculateGrade: function(acc, wpm) {
        if (acc >= 100) return "S (PERFECT)";
        if (acc >= 95) return "A (EXCELLENT)";
        if (acc >= 90) return "B (GREAT)";
        if (acc >= 80) return "C (GOOD)";
        if (acc >= 70) return "D (PASSABLE)";
        return "F (FAILURE)";
    },

    // result "partial" (v3.201.0): Data Dump overflowed late, with clean typing.
    completeLesson: function(result = "finished") {
        if (KC.state.status === "FAIL_STATE") return; 
        KC.audio.stopActiveAudio();
        KC.audio.stopHazardLoop(0.5);
        KC.audio.playSound('success');

        const stats = KC.state.stats;
        const params = KC.state.missionParams || { difficulty: 1 };
        const total = stats.totalKeys;
        const err = stats.errors;
        const accuracyPct = total > 0 ? Math.round(((total - err) / total) * 100) : 0;
        const maxStreak = KC.state.missionMaxStreak || 0;
        
        // Calculate Time & Speed Metrics
        const durationMs = Date.now() - stats.startTime;
        const durationSec = durationMs / 1000;
        const transmissionRate = (durationSec > 0) ? (total / durationSec).toFixed(2) : 0; 
        
        // v3.120.0: one payout rule for every mission (KC.economy), no penalties.
        const lesson = KC.state.activeLesson || {};
        const pay = KC.economy.pay({
            id: lesson.id, name: lesson.name, level: params.difficulty, keySet: this.regionName(),
            keys: total, errors: err, durationMs: durationMs, result: result,
            missed: KC.state.stats.missed
        });
        const rewardLog = [pay.line];

        const durationMin = durationMs / 60000;
        const wpm = durationMin > 0 ? Math.round((total / 5) / durationMin) : 0;
        const timeStr = `${Math.floor(durationSec/60)}m ${Math.floor(durationSec%60)}s`;

        const titleText = result === "partial" ? "PARTLY COMPLETE" : "MISSION COMPLETE";
        this.showReportCard(accuracyPct, transmissionRate, maxStreak, this.calculateGrade(accuracyPct, wpm), timeStr, titleText, rewardLog);
    },

    showReportCard: function(acc, transmissionRate, maxStreak, grade, time, note, rewardLog, tip = "") {
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
        if (KC.input && KC.input.flush) KC.input.flush();

        // --- DATA ENGINE LOGGING ---
        if (KC.state.profile && KC.state.profile.career) {
            const regionName = this.regionName();
            const missionID = (KC.state.activeLesson && (KC.state.activeLesson.name || KC.state.activeLesson.id)) || "Unknown";   // v3.120.0: was the whole lesson object
            
            // 1. Update 50-Mission Rolling Buffer
            KC.state.profile.career.history_buffer.push({
                date: Date.now(),
                id: missionID,
                rate: Number(transmissionRate) || 0,   // v3.223.0: keys a second
                acc: acc,
                grade: grade,
                region: regionName
            });
            if (KC.state.profile.career.history_buffer.length > 50) {
                KC.state.profile.career.history_buffer.shift();
            }
            
            // 2. Update Zone Specific Stats
            if (!KC.state.profile.career.zone_stats[regionName]) {
                KC.state.profile.career.zone_stats[regionName] = { missions: 0, wpmSum: 0, speeds: 0, accSum: 0 };
            }
            KC.state.profile.career.zone_stats[regionName].missions += 1;
            KC.state.profile.career.zone_stats[regionName].wpmSum += (Number(transmissionRate) || 0) * 12;   // v3.223.0: words of five keys a minute
            KC.state.profile.career.zone_stats[regionName].speeds = (KC.state.profile.career.zone_stats[regionName].speeds || 0) + 1;
            KC.state.profile.career.zone_stats[regionName].accSum += acc;
            
            // 3. Force save
            KC.core.saveProgress();
        }
        // ------------------------------------

        KC.state.status = "REPORT";
        const totalKeys = KC.state.stats.totalKeys || 0;
        const correctKeys = Math.max(0, totalKeys - (KC.state.stats.errors || 0));
        
        let lines = [
            `&gt;&gt; MISSION REPORT &lt;&lt;`,
            note,
            `RATING: ${grade}`,
            `TIME: ${time}`,
            `ACCURACY: ${acc}%`,
            `TRANSMISSION RATE: ${transmissionRate} TRS`,
            `MAX STREAK: ${maxStreak}`,
            `TOTAL KEYS: ${totalKeys}`,
            `CORRECT KEYS: ${correctKeys}`,
            `ERRORS: ${KC.state.stats.errors || 0}`
        ];
        
        if (rewardLog && rewardLog.length > 0) {
            lines.push("REWARDS:");
            rewardLog.forEach(r => lines.push(r));
        }
        if (tip) lines.push(tip);   // v3.173.0
        
        // v3.60.0: missions replay from the report (Enter = setup screen,
        // Escape = Hub). Tutorials still just continue.
        const isTutorial = !!(KC.state.activeLesson && KC.state.activeLesson.type === "tutorial");
        lines.push(isTutorial ? "[Enter: Continue | Up/Down: Review Report]" : KC.RESULTS_EXIT_LINE);

        KC.state.reportLines = lines;
        KC.state.reportIndex = 0;
        this.renderReport();
        
        let audioSum = `${note}. Rating ${grade.split(' ')[0]}. Time ${time}. ${correctKeys} correct ${correctKeys === 1 ? "key" : "keys"}. Accuracy ${acc} percent. Transmission Rate ${transmissionRate}. Max Streak ${maxStreak}. `;
        if (rewardLog && rewardLog.length > 0) audioSum += `Rewards: ${rewardLog.join(', ')}. `;
        if (tip) audioSum += `${tip} `;
        // v3.62.0: every results screen names Enter, Escape and Down Arrow (Brian's standard).
        audioSum += isTutorial ? "Press Enter to continue, or Down Arrow to review the report." : "Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.";
        
        KC.core.announce(audioSum);
    },

    navigateReport: function(dir) {
        if (KC.input && KC.input.flush) KC.input.flush();
        
        KC.state.reportIndex += dir;
        if (KC.state.reportIndex < 0) KC.state.reportIndex = 0;
        if (KC.state.reportIndex >= KC.state.reportLines.length) KC.state.reportIndex = KC.state.reportLines.length - 1;
        this.renderReport();
        // v3.62.0: say the line's position; re-sent at the ends so it is still read.
        const line = String(KC.state.reportLines[KC.state.reportIndex]).replace(/&gt;/g, '').replace(/&lt;/g, '').trim();
        this._say(`${line}, ${KC.state.reportIndex + 1} of ${KC.state.reportLines.length}`);
    },

    renderReport: function() {
        let display = "";
        KC.state.reportLines.forEach((line, i) => {
            // v3.94.0: this is textContent, so write real > and < (the old &gt; showed as text).
            let marker = (i === KC.state.reportIndex) ? "> " : "  ";
            display += marker + String(line).replace(/&gt;/g, ">").replace(/&lt;/g, "<") + "\n";
        });
        if (KC.state.reportLines[KC.state.reportLines.length - 1] === KC.RESULTS_EXIT_LINE) display += "\n[Up/Down: Review Report]";
        KC.els.displayText.textContent = display;
    },

    advanceFromReport: function() {
        if (KC.state.activeLesson.type === "tutorial") {
             this.loadLesson(KC.state.profile.currentLessonIndex + 1);
        } else {
             this.renderMissionStart(KC.state.activeLesson);
        }
    },
    
    // v3.155.0: Escape can cancel it, so every step checks its own number.
    countingDown: false,
    _countNo: 0,

    cancelCountdown: function() {
        if (!this.countingDown) return;
        this.countingDown = false;
        this._countNo++;
        if (KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
    },

    runCountdown: function(cb) {
        const no = ++this._countNo;
        this.countingDown = true;
        const steps = [["num_sn_3", "Three", "3..."], ["num_sn_2", "Two", "2..."], ["num_sn_1", "One", "1..."], ["word_go_sn", "GO!", "GO!"]];
        const step = (i) => {
            if (no !== this._countNo) return;
            KC.audio.playAudio(steps[i][0], steps[i][1], () => {
                if (no !== this._countNo) return;
                KC.els.displayText.textContent = steps[i][2];
                if (i + 1 < steps.length) { setTimeout(() => step(i + 1), 800); return; }
                this.countingDown = false;
                if (cb) cb();
            });
        };
        KC.els.displayText.textContent = "MISSION STARTING...";
        step(0);
    }
};