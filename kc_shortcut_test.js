/* kc_shortcut_test.js - v3.100.0
   Shortcut capture test (developer console). Planning tool for the
   Bridge Deck mission Shortcut Safari (docs/missions/shortcut_safari_plan.md).
   Asks for one shortcut at a time and records whether the game received it.
   Results are saved in localStorage "kc_shortcut_test" so a reload (for
   example Control+R getting through) loses nothing; the item that was being
   tried when the page reloaded is marked "lost".

   Keys: press the shortcut asked for. Slash = it did nothing in the game /
   skip (marked "did not arrive"). Equals = repeat. Escape = stop and hear the
   report. In the report: Up/Down read lines, Enter = start again from the
   beginning, Escape = close.
*/

KC.shortcutTest = {
    STORE: "kc_shortcut_test",

    // [code-with-mods, action, risky]. Risky ones may make the browser do
    // something (reload, open a panel) if the game can't catch them; they
    // come last.
    LIST: [
        // Text reading and navigation
        ["ArrowLeft", "Read by character"], ["ArrowRight", "Read by character"],
        ["Ctrl+ArrowLeft", "Read by word"], ["Ctrl+ArrowRight", "Read by word"],
        ["ArrowUp", "Read by line"], ["ArrowDown", "Read by line"],
        ["Ctrl+ArrowUp", "Read by paragraph"], ["Ctrl+ArrowDown", "Read by paragraph"],
        ["Home", "Start of line"], ["End", "End of line"],
        ["Ctrl+Home", "Top of document"], ["Ctrl+End", "Bottom of document"],
        // Selecting and editing
        ["Shift+ArrowRight", "Select a character"], ["Ctrl+Shift+ArrowRight", "Select a word"],
        ["Shift+ArrowDown", "Select a line"], ["Shift+Home", "Select to start of line"],
        ["Shift+End", "Select to end of line"], ["Ctrl+Shift+ArrowDown", "Select a paragraph"],
        ["Ctrl+Shift+Home", "Select to top"], ["Ctrl+Shift+End", "Select to end"],
        ["Ctrl+KeyA", "Select all"], ["Ctrl+KeyC", "Copy"], ["Ctrl+KeyX", "Cut"],
        ["Ctrl+KeyV", "Paste"], ["Ctrl+Shift+KeyV", "Paste as plain text"],
        ["Ctrl+KeyZ", "Undo"], ["Ctrl+KeyY", "Redo, or Outlook folder tree"],
        ["Ctrl+Backspace", "Delete previous word"], ["Ctrl+Delete", "Delete next word"],
        // Word
        ["Ctrl+KeyS", "Save"], ["Ctrl+KeyB", "Bold"], ["Ctrl+KeyI", "Italic"],
        ["Ctrl+Shift+KeyE", "Track changes, or Outlook new folder"],
        ["Ctrl+Enter", "Send message"],
        // Web quick keys and fields
        ["KeyH", "Next heading"], ["Shift+KeyH", "Previous heading"], ["Digit1", "Next level 1 heading"],
        ["KeyB", "Next button"], ["KeyC", "Next combo box"], ["KeyE", "Next edit box"],
        ["KeyX", "Next checkbox"], ["KeyF", "Next form field"], ["KeyT", "Next table"],
        ["KeyG", "Next graphic"], ["KeyN", "Next text"], ["KeyP", "Next paragraph"],
        ["KeyD", "Next landmark"], ["KeyR", "Next radio button"], ["KeyA", "Next radio button, JAWS"],
        ["Tab", "Next field"], ["Shift+Tab", "Previous field"],
        ["Ctrl+KeyF", "Find, or Outlook forward"],
        // Files and Excel
        ["Space", "Select a file"], ["Ctrl+Space", "Select files one at a time, or Excel column"],
        ["Shift+Space", "Excel: select row"], ["Shift+Digit3", "Gmail: delete"],
        ["Ctrl+Semicolon", "Excel: today's date"], ["Ctrl+Shift+Digit4", "Excel: dollars"],
        ["Ctrl+Shift+Digit5", "Excel: percent"], ["Ctrl+KeyM", "PowerPoint: new slide"],
        ["ContextMenu", "Context menu, the Applications key"],
        // Risky: the browser, Windows or a screen reader may take these.
        ["Ctrl+KeyU", "Underline", 1], ["Ctrl+KeyL", "Align left", 1], ["Ctrl+KeyE", "Centre, or Outlook search", 1],
        ["Ctrl+KeyJ", "Justify", 1], ["Ctrl+KeyD", "Bookmark", 1], ["Ctrl+KeyH", "History", 1],
        ["Ctrl+KeyG", "Excel: go to", 1], ["Ctrl+Digit1", "Outlook mail, or Excel format cells", 1],
        ["Ctrl+Digit2", "Outlook calendar", 1], ["Ctrl+Digit3", "Outlook contacts", 1],
        ["Ctrl+Alt+Digit1", "Heading 1, or Outlook day view", 1], ["Ctrl+Alt+Digit2", "Heading 2", 1],
        ["Ctrl+Alt+Digit3", "Heading 3", 1], ["Ctrl+Alt+Digit4", "Outlook month view", 1],
        ["Ctrl+Alt+KeyK", "Outlook search this folder", 1],
        ["Ctrl+Shift+KeyA", "Outlook new appointment", 1], ["Ctrl+Shift+KeyQ", "Outlook new meeting", 1],
        ["Ctrl+Shift+KeyI", "Outlook go to Inbox", 1], ["Ctrl+Shift+KeyC", "Outlook new contact, or Gmail CC", 1],
        ["Ctrl+Shift+KeyB", "Gmail BCC", 1], ["Ctrl+Shift+KeyL", "Excel filter", 1],
        ["Ctrl+Alt+ArrowDown", "Table: move down", 1], ["Ctrl+Alt+ArrowRight", "Table: move right", 1],
        ["Alt+ArrowDown", "Next sentence, NVDA", 1], ["Alt+KeyS", "Outlook send", 1],
        ["Alt+Equal", "Excel AutoSum", 1], ["Alt+KeyH", "Ribbon Home tab", 1],
        ["Alt", "Press and let go of Alt on its own: ribbon", 1],
        ["Ctrl+Shift+KeyR", "Outlook reply all", 1], ["Ctrl+KeyR", "Outlook reply, or align right", 1]
    ],

    NAMES: { Ctrl: "Control", Shift: "Shift", Alt: "Alt", ArrowLeft: "Left Arrow", ArrowRight: "Right Arrow",
        ArrowUp: "Up Arrow", ArrowDown: "Down Arrow", Space: "Spacebar", Semicolon: "Semicolon",
        Equal: "Equals", ContextMenu: "Applications key", Backspace: "Backspace", Delete: "Delete",
        Home: "Home", End: "End", Tab: "Tab", Enter: "Enter", Alt_only: "Alt" },

    data: null,      // { idx, results: { combo: "caught" | "did not arrive" | "lost" | "focus left" } }
    mode: null,      // "ask" | "report"
    lines: [],
    line: 0,
    prevStatus: null,
    _altDown: false,

    speakName: function(combo) {
        return combo.split("+").map(p => {
            if (this.NAMES[p]) return this.NAMES[p];
            if (p.startsWith("Key")) return p.slice(3);
            if (p.startsWith("Digit")) return p.slice(5);
            return p;
        }).join(" ");
    },

    load: function() {
        try { this.data = JSON.parse(localStorage.getItem(this.STORE)); } catch (e) { this.data = null; }
        if (!this.data || !this.data.results) this.data = { idx: 0, results: {}, pending: null };
        // A page reload while a shortcut was being tried: the browser took it.
        if (this.data.pending) {
            this.data.results[this.data.pending] = "lost, the page reloaded or closed";
            this.data.idx = Math.max(this.data.idx, this.LIST.findIndex(i => i[0] === this.data.pending) + 1);
            this.data.pending = null;
            this.save();
        }
        // Caught, but the page reloaded straight after: the browser acted on it too.
        const lr = this.data.last;
        if (lr && Date.now() - lr.t < 4000 && this.data.results[lr.combo] === "caught") {
            this.data.results[lr.combo] = "caught, but the browser still reloaded the page";
            this.save();
        }
        this.data.last = null;
    },
    save: function() {
        try { localStorage.setItem(this.STORE, JSON.stringify(this.data)); } catch (e) {}
    },

    say: function(text) {
        const lr = KC.els && KC.els.liveRegion;
        if (lr && lr.innerText === text) { lr.innerText = ""; setTimeout(() => KC.core.announce(text, true), 80); }
        else KC.core.announce(text, true);
    },

    open: function(from) {
        this.load();
        this.from = from || "console";
        this.prevStatus = from === "arcade" ? "ARCADE" : ((KC.dev && KC.dev.previousStatus) || "HUB");
        KC.state.status = "SHORTCUT_TEST";
        if (!this._listening) {
            this._listening = true;
            window.addEventListener("keyup", (e) => this.keyup(e));
            window.addEventListener("blur", () => this.blur());
            window.addEventListener("focus", () => this.focusBack());
        }
        const start = this.data.idx > 0 && this.data.idx < this.LIST.length
            ? `Resuming at ${this.data.idx + 1} of ${this.LIST.length}. ` : "";
        if (this.data.idx >= this.LIST.length) { this.report(); return; }
        this.mode = "ask";
        this.say(`Shortcut capture test. ${start}Press each shortcut asked for. If nothing happens in the game, or the browser does something else, press Slash to skip it. Equals repeats. Escape stops and reads the report. Results are saved as you go.`);
        setTimeout(() => this.ask(true), 4000);
    },

    current: function() { return this.LIST[this.data.idx]; },

    ask: function(quiet) {
        if (this.mode !== "ask") return;
        const item = this.current();
        if (!item) { this.report(); return; }
        const n = this.data.idx + 1, total = this.LIST.length;
        let warn = "";
        if (item[2] && !(this.LIST[this.data.idx - 1] || [])[2]) warn = "The rest might make the browser do something, such as reload or open a panel. Your results are saved. ";
        // A risky one that reloads the page before reaching the game is marked "lost" on reload.
        this.data.pending = item[2] ? item[0] : null;
        this.save();
        const text = `${warn}${n} of ${total}. Press ${this.speakName(item[0])}. ${item[1]}.`;
        if (KC.els && KC.els.displayText) KC.els.displayText.textContent =
            `>> SHORTCUT CAPTURE TEST <<\n\n${n} of ${total}\nPress: ${this.speakName(item[0])}\n(${item[1]})\n\n[Slash: did not arrive / skip | Equals: repeat | Escape: report]`;
        this.say(text);
    },

    comboOf: function(e) {
        const mods = [];
        if (e.ctrlKey) mods.push("Ctrl");
        if (e.shiftKey) mods.push("Shift");
        if (e.altKey) mods.push("Alt");
        return mods.concat([e.code]).join("+");
    },

    record: function(result) {
        const item = this.current();
        if (!item) return;
        this.data.results[item[0]] = result;
        this.data.last = { combo: item[0], t: Date.now() };
        this.data.idx++;
        this.data.pending = null;
        this.save();
    },

    key: function(e) {
        e.preventDefault();
        if (this.mode === "report") { this.reportKey(e); return; }
        if (["Control", "Shift", "Meta"].includes(e.key)) return;
        const item = this.current();
        if (e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight") {
            this._altDown = true;          // judged on keyup if Alt is the target
            if (item) { this.data.pending = item[0]; this.save(); }
            return;
        }
        this._altDown = false;
        if (!e.ctrlKey && !e.altKey && !e.shiftKey) {
            if (e.code === "Escape") { this.report(); return; }
            if (e.code === "Slash") { this.record("did not arrive"); this.say("Marked as did not arrive."); setTimeout(() => this.ask(), 900); return; }
            if (e.code === "Equal") { this.ask(); return; }
        }
        if (!item) return;
        const got = this.comboOf(e);
        if (got === item[0]) {
            this.record("caught");
            this.ask();
        } else {
            this.say(`That came through as ${this.speakName(got)}. Press ${this.speakName(item[0])}, or Slash to skip.`);
        }
    },

    keyup: function(e) {
        if (KC.state.status !== "SHORTCUT_TEST" || this.mode !== "ask") return;
        if (e.key !== "Alt") return;
        e.preventDefault();
        const item = this.current();
        if (item && item[0] === "Alt" && this._altDown) {
            this._altDown = false;
            // Judge after a moment: did focus stay in the game?
            setTimeout(() => {
                if (this.mode !== "ask" || this.current() !== item) return;
                if (document.hasFocus()) { this.record("caught, focus stayed in the game"); this.ask(); }
            }, 600);
        } else if (item) {
            this.data.pending = null; this.save();
        }
        this._altDown = false;
    },

    blur: function() {
        if (KC.state.status !== "SHORTCUT_TEST" || this.mode !== "ask") return;
        const lr = this.data.last;
        if (lr && Date.now() - lr.t < 1500 && (this.data.results[lr.combo] || "").startsWith("caught")) {
            // The shortcut just caught also made the browser open something.
            this.data.results[lr.combo] = "caught, but the browser still acted on it and focus left the game";
            this.save();
            this._lostFocus = true;
            return;
        }
        const item = this.current();
        if (!item) return;
        this.record("focus left the game");
        this._lostFocus = true;
    },

    focusBack: function() {
        if (!this._lostFocus || KC.state.status !== "SHORTCUT_TEST") return;
        this._lostFocus = false;
        if (KC.els && KC.els.inputTrap) KC.els.inputTrap.focus();
        this.say("Focus is back. That shortcut counted as not caught.");
        setTimeout(() => this.ask(), 2500);
    },

    report: function() {
        this.mode = "report";
        const r = this.data.results;
        const done = this.LIST.filter(i => r[i[0]]);
        const caught = done.filter(i => r[i[0]].startsWith("caught"));
        const notCaught = done.filter(i => !r[i[0]].startsWith("caught"));
        this.lines = [`Tried ${done.length} of ${this.LIST.length}. Caught ${caught.length}. Not caught ${notCaught.length}.`];
        notCaught.forEach(i => this.lines.push(`Not caught: ${this.speakName(i[0])}, ${i[1]}. ${r[i[0]]}.`));
        caught.forEach(i => this.lines.push(`Caught: ${this.speakName(i[0])}, ${i[1]}.`));
        this.lines.push("Press Enter to start the test again from the beginning, or Escape to close.");
        this.line = 0;
        if (KC.els && KC.els.displayText) KC.els.displayText.textContent =
            ">> SHORTCUT CAPTURE TEST: REPORT <<\n\n" + this.lines.join("\n") + "\n\n[Up/Down: Review Report | Enter: start again | Escape: close]";
        this.say(this.lines[0] + " Down Arrow reads the report line by line.");
    },

    reportKey: function(e) {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            this.line = Math.max(0, Math.min(this.lines.length - 1, this.line + (e.key === "ArrowDown" ? 1 : -1)));
            this.say(`${this.lines[this.line]} ${this.line + 1} of ${this.lines.length}`);
        } else if (e.key === "Enter") {
            this.data = { idx: 0, results: {}, pending: null };
            this.save();
            this.mode = "ask";
            this.say("Starting again.");
            setTimeout(() => this.ask(), 1200);
        } else if (e.key === "Escape") {
            this.close();
        }
    },

    close: function() {
        this.mode = null;
        KC.state.status = this.prevStatus || "HUB";
        if (this.from === "arcade" && KC.hub) { KC.hub.renderArcade(); return; }
        KC.core.announce("Shortcut capture test closed.");
        if (KC.state.status === "MENU_NAV" && KC.hub) KC.hub.renderGameMenu();
    }
};
