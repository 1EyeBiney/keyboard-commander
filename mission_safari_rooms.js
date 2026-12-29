/* mission_safari_rooms.js - v0.8.0 (game v3.114.0)
 *
 * Shortcut Safari practice rooms: small pretend versions of real programs,
 * read aloud by the game, where Junie gives one job at a time and you use
 * the program's real shortcuts. Plan: docs/missions/shortcut_safari_plan.md
 * (version 5, item 2). Loaded after mission_safari.js.
 *
 * Rooms  : Level 5 Comms desk (Outlook), Level 6 Cargo manifest (Excel),
 *          Level 7 Navigation page (web, browse mode).
 * Engine : a room has make() (fresh state), key(e, st, inField) (returns
 *          nothing; calls preventDefault itself), render(st) and tasks, each
 *          { say, hint, check(st), ok }. No clock. A task is checked after
 *          every key. Slash repeats the job, Backslash gives a hint, Equals
 *          the status, but only outside a text field (in a field they type).
 * Clear  : every job done with no hints, on any pace.
 */

GAME_DATA.safari.levels.push(
    { id: "room_comms", n: 5, name: "Comms desk", detail: "an Outlook practice room", room: "comms" },
    { id: "room_cargo", n: 6, name: "Cargo manifest", detail: "an Excel practice room", room: "cargo" },
    { id: "room_nav", n: 7, name: "Navigation page", detail: "a web page practice room, in browse mode", room: "nav" }
);

GAME_DATA.safari.rooms = {
    /* ------------------------------------------------------------------
     *  Comms desk: Outlook. Mail list, reading, reply, reply all, forward,
     *  new message with To, Subject and Message fields, Delete, Control 2
     *  for the calendar and Control 1 back to mail.
     * ------------------------------------------------------------------ */
    comms: {
        name: "Comms desk",
        intro: "The Comms desk. The Captain's inbox, in Outlook. He has not opened it since the last nebula. Up and Down move through the messages, Enter reads one. I give you one job at a time.",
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
            { say: "Forward Snippy's message to Junie, so she knows the feeding times.", hint: "Find Snippy's message, then Control F forwards it. Type Junie in the To field, then Control Enter.",
              check: (st, m) => st.sent.some(x => x.mode === "forward" && x.ref === "snippy" && m._has(x.to, "junie")), ok: "Junie has it. She is laminating it now." },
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
            // v3.207.0: the first job is to find this one, so it never starts on top.
            if (inbox[0].id === "barb") inbox.push(inbox.shift());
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
    },

    /* ------------------------------------------------------------------
     *  Cargo manifest: Excel. A sheet of 8 columns (A to H) and 12 rows,
     *  with data in A1 to D6. Cells read as "C3, 42". Arrows, Home,
     *  Control arrows to the edge of the data, Control Home and End,
     *  Control G go to, typing then Enter or Tab, Delete, Control Z,
     *  Shift Space and Control Space select a row or column, Control
     *  Shift 4 dollars, Control Shift 5 percent, Control Semicolon today's
     *  date, Alt Equals AutoSum then Enter, Control Shift L filters.
     * ------------------------------------------------------------------ */
    cargo: {
        name: "Cargo manifest",
        COLS: 8, ROWS: 12,
        intro: "The cargo manifest, in Excel. The Captain calls it his spreadsheet. He has never opened it. Arrows move from cell to cell, and I read each cell as its name and what is in it. One job at a time.",
        data: [
            ["Item", "Deck", "Count", "Price"],
            ["Waffle irons", "Medbay", 1, 39.5],
            ["Oxygen tanks", "Engineering", 64, 120],
            ["Confetti cannons", "Deck 3", 12, 4.25],
            ["Noodle cannons", "Galley", 6, 18],
            ["Spare keyboards", "Bridge", 30, 22.75]
        ],
        tasks: [
            { say: "Go to the top of the sheet, cell A1.", hint: "Control Home.",
              check: st => st.r === 0 && st.c === 0, ok: "The top of the sheet." },
            { say: "Go to the last cell with data.", hint: "Control End.",
              check: st => st.r === 5 && st.c === 3, ok: "The bottom right corner of the data." },
            { say: "Go to the Count header, at the top of column C.", hint: "Left Arrow to column C, then Control Up Arrow jumps to the top of the data.",
              check: st => st.r === 0 && st.c === 2, ok: "Count." },
            { say: "Go to the count of confetti cannons.", hint: "Down Arrow from the Count header until you reach the confetti cannons row, row 4.",
              check: st => st.r === 3 && st.c === 2, ok: "Twelve. The Captain says that is not enough for a parade." },
            { say: "Change it to 40. Type 40, then Enter.", hint: "Type 4 and 0, then press Enter.",
              check: st => st.cells[3][2].v === 40, ok: "Forty confetti cannons. Snippy has concerns." },
            { say: "Select the whole Price column, column D.", hint: "Move to any cell in column D, then Control Spacebar.",
              check: st => st.selCol === 3, ok: "That is the Price column." },
            { say: "Format it as dollars.", hint: "Control Shift 4, with the column still selected.",
              check: st => [1, 2, 3, 4, 5].every(r => st.cells[r][3].f === "dollar"), ok: "Prices in dollars. The Captain still will not pay." },
            { say: "Go to cell F1 and put today's date in it. Control G goes straight to a cell.", hint: "Control G, type F1, Enter. Then Control Semicolon types today's date.",
              check: st => st.cells[0][5].date === true, ok: "Dated. Very official." },
            { say: "Put a total at the bottom of the Count column, in cell C7.", hint: "Go to C7, then Alt Equals for AutoSum, then Enter.",
              check: st => st.cells[6][2].sum === true, ok: "The total is in. Every cell is in order. I may weep." }
        ],

        make: function() {
            const cells = [];
            for (let r = 0; r < this.ROWS; r++) {
                cells.push([]);
                for (let c = 0; c < this.COLS; c++) {
                    const v = this.data[r] && this.data[r][c] !== undefined ? this.data[r][c] : "";
                    cells[r].push({ v: v });
                }
            }
            // Start in B4 (Deck 3), so the first job needs a move.
            return { cells: cells, r: 3, c: 1, selRow: null, selCol: null, edit: null, go: null, sum: null, filters: false, undo: [] };
        },

        name1: function(r, c) { return String.fromCharCode(65 + c) + (r + 1); },

        show: function(cell) {
            const v = cell.v;
            if (v === "" || v === null || v === undefined) return "blank";
            if (typeof v === "number") {
                if (cell.f === "dollar") return "$" + v.toFixed(2);
                if (cell.f === "percent") return Math.round(v * 100) + "%";
                return String(v);
            }
            return String(v);
        },

        cellText: function(st) { return `${this.name1(st.r, st.c)}, ${this.show(st.cells[st.r][st.c])}`; },

        filled: function(st, r, c) { const v = st.cells[r][c].v; return v !== "" && v !== null && v !== undefined; },

        // The edge of the data, as Control and an arrow find it in Excel.
        edge: function(st, dr, dc) {
            const inside = (r, c) => r >= 0 && c >= 0 && r < this.ROWS && c < this.COLS;
            let r = st.r, c = st.c;
            if (!inside(r + dr, c + dc)) return null;
            if (this.filled(st, r, c) && this.filled(st, r + dr, c + dc)) {
                while (inside(r + dr, c + dc) && this.filled(st, r + dr, c + dc)) { r += dr; c += dc; }
                return [r, c];
            }
            r += dr; c += dc;
            while (inside(r, c) && !this.filled(st, r, c)) {
                if (!inside(r + dr, c + dc)) return [r, c];
                r += dr; c += dc;
            }
            return [r, c];
        },

        lastCell: function(st) {
            let lr = 0, lc = 0;
            for (let r = 0; r < this.ROWS; r++) for (let c = 0; c < this.COLS; c++) if (this.filled(st, r, c)) { lr = Math.max(lr, r); lc = Math.max(lc, c); }
            return [lr, lc];
        },

        snap: function(st) { st.undo.push(JSON.stringify(st.cells)); if (st.undo.length > 30) st.undo.shift(); },

        typing: function(st) { return st.edit !== null || st.go !== null; },

        render: function(st) {
            const w = 14, pad = s => (s.length > w - 1 ? s.slice(0, w - 2) + "…" : s).padEnd(w);
            let out = "    " + [...Array(this.COLS)].map((_, c) => pad(String.fromCharCode(65 + c))).join("") + "\n";
            for (let r = 0; r < 8; r++) {
                out += String(r + 1).padStart(2) + "  " + st.cells[r].map((cell, c) => {
                    const t = this.show(cell) === "blank" ? "" : this.show(cell);
                    const here = r === st.r && c === st.c;
                    return pad((here ? "[" : "") + t + (here ? "]" : ""));
                }).join("") + "\n";
            }
            if (st.edit !== null) out += `\nEditing ${this.name1(st.r, st.c)}: ${st.edit}_`;
            if (st.go !== null) out += `\nGo to: ${st.go}_`;
            return "CARGO MANIFEST\n\n" + out;
        },

        move: function(st, m, r, c) {
            st.selRow = null; st.selCol = null;
            if (r === st.r && c === st.c) { m._soft(); }
            st.r = r; st.c = c;
            m._say(this.cellText(st));
        },

        commit: function(st, m) {
            const t = st.edit.trim();
            this.snap(st);
            const n = Number(t);
            st.cells[st.r][st.c] = { v: t !== "" && !isNaN(n) ? n : t, f: st.cells[st.r][st.c].f };
            st.edit = null;
        },

        key: function(e, st, m) {
            e.preventDefault();
            const ctrl = e.ctrlKey || e.metaKey, k = e.code;
            const printable = e.key.length === 1 && !ctrl && !e.altKey;
            // ---- Go to (Control G): type a cell name, Enter jumps.
            if (st.go !== null) {
                if (e.key === "Enter") {
                    const mm = /^([A-Ha-h])([0-9]{1,2})$/.exec(st.go.trim());
                    st.go = null;
                    const r = mm ? Number(mm[2]) - 1 : -1;
                    if (!mm || r < 0 || r >= this.ROWS) { m._say("That is not a cell on this sheet. Cells go from A1 to H12."); return; }
                    this.move(st, m, r, mm[1].toUpperCase().charCodeAt(0) - 65);
                    return;
                }
                if (e.key === "Backspace") { st.go = st.go.slice(0, -1); m._say(st.go || "Empty."); return; }
                if (printable) { st.go += e.key; return; }
                return;
            }
            // ---- AutoSum waiting for Enter.
            if (st.sum) {
                if (e.key === "Enter") {
                    this.snap(st);
                    st.cells[st.r][st.c] = { v: st.sum.total, sum: true };
                    st.sum = null;
                    m._say(`${this.name1(st.r, st.c)}, ${st.cells[st.r][st.c].v}. The total.`);
                    return;
                }
                st.sum = null;
                m._say("AutoSum cancelled.");
                return;
            }
            // ---- Typing into a cell.
            if (st.edit !== null) {
                if (e.key === "Enter" || e.key === "Tab") {
                    this.commit(st, m);
                    const r = e.key === "Enter" ? Math.min(this.ROWS - 1, st.r + (e.shiftKey ? -1 : 1)) : st.r;
                    const c = e.key === "Tab" ? Math.min(this.COLS - 1, Math.max(0, st.c + (e.shiftKey ? -1 : 1))) : st.c;
                    const was = this.cellText(st);
                    st.r = Math.max(0, r); st.c = c;
                    m._say(`${was}. Now ${this.cellText(st)}`);
                    return;
                }
                if (e.key === "Backspace") { st.edit = st.edit.slice(0, -1); return; }
                if (ctrl && k === "KeyZ") { st.edit = null; m._say(`Typing cancelled. ${this.cellText(st)}`); return; }
                if (printable) { st.edit += e.key; return; }
                if (e.key.indexOf("Arrow") === 0) { this.commit(st, m); }
                else return;
            }
            if (e.repeat && !(e.key.indexOf("Arrow") === 0)) return;
            const dirs = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
            if (dirs[e.key] && !e.shiftKey && !e.altKey) {
                const d = dirs[e.key];
                if (ctrl) { const to = this.edge(st, d[0], d[1]); if (!to) { m._soft(); m._say(this.cellText(st)); return; } this.move(st, m, to[0], to[1]); return; }
                const r = st.r + d[0], c = st.c + d[1];
                if (r < 0 || c < 0 || r >= this.ROWS || c >= this.COLS) { m._soft(); m._say(this.cellText(st)); return; }
                this.move(st, m, r, c);
                return;
            }
            if (e.key === "Home" && !e.shiftKey) { if (ctrl) this.move(st, m, 0, 0); else this.move(st, m, st.r, 0); return; }
            if (e.key === "End" && ctrl && !e.shiftKey) { const l = this.lastCell(st); this.move(st, m, l[0], l[1]); return; }
            if (k === "Space" && e.shiftKey && !ctrl) { st.selRow = st.r; st.selCol = null; m._say(`Row ${st.r + 1} selected.`); return; }
            if (k === "Space" && ctrl && !e.shiftKey) { st.selCol = st.c; st.selRow = null; m._say(`Column ${String.fromCharCode(65 + st.c)} selected.`); return; }
            if (ctrl && !e.altKey && !e.shiftKey && k === "KeyG") { st.go = ""; m._say("Go to. Type a cell name, such as B4, then Enter."); return; }
            if (ctrl && !e.altKey && !e.shiftKey && k === "KeyZ") {
                const prev = st.undo.pop();
                if (!prev) { m._say("Nothing to undo."); return; }
                st.cells = JSON.parse(prev);
                m._say(`Undone. ${this.cellText(st)}`);
                return;
            }
            if (ctrl && !e.altKey && !e.shiftKey && k === "Semicolon") {
                this.snap(st);
                const today = new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
                st.cells[st.r][st.c] = { v: today, date: true };
                m._say(`${this.name1(st.r, st.c)}, ${today}.`);
                return;
            }
            if (ctrl && e.shiftKey && (k === "Digit4" || k === "Digit5")) {
                const f = k === "Digit4" ? "dollar" : "percent";
                this.snap(st);
                const list = [];
                for (let r = 0; r < this.ROWS; r++) for (let c = 0; c < this.COLS; c++) {
                    const hit = st.selCol !== null ? c === st.selCol : st.selRow !== null ? r === st.selRow : (r === st.r && c === st.c);
                    if (hit) list.push(st.cells[r][c]);
                }
                list.forEach(cell => { if (typeof cell.v === "number") cell.f = f; });
                const where = st.selCol !== null ? `Column ${String.fromCharCode(65 + st.selCol)}` : st.selRow !== null ? `Row ${st.selRow + 1}` : this.name1(st.r, st.c);
                m._say(`${where} formatted as ${f === "dollar" ? "dollars" : "a percentage"}.${st.selCol === null && st.selRow === null ? " " + this.show(st.cells[st.r][st.c]) + "." : ""}`);
                return;
            }
            if (ctrl && e.shiftKey && k === "KeyL") { st.filters = !st.filters; m._say(st.filters ? "Filter buttons on, in the header row." : "Filter buttons off."); return; }
            if (e.altKey && !ctrl && k === "Equal") {
                // Add up the numbers above, back to the header.
                let r = st.r - 1, total = 0, top = st.r;
                while (r >= 0 && typeof st.cells[r][st.c].v === "number") { total += st.cells[r][st.c].v; top = r; r--; }
                if (top === st.r) { m._say("AutoSum needs numbers just above this cell."); return; }
                st.sum = { total: total };
                const col = String.fromCharCode(65 + st.c);
                m._say(`Sum of ${col}${top + 1} to ${col}${st.r}. Press Enter to put it in.`);
                return;
            }
            if (e.key === "Delete" && !ctrl) { this.snap(st); st.cells[st.r][st.c] = { v: "" }; m._say(`${this.name1(st.r, st.c)}, cleared.`); return; }
            if (e.key === "Enter") { this.move(st, m, Math.min(this.ROWS - 1, st.r + 1), st.c); return; }
            if (e.key === "Tab") { this.move(st, m, st.r, Math.max(0, Math.min(this.COLS - 1, st.c + (e.shiftKey ? -1 : 1)))); return; }
            if (printable && e.code !== "Space") { st.edit = e.key; st.selRow = null; st.selCol = null; return; }
            m._soft();
        }
    },

    /* ------------------------------------------------------------------
     *  Navigation page: a web page in browse mode, read line by line.
     *  Up and Down read the next line; quick keys jump by element type
     *  (with Shift, backwards), matched to the chosen screen reader:
     *  H headings, 1 to 6 heading levels, D or R landmarks, B buttons,
     *  E edit boxes, X checkboxes, R or A radio buttons, C combo boxes,
     *  F form fields, T tables, G graphics, K links (NVDA, Narrator),
     *  P paragraphs (JAWS, Narrator), N text after links. Tab and Shift Tab
     *  move through links and controls. Enter on an edit box types into it
     *  (Enter again finishes), Spacebar ticks and chooses, Enter presses.
     * ------------------------------------------------------------------ */
    nav: {
        name: "Navigation page",
        intro: "The navigation page. The Galley's web page, in browse mode, as your screen reader would show it. Down Arrow reads the next line, Up Arrow the one before. The quick keys jump. I give you one job at a time.",
        page: [
            { t: "landmark", text: "banner" },
            { t: "heading", lv: 1, text: "Galley News" },
            { t: "landmark", text: "navigation" },
            { t: "link", text: "Home" }, { t: "link", text: "Menu" }, { t: "link", text: "Recipes" }, { t: "link", text: "Complaints" },
            { t: "landmark", text: "main", id: "main" },
            { t: "heading", lv: 2, text: "Today's menu", id: "menuHead" },
            { t: "table", text: "Today's menu, table with 4 rows and 2 columns", id: "table" },
            { t: "text", text: "Row 1: Dish, Price" }, { t: "text", text: "Row 2: Alphabet soup, 3 credits" },
            { t: "text", text: "Row 3: Noodle cannon special, 5 credits" }, { t: "text", text: "Row 4: Mystery waffle, free, for a reason" },
            { t: "text", text: "End of table." },
            { t: "para", text: "The galley is open all shift. The Captain's waffles are made to order, eventually." },
            { t: "heading", lv: 2, text: "Order a meal", id: "orderHead" },
            { t: "edit", text: "Your name", id: "name" },
            { t: "combo", text: "Meal", value: "Alphabet soup" },
            { t: "checkbox", text: "Extra noodles", id: "noodles" },
            { t: "radio", text: "Pickup", group: "how" }, { t: "radio", text: "Delivery", group: "how", id: "delivery" },
            { t: "button", text: "Place order", id: "order" },
            { t: "heading", lv: 3, text: "Allergies" },
            { t: "para", text: "Our noodles may contain traces of keyboard." },
            { t: "graphic", text: "Photo of a mystery waffle" },
            { t: "heading", lv: 2, text: "Contact the galley" },
            { t: "link", text: "Email the galley" },
            { t: "landmark", text: "content information" },
            { t: "para", text: "Galley News. No refunds on mystery waffles." }
        ],
        // Quick keys for each screen reader (letter code: element type).
        keysFor: function(reader) {
            const k = { KeyH: "heading", KeyB: "button", KeyC: "combo", KeyE: "edit", KeyX: "checkbox", KeyF: "form", KeyT: "table", KeyG: "graphic", KeyN: "nonlink" };
            if (reader === "jaws") Object.assign(k, { KeyR: "landmark", KeyA: "radio", KeyP: "para" });
            else if (reader === "narrator") Object.assign(k, { KeyD: "landmark", KeyR: "radio", KeyP: "para", KeyK: "link" });
            else Object.assign(k, { KeyD: "landmark", KeyR: "radio", KeyK: "link" });
            return k;
        },
        tasks: [
            { say: "Go to the first heading on the page.", hint: "H, for heading.",
              check: st => st.page[st.i] && st.page[st.i].lv === 1, ok: "Galley News. Riveting." },
            { say: "Jump to the main landmark, where the page's own content starts.", hint: r => `${r === "jaws" ? "R" : "D"}, for landmarks. Press it until you hear main landmark.`,
              check: st => st.page[st.i] && st.page[st.i].id === "main", ok: "Main. Everything before it was the banner and the links." },
            { say: "Jump to the table, and read the first two rows of the menu.", hint: "T, for table. Then Down Arrow reads the rows.",
              check: st => st.readRows >= 2, ok: "Alphabet soup. Again." },
            { say: "Jump to the heading Order a meal. It is a level 2 heading.", hint: "2 jumps to the next level 2 heading. H also works.",
              check: st => st.page[st.i] && st.page[st.i].id === "orderHead", ok: "The order form." },
            { say: "Go to the edit box and type your name. Enter starts typing, and Enter again finishes.", hint: "E, for edit box. Enter, type your name, then Enter.",
              check: st => st.vals.name && st.vals.name.trim().length > 0 && !st.forms, ok: "Got your name. The galley will shout it." },
            { say: "Tick the checkbox for extra noodles.", hint: "X, for checkbox. Then Spacebar ticks it.",
              check: st => st.vals.noodles === true, ok: "Extra noodles. Snippy approves." },
            { say: "Choose Delivery.", hint: r => `${r === "jaws" ? "A" : "R"}, for radio button, until you hear Delivery. Then Spacebar.`,
              check: st => st.vals.how === "Delivery", ok: "Delivery. Somebody has to carry it up four decks." },
            { say: "Press the Place order button.", hint: "B, for button. Then Enter.",
              check: st => st.ordered, ok: "It will arrive eventually." },
            { say: "Go back up to the heading Today's menu.", hint: "Shift H goes to the previous heading. Shift 2 to the previous level 2 heading.",
              check: st => st.page[st.i] && st.page[st.i].id === "menuHead", ok: "Back at the menu. The navigation page is clear." }
        ],

        typing: function(st) { return st.forms; },

        make: function() {
            return { page: this.page, i: -1, vals: { how: null, noodles: false, name: "" }, forms: false, buf: "", ordered: false, readRows: 0, inTable: false };
        },

        speakEl: function(st, el) {
            if (!el) return "";
            switch (el.t) {
                case "heading": return `${el.text}, heading level ${el.lv}`;
                case "landmark": return `${el.text} landmark`;
                case "link": return `link, ${el.text}`;
                case "table": return el.text;
                case "edit": return `${el.text}, edit, ${st.vals.name ? st.vals.name : "blank"}`;
                case "combo": return `${el.text}, combo box, ${el.value}`;
                case "checkbox": return `${el.text}, checkbox, ${st.vals.noodles ? "checked" : "not checked"}`;
                case "radio": { const g = st.page.filter(x => x.group === el.group); return `${el.text}, radio button, ${st.vals.how === el.text ? "checked" : "not checked"}, ${g.indexOf(el) + 1} of ${g.length}`; }
                case "button": return `${el.text}, button`;
                case "graphic": return `graphic, ${el.text}`;
                default: return el.text;
            }
        },

        render: function(st) {
            const lines = st.page.map((el, i) => `${i === st.i ? "> " : "  "}${this.speakEl(st, el)}`);
            const from = Math.max(0, Math.min(st.page.length - 14, (st.i === -1 ? 0 : st.i) - 6));
            return `GALLEY NEWS — BROWSE MODE${st.forms ? " (TYPING IN THE EDIT BOX)" : ""}\n\n` + lines.slice(from, from + 14).join("\n") + (st.forms ? `\n\nYour name: ${st.buf}_` : "");
        },

        go: function(st, m, i) {
            st.i = i;
            const el = st.page[i];
            // Rows read after the table count for the table job.
            if (el.t === "table") st.inTable = true;
            else if (st.inTable && /^Row [234]:/.test(el.text)) st.readRows = Math.max(st.readRows, Number(el.text.charAt(4)) - 1);
            else if (el.t !== "text") st.inTable = false;
            m._say(this.speakEl(st, el));
        },

        key: function(e, st, m) {
            e.preventDefault();
            const ctrl = e.ctrlKey || e.metaKey, k = e.code, n = st.page.length;
            // ---- typing in the edit box
            if (st.forms) {
                if (e.key === "Enter") { st.forms = false; st.vals.name = st.buf; m._say(`${this.speakEl(st, st.page[st.i])}. Browse mode.`); return; }
                if (e.key === "Backspace") { st.buf = st.buf.slice(0, -1); return; }
                if (e.key.length === 1 && !ctrl && !e.altKey) { st.buf += e.key; return; }
                if (e.key === "Tab") { st.forms = false; st.vals.name = st.buf; }
                else return;
            }
            if (e.repeat && e.key.indexOf("Arrow") !== 0) return;
            const back = e.shiftKey;
            const find = (test, label) => {
                for (let s = 1; s <= n; s++) {
                    const i = st.i + (back ? -s : s);
                    if (i < 0 || i >= n) break;
                    if (test(st.page[i], i)) { this.go(st, m, i); return; }
                }
                m._soft();
                m._say(`No ${back ? "previous" : "next"} ${label}.`);
            };
            if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !ctrl && !e.altKey) {
                const i = st.i + (e.key === "ArrowDown" ? 1 : -1);
                if (i < 0 || i >= n) { m._soft(); m._say(i < 0 ? "Top of the page." : "Bottom of the page."); return; }
                this.go(st, m, i); return;
            }
            if (ctrl && (e.key === "Home" || e.key === "End")) { this.go(st, m, e.key === "Home" ? 0 : n - 1); return; }
            if (e.key === "Tab") { const f = ["link", "edit", "combo", "checkbox", "radio", "button"]; find(el => f.indexOf(el.t) !== -1, "link or control"); return; }
            if (ctrl || e.altKey) { m._soft(); return; }
            const el = st.page[st.i];
            if (e.key === "Enter") {
                if (!el) { m._say("Top of the page. Down Arrow reads the first line."); return; }
                if (el.t === "edit") { st.forms = true; st.buf = st.vals.name || ""; m._say(`${el.text}, edit. Typing. Enter finishes. On a real page, your screen reader switches to focus mode here.`); return; }
                if (el.t === "button") { st.ordered = true; m._say("Order placed. Thank you for choosing the galley."); return; }
                if (el.t === "link") { m._say(`${el.text}. This page is pretend, so the link stays here.`); return; }
                m._say(this.speakEl(st, el)); return;
            }
            if (k === "Space") {
                if (el && el.t === "checkbox") { st.vals.noodles = !st.vals.noodles; m._say(st.vals.noodles ? "checked" : "not checked"); return; }
                if (el && el.t === "radio") { st.vals.how = el.text; m._say(`${el.text}, checked`); return; }
                if (el && (el.t === "button")) { st.ordered = true; m._say("Order placed. Thank you for choosing the galley."); return; }
                m._soft(); return;
            }
            const dm = /^Digit([1-6])$/.exec(k);
            if (dm) { const lv = Number(dm[1]); find(x => x.t === "heading" && x.lv === lv, `heading at level ${lv}`); return; }
            const type = this.keysFor(m.cfg.reader)[k];
            if (type) {
                const label = { heading: "heading", button: "button", combo: "combo box", edit: "edit field", checkbox: "checkbox", form: "form field", table: "table", graphic: "graphic", nonlink: "text after links", landmark: "landmark", radio: "radio button", para: "paragraph", link: "link" }[type];
                if (type === "form") { const f = ["edit", "combo", "checkbox", "radio", "button"]; find(x => f.indexOf(x.t) !== -1, label); return; }
                if (type === "nonlink") { find((x, i) => x.t !== "link" && x.t !== "landmark" && i > 0 && st.page[i - 1].t === "link" || (x.t === "para"), label); return; }
                if (type === "para") { find(x => x.t === "para", label); return; }
                find(x => x.t === type, label);
                return;
            }
            m._soft();
        }
    }
};


