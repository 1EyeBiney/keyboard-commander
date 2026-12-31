/* kc_core.js - v3.177.0 */

window.KC = {
    state: {
        status: "BOOT", 
        profile: null,
        roster: [],
        nagTimer: null,
        menuSelection: 0,
        fabCategoryIndex: 0,
        fabItemIndex: 0,
        engCategoryIndex: 0,
        engItemIndex: 0,
        reportLines: [],
        reportIndex: 0,
        arcade: { tab: 0, index: 0 },
        cache: { tab: 0, index: 0 },
        activeLesson: null,
        pointer: 0,
        currentPrompt: "",
        stats: { startTime: 0, totalKeys: 0, errors: 0 },
        currentStreak: 0,
        missionMaxStreak: 0,
        missionState: { autoCorrectUsed: false, streamBuffer: [], lastStreamTime: 0 }
    },
    
    els: {},
    audio: {},
    hub: {},
    mission: {},
    input: {},
    tutorial: {} 
};

KC.core = {
    ROSTER_KEY: 'kbc_roster',
    SAVE_PREFIX: 'kbc_profile_',

    init: function() {
        KC.els.header = document.getElementById('game-header');
        KC.els.footer = document.getElementById('game-footer');
        KC.els.bootScreen = document.getElementById('boot-screen');
        KC.els.gameTerminal = document.getElementById('game-terminal');
        KC.els.displayText = document.getElementById('display-text');
        KC.els.statusBar = document.getElementById('status-bar');
        KC.els.liveRegion = document.getElementById('live-region');
        KC.els.inputTrap = document.getElementById('input-trap');
        KC.els.btnInit = document.getElementById('btn-init');

        if (KC.els.btnInit) {
            KC.els.btnInit.addEventListener('click', () => {
                this.bootSystem();
            });
        }

        KC.audio.init();
        KC.input.init();
        this.initDisplay();
        this.loadProgress();
        if (window.kcRestarted && KC.els.btnInit) KC.els.btnInit.focus();
    },

    // v3.177.0 (Brian): back to the launch screen without dropping the screen
    // reader into browse mode. A fresh page starts in browse mode, so this
    // leaves a note for it; index.html then puts the launch button inside an
    // application region, the same thing that keeps focus mode on in the game.
    restart: function(notice) {
        try { sessionStorage.setItem('kc_restart', notice); } catch (err) { /* no storage: a plain launch screen */ }
        location.reload();
    },

    // v3.69.0: sighted keyboard players. Every screen writes plain text into
    // #display-text with "> " marking the selected row. Without touching any
    // screen's code, this watches the display and (1) wraps the selected row in
    // a highlighted span (the text itself is unchanged, so textContent and the
    // screen reader routing stay the same), (2) shrinks the font only as far as
    // needed so the whole screen fits the window, and (3) scrolls the selected
    // row into view if it still does not fit. No mouse is ever needed.
    FIT_MIN: 0.3,

    initDisplay: function() {
        const el = KC.els.displayText;
        if (!el || typeof MutationObserver !== 'function') return;
        this._fitKey = null;
        this._fit = 1;
        this._displayObserver = new MutationObserver(() => this.decorateDisplay());
        this._observeDisplay();
        window.addEventListener('resize', () => {
            this._fitKey = null;                 // re-fit from full size
            this.decorateDisplay();
        });
    },

    _observeDisplay: function() {
        this._displayObserver.observe(KC.els.displayText, { childList: true, characterData: true, subtree: true });
    },

    decorateDisplay: function() {
        const el = KC.els.displayText;
        if (!el || !this._displayObserver) return;
        this._displayObserver.disconnect();
        try {
            if (el.childNodes.length === 1 && el.firstChild.nodeType === 3) {
                const lines = el.firstChild.nodeValue.split("\n");
                const idx = lines.findIndex(l => l.startsWith("> "));
                if (idx !== -1) {
                    const before = idx > 0 ? lines.slice(0, idx).join("\n") + "\n" : "";
                    const after = idx < lines.length - 1 ? "\n" + lines.slice(idx + 1).join("\n") : "";
                    el.textContent = "";
                    if (before) el.appendChild(document.createTextNode(before));
                    const span = document.createElement('span');
                    span.className = 'kc-sel';
                    span.textContent = lines[idx];
                    el.appendChild(span);
                    if (after) el.appendChild(document.createTextNode(after));
                }
            }
            this.fitDisplay();
            const sel = el.querySelector('.kc-sel');
            if (sel && typeof sel.scrollIntoView === 'function') sel.scrollIntoView({ block: 'nearest' });
        } finally {
            this._observeDisplay();
        }
    },

    fitDisplay: function() {
        const el = KC.els.displayText;
        const area = el ? el.parentElement : null;
        if (!area) return;
        // Within one screen the size only shrinks, so arrowing between rows
        // with longer or shorter descriptions does not make the text jump.
        if (KC.state.status !== this._fitKey) { this._fitKey = KC.state.status; this._fit = 1; }
        const set = (f) => el.style.setProperty('--fit', String(f));
        const fits = () => area.scrollHeight <= area.clientHeight + 1;
        set(this._fit);
        if (fits() || this._fit <= this.FIT_MIN) return;
        // Largest size that fits, by halving the range (only runs on overflow).
        let lo = this.FIT_MIN, hi = this._fit;
        for (let i = 0; i < 7; i++) {
            const mid = (lo + hi) / 2;
            set(mid);
            if (fits()) lo = mid; else hi = mid;
        }
        this._fit = lo;
        set(lo);
    },

    bootSystem: function() {
        if (KC.audio.ctx && KC.audio.ctx.state === 'suspended') {
            KC.audio.ctx.resume();
        }
        
        KC.els.bootScreen.hidden = true;
        KC.els.gameTerminal.hidden = false;
        KC.els.header.hidden = false;
        KC.els.footer.hidden = false;
        
        KC.els.inputTrap.focus();
        KC.input.keysHeard = false;      // the Enter that got here does not count
        KC.hub.renderMenu();
    },

    loadProgress: function() {
        this.loadRoster();
        this.updateStatusBar();
    },

    saveProgress: function() {
        if (!KC.state.profile || !KC.state.profile.name) return;
        try {
            localStorage.setItem(this.SAVE_PREFIX + KC.state.profile.name, JSON.stringify(KC.state.profile));
        } catch (err) {
            // v3.223.0: a full browser must not stop the game in the middle of a results screen.
            if (this._saveFailed) return;
            this._saveFailed = true;
            this.announceWithNext("Your progress could not be saved: this browser has no room left, or does not allow saving.");
        }
    },

    loadRoster: function() {
        const saved = localStorage.getItem(this.ROSTER_KEY);
        KC.state.roster = saved ? JSON.parse(saved) : [];
    },

    createProfile: function(name) {
        const newProfile = {
            name: name,
            rank: "Cadet",
            currentLessonID: "D00-01",
            currentDeck: 0,
            highest_deck: 0,        // v3.169.0: kc_gates.js
            boss_bribes: {},
            first_wins: {},
            gates_version: 1,
            tutorial_done: false,   // v3.119.0: new cadets play the tutorial first
            scenes_seen: {},
            settings: { theme: "matrix", font_size: "100", bgm_style: "default", bgm_volume: 10, preferred_voice: "Belle", mission_voices: {}, archive_guide: "every", archive_home_row: true },
            wallet: { data_blocks: 0, vouchers: 0, logic_shards: 0, sync_sparks: 0, consecutive_coins: 0, glitch: 0 },
            career: { startTime: Date.now(), totalKeys: 0, errors: 0, runs: 0, runs_left: 0, missions_completed: 0, history_buffer: [], zone_stats: {} }
        };
        KC.track.migrate(newProfile);            // v3.223.0: a permanent ID, and the records for reports
        KC.track.fixZones(newProfile);
        KC.state.profile = newProfile;
        if (!KC.state.roster.includes(name)) {
            KC.state.roster.push(name);
            localStorage.setItem(this.ROSTER_KEY, JSON.stringify(KC.state.roster));
        }
        this.saveProgress();
    },

    loadProfile: function(name) {
        const saved = localStorage.getItem(this.SAVE_PREFIX + name);
        if (saved) {
            KC.state.profile = JSON.parse(saved);
            if (!KC.state.profile.career.history_buffer) KC.state.profile.career.history_buffer = [];
            if (!KC.state.profile.career.zone_stats) KC.state.profile.career.zone_stats = {};
            KC.economy.seedCareer(KC.state.profile);   // v3.155.0: lifetime totals
            const newId = !KC.state.profile.sid;
            KC.track.migrate(KC.state.profile);        // v3.223.0
            KC.track.fixZones(KC.state.profile);
            if (!KC.state.profile.settings) KC.state.profile.settings = { theme: "matrix", font_size: "100", bgm_style: "default", bgm_volume: 10, preferred_voice: "Belle", mission_voices: {}, archive_guide: "every", archive_home_row: true };
            if (!KC.state.profile.settings.theme) KC.state.profile.settings.theme = "matrix";
            if (!KC.state.profile.settings.font_size) KC.state.profile.settings.font_size = "100";
            if (!KC.state.profile.settings.preferred_voice) KC.state.profile.settings.preferred_voice = "Belle";
            if (!KC.state.profile.settings.mission_voices) KC.state.profile.settings.mission_voices = {};
            
            // v3.119.0: profiles made before the tutorial came back skip it
            // (it can be replayed from the Archive's Story scenes tab).
            if (typeof KC.state.profile.tutorial_done === 'undefined') KC.state.profile.tutorial_done = true;
            if (!KC.state.profile.scenes_seen) KC.state.profile.scenes_seen = {};
            KC.gates.migrate(KC.state.profile);        // v3.169.0: bosses and decks already open stay open

            // --- Migration Patch for v3.9.1 ---
            if (typeof KC.state.profile.currentLessonIndex !== 'undefined') {
                KC.state.profile.currentLessonID = "D00-01"; // Reset to start of Deck 0
                delete KC.state.profile.currentLessonIndex;
            }
            if (newId) this.saveProgress();            // the ID must be the same next time
        } else {
            this.createProfile(name);
        }
    },

    // v3.189.0 (Brian): R on the profile screen. False if it could not be saved.
    renameProfile: function(name, to) {
        try {
            const p = JSON.parse(localStorage.getItem(this.SAVE_PREFIX + name));
            if (p) { p.name = to; localStorage.setItem(this.SAVE_PREFIX + to, JSON.stringify(p)); }
            const roster = KC.state.roster.map(n => n === name ? to : n);
            localStorage.setItem(this.ROSTER_KEY, JSON.stringify(roster));
            KC.state.roster = roster;
        } catch (err) {
            localStorage.removeItem(this.SAVE_PREFIX + to);
            return false;
        }
        localStorage.removeItem(this.SAVE_PREFIX + name);
        return true;
    },

    deleteProfile: function(name) {
        KC.state.roster = KC.state.roster.filter(p => p !== name);
        localStorage.setItem(this.ROSTER_KEY, JSON.stringify(KC.state.roster));
        localStorage.removeItem(this.SAVE_PREFIX + name);
        this.announce(`Profile ${name} deleted.`);
    },

    resetProgress: function() {
        KC.state.profile = {
            rank: "Cadet",
            currentDeck: 0,
            highest_deck: 0,
            boss_bribes: {},
            first_wins: {},
            gates_version: 1,
            currentLessonIndex: 0,
            wallet: { data_blocks: 0, vouchers: 0, logic_shards: 0, sync_sparks: 0, glitch: 0 },
            inventory: { patches: 0 },
            mission_records: {},
            career: { totalKeys: 0, errors: 0, runs: 0, runs_left: 0, total_keys: 0, total_errors: 0, missions_completed: 0, playtime_seconds: 0, highest_streak: 0 }
        };
        this.saveProgress();
        KC.core.announce("System Reset. Profile Cleared.");
        setTimeout(() => this.restart("Progress wiped."), 1000);
    },

    updateStatusBar: function() {
        if (KC.els.statusBar && KC.state.profile) {
            const w = KC.state.profile.wallet;
            KC.els.statusBar.textContent = `Deck: ${KC.state.profile.currentDeck} | Data Blocks: ${w.data_blocks || 0}`;   // v3.120.0: one currency
        }
    },

    // v3.155.0: said at the start of the next announcement, so a short notice
    // and the screen that follows it are read as one.
    _withNext: "",
    announceWithNext: function(text) {
        this._withNext = `${this._withNext} ${text}`.trim();
    },

    announce: function(text, isAssertive = false) {
        if (KC.fanfare && KC.fanfare.hold(text)) return;   // v3.162.0: a first-clear fanfare goes before the results
        if (this._withNext && text) { text = `${this._withNext} ${text}`; this._withNext = ""; }
        if (KC.els.liveRegion) {
            const mode = isAssertive ? 'assertive' : 'polite';
            if (KC.els.liveRegion.getAttribute('aria-live') !== mode) {
                KC.els.liveRegion.setAttribute('aria-live', mode);
            }
            // v3.123.0: screen readers stay silent when the text is word for word
            // the same as last time ("Press Enter to continue." twice), so clear it
            // first and set it again a moment later.
            const region = KC.els.liveRegion;
            if (region.innerText === text) {
                region.innerText = "";
                clearTimeout(this._announceRepeat);
                this._announceRepeat = setTimeout(() => { region.innerText = text; }, 80);
                return;
            }
            clearTimeout(this._announceRepeat);
            region.innerText = text;
        }
    },

    startNagTimer: function(message) {
        this.stopNagTimer();
        let delay = (KC.state.status === "ACTIVE_TYPING") ? 6000 : 12000;
        
        KC.state.nagTimer = setTimeout(() => {
            const isHubMessage = message && (message.includes("Press G") || message.includes("access the Deck menu"));
            
            if (isHubMessage && KC.state.status !== "HUB") {
                return; 
            }

            if (message) this.announce(message);
            else this.announce("Waiting for input.");
        }, delay); 
    },

    stopNagTimer: function() {
        if (KC.state.nagTimer) { clearTimeout(KC.state.nagTimer); KC.state.nagTimer = null; }
    },

    hasUpgrade: function(id) {
        return false;
    }
};

