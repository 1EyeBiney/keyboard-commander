/* kc_report_page.js - v3.226.0 (Brian, 2026-12-31)
 * report.html: one student's report, or the class page with every student's.
 *
 * It opens from the game only (kc_progress.js leaves KC.report.GRANT). The grant moves to
 * this tab's own storage, so a refresh works and another tab gets nothing. The class page
 * empties itself after 15 minutes without a key or the mouse.
 * On a site without a server this is not real protection; see kc_instructor.js.
 *
 * Everything is put on the page as text, never as HTML: progress files come from outside.
 * Every chart is hidden from screen readers, and has its numbers in a table beside it.
 */
(function() {
    const R = KC.report, SAVE = "kbc_profile_", GRANT_MS = 60000, IDLE_MS = 15 * 60000;
    const page = document.getElementById("page"), news = document.getElementById("news");
    let grant = null, students = [], sort = "name", idle = 0;

    /* ---------------- small helpers ---------------- */
    const el = (tag, text, attrs, kids) => {
        const e = document.createElement(tag);
        if (text !== null && text !== undefined) e.textContent = text;
        Object.keys(attrs || {}).forEach(k => e.setAttribute(k, attrs[k]));
        (kids || []).forEach(k => k && e.appendChild(k));
        return e;
    };
    const put = (...kids) => kids.forEach(k => k && page.appendChild(k));
    const list = (items) => el("ul", null, {}, items.map(t => el("li", t)));
    // rows of cells; a cell is text, a number (set to the right) or an element. The first is the row's header.
    const table = (caption, heads, rows) => el("div", null, { class: "wrap" }, [el("table", null, {}, [
        el("caption", caption),
        el("thead", null, {}, [el("tr", null, {}, heads.map(h => el("th", h, { scope: "col" })))]),
        el("tbody", null, {}, rows.map(r => el("tr", null, {}, r.map((c, i) => {
            const isEl = c instanceof Node, cell = el(i ? "td" : "th", isEl ? null : String(c), i ? (typeof c === "number" ? { class: "num" } : {}) : { scope: "row" });
            if (isEl) cell.appendChild(c);
            return cell;
        }))))])]);
    const more = (label, kid) => el("details", null, {}, [el("summary", label), kid]);
    const button = (text, fn) => { const b = el("button", text, { type: "button" }); b.addEventListener("click", fn); return b; };
    const say = (text) => { news.textContent = ""; setTimeout(() => { news.textContent = text; }, 50); };
    const start = (title) => {
        page.textContent = "";
        document.title = `${title} - Keyboard Commander`;
        const h = el("h1", title, { tabindex: "-1" });
        put(h);
        setTimeout(() => h.focus(), 0);
    };
    const pct = (n) => n === null || n === undefined ? "none" : `${n} percent`;
    const signed = (n) => n === 0 ? "no change" : `${n > 0 ? "up" : "down"} ${Math.abs(n)}`;
    const dur = (secs) => secs ? R.time(secs) : "none";
    const speed = (n) => Math.floor(n);          // never rounded up past a target

    /* ---------------- charts, for sighted readers ---------------- */
    const svg = (tag, attrs, text) => {
        const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
        Object.keys(attrs || {}).forEach(k => e.setAttribute(k, attrs[k]));
        if (text !== undefined) e.textContent = text;
        return e;
    };
    const step = (max) => [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find(s => max / s <= 5) || Math.ceil(max / 5);
    // points: [{ v, label, tip }]; target draws a dashed line, kind is "line" or "bar"
    function chart(title, points, kind, target, top) {
        const W = 720, H = 240, L = 44, RT = 16, T = 20, B = 30, max0 = Math.max(1, target || 0, ...points.map(p => p.v));
        const st = step(top || max0), max = top || Math.ceil(max0 / st) * st, n = points.length;
        const slot = (W - L - RT) / n;
        const x = (i) => kind === "bar" ? L + slot * (i + .5) : n === 1 ? (L + W - RT) / 2 : L + 8 + (W - L - RT - 16) * i / (n - 1), y = (v) => T + (H - T - B) * (1 - v / max);
        const s = svg("svg", { viewBox: `0 0 ${W} ${H}` });
        for (let v = 0; v <= max; v += st) {
            s.appendChild(svg("line", { x1: L, x2: W - RT, y1: y(v), y2: y(v), stroke: v ? "var(--line)" : "var(--axis)" }));
            s.appendChild(svg("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, v));
        }
        if (kind === "bar") {
            const w = Math.min(40, slot - 4);
            points.forEach((p, i) => {
                const h = y(0) - y(p.v), r = Math.min(4, h, w / 2), a = x(i) - w / 2;
                if (h > 0) s.appendChild(svg("path", { d: `M${a},${y(0)}v${-(h - r)}q0,${-r} ${r},${-r}h${w - 2 * r}q${r},0 ${r},${r}v${h - r}z`, fill: "var(--mark)" }));
            });
        } else {
            s.appendChild(svg("polyline", { points: points.map((p, i) => `${x(i)},${y(p.v)}`).join(" "), fill: "none", stroke: "var(--mark)", "stroke-width": 2, "stroke-linejoin": "round" }));
            if (n <= 30) points.forEach((p, i) => s.appendChild(svg("circle", { cx: x(i), cy: y(p.v), r: 4.5, fill: "var(--mark)", stroke: "var(--surface)", "stroke-width": 2 })));
        }
        if (target) {
            s.appendChild(svg("line", { x1: L, x2: W - RT, y1: y(target), y2: y(target), stroke: "var(--ink2)", "stroke-width": 1.5, "stroke-dasharray": "6 4" }));
        }
        const every = Math.max(1, Math.ceil(n / 6));
        points.forEach((p, i) => {
            if (i === n - 1 || (i % every === 0 && n - 1 - i >= every * .7)) s.appendChild(svg("text", { x: x(i), y: H - 8, "text-anchor": kind === "bar" || n === 1 ? "middle" : i === 0 ? "start" : i === n - 1 ? "end" : "middle" }, p.label));
        });
        const dot = svg("line", { y1: T, y2: H - B, stroke: "var(--ink2)", visibility: "hidden" }), tip = el("div", "", { class: "tip noprint", hidden: "" });
        s.appendChild(dot);
        const f = el("figure", null, { "aria-hidden": "true" }, [el("figcaption", target ? `${title}. Dashed line: the target, ${target}` : title), s, tip]);
        s.addEventListener("pointermove", (e) => {
            const box = s.getBoundingClientRect(), at = (e.clientX - box.left) * W / box.width;
            let i = 0;
            points.forEach((p, k) => { if (Math.abs(x(k) - at) < Math.abs(x(i) - at)) i = k; });
            dot.setAttribute("x1", x(i)); dot.setAttribute("x2", x(i));
            dot.setAttribute("visibility", "visible");
            tip.hidden = false;
            tip.textContent = points[i].tip;
            const half = tip.offsetWidth / 2, wide = f.clientWidth;
            tip.style.left = `${Math.max(half + 4, Math.min(wide - half - 4, box.left - f.getBoundingClientRect().left + x(i) * box.width / W))}px`;
            tip.style.top = `${box.top - f.getBoundingClientRect().top + y(points[i].v) * box.height / H}px`;
        });
        s.addEventListener("pointerleave", () => { tip.hidden = true; dot.setAttribute("visibility", "hidden"); });
        return f;
    }
    const short = (d) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });

    /* ---------------- the students ---------------- */
    function local(name) {
        try {
            const p = JSON.parse(localStorage.getItem(SAVE + name));
            if (!p) return null;
            p.name = p.name || name;
            KC.track.migrate(p);                 // this copy only: a profile not opened since v3.223.0
            return Object.assign(R.clean(p), { from: "This computer" });
        } catch (err) { return null; }
    }
    function roster() {
        try { const r = JSON.parse(localStorage.getItem("kbc_roster")); return Array.isArray(r) ? r : []; } catch (err) { return []; }
    }
    const lastDay = (p) => Object.keys(p.track.days).sort().pop() || "";
    const runs = (p) => Object.values(p.track.days).reduce((n, d) => n + d[0], 0);
    // The same student from two places: the copy with the latest practice stays.
    function add(p) {
        const i = p.sid ? students.findIndex(x => x.sid === p.sid) : -1;
        if (i < 0) { students.push(p); return "new"; }
        const old = students[i], newer = lastDay(p) > lastDay(old) || (lastDay(p) === lastDay(old) && runs(p) > runs(old));
        if (newer) students[i] = p;
        return newer ? "newer" : "same";
    }

    /* ---------------- one student ---------------- */
    function student(p, inClass) {
        const s = R.summary(p), own = !inClass;
        start(`Report for ${p.name}`);
        put(el("p", `${R.when(new Date(), true)}. ${s.since ? `Practice from ${R.when(s.since, true)} to ${R.when(s.last, true)}.` : "No practice yet."}${p.from && p.from !== "This computer" ? ` From a ${p.from.charAt(0).toLowerCase()}${p.from.slice(1)}.` : ""}`));
        const tools = el("div", null, { class: "tools" });
        if (inClass) { const a = el("a", "Back to the class page", { href: "#" }); tools.appendChild(a); }
        tools.appendChild(button("Print this report", () => window.print()));
        tools.appendChild(button("Save a progress file", () => { try { say(`Saved ${R.download(p)} with your downloads.`); } catch (err) { say("This browser could not save the file."); } }));
        put(tools);

        put(el("h2", "Summary"), list(R.quick(p).map(t => `${own ? t : t.replace("set by your instructor", "set by the instructor")}.`)));

        put(el("h2", "Typing tests"));
        if (!s.tests.length) put(el("p", "No typing tests yet. Typing Certification, in the Arcade, is the fair measure of speed."));
        else {
            const tip = (x) => `${R.when(x.date)}: ${speed(x.net)} words per minute, ${speed(x.acc)} percent`;
            put(el("p", `${R.plural(s.tests.length, "test")}. First: ${speed(s.first.net)} words per minute at ${speed(s.first.acc)} percent, ${R.when(s.first.date)}. Best speed: ${speed(s.best.net)}, ${R.when(s.best.date)}. Latest: ${speed(s.latest.net)} at ${speed(s.latest.acc)} percent, ${R.when(s.latest.date)}.`));
            if (s.tests.length > 1) put(chart("Speed in each test, words per minute", s.tests.map(x => ({ v: x.net, label: short(x.date), tip: tip(x) })), "line", s.target.speed),
                chart("Accuracy in each test, percent", s.tests.map(x => ({ v: x.acc, label: short(x.date), tip: tip(x) })), "line", s.target.accuracy, 100));
            const rows = s.tests.slice().reverse().map(x => [R.when(x.date, true), speed(x.net), `${speed(x.acc)} percent`, x.errors, x.speed ? `${x.speed} at ${x.accuracy} percent` : "none", x.met ? "Yes" : "No"]);
            const heads = ["Date", "Words per minute", "Accuracy", "Mistakes", "Target that day", "Met"];
            put(table(rows.length > 10 ? "Latest 10 tests, newest first" : "Every test, newest first", heads, rows.slice(0, 10)));
            if (rows.length > 10) put(more(`The ${rows.length - 10} tests before those`, table("Earlier tests, newest first", heads, rows.slice(10))));
        }

        put(el("h2", "Practice time"));
        if (!s.all.runs) put(el("p", "No practice yet."));
        else {
            put(el("p", `${R.time(s.all.secs)} on ${R.plural(s.all.days, "day")}, in ${R.plural(s.all.runs, "run")}. ${s.all.left ? `${R.plural(s.all.left, "run was", "runs were")} left before the end.` : "Every run was finished."} A long pause does not count as practice.`));
            if (s.weeks.length > 1) put(chart("Practice in each week, minutes", s.weeks.map(w => ({ v: Math.round(w.secs / 60), label: short(R.date(w.monday)), tip: `Week of ${R.when(R.date(w.monday))}: ${dur(w.secs)}` })), "bar"));
            put(table("Each week, newest first", ["Week starting", "Practice", "Days", "Runs", "Key accuracy"], s.weeks.slice().reverse().map(w => [R.when(R.date(w.monday)), dur(w.secs), w.days, w.runs, pct(w.acc)])));
        }

        put(el("h2", "Keys"));
        if (!s.keys.length) put(el("p", "No key records in the last four weeks."));
        else {
            const row = (x) => [R.key(x.k), `${x.pct} percent`, x.asked, x.instead ? `${R.key(x.instead)}, ${R.plural(x.times, "time")}` : "none", x.secs === null ? "not measured" : `${x.secs.toFixed(1)} seconds`];
            const heads = ["Key", "Right the first time", "Times asked", "Most pressed instead", "Time to find it"];
            put(el("p", "From the last four weeks. The game can't see fingers, so the finger table shows the finger that should press each key."));
            put(s.trouble.length ? table("Keys to work on, hardest first", heads, s.trouble.slice(0, 10).map(row)) : el("p", `None: every key asked ${R.MIN_ASKED} times or more was right at least ${R.TROUBLE} percent of the time.`));
            const group = (what, g) => g.length ? table(`Accuracy by ${what}`, [what === "row" ? "Row" : "Finger", "Right the first time", "Times asked"], g.map(x => [x.name, `${x.pct} percent`, x.asked])) : null;
            put(group("row", s.rows), group("finger", s.fingers));
            put(more(`All ${s.keys.length} keys`, table("All keys", heads, s.keys.slice().sort((a, b) => R.key(a.k).localeCompare(R.key(b.k))).map(row))));
        }

        if (s.shorts.length) {
            put(el("h2", "Shortcuts"));
            put(table("Shortcuts from the last four weeks, hardest first", ["Shortcut", "Right the first time", "Times asked"], s.shorts.slice().sort((a, b) => a.pct - b.pct || b.asked - a.asked).map(x => [R.shortcut(x.k), `${x.pct} percent`, x.asked])));
        }

        put(el("h2", "Missions"));
        if (s.missions.length) put(el("p", "Accuracy means different things: keys in most missions, but answers, beats, capitals or shortcuts in some."),
            table("Missions in the last four weeks, most practice first", ["Mission", "Practice", "Runs", "Left early", "Accuracy", "Accuracy of"], s.missions.map(m => [m.name, dur(m.secs), m.runs, m.left, pct(m.acc), m.of])));
        else put(el("p", "No missions in the last four weeks."));
        if (s.runs.length) put(more(`The latest ${R.plural(s.runs.length, "run")}`, table("Latest runs, newest first", ["Date", "Mission", "Level", "Result", "Accuracy", "Words per minute"],
            s.runs.map(r => [R.when(new Date(r.t)), r.mission || R.name(p, r.id), r.level || "none", r.result === "left" ? "left early" : r.result, pct(r.acc), r.wpm === null ? "none" : Math.round(r.wpm)]))));

        put(el("h2", "Progress in the game"), el("p", `Highest deck: ${R.DECKS[s.deck]}, deck ${s.deck}.`),
            table("Deck bosses", ["Boss", "Deck", "Beaten"], s.bosses.map((b, i) => [b.name, R.DECKS[i], b.beaten ? "Yes" : "Not yet"])));
    }

    /* ---------------- the class ---------------- */
    const SORTS = {
        name: ["Name", (a, b) => a.p.name.localeCompare(b.p.name)],
        last: ["Longest since last practice", (a, b) => (a.s.last || 0) - (b.s.last || 0)],
        week: ["Least practice in the last 7 days", (a, b) => a.s.week.secs - b.s.week.secs],
        speed: ["Slowest latest test", (a, b) => (a.s.latest ? a.s.latest.net : -1) - (b.s.latest ? b.s.latest.net : -1)]
    };
    function classRows() {
        return students.map((p, i) => ({ p: p, i: i, s: R.summary(p) })).sort((a, b) => SORTS[sort][1](a, b) || SORTS.name[1](a, b)).map(({ p, i, s }) => [
            el("a", p.name, { href: `#student-${i + 1}` }), s.last ? R.when(s.last) : "never", dur(s.week.secs),
            s.latest ? speed(s.latest.net) : "no test", s.latest ? `${speed(s.latest.acc)} percent` : "no test",
            s.change ? `Speed ${signed(s.change.net)}, accuracy ${signed(s.change.acc)}` : "needs two tests",
            `${s.target.speed} at ${s.target.accuracy} percent${s.target.own ? " (not set by you)" : ""}`, s.met === null ? "no test" : s.met ? "Yes" : "No", p.from]);
    }
    function classPage() {
        start("Class page");
        const all = students.map(p => R.summary(p)), names = (f) => students.filter((p, i) => f(all[i])).map(p => p.name).join(", ");
        put(el("p", `${R.when(new Date(), true)}. ${R.plural(students.length, "student")}.`));
        if (students.length) {
            const idleNames = names(s => !s.week.runs), noTest = names(s => !s.latest);
            put(list([`${all.filter(s => s.week.runs).length} of ${students.length} practiced in the last 7 days.${idleNames ? ` Not: ${idleNames}.` : ""}`,
                `${all.filter(s => s.met).length} of ${students.length} met the target in the latest typing test.${noTest ? ` No test yet: ${noTest}.` : ""}`]));
        }
        const pick = el("select", null, { id: "sort" }, Object.keys(SORTS).map(k => el("option", SORTS[k][0], { value: k })));
        pick.value = sort;
        const holder = el("div");
        const draw = () => { holder.textContent = ""; holder.appendChild(table("Students. A name opens that student's report.",
            ["Student", "Last practice", "Last 7 days", "Latest words per minute", "Latest accuracy", "Change since first test", "Target", "Target met", "From"], classRows())); };
        pick.addEventListener("change", () => { sort = pick.value; draw(); say(`Sorted by ${SORTS[sort][0].toLowerCase()}.`); });
        put(el("div", null, { class: "tools" }, [el("label", "Sort by", { for: "sort" }), pick, button("Print this page", () => window.print())]));
        if (students.length) { draw(); put(holder); } else put(el("p", "There are no students on this computer yet."));

        const file = el("input", null, { type: "file", id: "files", multiple: "", accept: ".json,application/json", "aria-describedby": "filehelp" });
        file.addEventListener("change", () => files(Array.from(file.files)));
        put(el("div", null, { class: "noprint" }, [el("h2", "Students on other computers"),
            el("p", "Each student saves a progress file from the Archive's My progress tab. Choose one or more of those files to add them to this page. Nothing is sent anywhere, and the files are forgotten when this page closes.", { id: "filehelp" }),
            el("div", null, { class: "tools" }, [el("label", "Progress files", { for: "files" }), file])]));
    }
    async function files(chosen) {
        const n = { new: 0, newer: 0, same: 0 }, bad = [];
        for (const f of chosen) {
            let p = null;
            try { if (f.size < 10000000) p = R.open(JSON.parse(await f.text())); } catch (err) { /* not a progress file */ }
            if (!p) { bad.push(f.name); continue; }
            p.from = p.saved ? `File saved ${R.when(new Date(p.saved))}` : "File";
            n[add(p)]++;
        }
        if (!grant) return;                      // emptied while they were read
        classPage();
        say([n.new ? `${R.plural(n.new, "student")} added.` : "", n.newer ? `${R.plural(n.newer, "student")} updated from a newer file.` : "",
            n.same ? `${R.plural(n.same, "file")} had nothing newer than this page.` : "", bad.length ? `Not a progress file: ${bad.join(", ")}.` : ""].filter(Boolean).join(" "));
    }

    /* ---------------- which page ---------------- */
    function route() {
        if (!grant) return;
        if (grant.kind === "student") {
            const p = local(grant.name);
            if (p) student(p, false); else closed("That profile is not on this computer any more.");
            return;
        }
        const m = /^#student-(\d+)$/.exec(location.hash), p = m && students[m[1] - 1];
        if (p) student(p, true); else classPage();
    }
    function closed(text) {
        grant = null;
        students = [];
        try { sessionStorage.removeItem(R.GRANT); } catch (err) { /* nothing kept */ }
        news.textContent = "";
        start("Keyboard Commander report");
        put(el("p", text), el("p", "A student's report opens from the game: Archive, then the My progress tab. The class page opens from the instructor menu."));
    }
    function touch() {
        clearTimeout(idle);
        if (grant && grant.kind === "class") idle = setTimeout(() => closed("The class page closed after 15 minutes without a key or the mouse."), IDLE_MS);
    }

    try {
        const g = JSON.parse(localStorage.getItem(R.GRANT));
        localStorage.removeItem(R.GRANT);
        if (g && Math.abs(new Date().getTime() - g.made) < GRANT_MS) sessionStorage.setItem(R.GRANT, JSON.stringify(g));
        grant = JSON.parse(sessionStorage.getItem(R.GRANT));
    } catch (err) { grant = null; }
    if (!grant) { closed("There is no report open here."); return; }
    if (grant.kind === "class") roster().forEach(n => { const p = local(n); if (p) add(p); });
    ["keydown", "pointerdown", "pointermove", "scroll", "focusin"].forEach(k => document.addEventListener(k, touch, { passive: true, capture: true }));
    window.addEventListener("hashchange", route);
    let shut = [];
    window.addEventListener("beforeprint", () => { shut = Array.from(document.querySelectorAll("details:not([open])")); shut.forEach(d => { d.open = true; }); });
    window.addEventListener("afterprint", () => shut.forEach(d => { d.open = false; }));
    touch();
    route();
})();
