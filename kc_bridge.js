/* kc_bridge.js - v3.222.0
 *
 * The Bridge Deck's two submenus (Brian, 2026-12-30): "Bridge Stations", the shortcut
 * missions with the Shortcut Safari exam last, and "Away Missions", the listening
 * missions. Both open together when The Final Exam is beaten, and neither waits for
 * the other. They are two tabs of one screen that works like the Arcade: each row on
 * the deck menu opens its own tab, Left and Right change tabs (Left from the first
 * goes back to the deck hub), Up and Down choose, Escape goes back to the deck hub.
 *
 * Status BRIDGE_MENU. Escape on a mission's setup screen comes back here if the
 * mission was opened from here (KC.bridge.from).
 */

KC.bridge = {
    tab: 0,
    index: 0,
    from: false,       // the open setup screen was opened from this menu

    TABS: [
        { id: "stations", name: "Bridge Stations", choose: "a station", image: "art/scenes/web/10_junie_card.jpg" },
        { id: "away", name: "Away Missions", choose: "a mission", image: "art/story/web/15_warp_jump.jpg" }
    ],
    progress: function(id) {
        return id === "away" ? `${KC.away.count()} of ${KC.away.ORDER.length} rescued` : `${KC.part2.stationsDone()} of ${KC.part2.total()} qualified`;
    },

    // The two rows on the Bridge Deck menu.
    hubRows: function() {
        const free = KC.part2.freed();
        return this.TABS.map(t => ({ label: `${t.name}, ${this.progress(t.id)}`, type: "bridge_menu", tab: t.id, image: t.image,
            desc: t.id === "away"
                ? "Listening missions. Tired AIs all over space, and nobody has ever listened to them. Rescue them with your ears. Headphones needed for most of them."
                : `Keyboard shortcuts. Six stations, and then Shortcut Safari, the exam${free ? ". Passed: Commander Keyboard is free." : " that saves Commander Keyboard."}` }));
    },

    /* --- The rows of each tab: { label, desc, item or game, locked, image } --- */

    rows: function() { return this.TABS[this.tab].id === "away" ? this.awayRows() : this.stationRows(); },

    // The Arcade's own items, so there is one description of each.
    stationRows: function() {
        const P = KC.part2, items = GAME_DATA.arcade.reduce((all, dept) => all.concat(dept.items), []);
        const out = items.filter(i => i.type === "safari_station").map(i => ({ item: i, image: i.name,
            label: `${i.name.replace(/^Bridge station: /, "")}, ${P.qualified(i.station) ? "qualified" : "not qualified yet"}`, desc: i.desc }));
        const exam = items.find(i => i.type === "safari_exam"), row = { item: exam, image: exam.name, label: exam.name, desc: exam.desc };
        const missing = KC.hub.sfExamMissing();
        if (missing.length) {
            row.label += ", locked";
            row.locked = true;
            row.desc = `The Earth Archive is corrupted, and Commander Keyboard is trapped inside. Pass a qualifying round at every Bridge station to open the exam. Still to pass: ${missing.join(", ")}.`;
        } else if (P.freed()) row.desc = "Passed. The Earth Archive is restored, and Commander Keyboard is free. Every shortcut from every Bridge station, in one exam.";
        else if (P.callNeeded()) row.desc = `${exam.desc} Call Commander Keyboard first.`;
        return out.concat(row);
    },
    awayRows: function() {
        const D = GAME_DATA.away, A = KC.away, rows = [];
        D.chapters.forEach(c => {
            if (!A.chapterOpen(c.n)) {
                rows.push({ locked: true, label: `${c.name}, locked`, desc: `Rescue everybody in Chapter ${c.n - 1} to open it.` });
                return;
            }
            c.games.forEach(g => {
                const d = D.games[g], open = A.gameOpen(g);
                rows.push({ game: g, locked: !open, label: `${d.name}${A.storyLeft(g) ? ", passed" : A.rescued(g) ? ", rescued" : open ? "" : ", locked"}`,
                    desc: `${c.name}. ${A.storyLeft(g) ? `The story ends on Level ${d.endLevel}. ` : ""}${open ? `${d.about}${d.phones ? " Headphones." : " Speakers are fine."}` : "Rescue the night guard and the probe first."}` });
            });
        });
        const w = A.gameOpen("workout");
        rows.push({ game: "workout", locked: !w, label: `The Workout${w ? "" : ", locked"}`, desc: w ? D.games.workout.about : "It opens after your first rescue." });
        const n = A.data().checkups.length;
        rows.push({ game: "checkup", label: "The Checkup", desc: `${D.games.checkup.about} ${n ? `Done ${n} ${n === 1 ? "time" : "times"}.` : "Best done before your first mission."}` });
        return rows;
    },

    /* --- The screen --- */

    // id: "stations" or "away". Without it, back to the row the player left.
    enter: function(id) {
        if (id) { this.tab = Math.max(0, this.TABS.findIndex(t => t.id === id)); this.index = 0; }
        this._show(true);
    },
    // Each chapter of the Away Missions opens with its scene, once.
    _show: function(entering) {
        if (this.TABS[this.tab].id === "away" && KC.away.story(() => this._show(true))) return;
        KC.state.status = "BRIDGE_MENU";
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.core.updateStatusBar();
        this.render(true, entering);
    },
    render: function(newTab, entering) {
        const t = this.TABS[this.tab], rows = this.rows(), n = rows.length;
        this.index = ((this.index % n) + n) % n;
        const r = rows[this.index];
        KC.els.displayText.textContent = `${t.name.toUpperCase()}: ${this.progress(t.id).toUpperCase()} [TAB ${this.tab + 1} OF ${this.TABS.length}]\n\n${rows.map((x, i) => `${i === this.index ? "> " : "  "}${x.label}`).join("\n")}\n\n${r.desc}\n\n[Left/Right: tabs | Up/Down: choose | Enter: open | Esc: back to the deck hub]`;
        if (newTab) KC.els.displayText.parentElement.scrollTop = 0;
        KC.hub.showHubImage(null, { label: r.image || r.label, image: r.game || r.item ? "" : t.image });
        const lead = newTab ? `${t.name}, tab ${this.tab + 1} of ${this.TABS.length}. ${this.progress(t.id)}. ${entering ? `Left and Right change tabs, Up and Down choose ${t.choose}. ` : ""}` : "";
        KC.mission.comms._say(`${lead}${r.label}, ${this.index + 1} of ${n}. ${r.desc}`);
    },
    select: function() {
        const r = this.rows()[this.index];
        if (r.locked) { KC.audio.playSound("error"); KC.mission.comms._say(`${r.label}. ${r.desc}`); return; }
        this.opening = true;                                  // the setup screen says where Escape goes
        if (r.game) KC.hub.enterAwaySetup(r.game); else KC.hub.openMissionItem(r.item);
        this.opening = false;
        this.from = true;                                     // after it: opening a mission clears it
    },
    // Escape on a station's or an Away Mission's setup screen.
    leaveSetup: function() { if (this.from) this.enter(); else KC.hub.enterHub(); },
    // Where that Escape goes, for the setup screen to say.
    backTo: function() { return this.opening || this.from ? this.TABS[this.tab].name : "the deck hub"; },

    key: function(e) {
        if (e.repeat) return;                                 // S4
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            const dir = e.key === "ArrowRight" ? 1 : -1, step = KC.input.tabStep(this.tab, this.TABS.length, dir);
            if (step === "exit") { KC.input.flush(); KC.hub.enterHub(); return; }
            if (step === "edge") { KC.audio.playSound("error"); KC.core.announce("Last tab. Left Arrow goes back."); return; }
            this.tab = step; this.index = 0;
            KC.audio.playTabSound(step, dir);
            this._show(false);
        }
        else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            KC.audio.playSound("click");
            this.index += e.key === "ArrowDown" ? 1 : -1;
            this.render(false);
        }
        else if (e.key === "Enter") { KC.input.flush(); this.select(); }
        else if (e.key === "Escape") { KC.input.flush(); KC.hub.enterHub(); }
    }
};