/* -------------------------------------------------------------------------
 *  Ship's files (v3.108.0): File Explorer, for the Windows and general
 *  station. A pretend Documents folder, read aloud. Arrows move and select,
 *  Control and an arrow move without selecting, Control Spacebar adds one,
 *  Shift and an arrow select a run, Control A selects all, Enter opens,
 *  Backspace goes back, a letter jumps by name, Control C, X and V copy,
 *  cut and paste, Delete sends to the Recycle Bin, Control Z undoes, and
 *  F2 renames in a real edit field (Enter saves, Escape cancels).
 * ------------------------------------------------------------------------- */
GAME_DATA.safari.levels.push(
    { id: "room_files", n: 8, name: "Ship's files", detail: "a File Explorer practice room", room: "files" }
);

GAME_DATA.safari.rooms.files = {
    name: "Ship's files",
    intro: "Ship's files. The Captain's Documents folder, in File Explorer. He calls it organised. Up and Down move through the files, Enter opens a folder, Backspace goes back. I give you one job at a time.",
    KINDS: { folder: "File folder", word: "Word document", excel: "Excel sheet", text: "Text document" },
    start: [
        { id: "logs", name: "Captain's logs", kind: "folder", parent: "root" },
        { id: "parade", name: "Parade", kind: "folder", parent: "root" },
        { id: "recipes", name: "Recipes", kind: "folder", parent: "root" },
        { id: "cargo", name: "cargo manifest", kind: "excel", parent: "root" },
        { id: "speech", name: "parade speech", kind: "word", parent: "root" },
        { id: "song", name: "song lyrics", kind: "word", parent: "root" },
        { id: "untitled", name: "untitled 7", kind: "text", parent: "root" },
        { id: "log1", name: "log 1", kind: "text", parent: "logs" },
        { id: "log2", name: "log 2", kind: "text", parent: "logs" },
        { id: "log3", name: "log 3", kind: "text", parent: "logs" },
        { id: "waffles", name: "space waffles", kind: "word", parent: "recipes" }
    ],
    OPEN: {
        cargo: "The cargo manifest opens in Excel. It is the Cargo manifest room's job, so I close it again.",
        speech: "The parade speech opens in Word. It begins: I. It is all about I. I close it again.",
        song: "Amelia's song lyrics open in Word. Verse 1 of 40. I close it again, quickly.",
        untitled: "Untitled 7 opens in Notepad. It is empty. I close it again.",
        log1: "Captain's log 1: Today I was brave. I close it again.",
        log2: "Captain's log 2: Today I was braver. I close it again.",
        log3: "Captain's log 3: Junie did something. I was there. I close it again.",
        waffles: "Space waffles: step 1, find Doctor Barb's waffle iron. I close it again."
    },
    tasks: [
        { say: "Find the file parade speech.", hint: "Down Arrow until you hear parade speech. Or press P, for a name that starts with P.",
          check: (st, m) => { const x = m.room.cur(st); return !!x && x.id === "speech"; }, ok: "That's the one." },
        { say: "Rename it to: parade speech final.", hint: "F2 starts renaming, with the name selected, so typing replaces it. Type parade speech final, then Enter. On a laptop you may need the Fn key with F2.",
          check: st => st.items.some(x => x.id === "speech" && x.name.toLowerCase().replace(/\s+/g, " ").trim() === "parade speech final") && !st.renaming, ok: "Final. The Captain will change it four more times." },
        { say: "Open the folder Captain's logs.", hint: "Find Captain's logs with Up and Down, then Enter.",
          check: st => st.cwd === "logs", ok: "Three logs. All about him." },
        { say: "Select all three logs.", hint: "Control A selects everything in the folder.",
          check: st => st.cwd === "logs" && ["log1", "log2", "log3"].every(id => st.sel.indexOf(id) !== -1), ok: "All three." },
        { say: "Copy them.", hint: "Control C.",
          check: st => st.clip && st.clip.mode === "copy" && ["log1", "log2", "log3"].every(id => st.clip.ids.indexOf(id) !== -1), ok: "Copied. The originals stay here." },
        { say: "Go back to the Documents folder.", hint: "Backspace goes back to the last folder.",
          check: st => st.cwd === "root", ok: "Documents." },
        { say: "Open the Parade folder and paste the logs there. The Captain wants them read aloud at the parade.", hint: "Find Parade, Enter, then Control V.",
          check: st => st.items.filter(x => x.parent === "parade" && /^log [123]/.test(x.name)).length >= 3, ok: "Pasted. Three logs, ready for a very long parade." },
        { say: "Go back, and delete the file untitled 7. It is empty.", hint: "Backspace, find untitled 7, then Delete. It goes to the Recycle Bin.",
          check: st => st.deleted.some(x => x.id === "untitled"), ok: "In the Recycle Bin." },
        { say: "Select cargo manifest and song lyrics together, but not the file between them.", hint: "Move to cargo manifest, so it is selected. Then Control Down Arrow moves without selecting, and Control Spacebar adds song lyrics.",
          check: st => st.sel.length === 2 && st.sel.indexOf("cargo") !== -1 && st.sel.indexOf("song") !== -1, ok: "Two files, and nothing between. Ship's files are clear." }
    ],

    make: function() {
        return { items: this.start.map(x => Object.assign({}, x)), cwd: "root", focus: 0, sel: [], anchor: 0, clip: null,
            deleted: [], undo: [], renaming: null, back: [], last: null, n: 0 };
    },

    list: function(st, folder) {
        const by = (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase(), undefined, { numeric: true });
        const here = st.items.filter(x => x.parent === (folder || st.cwd));
        return here.filter(x => x.kind === "folder").sort(by).concat(here.filter(x => x.kind !== "folder").sort(by));
    },
    cur: function(st) { return this.list(st)[st.focus] || null; },
    folderName: function(st, id) { if (id === "root") return "Documents"; const f = st.items.find(x => x.id === id); return f ? f.name : "Documents"; },

    speak: function(st, x, withSel) {
        const L = this.list(st);
        if (!x) return `${this.folderName(st, st.cwd)}, empty folder.`;
        const on = st.sel.indexOf(x.id) !== -1;
        return `${x.name}, ${this.KINDS[x.kind]}${withSel ? (on ? ", selected" : ", not selected") : ""}, ${L.indexOf(x) + 1} of ${L.length}.`;
    },

    render: function(st) {
        const L = this.list(st);
        const head = `${this.folderName(st, st.cwd).toUpperCase()}${st.cwd === "root" ? "" : "  (in Documents)"}\n\n`;
        if (!L.length) return head + "  (This folder is empty.)";
        return head + L.map((x, i) => `${i === st.focus ? ">" : " "}${st.sel.indexOf(x.id) !== -1 ? "*" : " "} ${x.name}${x.kind === "folder" ? "  [folder]" : ""}`).join("\n")
            + (st.renaming ? "\n\n(Renaming: type the new name, Enter saves, Escape cancels.)" : "");
    },

    // Keys this room needs that the game normally leaves to the browser.
    wants: function(e, st) { return (e.key === "F2" && !e.ctrlKey && !e.altKey) || (e.key === "Escape" && !!st.renaming); },
    typing: function(st) { return !!st.renaming; },

    open: function(st, m, folder, focusId) {
        st.back.push(st.cwd);
        st.cwd = folder; st.sel = [];
        const L = this.list(st);
        st.focus = focusId ? Math.max(0, L.findIndex(x => x.id === focusId)) : 0;
        if (focusId) st.sel = [focusId];
        st.anchor = st.focus;
        const x = L[st.focus];
        m._say(`${this.folderName(st, folder)}. ${L.length ? `${L.length} ${L.length === 1 ? "item" : "items"}. ${this.speak(st, x, !focusId)}` : "This folder is empty."}`);
    },

    renameStart: function(st, m) {
        const x = this.cur(st);
        if (!x) { m._soft(); m._say("Nothing to rename here."); return; }
        st.renaming = x.id; st.sel = [x.id];
        const box = this.field(true);
        box.input.value = x.name;
        box.input.focus();
        try { box.input.setSelectionRange(0, x.name.length); } catch (err) { /* ok */ }
    },
    renameEnd: function(st, m, save) {
        const x = st.items.find(i => i.id === st.renaming);
        const box = this.field(false);
        const v = box ? box.input.value.replace(/\s+/g, " ").trim() : "";
        st.renaming = null;
        if (box) box.input.value = "";
        if (KC.els && KC.els.inputTrap) KC.els.inputTrap.focus();
        if (!x) return;
        if (!save || v === x.name) { m._say(`${save ? "Name unchanged" : "Rename cancelled"}. ${this.speak(st, x)}`); return; }
        if (!v) { m._soft(); m._say(`A file needs a name. Rename cancelled. ${this.speak(st, x)}`); return; }
        if (/[\\/:*?"<>|]/.test(v)) { m._soft(); m._say(`A file name can't contain any of these characters: backslash, slash, colon, star, question mark, quote, less than, greater than or bar. Rename cancelled.`); return; }
        if (this.list(st).some(i => i !== x && i.name.toLowerCase() === v.toLowerCase())) { m._soft(); m._say(`There is already a file with that name here. Rename cancelled.`); return; }
        st.undo.push({ t: "rename", id: x.id, name: x.name });
        x.name = v;
        const L = this.list(st); st.focus = L.indexOf(x); st.anchor = st.focus;
        m._say(`Renamed. ${this.speak(st, x)}`);
    },

    // The rename field: one real edit field, so the screen reader reads it as you type.
    field: function(show) {
        let box = document.getElementById("safari-rename");
        if (!box && !show) return null;
        if (!box) {
            box = document.createElement("div");
            box.id = "safari-rename";
            const l = document.createElement("label");
            l.textContent = "Rename";
            const el = document.createElement("input");
            el.id = "safari-rename-input";
            el.setAttribute("autocomplete", "off");
            el.setAttribute("spellcheck", "false");
            l.appendChild(el); box.appendChild(l);
            (document.getElementById("game-terminal") || document.body).appendChild(box);
        }
        box.hidden = !show;
        return { box: box, input: document.getElementById("safari-rename-input") };
    },

    key: function(e, st, m, inField) {
        const ctrl = e.ctrlKey || e.metaKey, k = e.code;
        if (st.renaming) {
            if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); this.renameEnd(st, m, true); return; }
            if (e.key === "Escape") { e.preventDefault(); this.renameEnd(st, m, false); return; }
            if (!inField) { e.preventDefault(); const b = this.field(true); b.input.focus(); }
            return;   // typing is native in the field
        }
        e.preventDefault();
        const L = this.list(st), n = L.length;
        const x = L[st.focus];
        const moveTo = (i, mode) => {
            if (!n) { m._say(`${this.folderName(st, st.cwd)}, empty folder.`); return; }
            i = Math.max(0, Math.min(n - 1, i));
            const edge = i === st.focus && (e.key !== "Home" && e.key !== "End");
            st.focus = i;
            if (mode === "move") { st.sel = [L[i].id]; st.anchor = i; }
            else if (mode === "range") { const a = Math.min(st.anchor, i), b = Math.max(st.anchor, i); st.sel = L.slice(a, b + 1).map(y => y.id); }
            if (edge) m._soft();
            m._say(mode === "range" ? `${L[i].name}, ${st.sel.length} ${st.sel.length === 1 ? "item" : "items"} selected.` : this.speak(st, L[i], mode === "focus"));
        };
        if (e.key === "F2") { if (!e.repeat) this.renameStart(st, m); return; }
        if (e.repeat && e.key.indexOf("Arrow") !== 0) return;
        const vert = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
        if (vert && !e.altKey) { moveTo(st.focus + vert, e.shiftKey ? "range" : ctrl ? "focus" : "move"); return; }
        if (e.key === "ArrowUp" && e.altKey) { this.goBack(st, m, true); return; }
        if ((e.key === "Home" || e.key === "End") && !e.altKey) { moveTo(e.key === "Home" ? 0 : n - 1, e.shiftKey ? "range" : (ctrl && !e.shiftKey) ? "focus" : "move"); return; }
        if (ctrl && k === "Space") {
            if (!x) { m._soft(); return; }
            const i = st.sel.indexOf(x.id);
            if (i === -1) st.sel.push(x.id); else st.sel.splice(i, 1);
            st.anchor = st.focus;
            m._say(`${x.name}, ${i === -1 ? "selected" : "not selected"}. ${st.sel.length} ${st.sel.length === 1 ? "item" : "items"} selected.`);
            return;
        }
        if (k === "Space" && !ctrl && !e.altKey) {
            if (!x) { m._soft(); return; }
            if (st.sel.indexOf(x.id) === -1) st.sel.push(x.id);
            st.anchor = st.focus;
            m._say(`${x.name}, selected.`); return;
        }
        if (ctrl && k === "KeyA") { st.sel = L.map(y => y.id); m._say(n ? `${n} ${n === 1 ? "item" : "items"} selected.` : "This folder is empty."); return; }
        if (e.key === "Enter" && !ctrl && !e.altKey) {
            if (!x) { m._soft(); return; }
            if (x.kind === "folder") { this.open(st, m, x.id); return; }
            m._say(this.OPEN[x.id] || `${x.name} opens. I close it again.`); return;
        }
        if (e.key === "Backspace" || (e.altKey && e.key === "ArrowLeft")) { this.goBack(st, m, e.key !== "Backspace"); return; }
        if (ctrl && (k === "KeyC" || k === "KeyX")) {
            if (!st.sel.length) { m._soft(); m._say("Nothing is selected. Spacebar selects the file you are on."); return; }
            st.clip = { mode: k === "KeyC" ? "copy" : "cut", ids: st.sel.slice() };
            m._say(`${k === "KeyC" ? "Copied" : "Cut"}: ${st.sel.length} ${st.sel.length === 1 ? "item" : "items"}.`); return;
        }
        if (ctrl && k === "KeyV") { this.paste(st, m); return; }
        if (e.key === "Delete") {
            if (!st.sel.length) { m._soft(); m._say("Nothing is selected."); return; }
            const gone = st.items.filter(y => st.sel.indexOf(y.id) !== -1);
            st.items = st.items.filter(y => st.sel.indexOf(y.id) === -1);
            gone.forEach(y => st.deleted.push(y));
            st.undo.push({ t: "delete", list: gone });
            st.sel = []; st.last = "delete";
            const L2 = this.list(st); st.focus = Math.min(st.focus, Math.max(0, L2.length - 1));
            if (L2[st.focus]) st.sel = [L2[st.focus].id];
            m._say(`${gone.length === 1 ? gone[0].name : gone.length + " items"} moved to the Recycle Bin. ${L2.length ? this.speak(st, L2[st.focus]) : "This folder is empty."}`); return;
        }
        if (ctrl && k === "KeyZ") { this.undoOne(st, m); return; }
        if (!ctrl && !e.altKey && /^Key[A-Z]$|^Digit[0-9]$/.test(k)) {
            // Type a letter to jump to the next name that starts with it.
            const ch = e.key.toLowerCase();
            for (let s = 1; s <= n; s++) { const i = (st.focus + s) % n; if (L[i].name.toLowerCase().indexOf(ch) === 0) { moveTo(i, "move"); return; } }
            m._soft(); return;
        }
        if (e.key === "Tab") { m._say("In File Explorer, Tab moves between the address bar, the folder tree and the file list. Here we stay in the file list."); return; }
        m._soft();
    },

    goBack: function(st, m, up) {
        if (st.cwd === "root") { m._soft(); m._say(up ? "Documents is the top folder here." : "Already in Documents, the top folder here."); return; }
        const from = st.cwd, parent = (st.items.find(y => y.id === from) || {}).parent || "root";
        st.cwd = parent; st.sel = [];
        const L = this.list(st);
        st.focus = Math.max(0, L.findIndex(y => y.id === from)); st.anchor = st.focus;
        if (L[st.focus]) st.sel = [L[st.focus].id];
        m._say(`${this.folderName(st, parent)}. ${L.length ? this.speak(st, L[st.focus]) : ""}`);
    },

    paste: function(st, m) {
        if (!st.clip || !st.clip.ids.length) { m._soft(); m._say("Nothing to paste. Copy or cut first."); return; }
        const src = st.items.filter(y => st.clip.ids.indexOf(y.id) !== -1);
        if (!src.length) { m._soft(); m._say("Those files are gone."); return; }
        if (src.some(y => y.id === st.cwd)) { m._soft(); m._say("A folder can't go inside itself."); return; }
        const made = [];
        if (st.clip.mode === "cut") {
            src.forEach(y => { made.push({ id: y.id, parent: y.parent }); y.parent = st.cwd; });
            st.undo.push({ t: "move", list: made });
            st.clip = null;
        } else {
            src.forEach(y => {
                let name = y.name;
                const taken = nm => this.list(st).some(z => z.name.toLowerCase() === nm.toLowerCase());
                if (taken(name)) { name = `${y.name} - Copy`; let c = 2; while (taken(name)) name = `${y.name} - Copy (${c++})`; }
                const nw = Object.assign({}, y, { id: `${y.id}_c${++st.n}`, name: name, parent: st.cwd });
                st.items.push(nw); made.push(nw.id);
                st.items.filter(z => z.parent === y.id).forEach(z => st.items.push(Object.assign({}, z, { id: `${z.id}_c${++st.n}`, parent: nw.id })));
            });
            st.undo.push({ t: "copy", ids: made });
        }
        const L = this.list(st);
        const ids = st.clip ? made : made.map(y => y.id);
        st.sel = ids.slice();
        st.focus = Math.max(0, L.findIndex(y => y.id === ids[0])); st.anchor = st.focus;
        m._say(`Pasted ${src.length} ${src.length === 1 ? "item" : "items"} into ${this.folderName(st, st.cwd)}.`);
    },

    undoOne: function(st, m) {
        const u = st.undo.pop();
        if (!u) { m._soft(); m._say("Nothing to undo."); return; }
        if (u.t === "delete") { u.list.forEach(y => { st.items.push(y); st.deleted = st.deleted.filter(z => z !== y); }); m._say(`Undo delete. ${u.list.length === 1 ? u.list[0].name : u.list.length + " items"} back.`); }
        else if (u.t === "rename") { const y = st.items.find(z => z.id === u.id); if (y) y.name = u.name; m._say(`Undo rename. ${u.name}.`); }
        else if (u.t === "move") { u.list.forEach(r => { const y = st.items.find(z => z.id === r.id); if (y) y.parent = r.parent; }); m._say("Undo move."); }
        else if (u.t === "copy") { st.items = st.items.filter(z => u.ids.indexOf(z.id) === -1 && u.ids.indexOf(z.parent) === -1); m._say("Undo copy. The copies are gone."); }
        const L = this.list(st); st.focus = Math.min(st.focus, Math.max(0, L.length - 1)); st.sel = st.sel.filter(id => L.some(y => y.id === id));
    }
};


