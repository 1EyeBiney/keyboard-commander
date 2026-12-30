/* kc_about.js - v3.221.0
 *
 * The About row on every deck hub (Brian, 2026-12-30): four tabs, open from the start.
 * Left and Right move between the tabs (no wrap, Left from the first goes back to the
 * deck menu), Up and Down read a tab one row at a time, Escape goes back to the hub.
 * The screen reader reads everything; there are no recordings.
 *
 * The Chatbot Chronicles is its own website and project. Only link to it: no episodes,
 * no copied text, no spoilers.
 *
 * To fill in a "coming soon" tab, replace `soon` with rows: ["First row.", "Second row."].
 */

KC.about = {
    SITE: "https://chronicles.keyboard-commander.com/",
    IMAGE: "art/rows/web/10_row_about.jpg",

    tabs: [
        { name: "Chatbot Chronicles", link: true, rows: [
            "Meet the crew beyond Keyboard Commander! Follow Jerry, Amelia, Junie, Deiter and their friends through the original science fiction comedy series that inspired the game. Watch illustrated episodes, listen to the audio adventures or read the transcripts.",
            "Press Enter to open The Chatbot Chronicles website. It opens in a new browser tab, and your game stays open in this one."
        ] },
        { name: "About Brian and FAFTB", soon: "Coming soon: about Brian, who created this game, and FAFTB, First Aid for the Blind. This tab is still under construction." },
        { name: "Dedication", soon: "Coming soon: a dedication to Bill Powell. This tab is still under construction." },
        { name: "Definitions", soon: "Coming soon: what the numbers in your mission results mean, such as transmission rate. This tab is still under construction." }
    ],
    tab: 0,
    row: 0,
    opened: false,     // the website was opened from here
    away: false,       // the player is in the other tab, and the game is stopped

    rows: function() { const t = this.tabs[this.tab]; return t.rows || [t.soon]; },

    enter: function() {
        KC.state.status = "ABOUT";
        KC.input.flush();
        this.tab = 0;
        this.row = 0;
        this.opened = false;
        this.draw();
        KC.core.announce(`About. Use the Left and Right arrows to move between the four About tabs: ${this.tabs.map(t => t.name).join(", ")}. Up and Down read each tab. Left Arrow from the first tab goes back to the deck menu. ${this.tabText()}`);
    },

    draw: function(note = "") {
        const t = this.tabs[this.tab];
        const names = this.tabs.map((x, i) => i === this.tab ? `[ ${x.name} ]` : x.name).join("  |  ");
        const body = this.rows().map((r, i) => (i === this.row ? "> " : "  ") + r).join("\n\n");
        KC.els.displayText.textContent = `ABOUT: ${t.name.toUpperCase()}, TAB ${this.tab + 1} OF ${this.tabs.length}\n${names}\n\n${body}\n${t.link ? `\n${this.SITE}\n` : ""}${note ? `\n${note}\n` : ""}\n[Left/Right: Tabs | Up/Down: Read${t.link ? " | Enter: Open the website in a new tab" : ""} | Esc: Back to the deck hub]`;
        KC.hub.showHubImage(null, null, this.IMAGE);
    },
    rowText: function() { return `${this.rows()[this.row]} ${this.row + 1} of ${this.rows().length}.`; },
    // Arriving on a tab: its name, then all of it, so nothing is missed.
    tabText: function() { return `${this.tabs[this.tab].name} tab, ${this.tab + 1} of ${this.tabs.length}. ${this.rows().join(" ")}`; },

    moveTab: function(dir) {
        const step = KC.input.tabStep(this.tab, this.tabs.length, dir);
        if (step === "exit") { KC.input.flush(); KC.hub.enterHub(); return; }
        if (step === "edge") { KC.audio.playSound('error'); KC.core.announce("Last tab. Left Arrow goes back."); return; }
        this.tab = step;
        this.row = 0;
        KC.audio.playTabSound(step, dir);
        this.draw();
        KC.core.announce(this.tabText());
    },

    openSite: function() {
        const w = window.open(this.SITE, "_blank");
        if (!w) {
            const blocked = `Your browser blocked the new tab. The address is ${this.SITE.replace("https://", "").replace(/\/$/, "")}.`;
            KC.audio.playSound('error');
            this.draw(blocked);
            KC.core.announce(blocked);
            return;
        }
        w.opener = null;                                      // the website can't reach the game
        this.opened = true;
        const note = "The Chatbot Chronicles is opening in a new browser tab. Your game is still open in the other tab.";
        this.draw(note);
        KC.core.announce(note, true);                         // at once, before the new tab takes over
    },

    key: function(e) {
        e.preventDefault();
        const k = e.key;
        if (k === "ArrowRight" || k === "ArrowLeft") { if (!e.repeat) this.moveTab(k === "ArrowRight" ? 1 : -1); }
        else if (k === "ArrowDown" || k === "ArrowUp") {
            const n = this.rows().length;
            KC.audio.playSound('click');
            this.row = (this.row + (k === "ArrowDown" ? 1 : -1) + n) % n;
            this.draw();
            KC.core.announce(this.rowText());
        }
        else if (e.repeat) return;
        else if (k === "Enter") {
            KC.input.flush();
            if (this.tabs[this.tab].link) this.openSite();
            else { KC.audio.playSound('error'); KC.core.announce("Nothing to open here yet. This tab is coming soon."); }
        }
        else if (k === "Escape") { KC.input.flush(); KC.hub.enterHub(); }
    },

    // The hub's music would play over the episodes, so the game stops while the
    // player is at the website, and carries on when they come back.
    leave: function() {
        if (this.away || !this.opened || KC.state.status !== "ABOUT" || KCClock.frozen) return;
        this.away = true;
        KCClock.freeze();
    },
    back: function(speak) {
        if (!this.away) return;
        this.away = false;
        KCClock.thaw();
        if (!speak || KC.state.status !== "ABOUT") return;
        this.draw();
        setTimeout(() => {
            if (KC.state.status === "ABOUT" && !this.away) KC.core.announce("Back in Keyboard Commander, on the About screen. Escape goes back to the deck hub.");
        }, 300);
    }
};

window.addEventListener("blur", () => KC.about.leave());
window.addEventListener("focus", () => KC.about.back(true));
document.addEventListener("visibilitychange", () => { if (document.hidden) KC.about.leave(); else KC.about.back(true); });
window.addEventListener("keydown", () => KC.about.back(false), true);   // a key always wakes the game
