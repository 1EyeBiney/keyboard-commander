/* kc_feedback.js - v3.191.0 (Brian, 2026-12-23)
 * Testers send feedback from anywhere: Control+Shift+F, or "Send feedback" on a
 * deck hub. The game is frozen (kc_clock.js) while the box is open, so nothing
 * is lost in a mission.
 *
 * A report goes to a private Google Sheet through tools/feedback/receiver.gs,
 * with where the player was, the last lines spoken and the last keys pressed.
 * One that cannot be sent is kept in this browser and sent later.
 *
 * The box is an application region, like the game itself, so that Escape reaches
 * it: in an ordinary dialog NVDA would use the first Escape to leave focus mode.
 */

KC.feedback = {
    URL: "https://script.google.com/macros/s/AKfycbwEV9SSuEod2ZVCTe6o1t-CzSuRvraiQ3I4kdcRHqSpWnmC4uD38Rjykn7_0cbg1BIqWw/exec",
    WHO: "kc_feedback_who",          // localStorage: { name, reader }
    QUEUE: "kc_feedback_queue",      // localStorage: reports still to be sent
    TIMEOUT_MS: 20000,
    SPOKEN: 12, KEYS: 40,            // how many of each go with a report

    READERS: ["I'd rather not say", "NVDA", "JAWS", "Narrator", "VoiceOver", "Another screen reader", "I don't use a screen reader"],

    open: false,
    waiting: false,                  // sent or cancelled in a mission: Enter carries on
    busy: false,
    draft: "",
    spoken: [],
    keys: [],

    init: function() {
        const say = KC.core.announce;
        KC.core.announce = function(text) {
            if (text && !KC.instructor.active()) KC.feedback._note(KC.feedback.spoken, String(text).slice(0, 400), KC.feedback.SPOKEN);
            return say.apply(KC.core, arguments);
        };
        KCClock.onPlay = (a) => {
            const src = decodeURIComponent((a.currentSrc || a.src || "").split("?")[0]);
            if (src && !/\/(music|bgm)|ship_type_/i.test(src)) this._note(this.spoken, `[clip ${src.split("/").pop()}]`, this.SPOKEN);
        };
        window.addEventListener("online", () => this.sendQueue());
        this.sendQueue();
    },

    _note: function(list, item, max) {
        const last = list[list.length - 1];
        if (last && last.item === item) { last.n++; return; }
        list.push({ item: item, n: 1 });
        if (list.length > max) list.shift();
    },
    _list: function(list, sep) { return list.map(x => x.n > 1 ? `${x.item} x${x.n}` : x.item).join(sep); },

    /* ---------------- keys (from kc_clock.js, before the game) ---------------- */
    key: function(e) {
        if (e.type === "keyup") return;
        const mod = ["Shift", "Control", "Alt", "Meta"].includes(e.key);
        if (this.open) { e.stopImmediatePropagation(); this._boxKey(e); return; }
        if (this.waiting) {
            if (["F5", "F11", "F12"].includes(e.key)) return;
            e.stopImmediatePropagation();
            e.preventDefault();
            if (e.key === "Enter" && !e.repeat) this._carryOn();
            else if (!mod) this._say("Game paused. Press Enter to carry on.");
            return;
        }
        if (e.ctrlKey && e.shiftKey && !e.altKey && !e.metaKey && String(e.key).toLowerCase() === "f"
            && !["SHORTCUT_TEST", "FAREWELL", "INSTRUCTOR"].includes(KC.state.status)) {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (!e.repeat) this.show();
            return;
        }
        if (!mod && typeof e.key === "string" && !KC.instructor.active()) {   // v3.225.0: never a passcode
            const name = (e.ctrlKey ? "Control+" : "") + (e.altKey ? "Alt+" : "") + (e.shiftKey && e.key.length > 1 ? "Shift+" : "") + (e.key === " " ? "Space" : e.key);
            this._note(this.keys, name, this.KEYS);
        }
    },

    _boxKey: function(e) {
        const el = this.els;
        // The list never opens, so nothing in the browser may try: Alt+Down, F4.
        if (document.activeElement === el.reader && (e.key === "F4" || (e.altKey && /^Arrow/.test(e.key)))) { e.preventDefault(); return; }
        if (e.key === "F5" || e.key === "F1") { e.preventDefault(); return; }   // would lose what is typed
        if (e.key === "Escape") {
            e.preventDefault();
            if (!this.busy && !e.repeat) this._close(el.text.value.trim() ? "Cancelled. Your text is kept for next time." : "Cancelled.");
        } else if (e.key === "Tab") {
            e.preventDefault();
            const order = [el.text, el.name, el.reader];
            const at = order.indexOf(document.activeElement);
            order[(at + (e.shiftKey ? 2 : 1)) % 3].focus();
        } else if (e.key === " " && document.activeElement === el.reader) {
            e.preventDefault();                           // v3.191.0: a tester pressed it and was stuck in the opened box
            this._say(`${el.reader.value} is chosen. Up and Down Arrow change it. Press Enter to send your feedback.`);
        } else if (e.key === "Enter" && !(e.shiftKey && document.activeElement === el.text)) {
            e.preventDefault();
            if (this.busy || e.repeat) return;
            if (!el.text.value.trim()) { el.text.focus(); this._say("Nothing typed yet. Type your feedback, then press Enter."); }
            // The first time, Enter goes through the two questions before it sends.
            else if (!this._who().reader && document.activeElement === el.text) el.name.focus();
            else if (!this._who().reader && document.activeElement === el.name) el.reader.focus();
            else this._send();
        }
    },

    /* ---------------- the box ---------------- */
    show: function() {
        if (this.open || this.waiting) return;
        this.where = this._where();                       // before anything on the screen changes
        const wasPlaying = !!(KC.audio.activeAudio && !KC.audio.activeAudio.paused);
        this.hold = wasPlaying || !!KC.mission.countingDown || ["ACTIVE_TYPING", "TUTORIAL", "STORE_SCENE", "LIFT_TRAVEL"].includes(KC.state.status);
        this.voice = wasPlaying;
        this.back = document.activeElement;
        this.open = true;                                 // KC.input.handleFocusLoss must not pause
        KCClock.freeze();
        this._build();
        const who = this._who(), el = this.els;
        el.text.value = this.draft;
        el.name.value = who.name || "";
        el.reader.value = who.reader || this.READERS[0];
        this._guide();
        el.box.hidden = false;
        el.text.focus();
    },

    _build: function() {
        if (this.els) return;
        const box = document.createElement("div");
        box.id = "feedback-box";
        box.setAttribute("role", "application");
        box.setAttribute("aria-label", "Send feedback");
        box.innerHTML = `
            <h2 aria-hidden="true">SEND FEEDBACK</h2>
            <label for="fb-text"></label>
            <textarea id="fb-text" rows="5" maxlength="4000" aria-describedby="fb-about"></textarea>
            <p id="fb-about"></p>
            <label for="fb-name"></label>
            <input type="text" id="fb-name" maxlength="60" autocomplete="off" spellcheck="false">
            <label for="fb-reader"></label>
            <select id="fb-reader" size="4"></select>
            <div id="fb-say" class="sr-only" aria-live="assertive"></div>
            <p id="fb-state" aria-hidden="true"></p>`;
        document.body.appendChild(box);
        const get = (id) => box.querySelector("#" + id);
        this.els = { box: box, text: get("fb-text"), name: get("fb-name"), reader: get("fb-reader"), say: get("fb-say"), state: get("fb-state") };
        this.READERS.forEach(r => { const o = document.createElement("option"); o.textContent = r; this.els.reader.appendChild(o); });
        // A mouse click beside the fields must not leave the keyboard nowhere.
        box.addEventListener("focusout", () => KCClock.real.setTimeout(() => {
            if (this.open && document.hasFocus() && !box.contains(document.activeElement)) this.els.text.focus();
        }, 0));
    },

    // v3.191.0: every field says which one it is and what Enter and Tab do there.
    // The first time, Enter walks through all three; after that it sends from any field.
    _guide: function() {
        const el = this.els, first = !this._who().reader;
        const label = (id, text) => { el.box.querySelector(`label[for="${id}"]`).textContent = text; };
        label("fb-text", first ? "Field 1 of 3. Type your feedback, then press Enter or Tab for the next field. Escape cancels."
            : "Field 1 of 3. Type your feedback, then press Enter to send. Escape cancels.");
        el.box.querySelector("#fb-about").textContent = (first ? "Two short questions follow, asked only once: your name and your screen reader."
            : "Tab moves to your name and your screen reader, if you want to change them.") + " The last lines the game said and your last keys are sent too.";
        label("fb-name", first ? "Field 2 of 3. Your name, if you like. Press Enter or Tab for the next field."
            : "Field 2 of 3. Your name, if you like. Enter sends, Tab moves to the next field.");
        label("fb-reader", "Field 3 of 3. Which screen reader do you use? Up and Down Arrow choose. Enter sends your feedback, Tab goes back to field 1.");
        this.hint = `[${first ? "Enter: next field, sends from the last one" : "Enter: send"} | Tab: next field | Shift+Tab: back | Escape: cancel]`;
        el.state.textContent = this.hint;
    },

    // Spoken now, even while the game is frozen.
    _say: function(text) {
        const region = this.open ? this.els.say : KC.els.liveRegion;
        if (this.open) this.els.state.textContent = text;
        if (!region) return;
        region.setAttribute("aria-live", "assertive");
        region.textContent = "";
        KCClock.real.clearTimeout(this._sayTimer);
        this._sayTimer = KCClock.real.setTimeout(() => { region.textContent = text; }, 80);
    },

    _close: function(line) {
        const el = this.els;
        this.draft = el.text.value;
        const trap = KC.els.inputTrap;
        const back = this.back && this.back !== document.body && this.back.isConnected ? this.back : trap;
        if (back === trap && trap) trap.setAttribute("aria-label", "Game");   // not "Type the sequence"
        if (back) back.focus();
        KCClock.real.setTimeout(() => { if (trap && trap.getAttribute("aria-label") === "Game") trap.removeAttribute("aria-label"); }, 1500);
        this.open = false;
        el.box.hidden = true;
        if (this.hold) {
            this.waiting = true;
            this._later(`${line} Game paused. Press Enter to carry on.`);
        } else {
            KCClock.thaw();
            const last = this._lastLine();
            this._later(last ? `${line} ${last}` : line);
        }
    },
    // After the screen reader has said where the focus went.
    _later: function(text) { KCClock.real.setTimeout(() => this._say(text), 250); },

    _lastLine: function() {
        const last = this.spoken[this.spoken.length - 1];
        if (!last || KC.state.status === "BOOT") return "";
        if (!last.item.startsWith("[clip ")) return last.item;
        // A recorded voice came last, so an older line would mislead: the selected row, if there is one.
        const row = KC.els.displayText && KC.els.displayText.querySelector(".kc-sel");
        return row ? row.textContent.replace(/^> /, "").trim() : "";
    },

    _carryOn: function() {
        this.waiting = false;
        const last = this._lastLine();
        // A voice clip goes on by itself; otherwise the last line is said again.
        this._say(!this.voice && last ? last : "Resumed.");
        KCClock.thaw();
    },

    /* ---------------- the report ---------------- */
    _who: function() { try { return JSON.parse(localStorage.getItem(this.WHO)) || {}; } catch (err) { return {}; } },

    PLACES: { BOOT: "Launch screen", LOGIN: "Profile screen", LOGIN_INPUT: "Typing a profile name", LOGIN_RENAME: "Renaming a profile", LOGIN_SEND: "Sending a profile", LOGIN_SHORT: "Sending a profile, short code", LOGIN_LONG: "Sending a profile, full code",
        LOGIN_BRING: "Bringing in a profile", LOGIN_WAIT: "Moving a profile, waiting", LOGIN_FOUND: "Bringing in a profile, found", MENU_NAV: "Deck hub", BRIDGE_MENU: "Bridge Stations and Away Missions menu", ACTIVE_TYPING: "In a mission",
        PAUSED: "In a mission, paused", MISSION_START: "Mission setup", BRIEFING: "Mission setup", REPORT: "Mission results", TUTORIAL: "Tutorial",
        LINES: "Data Cache or Deck status", CK_CALL: "Call Commander Keyboard", SCENE_ASK: "Yes or no question", CACHE: "Data Cache", ABOUT: "About" },

    _where: function() {
        const s = KC.state, p = s.profile || {}, status = s.status;
        const row = KC.els.displayText && KC.els.displayText.querySelector(".kc-sel");
        const w = { where: (this.PLACES[status] || status) + (row ? `, on "${row.textContent.replace(/^> /, "").trim()}"` : ""),
            deck: "", mission: "", level: "", screen: KC.els.displayText ? KC.els.displayText.textContent : "" };
        if (s.profile) w.deck = `${KC.hub.currentDeckID()} ${GAME_DATA.hubs[KC.hub.currentDeckID()].name}`;
        if (/SETUP$|^(MISSION_START|BRIEFING|REPORT|ACTIVE_TYPING|PAUSED)$/.test(status)) {
            if (/_SETUP$/.test(status)) w.where = w.where.replace(status, `Mission setup, ${status.replace("_SETUP", "").toLowerCase()}`);
            else if (s.activeLesson) w.mission = s.activeLesson.name || s.activeLesson.id || "";
            try {
                const f = /SETUP$/.test(status) ? null : KC.abandon._find();
                const i = f && f.def.info(f.m);
                if (i) {
                    w.mission = i.name || w.mission;
                    w.level = [i.level, i.keySet, i.keys !== undefined ? `${i.keys} keys` : "", i.errors !== undefined ? `${i.errors} errors` : "", f.m.state]
                        .filter(x => x !== undefined && x !== null && x !== "").join(", ");
                }
            } catch (err) { /* between two missions: the screen text says enough */ }
        }
        w.profile = p.name || "";
        return w;
    },

    _report: function() {
        const who = this._who();
        return Object.assign({
            id: `kc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
            feedback: this.els.text.value.trim(),
            who: who.name || "", reader: who.reader || "",
            version: (document.title.match(/v[\d.]+/) || [""])[0],
            browser: navigator.userAgent,
            sent: new Date().toString(),
            spoken: this._list(this.spoken, "\n"),
            keys: this._list(this.keys, " ")
        }, this.where);
    },

    _post: async function(report) {
        const stop = new AbortController();
        const timer = KCClock.real.setTimeout(() => stop.abort(), this.TIMEOUT_MS);
        try {
            // Plain text: Google's script cannot answer the check a browser makes before sending JSON.
            const r = await fetch(this.URL, { method: "POST", body: JSON.stringify(report), headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: stop.signal, credentials: "omit" });
            return (await r.json()).ok === true;
        } catch (err) {
            return false;
        } finally {
            KCClock.real.clearTimeout(timer);
        }
    },

    _send: async function() {
        const el = this.els;
        try { localStorage.setItem(this.WHO, JSON.stringify({ name: el.name.value.trim(), reader: el.reader.value })); } catch (err) { /* asked again next time */ }
        const report = this._report();
        this.busy = true;
        this._say("Sending.");
        const ok = await this._post(report);
        this.busy = false;
        let line = "Feedback sent, thank you.";
        if (!ok) {
            try {
                localStorage.setItem(this.QUEUE, JSON.stringify(this._queue().concat(report).slice(-20)));
                line = "It could not be sent right now. Your feedback is saved, and the game will send it later by itself.";
            } catch (err) {
                this._say("It could not be sent. Press Enter to try again, or Escape to cancel.");
                return;
            }
        }
        el.text.value = "";
        this._close(line);
        if (ok) this.sendQueue();
    },

    _queue: function() { try { return JSON.parse(localStorage.getItem(this.QUEUE)) || []; } catch (err) { return []; } },

    // Reports from an earlier time without a connection. The receiver ignores one it already has.
    sendQueue: async function() {
        if (this._sending || !this._queue().length) return;
        this._sending = true;
        for (const r of this._queue()) {
            if (!await this._post(r)) break;
            const rest = this._queue().filter(x => x.id !== r.id);
            if (rest.length) localStorage.setItem(this.QUEUE, JSON.stringify(rest)); else localStorage.removeItem(this.QUEUE);
        }
        this._sending = false;
    }
};

KC.feedback.init();