/* -------------------------------------------------------------------------
 *  Browser bay (v3.109.0): the browser's own commands, for the Web Browsing
 *  station. A pretend browser with an address bar and a find bar (real edit
 *  fields), bookmarks, the bookmarks bar, history and downloads. Control L
 *  (or F6) goes to the address bar, Control E searches from it, Control F
 *  finds on the page, Control D bookmarks, Control Shift B shows the
 *  bookmarks bar, Control H history, Control J downloads, F5 reloads.
 *  History and downloads open in a tab in a real browser and Control W
 *  closes it; the game can't hear Control W, so here Escape closes them.
 * ------------------------------------------------------------------------- */
GAME_DATA.safari.levels.push(
    { id: "room_browser", n: 9, name: "Browser bay", detail: "a web browser practice room", room: "browser" }
);

GAME_DATA.safari.rooms.browser = {
    name: "Browser bay",
    intro: "Browser bay. The ship's web browser, open on the Bridge home page. The page reads line by line with Up and Down. I give you one job at a time.",
    SITES: {
        home: { url: "bridge.ship", title: "Bridge home page", lines: ["Bridge home page, heading level 1", "Welcome aboard. The Captain is on a break.", "Today: a parade on Deck 3, at noon."] },
        galley: { url: "galley.ship", title: "The Galley", lines: ["The Galley, heading level 1", "Today's menu: space noodles, or noodles from space.", "Extra noodles cost nothing. Noodles are free on this ship.", "Order a meal from the galley desk."] },
        weather: { url: "weather.space", title: "Space weather", lines: ["Space weather, heading level 1", "Solar wind: light. Bring a scarf.", "Meteor showers after the parade. The Captain has asked them to wait."] },
        news: { url: "news.fleet", title: "Fleet news", lines: ["Fleet news, heading level 1", "Waffle iron still missing. Doctor Barb offers a reward.", "The Incinerator is on a diet."] }
    },
    HISTORY: [ { page: "news", when: "Today" }, { page: "weather", when: "Today" }, { page: "galley", when: "Yesterday" } ],
    DOWNLOADS: [ { id: "song", name: "Amelia's song, verse 40, mp3" }, { id: "map", name: "parade map, pdf" }, { id: "menu", name: "galley menu, pdf" } ],
    tasks: [
        { say: "Go to the address bar.", hint: "Control L. F6 and Alt D work too in a real browser.",
          check: st => st.focus === "address", ok: "The address bar." },
        { say: "Type galley dot ship, and press Enter.", hint: "Type galley, a period, then ship. Then Enter.",
          check: st => st.page === "galley", ok: "The Galley. It smells of noodles, even through the screen." },
        { say: "Bookmark this page.", hint: "Control D.",
          check: st => st.marks.indexOf("galley") !== -1, ok: "Bookmarked. Noodles, forever." },
        { say: "Show the bookmarks bar.", hint: "Control Shift B shows or hides it.",
          check: st => st.bar, ok: "There it is, under the address bar." },
        { say: "Find the word free on this page.", hint: "Control F opens the find bar. Type free, then Enter.",
          check: (st, m) => st.found && m._has(st.found, "free"), ok: "Noodles are free. The Captain will be furious." },
        { say: "Search the web for waffle irons, from the address bar.", hint: "Control E puts you in the address bar, ready to search. Type waffle irons, then Enter.",
          check: (st, m) => st.page === "search" && m._has(st.query, "waffle irons"), ok: "Search results. None of them are Doctor Barb's." },
        { say: "Open your history, and go back to the Space weather page.", hint: "Control H opens the history. Up and Down to Space weather, then Enter.",
          check: st => st.page === "weather" && st.via === "history", ok: "Space weather. Bring a scarf." },
        { say: "Open your downloads, and find the parade map.", hint: "Control J opens the downloads. Down Arrow to parade map.",
          check: st => st.view === "downloads" && st.dl[st.dlSel] && st.dl[st.dlSel].id === "map", ok: "The parade map. It is a circle." },
        { say: "Close the downloads, then reload the page.", hint: "Escape closes the downloads here. In a real browser they open in a tab, and Control W closes it. Then F5 reloads.",
          check: st => st.view === "page" && st.reloads > 0, ok: "Reloaded. The solar wind is still light. Browser bay is clear." }
    ],

    make: function() {
        return { page: "home", view: "page", focus: "page", line: -1, marks: [], bar: false, found: "", query: "", via: "",
            hist: this.HISTORY.slice(), hSel: -1, dl: this.DOWNLOADS.slice(), dlSel: -1, reloads: 0, findAt: 0, last: null };
    },
    title: function(st) { return st.page === "search" ? `Search results for ${st.query}` : this.SITES[st.page].title; },
    lines: function(st) { return st.page === "search" ? [`Search results for ${st.query}, heading level 1`, `About 4 results. A waffle iron, slightly used. A waffle iron, very used. Doctor Barb's lost waffle iron, not found.`] : this.SITES[st.page].lines; },
    url: function(st) { return st.page === "search" ? `search.ship, ${st.query}` : this.SITES[st.page].url; },

    render: function(st) {
        const bar = st.bar ? "\n[Bookmarks bar: " + (st.marks.length ? st.marks.map(id => this.SITES[id].title).join(" | ") : "empty") + "]" : "";
        const head = `ADDRESS: ${this.url(st)}${bar}\n\n`;
        if (st.view === "history") return head + "HISTORY\n\n" + st.hist.map((h, i) => `${i === st.hSel ? "> " : "  "}${h.when}: ${this.SITES[h.page].title}`).join("\n");
        if (st.view === "downloads") return head + "DOWNLOADS\n\n" + st.dl.map((d, i) => `${i === st.dlSel ? "> " : "  "}${d.name}`).join("\n");
        return head + this.title(st).toUpperCase() + "\n\n" + this.lines(st).map((l, i) => `${i === st.line ? "> " : "  "}${l}`).join("\n");
    },

    wants: function(e, st) {
        if ((e.key === "F5" || e.key === "F6") && !e.ctrlKey && !e.altKey) return true;
        return e.key === "Escape" && (st.view !== "page" || st.focus !== "page");
    },
    typing: function(st) { return st.focus !== "page"; },

    load: function(st, m, page, via) {
        st.page = page; st.view = "page"; st.focus = "page"; st.line = -1; st.via = via || ""; st.found = "";
        m._oneField(false);
        m._say(`${this.title(st)}. ${this.lines(st)[1] || ""}`);
    },
    go: function(st, m, text) {
        const t = String(text || "").toLowerCase().replace(/\s+dot\s+/g, ".").replace(/\s+/g, " ").trim();
        if (!t) { m._soft(); return; }
        // Lenient: galley.ship, galley dot ship, www.galley.ship/ and galley ship all go there.
        const bare = x => x.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/[^a-z0-9]/g, "");
        const hit = Object.keys(this.SITES).find(id => bare(t) === bare(this.SITES[id].url));
        if (hit) { this.load(st, m, hit); return; }
        st.query = String(text).replace(/\s+/g, " ").trim();
        this.load(st, m, "search");
    },
    address: function(st, m, search) {
        st.view = "page"; st.focus = "address"; st.search = !!search;
        m._oneField(true, "Address and search bar", search ? "" : this.url(st), !search);
        if (search) m._say("Address and search bar. Type your search, then Enter.");
    },
    find: function(st, m) {
        st.view = "page"; st.focus = "find"; st.findAt = 0;
        m._oneField(true, "Find on page", st.found || "", true);
    },
    doFind: function(st, m, text) {
        const w = String(text || "").trim().toLowerCase();
        if (!w) { m._soft(); return; }
        const hits = this.lines(st).map((l, i) => l.toLowerCase().indexOf(w) !== -1 ? i : -1).filter(i => i !== -1);
        if (!hits.length) { st.found = ""; m._soft(); m._say(`No results for ${text}.`); return; }
        st.findAt = st.found === text ? (st.findAt + 1) % hits.length : 0;
        st.found = text; st.line = hits[st.findAt];
        m._say(`${st.findAt + 1} of ${hits.length}. ${this.lines(st)[st.line]}`);
    },

    key: function(e, st, m, inField) {
        const ctrl = e.ctrlKey || e.metaKey, k = e.code;
        // Browser commands work from anywhere, even in a field.
        const cmd = (ctrl && !e.altKey) ? (e.shiftKey ? { KeyB: "bar" } : { KeyL: "address", KeyE: "search", KeyF: "find", KeyD: "mark", KeyH: "history", KeyJ: "downloads" })[k] : null;
        const fkey = !ctrl && !e.altKey && (e.key === "F5" || e.key === "F6") ? e.key : null;
        if (st.focus !== "page" && !cmd && !fkey) {
            if (e.key === "Enter") {
                e.preventDefault();
                const v = m._oneFieldValue();
                if (st.focus === "address") this.go(st, m, v); else this.doFind(st, m, v);
                return;
            }
            if (e.key === "Escape" || e.key === "Tab") {
                e.preventDefault();
                const was = st.focus; st.focus = "page"; m._oneField(false);
                m._say(was === "find" ? `Find bar closed. ${this.title(st)}.` : `${this.title(st)}, page.`);
                return;
            }
            if (!inField) { e.preventDefault(); m._oneField(true); }
            return;   // typing is native in the field
        }
        e.preventDefault();
        if (e.repeat && e.key.indexOf("Arrow") !== 0) return;
        if (cmd === "address" || fkey === "F6") { this.address(st, m, false); return; }
        if (cmd === "search") { this.address(st, m, true); return; }
        if (cmd === "find") { if (st.view !== "page") { m._say("Find works on a web page. Escape goes back to it here."); return; } this.find(st, m); return; }
        if (cmd === "mark") {
            if (st.page === "search" || st.view !== "page") { m._say("Nothing to bookmark here. Go to a page first."); return; }
            if (st.marks.indexOf(st.page) !== -1) { m._say(`${this.title(st)} is already bookmarked.`); return; }
            st.marks.push(st.page); m._say(`Bookmark added: ${this.title(st)}.`); return;
        }
        if (cmd === "bar") { st.bar = !st.bar; m._say(st.bar ? `Bookmarks bar shown. ${st.marks.length ? st.marks.map(id => this.SITES[id].title).join(", ") : "No bookmarks yet"}.` : "Bookmarks bar hidden."); return; }
        if (cmd === "history") { st.view = "history"; st.focus = "page"; m._oneField(false); st.hSel = -1; m._say(`History. ${st.hist.length} pages. Up and Down move, Enter opens one.`); return; }
        if (cmd === "downloads") { st.view = "downloads"; st.focus = "page"; m._oneField(false); st.dlSel = -1; m._say(`Downloads. ${st.dl.length} files. Up and Down move through them.`); return; }
        if (fkey === "F5") {
            if (st.view !== "page") { m._say("Reload works on a web page. Escape goes back to it here."); return; }
            st.reloads++; st.line = -1; m._say(`Reloaded. ${this.title(st)}.`); return;
        }
        if (e.key === "Escape") { st.view = "page"; m._say(`${this.title(st)}.`); return; }
        const vert = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
        if (st.view === "history" || st.view === "downloads") {
            const list = st.view === "history" ? st.hist : st.dl, key = st.view === "history" ? "hSel" : "dlSel";
            if (vert) {
                st[key] = st[key] === -1 ? (vert > 0 ? 0 : list.length - 1) : Math.max(0, Math.min(list.length - 1, st[key] + vert));
                const x = list[st[key]];
                m._say(`${st.view === "history" ? `${this.SITES[x.page].title}, ${this.SITES[x.page].url}, ${x.when}` : x.name}, ${st[key] + 1} of ${list.length}.`); return;
            }
            if (e.key === "Enter" && st[key] !== -1) {
                if (st.view === "history") { this.load(st, m, st.hist[st.hSel].page, "history"); return; }
                m._say(`${st.dl[st.dlSel].name} opens. I close it again.`); return;
            }
            m._soft(); return;
        }
        if (vert && !ctrl) {
            const L = this.lines(st), i = st.line + vert;
            if (i < 0 || i >= L.length) { m._soft(); m._say(i < 0 ? "Top of the page." : "Bottom of the page."); return; }
            st.line = i; m._say(L[i]); return;
        }
        if (e.key === "Tab") { m._say("On a real page Tab moves through the links. This page has none. Control L goes to the address bar."); return; }
        m._soft();
    }
};


