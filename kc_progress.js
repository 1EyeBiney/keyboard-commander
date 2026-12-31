/* kc_progress.js - v3.226.0 (Brian, 2026-12-31)
 * The game's side of the reports: the Archive's My progress tab, opening report.html in
 * a new browser tab, and saving a progress file. The numbers come from kc_report.js.
 *
 * The page shows nothing by itself. The game leaves it a note (KC.report.GRANT) that says
 * what it may show: one student, or the class, which only the instructor menu asks for.
 * The game stops while the report is open and in front, as the About row does.
 */
KC.progress = {
    page: null,                      // the report's window
    away: false,

    /* ---------------- the Archive tab ---------------- */
    rows: function() {
        return KC.report.quick(KC.state.profile).map(t => ["fact", t]).concat([
            ["report", "Open my full report, in a new browser tab"],
            ["file", "Save a progress file, to give to an instructor"]]);
    },
    enter: function(i) {
        const row = this.rows()[i];
        if (!row) return;
        if (row[0] === "report") this.open("student", KC.state.profile.name);
        else if (row[0] === "file") this.saveFile(KC.state.profile);
        else KC.core.announce(row[1]);
    },
    say: function(line, now) {
        if (KC.state.status === "ARCHIVE") KC.hub.renderArchive(false, false, line);      // on the screen too
        KC.core.announce(line, now);
    },

    /* ---------------- the report page ---------------- */
    // Must be called straight from a key press, or the browser blocks the new tab.
    open: function(kind, name) {
        if (KC.state.profile) KC.core.saveProgress();
        let w = null;
        try {
            // new Date(), not Date.now(): the game's clock runs behind after a pause
            localStorage.setItem(KC.report.GRANT, JSON.stringify({ kind: kind, name: name || "", made: new Date().getTime() }));
            w = window.open("report.html", "_blank");
        } catch (err) { /* said below */ }
        if (!w) {
            try { localStorage.removeItem(KC.report.GRANT); } catch (err) { /* nothing to remove */ }
            KC.audio.playSound("error");
            this.say("Your browser blocked the new tab. Allow pop-ups for this site, then try again.");
            return false;
        }
        this.page = w;
        this.say(`${kind === "class" ? "The class page" : "Your report"} is opening in a new browser tab. The game stops until you come back to this one.`, true);
        return true;
    },

    /* ---------------- a progress file ---------------- */
    saveFile: function(p) {
        KC.core.saveProgress();
        try {
            const name = KC.report.download(p);
            this.say(`Saved ${name} with your downloads. Give that file to your instructor.`);
        } catch (err) {
            KC.audio.playSound("error");
            this.say("This browser could not save the file.");
        }
    },

    /* ---------------- the game stops while the report is read ---------------- */
    leave: function() {
        if (this.away || !this.page || this.page.closed || KCClock.frozen || !["LOGIN", "MENU_NAV", "ARCHIVE"].includes(KC.state.status)) return;
        this.away = true;
        KCClock.freeze();
    },
    back: function() {
        if (!this.away) return;
        this.away = false;
        KCClock.thaw();
        if (this.page && this.page.closed) this.page = null;
        setTimeout(() => {
            if (this.away) return;
            const place = { LOGIN: "on the profile screen", MENU_NAV: "on the deck menu", ARCHIVE: "in the Archive" }[KC.state.status];
            if (place) KC.core.announce(`Back in Keyboard Commander, ${place}.`);
        }, 300);
    }
};
window.addEventListener("blur", () => KC.progress.leave());
window.addEventListener("focus", () => KC.progress.back());
document.addEventListener("visibilitychange", () => { if (document.hidden) KC.progress.leave(); else KC.progress.back(); });
window.addEventListener("keydown", () => KC.progress.back(), true);       // a key always wakes the game