KC.dev = {
    active: false,
    cursor: 0,
    previousStatus: null,
    options: [
        "Close Console",
        "Warp to Deck 0",
        "Unlock All Missions",
        "Add 1000 Data Blocks",
        "Add 10000 EXP",
        "Clear Save Data",
        "Shortcut Capture Test"
    ],
    toggleConsole: function() {
        this.active = !this.active;
        let el = document.getElementById('dev-console');
        if (this.active) {
            this.previousStatus = KC.state.status;
            KC.state.status = "DEV_CONSOLE";
            this.cursor = 0;
            this.render();
        } else {
            KC.state.status = this.previousStatus;
            KC.core.announce("Console closed.");
            if (el) el.style.display = 'none';
            if (KC.state.status === "HUB" && KC.hub) KC.hub.render();
            if (KC.state.status === "MENU_NAV" && KC.hub) KC.hub.renderGameMenu();   // v3.182.0
        }
    },
    // v3.226.0: what a row did is on the screen too, until the next key.
    say: function(text) {
        const el = document.getElementById('dev-console');
        if (el) {
            const old = el.querySelector('p'), p = old || document.createElement('p');
            p.textContent = text;
            if (!old) el.appendChild(p);
        }
        KC.core.announce(text);
    },
    moveCursor: function(dir) {
        this.cursor += dir;
        if (this.cursor < 0) this.cursor = this.options.length - 1;
        if (this.cursor >= this.options.length) this.cursor = 0;
        this.render();
    },
    executeAction: function() {
        switch(this.cursor) {
            case 0: // Close
                this.toggleConsole();
                break;
            case 1: // Warp
                this.toggleConsole();
                KC.core.announce("Warping to Deck 0.");
                if (KC.state.profile) KC.state.profile.currentDeck = 0;
                KC.state.menuSelection = 0;
                if (KC.hub) KC.hub.enterHub();
                break;
            case 2: // Unlock
                // v3.118.0: no longer sets deck 99 (there is no such hub, and it
                // crashed the deck menu). Every deck is open from the Elevator.
                if (KC.state.profile) KC.state.profile.devUnlockAll = true;
                this.say("All missions unlocked. Every deck is open from the Elevator row.");
                break;
            case 3: // Currencies
                // v3.182.0: it added old currencies that nothing uses.
                if (KC.state.profile) {
                    const w = KC.state.profile.wallet = KC.state.profile.wallet || {};
                    w.data_blocks = (w.data_blocks || 0) + 1000;
                    KC.core.saveProgress();
                    this.say(`Added 1000. You have ${w.data_blocks} Data Blocks.`);
                }
                break;
            case 4: // EXP
                this.say("EXP Booster applied. Placeholder active.");
                break;
            case 5: // Nuke Save
                this.say("Save data cleared. Refreshing system.");
                localStorage.removeItem('kc_profile');
                setTimeout(() => location.reload(), 1500);
                break;
            case 6: // v3.100.0: Shortcut Safari planning tool
                this.active = false;
                { const el = document.getElementById('dev-console'); if (el) el.style.display = 'none'; }
                if (KC.shortcutTest) KC.shortcutTest.open();
                break;
        }
    },
    render: function() {
        // 1. VISUAL DOM OVERLAY
        let el = document.getElementById('dev-console');
        if (!el) {
            el = document.createElement('div');
            el.id = 'dev-console';
            el.style.position = 'fixed';
            el.style.top = '10%';
            el.style.left = '10%';
            el.style.width = '80%';
            el.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
            el.style.color = '#00FF00';
            el.style.fontFamily = 'monospace';
            el.style.padding = '20px';
            el.style.border = '2px solid #00FF00';
            el.style.zIndex = '9999';
            document.body.appendChild(el);
        }
        el.style.display = 'block';
        
        let visualHtml = '<h2>// SYS.ADMIN: DEV CONSOLE //</h2><ul style="list-style-type:none; padding:0;">';
        this.options.forEach((opt, idx) => {
            const marker = (idx === this.cursor) ? '> ' : '&nbsp;&nbsp;';
            visualHtml += `<li style="font-size: 1.2em; margin: 10px 0;">${marker}${opt}</li>`;
        });
        visualHtml += '</ul>';
        el.innerHTML = visualHtml;

        // 2. TEXT FALLBACK FOR HUD
        let textHtml = "DEV CONSOLE\n\n";
        this.options.forEach((opt, idx) => {
            textHtml += (idx === this.cursor ? "> " : "  ") + opt + "\n";
        });
        if (KC.els && KC.els.displayText) KC.els.displayText.textContent = textHtml;
        
        // 3. HEADLESS AUDIO ANNOUNCEMENT
        KC.core.announce("Dev Console Option: " + this.options[this.cursor]);
    }
};

window.onload = function() {
    KC.core.init();
};