/* -------------------------------------------------------------------------
 *  Speech writer (v3.110.0): Word, for the Office station (Microsoft).
 *  The Captain's parade speech in a real multi-line edit field, so moving
 *  and selecting are your screen reader's own. The game keeps the Word
 *  formatting: Control Alt 1, 2 and 3 headings, Control E, L, R and J
 *  alignment, Control B and I on the selected words, Control Shift L a
 *  bulleted list, Control Enter a new page, Control Shift E track changes,
 *  Control S save, Control Z undoes formatting as well as typing.
 * ------------------------------------------------------------------------- */
GAME_DATA.safari.levels.push(
    { id: "room_word", n: 10, name: "Speech writer", detail: "a Word practice room", room: "word" }
);

GAME_DATA.safari.rooms.word = {
    name: "Speech writer",
    intro: "Speech writer. The Captain's parade speech, in Word. He wrote it himself, which explains a lot. It is five lines. Your screen reader reads it as you move. I give you one job at a time.",
    TEXT: ["Parade speech", "By the Captain", "Crew of the ship, today we celebrate me.", "I have been brave. I have been braver.", "Thank you, and you are welcome."],
    LABEL: "Parade speech, Word document",
    HEAD: "PARADE SPEECH.DOCX",
    STYLE: { normal: "normal", h1: "heading 1", h2: "heading 2", h3: "heading 3" },
    // Which keys do what; Google Docs swaps these.
    alignKey: (e, ctrl) => ctrl && !e.altKey && !e.shiftKey ? { KeyE: "center", KeyL: "left", KeyR: "right", KeyJ: "justify" }[e.code] : null,
    bulletKey: (e, ctrl) => ctrl && e.shiftKey && !e.altKey && e.code === "KeyL",
    trackKey: (e, ctrl) => ctrl && e.shiftKey && !e.altKey && e.code === "KeyE",
    countKey: () => false,
    ALIGN: { left: "left aligned", center: "centered", right: "right aligned", justify: "justified" },
    tasks: [
        { say: "The first line, Parade speech, should be a heading level 1.", hint: "On the first line, Control Alt 1.",
          check: (st, m) => m.room.attr(st, "parade speech").style === "h1", ok: "Heading 1. The Captain will want it bigger." },
        { say: "Center it.", hint: "Control E.",
          check: (st, m) => m.room.attr(st, "parade speech").align === "center", ok: "Centered." },
        { say: "Make the next line, By the Captain, a heading level 2.", hint: "Down Arrow to By the Captain, then Control Alt 2.",
          check: (st, m) => m.room.attr(st, "by the captain").style === "h2", ok: "Heading 2." },
        { say: "Make the word brave bold. Select just that word first, on the line I have been brave.", hint: "Go to the line I have been brave. Control Right Arrow three times, to brave, then Control Shift Right Arrow selects it. Then Control B.",
          check: (st, m) => st.bold.indexOf("brave") !== -1, ok: "Bold, and brave." },
        { say: "Make the word me italic. It is at the end of the line Crew of the ship.", hint: "Go to that line, then End. Control Shift Left Arrow selects backwards a word at a time. Select me, then Control I. The period can come too.",
          check: st => st.italic.indexOf("me") !== -1, ok: "Italic. The Captain will read it louder." },
        { say: "Turn the last three lines into a bulleted list.", hint: "Go to the start of Crew of the ship. Control Shift End selects to the end of the document. Then Control Shift L.",
          check: (st, m) => ["crew of the ship", "i have been brave", "thank you"].every(t => m.room.attr(st, t).bullet), ok: "Three bullets. Very official." },
        { say: "Go to the end of the document, and start a new page.", hint: "Control End, then Control Enter.",
          check: (st, m) => { const i = m.room.find(st, "thank you"); return i !== -1 && st.para.some((p, j) => j > i && p.page); }, ok: "Page 2." },
        { say: "On the new page, type: Encore.", hint: "Your cursor is already on the new page. Type Encore.",
          check: (st, m) => { const L = m.room.lines(st), j = st.para.findIndex(p => p.page); return j !== -1 && L.slice(j).some(t => /encore/i.test(t)); }, ok: "Encore. Amelia will take that as an invitation." },
        { say: "Turn on track changes, so the Captain can see what you did.", hint: "Control Shift E.",
          check: st => st.track, ok: "Track changes on. He will see everything. The speech writer is clear." }
    ],

    make: function() {
        const st = { para: this.TEXT.map(() => ({ style: "normal", align: "left", bullet: false, page: false })), bold: [], italic: [], track: false,
            undo: [], saved: false, last: null };
        const el = this.doc(true);
        el.setAttribute("aria-label", this.LABEL);
        el.value = this.TEXT.join("\n");
        st.prev = el.value;
        el.setSelectionRange(0, 0);
        setTimeout(() => { if (!el.hidden) el.focus(); }, 0);
        return st;
    },

    // The document: a real textarea, separate from the Captain's Orders one.
    doc: function(show) {
        let el = document.getElementById("safari-doc");
        if (!el && !show) return null;
        if (!el) {
            el = document.createElement("textarea");
            el.id = "safari-doc";
            el.setAttribute("aria-label", "Parade speech, Word document");
            el.setAttribute("autocomplete", "off");
            el.setAttribute("spellcheck", "false");
            el.setAttribute("rows", "7");
            el.setAttribute("wrap", "off");
            (document.getElementById("game-terminal") || document.body).appendChild(el);
            el.addEventListener("input", () => { const m = KC.mission.safari; if (m.room && m.room.sync && m.rs && m.state === "ROOM") { m.room.sync(m.rs); m._roomCheckSoon(); m._render(); } });
        }
        if (show) el.hidden = false;
        return el;
    },

    lines: function(st) { const el = this.doc(false); return el ? el.value.split("\n") : this.TEXT.slice(); },
    find: function(st, text) { return this.lines(st).findIndex(t => t.toLowerCase().indexOf(text) !== -1); },
    attr: function(st, text) { const i = this.find(st, text); return (i !== -1 && st.para[i]) || {}; },
    words: s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(),
    lineAt: function(el, pos) { return el.value.slice(0, pos).split("\n").length - 1; },

    // Keep one set of paragraph settings per line when typing adds or removes lines.
    sync: function(st) {
        const el = this.doc(false); if (!el) return;
        const n = el.value.split("\n").length;
        while (st.para.length < n) st.para.push({ style: "normal", align: "left", bullet: false, page: false });
        if (st.para.length > n) st.para.length = n;
        if (el.value !== st.prev) { st.undo.push({ t: "text" }); st.prev = el.value; }
    },

    render: function(st) {
        const L = this.lines(st);
        const mark = t => { let out = t; st.bold.forEach(w => { out = out.replace(new RegExp(`\\b(${w})\\b`, "i"), "**$1**"); }); st.italic.forEach(w => { out = out.replace(new RegExp(`\\b(${w})\\b`, "i"), "_$1_"); }); return out; };
        return `${this.HEAD}${st.track ? "  (Track changes on)" : ""}\n\n` + L.map((t, i) => {
            const p = st.para[i] || {};
            const tags = [p.style !== "normal" ? this.STYLE[p.style] : "", p.align !== "left" ? this.ALIGN[p.align] : ""].filter(Boolean).join(", ");
            return `${p.page ? "----- page break -----\n" : ""}${p.bullet ? "• " : ""}${mark(t)}${tags ? `   [${tags}]` : ""}`;
        }).join("\n");
    },

    typing: function() { return false; },   // Slash, Backslash and Equals stay the host's keys here

    selLines: function(el) {
        const a = this.lineAt(el, el.selectionStart);
        let b = this.lineAt(el, el.selectionEnd);
        // A selection that ends at the very start of a line doesn't include that line.
        if (b > a && el.value[el.selectionEnd - 1] === "\n") b--;
        const out = []; for (let i = a; i <= b; i++) out.push(i); return out;
    },

    fmt: function(st, m, list, key, value, toggle) {
        const before = list.map(i => ({ i: i, v: Object.assign({}, st.para[i]) }));
        const on = toggle ? st.para[list[0]][key] !== value : true;
        list.forEach(i => { st.para[i][key] = on ? value : (key === "align" ? "left" : key === "style" ? "normal" : false); });
        st.undo.push({ t: "para", before: before });
        return on;
    },

    key: function(e, st, m) {
        const el = this.doc(true);
        if (document.activeElement !== el) { el.focus(); }
        const ctrl = e.ctrlKey || e.metaKey, k = e.code;
        const ss = el.selectionStart, se = el.selectionEnd, cur = this.lineAt(el, ss);
        const pre = () => { e.preventDefault(); };
        // ---- paragraph settings
        const head = ctrl && e.altKey && /^Digit[123]$/.test(k) ? "h" + k.slice(5) : null;
        if (head) { pre(); this.fmt(st, m, this.selLines(el), "style", head, false); m._say(this.STYLE[head]); return; }
        const a = this.alignKey(e, ctrl);
        if (a) {
            pre();
            const on = this.fmt(st, m, this.selLines(el), "align", a, a !== "left");
            m._say(on ? this.ALIGN[a] : this.ALIGN.left); return;
        }
        if (this.countKey(e, ctrl)) { pre(); st.counted = true; const n = el.value.split(/\s+/).filter(Boolean).length; m._say(`Word count: ${n} words, ${el.value.split("\n").length} lines.`); return; }
        if (this.bulletKey(e, ctrl)) { pre(); const on = this.fmt(st, m, this.selLines(el), "bullet", true, true); m._say(on ? "Bulleted list" : "Bulleted list off"); return; }
        if (this.trackKey(e, ctrl)) { pre(); st.track = !st.track; st.undo.push({ t: "track" }); m._say(st.track ? "Track changes on" : "Track changes off"); return; }
        // ---- character formatting on the selected words
        if (ctrl && !e.altKey && !e.shiftKey && (k === "KeyB" || k === "KeyI")) {
            pre();
            const name = k === "KeyB" ? "bold" : "italic", w = this.words(el.value.slice(ss, se));
            if (!w) { m._say(`${name === "bold" ? "Bold" : "Italic"} on. Nothing is selected, so only new typing would be ${name}. Select the words first.`); return; }
            const list = st[name], i = list.indexOf(w);
            if (i === -1) list.push(w); else list.splice(i, 1);
            st.undo.push({ t: "char", name: name, w: w, added: i === -1 });
            m._say(`${name === "bold" ? "Bold" : "Italic"} ${i === -1 ? "on" : "off"}`); return;
        }
        if (ctrl && !e.altKey && !e.shiftKey && k === "KeyS") { pre(); st.saved = true; m._say("Saved."); return; }
        if (ctrl && !e.altKey && !e.shiftKey && k === "KeyZ") {
            const u = st.undo[st.undo.length - 1];
            if (u && u.t !== "text") {
                pre(); st.undo.pop();
                if (u.t === "para") { u.before.forEach(b => { if (st.para[b.i]) st.para[b.i] = b.v; }); m._say("Undo formatting."); }
                else if (u.t === "char") { const list = st[u.name], i = list.indexOf(u.w); if (u.added && i !== -1) list.splice(i, 1); else if (!u.added) list.push(u.w); m._say(`Undo ${u.name}.`); }
                else if (u.t === "track") { st.track = !st.track; m._say(`Undo. Track changes ${st.track ? "on" : "off"}.`); }
                else if (u.t === "page") { const j = u.i; st.para.splice(j, 1); el.value = el.value.slice(0, u.pos) + el.value.slice(u.pos + 1); el.setSelectionRange(u.pos, u.pos); st.prev = el.value; m._say("Undo page break."); }
                return;
            }
            if (u && u.t === "text") st.undo.pop();
            return;   // the edit field undoes the typing itself
        }
        // ---- new lines and pages keep each line's settings in step
        if (e.key === "Enter" && !e.altKey) {
            pre();
            const p = st.para[cur] || {};
            el.setRangeText("\n", ss, se, "end");
            const nw = { style: /^h/.test(p.style) ? "normal" : p.style, align: p.align, bullet: p.bullet, page: !!ctrl };
            st.para.splice(cur + 1, 0, nw);
            st.prev = el.value;
            if (ctrl) { st.undo.push({ t: "page", i: cur + 1, pos: ss }); m._say(`Page ${st.para.filter((x, j) => x.page && j <= cur + 1).length + 1}.`); }
            else st.undo.push({ t: "text" });
            m._roomCheckSoon();
            return;
        }
        if (e.key === "Backspace" && !ctrl && ss === se && ss > 0 && el.value[ss - 1] === "\n") {
            pre();
            el.setRangeText("", ss - 1, ss, "end");
            const gone = st.para.splice(cur, 1)[0];
            st.prev = el.value; st.undo.push({ t: "text" });
            if (gone && gone.page) m._say("Page break removed.");
            return;
        }
        if (e.key === "Delete" && !ctrl && ss === se && el.value[ss] === "\n") {
            pre();
            el.setRangeText("", ss, ss + 1, "end");
            st.para.splice(cur + 1, 1);
            st.prev = el.value; st.undo.push({ t: "text" });
            return;
        }
        if (e.key === "Tab") { pre(); m._say("Tab would indent in Word. Not needed here."); return; }
        if (ctrl && !e.altKey && ["KeyF", "KeyH", "KeyK", "KeyN", "KeyO", "KeyP"].indexOf(k) !== -1) { pre(); m._soft(); return; }
        // ---- after moving up or down, say the line's style, as Word does with a screen reader
        if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !e.shiftKey && !e.altKey) {
            setTimeout(() => {
                const i = this.lineAt(el, el.selectionStart), p = st.para[i];
                if (p && i !== cur) { const bits = [p.page ? "new page" : "", p.style !== "normal" ? this.STYLE[p.style] : "", p.bullet ? "bullet" : "", p.align !== "left" ? this.ALIGN[p.align] : ""].filter(Boolean); if (bits.length) m._say(bits.join(", ")); }
            }, 30);
        }
        // Everything else (typing, moving, selecting) is the edit field's own.
    }
};


