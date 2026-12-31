/* kc_input.js - v3.116 */

KC.input = {
    init: function() {
        window.addEventListener('keydown', (e) => this.handleGlobalKeys(e));
        // The name as it is typed, pasted or deleted, for sighted players.
        document.addEventListener('input', () => {
            if (["LOGIN_INPUT", "LOGIN_RENAME"].includes(KC.state.status) && !(KC.feedback && KC.feedback.open)) KC.hub.drawNameEntry(KC.els.inputTrap.value);
        });
        if (KC.els.inputTrap) {
            KC.els.inputTrap.addEventListener('blur', (e) => this.handleFocusLoss(e));
        }
        // Away from the window: give the field its own name back, unheard.
        window.addEventListener('blur', () => { if (KC.els.inputTrap) KC.els.inputTrap.removeAttribute('aria-label'); });
        // v3.116.0: coming back to the tab (after F1 help, Alt+Tab, another tab)
        // puts the keyboard back in the game and says how to carry on.
        window.addEventListener('focus', () => this.handleReturn());
        document.addEventListener('visibilitychange', () => { if (!document.hidden) this.handleReturn(); });
    },

    flush: function() {
        if (KC.els.inputTrap) {
            KC.els.inputTrap.value = "";
        }
    },

    /* v3.148.0 (Brian): NVDA's "speak typed words" keeps every letter and digit
     * typed since the last Space, Enter or arrow key, and says them all as one
     * word at the next Enter or Escape. Emptying the field does not help: the
     * list is NVDA's own. It is only dropped when focus leaves the field, so
     * the field is swapped for a fresh twin, named `label`, which the screen
     * reader says ("Mission report, edit, blank") instead of the numbers.
     * Does nothing when nothing was typed since the last such key. Returns true
     * when it swapped, so `label` is being read. `min`: how many characters
     * must be waiting (1 when a single one would be a nuisance too). */
    typedRun: 0,

    countTyped: function(e) {
        if (e.ctrlKey || e.altKey || e.metaKey || typeof e.key !== "string") return;
        if (e.key === "Backspace") this.typedRun = Math.max(0, this.typedRun - 1);
        else if (e.key.length === 1) this.typedRun = /[\p{L}\p{N}]/u.test(e.key) ? this.typedRun + 1 : 0;
        else if (/^(Enter|Escape|Arrow)/.test(e.key)) this.typedRun = 0;
    },

    forgetTyped: function(label, min = 2) {
        const old = KC.els.inputTrap;
        if (this.typedRun < min || !old || document.activeElement !== old) return false;
        this.typedRun = 0;
        const twin = old.cloneNode(false);
        twin.value = "";
        twin.setAttribute("aria-label", label);
        old.removeAttribute("id");
        old.className = "typed-out";
        old.tabIndex = -1;
        old.parentNode.insertBefore(twin, old.nextSibling);
        KC.els.inputTrap = twin;
        twin.addEventListener('blur', (e) => this.handleFocusLoss(e));
        this._swapping = true;                   // not a lost focus: no pause
        twin.focus();
        this._swapping = false;
        setTimeout(() => old.remove(), 1500);    // after the screen reader has let go of it
        return true;
    },

    // v3.131.0 (Brian): tabbed sub-menus no longer wrap. Returns the new tab,
    // "exit" (Left from the first tab: back to the deck hub) or "edge" (Right
    // from the last tab: stay put).
    tabStep: function(cur, count, dir) {
        const next = cur + dir;
        if (next < 0) return "exit";
        if (next >= count) return "edge";
        return next;
    },

    // v3.177.0: false until a key reaches the game after the launch screen. In
    // browse mode none does, so the profile screen's reminder says what to do.
    keysHeard: false,

    // v3.197.0 (Brian): F1 to F12 belong to the game only during a run on the
    // Function Keys set, countdown included. Everywhere else F5 still refreshes.
    wantsFunctionKeys: function() {
        const m = KC.mission, st = KC.state.status, h = KC.handlers;
        if (!m || !KC.state.activeLesson || m.regionName() !== "Function Keys") return false;
        if (st === "MISSION_START" || st === "BRIEFING") return m.countingDown;
        return (st === "ACTIVE_TYPING" || st === "FAIL_STATE") && (m.activeHandler === h.stream || m.activeHandler === h.reflex);
    },

    handleGlobalKeys: function(e) {
        this.keysHeard = true;
        // v3.70.0: any key restarts the mission setup idle prompt clock.
        if (KC.setupHelp) KC.setupHelp.activity();
        this.countTyped(e);

        // v3.73.0: Tab never moves focus out of the game (it dropped screen
        // readers out of focus mode). Screens that use Tab still receive it.
        if (e.key === "Tab" && KC.els.gameTerminal && KC.els.gameTerminal.hidden === false) e.preventDefault();

        // v3.73.0: the typing test needs every printable key, including
        // capital V and M (Shift+V / Shift+M are music shortcuts elsewhere).
        const typingTest = ["TUTORIAL", "LOGIN_INPUT", "LOGIN_RENAME", "LOGIN_BRING"].includes(KC.state.status) ||   // v3.188.0: a name may have a capital V or M
             (KC.state.status === "ACTIVE_TYPING" && KC.mission && KC.handlers && (KC.mission.activeHandler === KC.handlers.typetest || KC.mission.activeHandler === KC.handlers.shift || KC.mission.activeHandler === KC.handlers.intercept || KC.mission.activeHandler === KC.handlers.safari
            || KC.mission.activeHandler === KC.handlers.virus || KC.mission.activeHandler === KC.handlers.advance || KC.mission.activeHandler === KC.handlers.finalexam || (KC.mission.activeHandler === KC.handlers.comms && (KC.mission.comms.wantsCaps() || KC.mission.comms.wantsSymbols()))));   // v3.149.0
        // v3.101.0: Shortcut Safari needs Control+R and must never wipe progress by accident.
        const safari = (KC.state.status === "ACTIVE_TYPING" && KC.mission && KC.handlers && KC.mission.activeHandler === KC.handlers.safari);   // v3.80.0: Shift Change too; v3.95.0: Interception

        // --- DEV CONSOLE INTERCEPT ---
        if (e.ctrlKey && e.shiftKey && e.key === 'F2') {
            e.preventDefault();
            // v3.225.0 (Brian): the instructor menu, behind a passcode. The console is a row in it.
            if (e.repeat) return;
            if (KC.state.status === "DEV_CONSOLE") KC.dev.toggleConsole(); else KC.instructor.shortcut();
            return;
        }
        if (KC.instructor.active()) { KC.instructor.key(e); return; }

        if (KC.state.status === "DEV_CONSOLE") {
            e.preventDefault();
            if (["ArrowUp", "Up"].includes(e.key)) KC.dev.moveCursor(-1);
            if (["ArrowDown", "Down"].includes(e.key)) KC.dev.moveCursor(1);
            if (["Enter"].includes(e.key)) KC.dev.executeAction();
            return;
        }

        // --- SHORTCUT CAPTURE TEST (v3.100.0, dev console) --- gets every key first.
        if (KC.state.status === "SHORTCUT_TEST" && KC.shortcutTest) {
            KC.shortcutTest.key(e);
            return;
        }

        // --- SILENT MODIFIERS ---
        if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) {
            return;
        }

        // --- PROGRESS WIPE CONFIRMATION (v3.99.0) ---
        // Control+Shift+Backspace/Delete only asks; Enter wipes, any other key cancels.
        if (this._wipePending) {
            e.preventDefault();
            this._wipePending = false;
            if (e.key === "Enter") {
                KC.core.announce("Wiping progress.");
                setTimeout(() => KC.core.resetProgress(), 500);
            } else {
                KC.core.announce("Cancelled. Your progress is safe.");
            }
            return;
        }

        // --- A YES OR NO QUESTION (v3.167.0) --- kc_skip_ask.js
        if (KC.state.status === "SCENE_ASK") { KC.skipAsk.key(e); return; }

        // --- PAUSED (v3.116.0) --- focus left the page mid-mission.
        // Enter carries on where it stopped, Escape leaves the mission.
        if (KC.state.status === "PAUSED") {
            if (["F5", "F11", "F12"].includes(e.key) || (e.ctrlKey && e.key.toLowerCase() === "r")) return;
            e.preventDefault();
            if (e.key === "Enter") this.resumeFromPause();
            else if (KC.abandon.busy()) this.resumeFromPause();   // v3.155.0: the report is on its way
            else if (e.key === "Escape") {
                this._pausedAudio = null;
                KC.state.status = "ACTIVE_TYPING";
                this.escapeMission();
            }
            else KC.core.announce("Game paused. Press Enter to resume, or Escape to leave the mission.", true);
            return;
        }

        // --- BROWSER DEFAULTS WHITELIST ---
        // v3.108.0: a Shortcut Safari practice room may need F2 (rename) or Escape (cancel the rename).
        const roomWants = safari && KC.mission.safari && KC.mission.safari.wantsKey && KC.mission.safari.wantsKey(e);
        // --- FUNCTION KEYS SET (v3.197.0) --- with Control, Alt, Shift or Windows
        // held they stay the browser's, so Alt+F4 and Control+F5 still work.
        if (/^F([1-9]|1[0-2])$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey && this.wantsFunctionKeys()) {
            e.preventDefault();
            if (KC.state.status === "ACTIVE_TYPING") KC.mission.handleInput(e);
            return;
        }
        // --- BROWSER HELP KEYS (v3.116.0) ---
        // F1 opens a browser help tab, F3 opens Find, F7 asks about caret
        // browsing. Each one pulled focus out of the game, so they are blocked.
        if (["F1", "F3", "F7"].includes(e.key) && !e.ctrlKey && !e.altKey && !roomWants) {
            e.preventDefault();
            return;
        }
        if ((["F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12"].includes(e.key) && !roomWants) || 
            (e.ctrlKey && e.key.toLowerCase() === "r" && !safari)) {
            return;
        }

        // --- EMERGENCY OVERRIDES ---
        if (e.ctrlKey && e.shiftKey && (e.key === "Backspace" || e.key === "Delete") && !safari) {
            e.preventDefault();
            this._wipePending = true;
            KC.core.announce("Wipe all progress for this cadet? This cannot be undone. Press Enter to wipe, or any other key to cancel.", true);
            return;
        }

        // --- GLOBAL AUDIO CONTROLS ---
        // v3.99.0: only plain Shift+V / Shift+M; never with Control, Alt or Windows held
        // (Control+Shift+V is paste as plain text).
        const plainShift = !e.ctrlKey && !e.altKey && !e.metaKey;
        if (plainShift && e.shiftKey && e.key.toLowerCase() === "v" && !typingTest) {
            e.preventDefault();
            if (KC.bgm) KC.bgm.cycleVolume();
            return;
        }
        if (plainShift && e.shiftKey && e.key.toLowerCase() === "m" && !typingTest) {
            e.preventDefault();
            if (KC.bgm) KC.bgm.cycleStyle();
            return;
        }

        // --- HOW TO PLAY GUIDE (v3.76.0) --- open on any mission setup
        // screen: Up/Down step, Enter or Escape back to the setup screen.
        if (KC.setupHelp && KC.setupHelp.guideOpen()) {
            KC.setupHelp.guideKey(e);
            return;
        }

        // --- LOGIN NAVIGATION ---
        if (KC.state.status === "LOGIN") {
            e.preventDefault();
            const options = KC.hub.loginOptions();

            if (e.key === "ArrowDown") { KC.audio.playSound('click'); KC.hub.navigateLogin(1); }
            else if (e.key === "ArrowUp") { KC.audio.playSound('click'); KC.hub.navigateLogin(-1); }
            else if (e.key === "Enter") { if (!e.repeat) { KC.audio.playSound('click'); KC.hub.selectLogin(); } }
            else if (e.key === "Delete") KC.hub.askDeleteLogin();
            // v3.188.0 (Brian): on a profile, T sends it out; on the other rows it still finds a name.
            else if (e.key.toLowerCase() === "t" && !e.ctrlKey && !e.altKey && !e.metaKey && KC.hub.loginProfile()) { if (!e.repeat) KC.transfer.openSend(KC.hub.loginProfile()); }
            else if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.altKey && !e.metaKey && KC.hub.loginProfile()) { if (!e.repeat) KC.hub.openRename(); }   // v3.189.0
            else if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
                const char = e.key.toLowerCase();
                let nextIndex = -1;
                for (let i = 1; i <= options.length; i++) {
                    let checkIndex = (KC.state.menuSelection + i) % options.length;
                    if (options[checkIndex].toLowerCase().startsWith(char)) {
                        nextIndex = checkIndex;
                        break;
                    }
                }
                if (nextIndex !== -1) {
                    KC.audio.playSound('click');
                    KC.state.menuSelection = nextIndex;
                    KC.hub.renderLogin(false);
                }
            }
            return;
        }

        // --- LOGIN INPUT CAPTURE ---
        if (KC.state.status === "LOGIN_RENAME" && (e.key === "Enter" || e.key === "Escape")) {
            e.preventDefault();
            if (!e.repeat) { if (e.key === "Enter") KC.hub.submitRename(); else KC.hub.closeRename(); }
            return;
        }
        if (KC.state.status === "LOGIN_INPUT" || KC.state.status === "LOGIN_RENAME") {
            if (e.key === "Enter") {
                e.preventDefault();
                if (!e.repeat) KC.hub.submitLoginName();     // a held Enter must not take the name unheard
            } else if (e.key === "Escape") {
                e.preventDefault();
                KC.audio.playSound('click');
                KC.hub.renderLogin(false);
            }
            return;
        }

        // --- MOVING A PROFILE (v3.188.0) --- kc_transfer.js
        if (KC.transfer.active()) { KC.transfer.key(e); return; }

        // --- LOGIN DELETE CONFIRMATION ---
        if (KC.state.status === "LOGIN_DELETE") {
            e.preventDefault();
            if (e.repeat) return;
            if (e.key === "Enter") KC.hub.answerDeleteLogin(true);
            else if (e.key === "Escape") KC.hub.answerDeleteLogin(false);
            return;
        }

        // --- ECHO CHAMBER: ACTIVE MODE ---
        if (KC.state.status === "ECHOC_ACTIVE") {
            e.preventDefault(); 
            KC.echoc.handleInput(e);
            return;
        }

        // --- ACTIVE TYPING ROUTER ---
        if (KC.state.status === "ACTIVE_TYPING") {
            if (e.key === "Escape" && !roomWants) {
                e.preventDefault();
                this.escapeMission();
            } else {
                KC.mission.handleInput(e);
            }
            return;
        }

        // --- BOOT SCREEN ---
        if (KC.state.status === "BOOT") {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                KC.core.bootSystem(); 
            }
            return;
        }

        // --- ECHO CHAMBER: START SCREEN ---
        if (KC.state.status === "ECHOC_START") {
            e.preventDefault(); 
            if (e.key === "Escape" || (e.key === "ArrowLeft" && !e.repeat)) {   // v3.227.0 (Brian): Left goes back too
                this.flush();
                KC.echoc.exit();
            } else if (e.key === "Enter") {
                this.flush();
                if (KC.audio.playSynth) KC.audio.playSynth(24);
                KC.echoc.startDiagnostics();
            }
            return; 
        }

        // --- TUTORIAL ---
        if (KC.state.status === "TUTORIAL") {
            KC.tutorial.handleGlobalKeys(e);
            return;
        }

        // --- MISSION START / BRIEFING ---
        if (KC.state.status === "MISSION_START" || KC.state.status === "BRIEFING") {
            e.preventDefault();

            // v3.155.0: during 3, 2, 1 only Escape works; it goes back to the setup.
            if (KC.mission.countingDown) {
                if (e.key === "Escape" && !e.repeat) {
                    KC.mission.cancelCountdown();
                    this.flush();
                    KC.core.announceWithNext(`Cancelled. ${KC.state.activeLesson.name} Setup.`);
                    KC.mission.renderMissionStart(KC.state.activeLesson, false, true);
                }
                return;
            }

            if (e.key.toLowerCase() === 'x') {
                // v3.70.0: shared X rule (kc_setup_help.js).
                if (KC.setupHelp) KC.setupHelp.pressX();
                return;
            }

            const maxCursor = KC.mission._getMaxCursor();
            const startRow  = KC.mission._getStartRow();
            const exitRow   = KC.mission._getExitRow();

            if (e.key === "ArrowUp") {
                KC.audio.playSound('click');
                KC.mission.setupCursor--;
                if (KC.mission.setupCursor < 0) KC.mission.setupCursor = maxCursor;
                KC.mission.renderMissionStart(KC.state.activeLesson, false, true);
            }
            else if (e.key === "ArrowDown") {
                KC.audio.playSound('click');
                KC.mission.setupCursor++;
                if (KC.mission.setupCursor > maxCursor) KC.mission.setupCursor = 0;
                KC.mission.renderMissionStart(KC.state.activeLesson, false, true);
            }
            else if (e.key === "ArrowLeft") {
                KC.mission.adjustCurrentRow(-1);
            }
            else if (e.key === "ArrowRight") {
                KC.mission.adjustCurrentRow(1);
            }
            else if (e.key === "Enter") {
                this.flush();
                if(KC.audio.stopIntro) KC.audio.stopIntro();
                if (KC.mission.setupCursor === exitRow) {
                    KC.hub.enterHub();
                } else if (KC.mission.setupCursor === 0 && KC.mission._howtoOffset() === 1) {
                    KC.mission.openHowto();                      // v3.76.0: How to play row
                } else {
                    KC.mission.executeMission();
                }
            }
            else if (e.key === "Escape") {
                // v3.41: Full S6 killswitch for Mission Setup / Briefing abort.
                if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
                if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
                this.flush();
                KC.hub.enterHub();
            }
            return;
        }

        // --- MISSION REPORT ---
        if (KC.state.status === "REPORT") {
            e.preventDefault(); 
            if (e.key === "Enter") {
                this.flush();
                KC.mission.advanceFromReport();
            } else if (e.key === "ArrowUp") {
                KC.mission.navigateReport(-1);
            } else if (e.key === "ArrowDown") {
                KC.mission.navigateReport(1);
            } else if (e.key === "Escape") {
                // v3.60.0: Enter replays (mission setup), Escape returns to the Hub.
                // Tutorials keep Enter-only so the lesson chain is not skipped.
                const lesson = KC.state.activeLesson;
                if (lesson && lesson.type === "tutorial") return;
                if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                           // S6 step 3
                if (KC.mission) KC.mission.activeHandler = null;
                KC.hub.enterHub();                                                      // S6 step 4
            }
            return;
        }

        // --- HUB NAVIGATION ---
        if (KC.state.status === "HUB" || KC.state.status === "MENU") {
            e.preventDefault(); 
            if (["Enter", "g", "G"].includes(e.key)) {
                this.flush(); 
                KC.hub.openGameMenu();
            }
            return;
        }

        // --- LINE READER (v3.120.0): Data Cache and Deck status ---
        if (KC.state.status === "LINES") {
            e.preventDefault();
            if (e.key === "ArrowDown") { KC.audio.playSound('click'); KC.hub.moveLineReader(1); }
            else if (e.key === "ArrowUp") { KC.audio.playSound('click'); KC.hub.moveLineReader(-1); }
            else if (e.key === "Escape" || (e.key === "ArrowLeft" && !e.repeat)) { this.flush(); const back = KC.state.lineReader && KC.state.lineReader.onEscape; if (back) back(); else KC.hub.enterHub(); }
            else if (e.repeat) return;
            else if (e.key === "Enter" && KC.state.lineReader && KC.state.lineReader.onEnter) { this.flush(); KC.state.lineReader.onEnter(); }
            return;
        }

        // --- DECK STORES and the DATA CACHE (v3.182.0) --- kc_store.js
        if (["STORE", "STORE_SCENE", "CACHE"].includes(KC.state.status)) { KC.store.key(e); return; }
        if (KC.state.status === "FAREWELL") { e.preventDefault(); return; }

        // --- CALL COMMANDER KEYBOARD (v3.169.0) ---
        if (KC.state.status === "CK_CALL") {
            e.preventDefault();
            this.flush();
            KC.call.key(e);
            return;
        }

        // --- ELEVATOR (v3.118.0) ---
        if (KC.state.status === "ELEVATOR") {
            e.preventDefault();
            if (e.key === "ArrowDown") KC.hub.moveElevator(1);
            else if (e.key === "ArrowUp") KC.hub.moveElevator(-1);
            else if (e.key === "Enter") { this.flush(); KC.hub.selectElevator(); }
            else if (e.key === "Escape" || (e.key === "ArrowLeft" && !e.repeat)) { this.flush(); KC.hub.enterHub(); }
            return;
        }

        // --- ABOUT (v3.221.0) --- kc_about.js
        if (KC.state.status === "ABOUT") { KC.about.key(e); return; }

        // --- MENU NAVIGATION ---
        if (KC.state.status === "MENU_NAV") {
            e.preventDefault(); 
            if (KC.tips.playing) { if (!e.repeat) KC.tips.skip(); return; }   // v3.176.0: any key skips a tip
            const deckID = KC.hub.currentDeckID();
            const menuItems = KC.hub.getHubMenu(deckID);
            const menuMax = menuItems.length;

            if (e.key === "ArrowDown") {
                KC.audio.playSound('click'); 
                KC.state.menuSelection = (KC.state.menuSelection + 1) % menuMax;
                KC.hub.renderGameMenu(false);
            } else if (e.key === "ArrowUp") {
                KC.audio.playSound('click'); 
                KC.state.menuSelection = (KC.state.menuSelection - 1 + menuMax) % menuMax;
                KC.hub.renderGameMenu(false);
            } else if (e.key === "ArrowLeft") {
                // v3.131.0 (Brian): Left walks back out of a sub-menu to the hub,
                // so on the hub itself it must not open the row again.
                return;
            } else if (e.key === "Enter" || e.key === "ArrowRight") {
                this.flush();
                const selected = menuItems[KC.state.menuSelection];
                
                // v2.73.1: Dynamic Menu Audio Routing
                if (KC.store.menuSound("enter")) { /* v3.182.0: Typewriter Keys */ }
                else if (selected.type === "echoc") {
                    if (KC.audio.playSynth) KC.audio.playSynth(24);
                } else if (selected.type === "cache" || selected.type === "archive") {
                    if (KC.audio.playSynth) KC.audio.playSynth(30);
                } else {
                    if (KC.audio.playSynth) KC.audio.playSynth(23);
                }
                
                if (selected.type === "deck_info") {
                    KC.core.announce(`${selected.label}. ${selected.desc}`);
                }
                else if (selected.type === "not_built") {
                    KC.core.announce(`${selected.label.replace(/ \(not built yet\)$/, "")} is not built yet.`);
                }
                else if (selected.type === "call_ck") KC.call.start();
                else if (selected.type === "elevator") KC.hub.enterElevator();
                else if (selected.type === "deck_status") KC.hub.enterDeckStatus();
                else if (KC.hub.openMissionItem(selected)) { /* v3.118.0: every mission type opens from a deck hub */ }
                else if (selected.type === "arcade") KC.hub.enterArcade();
                else if (selected.type === "fabricator") KC.hub.enterFabricator();
                else if (selected.type === "engineering") KC.hub.enterEngineering();
                else if (selected.type === "store") KC.store.enter(deckID);
                else if (selected.type === "cache") KC.hub.enterDataCache();
                else if (selected.type === "archive") KC.hub.enterArchive();
                else if (selected.type === "echoc") KC.echoc.init(); 
                else if (selected.type === "settings") KC.hub.openSettingsMenu();
                else if (selected.type === "feedback") KC.feedback.show();   // v3.185.0
                else if (selected.type === "about") KC.about.enter();        // v3.221.0
                else if (selected.type === "stay_out") {
                    KC.core.announce("Abandon all hope, yee who enter.");
                    setTimeout(() => {
                        KC.instructor.open();                // v3.225.0
                    }, 1500); // Give the TTS time to read the warning before popping the console
                }
                else if (selected.type === "save_exit") { KC.core.saveProgress(); KC.store.farewell(() => KC.core.restart("Progress saved.")); }
            } else if (e.key === "Escape") {
                this.flush();
                KC.hub.enterHub();
            }
            return;
        }
        
        // --- ENGINEERING ---
        if (KC.state.status === "ENGINEERING") {
            e.preventDefault(); 
            const categories = GAME_DATA.engineering;
            if (!categories || categories.length === 0) { KC.hub.enterHub(); return; }

            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                const step = this.tabStep(KC.state.engCategoryIndex, categories.length, e.key === "ArrowRight" ? 1 : -1);
                if (step === "exit") { this.flush(); KC.hub.enterHub(); return; }
                if (step === "edge") { KC.audio.playSound('error'); KC.core.announce("Last tab. Left Arrow goes back."); return; }
                KC.audio.playSound('click');
                KC.state.engCategoryIndex = step;
                KC.state.engItemIndex = 0; 
                KC.hub.renderEngineering(true); 
            }
            else if (e.key === "ArrowDown") { 
                KC.audio.playSound('click');
                const cat = categories[KC.state.engCategoryIndex];
                KC.state.engItemIndex = (KC.state.engItemIndex + 1) % cat.items.length; 
                KC.hub.renderEngineering(false); 
            }
            else if (e.key === "ArrowUp") { 
                KC.audio.playSound('click');
                const cat = categories[KC.state.engCategoryIndex];
                KC.state.engItemIndex = (KC.state.engItemIndex - 1 + cat.items.length) % cat.items.length; 
                KC.hub.renderEngineering(false); 
            }
            else if (e.key === "Enter") { this.flush(); KC.hub.processEngineeringTransaction(); }
            else if (e.key === "Escape") { this.flush(); KC.hub.enterHub(); }
            return;
        }

        // --- FABRICATOR ---
        if (KC.state.status === "FABRICATOR") {
            e.preventDefault(); 
            const categories = GAME_DATA.fabricator_recipes;
            if (!categories || categories.length === 0) { KC.hub.enterHub(); return; }

            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                const step = this.tabStep(KC.state.fabCategoryIndex, categories.length, e.key === "ArrowRight" ? 1 : -1);
                if (step === "exit") { this.flush(); KC.hub.enterHub(); return; }
                if (step === "edge") { KC.audio.playSound('error'); KC.core.announce("Last tab. Left Arrow goes back."); return; }
                KC.audio.playSound('click'); KC.state.fabCategoryIndex = step; KC.state.fabItemIndex=0; KC.hub.renderFabricator(true);
            }
            else if (e.key === "ArrowDown") { KC.audio.playSound('click'); KC.state.fabItemIndex++; KC.hub.renderFabricator(false); }
            else if (e.key === "ArrowUp") { KC.audio.playSound('click'); KC.state.fabItemIndex--; KC.hub.renderFabricator(false); }
            else if (e.key === "Enter") { this.flush(); KC.hub.processTransaction(); }
            else if (e.key === "Escape") { this.flush(); KC.hub.enterHub(); }
            return;
        }

        // --- ARCADE ---
        if (KC.state.status === "ARCADE") {
            e.preventDefault(); 
            const depts = KC.gates.arcade();
            if (!depts || depts.length === 0) { KC.hub.enterHub(); return; }

            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                const step = this.tabStep(KC.state.arcade.tab, depts.length, e.key === "ArrowRight" ? 1 : -1);
                if (step === "exit") { this.flush(); KC.hub.enterHub(); return; }
                if (step === "edge") { KC.audio.playSound('error'); KC.core.announce("Last tab. Left Arrow goes back."); return; }
                KC.state.arcade.tab = step; KC.state.arcade.index = 0;
                KC.audio.playTabSound(step, e.key === "ArrowRight" ? 1 : -1);   // v3.212.0
                KC.hub.renderArcade(true);
            }
            else if (e.key === "ArrowDown") { KC.audio.playSound('click'); KC.state.arcade.index++; KC.hub.renderArcade(false); }
            else if (e.key === "ArrowUp") { KC.audio.playSound('click'); KC.state.arcade.index--; KC.hub.renderArcade(false); }
            else if (e.key === "Enter") { this.flush(); KC.hub.processArcadeSelection(); }
            else if (e.key === "Escape") { this.flush(); KC.hub.enterHub(); }
            return;
        }

        // --- ARCHIVE_SETUP (v3.47.0, hardened v3.47.1) ---
        // S1 strict equality on each branch; no `||` fall-throughs.
        // S4 ghost-key gate is the ABSOLUTE first line of this state block —
        //    held arrow keys (common with screen-reader review cursors) cannot
        //    overflow the menu navigation buffer.
        // S6 Esc executes the canonical killswitch order:
        //    stopIntro -> stopActiveAudio -> flush -> enterHub.
        // S7 compliance: no native modals — Esc returns via Hub render.
        if (KC.state.status === "ARCHIVE_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (e.key === "ArrowDown")    { KC.audio.playSound('click'); KC.hub.navigateArchiveSetup(1); }
            else if (e.key === "ArrowUp") { KC.audio.playSound('click'); KC.hub.navigateArchiveSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.adjustArchiveSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.adjustArchiveSetup(-1); }
            else if (e.key === "Enter")   { this.flush(); KC.hub.selectArchiveSetup(); }
            else if (e.key === "x" || e.key === "X") { KC.hub.toggleArchiveIntro(); }   // v3.58.0
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- ACOUSTIC_SETUP (v3.59.0) --- same shape as ARCHIVE_SETUP.
        if (KC.state.status === "ACOUSTIC_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            // v3.59.1: Up/Down move through the levels too. They used to repeat
            // the same label, which screen readers skip, so only "blank" was heard.
            if (e.key === "ArrowRight" || e.key === "ArrowDown")   { KC.audio.playSound('click'); KC.hub.adjustAcousticSetup(1); }
            else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { KC.audio.playSound('click'); KC.hub.adjustAcousticSetup(-1); }
            else if (e.key === "Enter")     { this.flush(); KC.hub.selectAcousticSetup(); }
            else if (e.key === "x" || e.key === "X") { KC.hub.toggleAcousticIntro(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- COMMS_SETUP (v3.63.0) --- same shape as ACOUSTIC_SETUP.
        if (KC.state.status === "COMMS_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.adjustCommsSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.adjustCommsSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeCommsSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeCommsSetup(-1); }
            else if (e.key === "Enter")     { this.flush(); KC.hub.selectCommsSetup(); }
            else if (e.key === "x" || e.key === "X") { KC.hub.toggleCommsIntro(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- INCIN_SETUP (v3.65.0) --- same shape as COMMS_SETUP.
        if (KC.state.status === "INCIN_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.adjustIncinSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.adjustIncinSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeIncinSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeIncinSetup(-1); }
            else if (e.key === "Enter")     { this.flush(); KC.hub.selectIncinSetup(); }
            else if (e.key === "x" || e.key === "X") { KC.hub.toggleIncinIntro(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- CORE_SETUP (v3.146.0) --- same shape as INCIN_SETUP.
        if (KC.state.status === "CORE_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.adjustCoreSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.adjustCoreSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeCoreSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeCoreSetup(-1); }
            else if (e.key === "Enter")     { this.flush(); KC.hub.selectCoreSetup(); }
            else if (e.key === "x" || e.key === "X") { KC.hub.toggleCoreIntro(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- VIRUS_SETUP (v3.149.0) --- same shape as INCIN_SETUP.
        if (KC.state.status === "VIRUS_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.adjustVirusSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.adjustVirusSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeVirusSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeVirusSetup(-1); }
            else if (e.key === "Enter")     { this.flush(); KC.hub.selectVirusSetup(); }
            else if (e.key === "x" || e.key === "X") { KC.setupHelp.pressX(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- ADVANCE_SETUP (v3.151.0) --- same shape as VIRUS_SETUP.
        if (KC.state.status === "ADVANCE_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.adjustAdvanceSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.adjustAdvanceSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeAdvanceSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeAdvanceSetup(-1); }
            else if (e.key === "Enter")     { this.flush(); KC.hub.selectAdvanceSetup(); }
            else if (e.key === "x" || e.key === "X") { KC.setupHelp.pressX(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- FINAL_SETUP (v3.158.0) --- same shape as ADVANCE_SETUP.
        if (KC.state.status === "FINAL_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.adjustFinalSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.adjustFinalSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeFinalSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeFinalSetup(-1); }
            else if (e.key === "Enter")     { this.flush(); KC.hub.selectFinalSetup(); }
            else if (e.key === "x" || e.key === "X") { KC.setupHelp.pressX(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- ENGINE_SETUP (v3.66.0) --- Up/Down rows, Left/Right values.
        if (KC.state.status === "ENGINE_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.moveEngineSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.moveEngineSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeEngineSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeEngineSetup(-1); }
            else if (e.key === "Enter")      { this.flush(); KC.hub.selectEngineSetup(); }
            else if (e.key === "x" || e.key === "X") { KC.hub.toggleEngineIntro(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- TERRA_SETUP (v3.208.0) --- TerraByte's two missions (mission_terra.js).
        if (KC.state.status === "TERRA_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.moveTerraSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.moveTerraSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeTerraSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeTerraSetup(-1); }
            else if (e.key === "Enter")      { this.flush(); KC.hub.selectTerraSetup(); }
            else if (e.key === "x" || e.key === "X") { if (KC.setupHelp) KC.setupHelp.pressX(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- BRIDGE_MENU (v3.222.0) --- Bridge Stations and Away Missions, two tabs (kc_bridge.js).
        if (KC.state.status === "BRIDGE_MENU") { e.preventDefault(); KC.bridge.key(e); return; }

        // --- AWAY_SETUP (v3.210.0) --- the Away Missions' shared setup screen (mission_away.js).
        if (KC.state.status === "AWAY_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                const dir = e.key === "ArrowDown" ? 1 : -1;
                KC.audio.playSound('click');
                KC.hub.moveAwaySetup(dir);
            }
            else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { KC.audio.playSound('click'); KC.hub.changeAwaySetup(e.key === "ArrowRight" ? 1 : -1); }
            else if (e.key === "Enter") { this.flush(); KC.hub.selectAwaySetup(); }
            else if (e.key === "x" || e.key === "X") { if (KC.setupHelp) KC.setupHelp.pressX(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.bridge.leaveSetup();                                                  // S6 step 4
            }
            return;
        }

        // --- TYPETEST_SETUP (v3.73.0) --- Up/Down rows, Left/Right values,
        // Enter starts (or opens How to play / History).
        if (KC.state.status === "TYPETEST_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (KC.hub.ttPage !== null) {                        // How to play or History pages
                if (e.key === "ArrowDown")    { KC.audio.playSound('click'); KC.hub.stepTypetestPage(1); }
                else if (e.key === "ArrowUp") { KC.audio.playSound('click'); KC.hub.stepTypetestPage(-1); }
                else if (["Enter", "Escape", "ArrowLeft"].includes(e.key)) { KC.audio.playSound('click'); KC.hub.closeTypetestPage(); }
                return;
            }
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.moveTypetestSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.moveTypetestSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeTypetestSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeTypetestSetup(-1); }
            else if (e.key === "Enter")      { this.flush(); KC.hub.selectTypetestSetup(); }
            else if (e.key === "x" || e.key === "X") { if (KC.setupHelp) KC.setupHelp.pressX(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- SAFARI_SETUP (v3.101.0) --- same keys as Interception setup.
        if (KC.state.status === "SAFARI_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (KC.hub.sfPage !== null) {                        // History pages
                if (e.key === "ArrowDown")    { KC.audio.playSound('click'); KC.hub.stepSafariPage(1); }
                else if (e.key === "ArrowUp") { KC.audio.playSound('click'); KC.hub.stepSafariPage(-1); }
                else if (["Enter", "Escape", "ArrowLeft"].includes(e.key)) { KC.audio.playSound('click'); KC.hub.closeSafariPage(); }
                return;
            }
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.moveSafariSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.moveSafariSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeSafariSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeSafariSetup(-1); }
            else if (e.key === "Enter")      { this.flush(); KC.hub.selectSafariSetup(); }
            else if (e.key === "x" || e.key === "X") { if (KC.setupHelp) KC.setupHelp.pressX(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();
                this.flush();
                KC.bridge.leaveSetup();
            }
            return;
        }

        // --- INTERCEPT_SETUP (v3.95.0) --- same keys as Shift Change setup.
        if (KC.state.status === "INTERCEPT_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (KC.hub.icPage !== null) {                        // History pages
                if (e.key === "ArrowDown")    { KC.audio.playSound('click'); KC.hub.stepInterceptPage(1); }
                else if (e.key === "ArrowUp") { KC.audio.playSound('click'); KC.hub.stepInterceptPage(-1); }
                else if (["Enter", "Escape", "ArrowLeft"].includes(e.key)) { KC.audio.playSound('click'); KC.hub.closeInterceptPage(); }
                return;
            }
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.moveInterceptSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.moveInterceptSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeInterceptSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeInterceptSetup(-1); }
            else if (e.key === "Enter")      { this.flush(); KC.hub.selectInterceptSetup(); }
            else if (e.key === "x" || e.key === "X") { if (KC.setupHelp) KC.setupHelp.pressX(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- SHIFT_SETUP (v3.80.0) --- Up/Down rows, Left/Right values,
        // Enter starts (or opens How to play / History).
        if (KC.state.status === "SHIFT_SETUP") {
            if (e.repeat) return;                                // S4
            e.preventDefault();
            if (KC.hub.scPage !== null) {                        // History pages
                if (e.key === "ArrowDown")    { KC.audio.playSound('click'); KC.hub.stepShiftPage(1); }
                else if (e.key === "ArrowUp") { KC.audio.playSound('click'); KC.hub.stepShiftPage(-1); }
                else if (["Enter", "Escape", "ArrowLeft"].includes(e.key)) { KC.audio.playSound('click'); KC.hub.closeShiftPage(); }
                return;
            }
            if (e.key === "ArrowDown")       { KC.audio.playSound('click'); KC.hub.moveShiftSetup(1); }
            else if (e.key === "ArrowUp")    { KC.audio.playSound('click'); KC.hub.moveShiftSetup(-1); }
            else if (e.key === "ArrowRight") { KC.audio.playSound('click'); KC.hub.changeShiftSetup(1); }
            else if (e.key === "ArrowLeft")  { KC.audio.playSound('click'); KC.hub.changeShiftSetup(-1); }
            else if (e.key === "Enter")      { this.flush(); KC.hub.selectShiftSetup(); }
            else if (e.key === "x" || e.key === "X") { if (KC.setupHelp) KC.setupHelp.pressX(); }
            else if (e.key === "Escape") {
                if (KC.audio && KC.audio.stopIntro)        KC.audio.stopIntro();         // S6 step 1
                if (KC.audio && KC.audio.stopActiveAudio)  KC.audio.stopActiveAudio();   // S6 step 2
                this.flush();                                                            // S6 step 3
                KC.hub.enterHub();                                                       // S6 step 4
            }
            return;
        }

        // --- ARCHIVE ---
        if (KC.state.status === "ARCHIVE") {
            e.preventDefault(); 
            if (KC.crew.reading) { KC.crew.key(e); return; }   // v3.174.0: a crew file is open
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") { 
                // v3.226.0: five tabs (my progress, history, zones, story scenes, crew files)
                // v3.131.0 (Brian): no wrap. Left from the first tab goes back to the hub.
                const step = this.tabStep(KC.state.archive.tab, 5, e.key === "ArrowRight" ? 1 : -1);
                if (step === "exit") { this.flush(); KC.hub.enterHub(); return; }
                if (step === "edge") { KC.audio.playSound('error'); KC.core.announce("Last tab. Left Arrow goes back."); return; }
                KC.state.archive.tab = step;
                KC.state.archive.index = 0; 
                // v3.123.0: a tab sound instead of the click, and the tab's name first
                KC.audio.playTabSound(KC.state.archive.tab, e.key === "ArrowRight" ? 1 : -1);
                KC.hub.renderArchive(false, true); 
            }
            else if (e.key === "ArrowDown") { KC.audio.playSound('click'); KC.hub.navigateArchiveContent(1); }
            else if (e.key === "ArrowUp") { KC.audio.playSound('click'); KC.hub.navigateArchiveContent(-1); }
            else if (e.key === "Enter" && KC.state.archive.tab === 0) { if (!e.repeat) KC.progress.enter(KC.state.archive.index); }
            else if (e.key === "Enter" && KC.state.archive.tab === 3) { this.flush(); KC.hub.replayArchiveScene(); }
            else if (e.key === "Enter" && KC.state.archive.tab === 4) { KC.crew.read(KC.state.archive.index); }
            else if (e.key === "Escape") { this.flush(); KC.hub.enterHub(); }
            return;
        }

        // --- SETTINGS ---
        if (KC.state.status === "SETTINGS") {
            e.preventDefault();
            const sm = KC.hub.settingsMenu;

            if (e.key === "ArrowUp") {
                KC.audio.playSound('click');
                sm.row = (sm.row - 1 + 6) % 6;
                KC.hub.renderSettingsMenu(false);
            } else if (e.key === "ArrowDown") {
                KC.audio.playSound('click');
                sm.row = (sm.row + 1) % 6;
                KC.hub.renderSettingsMenu(false);
            } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                KC.audio.playSound('click');
                const dir = (e.key === "ArrowRight") ? 1 : -1;
                const settings = KC.state.profile.settings;

                if (sm.row === 0) {
                    // Theme
                    sm.themeIndex = (sm.themeIndex + dir + sm.themes.length) % sm.themes.length;
                    settings.theme = sm.themes[sm.themeIndex];
                    KC.hub.applyTheme(settings.theme);
                    KC.core.saveProgress();
                } else if (sm.row === 1) {
                    // Font Size
                    sm.fontIndex = (sm.fontIndex + dir + sm.fontSizes.length) % sm.fontSizes.length;
                    settings.font_size = sm.fontSizes[sm.fontIndex];
                    KC.hub.applyFontSize(settings.font_size);
                    KC.core.saveProgress();
                } else if (sm.row === 2) {
                    // Music Style
                    sm.styleIndex = (sm.styleIndex + dir + sm.musicStyles.length) % sm.musicStyles.length;
                    KC.bgm.saveStyle(sm.musicStyles[sm.styleIndex]);   // v3.143.0: Bridge keeps its own
                    KC.core.saveProgress();
                    KC.bgm.playPreview(sm.musicStyles[sm.styleIndex]);
                } else if (sm.row === 3) {
                    // Volume
                    sm.volumeIndex = (sm.volumeIndex + dir + sm.volumeStages.length) % sm.volumeStages.length;
                    KC.bgm.setVolume(sm.volumeStages[sm.volumeIndex]);
                } else if (sm.row === 4) {
                    // Tactical Voice
                    sm.voiceIndex = (sm.voiceIndex + dir + sm.tacticalVoices.length) % sm.tacticalVoices.length;
                    settings.preferred_voice = sm.tacticalVoices[sm.voiceIndex];
                    KC.core.saveProgress();
                } else if (sm.row === 5) {
                    // Helpful Tips (v3.176.0, kc_tips.js)
                    settings.helpful_tips = !KC.tips.on();
                    KC.core.saveProgress();
                }

                KC.hub.renderSettingsMenu(false);
            } else if (e.key === "Escape") {
                this.flush();
                KC.hub.enterHub();
            }
            return;
        }
    },

    handleFocusLoss: function() {
        if (this._swapping) return;              // v3.148.0: forgetTyped
        if (KC.feedback && KC.feedback.open) return;   // v3.185.0: the feedback box freezes the game itself
        // v3.69.0: a stray mouse click on the page (header, footer, margins)
        // drops focus to the body. Take it straight back so the keyboard keeps
        // working, and do not pause. Focus moved on purpose to another element
        // (the PageUp diagnostic textarea) or to another window is left alone.
        setTimeout(() => {
            const a = document.activeElement;
            if ((a === null || a === document.body) && document.hasFocus() && KC.els.inputTrap && KC.els.gameTerminal && KC.els.gameTerminal.hidden === false) {
                KC.els.inputTrap.focus();
            }
        }, 0);
        if (document.hasFocus() && document.activeElement === document.body) return;
        // v3.101.0: Shortcut Safari's own edit box has focus on purpose.
        if (KC.mission && KC.mission.safari && KC.mission.safari.isEditFocused && KC.mission.safari.isEditFocused()) return;
        if (KC.state.status === "ACTIVE_TYPING") {
            // v3.116.0: pause the current voice line instead of throwing it
            // away, so Enter can carry on exactly where the mission stopped.
            this._pausedAudio = null;
            if (KC.audio && KC.audio.activeAudio) {
                try { KC.audio.activeAudio.pause(); this._pausedAudio = KC.audio.activeAudio; } catch (err) {}
            }
            if (KC.audio && KC.audio.stopTestNodes) KC.audio.stopTestNodes();
            KC.state.status = "PAUSED";
            KC.track.pause();                        // v3.223.0
            this._pauseAnnounced = false;
            const h = KC.mission && KC.mission.activeHandler;
            if (h && typeof h.pause === "function") h.pause();   // v3.199.1: stop its clock too
            KC.core.announce("Focus lost. Game paused.", true);
        }
    },

    // v3.41 S6 killswitch, shared by Escape in a mission and Escape while paused.
    // v3.155.0: what happens next is in kc_abandon.js.
    escapeMission: function(asked = false) {
        if (KC.abandon.busy()) return;
        // v3.167.0 (Brian): a boss's cut scene asks before it is skipped.
        const fin = KC.mission.activeHandler === KC.handlers.finalexam ? KC.mission.finalexam : null;
        if (!asked && fin && fin.inScene()) { fin.askToSkip(() => this.escapeMission(true)); return; }
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.core && KC.core.stopNagTimer) KC.core.stopNagTimer();
        // kc_abandon.js flushes: the Typing Certification counts the open line first.
        if (KC.mission && KC.mission.abortActiveMission) {
            KC.mission.abortActiveMission();
        } else {
            KC.hub.enterHub();
        }
    },

    // v3.116.0: the page has focus again.
    handleReturn: function() {
        if (document.hidden) return;
        setTimeout(() => {
            if (!document.hasFocus()) return;
            const term = KC.els.gameTerminal;
            if (!term || term.hidden !== false) return;
            const a = document.activeElement;
            if ((a === null || a === document.body) && KC.els.inputTrap) KC.els.inputTrap.focus();
            if (KC.state.status === "PAUSED" && !this._pauseAnnounced) {
                this._pauseAnnounced = true;
                KC.core.announce("Game paused. Press Enter to resume, or Escape to leave the mission.", true);
            }
        }, 50);
    },

    resumeFromPause: function() {
        KC.state.status = "ACTIVE_TYPING";
        KC.track.resume();
        const aud = this._pausedAudio;
        this._pausedAudio = null;
        KC.core.announce("Resumed.", true);
        if (aud && KC.audio && KC.audio.activeAudio === aud) {
            const p = aud.play();
            if (p && p.catch) p.catch(() => {});
        }
        const h = KC.mission && KC.mission.activeHandler;
        if (h && typeof h.resume === "function") h.resume();
    }
};