/* mission_safari_rooms.js - v0.1.0 (game v3.103.0)
 *
 * Shortcut Safari practice rooms: small pretend versions of real programs,
 * read aloud by the game, where Junie gives one job at a time and you use
 * the program's real shortcuts. Plan: docs/missions/shortcut_safari_plan.md
 * (version 5, item 2). Loaded after mission_safari.js.
 *
 * Rooms  : Level 5 Comms desk (Outlook). Later: Cargo manifest (Excel),
 *          Navigation page (web).
 * Engine : a room has make() (fresh state), key(e, st, inField) (returns
 *          nothing; calls preventDefault itself), render(st) and tasks, each
 *          { say, hint, check(st), ok }. No clock. A task is checked after
 *          every key. Slash repeats the job, Backslash gives a hint, Equals
 *          the status, but only outside a text field (in a field they type).
 * Clear  : every job done with no hints, on any pace.
 */

GAME_DATA.safari.levels.push(
    { id: "room_comms", n: 5, name: "Comms desk", detail: "an Outlook practice room", room: "comms" }
);

GAME_DATA.safari.rooms = {
    /* ------------------------------------------------------------------
     *  Comms desk: Outlook. Mail list, reading, reply, reply all, forward,
     *  new message with To, Subject and Message fields, Delete, Control 2
     *  for the calendar and Control 1 back to mail.
     * ------------------------------------------------------------------ */
    comms: {
        name: "Comms desk",
        intro: "Junie: The Comms desk. The Captain's inbox, in Outlook. He has not opened it since the last nebula. Up and Down move through the messages, Enter reads one. I give you one job at a time.",
        mail: [
            { id: "barb", from: "Doctor Barb", cc: [], subject: "Waffle iron", body: "Has anyone seen my waffle iron? It was last seen in the galley, talking to a keyboard." },
            { id: "captain", from: "The Captain", cc: ["Lieutenant Junie", "Amelia"], subject: "Parade on Deck 3", body: "There will be a parade in my honour at noon. Attendance is mandatory. Bring confetti." },
            { id: "snippy", from: "Snippy", cc: [], subject: "Incinerator feeding times", body: "The Incinerator eats on Tuesdays. Please do not feed it on other days. It gets ideas." },
            { id: "spam", from: "Garbage Deck Prize Office", cc: [], subject: "You have won a free asteroid", body: "Click nothing. Send us your launch codes. Your asteroid is waiting." },
            { id: "amelia", from: "Amelia", cc: [], subject: "A new verse", body: "I wrote a new verse for Shortcut Safari. Junie says no. Can you say yes?" },
            { id: "ck", from: "Commander Keyboard", cc: [], subject: "Standards", body: "Home row. Always. That is the whole message." }
        ],
        calendar: [
            { id: "coffee", time: "9 AM to 9 30", what: "Morning coffee", with: "Commander Keyboard" },
            { id: "briefing", time: "10 AM to 11 AM", what: "Bridge briefing", with: "the Captain" },
            { id: "parade", time: "12 noon to 1 PM", what: "The Captain's parade, Deck 3", with: "everyone, apparently" },
            { id: "search", time: "3 PM to 4 PM", what: "Waffle iron search party", with: "Doctor Barb" }
        ],
        tasks: [
            { say: "Find the message from Doctor Barb.", hint: "Down Arrow until you hear Doctor Barb.",
              check: st => st.view === "mail" && st.inbox[st.sel] && st.inbox[st.sel].id === "barb", ok: "That's the one." },
            { say: "Reply to her. Type: on its way. Then send it.", hint: "Control R starts the reply in the message field. Type on its way, then Control Enter sends it.",
              check: (st, m) => st.sent.some(x => x.mode === "reply" && x.ref === "barb" && m._has(x.body, "on its way")), ok: "Doctor Barb will be relieved." },
            { say: "The Captain wants everyone to answer his parade message. Reply all. Type: I will be there. Send it.", hint: "Find the Captain's message, then Control Shift R replies to everyone on it. Type, then Control Enter.",
              check: (st, m) => st.sent.some(x => x.mode === "replyAll" && x.ref === "captain" && m._has(x.body, "there")), ok: "Everyone on the message heard you. Brace for confetti." },
            { say: "Forward Snippy's message to Junie, so I know the feeding times.", hint: "Find Snippy's message, then Control F forwards it. Type Junie in the To field, then Control Enter.",
              check: (st, m) => st.sent.some(x => x.mode === "forward" && x.ref === "snippy" && m._has(x.to, "junie")), ok: "Received. I will not feed it. Ever." },
            { say: "Write a new message to Amelia. Subject: song. Message: no.", hint: "Control Shift M. Type Amelia in the To field, Tab, type song, Tab, type no, then Control Enter.",
              check: (st, m) => st.sent.some(x => x.mode === "new" && m._has(x.to, "amelia") && m._has(x.subject, "song") && m._has(x.body, "no")), ok: "Clear and kind. Well, clear." },
            { say: "Delete the message from the Garbage Deck Prize Office. There is no asteroid.", hint: "Find it with Up and Down, then press Delete.",
              check: st => st.deleted.some(x => x.id === "spam"), ok: "Gone. The asteroid was not real." },
            { say: "Go to the calendar.", hint: "Control 2.",
              check: st => st.view === "calendar", ok: "Today's calendar." },
            { say: "Find the Bridge briefing. What time is it?", hint: "Down Arrow through the appointments.",
              check: st => st.view === "calendar" && st.cal[st.calSel] && st.cal[st.calSel].id === "briefing", ok: "Ten o'clock. Do not be late. The Captain is always late, but you must not be." },
            { say: "Back to your mail.", hint: "Control 1.",
              check: st => st.view === "mail", ok: "Back in the inbox. The Comms desk is clear." }
        ],

        make: function() {
            const inbox = this.mail.map(x => Object.assign({ read: false }, x));
            // Shuffle, so Up and Down are needed differently each time.
            for (let i = inbox.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = inbox[i]; inbox[i] = inbox[j]; inbox[j] = t; }
            return { view: "mail", inbox: inbox, sel: 0, sent: [], deleted: [], cal: this.calendar.slice(), calSel: -1, draft: null };
        },

        // Speech for the selected message in the list.
        line: function(st) {
            const x = st.inbox[st.sel];
            if (!x) return "The inbox is empty.";
            return `${x.from}, ${x.subject}${x.read ? "" : ", unread"}, ${st.sel + 1} of ${st.inbox.length}.`;
        },

        render: function(st) {
            if (st.view === "calendar") {
                return "CALENDAR — TODAY\n\n" + st.cal.map((a, i) => `${i === st.calSel ? "> " : "  "}${a.time}  ${a.what}, with ${a.with}`).join("\n");
            }
            if (st.view === "compose") {
                const d = st.draft;
                return `${{ new: "NEW MESSAGE", reply: "REPLY", replyAll: "REPLY ALL", forward: "FORWARD" }[d.mode]}\n\n(Fill in the fields below. Control Enter sends.)`;
            }
            return "INBOX\n\n" + (st.inbox.length ? st.inbox.map((x, i) => `${i === st.sel ? "> " : "  "}${x.read ? " " : "*"} ${x.from}: ${x.subject}`).join("\n") : "  (empty)");
        },

        key: function(e, st, m, inField) {
            const ctrl = e.ctrlKey || e.metaKey;
            const k = e.code;
            // ---- compose: real text fields; the screen reader reads them.
            if (st.view === "compose") {
                if (e.key === "Tab") { e.preventDefault(); m._roomField(e.shiftKey ? -1 : 1); return; }
                if ((ctrl && e.key === "Enter") || (e.altKey && !ctrl && k === "KeyS")) { e.preventDefault(); this.send(st, m); return; }
                if (ctrl && (k === "Digit1" || k === "Digit2")) {
                    e.preventDefault();
                    m._roomForm(false);
                    st.draft = null;
                    st.view = k === "Digit1" ? "mail" : "calendar";
                    m._say(`Draft thrown away. ${k === "Digit1" ? "Mail. " + this.line(st) : this.calIntro(st)}`);
                    return;
                }
                if (e.key === "Enter" && document.activeElement && document.activeElement.tagName === "INPUT") { e.preventDefault(); return; }
                if (!inField) { e.preventDefault(); m._roomField(0); }
                return;   // typing, moving and deleting are native in the fields
            }
            e.preventDefault();
            if (e.repeat) return;
            // ---- views anywhere
            if (ctrl && !e.shiftKey && k === "Digit2") {
                if (st.view === "calendar") { m._say("Already in the calendar."); return; }
                st.view = "calendar"; m._say(this.calIntro(st)); return;
            }
            if (ctrl && !e.shiftKey && k === "Digit1") {
                if (st.view === "mail") { m._say(`Already in mail. ${this.line(st)}`); return; }
                st.view = "mail"; m._say(`Mail, Inbox. ${this.line(st)}`); return;
            }
            // ---- calendar
            if (st.view === "calendar") {
                const n = st.cal.length;
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    st.calSel = st.calSel === -1 ? (e.key === "ArrowDown" ? 0 : n - 1) : Math.max(0, Math.min(n - 1, st.calSel + (e.key === "ArrowDown" ? 1 : -1)));
                    const a = st.cal[st.calSel];
                    m._say(`${a.time}, ${a.what}, with ${a.with}, ${st.calSel + 1} of ${n}.`);
                    return;
                }
                if (e.key === "Enter" && st.calSel !== -1) { const a = st.cal[st.calSel]; m._say(`${a.what}. ${a.time}. With ${a.with}.`); return; }
                if (ctrl && (k === "KeyM" || k === "KeyR" || k === "KeyF")) { m._say("That works in mail. Control 1 goes back to mail."); return; }
                m._soft(); return;
            }
            // ---- mail list
            const n = st.inbox.length;
            const x = st.inbox[st.sel];
            if (!ctrl && !e.altKey && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End")) {
                if (!n) { m._say("The inbox is empty."); return; }
                const before = st.sel;
                if (e.key === "ArrowDown") st.sel = Math.min(n - 1, st.sel + 1);
                else if (e.key === "ArrowUp") st.sel = Math.max(0, st.sel - 1);
                else st.sel = e.key === "Home" ? 0 : n - 1;
                if (st.sel === before && (e.key === "ArrowDown" || e.key === "ArrowUp")) m._soft();
                m._say(this.line(st));
                return;
            }
            if (e.key === "Enter" && !ctrl) {
                if (!x) { m._say("The inbox is empty."); return; }
                x.read = true;
                m._say(`From ${x.from}.${x.cc.length ? ` Also to ${x.cc.join(" and ")}.` : ""} Subject: ${x.subject}. ${x.body}`);
                return;
            }
            if (e.key === "Delete" && !ctrl) {
                if (!x) { m._say("The inbox is empty."); return; }
                st.inbox.splice(st.sel, 1);
                st.deleted.push(Object.assign({ at: st.sel }, x));
                st.last = "delete";
                st.sel = Math.min(st.sel, st.inbox.length - 1);
                if (st.sel < 0) st.sel = 0;
                m._say(`Deleted. ${this.line(st)}`);
                return;
            }
            if (ctrl && !e.altKey && !e.shiftKey && k === "KeyZ") {
                const back = st.deleted.pop();
                if (!back) { m._say("Nothing to undo."); return; }
                st.inbox.splice(Math.min(back.at, st.inbox.length), 0, back);
                st.sel = st.inbox.indexOf(back);
                m._say(`Undone. ${this.line(st)}`);
                return;
            }
            if (ctrl && !e.altKey) {
                // Control N would open a browser window, so the room uses Outlook's other key, Control Shift M.
                if ((k === "KeyM" && e.shiftKey) || (k === "KeyN" && !e.shiftKey)) { this.compose(st, m, { mode: "new", to: "", subject: "", body: "" }); return; }
                if (k === "KeyR" || k === "KeyF") {
                    if (!x) { m._say("Choose a message first."); return; }
                    if (k === "KeyR" && !e.shiftKey) { this.compose(st, m, { mode: "reply", ref: x.id, to: x.from, subject: `RE: ${x.subject}`, body: "" }); return; }
                    if (k === "KeyR" && e.shiftKey) { this.compose(st, m, { mode: "replyAll", ref: x.id, to: [x.from].concat(x.cc).join("; "), subject: `RE: ${x.subject}`, body: "" }); return; }
                    if (k === "KeyF" && !e.shiftKey) { this.compose(st, m, { mode: "forward", ref: x.id, to: "", subject: `FW: ${x.subject}`, body: "" }); return; }
                }
            }
            if (e.key === "Tab") { m._say(`Message list. ${this.line(st)}`); return; }
            m._soft();
        },

        calIntro: function(st) {
            return `Calendar, today. ${st.cal.length} appointments. Up and Down move through them.`;
        },

        compose: function(st, m, d) {
            st.view = "compose";
            st.draft = d;
            const f = m._roomForm(true);
            f.to.value = d.to; f.subject.value = d.subject; f.body.value = d.body;
            const what = { new: "New message", reply: `Reply to ${d.to}`, replyAll: `Reply all, to ${d.to}`, forward: `Forward, ${d.subject}` }[d.mode];
            // New and Forward start in the To field; replies start in the message, as in Outlook.
            const start = (d.mode === "new" || d.mode === "forward") ? 0 : 2;
            m._say(`${what}. ${start === 0 ? "To field." : "Message field."} Tab moves between To, Subject and Message. Control Enter sends.`);
            m._later(() => m._roomField(0, start), 50);
        },

        send: function(st, m) {
            const f = m._roomForm(true);
            const d = st.draft;
            d.to = f.to.value.trim(); d.subject = f.subject.value.trim(); d.body = f.body.value.trim();
            if (!d.to) { m._say("Add someone in the To field first."); m._roomField(0, 0); return; }
            st.sent.push(Object.assign({}, d));
            st.last = "send";
            st.draft = null;
            st.view = "mail";
            m._roomForm(false);
            m._say(`Sent to ${d.to}.`);
        }
    }
};