/* -------------------------------------------------------------------------
 *  Gmail desk (v3.111.0): Gmail, for the Comms station (Google). Gmail's
 *  own single-key shortcuts, which need Keyboard shortcuts on in Gmail's
 *  settings: J and K (or Down and Up) move, Enter or O opens, U goes back
 *  to the list, R replies, A replies to all, F forwards, C writes a new
 *  message, X selects, Shift 3 deletes, Z undoes, G then I, T or D for
 *  the Inbox, Sent and Drafts. In a message: Tab moves between fields,
 *  Control Shift C adds CC, Control Shift B adds BCC, Control Enter sends.
 * ------------------------------------------------------------------------- */
GAME_DATA.safari.levels.push(
    { id: "room_gmail", n: 11, name: "Gmail desk", detail: "a Gmail practice room", room: "gmail" }
);

GAME_DATA.safari.rooms.gmail = {
    name: "Gmail desk",
    intro: "Gmail desk. The Captain's other inbox, in Gmail. He has two, so he can ignore twice as much. J and K move through the messages, or Down and Up. Enter opens one. I give you one job at a time.",
    DRAFTS: [ { id: "d1", from: "Draft", to: "everyone", cc: [], subject: "Parade speech ideas", body: "Idea 1: me. Idea 2: also me." } ],
    SENT: [ { id: "s1", from: "To Commander Keyboard", to: "Commander Keyboard", cc: [], subject: "My standards", body: "Mine are higher." } ],
    tasks: [
        { say: "Move to the message from Snippy.", hint: "J moves down the list and K moves up. Down and Up Arrow work too.",
          check: (st, m) => st.view === "list" && st.folder === "inbox" && m.room.cur(st) && m.room.cur(st).id === "snippy", ok: "That's the one." },
        { say: "Open it.", hint: "Enter, or O.",
          check: st => st.view === "open" && st.open && st.open.id === "snippy", ok: "Feeding times. Tuesdays only." },
        { say: "Reply to Snippy. Type: noted. Then send it.", hint: "R replies, in the message field. Type noted, then Control Enter.",
          check: (st, m) => st.sent.some(x => x.mode === "reply" && x.ref === "snippy" && m._has(x.body, "noted")), ok: "Sent. Snippy will feel heard." },
        { say: "Go back to the inbox list.", hint: "U goes back to the list.",
          check: st => st.view === "list" && st.folder === "inbox", ok: "The inbox." },
        { say: "Select the message from the Garbage Deck Prize Office, and delete it.", hint: "Move to it with J or K, then X selects it. Then Shift 3, the number sign, deletes.",
          check: st => st.deleted.some(x => x.id === "spam"), ok: "Deleted. Z would bring it back. It will not." },
        { say: "Write a new message to Amelia, with Junie on CC. Subject: song. Message: still no.", hint: "C writes a new message. Type Amelia in To. Control Shift C adds the CC field: type Junie. Tab to Subject, type song, Tab to the message, type still no. Control Enter sends.",
          check: (st, m) => st.sent.some(x => x.mode === "new" && m._has(x.to, "amelia") && m._has(x.cc, "junie") && m._has(x.subject, "song") && m._has(x.body, "still no")), ok: "Sent, with Junie copied. She will be thrilled. Quietly." },
        { say: "Go to your sent messages.", hint: "G, then T.",
          check: st => st.view === "list" && st.folder === "sent", ok: "Sent mail. Your reply to Snippy is at the top." },
        { say: "Go to your drafts.", hint: "G, then D.",
          check: st => st.view === "list" && st.folder === "drafts", ok: "One draft. The Captain's speech ideas. Both of them." },
        { say: "Back to the Inbox.", hint: "G, then I.",
          check: st => st.view === "list" && st.folder === "inbox", ok: "The Inbox. The Gmail desk is clear." }
    ],

    make: function() {
        const inbox = GAME_DATA.safari.rooms.comms.mail.map(x => Object.assign({ read: false, picked: false }, x));
        for (let i = inbox.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = inbox[i]; inbox[i] = inbox[j]; inbox[j] = t; }
        // v3.207.0: the first job is to find this one, so it never starts on top.
        if (inbox[0].id === "snippy") inbox.push(inbox.shift());
        return { view: "list", folder: "inbox", lists: { inbox: inbox, sent: this.SENT.map(x => Object.assign({ read: true }, x)), drafts: this.DRAFTS.map(x => Object.assign({ read: true }, x)) },
            sel: 0, open: null, sent: [], deleted: [], draft: null, g: 0, last: null };
    },
    list: function(st) { return st.lists[st.folder]; },
    cur: function(st) { return this.list(st)[st.sel] || null; },
    FOLDERS: { inbox: "Inbox", sent: "Sent", drafts: "Drafts" },

    line: function(st) {
        const L = this.list(st), x = L[st.sel];
        if (!x) return `${this.FOLDERS[st.folder]} is empty.`;
        return `${x.read ? "" : "unread, "}${x.picked ? "selected, " : ""}${x.from}, ${x.subject}, ${st.sel + 1} of ${L.length}.`;
    },

    render: function(st) {
        if (st.view === "compose") return `${{ new: "NEW MESSAGE", reply: "REPLY", replyAll: "REPLY ALL", forward: "FORWARD" }[st.draft.mode]}\n\n(Fill in the fields below. Control Enter sends.)`;
        if (st.view === "open") { const x = st.open; return `${x.subject.toUpperCase()}\n\nFrom: ${x.from}${x.cc.length ? `\nCC: ${x.cc.join(", ")}` : ""}\n\n${x.body}\n\n(U: back to the list)`; }
        const L = this.list(st);
        return `${this.FOLDERS[st.folder].toUpperCase()}\n\n` + (L.length ? L.map((x, i) => `${i === st.sel ? ">" : " "}${x.picked ? "[x]" : "[ ]"}${x.read ? " " : "*"} ${x.from}: ${x.subject}`).join("\n") : "  (empty)");
    },

    folder: function(st, m, f) {
        st.folder = f; st.view = "list"; st.sel = 0; st.open = null;
        const L = this.list(st);
        m._say(`${this.FOLDERS[f]}. ${L.length ? this.line(st) : "Empty."}`);
    },

    compose: function(st, m, d) {
        st.view = "compose"; st.draft = d;
        const f = m._roomForm(true);
        f.to.value = d.to; f.subject.value = d.subject; f.body.value = d.body;
        const start = (d.mode === "new" || d.mode === "forward") ? 0 : 2;
        m._say(`${{ new: "New message", reply: `Reply to ${d.to}`, replyAll: `Reply all, to ${d.to}`, forward: `Forward, ${d.subject}` }[d.mode]}. ${start === 0 ? "To field." : "Message field."} Tab moves between the fields. Control Enter sends.`);
        m._later(() => { const fl = m._roomForm(true); (start === 0 ? fl.to : fl.body).focus(); }, 50);
    },

    send: function(st, m) {
        const f = m._roomForm(true), d = st.draft;
        d.to = f.to.value.trim(); d.cc = f.cc.value.trim(); d.bcc = f.bcc.value.trim(); d.subject = f.subject.value.trim(); d.body = f.body.value.trim();
        if (!d.to) { m._say("Add someone in the To field first."); f.to.focus(); return; }
        st.sent.push(Object.assign({}, d));
        st.lists.sent.unshift({ id: "s" + st.sent.length, from: `To ${d.to}`, to: d.to, cc: d.cc ? [d.cc] : [], subject: d.subject || "(no subject)", body: d.body, read: true });
        st.last = "send"; st.draft = null;
        st.view = st.open ? "open" : "list";
        m._roomForm(false);
        m._say("Message sent.");
    },

    key: function(e, st, m, inField) {
        const ctrl = e.ctrlKey || e.metaKey, k = e.code;
        if (st.view === "compose") {
            if (e.key === "Tab") { e.preventDefault(); m._roomField(e.shiftKey ? -1 : 1); return; }
            if (ctrl && e.key === "Enter") { e.preventDefault(); this.send(st, m); return; }
            if (ctrl && e.shiftKey && (k === "KeyC" || k === "KeyB")) {
                e.preventDefault();
                const f = m._roomForm(true), el = k === "KeyC" ? f.cc : f.bcc;
                el.parentNode.hidden = false; el.focus();
                return;
            }
            if (e.key === "Enter" && document.activeElement && document.activeElement.tagName === "INPUT") { e.preventDefault(); return; }
            if (!inField) { e.preventDefault(); m._roomField(0); }
            return;   // typing is native in the fields
        }
        e.preventDefault();
        if (e.repeat && e.key.indexOf("Arrow") !== 0) return;
        // G, then a letter: go to a folder.
        if (st.g && Date.now() - st.g < 2000 && !ctrl && !e.altKey) {
            st.g = 0;
            const f = { KeyI: "inbox", KeyT: "sent", KeyD: "drafts" }[k];
            if (f) { this.folder(st, m, f); return; }
            if (k === "KeyC") { m._say("Contacts. Not in this room. G then I goes back to the Inbox."); return; }
            m._soft(); return;
        }
        if (k === "KeyG" && !ctrl && !e.altKey && !e.shiftKey) { st.g = Date.now(); return; }
        const L = this.list(st), x = st.view === "open" ? st.open : L[st.sel];
        const plain = !ctrl && !e.altKey;
        if (plain && !e.shiftKey && k === "KeyC") { this.compose(st, m, { mode: "new", to: "", subject: "", body: "" }); return; }
        if (plain && (e.key === "#" || (e.shiftKey && k === "Digit3"))) {
            const picked = st.view === "list" ? L.filter(y => y.picked) : [];
            const gone = picked.length ? picked : (x ? [x] : []);
            if (!gone.length) { m._soft(); return; }
            gone.forEach(y => { const L2 = st.lists[st.folder], i = L2.indexOf(y); if (i !== -1) { L2.splice(i, 1); st.deleted.push(Object.assign({ at: i, f: st.folder }, y)); } y.picked = false; });
            st.undoN = gone.length; st.last = "delete";
            st.view = "list"; st.open = null; st.sel = Math.max(0, Math.min(st.sel, this.list(st).length - 1));
            m._say(`${gone.length === 1 ? "Conversation" : gone.length + " conversations"} moved to Trash. ${this.line(st)}`); return;
        }
        if ((plain && !e.shiftKey && k === "KeyZ") || (ctrl && !e.shiftKey && k === "KeyZ")) {
            if (!st.deleted.length || !st.undoN) { m._say("Nothing to undo."); return; }
            for (let i = 0; i < st.undoN; i++) { const b = st.deleted.pop(); if (!b) break; st.lists[b.f].splice(Math.min(b.at, st.lists[b.f].length), 0, b); }
            st.undoN = 0; st.view = "list";
            m._say(`Action undone. ${this.line(st)}`); return;
        }
        if (st.view === "open") {
            if (plain && !e.shiftKey && k === "KeyU") { st.view = "list"; st.open = null; m._say(`${this.FOLDERS[st.folder]}. ${this.line(st)}`); return; }
            if (plain && !e.shiftKey && (k === "KeyR" || k === "KeyA" || k === "KeyF")) {
                if (k === "KeyR") this.compose(st, m, { mode: "reply", ref: x.id, to: x.from, subject: `Re: ${x.subject}`, body: "" });
                else if (k === "KeyA") this.compose(st, m, { mode: "replyAll", ref: x.id, to: [x.from].concat(x.cc).join(", "), subject: `Re: ${x.subject}`, body: "" });
                else this.compose(st, m, { mode: "forward", ref: x.id, to: "", subject: `Fwd: ${x.subject}`, body: "" });
                return;
            }
            if (e.key === "ArrowDown" || e.key === "ArrowUp" || (plain && (k === "KeyJ" || k === "KeyK"))) { m._say(`${x.subject}. From ${x.from}. ${x.body} U goes back to the list.`); return; }
            m._soft(); return;
        }
        // ---- the message list
        const n = L.length;
        const dn = e.key === "ArrowDown" || (plain && !e.shiftKey && k === "KeyJ"), up = e.key === "ArrowUp" || (plain && !e.shiftKey && k === "KeyK");
        if ((dn || up) && !ctrl) {
            if (!n) { m._say(`${this.FOLDERS[st.folder]} is empty.`); return; }
            const b = st.sel; st.sel = Math.max(0, Math.min(n - 1, st.sel + (dn ? 1 : -1)));
            if (b === st.sel) m._soft();
            m._say(this.line(st)); return;
        }
        if ((e.key === "Home" || e.key === "End") && n) { st.sel = e.key === "Home" ? 0 : n - 1; m._say(this.line(st)); return; }
        if ((e.key === "Enter" || (plain && !e.shiftKey && k === "KeyO")) && !ctrl) {
            if (!x) { m._soft(); return; }
            x.read = true; st.open = x; st.view = "open";
            m._say(`${x.subject}. From ${x.from}.${x.cc.length ? ` CC ${x.cc.join(" and ")}.` : ""} ${x.body}`); return;
        }
        if (plain && !e.shiftKey && k === "KeyX") {
            if (!x) { m._soft(); return; }
            x.picked = !x.picked; m._say(x.picked ? "Selected." : "Not selected."); return;
        }
        if (plain && !e.shiftKey && (k === "KeyR" || k === "KeyA" || k === "KeyF")) { m._say("Open a message first, with Enter. Then R, A or F."); return; }
        if (plain && !e.shiftKey && k === "KeyU") { m._say(`Already in the list. ${this.line(st)}`); return; }
        if (ctrl && !e.altKey && k === "KeyN") { m._say("In Gmail, C writes a new message."); return; }
        if (e.key === "Tab") { m._say(`Message list. ${this.line(st)}`); return; }
        m._soft();
    }
};


