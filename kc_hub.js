/* kc_hub.js - v3.37.0 */

KC.hub = {

    settingsMenu: {
        themes: ["matrix", "amber", "solar", "blue", "inverse", "violet", "moon", "blueprint"],
        fontSizes: ["100", "125", "150", "200"],
        musicStyles: ["default", "spaghetti", "arcade", "bluegrass", "celestial", "spacebattle", "spacewonder"],
        volumeStages: [0, 5, 10, 20, 30, 40],
        tacticalVoices: ["Amelia", "Belle", "Per-Mission"],
        row: 0,
        themeIndex: 0,
        fontIndex: 0,
        styleIndex: 0,
        volumeIndex: 2,
        voiceIndex: 1
    },

    renderMenu: function() {
        KC.core.loadRoster();
        this.renderLogin(true);
    },

    /* --- The profile screen (guidance v3.170.0, Brian) ---
     * Delete has no row of its own, so this screen says it: in the welcome, in
     * the lines at the bottom, once on the first profile the player moves to,
     * and in the idle reminder (kc_setup_help.js, LOGIN). */
    LOGIN_NEW: "Create New Cadet",
    LOGIN_EXIT: "Exit",
    LOGIN_MAX: 40,              // profiles in one browser (v3.189.0, Brian)
    loginHoldUntil: 0,          // the welcome is probably still being read: no reminder yet
    _loginTipGiven: false,      // "Enter to play, Delete to remove" was said on a profile row

    loginOptions: function() {
        return [this.LOGIN_NEW, ...KC.state.roster, this.LOGIN_EXIT, KC.transfer.BRING];   // v3.188.0: Bring in a profile
    },

    // The selected profile's name, or null on the other rows.
    loginProfile: function() {
        const i = KC.state.menuSelection;
        return (i >= 1 && i <= KC.state.roster.length) ? KC.state.roster[i - 1] : null;
    },

    loginRowText: function() {
        const options = this.loginOptions();
        return `${options[KC.state.menuSelection]}, ${KC.state.menuSelection + 1} of ${options.length}`;
    },

    // isEntering: the full welcome. notice: said before the row (after a delete or a cancel).
    renderLogin: function(isEntering = false, notice = "") {
        KC.state.status = "LOGIN";
        KC.state.menuSelection = KC.state.menuSelection || 0;
        if(KC.input && KC.input.flush) KC.input.flush();
        KC.core.updateStatusBar();
        document.body.classList.add('theme-login');

        const has = KC.state.roster.length > 0;
        let content = "TERMINAL LOGIN\nKeyboard only. No mouse needed.\n";
        if (notice) content += `\n${notice}\n\n`;
        content += has ? "Choose your profile, or create a new one:\n\n" : "New here? Press Enter to create your profile:\n\n";

        // v3.189.0: a long list shows the rows around the selected one, so that the
        // directions below it stay on the screen.
        const options = this.loginOptions(), SHOWN = 11;
        const from = options.length > SHOWN + 2 ? Math.max(0, Math.min(options.length - SHOWN, KC.state.menuSelection - 5)) : 0;
        const to = options.length > SHOWN + 2 ? from + SHOWN : options.length;
        if (from > 0) content += `(${from} more above)\n`;
        options.slice(from, to).forEach((opt, i) => {
            const cursor = (from + i === KC.state.menuSelection) ? "> " : "  ";
            content += `${cursor}${opt}\n`;
        });
        if (to < options.length) content += `(${options.length - to} more below)\n`;

        content += "\n[Up and Down Arrows: move | Enter: choose]";
        if (has) content += "\n[First letter of a name: jump to it]\n[T: send the selected profile to another computer | R: rename it]\n[Delete: remove the selected profile. It asks first.]";
        content += `\n["${KC.transfer.BRING}", the last row: get yours from another computer]`;
        KC.els.displayText.textContent = content;
        KC.els.statusBar.textContent = "Awaiting Login...";

        if (isEntering) {
            if (KC.bgm && !KC.bgm.isInitialized) {
                KC.bgm.init();
                KC.bgm.start("default", 10);
            }
            const guide = has
                ? "Select your profile. Use the Up and Down Arrows to move, and Enter to choose. When you are on a profile, T sends it to another computer, R renames it, and Delete removes it. Delete asks you first."
                : `New here? Press Enter to create your profile. A name is filled in for you, so you can press Enter again to start. If you already have one on another computer, press the Up Arrow for ${KC.transfer.BRING}.`;
            const welcome = `Welcome to Keyboard Commander. This game is played with the keyboard only; you never need the mouse. ${guide}`;
            this._loginTipGiven = false;
            this.loginHoldUntil = Date.now() + 600 + KC.setupHelp.speechMs(welcome);
            setTimeout(() => {
                // A fast player may already have moved on.
                if (KC.state.status === "LOGIN" && this.loginHoldUntil) KC.core.announce(`${welcome} ${this.loginRowText()}.`);
            }, 600);
            return;
        }

        this.loginHoldUntil = 0;
        let text = `${this.loginRowText()}.`;
        if (notice) text = `${notice} ${text}`;
        else if (this.loginProfile() && !this._loginTipGiven) {
            this._loginTipGiven = true;
            text += " Enter to play, T to send it to another computer, R to rename, Delete to remove.";
        }
        KC.core.announce(text);
    },

    navigateLogin: function(dir) {
        const count = this.loginOptions().length;
        KC.state.menuSelection = (KC.state.menuSelection + dir + count) % count;
        this.renderLogin(false);
    },

    selectLogin: function() {
        const name = this.loginProfile();

        if (name) {
            KC.core.loadProfile(name);
            if (KC.bgm) KC.bgm.applyProfileSettings(KC.state.profile);
            if (KC.state.profile.settings) {
                this.applyTheme(KC.state.profile.settings.theme || "matrix");
                this.applyFontSize(KC.state.profile.settings.font_size || "100");
            }
            this.routeProfileBoot();
        } else if (KC.state.menuSelection === 0) {
            if (KC.state.roster.length >= this.LOGIN_MAX) {
                KC.audio.playSound('error');
                this.renderLogin(false, this.loginFullText());
                return;
            }
            KC.state.status = "LOGIN_INPUT";
            const name = this.freeCadet();
            this.fillName(name);
            KC.core.announce(`New Cadet Registration. The name ${name} is filled in for you. Press Enter to use it, or type your own name and press Enter. Escape goes back.`);
        } else if (this.loginOptions()[KC.state.menuSelection] === KC.transfer.BRING) {
            KC.transfer.openBring();
        } else {
            KC.audio.playSound('click');
            KC.core.restart("You are back at the launch screen.");
        }
    },

    loginFullText: function() {
        return `This computer has ${KC.state.roster.length} profiles and has no room for more. To make room, move to one nobody needs and press Delete.`;
    },

    // v3.189.0 (Brian): a player who cannot type yet takes this name with Enter.
    freeCadet: function() { return this.freeName("Cadet 1"); },

    // The name itself, or with the next free number: Cadet 1, Cadet 2; Perpi, Perpi 2.
    freeName: function(name) {
        const used = this.loginOptions();
        if (!used.includes(name)) return name;
        const m = name.match(/^(.*\S) (\d{1,6})$/);
        const base = m ? m[1] : name;
        let n = m ? Number(m[2]) + 1 : 2;
        while (used.includes(`${base} ${n}`)) n++;
        return `${base} ${n}`;
    },

    // The name is selected, so typing replaces it.
    fillName: function(name, notice = "") {
        this.nameFilled = name;
        const trap = KC.els.inputTrap;
        if (trap) { trap.value = name; trap.focus(); trap.select(); }
        this.drawNameEntry(name, notice);
    },

    drawNameEntry: function(typed, notice = "") {
        if (KC.state.status === "LOGIN_RENAME") {
            KC.els.displayText.textContent = `>> RENAME ${this.loginProfile()} <<\n\n${notice ? notice + "\n\n" : ""}Type the new name:\n\n> ${typed}_\n\n[Enter: save the name | Escape: keep the old name]`;
            return;
        }
        if (typed === this.nameFilled) {
            KC.els.displayText.textContent = `>> NEW CADET REGISTRATION <<\n\n${notice ? notice + "\n\n" : ""}Press Enter to use this name, or type your own:\n\n> ${typed}\n\n[Enter: create the profile | Escape: go back]`;
            return;
        }
        KC.els.displayText.textContent = `>> NEW CADET REGISTRATION <<\n\n${notice ? notice + "\n\n" : ""}Type a name for your profile:\n\n> ${typed}_\n\n[Enter: create the profile | Escape: go back]`;
    },

    // v3.170.0: a name already on the list used to replace that profile's saved progress.
    submitLoginName: function() {
        const name = KC.els.inputTrap.value.trim();
        if (name.length > 0 && !this.loginOptions().includes(name)) {
            KC.audio.playSound('click');
            KC.core.createProfile(name);
            if(KC.input && KC.input.flush) KC.input.flush();
            this.routeProfileBoot();
            return;
        }
        const free = this.freeCadet();
        const msg = `${name.length > 0 ? `The name ${name} is already used` : "The name is empty"}, so ${free} is filled in. Press Enter to use it, or type a different name. Escape goes back.`;
        this.fillName(free, msg);
        KC.core.announce(msg);
    },

    /* --- R renames the selected profile (v3.189.0, Brian) --- */
    openRename: function() {
        const name = this.loginProfile();
        KC.audio.playSound('click');
        this.loginHoldUntil = 0;
        KC.state.status = "LOGIN_RENAME";
        this.fillName(name);
        KC.core.announce(`Rename ${name}. Type the new name and press Enter, or press Escape to keep ${name}.`);
    },

    submitRename: function() {
        const old = this.loginProfile(), name = KC.els.inputTrap.value.trim();
        if (name === old) { this.closeRename(); return; }
        if (!name || this.loginOptions().includes(name)) {
            const msg = `${name ? `The name ${name} is already used` : "The name is empty"}. Type a different name and press Enter, or press Escape to keep ${old}.`;
            KC.audio.playSound('error');
            this.fillName(old, msg);
            KC.core.announce(msg);
            return;
        }
        KC.audio.playSound('click');
        this.renderLogin(false, KC.core.renameProfile(old, name) ? `${old} is now called ${name}.` : `The new name could not be saved, so the profile is still called ${old}.`);
    },

    closeRename: function() {
        KC.audio.playSound('click');
        this.renderLogin(false, `The name is still ${this.loginProfile()}.`);
    },

    askDeleteLogin: function() {
        const name = this.loginProfile();
        this.loginHoldUntil = 0;
        if (!name) {
            KC.audio.playSound('error');
            KC.core.announce(KC.state.roster.length
                ? "This row can't be deleted. Move to a profile first, then press Delete."
                : "There is no profile to delete yet. Press Enter on Create New Cadet to make one.");
            return;
        }
        KC.audio.playSound('click');
        KC.state.status = "LOGIN_DELETE";
        KC.els.displayText.textContent = `>> DELETE PROFILE <<\n\nAre you sure you want to permanently delete ${name}?\nAll progress in this profile will be lost.\n\n[Enter: delete it | Escape: keep it]`;
        KC.core.announce(`Delete profile ${name}? All its progress will be lost. Press Enter to delete it, or Escape to keep it.`);
    },

    answerDeleteLogin: function(yes) {
        const name = this.loginProfile();
        KC.audio.playSound('click');
        if (yes) {
            KC.core.deleteProfile(name);
            KC.state.menuSelection = 0;
        }
        this.renderLogin(false, yes ? `Profile ${name} deleted.` : `Profile ${name} kept.`);
    },

    // v3.177.0 (Brian): said when no key has reached the game yet.
    LOGIN_MODE_HELP: "If the arrow keys do nothing, your screen reader is keeping them. With NVDA, press NVDA plus Space to switch to focus mode. With JAWS, press Insert plus Z to turn off the virtual cursor.",

    // The idle reminder for each of the three screens (kc_setup_help.js).
    loginReminder: function() {
        const text = this.loginReminderText();
        return KC.input.keysHeard ? text : `${text} ${this.LOGIN_MODE_HELP}`;
    },

    loginReminderText: function() {
        const name = this.loginProfile();
        if (KC.transfer.active()) return KC.transfer.reminder();
        if (KC.state.status === "LOGIN_DELETE") return `Delete profile ${name}? Press Enter to delete it, or Escape to keep it.`;
        if (KC.state.status === "LOGIN_INPUT") {
            const typed = KC.els.inputTrap ? KC.els.inputTrap.value.trim() : "";
            if (typed && typed === this.nameFilled) return `The name ${typed} is filled in. Press Enter to use it, or type your own name. Escape goes back.`;
            return typed ? `You have typed ${typed}. Press Enter to create this profile, or Escape to go back.`
                         : "Type a name for your profile and press Enter, or press Escape to go back.";
        }
        if (KC.state.status === "LOGIN_RENAME") {
            const typed = KC.els.inputTrap ? KC.els.inputTrap.value.trim() : "";
            return typed && typed !== name ? `You have typed ${typed}. Press Enter to rename ${name}, or Escape to keep the old name.`
                                           : `Type a new name for ${name} and press Enter, or press Escape to keep it.`;
        }
        if (name) return `${name} is selected. Press Enter to play, T to send it to another computer, R to rename it, or Delete to remove it. Use the Up and Down Arrows for the other choices.`;
        if (this.loginOptions()[KC.state.menuSelection] === KC.transfer.BRING) return `${KC.transfer.BRING} is selected. Press Enter if your profile is on another computer and you have a code for it. Use the Up and Down Arrows for the other choices.`;
        if (KC.state.menuSelection > 0) return "Exit is selected. Use the Up and Down Arrows to find your profile or Create New Cadet, then press Enter.";
        if (KC.state.roster.length) return "Press Enter to create a new profile, or use the Down Arrow to find yours. On your profile, T sends it to another computer, R renames it and Delete removes it.";
        return `Press Enter to create your profile and start the game. You don't have to type a name. If you already have one on another computer, press the Up Arrow for ${KC.transfer.BRING}.`;
    },

    routeProfileBoot: function() {
        document.body.classList.remove('theme-login');
        
        // v3.119.0: a new cadet plays the tutorial (scene player), then lands on
        // the Garbage Deck hub. Everyone else goes straight to their deck's hub.
        // v3.167.0 (Brian): an experienced player may say no to the tutorial.
        // v3.168.0 (Brian): the opening film comes first, once for each new profile.
        if (KC.state.profile.tutorial_done === false) {
            if (KC.scenes.seen("opening")) this.askTutorial();
            else KC.scenes.play("opening", { onDone: () => this.askTutorial() });
            return;
        }
        KC.store.greet();                                     // v3.182.0: the chosen title
        this.enterHub();
    },

    askTutorial: function() {
        const text = `Welcome aboard, ${KC.state.profile.name}. Play the tutorial? It shows you where your fingers go and how the game works. It is always in the Archive, under Story scenes. Press Y to play it, or N to go straight to the Garbage Deck.`;
        KC.els.displayText.textContent = text;
        KC.els.statusBar.textContent = "Play the tutorial? Y or N";
        KC.skipAsk.ask({
            text: text,
            yes: () => KC.scenes.play("tutorial", { onDone: (skipped) => this.tutorialDone(skipped) }),
            no: () => this.tutorialDone(true)
        });
    },

    // Whoever skipped it, at the question or part way, gets four tips on the way in.
    tutorialDone: function(skipped) {
        KC.state.profile.tutorial_done = true;
        KC.state.profile.currentDeck = 0;
        KC.state.menuSelection = 0;
        KC.core.saveProgress();
        if (skipped) KC.scenes.play("skip_tips", { onDone: () => this.enterHub() });
        else this.enterHub();
    },

    // v3.119.0: Archive tab 3, Story scenes. Enter replays; the Archive comes back afterwards.
    replayArchiveScene: function() {
        const list = KC.scenes.replayList();
        const item = list[KC.state.archive.index];
        if (!item) return;
        KC.scenes.play(item.id, { onDone: () => {
            KC.state.archive.tab = 3;
            this.renderArchive(false, true);
        } });
    },

    enterHub: function() {
        const arriving = KC.state.status !== "MENU_NAV";   // Escape on the hub itself is not an arrival
        // --- v3.19.0 Contextual BGM Restore ---
        if (KC.bgm && typeof KC.bgm.restoreStyle === 'function') {
            KC.bgm.restoreStyle();
        }

        document.body.classList.remove('theme-login', 'theme-race', 'theme-reflex', 'theme-stream');
        KC.state.status = "HUB";
        if(KC.input && KC.input.flush) KC.input.flush();
        
        if (typeof KC.state.menuSelection === 'undefined') {
            KC.state.menuSelection = 0;
        }
        
        KC.state.status = "MENU_NAV";
        KC.store.arrive();                                    // v3.182.0: The Purring Engine

        // v3.126.0 (Brian): Amelia's one-time hub briefing, first time on the deck.
        if (this.playHubBriefing(this.currentDeckID())) return;
        if (arriving && KC.part2.arrive(this.currentDeckID())) return;    // v3.206.0: the story after The Final Exam
        if (arriving && KC.tips.liftOpen(this.currentDeckID())) return;   // v3.178.0: always, before any tip
        if (this.playSettingsHint()) return;
        if (arriving && KC.tips.arrive(this.currentDeckID())) return;   // v3.176.0: kc_tips.js

        this.renderGameMenu(true);
    },

    /* v3.127.0 (Brian): Snippy's settings reminder. Once, on the third return
     * to a deck hub, if the player has never opened Sound and Sight Settings.
     * Plays only when its recording exists; the menu is read after it. */
    SETTINGS_HINT_RETURNS: 3,
    playSettingsHint: function() {
        const p = KC.state.profile;
        if (!p || !p.tutorial_done || p.settings_opened || p.settings_hint_done) return false;
        p.hub_visits = (p.hub_visits || 0) + 1;          // the first visit is arriving, the rest are returns
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        if (p.hub_visits < this.SETTINGS_HINT_RETURNS + 1) return false;
        if (!(GAME_DATA.audio_bank || {}).snippy_settings_hint) return false;
        p.settings_hint_done = true;
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        KC.audio.playAudio("snippy_settings_hint", "", () => {
            if (KC.state.status === "MENU_NAV") this.renderGameMenu(true);
        });
        return true;
    },

    /* --- Hub briefings (v3.126.0, Brian 2026-12-16) ---
     * Played once per profile, the first time the player reaches a deck hub
     * that has one. Enter skips, Shift+Enter starts it again. After that the
     * hub's idle prompt (kc_setup_help.js) reminds screen reader players how
     * to move. Replay from Archive, Story scenes. The briefing plays only
     * once its recordings exist, so a text-only version never uses up the
     * one play. */
    HUB_BRIEFINGS: {
        0: {
            title: "Garbage Deck: Amelia's hub briefing",
            prompt: "Press Enter to start exploring, or Shift and Enter to hear Amelia again.",
            lines: [
                ["hub0_1", "Amelia: Welcome to the Garbage Deck, cadet. This is the deck hub, your home base down here. The Up and Down arrows move through the menu, and Enter picks a row."],
                ["hub0_2", "Amelia: The first three rows are your everyday training: System Override, Keyboard Commander and Data Dump. Every round you finish earns Data Blocks."],
                ["hub0_3", "Amelia: The Earth Archive is for brand new typists, still learning where the keys are. It's also the place to learn the vowels, up on the row above. No timer, no pressure. You hear a sound from old Earth, and you spell what you hear."],
                ["hub0_4", "Amelia: The Incinerator is this deck's boss, and it's locked. Snippy will open it for a pile of Data Blocks. Pay her once, and it stays open. And yes, cadet, it's a bribe. She prefers processing fee."],
                ["hub0_5", "Amelia: And if you're ever stuck, Call Commander Keyboard. He'll grumble, but he'll tell you what's left to do on this deck."],
                ["hub0_6", "Amelia: That's the tour. Press Enter, and the deck is yours."]
            ]
        }
    },

    hubBriefingReady: function(deckID) {
        const b = this.HUB_BRIEFINGS[deckID];
        const bank = GAME_DATA.audio_bank || {};
        return !!(b && b.lines.every(l => bank[l[0]]));
    },

    // Registers the briefing as a scene (so the Archive can replay it) and plays it if due.
    playHubBriefing: function(deckID) {
        const b = this.HUB_BRIEFINGS[deckID];
        const p = KC.state.profile;
        if (!b || !p || !p.tutorial_done || !KC.scenes || !this.registerHubBriefing(deckID)) return false;
        const id = "hub_" + deckID;
        if (KC.scenes.seen(id)) return false;
        KC.scenes.play(id, { onDone: () => { KC.tips.quiet = true; this.enterHub(); } });   // v3.176.0: no tip right after the tour
        return true;
    },

    registerHubBriefing: function(deckID) {
        const b = this.HUB_BRIEFINGS[deckID];
        if (!b || !this.hubBriefingReady(deckID)) return false;
        const id = "hub_" + deckID;
        if (!GAME_DATA.scenes) GAME_DATA.scenes = {};
        if (!GAME_DATA.scenes[id]) {
            GAME_DATA.scenes[id] = {
                title: b.title,
                steps: [{
                    id: id + "_1",
                    briefing: b.lines.map(l => l[1]).join("\n\n"),
                    lines: b.lines.map(l => ({ clips: [l[0]], text: l[1], who: "Amelia" })),
                    briefing_prompt: b.prompt,
                    image: deckID === 0 ? "art/scenes/web/02_amelia_welcome.jpg" : undefined   // v3.139.0
                }]
            };
        }
        return true;
    },

    // v3.118.0: rows every deck hub shares, after the deck's own rows.
    hubCommonRows: [
        { label: "Deck status", type: "deck_status", desc: "What is done and what is left before this deck's boss, and what it costs to open it." },
        { label: "Call Commander Keyboard", type: "call_ck", desc: "A crackly call to Commander Keyboard. He grumbles, and tells you what you still need on this deck." },
        { label: "Elevator", type: "elevator", desc: "Ride to another deck. Beating a deck's boss opens the next deck up." },
        { label: "Arcade", type: "arcade", desc: "Every special mission and boss you have opened so far, in three tabs, one for each part of the game. It fills up as you climb the ship." },
        { label: "Archive", type: "archive", desc: "See how your typing is coming along, meet the crew in the Crew files, replay story scenes and briefings, and review your recent missions and keyboard zones." },
        { label: "Store", type: "store", desc: "" },          // v3.182.0: named and counted by KC.store.row
        { label: "Data Cache", type: "cache", desc: "Your Data Blocks and store vouchers, your collection, the prizes you won from bosses, and your titles." },
        { label: "Sound and Sight Settings", type: "settings", desc: "Adjust themes, text size and ambient music, and turn helpful tips on or off." },
        { label: "Send feedback", type: "feedback", desc: "Tell us about a problem or an idea. Control Shift F does the same from anywhere in the game, even during a mission." },   // v3.185.0
        { label: "About", type: "about", desc: "The story behind the game, in four tabs. Visit The Chatbot Chronicles, the comedy series that inspired it. More is coming soon." },   // v3.221.0
        { label: "Stay Out", type: "stay_out", desc: "For authorized personnel only. Opens the Dev Console with a verbal warning." },
        { label: "Save and Exit", type: "save_exit", desc: "Save your current progress and power down the terminal." }
    ],

    // v3.118.0: a saved deck that has no hub (the old dev "Unlock all" set 99)
    // falls back to the Garbage Deck instead of crashing the menu.
    currentDeckID: function() {
        const p = KC.state.profile;
        let d = p ? (p.currentDeck || 0) : 0;
        if (!GAME_DATA.hubs[d]) {
            d = 0;
            if (p) p.currentDeck = 0;
        }
        return d;
    },

    getHubMenu: function(deckID) {
        if (!GAME_DATA.hubs[deckID]) deckID = this.currentDeckID();
        // v3.131.0 (Brian): the top row of every hub says which deck you are on.
        const here = GAME_DATA.hubs[deckID].here;
        const whereRow = here ? [{ label: `You are on ${here.deck}, deck ${deckID}`, type: "deck_info", desc: `${here.deck.charAt(0).toUpperCase() + here.deck.slice(1)} is ${here.position}. ${here.about} Use Up and Down to choose a row.` }] : [];
        const baseMenu = whereRow.concat(GAME_DATA.hubs[deckID].menu, KC.part2.rows(deckID), this.hubCommonRows)   // v3.222.0: Bridge Stations and Away Missions;
        const callsign = KC.state.profile && KC.state.profile.name ? KC.state.profile.name : "";
        const devUnlocked = callsign === "BRIAN" || callsign.toLowerCase().includes("bot");
        return baseMenu.filter(item => item.type !== "stay_out" || devUnlocked).map(item => {
            // v3.123.0 (Brian): a locked boss says so in its row.
            if (item.type === "store") return KC.store.row(deckID);
            if (item.type === "deck_status") return Object.assign({}, item, this.deckGoal(deckID));   // v3.176.0
            if (item.type === "incinerator_mission" && !this.bossOpen(0)) return this.lockedRow(item, 0);
            if (item.type === "comms_mission" && deckID === 1 && !this.bossOpen(1)) return Object.assign({}, item, { label: item.label + " (boss locked)" });
            if (item.type === "core_mission" && !this.bossOpen(2)) return this.lockedRow(item, 2);
            if (item.type === "virus_mission" && !this.bossOpen(3)) return this.lockedRow(item, 3);
            if (item.type === "advance_mission" && !this.bossOpen(4)) return this.lockedRow(item, 4);
            if (item.type === "final_mission" && !this.bossOpen(5)) return this.lockedRow(item, 5);
            if (item.type === "arcade" && !KC.gates.arcade().some(dept => dept.items.length)) return Object.assign({}, item, { label: "Arcade (empty for now)" });
            return item;
        });
    },

    // v3.176.0 (Brian): the Deck status row says the goal and how far along the
    // player is, so there is one row for it. Enter still opens the full list.
    deckGoal: function(d) {
        const G = KC.gates, boss = G.bossName(d), more = "Press Enter for the full list.";
        const up = d < 5 ? `the elevator to the ${this.deckSpokenName(d + 1)}` : "";
        const row = (state, desc) => ({ label: `Deck status: ${state}`, desc: `${desc} ${more}` });
        if (d === 5 && this.bossBeaten(5)) { const g = KC.part2.goal(); return row(g.state, g.desc); }   // v3.206.0
        if (this.bossBeaten(d)) return row(`${boss} beaten`, `${up.charAt(0).toUpperCase() + up.slice(1)} is open.`);
        if (d === 5) {
            return this.bossOpen(5) ? row(`${boss} is open`, "Beat it to become the Keyboard Commander.")
                : row("Typing Certification not passed yet", `Pass it at 25 words per minute and 85 percent accuracy, on Level 2 or 3, to open ${boss}.`);
        }
        if (G.forSale(d)) {
            const have = KC.economy.balance(), short = G.short(d);
            // v3.196.0: The Core also needs number row keys.
            if (G.numbersLeft(d)) return row(`${have} of ${G.price()} Data Blocks, ${G.numbersDone()} number row keys`, `${boss} needs both. Choose the number row in any mission that has it. Beat the boss to open ${up}.`);
            if (short) return row(`${have} of ${G.price()} Data Blocks`, `Earn ${short} more to unlock ${boss}. Beat the boss to open ${up}.`);
            return row(`${boss} is ready to unlock`, `You have ${have} Data Blocks, and it costs ${G.price()}. Beat the boss to open ${up}.`);
        }
        const talk = !this.noGates() && KC.call.missingTalk(d);
        return row(`${boss} is open`, `${talk ? `First ${G.TALKS[d]}, then the fight.` : "Beat the boss"}${talk ? ` Win to open ${up}.` : ` to open ${up}.`}`);
    },

    // v3.172.0: the story, then the price, instead of "Talk to Snippy, then ...".
    lockedRow: function(item, deckID) {
        return Object.assign({}, item, { label: item.label + " (locked)", desc: `${item.desc.split(/ (?:Talk to|Take the) /)[0]} ${this.bossLockText(deckID)}.` });
    },

    /* --- Boss locks (v3.123.0, Brian 2026-12-16) ---
     * v3.169.0: a boss opens when it is paid for (kc_gates.js), and stays open.
     * v3.172.0: until then its setup and its talk are closed too. BRIAN and the dev unlock skip the lock. */
    bossDev: function() {
        const p = KC.state.profile;
        return !!(p && (p.devUnlockAll || p.name === "BRIAN")) || this.noGates();
    },
    // v3.146.1 (Brian): the profile "test1" (any capitals) has no gates at all:
    // boss goals, the talk before a boss and the Shortcut Safari lock are skipped.
    noGates: function() {
        const p = KC.state.profile;
        return !!p && String(p.name || "").trim().toLowerCase() === "test1";
    },
    bossBeaten: function(deckID) {
        const recs = (KC.state.profile && KC.state.profile.mission_records) || {};
        if (deckID === 0) return (recs["D00-INCINERATOR"] || {}).access_card === true;
        if (deckID === 1) return (recs["D01-COMMS"] || {}).badge === true;
        if (deckID === 2) return (recs["D02-CORE"] || {}).core_stability === true;
        if (deckID === 3) return (recs["D03-VIRUS"] || {}).antivirus_patch === true;
        if (deckID === 4) return (recs["D04-ADVANCE"] || {}).bridge_pass === true;
        if (deckID === 5) return (recs["D05-FINAL"] || {}).commander === true;
        return false;
    },
    // v3.158.0 (Brian): The Final Exam needs a real pass: 25 words per minute at
    // 85 percent on Level 2 or 3, whatever targets the player set. Older passes
    // are found in the saved history.
    isRealPass: function(h) {
        return !!h && h.net >= 25 && h.acc >= 85 && (h.level === "sent" || h.level === "hardsent");
    },
    typingPassed: function() {
        const r = ((KC.state.profile && KC.state.profile.mission_records) || {})["D00-TYPETEST"] || {};
        return r.certified === true || (Array.isArray(r.history) && r.history.some(h => this.isRealPass(h)));
    },
    bossBribed: function(deckID) {
        const p = KC.state.profile;
        return !!(p && p.boss_bribes && p.boss_bribes[deckID]);
    },
    bossOpen: function(deckID) {
        return this.bossDev() || this.bossBeaten(deckID) || this.bossBribed(deckID) || (deckID === 5 && this.typingPassed());
    },
    bossLockText: function(deckID) {
        if (deckID === 5) return "Locked. To open it, pass Typing Certification at 25 words per minute and 85 percent accuracy, on Level 2 or Level 3";
        return `Locked. It costs ${KC.gates.price()} Data Blocks, once${KC.gates.numbersLeft(deckID) ? `, and needs ${KC.economy.TABLE.NUMBER_KEYS} correct number row keys` : ""}. Press Enter to see what you have`;
    },

    // v3.118.0: open a mission row from a deck hub or the Arcade. Returns
    // false for row types that are not missions (rooms, settings and so on).
    openMissionItem: function(item) {
        if (!item) return false;
        if (KC.gates.lockedBoss(item)) return true;           // v3.172.0: only the price, until it is paid
        KC.bridge.from = false;                               // v3.222.0: Escape on a setup screen goes to the deck hub
        if (item.type === "archive_mission") { this.enterArchiveSetup(); return true; }
        if (item.type === "acoustic_mission") { this.enterAcousticSetup(); return true; }
        if (item.type === "comms_mission") { this.enterCommsSetup(); return true; }
        if (item.type === "incinerator_mission") { this.enterIncinSetup(); return true; }
        if (item.type === "core_mission") { this.enterCoreSetup(); return true; }
        if (item.type === "virus_mission") { this.enterVirusSetup(); return true; }
        if (item.type === "advance_mission") { this.enterAdvanceSetup(); return true; }
        if (item.type === "final_mission") { this.enterFinalSetup(); return true; }
        if (item.type === "engine_mission") { this.enterEngineSetup(); return true; }
        if (item.type === "terra_mission") { this.enterTerraSetup(item.game); return true; }   // v3.208.0
        if (item.type === "bridge_menu") { KC.bridge.enter(item.tab); return true; }          // v3.222.0
        if (item.type === "away_mission") {
            if (!KC.away.story(() => this.openMissionItem(item))) this.enterAwaySetup(item.game);   // v3.222.0: its chapter's scene first, from the Arcade too
            return true;
        }
        if (item.type === "typetest_mission") { this.enterTypetestSetup(); return true; }
        if (item.type === "shift_mission") { this.enterShiftSetup(); return true; }
        if (item.type === "intercept_mission") { this.enterInterceptSetup(); return true; }
        if (item.type === "safari_station") { this.enterSafariSetup(false, item.station); return true; }
        if (item.type === "safari_exam") { this.enterSafariSetup(false, "exam"); return true; }
        if (item.type === "shortcut_test") { if (KC.shortcutTest) KC.shortcutTest.open("arcade"); return true; }
        if (item.type === "mission" || (!item.type && item.target_id)) {
            KC.mission.loadLesson(item.target_id, item.params);
            return true;
        }
        return false;
    },

    // --- ELEVATOR (v3.118.0) ---
    // v3.169.0: a deck opens once the boss below it is beaten; down is always open.
    enterElevator: function() {
        KC.state.status = "ELEVATOR";
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.state.elevatorIndex = this.currentDeckID();
        this.renderElevator(true);
    },

    elevatorDecks: function() {
        return Object.keys(GAME_DATA.hubs).map(Number).sort((a, b) => a - b);
    },

    deckSpokenName: function(deckID) {
        const name = GAME_DATA.hubs[deckID].name;
        const match = name.match(/\(([^)]+)\)/);
        return match ? match[1] : name;
    },

    renderElevator: function(isEntering = false) {
        const decks = this.elevatorDecks();
        const here = this.currentDeckID();
        if (KC.state.elevatorIndex < 0) KC.state.elevatorIndex = decks.length - 1;
        if (KC.state.elevatorIndex >= decks.length) KC.state.elevatorIndex = 0;
        let content = "ELEVATOR\n\n";
        let speech = "";
        decks.forEach((d, i) => {
            const marker = (i === KC.state.elevatorIndex) ? "> " : "  ";
            const label = `Deck ${d}: ${this.deckSpokenName(d)}${d === here ? " (you are here)" : KC.gates.deckOpen(d) ? "" : " (locked)"}`;
            content += marker + label + "\n";
            if (i === KC.state.elevatorIndex) speech = `${label}, ${i + 1} of ${decks.length}.`;
        });
        content += "\n[Up/Down: Choose a deck | Enter: Ride | Left or Escape: Back to the deck hub]";
        KC.els.displayText.textContent = content;
        // v3.186.0 (Brian): an open deck shows its own picture; a locked one keeps the lift, so nothing is given away.
        const chosen = decks[KC.state.elevatorIndex];
        if (KC.gates.deckOpen(chosen)) this.showHubImage(chosen, null);
        else this.showHubImage(null, { type: "elevator" });
        KC.els.statusBar.textContent = `Elevator | ${decks.filter(d => KC.gates.deckOpen(d)).length} of ${decks.length} decks open`;
        if (isEntering) speech = "Elevator. Choose a deck with Up and Down, Enter to ride, Left Arrow or Escape to go back. " + speech;
        setTimeout(() => KC.core.announce(speech), 100);
    },

    moveElevator: function(dir) {
        KC.state.elevatorIndex = (KC.state.elevatorIndex || 0) + dir;
        if (KC.audio.playSound) KC.audio.playSound('click');
        this.renderElevator(false);
    },

    selectElevator: function() {
        const decks = this.elevatorDecks();
        const target = decks[KC.state.elevatorIndex || 0];
        if (target === undefined) return;
        if (target === this.currentDeckID()) {
            KC.core.announce(`You are already on the ${this.deckSpokenName(target)}.`);
            return;
        }
        if (!KC.gates.deckOpen(target)) {
            if (KC.audio.playSound) KC.audio.playSound('error');
            KC.core.announce(`The ${this.deckSpokenName(target)} is locked. Beat ${KC.gates.bossName(target - 1)} on the ${this.deckSpokenName(target - 1)} to open it.`);
            return;
        }
        this.travelToDeck(target);
    },

    travelToDeck: function(deckID) {
        if (!GAME_DATA.hubs[deckID]) return;
        KC.state.profile.currentDeck = deckID;
        KC.gates.visit(deckID);
        KC.state.menuSelection = 0;
        KC.core.saveProgress();
        if (KC.audio && KC.audio.playSynth) KC.audio.playSynth(57); else if (KC.audio.playSound) KC.audio.playSound('success');
        // First ride to a deck plays its elevator cut scene (v3.121.0).
        const ride = "ride_" + deckID;
        if (GAME_DATA.scenes && GAME_DATA.scenes[ride] && KC.scenes && !KC.scenes.seen(ride)) {
            // v3.136.0 (Brian): the blast doors open on the way out of a ride, so the player knows they're in the hub.
            KC.store.arriving = true;
            KC.scenes.play(ride, { onDone: (skipped) => {
                const bank = GAME_DATA.audio_bank || {};
                if (skipped || !bank.sfx_blast_door || !KC.audio || !KC.audio.playAudio) { this.enterHub(); return; }
                KC.state.status = "LIFT_TRAVEL";
                let done = false;
                const arrive = () => { if (done) return; done = true; this.enterHub(); };
                KC.audio.playAudio("sfx_blast_door", "", arrive);
                setTimeout(arrive, 9000);
            } });
            return;
        }
        // v3.133.0 (Brian): an ordinary trip sounds like one: the lift travels, then the doors open.
        const bank = GAME_DATA.audio_bank || {};
        if (bank.sfx_lift_up && bank.sfx_lift_open && KC.audio && KC.audio.playAudio) {
            KC.state.status = "LIFT_TRAVEL";
            KC.core.announce(`Riding to the ${this.deckSpokenName(deckID)}.`);
            let done = false;
            const jerry = KC.store.liftMusic();               // v3.182.0: Jerry's Elevator Music
            KC.store.arriving = true;
            const arrive = () => { if (done) return; done = true; jerry.end(); this.enterHub(); };
            // v3.134.0: Snippy announces the deck once the doors open.
            const greet = bank["arrive_" + deckID] ? () => KC.audio.playAudio("arrive_" + deckID, "", arrive) : arrive;
            KC.audio.playAudio("sfx_lift_up", "", () => { jerry.low(); KC.audio.playAudio("sfx_lift_open", "", greet); });
            setTimeout(arrive, 14000); // never strand the player if a sound fails
            return;
        }
        this.enterHub();
    },

    renderGameMenu: function(isEntering = false) {
        const deckID = this.currentDeckID();
        const menuItems = this.getHubMenu(deckID);
        if (KC.state.menuSelection >= menuItems.length || KC.state.menuSelection < 0) KC.state.menuSelection = 0;
        const deckName = GAME_DATA.hubs[deckID].name;
        
        let content = `LOCATION: ${deckName.toUpperCase()}\n\n`;
        let announcement = "";

        if (isEntering && !(menuItems[KC.state.menuSelection] && menuItems[KC.state.menuSelection].type === "deck_info")) {
            let spokenDeck = deckName;
            const match = deckName.match(/\(([^)]+)\)/); 
            if (match) spokenDeck = match[1];
            announcement += `${spokenDeck}. `;
        }
        
        menuItems.forEach((item, index) => {
            const cursor = (index === KC.state.menuSelection) ? "> " : "  ";
            content += `${cursor}${item.label}\n`;
            
            if (index === KC.state.menuSelection) {
                announcement += item.label;

                if (item.desc) {
                    announcement += `. ${item.desc}`;
                }

                if (item.type === "mission") {
                    const est = KC.economy.estimate(item.target_id);
                    announcement += ` Reward ${est}.`;
                    KC.els.statusBar.textContent = `${item.label} | Est. Reward: ${est}`;
                } else {
                    KC.els.statusBar.textContent = this.deckGoal(deckID).label;   // v3.176.0: the goal, for sighted players
                }
            }
        });
        
        content += "\n[Up and Down arrows: move through the menu | Enter: choose]";
        KC.els.displayText.textContent = content;
        this.showHubImage(deckID, menuItems[KC.state.menuSelection]);
        
        setTimeout(() => {
            KC.core.announce(announcement);
        }, 100);
    },
    
    // v3.139.0 (Brian, Barb approved): a picture of the deck, or of the selected row
    // where that row has its own. Decorative only, hidden from screen readers.
    DECK_IMAGES: ["art/locations/web/04_garbage_deck.jpg", "art/locations/web/13_crew_quarters.jpg",
        "art/locations/web/14_engineering.jpg", "art/locations/web/15_medbay.jpg",
        "art/locations/web/16_tactical.jpg", "art/locations/web/12_bridge.jpg"],
    ROW_IMAGES: [
        // v3.142.0 (Barb approved batch 6): mission pictures on their rows, here and in the Arcade.
        ["System Override", "art/missions/web/01_system_override.jpg"],
        ["Data Dump", "art/missions/web/02_data_dump.jpg"],
        ["Echo Chamber", "art/missions/web/03_echo_chamber.jpg"],
        ["Acoustic Analysis", "art/missions/web/04_acoustic_analysis.jpg"],
        ["Launch Codes", "art/missions/web/05_launch_codes.jpg"],
        ["Interception", "art/missions/web/06_interception.jpg"],
        ["Bridge Stations", "art/scenes/web/10_junie_card.jpg"],  // v3.222.0
        ["Bridge station: Text Editing", "art/missions/web/07_station_text_editing.jpg"],
        ["Bridge station: Office", "art/missions/web/08_station_office.jpg"],
        ["Bridge station: Comms", "art/missions/web/09_station_comms.jpg"],
        ["Bridge station: Web Browsing", "art/missions/web/10_station_web.jpg"],
        ["Bridge station: Snippy's Core", "art/missions/web/11_station_snippys_core.jpg"],
        ["Bridge station: Windows", "art/missions/web/12_station_windows.jpg"],
        ["Keyboard Commander", "art/missions/web/13_keyboard_commander_race.jpg"],
        ["Crew Comms", "art/missions/web/14_crew_comms.jpg"],
        ["Engine Tuning", "art/missions/web/15_engine_tuning.jpg"],
        ["The Compost Run", "art/crew/08_terrabyte.jpg"],       // v3.208.0: his crew picture, until they have their own
        ["False Alarms", "art/crew/08_terrabyte.jpg"],
        ["Away Missions", "art/story/web/15_warp_jump.jpg"],     // v3.210.0: until they have their own
        ["The Left Turn", "art/story/web/15_warp_jump.jpg"],
        ["The Lost Mug", "art/story/web/15_warp_jump.jpg"],
        ["The Fine Print", "art/story/web/15_warp_jump.jpg"],
        ["Order Up", "art/story/web/15_warp_jump.jpg"],
        ["The Crossing", "art/story/web/15_warp_jump.jpg"],
        ["On Hold", "art/story/web/15_warp_jump.jpg"],
        ["The Night Shift", "art/story/web/15_warp_jump.jpg"],
        ["The Quiet Mine", "art/story/web/15_warp_jump.jpg"],
        ["The Quiet One", "art/story/web/15_warp_jump.jpg"],
        ["The Workout", "art/story/web/15_warp_jump.jpg"],
        ["The Checkup", "art/story/web/15_warp_jump.jpg"],
        ["Shift Change", "art/missions/web/16_shift_change.jpg"],
        ["Typing Certification", "art/missions/web/17_typing_certification.jpg"],
        ["Shortcut Safari", "art/story/web/08_shortcut_safari.jpg"],
        ["The Earth Archive", "art/locations/web/18_earth_archive.jpg"],
        ["The Incinerator", "art/locations/web/17_incinerator.jpg"],
        ["The Core", "art/story/web/03_core_boss.jpg"],
        ["The Virus", "art/story/web/04_virus_boss.jpg"],
        ["The Armada's Advance Guard", "art/story/web/05_advance_guard.jpg"],
        ["The Final Exam", "art/story/web/06_final_exam.jpg"],
        ["Elevator", "art/locations/web/05_lift_interior.jpg"],
        // v3.145.0 (Barb approved batch 7): the hub's own menu rows.
        ["Arcade", "art/rows/web/01_row_arcade.jpg"],
        ["Archive", "art/rows/web/02_row_archive.jpg"],
        ["Data Cache", "art/rows/web/03_row_data_cache.jpg"],
        ["Sound and Sight Settings", "art/rows/web/04_row_settings.jpg"],
        ["Deck status", "art/rows/web/05_row_deck_status.jpg"],
        ["Stay Out", "art/rows/web/06_row_stay_out.jpg"],
        ["Save and Exit", "art/rows/web/07_row_save_exit.jpg"],
        ["Call Commander Keyboard", "art/rows/web/08_row_call_commander.jpg"],
        ["Send feedback", "art/rows/web/09_row_send_feedback.jpg"],  // v3.186.0
        ["About", "art/rows/web/10_row_about.jpg"]                   // v3.221.0
    ],
    // v3.145.0: shown on a boss's results screen after a win. The last two wait for their bosses.
    VICTORY_IMAGES: {
        incinerator: "art/victories/web/09_win_incinerator.jpg",
        deiter: "art/victories/web/10_win_deiter.jpg",
        core: "art/victories/web/11_win_core.jpg",
        virus: "art/victories/web/12_win_virus.jpg",
        advance_guard: "art/victories/web/13_win_advance_guard.jpg",
        final_exam: "art/victories/web/14_win_final_exam.jpg",
        shortcut_safari: "art/story/web/14_ck_freed.jpg"      // v3.206.0
    },
    showVictory: function(key) {
        const src = this.VICTORY_IMAGES[key];
        if (src) this.showHubImage(null, null, src);
    },
    // Shows the deck picture (deckID) or the selected row's own picture. Decorative only.
    // It hides itself as soon as the screen it was shown on (KC.state.status) changes.
    showHubImage: function(deckID, item, forceSrc) {
        let img = document.getElementById("hub-image");
        if (!img) {
            img = document.createElement("img");
            img.id = "hub-image";
            img.alt = "";
            img.setAttribute("aria-hidden", "true");
            const area = document.getElementById("display-area");
            if (!area) return;
            area.insertBefore(img, area.firstChild);
            img.addEventListener("load", () => KC.core.fitDisplay());   // v3.182.0: the text makes room once the picture is in
            setInterval(() => { if (!img.hidden && KC.state.status !== img.dataset.status) img.hidden = true; }, 300);
        }
        let src = (deckID != null) ? (this.DECK_IMAGES[deckID] || null) : null;
        const label = (item && (item.label || item.name)) || "";
        const row = this.ROW_IMAGES.find(r => label.indexOf(r[0]) === 0 || (r[0] === "Elevator" && item && item.type === "elevator"));
        if (row) src = row[1];
        if (item && item.image) src = item.image;             // v3.182.0: deck stores
        if (forceSrc) src = forceSrc;
        if (!src) { img.hidden = true; return; }
        if (img.getAttribute("src") !== src) img.src = src;
        img.dataset.status = KC.state.status;
        img.hidden = false;
    },

    activateMenuItem: function() {
        if (KC.audio.playSynth) KC.audio.playSynth(57); else KC.audio.playSound('success');
        
        const deckID = KC.state.profile.currentDeck || 0;
        const menuItems = GAME_DATA.hubs[deckID].menu;
        const selected = menuItems[KC.state.menuSelection];
        
        if (!selected) return;

        KC.core.announce(`${selected.label} Selected.`);

        if (selected.type === "mission") {
            setTimeout(() => {
                KC.mission.loadLesson(selected.target_id);
            }, 600);
        } else if (selected.type === "arcade") {
            setTimeout(() => {
                this.enterArcade();
            }, 600);
        } else if (selected.type === "archive_mission") {
            setTimeout(() => {
                this.enterArchiveSetup();
            }, 600);
        } else if (selected.type === "acoustic_mission") {
            setTimeout(() => {
                this.enterAcousticSetup();
            }, 600);
        } else if (selected.type === "engineering") {
             setTimeout(() => {
                 // Engineering Module stub
                 KC.core.announce("Engineering offline.");
             }, 600);
        } else {
            setTimeout(() => {
                KC.core.announce("Module offline. Development pending.");
            }, 600);
        }
    },
    
    // --- ARCADE ---
    enterArcade: function() {
        KC.state.status = "ARCADE";
        if(KC.input && KC.input.flush) KC.input.flush();
        KC.state.arcade.tab = 0;                              // v3.212.0: always Part 1 first, like the Archive
        KC.state.arcade.index = 0;
        this.renderArcade(true, true);
    },

    renderArcade: function(isCategoryChange = false, isEntering = false) {
        const depts = KC.gates.arcade();
        if (KC.state.arcade.tab >= depts.length) KC.state.arcade.tab = 0;
        if (KC.state.arcade.tab < 0) KC.state.arcade.tab = depts.length - 1;
        
        const currentDept = depts[KC.state.arcade.tab];
        // v3.212.0 (Brian): three tabs, one for each part of the game.
        const title = `ARCADE: ${currentDept.name.toUpperCase()} [TAB ${KC.state.arcade.tab+1} OF ${depts.length}]\n\n`;
        const lead = isCategoryChange ? `${isEntering ? "Arcade. " : ""}${currentDept.name}, tab ${KC.state.arcade.tab+1} of ${depts.length}. ${isEntering ? "Left and Right change tabs, Up and Down choose a mission. " : ""}` : "";
        if (!currentDept.items.length) {                      // v3.171.0: nothing opened in this tab yet
            KC.state.arcade.index = 0;
            const text = `${lead}${currentDept.empty}`;
            KC.els.displayText.textContent = `${title}${currentDept.empty}\n\n[Left/Right: tabs | Esc: back to the deck hub]`;
            this.showHubImage(null, { label: "Arcade" });
            KC.core.announce(text);
            return;
        }
        if (KC.state.arcade.index >= currentDept.items.length) KC.state.arcade.index = 0;
        if (KC.state.arcade.index < 0) KC.state.arcade.index = currentDept.items.length - 1;
        
        let content = title + (currentDept.where ? `${currentDept.where}\n\n` : "");
        let activeItem = null;

        currentDept.items.forEach((item, i) => {
            const marker = (i === KC.state.arcade.index) ? "> " : "  ";
            content += `${marker}${item.name}${KC.gates.arcadeWhere(item)} (Reward: ${KC.economy.estimate(item.target_id)})\n`;
            if (i === KC.state.arcade.index) activeItem = item;
        });
        
        content += `\n[INFO]: ${activeItem.desc}\nOBJ: ${activeItem.obj}\n\n[Left/Right: tabs | Up/Down: choose | Enter: open | Esc: back to the deck hub]`;
        KC.els.displayText.textContent = content;
        if (isCategoryChange) KC.els.displayText.parentElement.scrollTop = 0;   // v3.213.0: a new tab shows its name first
        this.showHubImage(null, activeItem);   // v3.142.0

        let audioPrompt = lead;
        if (isCategoryChange && currentDept.items.length < 3) audioPrompt += "More missions arrive here as you climb the ship. ";
        if (isCategoryChange && currentDept.where) audioPrompt += `${currentDept.where} `;   // v3.213.0
        audioPrompt += `${activeItem.name}${KC.gates.arcadeWhere(activeItem)}. Reward ${KC.economy.estimate(activeItem.target_id)}. ${KC.state.arcade.index + 1} of ${currentDept.items.length}.`;
        KC.core.announce(audioPrompt);
    },

    processArcadeSelection: function() {
        const dept = KC.gates.arcade()[KC.state.arcade.tab];
        const item = dept.items[KC.state.arcade.index];
        if (!item) { this.renderArcade(); return; }
        // v3.118.0: shared with the deck hubs (openMissionItem).
        if (!this.openMissionItem(item)) KC.mission.loadLesson(item.target_id);
    },

    // --- EARTH ARCHIVE SETUP (v3.47.0, rows v3.51.0) ---
    // S1 whitelist: each volume option carries a strict, hard-coded id. No
    // numeric coercion / no string fall-through. Keyboard-only per ux_ui.md.
    // Rows: Volume, Finger Guide, Home Row Intro. Up/Down picks a row,
    // Left/Right changes it, Enter begins from any row.
    archiveSetupOptions: [
        // v3.50.0: Volume 3 (Rare Keys) hidden until its vocab and audio ship.
        // v3.53.0: levels by word length. Each play picks 5 animals at random (Level 1 has 8, Level 2 has 10, Level 3 has 9, Level 4 has 10).
        { id: "vol1", label: "Level 1: Short Words (Dog, Cat, Cow and more)", volume: 1 },
        { id: "vol2", label: "Level 2: Longer Words (Bear, Duck, Frog and more)", volume: 2 },
        { id: "vol3", label: "Level 3: Five-Letter Words (Horse, Zebra, Whale and more)", volume: 3 },
        { id: "vol4", label: "Level 4: Long Words (Monkey, Elephant, Squirrel and more)", volume: 4 }
    ],
    archiveGuideModes: [
        // v3.52.0: "After a miss" removed; misses always get directions.
        { id: "every", label: "Every letter" },
        { id: "off",   label: "Off" }
    ],
    // v3.68.0: Standard last row of every mission setup menu (Brian, 2026-12-08).
    // Enter on it starts the mission; Escape anywhere returns to the deck hub.
    startRowLabel: function(detail) {
        return detail ? `Start mission: ${detail}` : "Start mission";
    },
    startRowHint: "Press Enter to start the mission, or Escape to return to the deck hub.",
    startRowSpeech: function(detail, pos, n) {
        return `${this.startRowLabel(detail)}, ${pos} of ${n}. ${this.startRowHint}`;
    },

    archiveSetupRows: ["howto", "volume", "guide", "homeRow", "start"],   // v3.76.0: How to play first
    archiveSetupIndex: 0,      // selected row
    archiveVolumeIndex: 0,     // selected volume option

    // v3.60.0: replay = true when coming back from the results screen: keep
    // the chosen level and skip Amelia's intro.
    enterArchiveSetup: function(replay = false) {
        KC.state.status = "ARCHIVE_SETUP";
        if (KC.state.profile && !KC.state.profile.met_belle) { KC.state.profile.met_belle = true; KC.core.saveProgress(); }   // v3.174.0: her crew file
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle("archive");   // v3.67.0
        if (KC.input && KC.input.flush) KC.input.flush();
        this.archiveSetupIndex = 0;
        if (replay !== true) this.archiveVolumeIndex = 0;
        this.archiveSkipIntro = (replay === true);
        this.renderArchiveSetup(true);
        this.archiveSkipIntro = false;
    },

    // Saved settings, read through a whitelist (S1). Profiles made before
    // v3.51.0 have no keys yet and get the defaults (Every letter, On).
    getArchiveGuideMode: function() {
        const s = (KC.state.profile && KC.state.profile.settings) ? KC.state.profile.settings : {};
        if (s.archive_guide === "off")  return "off";     // saved "miss" (v3.51.0) reads as "every"
        return "every";
    },

    getArchiveHomeRow: function() {
        const s = (KC.state.profile && KC.state.profile.settings) ? KC.state.profile.settings : {};
        return (s.archive_home_row === false) ? false : true;
    },

    archiveRowText: function(row, spoken) {
        const pos = (i, n) => spoken ? `, ${i + 1} of ${n}` : "";   // v3.180.0: the choice's number
        if (row === "howto") return KC.setupHelp.HOWTO_ROW;  // v3.76.0
        if (row === "volume") {
            return this.archiveSetupOptions[this.archiveVolumeIndex].label + pos(this.archiveVolumeIndex, this.archiveSetupOptions.length);
        }
        if (row === "guide") {
            const mode = this.getArchiveGuideMode();
            const entry = this.archiveGuideModes.find(m => m.id === mode);
            return `Finger Guide: ${entry.label}${pos(this.archiveGuideModes.indexOf(entry), this.archiveGuideModes.length)}`;
        }
        if (row === "homeRow") {
            return `Home Row Intro: ${this.getArchiveHomeRow() ? "On" : "Off"}${pos(this.getArchiveHomeRow() ? 0 : 1, 2)}`;
        }
        if (row === "start") return this.startRowLabel();     // v3.68.0
        return "";
    },

    renderArchiveSetup: function(isEntering = false) {
        const rows = this.archiveSetupRows;
        if (this.archiveSetupIndex < 0) this.archiveSetupIndex = rows.length - 1;
        if (this.archiveSetupIndex >= rows.length) this.archiveSetupIndex = 0;

        let content = "THE EARTH ARCHIVE — DEFRAGMENTATION SETUP\n\n";
        content += "Snippy is restoring Ancient Earth Archives.\n\n";
        rows.forEach((row, i) => {
            const cursor = (i === this.archiveSetupIndex) ? "> " : "  ";
            content += `${cursor}${this.archiveRowText(row)}\n`;
        });
        content += "\n[Up/Down to select, Left/Right to change, Enter to begin, Escape to return to the deck hub]";
        KC.els.displayText.textContent = content;

        const lead = isEntering ? `Earth Archive setup. Use Left and Right to change a setting, Enter to begin. Press X to hear the mission instructions. Escape goes back to the deck hub. ${KC.setupHelp.HOWTO_NEW} ` : "";
        // v3.62.0: row position, e.g. "Finger Guide: Every letter, 2 of 3".
        const curRow = rows[this.archiveSetupIndex];
        const announceText = (curRow === "start")
            ? `${lead}${this.startRowSpeech("", this.archiveSetupIndex + 1, rows.length)}`
            : `${lead}${this.archiveRowText(curRow, true)}, row ${this.archiveSetupIndex + 1} of ${rows.length}.`;

        // v3.58.0: Amelia's mission intro plays on entry, like the other
        // missions' setup screens. X toggles it (saved in disabled_intros).
        // While it plays, the screen reader announcement waits for it to end;
        // moving through the rows cancels that wait and announces at once.
        if (isEntering && !this.archiveSkipIntro && !this.isArchiveIntroDisabled() && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(this.archiveIntroSrc, (prefix) => {
                KC.core.announce(prefix ? `${prefix} ${announceText}` : announceText);
            });
            return;
        }
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        KC.core.announce(announceText);
    },

    archiveIntroId:  "D00-MISSION-ARCHIVE",
    archiveIntroSrc: "audio/intros/archive.mp3",

    isArchiveIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.archiveIntroId] === true;
    },

    // v3.58.0: X on the Earth Archive setup screen, matching the missions.
    toggleArchiveIntro: function() {
        // v3.70.0: shared X rule (kc_setup_help.js).
        if (KC.setupHelp) KC.setupHelp.pressX();
    },

    navigateArchiveSetup: function(dir) {
        this.archiveSetupIndex += dir;
        this.renderArchiveSetup(false);
    },

    // Left/Right on the selected row. Guide and Home Row are saved to the
    // profile so they stick between sessions.
    adjustArchiveSetup: function(dir) {
        const row = this.archiveSetupRows[this.archiveSetupIndex];
        if (row === "volume") {
            const n = this.archiveSetupOptions.length;
            this.archiveVolumeIndex = (this.archiveVolumeIndex + dir + n) % n;
        } else if (row === "guide") {
            const modes = this.archiveGuideModes;
            const cur = modes.findIndex(m => m.id === this.getArchiveGuideMode());
            const next = modes[(cur + dir + modes.length) % modes.length];
            if (KC.state.profile && KC.state.profile.settings) {
                KC.state.profile.settings.archive_guide = next.id;
                KC.core.saveProgress();
            }
        } else if (row === "homeRow") {
            if (KC.state.profile && KC.state.profile.settings) {
                KC.state.profile.settings.archive_home_row = !this.getArchiveHomeRow();
                KC.core.saveProgress();
            }
        } else if (row !== "start" && row !== "howto") {
            return;                                           // S1: unknown row, do nothing
        }
        this.renderArchiveSetup(false);                       // v3.68.0: Start mission row repeats itself
    },

    selectArchiveSetup: function() {
        if (this.archiveSetupRows[this.archiveSetupIndex] === "howto") {   // v3.76.0
            KC.setupHelp.openGuide("THE EARTH ARCHIVE", KC.setupHelp.howto.archive, () => this.renderArchiveSetup(false));
            return;
        }
        const active = this.archiveSetupOptions[this.archiveVolumeIndex];
        if (!active) return;                                  // S1: no fallback coercion
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();   // v3.58.0: Enter cuts Amelia's intro

        // mission_params.md contract: additive merge, never silently drop fields.
        // Guide and Home Row go to the mission's own init config, not
        // missionParams, so that schema is unchanged.
        KC.state.missionParams = Object.assign({}, KC.state.missionParams || {}, {
            voice: "snu",
            volume: active.volume
        });

        // Hand off to the mission-core router pattern used by Launch Codes.
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.archive;
        if (KC.input && KC.input.flush) KC.input.flush();

        KC.els.displayText.textContent =
            `THE EARTH ARCHIVE — LEVEL ${active.volume}\nListen for the cue, then spell the word.\n[Esc to return to Hub]`;

        KC.mission.archive.init({
            volume:    active.volume,
            guideMode: this.getArchiveGuideMode(),
            homeRow:   this.getArchiveHomeRow()
        });
        KC.mission.archive.start();
    },

    // --- ACOUSTIC ANALYSIS SETUP (v3.59.0) ---
    // Crew Quarters Deck mission, on the Garbage Deck menu for testing.
    // One row (Level). Left/Right changes it, Enter begins, X toggles
    // Amelia's intro, Escape returns. S1 whitelist: hard-coded level ids.
    acousticLevels: [
        { id: "lvl1", label: "Level 1: Short Words (home row and top row keys)", level: 1 },
        { id: "lvl2", label: "Level 2: Longer Words (home row and top row keys)", level: 2 },
        { id: "lvl3", label: "Level 3: Any Letters (longer messages)", level: 3 },
        { id: "lvl4", label: "Level 4: Two Missing Words", level: 4 }
    ],
    acousticLevelIndex: 0,
    acousticCursor: 0,         // v3.76.0: 0 = How to play, 1..levels = a level row, levels+1 = Start mission
    acousticIntroId:  "D01-MISSION-ACOUSTIC",
    acousticIntroSrc: "audio/intros/acoustic.mp3",

    // v3.60.0: replay = true when coming back from the results screen: the
    // level stays as chosen and Amelia's intro is skipped.
    enterAcousticSetup: function(replay = false) {
        KC.state.status = "ACOUSTIC_SETUP";
        if (KC.input && KC.input.flush) KC.input.flush();
        this.acousticSkipIntro = (replay === true);
        this.acousticCursor = this.acousticLevelIndex + 1;
        this.renderAcousticSetup(true);
        this.acousticSkipIntro = false;
    },

    renderAcousticSetup: function(isEntering = false) {
        const n = this.acousticLevels.length;
        const total = n + 2;                                  // v3.76.0: How to play + levels + Start mission
        this.acousticCursor = ((this.acousticCursor % total) + total) % total;
        const onHowto = (this.acousticCursor === 0);
        if (this.acousticCursor >= 1 && this.acousticCursor <= n) this.acousticLevelIndex = this.acousticCursor - 1;
        this.acousticLevelIndex = ((this.acousticLevelIndex % n) + n) % n;
        const onStart = (this.acousticCursor === n + 1);
        const label = this.acousticLevels[this.acousticLevelIndex].label;
        const startDetail = `Level ${this.acousticLevels[this.acousticLevelIndex].level}`;

        let content = "ACOUSTIC ANALYSIS — COMMS REPAIR SETUP\n\n";
        content += "The virus has chewed holes in the crew's voice messages.\n";
        content += "Type the word lost under the static so Snippy can deliver it.\n\n";
        content += `${onHowto ? "> " : "  "}${KC.setupHelp.HOWTO_ROW}\n`;
        this.acousticLevels.forEach((lv, i) => {
            const mark = (i + 1 === this.acousticCursor) ? "> " : ((onStart || onHowto) && i === this.acousticLevelIndex ? "* " : "  ");
            content += `${mark}${lv.label}\n`;
        });
        content += `${onStart ? "> " : "  "}${this.startRowLabel(startDetail)}\n`;
        content += "\n[Up/Down or Left/Right to choose a level, Enter to begin, Escape to return to the deck hub]";
        KC.els.displayText.textContent = content;

        // v3.59.1: position in the list, so every arrow press says something new.
        const lead = isEntering ? `Acoustic Analysis setup. Use the arrow keys to choose a level, Enter to begin. Press X to hear the mission instructions. Escape goes back to the deck hub. ${KC.setupHelp.HOWTO_NEW} ` : "";
        const announceText = onStart
            ? `${lead}${this.startRowSpeech(startDetail, total, total)}`
            : `${lead}${onHowto ? KC.setupHelp.HOWTO_ROW : `${label}, ${this.acousticLevelIndex + 1} of ${n}`}, row ${this.acousticCursor + 1} of ${total}.`;

        if (isEntering && !this.acousticSkipIntro && !this.isAcousticIntroDisabled() && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(this.acousticIntroSrc, (prefix) => {
                KC.core.announce(prefix ? `${prefix} ${announceText}` : announceText);
            });
            return;
        }
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        KC.mission.acoustic._say(announceText);
    },

    isAcousticIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.acousticIntroId] === true;
    },

    toggleAcousticIntro: function() {
        // v3.70.0: shared X rule (kc_setup_help.js).
        if (KC.setupHelp) KC.setupHelp.pressX();
    },

    adjustAcousticSetup: function(dir) {
        this.acousticCursor += dir;
        this.renderAcousticSetup(false);
    },

    selectAcousticSetup: function() {
        if (this.acousticCursor === 0) {                      // v3.76.0: How to play
            KC.setupHelp.openGuide("ACOUSTIC ANALYSIS", KC.setupHelp.howto.acoustic, () => this.renderAcousticSetup(false));
            return;
        }
        const active = this.acousticLevels[this.acousticLevelIndex];
        if (!active) return;                                  // S1
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();

        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.acoustic;
        if (KC.input && KC.input.flush) KC.input.flush();

        KC.els.displayText.textContent =
            `ACOUSTIC ANALYSIS — LEVEL ${active.level}\nListen to the message, then type the missing word.\n[Esc to return to Hub]`;

        KC.mission.acoustic.init({ level: active.level });
        KC.mission.acoustic.start();
    },

    // --- CREW COMMS SETUP (v3.63.0) ---
    // Crew Quarters Deck talking task + Lieutenant Deiter boss, in the Arcade
    // for testing. One row per character: Up/Down or Left/Right choose, Enter
    // talks, X toggles the intro, Escape returns. Deiter is locked until
    // Junie and Jerry have been talked to (the talking task).
    commsIndex:   0,
    commsCursor:  0,           // v3.76.0: 0 = How to play, 1..n = a character row, n+1 = Start mission
    commsIntroId: "D01-COMMS",
    commsIntroSrc: "audio/intros/comms.mp3?v=2",              // v3.69.1: v2 adds the remember-your-answers line
    commsIntroText: "Crew Comms. The virus knocked out ship comms, and the crew are AIs with no hands, so you type their side of the talk. Listen, type the word for your reply, and press Enter. Space repeats the question. Talk to Junie and Jerry to learn the words Lieutenant Deiter respects, then face Deiter's Deductions for the Security Badge.",

    enterCommsSetup: function(replay = false) {
        KC.state.status = "COMMS_SETUP";
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle("comms");     // v3.67.0
        if (KC.input && KC.input.flush) KC.input.flush();
        this.commsSkipIntro = (replay === true);
        this.commsCursor = this.commsIndex + 1;
        this.renderCommsSetup(true);
        this.commsSkipIntro = false;
    },

    commsRecord: function() {
        const p = KC.state.profile;
        const rec = (p && p.mission_records && p.mission_records["D01-COMMS"]) ? p.mission_records["D01-COMMS"] : {};
        return { talked: rec.talked || {}, badge: rec.badge === true };
    },

    commsOptions: ["strikes", "timer"],   // v3.151.1: Deiter's harder options, rows after the crew

    commsOptionAt: function(cursor) {
        return this.commsOptions[cursor - 1 - (GAME_DATA.comms_order || []).length] || null;
    },

    commsLocked: function(conv) {
        if (!conv || !Array.isArray(conv.requires) || this.noGates()) return false;
        const rec = this.commsRecord();
        return !conv.requires.every(id => rec.talked[id] === true);
    },

    commsRowText: function(id) {
        const conv = GAME_DATA.comms_conversations[id];
        if (!conv) return "";
        const rec = this.commsRecord();
        let status;
        if (conv.kind === "boss") {
            if (!this.bossOpen(1)) status = this.bossLockText(1);       // v3.172.0: the price comes first
            else if (this.commsLocked(conv)) status = "Locked: talk to Junie and Jerry first";
            else status = rec.badge ? "Deiter's Deductions, badge earned" : "Deiter's Deductions, the boss";
        } else {
            status = (rec.talked[id] === true) ? "talked" : "not talked yet";
        }
        return `${conv.name}, ${conv.title}: ${status}`;
    },

    isCommsIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.commsIntroId] === true;
    },

    renderCommsSetup: function(isEntering = false) {
        const order = GAME_DATA.comms_order || [];
        const n = order.length;
        if (n === 0) { KC.core.announce("Crew Comms offline."); return; }
        const total = n + this.commsOptions.length + 2;       // How to play + characters + Deiter's options + Start mission
        this.commsCursor = ((this.commsCursor % total) + total) % total;
        const onHowto = (this.commsCursor === 0);
        if (this.commsCursor >= 1 && this.commsCursor <= n) this.commsIndex = this.commsCursor - 1;
        this.commsIndex = ((this.commsIndex % n) + n) % n;
        const onStart = (this.commsCursor === total - 1);
        const opt = this.commsOptionAt(this.commsCursor);
        const chosen = GAME_DATA.comms_conversations[order[this.commsIndex]];
        let startDetail = chosen ? `talk to ${chosen.name}` : "";
        if (chosen && (this.commsLocked(chosen) || (chosen.kind === "boss" && !this.bossOpen(1)))) startDetail += ", locked";

        let content = "CREW COMMS — CREW QUARTERS DECK\n\n";
        content += "The crew have no hands. You type their side of the talk.\n";
        content += "Remember the words you type for Junie and Jerry. Deiter asks for every one.\n\n";
        content += `${onHowto ? "> " : "  "}${KC.setupHelp.HOWTO_ROW}\n`;
        order.forEach((id, i) => {
            const mark = (i + 1 === this.commsCursor) ? "> " : ((onStart || onHowto) && i === this.commsIndex ? "* " : "  ");
            content += `${mark}${this.commsRowText(id)}\n`;
        });
        this.commsOptions.forEach(o => {
            content += `${o === opt ? "> " : "  "}${KC.bossOptions.rowText("deiter", o)}\n`;
        });
        content += `${onStart ? "> " : "  "}${this.startRowLabel(startDetail)}\n`;
        content += "\n[Up/Down to choose, Left/Right to change an option, Enter to talk, Escape to return to the deck hub]";
        KC.els.displayText.textContent = content;

        const row = onStart
            ? this.startRowSpeech(startDetail, total, total)
            : `${onHowto ? KC.setupHelp.HOWTO_ROW : (opt ? KC.bossOptions.rowText("deiter", opt, true) : this.commsRowText(order[this.commsIndex]))}, row ${this.commsCursor + 1} of ${total}.`;
        // v3.69.0 (Brian): tell players the Junie and Jerry answers come back with Deiter.
        // v3.69.1: Amelia's recorded intro now says it, so the spoken line is only
        // used when her intro is not playing.
        const introWillPlay = isEntering && !this.commsSkipIntro && !this.isCommsIntroDisabled();
        const remember = (this.commsRecord().badge || introWillPlay) ? "" : "Remember the words you type for Junie and Jerry. Lieutenant Deiter will ask you for every one of them. ";
        const lead = isEntering ? "Crew Comms setup. " + remember + `Use the arrow keys to choose who to talk to, Enter to begin. Press X to hear the mission instructions. Escape goes back to the deck hub. ${KC.setupHelp.HOWTO_NEW} ` : "";
        const announceText = `${lead}${row}`;

        // v3.64.0: Amelia's recorded intro, like the other missions' setup
        // screens; the announcement waits for it, arrows cancel the wait.
        if (isEntering && !this.commsSkipIntro && !this.isCommsIntroDisabled() && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(this.commsIntroSrc, (prefix) => {
                KC.core.announce(prefix ? `${prefix} ${announceText}` : announceText);
            });
            return;
        }
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        KC.mission.comms._say(announceText);
    },

    toggleCommsIntro: function() {
        // v3.70.0: shared X rule (kc_setup_help.js).
        if (KC.setupHelp) KC.setupHelp.pressX();
    },

    // Left/Right on an option row change it; everywhere else they move.
    changeCommsSetup: function(dir) {
        const opt = this.commsOptionAt(this.commsCursor);
        if (!opt) { this.adjustCommsSetup(dir); return; }
        KC.bossOptions.change("deiter", opt, dir);
        this.renderCommsSetup(false);
    },

    adjustCommsSetup: function(dir) {
        this.commsCursor += dir;
        this.renderCommsSetup(false);
    },

    selectCommsSetup: function() {
        if (this.commsCursor === 0) {                         // v3.76.0: How to play
            KC.setupHelp.openGuide("CREW COMMS", KC.setupHelp.howto.comms, () => this.renderCommsSetup(false));
            return;
        }
        if (this.commsOptionAt(this.commsCursor)) { this.changeCommsSetup(1); return; }
        const order = GAME_DATA.comms_order || [];
        const id = order[this.commsIndex];
        const conv = GAME_DATA.comms_conversations[id];
        if (!conv) return;                                    // S1
        if (conv.kind === "boss" && !this.bossOpen(1)) {
            KC.gates.unlockFromSetup(1);
            return;
        }
        if (this.commsLocked(conv)) {
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
            KC.mission.comms._say("Locked. Talk to Junie and Jerry first.");
            return;
        }
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();

        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.comms;
        if (KC.input && KC.input.flush) KC.input.flush();

        KC.mission.comms.init({ conversation: id });
        KC.mission.comms.start();
    },

    // --- THE INCINERATOR SETUP (v3.65.0) ---
    // Garbage Deck boss, in the Arcade for testing. Two rows: the Snippy talk
    // (the talking task) and the fight, locked until Snippy has been talked
    // to. Up/Down or Left/Right choose, Enter begins, X toggles the intro,
    // Escape returns. The plan's 500 Data Blocks unlock is not enforced yet.
    incinIndex:  0,
    incinCursor: 0,            // v3.76.0: 0 = How to play, 1..n = a row, n+1 = Start mission
    incinRows:   ["talk", "boss", "speed", "chance"],   // v3.151.1: the last two are options
    incinIntroId: "D00-INCINERATOR",
    incinIntroSrc: "audio/intros/incinerator.mp3",            // v3.65.2: Amelia's recorded intro
    incinIntroText: "The Incinerator, the Garbage Deck boss. The garbage chute jammed and the incinerator is overheating. Talk to Snippy first. Then type home row keys to vent the heat through three stages: single keys, a burn queue, and whole words. A crackling drone rises with the heat. If it reaches the top, the chamber melts down and only that stage starts again. Space repeats the target and tells you the heat. Beat it for the Access Card to the Service Elevator.",

    enterIncinSetup: function(replay = false) {
        KC.state.status = "INCIN_SETUP";
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle("incinerator"); // v3.67.0
        if (KC.input && KC.input.flush) KC.input.flush();
        this.incinIndex = this.incinTalked() ? 1 : 0;      // the fight once Snippy is talked to
        this.incinSkipIntro = (replay === true);
        this.incinCursor = this.incinIndex + 1;
        this.renderIncinSetup(true);
        this.incinSkipIntro = false;
    },

    incinRecord: function() {
        const p = KC.state.profile;
        return (p && p.mission_records && p.mission_records["D00-INCINERATOR"]) ? p.mission_records["D00-INCINERATOR"] : {};
    },

    incinTalked: function() {
        const rec = this.incinRecord();
        return !!(rec.talked && rec.talked.snippy === true);
    },

    incinRowText: function(row, spoken) {
        if (KC.bossOptions.find("incinerator", row)) return KC.bossOptions.rowText("incinerator", row, spoken);
        const rec = this.incinRecord();
        if (row === "talk") return `Talk to Snippy: ${this.incinTalked() ? "talked" : "not talked yet"}`;
        if (row === "boss") {
            if (!this.incinTalked() && !this.noGates()) return "The Incinerator: locked, talk to Snippy first";
            if (!this.bossOpen(0)) return "The Incinerator: " + this.bossLockText(0);
            return rec.access_card === true ? "The Incinerator: Access Card earned" : "The Incinerator: the boss";
        }
        return "";
    },

    isIncinIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.incinIntroId] === true;
    },

    renderIncinSetup: function(isEntering = false) {
        const rows = this.incinRows;
        const n = rows.length;
        const total = n + 2;                                  // v3.76.0: How to play + rows + Start mission
        this.incinCursor = ((this.incinCursor % total) + total) % total;
        const onHowto = (this.incinCursor === 0);
        // An option row keeps the talk or the fight chosen for Start mission.
        if (this.incinCursor >= 1 && this.incinCursor <= n && !KC.bossOptions.find("incinerator", rows[this.incinCursor - 1])) this.incinIndex = this.incinCursor - 1;
        this.incinIndex = ((this.incinIndex % n) + n) % n;
        const onStart = (this.incinCursor === n + 1);
        let startDetail = (rows[this.incinIndex] === "talk") ? "talk to Snippy" : "The Incinerator";
        if (rows[this.incinIndex] === "boss" && ((!this.incinTalked() && !this.noGates()) || !this.bossOpen(0))) startDetail += ", locked";

        let content = "THE INCINERATOR — GARBAGE DECK BOSS\n\n";
        content += "The garbage chute jammed. Vent the heat before the chamber melts down.\n\n";
        content += `${onHowto ? "> " : "  "}${KC.setupHelp.HOWTO_ROW}\n`;
        rows.forEach((row, i) => {
            const mark = (i + 1 === this.incinCursor) ? "> " : ((onStart || onHowto) && i === this.incinIndex ? "* " : "  ");
            content += `${mark}${this.incinRowText(row)}\n`;
        });
        content += `${onStart ? "> " : "  "}${this.startRowLabel(startDetail)}\n`;
        content += "\n[Up/Down to choose, Left/Right to change an option, Enter to begin, Escape to return to the deck hub]";
        KC.els.displayText.textContent = content;

        const row = onStart
            ? this.startRowSpeech(startDetail, total, total)
            : `${onHowto ? KC.setupHelp.HOWTO_ROW : this.incinRowText(rows[this.incinCursor - 1], true)}, row ${this.incinCursor + 1} of ${total}.`;
        const lead = isEntering ? `Incinerator setup. Use the arrow keys to choose, Enter to begin. Press X to hear the mission instructions. Escape goes back to the deck hub. ${KC.setupHelp.HOWTO_NEW} ` : "";
        const announceText = `${lead}${row}`;
        // v3.65.2: Amelia's recorded intro, like the other missions' setup
        // screens; the announcement waits for it, arrows cancel the wait.
        if (isEntering && !this.incinSkipIntro && !this.isIncinIntroDisabled() && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(this.incinIntroSrc, (prefix) => {
                KC.core.announce(prefix ? `${prefix} ${announceText}` : announceText);
            });
            return;
        }
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        KC.mission.incinerator._say(announceText);
    },

    toggleIncinIntro: function() {
        // v3.70.0: shared X rule (kc_setup_help.js).
        if (KC.setupHelp) KC.setupHelp.pressX();
    },

    // Left/Right on an option row change it; everywhere else they move.
    changeIncinSetup: function(dir) {
        const row = this.incinRows[this.incinCursor - 1];
        if (!KC.bossOptions.find("incinerator", row)) { this.adjustIncinSetup(dir); return; }
        KC.bossOptions.change("incinerator", row, dir);
        this.renderIncinSetup(false);
    },

    adjustIncinSetup: function(dir) {
        this.incinCursor += dir;
        this.renderIncinSetup(false);
    },

    selectIncinSetup: function() {
        if (this.incinCursor === 0) {                         // v3.76.0: How to play
            KC.setupHelp.openGuide("THE INCINERATOR", KC.setupHelp.howto.incinerator, () => this.renderIncinSetup(false));
            return;
        }
        if (KC.bossOptions.find("incinerator", this.incinRows[this.incinCursor - 1])) { this.changeIncinSetup(1); return; }
        const row = this.incinRows[this.incinIndex];
        if (row === "talk") {
            if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
            KC.state.status = "ACTIVE_TYPING";
            KC.mission.activeHandler = KC.handlers.comms;
            if (KC.input && KC.input.flush) KC.input.flush();
            KC.mission.comms.init({ conversation: "snippy" });
            KC.mission.comms.start();
            return;
        }
        if (row !== "boss") return;                           // S1
        if (!this.incinTalked() && !this.noGates()) {
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
            KC.mission.incinerator._say("Locked. Talk to Snippy first.");
            return;
        }
        if (!this.bossOpen(0)) {
            KC.gates.unlockFromSetup(0);
            return;
        }
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.incinerator;
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.mission.incinerator.init();
        KC.mission.incinerator.start();
    },

    // --- THE CORE SETUP (v3.146.0) ---
    // Engineering Deck boss. Same shape as The Incinerator's: How to play,
    // Talk to V-Ger (the talking task), The Core, Start mission. The fight
    // stays locked until V-Ger is talked to and the boss is open.
    coreIndex:  0,
    coreCursor: 0,             // 0 = How to play, 1..n = a row, n+1 = Start mission
    coreRows:   ["talk", "boss", "pace", "swarm", "once"],   // v3.147.0: pace is a setting, the other two can be started
    coreIntroId: "D02-CORE",
    coreIntroSrc: "audio/intros/core.mp3",   // v3.148.0: Amelia
    coreIntroText: "The Core, the Engineering Deck boss. The virus changed the Core's lock codes, and a Glitch Swarm keeps jamming them. Talk to V-Ger first. Then steady the Core through three stages: bottom row relays, a swarm of numbers, and six digit lock codes. Core Stability falls on its own, and every right key pushes it back up. The Core hums two notes that wobble apart when it is shaky and come together when it is steady. If stability reaches zero, the Core breaches and only that stage starts again. Space repeats and tells you the stability. Beat it for Core Stability, the pass for the lift to Medbay.",

    enterCoreSetup: function(replay = false) {
        KC.state.status = "CORE_SETUP";
        if (KC.bgm && KC.bgm.switchToStyle) KC.bgm.switchToStyle("sequence");   // until Brian's bmu_core songs exist
        if (KC.input && KC.input.flush) KC.input.flush();
        this.coreIndex = this.coreTalked() ? 1 : 0;
        this.coreSkipIntro = (replay === true);
        this.coreCursor = this.coreIndex + 1;
        this.renderCoreSetup(true);
        this.coreSkipIntro = false;
    },

    coreRecord: function() {
        const p = KC.state.profile;
        return (p && p.mission_records && p.mission_records["D02-CORE"]) ? p.mission_records["D02-CORE"] : {};
    },

    coreTalked: function() {
        const rec = this.coreRecord();
        return !!(rec.talked && rec.talked.vger === true);
    },

    // The rows Start mission can start; the others are settings.
    coreIsStart: function(row) { return row === "talk" || row === "boss"; },

    coreRowText: function(row, spoken) {
        const rec = this.coreRecord();
        if (KC.bossOptions.find("core", row)) return KC.bossOptions.rowText("core", row, spoken);   // v3.151.1
        if (row === "pace") {
            const c = KC.mission.core, p = c.PACES[c.savedPace()];
            return `Number pace: ${p.name}${spoken ? (c.savedPace() === "quick" ? ", 2 of 2" : ", 1 of 2") : ""}, ${p.bonus ? `plus ${p.bonus} store vouchers for a win. Short` : "no extra vouchers. Long"} pauses in the codes. Left and Right change it`;
        }
        if (row === "talk") return `Talk to V-Ger: ${this.coreTalked() ? "talked" : "not talked yet"}`;
        if (row === "boss") {
            if (!this.coreTalked() && !this.noGates()) return "The Core: locked, talk to V-Ger first";
            if (!this.bossOpen(2)) return "The Core: " + this.bossLockText(2);
            return rec.core_stability === true ? "The Core: Core Stability earned" : "The Core: the boss";
        }
        return "";
    },

    isCoreIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.coreIntroId] === true;
    },

    renderCoreSetup: function(isEntering = false) {
        const rows = this.coreRows;
        const n = rows.length;
        const total = n + 2;
        this.coreCursor = ((this.coreCursor % total) + total) % total;
        const onHowto = (this.coreCursor === 0);
        // The pace row keeps the talk or the fight chosen for Start mission.
        if (this.coreCursor >= 1 && this.coreCursor <= n && this.coreIsStart(rows[this.coreCursor - 1])) this.coreIndex = this.coreCursor - 1;
        const onStart = (this.coreCursor === n + 1);
        let startDetail = (rows[this.coreIndex] === "talk") ? "talk to V-Ger" : "The Core";
        if (rows[this.coreIndex] === "boss" && ((!this.coreTalked() && !this.noGates()) || !this.bossOpen(2))) startDetail += ", locked";

        let content = "THE CORE — ENGINEERING DECK BOSS\n\n";
        content += "The virus changed the Core's lock codes. Steady the Core before it breaches.\n\n";
        content += `${onHowto ? "> " : "  "}${KC.setupHelp.HOWTO_ROW}\n`;
        rows.forEach((row, i) => {
            const mark = (i + 1 === this.coreCursor) ? "> " : ((onStart || onHowto) && i === this.coreIndex ? "* " : "  ");
            content += `${mark}${this.coreRowText(row)}\n`;
        });
        content += `${onStart ? "> " : "  "}${this.startRowLabel(startDetail)}\n`;
        content += "\n[Up/Down to choose, Left/Right to change an option, Enter to begin, Escape to return to the deck hub]";
        KC.els.displayText.textContent = content;

        const row = onStart
            ? this.startRowSpeech(startDetail, total, total)
            : `${onHowto ? KC.setupHelp.HOWTO_ROW : this.coreRowText(rows[this.coreCursor - 1], true)}, row ${this.coreCursor + 1} of ${total}.`;
        const lead = isEntering ? `The Core setup. Use the arrow keys to choose, Enter to begin. Press X to hear the mission instructions. Escape goes back to the deck hub. ${KC.setupHelp.HOWTO_NEW} ` : "";
        // v3.148.0: Amelia's recorded intro; the announcement waits for it.
        if (isEntering && !this.coreSkipIntro && !this.isCoreIntroDisabled() && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(this.coreIntroSrc, (prefix) => {
                KC.core.announce(prefix ? `${prefix} ${lead}${row}` : `${lead}${row}`);
            });
            return;
        }
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        KC.mission.core._say(`${lead}${row}`);
    },

    toggleCoreIntro: function() {
        if (KC.setupHelp) KC.setupHelp.pressX();
    },

    // Left/Right on an option row change it; everywhere else they move.
    changeCoreSetup: function(dir) {
        const opt = this.coreRows[this.coreCursor - 1];
        if (KC.bossOptions.find("core", opt)) { KC.bossOptions.change("core", opt, dir); this.renderCoreSetup(false); return; }
        if (opt !== "pace") { this.adjustCoreSetup(dir); return; }
        const s = KC.state.profile.settings = KC.state.profile.settings || {};
        s.core = Object.assign({}, s.core, { pace: KC.mission.core.savedPace() === "quick" ? "steady" : "quick" });
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        this.renderCoreSetup(false);
    },

    adjustCoreSetup: function(dir) {
        this.coreCursor += dir;
        this.renderCoreSetup(false);
    },

    selectCoreSetup: function() {
        if (this.coreCursor === 0) {
            KC.setupHelp.openGuide("THE CORE", KC.setupHelp.howto.core, () => this.renderCoreSetup(false));
            return;
        }
        if (this.coreCursor <= this.coreRows.length && !this.coreIsStart(this.coreRows[this.coreCursor - 1])) { this.changeCoreSetup(1); return; }
        const row = this.coreRows[this.coreIndex];
        if (row === "talk") {
            if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
            KC.state.status = "ACTIVE_TYPING";
            KC.mission.activeHandler = KC.handlers.comms;
            if (KC.input && KC.input.flush) KC.input.flush();
            KC.mission.comms.init({ conversation: "vger" });
            KC.mission.comms.start();
            return;
        }
        if (row !== "boss") return;                           // S1
        if (!this.coreTalked() && !this.noGates()) {
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
            KC.mission.core._say("Locked. Talk to V-Ger first.");
            return;
        }
        if (!this.bossOpen(2)) {
            KC.gates.unlockFromSetup(2);
            return;
        }
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.core;
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.mission.core.init();
        KC.mission.core.start();
    },

    // --- ENGINE TUNING SETUP (v3.66.0) ---
    // Engineering Deck rhythm mission, in the Arcade for testing. Up/Down
    // move between rows, Left/Right change the value, Enter starts (or runs
    // the timing check on its row), X toggles the intro, Escape returns.
    // Choices are saved in profile.settings.engine.
    engineIndex: 0,
    // v3.194.0 (Brian): calibrating comes first, so it is row 1 here and How to play is row 2.
    engineRows: ["calibrate", "howto", "mode", "level", "keys", "tempo", "voice", "timing", "between", "challenge", "start"],
    engineIntroId: "D02-ENGINE",
    engineIntroSrc: "audio/intros/engine.mp3",              // v3.71.0: Amelia's recorded intro
    // v3.195.0: Amelia adds "calibrate first" until the player has done it.
    engineIntroCalSrc: "audio/intros/engine_calibrate.mp3",
    engineIntroSrcNow: function() {
        return this.engineCalibrated() ? this.engineIntroSrc : [this.engineIntroSrc, this.engineIntroCalSrc];
    },
    engineIntroText: "Engine Tuning, on the Engineering Deck. The virus knocked the engine's timing out. The cylinders fire whenever they like, and the whole ship hiccups. Each key on your keyboard fires one cylinder. The crew are AIs with no hands, so you fire them yourself, in time with the beat. Snippy plays the timing first, and you copy her. Listen to the engine's hum as you go. Rough and wobbly means you're off the beat. Smooth and steady means you're getting it.",
    // v3.66.2: How to play, read one step at a time (Brian approved the wording).
    engineHowto: [
        "Before anything else, calibrate. Every computer plays sound a little late, and some headphones more than others. Calibrate timing, row 1, measures yours and allows for it, so a press on the beat counts as on the beat. It takes about 15 seconds. Do it again if you change speakers or headphones.",
        "Count-in. You hear clicks, and Snippy counts one, two, three, four. That sets the speed. Just listen.",
        "Snippy's turn. She fires a pattern of cylinders and names each key, for example V, V, M, M. The keys change every round. There are no clicks while she plays. Listen, and remember the keys and their order. A silent beat is a rest.",
        "Your turn starts when you're ready. When Snippy finishes, she says Your turn, and then she waits for you. There's no hurry and nothing to catch.",
        "Your first key starts your turn. Press the first key of the pattern whenever you like. From that moment, a woodblock knocks once on every following beat, at the same speed Snippy played. Press the next key with each knock, at the same moment as the knock. A softer knock is a rest, so press nothing.",
        "End of your turn. Two falling chimes. Snippy tells you how many you got, and whether you're rushing or dragging.",
        "What each press sounds like. A clean cylinder firing means you were on the beat, and a sparkle means perfect. A rattle means close, but a little off. A cough means too early, too late, or a missed beat. A clang means the wrong key.",
        "The engine hum. It starts rough and wobbly. Every press on the beat smooths it out, and misses roughen it again. At 100 percent it becomes one clean tone.",
        "Between rounds. Enter starts the next round. Space plays the last pattern again. Escape goes back to the setup screen. The run is saved as unfinished and earns no Data Blocks.",
        "The Challenge row makes it harder. Speed up each round: every round is a little faster than the last. Engine Stall: once the engine is 25 percent tuned, a round with fewer than half the beats right stalls it. The tuning drops by 10 percent, and you play the same round again. You can have both, or leave it Off.",
        "Tips. The first round is a warm-up and doesn't count. If your hits keep coming up late, run Calibrate timing, row 1, again."
    ],
    // v3.199.0 (Brian): said and shown after the choice. The timing words match
    // the "ok" windows in GAME_DATA.engine_timing: 250, 170 and 120 milliseconds.
    engineHelp: {
        mode: {
            cr: "Snippy plays a pattern of keys, and you play it back from memory, in time with the knocks.",
            warmup: "One key each round, pressed eight times in time with the knocks. Nothing to remember, so it is the easiest way to learn the beat.",
            words: "Snippy gives you a word and spells it on the beat. You type it back, one letter on each knock."
        },
        keys: {
            bottom: "Z, X, C, V, B, N, M, comma and period.",
            homebottom: "A to L, and the bottom row with comma and period.",
            number: "1 to 0, above the letters.",
            numpad: "0 to 9 on the numpad. The number row above the letters does not count.",
            letters: "All 26 letters, comma and period."
        },
        tempo: { auto: "The level sets the speed, and higher levels are faster." },
        voice: {
            belle: "Belle names each key as the pattern plays.",
            amelia: "Amelia names each key as the pattern plays.",
            tones: "Harder. In patterns and words you hear only each key's own tone. Space still tells you the keys."
        },
        timing: {
            relaxed: "The easiest. A press counts up to a quarter of a second before or after its beat.",
            standard: "Stricter. A press counts up to about a sixth of a second before or after its beat.",
            precise: "The strictest. A press counts up to about an eighth of a second before or after its beat."
        },
        between: {
            wait: "The next round waits until you press Enter. Until then, Space plays the last pattern again.",
            auto: "The next round starts by itself."
        }
    },
    // v3.190.0: said and shown on the Challenge row, after the choice.
    engineChallengeHelp: {
        off: "The speed stays the same, and the engine never stalls.",
        speed: "Every round is a little faster than the last.",
        stall: "Once the engine is 25 percent tuned, a round with fewer than half the beats right stalls it, and you play that round again.",
        both: "Every round is a little faster. Once the engine is 25 percent tuned, a round with fewer than half the beats right stalls it, and you play that round again."
    },
    engineTempos: ["auto", 50, 60, 70, 80, 90, 100, 110, 120, 130, 140],
    engineChoices: {
        voice:     [["belle", "Belle"], ["amelia", "Amelia"], ["tones", "No letters, tones only"]],
        timing:    [["relaxed", "Relaxed"], ["standard", "Standard"], ["precise", "Precise"]],
        between:   [["wait", "Wait for Enter"], ["auto", "Automatic"]],
        challenge: [["off", "Off"], ["speed", "Speed up each round"], ["stall", "Engine Stall"], ["both", "Speed up and Engine Stall"]]
    },

    engineSettings: function() {
        const s = KC.mission.engine._settings();
        // v3.194.0 (Brian): Belle calls the letters unless Settings asks for Amelia.
        // "letters" was the old saved choice, which was always Amelia.
        const pv = String(((KC.state.profile || {}).settings || {}).preferred_voice || "").toLowerCase();
        if (s.voice === "letters") delete s.voice;
        const d = { mode: "cr", level: 1, keys: "bottom", tempo: "auto", voice: pv === "amelia" ? "amelia" : "belle", timing: "relaxed", between: "wait", challenge: "off" };
        Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
        return s;
    },

    enterEngineSetup: function(replay = false, afterCalibration = false) {
        KC.state.status = "ENGINE_SETUP";
        if (KC.input && KC.input.flush) KC.input.flush();
        const done = this.engineCalibrated();
        if (!replay) {
            this.engineIndex = this.engineRows.indexOf(done ? "howto" : "calibrate");
            this.engineNudged = false;
        }
        if (afterCalibration) this.engineIndex = this.engineRows.indexOf(done ? "start" : "calibrate");
        this.engineSkipIntro = (replay === true);
        this.renderEngineSetup(true);
        this.engineSkipIntro = false;
    },

    engineCalibrated: function() {
        return typeof this.engineSettings().offset === "number";
    },

    // Said and shown after the row: what the choice does.
    engineRowHelp: function(row) {
        const s = this.engineSettings();
        if (row === "challenge") return this.engineChallengeHelp[s.challenge] || "";
        if (row === "calibrate" && !this.engineCalibrated()) return "Do this before anything else. It takes about 15 seconds.";
        if (row === "level") return this.engineLevelHelp(s);
        if (row === "keys" && s.mode === "words") return "The words use letters from every row.";
        if (row === "tempo" && s.tempo !== "auto") {
            const L = GAME_DATA.engine_levels[(s.level | 0) - 1] || GAME_DATA.engine_levels[0];
            return `This replaces the level's own speed, ${L.bpm}.`;
        }
        const help = this.engineHelp[row];                    // v3.199.0 (Brian): every choice says what it does
        if (help) return help[s[row]] || "";
        return "";
    },

    engineLevelHelp: function(s) {
        const L = GAME_DATA.engine_levels[(s.level | 0) - 1] || GAME_DATA.engine_levels[0];
        const speed = (s.tempo === "auto") ? `${L.bpm} beats a minute` : `${s.tempo} beats a minute, set on the Tempo row`;
        if (s.mode === "warmup") return `In Warm Up, the level only sets the speed: ${speed}.`;
        if (s.mode === "words") return `Words of ${L.n <= 2 ? "three" : (L.n === 3 ? "four" : "five")} letters. Speed: ${speed}.`;
        const [least, most] = L.keys;
        const extra = [];
        if (L.rests) extra.push(`${L.rests} silent beat${L.rests > 1 ? "s" : ""}`);
        if (L.pairs) extra.push(`${L.pairs} extra quick presses, half a beat after the last one`);
        return `Patterns of ${L.beats} beats, with ${least === most ? least : `${least} or ${most}`} different keys${extra.length === 1 ? " and " + extra[0] : (extra.length ? ", " + extra.join(" and ") : "")}. The keys change every round. Speed: ${speed}.`;
    },

    engineRowText: function(row, spoken) {
        const s = this.engineSettings();
        const pos = (list, v) => spoken ? `, ${Math.max(0, list.indexOf(v)) + 1} of ${list.length}` : "";   // v3.180.0: the choice's number
        const choice = (list, v) => { const c = list.find(x => x[0] === v); return (c ? c[1] : list[0][1]) + pos(list.map(x => x[0]), v); };
        switch (row) {
            case "mode": return `Mode: ${GAME_DATA.engine_modes[s.mode] || "Call and Response"}${pos(GAME_DATA.engine_mode_order, s.mode)}`;
            case "level": {
                const L = GAME_DATA.engine_levels[(s.level | 0) - 1] || GAME_DATA.engine_levels[0];
                return `Level: ${L.n}, ${L.name}${pos(GAME_DATA.engine_levels, L)}`;
            }
            case "keys":
                if (s.mode === "words") return "Keys: All Letter Rows, set by Firing Order";
                return `Keys: ${(GAME_DATA.engine_keysets[s.keys] || GAME_DATA.engine_keysets.bottom).name}${pos(GAME_DATA.engine_keyset_order, s.keys)}`;
            case "tempo": {
                if (s.tempo === "auto") {
                    const L = GAME_DATA.engine_levels[(s.level | 0) - 1] || GAME_DATA.engine_levels[0];
                    return `Tempo: Auto, ${L.bpm} beats a minute${pos(this.engineTempos, s.tempo)}`;
                }
                return `Tempo: ${s.tempo} beats a minute${pos(this.engineTempos, s.tempo)}`;
            }
            case "voice": return `Letter voice: ${choice(this.engineChoices.voice, s.voice)}`;
            case "timing": return `Timing: ${choice(this.engineChoices.timing, s.timing)}`;
            case "between": return `Between rounds: ${choice(this.engineChoices.between, s.between)}`;
            case "challenge": return `Challenge: ${choice(this.engineChoices.challenge, s.challenge)}`;
            case "calibrate": {
                if (typeof s.offset !== "number") return "Calibrate timing: not done yet, press Enter";
                const ms = Math.round(s.offset * 1000);
                return `Calibrate timing: allowing ${Math.abs(ms)} milliseconds ${ms < 0 ? "early" : "late"}, press Enter to redo`;
            }
            case "start": return this.startRowLabel("Engine Tuning");   // v3.68.0
            case "howto": return KC.setupHelp.HOWTO_ROW;
        }
        return "";
    },

    isEngineIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.engineIntroId] === true;
    },

    // v3.76.0: How to play uses the shared guide reader (kc_setup_help.js).
    openEngineHowto: function() {
        KC.setupHelp.openGuide("ENGINE TUNING", this.engineHowto, () => this.renderEngineSetup(false));
    },

    renderEngineSetup: function(isEntering = false, notice = "") {
        const rows = this.engineRows;
        const n = rows.length;
        this.engineIndex = ((this.engineIndex % n) + n) % n;

        let content = "ENGINE TUNING — ENGINEERING DECK\n\n";
        content += "Fire each cylinder on the beat.\n\n";
        rows.forEach((row, i) => {
            content += `${i === this.engineIndex ? "> " : "  "}${this.engineRowText(row)}\n`;
        });
        const help = this.engineRowHelp(rows[this.engineIndex]);
        if (help) content += `\n${help}\n`;
        content += "\n[Up/Down: row | Left/Right: change | Enter: start | Escape: return to the deck hub]";
        KC.els.displayText.textContent = content;

        const row = (rows[this.engineIndex] === "start")
            ? this.startRowSpeech("Engine Tuning", this.engineIndex + 1, n)
            : `${this.engineRowText(rows[this.engineIndex], true)}, row ${this.engineIndex + 1} of ${n}.${help && !(rows[this.engineIndex] === "calibrate" && (isEntering || notice)) ? " " + help : ""}`;
        let lead = notice ? notice + " " : "";
        if (isEntering) {
            if (!this.engineCalibrated()) lead = "Engine Tuning setup. " + (this.engineSkipIntro || this.isEngineIntroDisabled() ? "First, calibrate your timing. Every computer plays sound a little late, and the game has to allow for yours. " : "") + "Press Enter on row 1 to calibrate now. How to play is row 2. Up and Down choose a row, Left and Right change it. Press X to hear the mission instructions. Escape goes back to the deck hub. ";
            else lead = "Engine Tuning setup. Up and Down choose a row, Left and Right change it, Enter starts. New here? Choose How to play, row 2. Press X to hear the mission instructions. Escape goes back to the deck hub. ";
        }
        const announceText = `${lead}${row}`;
        if (isEntering && !this.engineSkipIntro && !this.isEngineIntroDisabled()) {
            if (this.engineIntroSrc && KC.audio && KC.audio.playIntro) {
                KC.audio.playIntro(this.engineIntroSrcNow(), (prefix) => {
                    KC.core.announce(prefix ? `${prefix} ${announceText}` : announceText);
                });
                return;
            }
            KC.mission.engine._say(`${this.engineIntroText} ${announceText}`);
            return;
        }
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        KC.mission.engine._say(announceText);
    },

    toggleEngineIntro: function() {
        // v3.70.0: shared X rule (kc_setup_help.js).
        if (KC.setupHelp) KC.setupHelp.pressX();
    },

    moveEngineSetup: function(dir) {
        this.engineIndex += dir;
        this.renderEngineSetup(false);
    },

    changeEngineSetup: function(dir) {
        const row = this.engineRows[this.engineIndex];
        const s = this.engineSettings();
        const cycle = (list, v) => {
            const i = list.indexOf(v);
            return list[(((i === -1 ? 0 : i) + dir) % list.length + list.length) % list.length];
        };
        if (row === "mode") s.mode = cycle(GAME_DATA.engine_mode_order, s.mode);
        else if (row === "level") s.level = Math.max(1, Math.min(5, (s.level | 0) + dir));
        else if (row === "keys") {
            if (s.mode === "words") { KC.mission.engine._say("Firing Order always uses all letter rows. " + this.engineRowText("keys")); return; }
            s.keys = cycle(GAME_DATA.engine_keyset_order, s.keys);
        }
        else if (row === "tempo") {
            const i = this.engineTempos.indexOf(s.tempo);
            s.tempo = this.engineTempos[Math.max(0, Math.min(this.engineTempos.length - 1, (i === -1 ? 0 : i) + dir))];
        }
        else if (this.engineChoices[row]) s[row] = cycle(this.engineChoices[row].map(c => c[0]), s[row]);
        else { this.renderEngineSetup(false); return; }
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        this.renderEngineSetup(false);
    },

    selectEngineSetup: function() {
        const row = this.engineRows[this.engineIndex];
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        if (row === "howto") { this.openEngineHowto(); return; }
        // v3.194.0 (Brian): the first Start without calibrating goes to that row; a second Start plays anyway.
        if (row === "start" && !this.engineCalibrated() && !this.engineNudged) {
            this.engineNudged = true;
            this.engineIndex = this.engineRows.indexOf("calibrate");
            this.renderEngineSetup(false, "Calibrate first, or good presses may count as late. Press Enter to do it now. To play without it, choose Start mission again.");
            return;
        }
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.engine;
        if (KC.input && KC.input.flush) KC.input.flush();
        if (row === "calibrate") {
            KC.mission.engine.startCalibration();
            return;
        }
        const s = this.engineSettings();
        KC.mission.engine.init({ mode: s.mode, level: s.level, keys: s.keys, tempo: s.tempo, voice: s.voice, timing: s.timing, between: s.between, challenge: s.challenge });
        KC.mission.engine.start();
    },

    // --- FABRICATOR ---
    enterFabricator: function() {
        KC.state.status = "FABRICATOR";
        if(KC.input && KC.input.flush) KC.input.flush();
        this.renderFabricator(true);
    },

    renderFabricator: function(isCategoryChange = false) {
        const categories = GAME_DATA.fabricator_recipes;
        if (KC.state.fabCategoryIndex >= categories.length) KC.state.fabCategoryIndex = 0;
        if (KC.state.fabCategoryIndex < 0) KC.state.fabCategoryIndex = categories.length - 1;

        const cat = categories[KC.state.fabCategoryIndex];
        if (KC.state.fabItemIndex >= cat.items.length) KC.state.fabItemIndex = 0;
        if (KC.state.fabItemIndex < 0) KC.state.fabItemIndex = cat.items.length - 1;

        let content = `FABRICATOR: ${cat.category} [${KC.state.fabCategoryIndex+1}/${categories.length}]\n\n`;
        let activeItem = null;

        cat.items.forEach((item, i) => {
            const marker = (i === KC.state.fabItemIndex) ? "> " : "  ";
            content += `${marker}${item.name} - Cost: ${item.cost_val} ${item.cost_type}\n`;
            if (i === KC.state.fabItemIndex) activeItem = item;
        });

        content += `\n[INFO]: ${activeItem.desc}`;
        KC.els.displayText.textContent = content;
        
        let audioPrompt = "";
        if (isCategoryChange) audioPrompt += `Category: ${cat.category}. `;
        audioPrompt += `${activeItem.name}. Cost ${activeItem.cost_val} ${activeItem.cost_type}.`;
        KC.core.announce(audioPrompt);
    },

    processTransaction: function() {
        const cat = GAME_DATA.fabricator_recipes[KC.state.fabCategoryIndex];
        const item = cat.items[KC.state.fabItemIndex];
        const wallet = KC.state.profile.wallet;

        let canAfford = false;
        if (item.cost_type === "data_blocks" && wallet.data_blocks >= item.cost_val) canAfford = true;
        if (item.cost_type === "glitch" && wallet.glitch >= item.cost_val) canAfford = true;
        if (item.cost_type === "logic_shards" && wallet.logic_shards >= item.cost_val) canAfford = true;

        if (!canAfford) {
            KC.audio.playSound('error');
            KC.core.announce("Insufficient funds.");
            return;
        }

        if (item.cost_type === "data_blocks") wallet.data_blocks -= item.cost_val;
        if (item.cost_type === "glitch") wallet.glitch -= item.cost_val;
        if (item.cost_type === "logic_shards") wallet.logic_shards -= item.cost_val;

        if (item.action === "clear_glitch") {
            wallet.glitch = 0;
            KC.core.announce("System Purged. Glitch levels nominal.");
        } else if (item.action === "add_item") {
            // Check if inventory property exists, if not initialize it
            if (!KC.state.profile.inventory) KC.state.profile.inventory = { patches: 0 };
            if (!KC.state.profile.inventory[item.item_key]) KC.state.profile.inventory[item.item_key] = 0;
            KC.state.profile.inventory[item.item_key]++;
            KC.core.announce(`Fabricated ${item.name}.`);
        } else if (item.action === "mystery_swap") {
            const outcome = Math.random() > 0.5 ? 50 : 5;
            wallet.data_blocks += outcome;
            KC.core.announce(`Glitch converted to ${outcome} Data Blocks.`);
        }

        KC.core.saveProgress();
        KC.audio.playSound('success');
        this.renderFabricator(false);
    },
    
    // --- ENGINEERING ---
    enterEngineering: function() {
        KC.state.status = "ENGINEERING";
        if(KC.input && KC.input.flush) KC.input.flush();
        this.renderEngineering(true);
    },

    renderEngineering: function(isCategoryChange = false) {
        const categories = GAME_DATA.engineering;
        if (KC.state.engCategoryIndex >= categories.length) KC.state.engCategoryIndex = 0;
        if (KC.state.engCategoryIndex < 0) KC.state.engCategoryIndex = categories.length - 1;

        const cat = categories[KC.state.engCategoryIndex];
        if (KC.state.engItemIndex >= cat.items.length) KC.state.engItemIndex = 0;
        if (KC.state.engItemIndex < 0) KC.state.engItemIndex = cat.items.length - 1;

        let content = `ENGINEERING: ${cat.category} [${KC.state.engCategoryIndex+1}/${categories.length}]\n\n`;
        let activeItem = null;

        cat.items.forEach((item, i) => {
            const marker = (i === KC.state.engItemIndex) ? "> " : "  ";
            content += `${marker}${item.name} - Cost: ${item.cost_val} ${item.cost_type}\n`;
            if (i === KC.state.engItemIndex) activeItem = item;
        });

        content += `\n[INFO]: ${activeItem.desc}`;
        KC.els.displayText.textContent = content;

        let audioPrompt = "";
        if (isCategoryChange) audioPrompt += `Category: ${cat.category}. `;
        audioPrompt += `${activeItem.name}. Cost ${activeItem.cost_val} ${activeItem.cost_type}.`;
        KC.core.announce(audioPrompt);
    },

    processEngineeringTransaction: function() {
        const cat = GAME_DATA.engineering[KC.state.engCategoryIndex];
        const item = cat.items[KC.state.engItemIndex];
        const wallet = KC.state.profile.wallet;

        let canAfford = false;
        if (item.cost_type === "logic_shards" && wallet.logic_shards >= item.cost_val) canAfford = true;

        if (!canAfford) {
            KC.audio.playSound('error');
            KC.core.announce("Insufficient Logic Shards.");
            return;
        }

        wallet.logic_shards -= item.cost_val;
        KC.core.announce(`Module ${item.name} installed.`);
        KC.core.saveProgress();
        KC.audio.playSound('success');
        this.renderEngineering(false);
    },

    openGameMenu: function() {
        if (KC.state.status !== "HUB") this.enterHub();
    },
    
    // --- CACHE (WALLET & INVENTORY) ---
    enterDataCache: function() {
        KC.state.status = "CACHE";
        if(KC.input && KC.input.flush) KC.input.flush();
        
        // Initialize Cache State to prevent crashes
        if (!KC.state.cache) {
            KC.state.cache = { tab: 0, index: 0 };
        } else {
            KC.state.cache.tab = 0;
            KC.state.cache.index = 0;
        }
        
        this.renderDataCache(true);
    },
    
    // v3.120.0: one currency. The Data Cache says the balance, how Data Blocks
    // are earned and what they are for. Shops and the other currencies are retired.
    renderDataCache: function(isEntering = false) {
        const bal = KC.economy.balance();
        const T = KC.economy.TABLE, d = this.currentDeckID();
        const lines = [
            `Data Blocks: ${bal}.`,
            `What Data Blocks are for: every deck has a boss guarding the elevator. Each boss costs ${T.BOSS_PRICE} Data Blocks, once, and then it stays open.`,
            `Store vouchers: ${KC.economy.vouchers()}. You win them by beating a boss, and again each time you beat it. They only work in the stores, where one voucher is worth one Data Block.`,
            "The Final Exam on the Bridge is not for sale. Pass Commander Keyboard's typing test.",
            `The everyday training, System Override, Keyboard Commander and Data Dump: ${T.standard.finish} for finishing, and up to ${T.accuracyTop} more for accuracy. Every percent over 90 counts most.`,
            "Speed pays 5, 10 or 15 more. In Keyboard Commander, win the race at Veteran, Elite or Commander. In Data Dump, last to the end at Hard, Elite or Commander. In System Override, be quick on every key.",
            "Length matters there too. Short pays half, Medium pays in full, and Long pays one and a half times.",
            `Special missions: ${T.special.finish} for finishing, up to ${T.accuracyTop} more for accuracy, and ${T.special.firstWin} more for your first win on each level. The Compost Run and False Alarms have no first win extra.`,
            `Acoustic Analysis pays ${T.words.finish} for finishing, however many tries you needed, and up to ${T.words.most} more for the words. Fewer tries on a word pay more.`,
            `Your first talk with each crew member pays ${T.talk.first}. A boss pays store vouchers instead: ${T.boss.finish} or more each time you beat it, and ${T.boss.firstWin} extra the first time.`,
            `A new personal best pays ${T.personalBest} more.`,
            "Once you beat a deck's boss, that deck's keys and special missions pay a quarter. First wins always pay in full.",
            "With less than half of the keys right, finishing still pays, from half of the usual amount up. A failed run pays a little for the keys you got right. Leaving with Escape pays nothing. Nothing is ever taken away.",
            `The store on each deck sells silly things, for ${T.STORE_PRICES[0]} to ${T.STORE_PRICES[3]}. It takes your vouchers first, and then Data Blocks. The four things in a store make a set, and a set earns a title.`
        ];
        if (KC.gates.numbersLeft(d)) lines.splice(1, 0, KC.gates.numbersText());
        if (KC.gates.forSale(d)) lines.splice(1, 0, KC.gates.short(d) ? `You need ${KC.gates.short(d)} more to open ${KC.gates.bossName(d)}.` : `You have the ${T.BOSS_PRICE} that ${KC.gates.bossName(d)} costs.`);
        KC.store.openCache(lines);                            // v3.182.0: four tabs, Balance first
    },

    // v3.120.0: Deck status. What is done and what is left before this deck's boss.
    enterDeckStatus: function(speech) {
        const deckID = this.currentDeckID();
        const lines = this.deckStatusLines(deckID);
        this.openLineReader("DECK STATUS", lines, speech || `${lines[0]} ${lines[1] || ""} Up and Down read more, Left Arrow or Escape returns to the deck hub.`);
        KC.state.lineReader.onEnter = () => {
            // v3.202.0 (Brian): a talk line, or any line once the boss is open, goes to the boss's setup screen.
            const r = KC.state.lineReader, onTalk = r.lines[r.index].indexOf("Talk to ") === 0;
            if (KC.gates.forSale(deckID) && !onTalk) KC.gates.openUnlock(deckID, () => this.enterDeckStatus());
            else if (onTalk && deckID === 5) { KC.bridge.from = false; this.enterSafariSetup(false, "exam"); }   // v3.206.0
            else if (onTalk || (this.bossOpen(deckID) && !this.bossBeaten(deckID))) this[deckID === 5 ? "enterFinalSetup" : KC.gates.SETUPS[deckID]]();
            else KC.core.announce("Enter does nothing on this line. Left Arrow or Escape returns to the deck hub.");
        };
    },

    deckStatusLines: function(deckID) {
        const g = (GAME_DATA.deck_goals || {})[deckID];
        const name = this.deckSpokenName(deckID);
        if (!g) return [`${name} status. Nothing to report.`];
        const recs = (KC.state.profile || {}).mission_records || {};
        const yes = (b) => b ? "done" : "not yet";
        const talked = (id) => (recs[id] || {}).talked || {};
        const beaten = this.bossBeaten(deckID), open = this.bossOpen(deckID), boss = KC.gates.bossName(deckID);
        const lines = [`${name} status. Boss: ${g.boss}.`];
        if (beaten) lines.push(`Beaten. You won ${g.prize}.`);
        else if (deckID === 5) lines.push(`To open The Final Exam, pass Typing Certification at 25 words per minute and 85 percent, on Level 2 or 3: ${yes(this.typingPassed())}.`);
        else if (this.bossOpen(deckID)) lines.push(`${boss} is ${this.bossBribed(deckID) ? "paid for and " : ""}open.`);
        else {
            const short = KC.gates.short(deckID);
            lines.push(`${boss} costs ${KC.gates.price()} Data Blocks. You have ${KC.economy.balance()}${short ? `, so you need ${short} more` : ", and that is enough"}.`);
            if (KC.gates.numbersLeft(deckID)) lines.push(KC.gates.numbersText());
        }
        if (deckID === 0 && open) lines.push(`Talk to Snippy about the Incinerator: ${yes(talked("D00-INCINERATOR").snippy)}.`);
        if (deckID === 1) lines.push(`Talk to Junie in Crew Comms: ${yes(talked("D01-COMMS").junie)}. Talk to Jerry: ${yes(talked("D01-COMMS").jerry)}.`);
        if (deckID === 2 && open) lines.push(`Talk to V-Ger: ${yes(talked("D02-CORE").vger)}.`);
        if (deckID === 3 && open) lines.push(`Talk to Doctor Didja: ${yes(talked("D03-VIRUS").didja)}.`);
        if (deckID === 4 && open) lines.push(`Talk to Snippy about the battle orders: ${yes(talked("D04-ADVANCE").orders)}.`);
        if (KC.gates.forSale(deckID)) {
            if (KC.gates.short(deckID)) lines.push(KC.gates.bestPay(deckID));
            lines.push("Press Enter to see the price and pay.");
        } else if (open && !beaten) lines.push(`Press Enter to go to the setup screen for ${boss}.`);
        if (deckID < 5) lines.push(KC.gates.deckOpen(deckID + 1) ? `The elevator to the ${this.deckSpokenName(deckID + 1)} is open.` : `Beat ${boss} to open the elevator to the ${this.deckSpokenName(deckID + 1)}.`);
        else lines.push(...KC.part2.statusLines());            // v3.206.0
        lines.push(`The store, ${KC.store.spoken(deckID)}: ${KC.store.count(deckID)} of ${GAME_DATA.stores[deckID].items.length} bought. You have ${KC.economy.vouchers()} store vouchers.`);
        return lines;
    },

    // v3.120.0: a simple screen of lines read with Up and Down; Escape returns to the hub.
    openLineReader: function(title, lines, speech) {
        KC.state.status = "LINES";
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.state.lineReader = { title: title, lines: lines, index: 0 };
        this.renderLineReader();
        KC.core.announce(speech || `${lines[0]}`);
    },

    renderLineReader: function() {
        const r = KC.state.lineReader;
        const body = r.lines.map((l, i) => (i === r.index ? "> " : "  ") + l).join("\n");
        KC.els.displayText.textContent = `${r.title}\n\n${body}\n\n[${r.footer || "Up/Down: Read | Left or Esc: Back to the deck hub"}]`;
    },

    moveLineReader: function(dir) {
        if (KC.state.lineReader) KC.state.lineReader.armed = false;
        const r = KC.state.lineReader;
        if (!r) return;
        r.index = Math.max(0, Math.min(r.lines.length - 1, r.index + dir));
        this.renderLineReader();
        KC.core.announce(`${r.lines[r.index]} ${r.index + 1} of ${r.lines.length}.`);
    },

    navigateCacheContent: function(dir) {
        if (!KC.state.cacheLines) return;
        if (typeof KC.state.cache.index === 'undefined') KC.state.cache.index = 0;
        
        KC.state.cache.index += dir;
        if (KC.state.cache.index < 0) KC.state.cache.index = 0;
        if (KC.state.cache.index >= KC.state.cacheLines.length) KC.state.cache.index = KC.state.cacheLines.length - 1;
        
        const line = KC.state.cacheLines[KC.state.cache.index];
        KC.els.displayText.textContent = `> ${line}\n\n[Reading Line ${KC.state.cache.index+1}]`;
        KC.core.announce(line);
    },

    enterArchive: function() {
        KC.crew.reading = null;
        Object.keys(this.HUB_BRIEFINGS).forEach(d => this.registerHubBriefing(+d));   // so Story scenes can replay it
        KC.state.status = "ARCHIVE";
        if(KC.input && KC.input.flush) KC.input.flush();
        
        // Initialize Archive State to prevent crashes
        if (!KC.state.archive) {
            KC.state.archive = { tab: 0, index: 0 };
        } else {
            KC.state.archive.tab = 0;
            KC.state.archive.index = 0;
        }
        
        this.renderArchive(true);
    },

    renderArchive: function(isEntering = false, tabChanged = false, note = "") {
        KC.state.status = "ARCHIVE";
        if (!KC.state.archive) KC.state.archive = { tab: 0, index: 0 };
        
        const career = KC.state.profile.career;
        const history = career.history_buffer || [];
        const zones = Object.keys(career.zone_stats || {});
        
        let header = ">> SYSTEM ARCHIVE <<\n";
        let content = "";
        let audioPrompt = "";

        if (KC.state.archive.tab === 0) {
            // v3.226.0 (Brian): a student's quick numbers, and the way to the full report (kc_progress.js).
            header += "CATEGORY: MY PROGRESS\n--------------------------------\n";
            const list = KC.progress.rows();
            if (KC.state.archive.index >= list.length) KC.state.archive.index = 0;
            if (note) content += `${note}\n\n`;
            list.forEach((x, i) => { content += `${i === KC.state.archive.index ? "> " : "  "}${x[1]}\n`; });
            audioPrompt = `${list[KC.state.archive.index][1]}. ${KC.state.archive.index + 1} of ${list.length}.`;
        } else if (KC.state.archive.tab === 1) {
            header += "CATEGORY: RECENT MISSION HISTORY\n--------------------------------\n";
            if (history.length === 0) {
                content = "No mission data recorded in local buffer.";
                audioPrompt = "Archive: Recent History. No data recorded.";
            } else {
                const entry = history[history.length - 1 - KC.state.archive.index];
                const dateStr = new Date(entry.date).toLocaleDateString();
                // v3.223.0: words of five keys a minute. Before it, `wpm` held keys a second as
                // text, and real words a minute, as a number, for the Keyboard Commander race.
                const speed = Math.round(typeof entry.rate === "number" ? entry.rate * 12 : typeof entry.wpm === "string" ? Number(entry.wpm) * 12 : entry.wpm || 0);
                content = `Entry ${KC.state.archive.index + 1} of ${history.length}\n`;
                content += `DATE: ${dateStr}\nMISSION: ${entry.id}\nREGION: ${entry.region}\nWORDS PER MINUTE: ${speed}\nACCURACY: ${entry.acc}%\nGRADE: ${entry.grade}`;
                audioPrompt = `History Entry ${KC.state.archive.index + 1}. ${entry.id} in ${entry.region}. ${speed} words per minute. Accuracy ${entry.acc} percent.`;
            }
        } else if (KC.state.archive.tab === 3) {
            // v3.119.0: replay the tutorial and any cut scene already seen.
            header += "CATEGORY: STORY SCENES\n--------------------------------\n";
            const list = KC.scenes.replayList();
            if (KC.state.archive.index >= list.length) KC.state.archive.index = 0;
            list.forEach((sc, i) => { content += `${i === KC.state.archive.index ? "> " : "  "}${sc.title}\n`; });
            const cur = list[KC.state.archive.index];
            audioPrompt = `${cur ? cur.title : "None yet"}, ${KC.state.archive.index + 1} of ${list.length}. Enter to play it.`;
        } else if (KC.state.archive.tab === 4) {
            // v3.174.0 (Brian): Crew files, the character bios (kc_crew.js).
            header += "CATEGORY: CREW FILES\n--------------------------------\n";
            const crew = KC.crew.list;
            if (KC.state.archive.index >= crew.length) KC.state.archive.index = 0;
            crew.forEach((c, i) => { content += `${i === KC.state.archive.index ? "> " : "  "}${c.name}${KC.crew.isMet(c) ? "" : " (locked)"}\n`; });
            KC.tips.sawCrew();
            const cur = crew[KC.state.archive.index];
            content = `${cur.line}${KC.crew.lock(cur) ? "\n" + KC.crew.lock(cur) : ""}\n\n${content}\n${KC.crew.count()}`;
            audioPrompt = `${cur.line} ${KC.crew.place(KC.state.archive.index)}`;
            if (tabChanged) audioPrompt = `${KC.crew.count()} Up and Down move between them, and Enter opens the full file. ${audioPrompt}`;
        } else {
            header += "CATEGORY: ZONE MASTERY\n--------------------------------\n";
            if (zones.length === 0) {
                content = "No keyboard zones registered.";
                audioPrompt = "Archive: Zone Mastery. No zones registered.";
            } else {
                const zoneName = zones[KC.state.archive.index];
                const stat = career.zone_stats[zoneName];
                const avgWPM = stat.speeds ? Math.round(stat.wpmSum / stat.speeds) : null;   // v3.223.0: null for a zone with only old runs
                const avgAcc = Math.round(stat.accSum / stat.missions);
                content = `Zone ${KC.state.archive.index + 1} of ${zones.length}\n`;
                content += `REGION: ${zoneName}\nTOTAL MISSIONS: ${stat.missions}\nAVERAGE WORDS PER MINUTE: ${avgWPM === null ? "none yet" : avgWPM}\nAVG ACCURACY: ${avgAcc}%`;
                audioPrompt = `Zone ${KC.state.archive.index + 1}. ${zoneName}. ${stat.missions} missions completed. Average speed ${avgWPM === null ? "none yet" : `${avgWPM} words per minute`}. Average Accuracy ${avgAcc} percent.`;
            }
        }

        KC.els.displayText.textContent = header + "\n" + content + "\n\n[Left/Right: Switch Category | Up/Down: Scroll Entries | Enter: Open a report, a scene or a crew file | Esc: Exit]";
        KC.hub.showHubImage(null, null, KC.state.archive.tab === 4 ? KC.crew.list[KC.state.archive.index].image : null);
        // v3.123.0 (Brian): say how the tabs work on the way in, and name the tab when it changes.
        const tabNames = ["My progress", "Recent history", "Zone mastery", "Story scenes", "Crew files"];
        const tabName = `${tabNames[KC.state.archive.tab]} tab, ${KC.state.archive.tab + 1} of 5.`;
        if (isEntering) audioPrompt = `Archive. Use the Left and Right arrows to move between the five Archive tabs: My progress, Recent history, Zone mastery, Story scenes and Crew files. Up and Down read each tab. Left Arrow from the first tab goes back to the deck menu. ${tabName} ${audioPrompt}`;
        else if (tabChanged) audioPrompt = `${tabName} ${audioPrompt}`;
        KC.crew.stop();
        if (note) return;                                    // the caller says it
        // Crew files are voiced: only arriving on the tab is left to the screen reader.
        if (KC.state.archive.tab === 4 && !isEntering && !tabChanged) {
            const i = KC.state.archive.index;
            KC.crew.playLine(KC.crew.list[i], KC.crew.place(i));
            return;
        }
        KC.core.announce(audioPrompt);
    },

    navigateArchiveContent: function(dir) {
        const career = KC.state.profile.career;
        let max = 0;
        if (KC.state.archive.tab === 0) {
            max = KC.progress.rows().length;
        } else if (KC.state.archive.tab === 1) {
            max = (career.history_buffer) ? career.history_buffer.length : 0;
        } else if (KC.state.archive.tab === 3) {
            max = KC.scenes.replayList().length;
        } else if (KC.state.archive.tab === 4) {
            max = KC.crew.list.length;
        } else {
            max = Object.keys(career.zone_stats || {}).length;
        }

        KC.state.archive.index += dir;
        if (KC.state.archive.index < 0) KC.state.archive.index = 0;
        if (KC.state.archive.index >= max) KC.state.archive.index = Math.max(0, max - 1);
        
        this.renderArchive();
    },

    // --- SETTINGS ---
    openSettingsMenu: function() {
        if (KC.state.profile) KC.state.profile.settings_opened = true;   // v3.127.0: no settings reminder needed
        KC.state.status = "SETTINGS";
        if (KC.input && KC.input.flush) KC.input.flush();

        const settings = KC.state.profile.settings;
        const sm = this.settingsMenu;
        sm.row = 0;

        const themeIdx = sm.themes.indexOf(settings.theme || "matrix");
        sm.themeIndex = (themeIdx !== -1) ? themeIdx : 0;

        const fontIdx = sm.fontSizes.indexOf(String(settings.font_size || "100"));
        sm.fontIndex = (fontIdx !== -1) ? fontIdx : 0;

        const styleIdx = sm.musicStyles.indexOf(KC.bgm ? KC.bgm.savedStyle() : (settings.bgm_style || "default"));   // v3.143.0
        sm.styleIndex = (styleIdx !== -1) ? styleIdx : 0;

        const volIdx = sm.volumeStages.indexOf(settings.bgm_volume !== undefined ? settings.bgm_volume : 10);
        sm.volumeIndex = (volIdx !== -1) ? volIdx : 2;

        const voiceIdx = sm.tacticalVoices.indexOf(settings.preferred_voice || "Belle");
        sm.voiceIndex = (voiceIdx !== -1) ? voiceIdx : 1;

        this.renderSettingsMenu(true);
    },

    renderSettingsMenu: function(isEntering = false) {
        const sm = this.settingsMenu;
        const styleNames = { default: "Default", spaghetti: "Spaghetti Western", arcade: "Arcade", bluegrass: "Bluegrass", celestial: "Celestial", spacebattle: "Space Battle", spacewonder: "Space Wonder" };
        const rowLabels = ["Theme", "Font Size", "Music Style", "Volume", "Tactical Voice", "Helpful Tips"];
        const rowValues = [
            sm.themes[sm.themeIndex],
            sm.fontSizes[sm.fontIndex] + "%",
            styleNames[sm.musicStyles[sm.styleIndex]] || sm.musicStyles[sm.styleIndex],
            sm.volumeStages[sm.volumeIndex],
            sm.tacticalVoices[sm.voiceIndex],
            KC.tips.on() ? "On" : "Off"
        ];

        let content = ">> SOUND AND SIGHT SETTINGS <<\n------------------------------\n\n";
        rowLabels.forEach((label, i) => {
            const cursor = (i === sm.row) ? "> " : "  ";
            content += `${cursor}${label}: ${rowValues[i]}\n`;
        });
        content += "\n[Up/Down: Select Category | Left/Right: Change Value | Esc: Return]";
        KC.els.displayText.textContent = content;

        if (isEntering) {
            KC.core.announce("Sound and Sight Settings. Use Up and Down to select a category, Left and Right to change values. Press Escape to return.");
        } else {
            KC.core.announce(`${rowLabels[sm.row]}: ${rowValues[sm.row]}`);
        }
    },

    applyTheme: function(theme) {
        this.settingsMenu.themes.forEach(t => document.body.classList.remove('theme-' + t));
        if (theme) document.body.classList.add('theme-' + theme);
    },

    applyFontSize: function(size) {
        this.settingsMenu.fontSizes.forEach(s => document.body.classList.remove('font-' + s));
        if (size) document.body.classList.add('font-' + size);
    }
};