Object.assign(KC.mission.safari, {
    ROOM_FIELDS: ["to", "subject", "body"],

    // Every word of want is in text, ignoring case, punctuation and order ("it's" counts as "its").
    _has: function(text, want) {
        const toks = s => String(s || "").toLowerCase().replace(/['\u2019]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
        const w = toks(text);
        return toks(want).every(x => w.indexOf(x) !== -1);
    },

    _soft: function() { this._tone(196, 0, 0.06, this.VOL_MISS / 2); },

    // The compose form: To, Subject and Message, real fields with labels.
    _roomForm: function(show) {
        let box = document.getElementById("safari-room");
        if (!box && !show) return null;
        if (!box) {
            box = document.createElement("div");
            box.id = "safari-room";
            const mk = (tag, id, label) => {
                const l = document.createElement("label");
                l.textContent = label;
                const el = document.createElement(tag);
                el.id = "safari-room-" + id;
                el.setAttribute("autocomplete", "off");
                el.setAttribute("spellcheck", "false");
                if (tag === "textarea") el.setAttribute("rows", "3");
                l.appendChild(el);
                box.appendChild(l);
                return el;
            };
            mk("input", "to", "To");
            mk("input", "subject", "Subject");
            mk("textarea", "body", "Message");
            (document.getElementById("game-terminal") || document.body).appendChild(box);
        }
        const f = { box: box, to: document.getElementById("safari-room-to"), subject: document.getElementById("safari-room-subject"), body: document.getElementById("safari-room-body") };
        if (show) box.hidden = false;
        else if (!box.hidden) {
            const had = box.contains(document.activeElement);
            box.hidden = true;
            f.to.value = ""; f.subject.value = ""; f.body.value = "";
            if (had && KC.els && KC.els.inputTrap) KC.els.inputTrap.focus();
        }
        return f;
    },

    _roomFieldFocused: function() {
        const box = document.getElementById("safari-room");
        return !!box && !box.hidden && box.contains(document.activeElement);
    },

    // Move to the next (dir 1), previous (-1) or a given field.
    _roomField: function(dir, index) {
        const f = this._roomForm(true);
        const list = this.ROOM_FIELDS.map(id => f[id]);
        let i = list.indexOf(document.activeElement);
        if (index !== undefined) i = index;
        else if (i === -1) i = 0;
        else i = (i + dir + list.length) % list.length;
        const el = list[i];
        el.focus();
        const end = el.value.length;
        try { el.setSelectionRange(end, end); } catch (err) { /* some inputs refuse */ }
    },

    _roomStart: function(amelia) {
        const R = GAME_DATA.safari.rooms[this.level.room];
        this.room = R;
        this.rs = R.make();
        this.rIndex = 0;
        this.hints = 0;
        this.state = "ROOM";
        this.tasksTotal = R.tasks.length;
        const open = `${R.intro}${amelia}`;
        this._say(open);
        this._render();
        this._later(() => this._roomTask(), this._estMs(open));
    },

    _roomTask: function(lead) {
        if (this.state !== "ROOM") return;
        const t = this.room.tasks[this.rIndex];
        if (!t) { this._later(() => this._finish("complete"), 600); return; }
        this.task = { t: t, text: t.say, hinted: false };
        this._say(`${lead ? lead + " " : ""}Junie: ${t.say}`);
        this._render();
    },

    _roomKey: function(e) {
        const inField = this._roomFieldFocused();
        const plain = !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey;
        const t = this.task;
        if (!inField && plain && (e.code === "Slash" || e.code === "Backslash" || e.code === "Equal")) {
            e.preventDefault();
            if (!t) return;
            if (e.code === "Slash") this._say(`Junie: ${t.text}`);
            else if (e.code === "Backslash") { if (!t.hinted) { t.hinted = true; this.hints++; } this._say(t.t.hint); }
            else this._say(`Job ${this.rIndex + 1} of ${this.room.tasks.length}. ${this.done} done, ${this.hints} ${this.hints === 1 ? "hint" : "hints"}.`);
            return;
        }
        if (!t) { if (!inField) e.preventDefault(); return; }
        if (!e.repeat || inField) this.keys++;
        this.room.key(e, this.rs, this, inField);
        this._render();
        this._roomCheckSoon();
    },

    _roomCheckSoon: function() {
        if (this._rcTimer) clearTimeout(this._rcTimer);
        this._rcTimer = this._later(() => this._roomCheck(), 150);
    },

    _roomCheck: function() {
        const t = this.task;
        if (this.state !== "ROOM" || !t) return;
        const last = this.rs.last;
        this.rs.last = null;
        if (!t.t.check(this.rs, this)) {
            // Something went out or went away, but not what Junie asked.
            if (last === "send") this._later(() => this._say(`Junie: That went out, but it is not what I asked. ${t.t.say}`), 1500);
            if (last === "delete") this._later(() => this._say("Junie: Not that one. Control Z brings it back."), 1500);
            return;
        }
        this.task = null;
        this.done++;
        this._chime();
        this.rIndex++;
        // Let the program's own words (Sent, Deleted) finish first.
        const lr = KC.els && KC.els.liveRegion;
        const wait = Math.min(2500, this._estMs(lr ? lr.innerText : "") * 0.6);
        this._later(() => this._roomTask(t.t.ok), wait);
    },

    isEditFocused: function() {
        const el = document.getElementById("safari-edit");
        if (el && !el.hidden && document.activeElement === el) return true;
        return this._roomFieldFocused();
    }
});