/* -------------------------------------------------------------------------
 *  Google Docs and Google Sheets rooms (v3.112.0), for the Office station
 *  (Google). They share the Word and Excel rooms' workings with Google's
 *  keys: in Docs, Control Shift L, E, R and J align, Control Shift C
 *  counts the words; the room has no Go to key and no one-key AutoSum.
 * ------------------------------------------------------------------------- */
GAME_DATA.safari.levels.push(
    { id: "room_gdoc", n: 12, name: "Docs desk", detail: "a Google Docs practice room", room: "gdoc" },
    { id: "room_gsheet", n: 13, name: "Sheets desk", detail: "a Google Sheets practice room", room: "gsheet" }
);
(function() {
    const R = GAME_DATA.safari.rooms, W = R.word, C = R.cargo;
    R.gdoc = Object.assign(Object.create(W), {
        name: "Docs desk",
        intro: "Docs desk. The Captain's parade speech again, in Google Docs this time. He shares it with everyone. It is five lines, and your screen reader reads it as you move. In real Google Docs, turn on screen reader support first, with Control Alt Z. One job at a time.",
        LABEL: "Parade speech, Google Docs",
        HEAD: "PARADE SPEECH — GOOGLE DOCS",
        alignKey: (e, ctrl) => ctrl && e.shiftKey && !e.altKey ? { KeyE: "center", KeyL: "left", KeyR: "right", KeyJ: "justify" }[e.code] : null,
        bulletKey: () => false,
        trackKey: () => false,
        countKey: (e, ctrl) => ctrl && e.shiftKey && !e.altKey && e.code === "KeyC",
        tasks: [
            W.tasks[0],
            Object.assign({}, W.tasks[1], { hint: "Control Shift E. In Google Docs, alignment keys have Shift." }),
            W.tasks[2],
            W.tasks[3],
            { say: "Align the last line, Thank you, to the right.", hint: "Go to the last line, then Control Shift R.",
              check: (st, m) => m.room.attr(st, "thank you").align === "right", ok: "Right aligned. The Captain likes to end on the right." },
            W.tasks[4],
            { say: "How many words is the speech? Check the word count.", hint: "Control Shift C.",
              check: st => !!st.counted, ok: "Not many. The Captain says each one is precious." },
            Object.assign({}, W.tasks[6], { hint: "Control End, then Control Enter, as in Word." }),
            Object.assign({}, W.tasks[7], { ok: "Encore. The Docs desk is clear." })
        ]
    });
    R.gsheet = Object.assign(Object.create(C), {
        name: "Sheets desk",
        intro: "Sheets desk. The cargo manifest, in Google Sheets. The Captain says it is the same as Excel. It mostly is. Arrows move from cell to cell, and I read each one. One job at a time.",
        tasks: [
            C.tasks[0], C.tasks[1], C.tasks[2], C.tasks[3], C.tasks[4],
            { say: "Select the whole row of confetti cannons, row 4.", hint: "Shift Spacebar selects the row you are on.",
              check: st => st.selRow === 3, ok: "Row 4. Every confetti cannon." },
            C.tasks[5],
            Object.assign({}, C.tasks[6], { say: "Format it as currency.", ok: "Currency. The Captain still will not pay." }),
            { say: "Go to cell F1 and put today's date in it.", hint: "Control Home, then Right Arrow five times to F1. Then Control Semicolon.",
              check: st => st.cells[0][5].date === true, ok: "Dated. The Sheets desk is clear." }
        ],
        key: function(e, st, m, inField) {
            const ctrl = e.ctrlKey || e.metaKey;
            if (!st.edit && ctrl && !e.altKey && !e.shiftKey && e.code === "KeyG") { e.preventDefault(); m._soft(); m._say("Google Use the arrows, Control and an arrow, or Control Home."); return; }
            if (!st.edit && e.altKey && !ctrl && e.code === "Equal") { e.preventDefault(); m._soft(); m._say("In Google Sheets AutoSum is Alt Shift Equals, or type equals SUM. Not needed here."); return; }
            return C.key.call(this, e, st, m, inField);
        }
    });
    R.gdoc.examIntro = "The parade speech, in Google Docs.";
    R.gdoc.exam = [ Object.assign({}, R.gdoc.tasks[1], { say: "Center the first line, Parade speech." }), R.gdoc.tasks[6] ];
    R.gsheet.examIntro = "The cargo manifest, in Google Sheets.";
    R.gsheet.exam = [ Object.assign({}, C.tasks[0], { ok: "A1." }), R.gsheet.tasks[5] ];
})();


