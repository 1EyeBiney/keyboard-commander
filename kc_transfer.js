/* kc_transfer.js - v3.188.0 (Brian, 2026-12-23)
 * Moves a profile to another browser or computer. On the profile screen, T on a
 * profile sends it out, and the last row, "Bring in a profile", takes it in.
 *
 *   Short code  eight letters. The profile waits in Brian's Google account
 *               (tools/feedback/receiver.gs) until it is brought in, seven days
 *               at the most. Needs the internet at both ends.
 *   Full code   the whole profile as text, copied to the clipboard. Works with
 *               no internet, and is a backup: KC1.<length>.<check>.<data>.END
 *
 * Bringing in says what was found and asks first. A profile with the same name
 * is only replaced when the player picks that row.
 */

KC.transfer = {
    BRING: "Bring in a profile",
    // The letters a short code can have (LETTERS in receiver.gs): no vowels, so no words.
    WORDS: { B: "Bravo", C: "Charlie", D: "Delta", F: "Foxtrot", G: "Golf", H: "Hotel", J: "Juliett", K: "Kilo", M: "Mike", N: "November",
        P: "Papa", Q: "Quebec", R: "Romeo", S: "Sierra", T: "Tango", V: "Victor", W: "Whiskey", X: "X-ray", Z: "Zulu" },
    TIMEOUT_MS: 25000,
    MAX_PROFILE: 5000000,                // characters after unpacking

    row: 0,
    name: "",             // the profile being sent
    code: "",             // the short or full code on the screen
    at: -1,               // the letter reached with Left and Right
    found: null,          // { p, short } waiting for a yes
    job: 0,               // a cancelled wait must not come back later

    init: function() {
        document.addEventListener("input", (e) => {
            if (KC.state.status !== "LOGIN_BRING" || KC.feedback.open) return;
            this.drawBring();
            if (/^insertFrom(Paste|Drop)/.test(e.inputType || "")) KC.core.announce("Code pasted. Press Enter to check it.");
        });
    },

    active: function() { return /^LOGIN_(SEND|SHORT|LONG|BRING|WAIT|FOUND)$/.test(KC.state.status); },

    _screen: function(status, text) {
        KC.state.status = status;
        if (this.box) this.box.hidden = status !== "LOGIN_LONG";
        KC.els.displayText.textContent = text;
    },

    _back: function(notice) {
        this.job++;
        this.found = null;
        if (this.box) { this.box.hidden = true; this.box.value = ""; }
        if (KC.els.inputTrap) KC.els.inputTrap.focus();
        KC.hub.renderLogin(false, notice);
    },

    /* ---------------- sending out ---------------- */
    SEND_ROWS: [
        { text: "Get a short code", about: "Eight letters to type on the other computer. Needs the internet. Your profile is stored online until you bring it in, for seven days at the most." },
        { text: "Copy the full code", about: "A long code for your clipboard. Paste it into a file or an email. It works without the internet, and it is a good backup." },
        { text: "Go back", about: "" }
    ],

    openSend: function(name) {
        KC.audio.playSound('click');
        KC.hub.loginHoldUntil = 0;
        this.name = name;
        this.row = 0;
        this.drawSend(`Send ${name} to another computer. The profile stays here too. Use the Up and Down Arrows, and Enter to choose.`);
    },

    drawSend: function(intro = "") {
        this._screen("LOGIN_SEND", `>> SEND ${this.name} TO ANOTHER COMPUTER <<\n\n` +
            this.SEND_ROWS.map((r, i) => `${i === this.row ? "> " : "  "}${r.text}`).join("\n") +
            `\n\n${this.SEND_ROWS[this.row].about}\n\n[Up and Down Arrows: move | Enter: choose | Escape: go back]`);
        KC.core.announce(`${intro} ${this.sendRowText()}`.trim());
    },

    sendRowText: function() {
        const r = this.SEND_ROWS[this.row];
        return `${r.text}, ${this.row + 1} of ${this.SEND_ROWS.length}. ${r.about}`.trim();
    },

    // The profile as it was last saved, or null.
    _saved: function(name) {
        try { return JSON.parse(localStorage.getItem(KC.core.SAVE_PREFIX + name)); } catch (err) { return null; }
    },

    _wait: function(text) {
        this._screen("LOGIN_WAIT", `${text}\n\n[Escape: cancel]`);
        KC.core.announce(text);
        return ++this.job;
    },

    makeShort: async function() {
        const job = this._wait("Getting a short code. Please wait.");
        let r = null, full = null;
        try { full = await this.pack(this._saved(this.name)); } catch (err) { /* said below */ }
        if (full) r = await this._call({ action: "transfer_put", data: full });
        if (job !== this.job) return;
        if (!r || !r.ok) {
            this.row = 1;
            this.drawSend(!full ? "This profile could not be read." : r && r.error === "size"
                ? "This profile is too big for a short code. Use the full code instead."
                : "No short code this time: the online store could not be reached. Try again later, or use the full code, which needs no internet.");
            return;
        }
        this.code = r.code;
        this.at = -1;
        this.drawShort();
        KC.core.announce(this.shortText());
    },

    // Letters with commas, so that a screen reader spells them.
    spell: function(code) { return `${code.slice(0, 4).split("").join(", ")}. ${code.slice(4).split("").join(", ")}.`; },

    shortText: function() {
        return `Your short code is: ${this.spell(this.code)} Write it down. On the other computer, choose ${this.BRING}, the last row, and type these eight letters. The code works once, within seven days. Enter says it again, the Left and Right Arrows go letter by letter, C copies it, and Escape goes back.`;
    },

    drawShort: function() {
        this._screen("LOGIN_SHORT", `>> SHORT CODE FOR ${this.name} <<\n\n> ${this.code.slice(0, 4)} ${this.code.slice(4)}\n` +
            `${this.at < 0 ? "" : `Letter ${this.at + 1}: ${this.letterText()}`}\n\nOn the other computer, choose "${this.BRING}", the last row, and type these letters.\nThe code works once, within seven days.\n\n[Enter: hear it again | Left and Right Arrows: letter by letter]\n[C: copy it | Escape: go back]`);
    },

    letterText: function() { const l = this.code[this.at]; return `${l}, ${this.WORDS[l] || ""}`; },

    makeLong: async function() {
        const job = this._wait("Making the full code.");
        let full = null;
        try { full = await this.pack(this._saved(this.name)); } catch (err) { /* said below */ }
        if (job !== this.job) return;
        if (!full) { this.drawSend("This profile could not be read."); return; }
        this.code = full;
        this._build();
        this.box.value = full;
        this._screen("LOGIN_LONG", `>> FULL CODE FOR ${this.name} <<\n\nPaste it into a file or an email, and keep all of it.\nOn the other computer, copy it, choose "${this.BRING}", the last row, and paste it there.\n\n[Enter: copy it again | Escape: go back]`);
        this.copyLong();
    },

    _build: function() {
        if (this.box) return;
        this.box = document.createElement("textarea");
        this.box.id = "transfer-code";
        this.box.readOnly = true;
        this.box.rows = 4;
        this.box.tabIndex = -1;
        this.box.setAttribute("aria-label", "Full code");
        KC.els.gameTerminal.appendChild(this.box);
    },

    copyLong: async function() {
        const ok = await this._copy(this.code);
        if (KC.state.status !== "LOGIN_LONG") return;
        if (ok) KC.core.announce(this.longText());
        else {
            // The browser said no: the player's own Control+C always may.
            this.box.focus();
            this.box.select();
            KC.core.announce("The browser would not let the game copy the code. It is selected now: press Control C to copy it, or Escape to go back.");
        }
    },

    longText: function() {
        return `Full code for ${this.name} copied to the clipboard, ${this.code.length} characters. Paste it into a file or an email with Control V, and keep all of it. On the other computer, copy it, choose ${this.BRING}, the last row, and paste it there. Press Enter to copy it again, or Escape to go back.`;
    },

    _copy: async function(text) {
        try { await navigator.clipboard.writeText(text); return true; } catch (err) { /* an older way */ }
        const t = document.createElement("textarea"), back = document.activeElement;
        t.value = text;
        t.className = "sr-only";
        KC.els.gameTerminal.appendChild(t);
        t.select();
        let ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { /* ok stays false */ }
        if (back) back.focus();
        t.remove();
        return ok;
    },

    /* ---------------- bringing in ---------------- */
    BRING_HELP: "Type the eight letters of a short code, or paste a full code with Control V. Then press Enter. Escape goes back.",

    openBring: function() {
        KC.input.flush();
        this.drawBring();
        if (KC.els.inputTrap) KC.els.inputTrap.focus();
        KC.core.announce(`${this.BRING} from another computer. ${this.BRING_HELP} To get a code, open the game on the other computer, move to your profile and press T.`);
    },

    drawBring: function(notice = "") {
        const v = KC.els.inputTrap ? KC.els.inputTrap.value.trim() : "";
        const shown = v.length > 40 ? `${v.slice(0, 30)}... (${v.length} characters)` : v;
        this._screen("LOGIN_BRING", `>> BRING IN A PROFILE <<\n\n${notice ? notice + "\n\n" : ""}Type the eight letters of a short code,\nor paste a full code with Control+V:\n\n> ${shown}_\n\nTo get a code, open the game on the other computer,\nmove to your profile and press T.\n\n[Enter: check the code | Escape: go back]`);
    },

    _refuse: function(msg, keep = "") {
        KC.audio.playSound('error');
        if (KC.els.inputTrap) KC.els.inputTrap.value = keep;
        this.drawBring(msg);
        if (KC.els.inputTrap) KC.els.inputTrap.focus();
        KC.core.announce(msg);
    },

    submitBring: async function() {
        const typed = KC.els.inputTrap.value.trim();
        if (!typed) { this._refuse(`Nothing typed yet. ${this.BRING_HELP}`); return; }
        const letters = typed.toUpperCase().replace(/[\s.,-]/g, "");
        if (typed.includes("KC1.") || typed.length > 40) {
            const job = this._wait("Checking the code.");
            const r = await this.unpack(typed);
            if (job !== this.job) return;
            if (r.error) this._refuse(this.LONG_ERRORS[r.error]);
            else this.offer(r.p, "");
            return;
        }
        if (/[^A-Z]/.test(letters)) { this._refuse("A short code has letters only. Type the eight letters and press Enter."); return; }
        if (letters.length !== 8) { this._refuse(`That is ${letters.length} ${letters.length === 1 ? "letter" : "letters"}, and a short code has eight. Type all eight letters and press Enter.`); return; }

        const job = this._wait("Looking for your profile. Please wait.");
        const r = await this._call({ action: "transfer_get", code: letters });
        if (job !== this.job) return;
        if (r && r.ok) {
            const u = await this.unpack(r.data);
            if (job !== this.job) return;
            if (u.p) this.offer(u.p, letters);
            else this._refuse("The stored profile is damaged. Get a new code on the other computer.");
        } else if (r && r.error === "none") {
            this._refuse(`No profile was found for ${this.spell(letters)} Check the letters and type them again. A code works once, and only for seven days.`);
        } else {
            this._refuse("The online store could not be reached. Check the internet connection, then press Enter to try again. Your letters are still here.", letters);
        }
    },

    LONG_ERRORS: {
        start: "This is not a complete code: the start is missing. A full code begins with K C 1. Copy all of it and paste it again.",
        cut: "This code is cut off: the end is missing. Copy all of it, down to the word END, and paste it again.",
        bad: "This code is damaged, so nothing was brought in. Copy it again from the start to the word END, or get a new one on the other computer.",
        old: "This browser is too old to read a code. Update it, or use another browser."
    },

    about: function(p) {
        const hub = GAME_DATA.hubs[p.currentDeck] || GAME_DATA.hubs[0];
        const runs = (p.career && Number(p.career.runs)) || 0;
        return `${hub.here.deck.replace(/^the /, "")}, ${(p.wallet && Number(p.wallet.data_blocks)) || 0} Data Blocks, ${runs} mission ${runs === 1 ? "run" : "runs"}`;
    },

    offer: function(p, short) {
        const dup = KC.state.roster.includes(p.name), full = KC.state.roster.length >= KC.hub.LOGIN_MAX;
        if (full && !dup) {
            KC.audio.playSound('error');
            this._back(`Profile ${p.name} was not brought in. ${KC.hub.loginFullText()} Then bring it in again: the code still works.`);
            return;
        }
        KC.input.flush();
        this.found = { p: p, short: short };
        this.row = 0;
        if (dup) {
            const here = this._saved(p.name);
            this.found.rows = [
                { text: `Keep both. The new one is called ${KC.hub.freeName(p.name)}`, as: KC.hub.freeName(p.name) },
                { text: `Replace the ${p.name} on this computer. Its progress here will be lost`, as: p.name },
                { text: "Cancel. Bring in nothing", as: "" }
            ];
            if (full) this.found.rows.reverse().pop();     // no room for both: Cancel, then Replace
            this.found.intro = `Found profile ${p.name}: ${this.about(p)}. This computer already has a ${p.name}: ${here ? this.about(here) : "no saved progress"}.${full ? ` There is no room to keep both: ${KC.hub.LOGIN_MAX} profiles is the most.` : ""}`;
        } else if (KC.hub.loginOptions().includes(p.name)) {
            // Named like one of the screen's own rows.
            this.found.as = KC.hub.freeName(p.name);
        }
        this.drawFound(true);
    },

    foundText: function() {
        const f = this.found;
        if (!f.rows) return `Found profile ${f.p.name}: ${this.about(f.p)}. Press Enter to add it to this computer, or Escape to cancel.`;
        return `${f.rows[this.row].text}, ${this.row + 1} of ${f.rows.length}.`;
    },

    drawFound: function(first) {
        const f = this.found;
        let text = ">> PROFILE FOUND <<\n\n";
        if (!f.rows) text += `${f.p.name}\n${this.about(f.p)}\n\n[Enter: add it to this computer | Escape: cancel]`;
        else text += `${f.intro}\n\n${f.rows.map((r, i) => `${i === this.row ? "> " : "  "}${r.text}.`).join("\n")}\n\n[Up and Down Arrows: move | Enter: choose | Escape: cancel]`;
        this._screen("LOGIN_FOUND", text);
        KC.core.announce(first && f.rows ? `${f.intro} Use the Up and Down Arrows, and Enter to choose. ${this.foundText()}` : this.foundText());
    },

    answerFound: function() {
        const f = this.found;
        const as = f.rows ? f.rows[this.row].as : (f.as || f.p.name);
        if (!as) { this._back("Cancelled. Nothing was brought in."); return; }
        const replaced = KC.state.roster.includes(as);
        const old = replaced ? this._saved(as) : null;
        KC.economy.logMove(f.p, replaced ? "replaced" : "brought in",
            `${f.p.name}, ${this.about(f.p)}${replaced ? `. It replaced ${as}, ${old ? this.about(old) : "no saved progress"}` : as !== f.p.name ? `. Now called ${as}` : ""}.`);
        f.p.name = as;
        try {
            localStorage.setItem(KC.core.SAVE_PREFIX + as, JSON.stringify(f.p));
            if (!replaced) {
                const roster = KC.state.roster.concat(as);
                localStorage.setItem(KC.core.ROSTER_KEY, JSON.stringify(roster));
                KC.state.roster = roster;
            }
        } catch (err) {
            if (!replaced) localStorage.removeItem(KC.core.SAVE_PREFIX + as);
            this._back("The profile could not be saved: this browser has no room left, or does not allow saving. Nothing was changed.");
            return;
        }
        if (f.short) this._call({ action: "transfer_used", code: f.short });     // the stored copy goes now, not in seven days
        KC.audio.playSound('success');
        KC.state.menuSelection = KC.state.roster.indexOf(as) + 1;
        this._back(`${as} ${replaced ? "was replaced" : "is now on this computer"}. Press Enter to play.`);
    },

    /* ---------------- keys (from kc_input.js) ---------------- */
    key: function(e) {
        const s = KC.state.status, k = e.key;
        if (k === "Escape") {
            e.preventDefault();
            if (e.repeat) return;
            KC.audio.playSound('click');
            if (s === "LOGIN_WAIT") this._back("Cancelled.");
            else if (s === "LOGIN_FOUND") this._back("Cancelled. Nothing was brought in.");
            else this._back();
            return;
        }
        if (s === "LOGIN_BRING") {
            if (k === "Enter") { e.preventDefault(); if (!e.repeat) this.submitBring(); }
            return;                                       // typing and pasting are the browser's own
        }
        if (e.ctrlKey || e.metaKey || e.altKey) return;   // Control+C on the full code
        e.preventDefault();
        if (s === "LOGIN_WAIT" || (e.repeat && k === "Enter")) return;

        const rows = s === "LOGIN_SEND" ? this.SEND_ROWS : s === "LOGIN_FOUND" ? this.found.rows : null;
        if (rows && (k === "ArrowDown" || k === "ArrowUp")) {
            KC.audio.playSound('click');
            this.row = (this.row + (k === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
            if (s === "LOGIN_SEND") this.drawSend(); else this.drawFound(false);
        } else if (k === "Enter") {
            KC.audio.playSound('click');
            if (s === "LOGIN_SEND") [() => this.makeShort(), () => this.makeLong(), () => this._back()][this.row]();
            else if (s === "LOGIN_SHORT") { this.at = -1; this.drawShort(); KC.core.announce(this.shortText()); }
            else if (s === "LOGIN_LONG") this.copyLong();
            else if (s === "LOGIN_FOUND") this.answerFound();
        } else if (s === "LOGIN_SHORT" && (k === "ArrowRight" || k === "ArrowLeft")) {
            this.at = Math.max(0, Math.min(7, this.at + (k === "ArrowRight" ? 1 : -1)));
            this.drawShort();
            KC.core.announce(`${this.letterText()}, ${this.at + 1} of 8.`);
        } else if (s === "LOGIN_SHORT" && k.toLowerCase() === "c") {
            this._copy(this.code).then(ok => KC.core.announce(ok ? "Short code copied to the clipboard." : "The browser would not let the game copy the code. Please write it down."));
        }
    },

    // For the idle reminder (KC.hub.loginReminder).
    reminder: function() {
        switch (KC.state.status) {
            case "LOGIN_SEND": return `Sending ${this.name} to another computer. ${this.sendRowText()} Press Enter to choose it, use the Up and Down Arrows for the other choices, or press Escape to go back.`;
            case "LOGIN_SHORT": return this.shortText();
            case "LOGIN_LONG": return "The full code is ready. Press Enter to copy it to the clipboard again, or Escape to go back.";
            case "LOGIN_FOUND": return this.found.rows ? `${this.foundText()} Press Enter to choose it, use the Up and Down Arrows for the other choices, or press Escape to cancel.` : this.foundText();
            case "LOGIN_BRING": {
                const n = KC.els.inputTrap ? KC.els.inputTrap.value.trim().length : 0;
                return n ? `You have entered ${n} ${n === 1 ? "character" : "characters"}. Press Enter to check the code, or Escape to go back.` : this.BRING_HELP;
            }
        }
        return "";
    },

    /* ---------------- the full code ---------------- */
    _crc: function(text) {
        let c = -1;
        for (let i = 0; i < text.length; i++) {
            c ^= text.charCodeAt(i);
            for (let b = 0; b < 8; b++) c = (c >>> 1) ^ (c & 1 ? 0xEDB88320 : 0);
        }
        return ((c ^ -1) >>> 0).toString(16).padStart(8, "0");
    },

    _through: async function(bytes, stream, max) {
        const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
        const parts = [];
        let size = 0;
        for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            size += value.length;
            if (size > max) { reader.cancel(); throw new Error("too big"); }
            parts.push(value);
        }
        return new Uint8Array(await new Blob(parts).arrayBuffer());
    },

    pack: async function(profile) {
        if (!profile) return null;
        const bytes = await this._through(new TextEncoder().encode(JSON.stringify(profile)), new CompressionStream("deflate"), Infinity);
        let s = "";
        for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
        const data = btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        return `KC1.${data.length}.${this._crc(data)}.${data}.END`;
    },

    // { p } or { error }. Mail programs wrap long lines and add ">", so both are ignored.
    unpack: async function(text) {
        const m = String(text).replace(/[\s>\u200b\u00ad\ufeff]/g, "").match(/KC1\.(\d+)\.([0-9a-f]{8})\.([\w-]*)(\.END)?/);
        if (!m) return { error: /KC1\./.test(text) ? (/\.END/.test(text) ? "bad" : "cut") : "start" };
        const size = Number(m[1]), data = m[3].slice(0, size);
        if (data.length < size) return { error: m[4] ? "bad" : "cut" };
        if (this._crc(data) !== m[2]) return { error: "bad" };
        if (typeof DecompressionStream !== "function") return { error: "old" };
        try {
            const raw = atob(data.replace(/-/g, "+").replace(/_/g, "/"));
            const bytes = await this._through(Uint8Array.from(raw, c => c.charCodeAt(0)), new DecompressionStream("deflate"), this.MAX_PROFILE);
            const p = JSON.parse(new TextDecoder().decode(bytes));
            const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
            if (!isObj(p) || typeof p.name !== "string" || !isObj(p.wallet) || !isObj(p.career)) return { error: "bad" };
            p.name = p.name.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 200);
            return p.name ? { p: p } : { error: "bad" };
        } catch (err) {
            return { error: "bad" };
        }
    },

    /* ---------------- the online store ---------------- */
    // Google sometimes drops a single request; one that failed fast is tried once more.
    _call: async function(body) {
        const from = KCClock.real.now();
        const r = await this._callOnce(body);
        return r || KCClock.real.now() - from > 10000 ? r : this._callOnce(body);
    },

    _callOnce: async function(body) {
        const stop = new AbortController();
        const timer = KCClock.real.setTimeout(() => stop.abort(), this.TIMEOUT_MS);
        try {
            // Plain text, for the same reason as KC.feedback._post.
            const r = await fetch(KC.feedback.URL, { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: stop.signal, credentials: "omit" });
            return await r.json();
        } catch (err) {
            return null;
        } finally {
            KCClock.real.clearTimeout(timer);
        }
    }
};

KC.transfer.init();
