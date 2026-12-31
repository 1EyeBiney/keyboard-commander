/* kc_instructor.js - v3.226.0 (Brian, 2026-12-30)
 *
 * Control+Shift+F2, on the profile screen or a deck hub: the instructor menu, behind
 * a passcode. No student screen mentions it. It replaces the developer console on
 * that shortcut; the console is a row in here, on Brian's test profiles only.
 *
 * The passcode belongs to this browser, not to a profile. Only a salted hash is kept:
 *   localStorage kbc_instructor = { salt, hash, codeHash, changed, how, tries, until, askedAt, resetAt }
 * On a site without a server this stops curious students, not someone who can use the
 * browser's own tools. Real protection needs the paid host.
 *
 * Forgotten: the 8 digit recovery code opens it at once and a new passcode is chosen.
 * Without the code, a new one can be chosen 24 hours after asking. The next right
 * passcode cancels that, and says that somebody asked. Student records are never touched.
 *
 * profile.target = { speed, accuracy, set }  An instructor's target. It moves with the
 * profile, and Typing Certification uses it instead of the student's own choice.
 *
 * The passcode is typed in a password field, so a screen reader says "star" and not the
 * letters. kc_feedback.js must never put those keys or the recovery code in a report.
 */

KC.instructor = {
    KEY: "kbc_instructor",
    MIN: 4,
    TRIES: 5, LOCK_MS: 60000,
    RESET_MS: 24 * 60 * 60 * 1000,
    IDLE_MS: 5 * 60000,              // left open: it closes by itself

    step: "",                        // "" when closed
    back: "",
    index: 0,
    field: null,
    first: "",                       // the new passcode, until it has been typed twice
    code: "",
    how: "",
    student: null,
    draft: null,
    busy: false,

    active: function() { return this.step !== ""; },

    /* ---------------- storage ---------------- */
    data: function() { try { return JSON.parse(localStorage.getItem(this.KEY)); } catch (err) { return null; } },
    save: function(d) { try { localStorage.setItem(this.KEY, JSON.stringify(d)); return true; } catch (err) { return false; } },
    _hash: async function(text, salt) {
        const enc = new TextEncoder();
        const key = await crypto.subtle.importKey("raw", enc.encode(text), "PBKDF2", false, ["deriveBits"]);
        const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100000 }, key, 256);
        return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, "0")).join("");
    },
    // Capitals don't matter, so Caps Lock can't lock an instructor out.
    _clean: function(s) { return String(s).trim().toLowerCase(); },
    _digits: function() {
        const a = new Uint32Array(8);
        crypto.getRandomValues(a);
        return Array.from(a, n => n % 10).join("");
    },
    _when: function(t, time) {
        const d = new Date(t), day = d.toLocaleDateString(undefined, { month: "long", day: "numeric" });
        return time ? `${day} at ${d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}` : day;
    },

    /* ---------------- open and close ---------------- */
    shortcut: function() {
        if (this.active()) { this.close(); return; }
        if (!["LOGIN", "MENU_NAV"].includes(KC.state.status)) {
            KC.core.announce("Not available here.");
            if (KC.els.statusBar) KC.els.statusBar.textContent = "Not available here.";      // for sighted instructors
            return;
        }
        this.open();
    },
    open: function() {
        this.back = KC.state.status;
        KC.state.status = "INSTRUCTOR";
        if (KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();     // the hub must not talk over the passcode
        if (KC.audio.stopIntro) KC.audio.stopIntro();
        this._touch();
        if (this.data()) this.go("enter");
        else this.go("new1", "Instructor setup. No passcode has been chosen on this computer yet.");
    },
    close: function(line = "Instructor menu closed.") {
        this._clear();
        this.step = this.first = this.code = this.how = "";
        this.student = this.draft = null;
        clearTimeout(this._idle);
        KC.input.flush();
        if (KC.els.inputTrap) KC.els.inputTrap.focus();
        KC.state.status = this.back;
        if (this.back === "LOGIN") KC.hub.renderLogin(false, line);
        else { KC.core.announceWithNext(line); KC.hub.renderGameMenu(); }
    },
    _touch: function() {
        clearTimeout(this._idle);
        this._idle = setTimeout(() => { if (this.active()) this.close("The instructor menu closed by itself."); }, this.IDLE_MS);
    },

    /* ---------------- the password field ---------------- */
    _type: function(label) {
        this._clear();
        const f = this.field = document.createElement("input");
        f.type = "password";
        f.id = "instructor-pass";
        f.className = "typed-out";
        f.setAttribute("autocomplete", "one-time-code");     // not offered to be saved for the next student
        f.setAttribute("aria-label", label);
        KC.els.inputTrap.parentNode.appendChild(f);
        f.addEventListener("input", () => this.draw());
        f.addEventListener("blur", () => setTimeout(() => {
            const a = document.activeElement;
            if (this.field === f && document.hasFocus() && (!a || a === document.body || a === KC.els.inputTrap)) f.focus();
        }, 0));
        f.focus();
    },
    _clear: function() {
        const f = this.field;
        this.field = null;
        if (f) { f.value = ""; f.remove(); if (KC.els.inputTrap) KC.els.inputTrap.focus(); }
    },

    TYPED: {
        new1: ["New passcode", "CHOOSE A PASSCODE", "Type a passcode of at least 4 letters or numbers, then press Enter. Capitals don't matter. Escape cancels."],
        new2: ["Passcode again", "TYPE IT AGAIN", "Type the same passcode again, then press Enter. Escape cancels."],
        enter: ["Passcode", "INSTRUCTOR PASSCODE", "Type the instructor passcode, then press Enter. Down Arrow if you forgot it. Escape goes back."],
        recover: ["Recovery code", "RECOVERY CODE", "Type the 8 digits of the recovery code, then press Enter. Escape goes back."]
    },

    /* ---------------- screens ---------------- */
    go: function(step, line = "") {
        this.step = step;
        this.index = 0;
        const t = this.TYPED[step];
        if (t) this._type(t[0]); else this._clear();
        this.draw(line);
        this.say(`${line} ${t ? t[2] : step === "code" ? this.codeText() : `${this.lead()} ${this.rowText()}`}`.trim());
    },
    say: function(text) { KC.core.announce(text); },

    codeText: function() {
        const spoken = `${this.code.slice(0, 4).split("").join(", ")}. Then ${this.code.slice(4).split("").join(", ")}`;
        return `Your recovery code is ${spoken}. Write it down and keep it away from the students. It opens this menu if you forget the passcode, and it is not shown again. Space repeats it. Press Enter when you have written it down.`;
    },

    lead: function() {
        if (this.step === "menu") return "Instructor menu. Up and Down choose, Enter opens, Escape closes.";
        if (this.step === "forgot") return "Forgotten passcode. Up and Down choose, Enter selects, Escape goes back. No student records are lost, whichever you choose.";
        if (this.step === "students") return "Student targets. Up and Down choose a student, Enter sets the target, Escape goes back.";
        if (this.step === "edit") return `Target for ${this.student === "" ? "all students" : this.student}. Up and Down choose a row, Left and Right change it, Enter on Save saves it. Escape goes back without saving.`;
        return "";
    },

    testProfile: function() {
        const p = KC.state.profile;
        return this.back === "MENU_NAV" && !!p && (p.name === "BRIAN" || KC.hub.noGates());
    },

    rows: function() {
        const d = this.data() || {};
        if (this.step === "menu") {
            const n = KC.state.roster.length;
            return [["class", "Class page: how every student is doing, in a new browser tab"], ["students", `Student targets: ${n} ${n === 1 ? "student" : "students"} on this computer`],
                ["change", `Change the passcode: last changed ${this._when(d.changed)}${d.how ? `, ${d.how}` : ""}`]]
                .concat(this.testProfile() ? [["dev", "Developer options: this is a test profile"]] : [], [["close", "Close the instructor menu"]]);
        }
        if (this.step === "forgot") {
            const row = !d.resetAt ? ["ask", "I have neither: a new passcode can be chosen 24 hours after you press Enter here"]
                : Date.now() < d.resetAt ? ["wait", `I have neither: a new passcode can be chosen after ${this._when(d.resetAt, true)}`]
                : ["reset", "The 24 hours are over: choose a new passcode now"];
            return [["code", "I have the recovery code"], row];
        }
        if (this.step === "students") {
            const names = KC.state.roster;
            if (!names.length) return [["none", "There are no students on this computer yet"]];
            return (names.length > 1 ? [["all", `All ${names.length} students at once`]] : []).concat(names.map(n => ["one", this.studentText(n), n]));
        }
        if (this.step === "edit") {
            const has = this.student !== "" ? this.target(this._profile(this.student)) : KC.state.roster.some(n => this.target(this._profile(n)));
            return [["speed", `Target speed: ${this.draft.speed} words per minute`], ["accuracy", `Target accuracy: ${this.draft.accuracy} percent`],
                ["save", this.student === "" ? `Save for all ${KC.state.roster.length} students` : `Save for ${this.student}`]]
                .concat(has ? [["remove", this.student === "" ? "Remove every target, so students choose their own" : "Remove the target, so the student chooses"]] : []);
        }
        return [];
    },
    rowText: function() {
        const r = this.rows();
        return `${r[this.index][1]}. ${this.index + 1} of ${r.length}.`;
    },

    draw: function(line = "") {
        const t = this.TYPED[this.step];
        let body, title, keys;
        if (t) {
            title = t[1];
            body = `${t[2]}\n\n> ${"*".repeat(this.field ? this.field.value.length : 0)}_`;
            keys = "[Enter: go on | Escape: back]";
        } else if (this.step === "code") {
            title = "WRITE THIS DOWN";
            body = `Recovery code:   ${this.code.slice(0, 4)} ${this.code.slice(4)}\n\nIt opens this menu if you forget the passcode. It is not shown again.\nKeep it away from the students.`;
            keys = "[Space: hear it again | Enter: I have written it down]";
        } else {
            title = { menu: "INSTRUCTOR MENU", forgot: "FORGOTTEN PASSCODE", students: "STUDENT TARGETS", edit: `TARGET: ${this.student || "ALL STUDENTS"}` }[this.step];
            const r = this.rows(), SHOWN = 5, from = Math.max(0, Math.min(r.length - SHOWN, this.index - 2));
            body = (from ? `(${from} more above)\n` : "") + r.slice(from, from + SHOWN).map((x, i) => `${from + i === this.index ? "> " : "  "}${x[1]}`).join("\n")
                + (from + SHOWN < r.length ? `\n(${r.length - from - SHOWN} more below)` : "");
            keys = this.step === "edit" ? "[Up/Down: row | Left/Right: change | Enter: choose | Escape: back]" : "[Up/Down: row | Enter: choose | Escape: back]";
        }
        KC.els.displayText.textContent = `>> ${title} <<\n\n${line ? `${line}\n\n` : ""}${body}\n\n${keys}`;
        if (KC.els.statusBar) KC.els.statusBar.textContent = "Instructor menu";
    },

    /* ---------------- keys ---------------- */
    key: function(e) {
        const k = e.key;
        this._touch();
        if (this.field) {
            if (document.activeElement !== this.field) this.field.focus();
            if (k === "Enter" || k === "Escape" || k === "Tab" || /^Arrow(Up|Down)$/.test(k)) e.preventDefault();
            if (e.repeat || this.busy) return;
            if (k === "Enter") this._submit();
            else if (k === "Escape") this._backOut();
            else if (k === "ArrowDown" && this.step === "enter") this.go("forgot");
            return;
        }
        e.preventDefault();
        if (this.busy) return;
        if (this.step === "code") {
            if (k === " ") this.say(this.codeText());
            else if (k === "Enter" && !e.repeat) { this.code = ""; this.go("menu", "Passcode saved."); }
            return;
        }
        const n = this.rows().length;
        if (k === "ArrowDown" || k === "ArrowUp") {
            this.index = (this.index + (k === "ArrowDown" ? 1 : -1) + n) % n;
            KC.audio.playSound("click");
            this.draw();
            this.say(this.rowText());
        } else if (k === "ArrowLeft" || k === "ArrowRight") this._change(k === "ArrowRight" ? 1 : -1);
        else if (k === "Enter" && !e.repeat) this._choose();
        else if (k === "Escape" && !e.repeat) this._backOut();
        else if (k === " ") this.say(this.rowText());
    },

    _backOut: function() {
        const has = !!this.data();
        if (this.step === "recover") this.go("forgot");
        else if (this.step === "forgot") this.go("enter");
        else if (this.step === "students") this.go("menu");
        else if (this.step === "edit") this._list("Nothing changed.");
        else if (/^new/.test(this.step) && has && this.how === "") this.go("menu", "The passcode is not changed.");
        else this.close(/^new/.test(this.step) ? "No new passcode was saved." : undefined);
    },

    _no: function(text) {
        KC.audio.playSound("error");
        if (this.field) this.field.value = "";
        this.draw(text);
        this.say(text);
    },

    _submit: async function() {
        const text = this._clean(this.field.value), step = this.step;
        if (!text) { this._no(`Nothing typed yet. ${this.TYPED[step][2]}`); return; }
        if (step === "new1") {
            if (text.length < this.MIN) { this._no(`That is too short. It needs at least ${this.MIN} letters or numbers.`); return; }
            this.first = text;
            this.go("new2");
            return;
        }
        if (step === "new2" && text !== this.first) { this.first = ""; KC.audio.playSound("error"); this.go("new1", "The two were not the same. Start again."); return; }
        this.busy = true;
        try {
            if (step === "new2") await this._create(text); else await this._check(text, step);
        } catch (err) {
            this._no("This browser could not check the passcode. Close the menu and try again.");
        } finally {
            this.busy = false;
        }
    },

    _create: async function(pass) {
        const salt = KC.track.newId(), code = this._digits();
        const d = { salt: salt, hash: await this._hash(pass, salt), codeHash: await this._hash(code, salt), changed: Date.now(), how: this.how, tries: 0, until: 0 };
        if (!this.active()) return;                          // closed while it was made
        this.first = "";
        if (!this.save(d)) { this.how = ""; this.close("The passcode could not be saved: this browser has no room left, or does not allow saving."); return; }
        this.how = "";
        this.code = code;
        KC.audio.playSound("success");
        this.go("code");
    },

    _check: async function(text, step) {
        const d = this.data();
        if (!d) { this.go("new1"); return; }
        const left = Math.ceil((d.until - Date.now()) / 1000);
        if (left > 0) { this._no(`Too many wrong tries. Wait ${left} ${left === 1 ? "second" : "seconds"}, then type it again.`); return; }
        const right = step === "recover" ? await this._hash(text.replace(/\D/g, ""), d.salt) === d.codeHash : await this._hash(text, d.salt) === d.hash;
        if (!this.active()) return;                          // closed while it was checked
        if (!right) {
            d.tries += 1;
            const over = d.tries >= this.TRIES;
            if (over) { d.tries = 0; d.until = Date.now() + this.LOCK_MS; }
            this.save(d);
            this._no(over ? "Wrong. That was the fifth try, so wait one minute before the next one."
                : step === "recover" ? "That is not the recovery code. Type its 8 digits again, or press Escape."
                : "That is not the passcode. Type it again, or press Down Arrow if you forgot it.");
            return;
        }
        d.tries = 0;
        d.until = 0;
        KC.audio.playSound("success");
        if (step === "recover") {
            this.save(d);
            this.how = "with the recovery code";
            this.go("new1", "Right. Now choose a new passcode.");
            return;
        }
        let line = "";
        if (d.askedAt) {
            line = `Somebody asked for a new passcode on ${this._when(d.askedAt, true)}. That is cancelled now.`;
            delete d.askedAt;
            delete d.resetAt;
        }
        this.save(d);
        this.go("menu", line);
    },

    _choose: function() {
        const row = this.rows()[this.index], what = row[0];
        KC.audio.playSound("click");
        // The menu closes behind it, so nobody finds it open while the instructor reads.
        if (what === "class") { if (KC.progress.open("class")) this.close("The class page is opening in a new browser tab. The instructor menu is closed."); else this.draw("Your browser blocked the new tab. Allow pop-ups for this site, then try again."); }
        else if (what === "students") this.go("students");
        else if (what === "change") this.go("new1");
        else if (what === "close") this.close();
        else if (what === "dev") {
            this._clear();
            this.step = "";
            clearTimeout(this._idle);
            KC.state.status = this.back;
            KC.dev.toggleConsole();
        }
        else if (what === "code") this.go("recover");
        else if (what === "ask") {
            const d = this.data();
            d.askedAt = Date.now();
            d.resetAt = d.askedAt + this.RESET_MS;
            const ok = this.save(d);
            const line = ok ? `Asked. Come back to this row after ${this._when(d.resetAt, true)} to choose a new passcode. If the old passcode is typed before then, this is cancelled.` : "This browser could not save that.";
            this.draw(line);
            this.say(line);
        }
        else if (what === "wait") this.say(this.rowText());
        else if (what === "reset") { this.how = "after the 24 hour wait"; this.go("new1"); }
        else if (what === "all" || what === "one") this._edit(what === "all" ? "" : row[2]);
        else if (what === "none") this.say(this.rowText());
        else if (what === "speed" || what === "accuracy") this.say(`${this.rowText()} Left and Right change it.`);
        else if (what === "save") this._saveTarget({ speed: this.draft.speed, accuracy: this.draft.accuracy, set: new Date().toISOString() });
        else if (what === "remove") this._saveTarget(null);
    },

    /* ---------------- targets ---------------- */
    target: function(p) {
        const t = p && p.target;
        return t && t.speed > 0 && t.accuracy > 0 ? t : null;
    },

    _profile: function(name) {
        const p = KC.state.profile;
        if (this.back !== "LOGIN" && p && p.name === name) return p;       // the one being played
        try { return JSON.parse(localStorage.getItem(KC.core.SAVE_PREFIX + name)); } catch (err) { return null; }
    },
    studentText: function(name) {
        const p = this._profile(name), t = this.target(p);
        const h = (((p || {}).mission_records || {})["D00-TYPETEST"] || {}).history, last = Array.isArray(h) && h[h.length - 1];
        return `${name}: ${t ? `target ${t.speed} words per minute and ${t.accuracy} percent, set ${this._when(t.set)}` : "no target set, so the student chooses"}. `
            + (last ? `Latest test ${last.net} words per minute and ${last.acc} percent, ${this._when(last.date)}` : "No test yet");
    },

    _edit: function(name) {
        this.student = name;
        const t = name ? this.target(this._profile(name)) : null;
        this.draft = { speed: t ? t.speed : 25, accuracy: t ? t.accuracy : 85 };
        this.go("edit");
    },
    _change: function(dir) {
        const what = this.rows()[this.index][0], G = GAME_DATA.typetest;
        const list = this.step !== "edit" ? null : what === "speed" ? G.speeds : what === "accuracy" ? G.accuracies : null;
        if (!list) { this.say(this.rowText()); return; }
        const i = list.indexOf(this.draft[what]);
        this.draft[what] = list[Math.max(0, Math.min(list.length - 1, i + dir))];
        this.draw();
        this.say(`${this.draft[what]} ${what === "speed" ? "words per minute" : "percent"}.`);
    },
    _saveTarget: function(t) {
        const names = this.student === "" ? KC.state.roster : [this.student];
        let failed = 0;
        names.forEach(n => {
            const p = this._profile(n);
            if (!p) { failed++; return; }
            if (t) p.target = Object.assign({}, t); else delete p.target;
            try { localStorage.setItem(KC.core.SAVE_PREFIX + n, JSON.stringify(p)); } catch (err) { failed++; }
        });
        const who = this.student === "" ? `${names.length - failed} students` : this.student;
        this._list(failed ? `${failed} of ${names.length} could not be saved.`
            : t ? `Saved. The target for ${who} is ${t.speed} words per minute and ${t.accuracy} percent.` : `Removed. ${this.student === "" ? "Students choose their own targets" : `${who} chooses the target`} again.`);
    },
    // Back to the list, on the student who was open.
    _list: function(line) {
        const name = this.student;
        this.student = this.draft = null;
        this.step = "students";
        this.index = Math.max(0, this.rows().findIndex(r => name === "" ? r[0] === "all" : r[2] === name));
        this.draw(line);
        this.say(`${line} ${this.rowText()}`);
    }
};