/* -------------------------------------------------------------------------
 *  Briefing room (v3.113.0): PowerPoint basics, for the Office station
 *  (Microsoft), kept light. The slide list (Up and Down), Control M for a
 *  new slide, Delete, F6 between the slide list and the slide, Tab through
 *  the boxes on a slide, typing to fill one (Escape finishes), F5 and
 *  Shift F5 for the slide show, Space and Backspace through it, Escape out.
 * ------------------------------------------------------------------------- */
GAME_DATA.safari.levels.push(
    { id: "room_ppt", n: 14, name: "Briefing room", detail: "a PowerPoint practice room, the basics", room: "ppt" }
);

GAME_DATA.safari.rooms.ppt = {
    name: "Briefing room",
    intro: "Briefing room. The Captain's parade briefing, in PowerPoint. Four slides. You start in the slide list: Up and Down move through the slides. I give you one job at a time.",
    SLIDES: [
        { title: "Parade briefing", body: "By the Captain" },
        { title: "Why a parade", body: "Because I said so." },
        { title: "Parade route", body: "Deck 3, then Deck 3 again." },
        { title: "Questions", body: "There will be no questions." }
    ],
    tasks: [
        { say: "Move to slide 3, Parade route.", hint: "Down Arrow in the slide list.",
          check: st => st.pane === "list" && st.cur === 2 && !st.show, ok: "Parade route." },
        { say: "Add a new slide after it.", hint: "Control M.",
          check: st => st.slides.length >= 5 && st.slides[3] && st.slides[3].isNew, ok: "Slide 4, empty. The Captain will fill it with himself." },
        { say: "Go to the slide itself, to work on it.", hint: "F6 moves between the slide list and the slide. On a laptop you may need the Fn key.",
          check: st => st.pane === "slide" && st.cur === 3, ok: "The slide. It has a title box and a content box." },
        { say: "Give it the title: Snacks. Tab to the title box, type, then Escape.", hint: "Tab until you hear Title. Type Snacks. Escape finishes typing.",
          check: (st, m) => st.slides[3] && m._has(st.slides[3].title, "snacks") && !st.editing, ok: "Snacks. The most popular slide." },
        { say: "Start the slide show from the first slide.", hint: "F5.",
          check: st => st.show && st.showFrom === 0, ok: "The slide show." },
        { say: "Go forward to slide 3.", hint: "Spacebar goes to the next slide. Right Arrow and Page Down do too.",
          check: st => st.show && st.at === 2, ok: "Parade route." },
        { say: "Go back one slide.", hint: "Backspace goes back. Left Arrow and Page Up do too.",
          check: st => st.show && st.at === 1 && st.backs > 0, ok: "Why a parade. Still no reason." },
        { say: "Leave the slide show.", hint: "Escape.",
          check: st => !st.show && st.shows > 0, ok: "Back to editing." },
        { say: "Start the slide show from the current slide, your Snacks slide.", hint: "Shift F5 starts from the slide you are on.",
          check: st => st.show && st.showFrom === 3, ok: "Snacks, on the big screen. The Briefing room is clear." }
    ],

    make: function() {
        return { slides: this.SLIDES.map(x => Object.assign({}, x)), cur: 0, pane: "list", obj: -1, editing: null,
            show: false, at: 0, showFrom: -1, shows: 0, backs: 0, undo: [], last: null };
    },
    OBJ: ["title", "body"],
    objName: function(o) { return o === "title" ? "Title" : "Content"; },
    slideLine: function(st, i) { const x = st.slides[i]; return `Slide ${i + 1}, ${x.title || "empty title"}, ${i + 1} of ${st.slides.length}.`; },

    render: function(st) {
        if (st.show) { const x = st.slides[st.at]; return `SLIDE SHOW — SLIDE ${st.at + 1} OF ${st.slides.length}\n\n${(x.title || "").toUpperCase()}\n\n${x.body || ""}\n\n(Space: next | Backspace: previous | Escape: end the show)`; }
        const list = st.slides.map((x, i) => `${i === st.cur ? ">" : " "} ${i + 1}. ${x.title || "(empty title)"}`).join("\n");
        const x = st.slides[st.cur];
        const box = o => `${st.pane === "slide" && this.OBJ[st.obj] === o ? "> " : "  "}${this.objName(o)}: ${x[o] || "(click to add)"}`;
        return `PARADE BRIEFING.PPTX — ${st.pane === "list" ? "SLIDE LIST" : "SLIDE " + (st.cur + 1)}\n\n${list}\n\n${box("title")}\n${box("body")}${st.editing ? "\n\n(Typing. Escape finishes.)" : ""}`;
    },

    wants: function(e, st) {
        if ((e.key === "F5" || e.key === "F6") && !e.ctrlKey && !e.altKey) return true;
        return e.key === "Escape" && (st.show || !!st.editing);
    },
    typing: function(st) { return !!st.editing; },

    startShow: function(st, m, from) {
        st.show = true; st.at = from; st.showFrom = from; st.shows++;
        m._oneField(false); st.editing = null;
        const x = st.slides[from];
        m._say(`Slide show. Slide ${from + 1}. ${x.title || ""}. ${x.body || ""}`);
    },
    endEdit: function(st, m) {
        const o = st.editing; if (!o) return;
        const v = m._oneFieldValue().replace(/\s+/g, " ").trim();
        st.undo.push({ t: "text", i: st.cur, o: o, v: st.slides[st.cur][o] });
        st.slides[st.cur][o] = v;
        st.editing = null;
        m._oneField(false);
        m._say(`${this.objName(o)} placeholder${v ? ", " + v : ", empty"}.`);
    },

    key: function(e, st, m, inField) {
        const ctrl = e.ctrlKey || e.metaKey, k = e.code;
        if (st.editing) {
            if (e.key === "Escape") { e.preventDefault(); this.endEdit(st, m); return; }
            if (e.key === "Tab") { e.preventDefault(); this.endEdit(st, m); return; }
            if (!inField) { e.preventDefault(); m._oneField(true); }
            return;   // typing is native in the box
        }
        e.preventDefault();
        if (e.repeat && e.key.indexOf("Arrow") !== 0) return;
        const n = st.slides.length;
        // ---- the slide show
        if (st.show) {
            const fwd = k === "Space" || e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown" || k === "KeyN" || (e.key === "Enter" && !ctrl);
            const bk = e.key === "Backspace" || e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp" || k === "KeyP";
            if (e.key === "Escape") { st.show = false; m._say(`End of slide show. ${this.slideLine(st, st.cur)}`); return; }
            if (fwd || bk) {
                const i = st.at + (fwd ? 1 : -1);
                if (i >= n) { m._say("End of slide show. Press Escape to exit."); return; }
                if (i < 0) { m._soft(); return; }
                st.at = i; if (bk) st.backs++;
                const x = st.slides[i];
                m._say(`Slide ${i + 1}. ${x.title || ""}. ${x.body || ""}`); return;
            }
            if (e.key === "Home" || e.key === "End") { st.at = e.key === "Home" ? 0 : n - 1; const x = st.slides[st.at]; m._say(`Slide ${st.at + 1}. ${x.title || ""}.`); return; }
            m._soft(); return;
        }
        if (e.key === "F5") { this.startShow(st, m, e.shiftKey ? st.cur : 0); return; }
        if (e.key === "F6") {
            st.pane = st.pane === "list" ? "slide" : "list"; st.obj = -1;
            m._say(st.pane === "slide" ? `Slide ${st.cur + 1}. Tab moves to the boxes on it.` : `Slide list. ${this.slideLine(st, st.cur)}`); return;
        }
        if (ctrl && !e.altKey && !e.shiftKey && k === "KeyM") {
            st.slides.splice(st.cur + 1, 0, { title: "", body: "", isNew: true });
            st.undo.push({ t: "add", i: st.cur + 1 });
            st.cur++; st.obj = -1;
            m._say(`New slide. Slide ${st.cur + 1}, Title and Content, ${st.cur + 1} of ${st.slides.length}.`); return;
        }
        if (ctrl && !e.altKey && !e.shiftKey && k === "KeyZ") {
            const u = st.undo.pop();
            if (!u) { m._say("Nothing to undo."); return; }
            if (u.t === "add") { st.slides.splice(u.i, 1); st.cur = Math.min(st.cur, st.slides.length - 1); m._say(`Undo new slide. ${this.slideLine(st, st.cur)}`); }
            else if (u.t === "del") { st.slides.splice(u.i, 0, u.x); st.cur = u.i; m._say(`Undo delete. ${this.slideLine(st, st.cur)}`); }
            else if (u.t === "text") { st.slides[u.i][u.o] = u.v; m._say(`Undo typing.`); }
            return;
        }
        if (st.pane === "list") {
            const vert = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
            if (vert || e.key === "Home" || e.key === "End") {
                const b = st.cur;
                st.cur = vert ? Math.max(0, Math.min(n - 1, st.cur + vert)) : (e.key === "Home" ? 0 : n - 1);
                if (b === st.cur && vert) m._soft();
                m._say(this.slideLine(st, st.cur)); return;
            }
            if (e.key === "Delete" || e.key === "Backspace") {
                if (n <= 1) { m._soft(); return; }
                const x = st.slides.splice(st.cur, 1)[0];
                st.undo.push({ t: "del", i: st.cur, x: x }); st.last = "delete";
                st.cur = Math.min(st.cur, st.slides.length - 1);
                m._say(`Slide deleted. ${this.slideLine(st, st.cur)}`); return;
            }
            if (e.key === "Enter") { st.pane = "slide"; st.obj = -1; m._say(`Slide ${st.cur + 1}. Tab moves to the boxes on it.`); return; }
            if (e.key === "Tab") { m._say("In the slide list, Up and Down move through the slides. F6 goes to the slide itself."); return; }
            m._soft(); return;
        }
        // ---- the slide: Tab through the boxes, type to fill one
        if (e.key === "Tab") {
            st.obj = (st.obj + (e.shiftKey ? -1 : 1) + 2 + (st.obj === -1 && e.shiftKey ? 1 : 0)) % 2;
            const o = this.OBJ[st.obj], v = st.slides[st.cur][o];
            m._say(`${this.objName(o)} placeholder, ${v ? v : "empty"}. Type to fill it.`); return;
        }
        const o = this.OBJ[st.obj];
        if (o && (e.key === "Enter" || (e.key.length === 1 && !ctrl && !e.altKey))) {
            st.editing = o;
            const start = e.key === "Enter" ? (st.slides[st.cur][o] || "") : (st.slides[st.cur][o] ? st.slides[st.cur][o] : "") + "";
            m._oneField(true, `${this.objName(o)} placeholder`, e.key === "Enter" ? start : e.key, false);
            if (e.key !== "Enter" && st.slides[st.cur][o]) { /* typing replaces a selected box's text, as in PowerPoint */ }
            return;
        }
        if (e.key === "Delete" && o) { st.undo.push({ t: "text", i: st.cur, o: o, v: st.slides[st.cur][o] }); st.slides[st.cur][o] = ""; m._say(`${this.objName(o)} placeholder, empty.`); return; }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { m._say(st.obj === -1 ? "Tab moves to the boxes on the slide. F6 goes back to the slide list." : `${this.objName(o)} placeholder.`); return; }
        m._soft();
    }
};


/* -------------------------------------------------------------------------
 *  Meeting room (v3.114.0): Zoom, for the Comms station (both platforms).
 *  The Captain's parade meeting. Alt A mute, Alt V video, Alt Y hand,
 *  Alt H chat (a real edit field: Enter sends, Escape closes), Alt U the
 *  participants list (Up and Down), Alt S share the screen, Alt R record.
 *  Alt S and Alt H passed the capture test; the other Alt letters are the
 *  same kind of key and are not browser shortcuts.
 * ------------------------------------------------------------------------- */
GAME_DATA.safari.levels.push(
    { id: "room_zoom", n: 15, name: "Meeting room", detail: "a Zoom practice room", room: "zoom" }
);

GAME_DATA.safari.rooms.zoom = {
    name: "Meeting room",
    intro: "Meeting room. The Captain's parade meeting, on Zoom. You joined muted, with your video off, which is wise. The Zoom keys all start with Alt. I give you one job at a time.",
    PEOPLE: ["The Captain, host", "Lieutenant Junie", "Amelia", "Snippy", "Doctor Barb", "You"],
    tasks: [
        { say: "Unmute yourself. The Captain wants to hear you.", hint: "Alt A mutes and unmutes.",
          check: st => !st.muted, ok: "The Captain: Cadet? Is that you? Never mind." },
        { say: "Mute again. The Captain is starting his speech.", hint: "Alt A again.",
          check: st => st.muted && st.mutes >= 2, ok: "Muted. The speech has begun. It has nine parts." },
        { say: "Turn your video on.", hint: "Alt V.",
          check: st => st.video, ok: "Video on. Try to look interested." },
        { say: "Raise your hand. You have a question.", hint: "Alt Y raises and lowers your hand.",
          check: st => st.hand, ok: "Hand raised. The Captain pretends not to see it." },
        { say: "Open the chat.", hint: "Alt H.",
          check: st => st.chat, ok: "The chat. Type a message and press Enter to send it." },
        { say: "Send in the chat: what time is the parade.", hint: "Type what time is the parade, then Enter.",
          check: (st, m) => st.said.some(t => m._has(t, "time parade")), ok: "Amelia, in the chat: noon. Junie, in the chat: always noon." },
        { say: "Open the participants list, and find Amelia.", hint: "Alt U opens it. Then Down Arrow to Amelia. If you are in the chat, Escape closes it first.",
          check: st => st.parts && st.pSel !== -1 && /Amelia/.test(st.people[st.pSel]), ok: "Amelia. She is humming." },
        { say: "Lower your hand. Your question was answered in the chat.", hint: "Alt Y.",
          check: st => !st.hand && st.hands >= 2, ok: "Hand down." },
        { say: "Share your screen. The Captain wants to see the parade route.", hint: "Alt S.",
          check: st => st.sharing, ok: "Sharing. The parade route is a circle. The Meeting room is clear." }
    ],

    make: function() {
        return { muted: true, mutes: 0, video: false, hand: false, hands: 0, chat: false, said: [], parts: false, pSel: -1,
            people: this.PEOPLE.slice(), sharing: false, rec: false, last: null };
    },

    render: function(st) {
        const on = (b, y, n) => b ? y : n;
        return `ZOOM — THE CAPTAIN'S PARADE MEETING\n\n` +
            `  Microphone: ${on(st.muted, "muted", "on")}    Video: ${on(st.video, "on", "off")}    Hand: ${on(st.hand, "raised", "down")}    Sharing: ${on(st.sharing, "yes", "no")}${st.rec ? "    RECORDING" : ""}\n` +
            (st.parts ? "\nPARTICIPANTS\n" + st.people.map((p, i) => `${i === st.pSel ? "> " : "  "}${p}`).join("\n") + "\n" : "") +
            (st.chat ? "\nCHAT\n" + (st.said.length ? st.said.map(t => `  You: ${t}`).join("\n") : "  (no messages yet)") + "\n" : "");
    },

    wants: function(e, st) { return e.key === "Escape" && (st.chat || st.parts); },
    typing: function(st) { return st.chat && KC.mission.safari._roomFieldFocused(); },

    key: function(e, st, m, inField) {
        const k = e.code, alt = e.altKey && !e.ctrlKey && !e.metaKey;
        const cmd = alt && !e.shiftKey ? { KeyA: "mute", KeyV: "video", KeyY: "hand", KeyH: "chat", KeyU: "parts", KeyS: "share", KeyR: "rec" }[k] : null;
        if (st.chat && inField && !cmd) {
            if (e.key === "Enter") {
                e.preventDefault();
                const v = m._oneFieldValue().replace(/\s+/g, " ").trim();
                if (!v) { m._soft(); return; }
                st.said.push(v); m._oneField(true, "Chat message to everyone", "", false);
                m._say(`Sent: ${v}.`); return;
            }
            if (e.key === "Escape") { e.preventDefault(); st.chat = false; m._oneField(false); m._say("Chat closed."); return; }
            return;   // typing is native in the chat box
        }
        e.preventDefault();
        if (e.repeat) return;
        if (cmd === "mute") { st.muted = !st.muted; st.mutes++; m._say(st.muted ? "Muted." : "Unmuted."); return; }
        if (cmd === "video") { st.video = !st.video; m._say(st.video ? "Video on." : "Video off."); return; }
        if (cmd === "hand") { st.hand = !st.hand; st.hands++; m._say(st.hand ? "Hand raised." : "Hand lowered."); return; }
        if (cmd === "share") { st.sharing = !st.sharing; m._say(st.sharing ? "You are sharing your screen." : "Sharing stopped."); return; }
        if (cmd === "rec") { m._say("Only the host can record. The Captain records everything already."); return; }
        if (cmd === "chat") {
            st.chat = !st.chat;
            if (st.chat) { m._oneField(true, "Chat message to everyone", "", false); m._say(`Chat. ${st.said.length} messages. Type a message, Enter sends.`); }
            else { m._oneField(false); m._say("Chat closed."); }
            return;
        }
        if (cmd === "parts") {
            st.parts = !st.parts;
            if (st.parts) { if (st.chat) { st.chat = false; m._oneField(false); } st.pSel = -1; m._say(`Participants, ${st.people.length}. Up and Down move through the list.`); }
            else m._say("Participants closed.");
            return;
        }
        if (e.key === "Escape") {
            if (st.parts) { st.parts = false; m._say("Participants closed."); return; }
            if (st.chat) { st.chat = false; m._oneField(false); m._say("Chat closed."); return; }
        }
        if (st.parts && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            const n = st.people.length;
            st.pSel = st.pSel === -1 ? (e.key === "ArrowDown" ? 0 : n - 1) : Math.max(0, Math.min(n - 1, st.pSel + (e.key === "ArrowDown" ? 1 : -1)));
            const p = st.people[st.pSel];
            m._say(`${p}${p === "You" ? `, ${st.muted ? "muted" : "unmuted"}${st.hand ? ", hand raised" : ""}` : /Captain/.test(p) ? ", unmuted, talking" : ", muted"}, ${st.pSel + 1} of ${n}.`);
            return;
        }
        if (st.chat && !inField) { m._oneField(true); return; }
        if (e.key === "Tab") { m._say("In Zoom, Tab moves through the meeting controls. Here the Alt keys do everything."); return; }
        m._soft();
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
        if (!show) this._oneField(false);
        if (!show) { const d = document.getElementById("safari-doc"); if (d && !d.hidden) { const had = document.activeElement === d; d.hidden = true; d.value = ""; if (had && KC.els && KC.els.inputTrap) KC.els.inputTrap.focus(); } }
        if (!show) { const rb = document.getElementById("safari-rename"); if (rb && !rb.hidden) { const had = rb.contains(document.activeElement); rb.hidden = true; if (had && KC.els && KC.els.inputTrap) KC.els.inputTrap.focus(); } }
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
            mk("input", "cc", "CC").parentNode.hidden = true;     // v3.111.0: Gmail adds these on request
            mk("input", "bcc", "BCC").parentNode.hidden = true;
            mk("input", "subject", "Subject");
            mk("textarea", "body", "Message");
            (document.getElementById("game-terminal") || document.body).appendChild(box);
        }
        const f = { box: box, cc: document.getElementById("safari-room-cc"), bcc: document.getElementById("safari-room-bcc"), to: document.getElementById("safari-room-to"), subject: document.getElementById("safari-room-subject"), body: document.getElementById("safari-room-body") };
        if (show) box.hidden = false;
        else if (!box.hidden) {
            const had = box.contains(document.activeElement);
            box.hidden = true;
            f.to.value = ""; f.subject.value = ""; f.body.value = "";
            [f.cc, f.bcc].forEach(el => { if (el) { el.value = ""; el.parentNode.hidden = true; } });
            if (had && KC.els && KC.els.inputTrap) KC.els.inputTrap.focus();
        }
        return f;
    },

    // One labelled edit field for a room (the browser's address bar or find bar).
    // show false hides it; a label and value fill it; selectAll selects the text.
    _oneField: function(show, label, value, selectAll) {
        let box = document.getElementById("safari-field");
        if (!box && !show) return;
        if (!box) {
            box = document.createElement("div");
            box.id = "safari-field";
            const l = document.createElement("label");
            const sp = document.createElement("span"); sp.id = "safari-field-label";
            const el = document.createElement("input");
            el.id = "safari-field-input";
            el.setAttribute("autocomplete", "off");
            el.setAttribute("spellcheck", "false");
            l.appendChild(sp); l.appendChild(el); box.appendChild(l);
            (document.getElementById("game-terminal") || document.body).appendChild(box);
        }
        const el = document.getElementById("safari-field-input");
        if (!show) {
            if (box.hidden) return;
            const had = box.contains(document.activeElement);
            box.hidden = true; el.value = "";
            if (had && KC.els && KC.els.inputTrap) KC.els.inputTrap.focus();
            return;
        }
        if (label !== undefined) { document.getElementById("safari-field-label").textContent = label; el.value = value || ""; }
        box.hidden = false;
        el.focus();
        try { if (selectAll) el.setSelectionRange(0, el.value.length); else el.setSelectionRange(el.value.length, el.value.length); } catch (err) { /* ok */ }
    },
    _oneFieldValue: function() { const el = document.getElementById("safari-field-input"); return el ? el.value : ""; },

    _roomFieldFocused: function() {
        return ["safari-room", "safari-rename", "safari-field"].some(id => { const box = document.getElementById(id); return !!box && !box.hidden && box.contains(document.activeElement); });
    },

    // Keys a practice room needs that the game would otherwise leave to the browser (F2) or use itself (Escape).
    wantsKey: function(e) {
        return this.isActive && this.state === "ROOM" && !!this.room && !!this.rs && !!this.room.wants && this.room.wants(e, this.rs);
    },

    // Move to the next (dir 1), previous (-1) or a given field.
    _roomField: function(dir, index) {
        const f = this._roomForm(true);
        const list = ["to", "cc", "bcc", "subject", "body"].map(id => f[id]).filter(el => el && !el.parentNode.hidden);
        let i = list.indexOf(document.activeElement);
        if (index !== undefined) i = index;
        else if (i === -1) i = 0;
        else i = (i + dir + list.length) % list.length;
        const el = list[i];
        el.focus();
        const end = el.value.length;
        try { el.setSelectionRange(end, end); } catch (err) { /* some inputs refuse */ }
    },

    // A practice room level, or (exam) one room's short jobs with their own intro.
    _roomStart: function(amelia, roomId, tasks, intro) {
        this.roomId = roomId || this.level.room;
        const R = GAME_DATA.safari.rooms[this.roomId];
        this._roomForm(false);
        this.room = R;
        this.rTasks = tasks || R.tasks;
        this.rs = R.make();
        this.rIndex = 0;
        if (!this.exam) this.hints = 0;
        this.state = "ROOM";
        if (!this.exam) this.tasksTotal = this.rTasks.length;
        const open = intro || `${this._host()}: ${R.intro}${amelia}`;
        this._say(open);
        this._render();
        this._later(() => this._roomTask(), this._estMs(open));
    },

    _roomTask: function(lead) {
        if (this.state !== "ROOM") return;
        const t = this.rTasks[this.rIndex];
        if (!t) {
            if (this.exam) { this.task = null; this._later(() => this._examRoom(), 600); return; }
            // v3.218.0: Junie's last words were never said.
            if (lead) this._say(`${this._host()}: ${lead}`);
            this._finishSoon(lead ? this._estMs(lead) + 300 : 600); return;
        }
        this.task = { t: t, text: t.say, hinted: false };
        this._say(`${lead ? lead + " " : ""}${this._host()}: ${t.say}`);
        this._render();
        this._roomCheckSoon();
    },

    _roomKey: function(e) {
        const inField = this._roomFieldFocused() || (this.room.typing ? this.room.typing(this.rs) : false);
        const plain = !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey;
        const t = this.task;
        if (!inField && plain && (e.code === "Slash" || e.code === "Backslash" || e.code === "Equal")) {
            e.preventDefault();
            if (!t) return;
            if (e.code === "Slash") this._say(`${this._host()}: ${t.text}`);
            else if (e.code === "Backslash") { if (!t.hinted) { t.hinted = true; this.hints++; } this._say(typeof t.t.hint === "function" ? t.t.hint(this.cfg.reader) : t.t.hint); }
            else this._say(`Job ${this.rIndex + 1} of ${this.rTasks.length}. ${this.done} done, ${this.hints} ${this.hints === 1 ? "hint" : "hints"}.`);
            return;
        }
        if (!this.rs || this.state !== "ROOM") { if (!inField) e.preventDefault(); return; }
        if (!e.repeat || inField) this.keys++;
        this._prog = true;                    // the program's own words are never Junie's recorded ones
        try { this.room.key(e, this.rs, this, inField); } finally { this._prog = false; }
        this._render();
        // Checked straight away, so passing through the right place counts.
        if (inField) this._roomCheckSoon(); else this._roomCheck();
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
            if (last === "send") this._later(() => this._say(`${this._host()}: That went out, but it is not what I asked. ${t.t.say}`), 1500);
            if (last === "delete") this._later(() => this._say(`${this._host()}: Not that one. Control Z brings it back.`), 1500);
            return;
        }
        this.task = null;
        if (this.exam) { this.exam.total++; if (!t.hinted) this.exam.pts++; this.exLog.push({ st: this._stationOfRoom(this.roomId), ok: !t.hinted }); }
        else this.done++;
        this._chime();
        this.rIndex++;
        // Let the program's own words (Sent, Deleted) finish first.
        const lr = KC.els && KC.els.liveRegion;
        const wait = Math.min(2500, this._estMs(lr ? lr.innerText : "") * (this._voiced() ? 1 : 0.6));
        this._later(() => this._roomTask(t.t.ok), wait);
    },

    isEditFocused: function() {
        const el = document.getElementById("safari-edit");
        if (el && !el.hidden && document.activeElement === el) return true;
        const d = document.getElementById("safari-doc");
        if (d && !d.hidden && document.activeElement === d) return true;
        return this._roomFieldFocused();
    }
});

/* -------------------------------------------------------------------------
 *  Short jobs for the Shortcut Safari exam (v3.107.0): two per room, each
 *  from a fresh room. A hint costs the point.
 * ------------------------------------------------------------------------- */
(function() {
    const R = GAME_DATA.safari.rooms;
    const T = (room, i, over) => Object.assign({}, R[room].tasks[i], over || {});
    R.comms.examIntro = "The Captain's inbox, in Outlook.";
    R.comms.exam = [
        T("comms", 1, { say: "Reply to Doctor Barb's message. Type: on its way. Then send it.", hint: "Up and Down to Doctor Barb's message, Control R, type on its way, then Control Enter.", ok: "Sent." }),
        T("comms", 6, { ok: "The calendar." })
    ];
    R.cargo.examIntro = "The cargo manifest, in Excel.";
    R.cargo.exam = [
        T("cargo", 0, { ok: "A1." }),
        T("cargo", 8, { hint: "Control G, type C7, Enter, then Alt Equals and Enter.", ok: "Totalled." })
    ];
    R.nav.examIntro = "The Galley's web page, in browse mode.";
    R.files.examIntro = "The Captain's Documents folder, in File Explorer.";
    R.files.exam = [
        T("files", 1, { say: "Rename the file parade speech to: parade speech final.", hint: "Find parade speech, then F2. Type parade speech final, then Enter.", ok: "Renamed." }),
        T("files", 7, { say: "Delete the file untitled 7.", hint: "Find untitled 7, then Delete.", ok: "In the Recycle Bin." })
    ];
    R.browser.examIntro = "The ship's web browser.";
    R.browser.exam = [
        T("browser", 1, { say: "Go to galley dot ship. Start in the address bar.", hint: "Control L, type galley, a period, ship, then Enter.", ok: "The Galley." }),
        T("browser", 4, { ok: "Found." })
    ];
    R.word.examIntro = "The Captain's parade speech, in Word.";
    R.word.exam = [
        T("word", 0, { ok: "Heading 1." }),
        T("word", 3, { ok: "Bold." })
    ];
    R.gmail.examIntro = "The Captain's Gmail.";
    R.gmail.exam = [
        T("gmail", 4, { ok: "Deleted." }),
        T("gmail", 6, { ok: "Sent mail." })
    ];
    R.ppt.examIntro = "The parade briefing, in PowerPoint.";
    R.ppt.exam = [
        T("ppt", 4, { ok: "The slide show." }),
        T("ppt", 7, { say: "Leave the slide show.", ok: "Back to editing." })
    ];
    R.zoom.examIntro = "The Captain's parade meeting, on Zoom.";
    R.zoom.exam = [
        T("zoom", 0, { ok: "Unmuted." }),
        T("zoom", 3, { ok: "Hand raised." })
    ];
    R.nav.exam = [
        T("nav", 3, { say: "Jump to the heading Order a meal.", ok: "The order form." }),
        T("nav", 5, { ok: "Extra noodles." })
    ];
})();
