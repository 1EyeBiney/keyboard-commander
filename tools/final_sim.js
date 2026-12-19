// Tuning check for The Final Exam. Run: node tools/final_sim.js [fast]
// A simulated player needs `think` seconds to find a called key and `line`
// seconds per character in a whole line (25 words per minute is 0.48), each
// +-40%, and misses `miss` of keys. The meter is frozen while anything is said,
// as in the game. Prints how often each wave restarts, and its highest meter.
const fs = require("fs");
global.window = global; global.KC = { handlers: {}, mission: { advance: {} } }; global.GAME_DATA = {};
eval(fs.readFileSync(__dirname + "/../mission_final.js", "utf8"));
const FAST = process.argv[2] === "fast", RISE = FAST ? 1.5 : 1, WIN = FAST ? 0.85 : 1;   // kc_boss_options.js
const S = GAME_DATA.final_stages, lerp = (a, b, p) => a + (b - a) * p;

function wave(s, think, line, miss) {
    let m = s.start, hi = m, dead = false, outs = 0;
    const t = x => x * (0.6 + Math.random() * 0.8);
    const add = x => { m = Math.max(0, m + x); hi = Math.max(hi, m); if (m >= 100) dead = true; };
    if (s.kind === "queue") {
        let now = 0, issued = 1, q = 1, done = 0, nextDrop = WIN * s.dropStart / 1000, free = t(think);
        while (done < s.count && !dead) {
            now += 0.05;
            if (q) add(RISE * 0.05 * (lerp(s.riseStart, s.riseEnd, done / s.count) + s.perQueued * q));
            if (issued < s.count && now >= nextDrop) { if (!q) free = now + t(think); q += 1; issued += 1; nextDrop = now + WIN * lerp(s.dropStart, s.dropEnd, issued / s.count) / 1000; }
            if (q && now >= free) {
                if (Math.random() < miss) add(s.miss); else { q -= 1; done += 1; add(-s.cure); }
                free = now + t(think);
            }
        }
        return { dead, hi };
    }
    for (let i = 0; i < s.count && !dead; i++) {
        const rate = RISE * lerp(s.riseStart, s.riseEnd, i / s.count);
        if (s.kind === "race") {                             // the first key needs some thought, then typing
            const len = 4 + Math.round(3 * i / (s.count - 1));
            const step = WIN * lerp(s.botStart, s.botEnd, i / (s.count - 1)) / 1000;
            let clock = 0, lost = false;
            for (let k = 0; k < len && !dead && !lost; k++) {
                const sec = k === 0 ? t(think * 0.6) : t(line * 1.3);
                if (clock + sec >= step * len) { add(rate * (step * len - clock) + s.timeout); lost = true; break; }
                clock += sec; add(rate * sec);
                if (Math.random() < miss) add(s.miss);
                add(-s.cureLetter);
            }
            if (!lost && !dead) add(-s.cureDone);
            continue;
        }
        if (s.kind === "lines" || s.kind === "codes") {
            const len = s.kind === "lines" ? GAME_DATA.final_answers[i].length : 4;
            const sec = s.kind === "lines" ? line : Math.max(0.5, think * 0.5);
            for (let k = 0; k < len && !dead; k++) {
                add(rate * t(sec));
                if (Math.random() < miss) { add(s.miss); add(rate * t(sec)); }
                add(-s.cureLetter);
            }
            if (!dead) add(-s.cureDone);
            else if (s.kind === "lines" && outs < 50) { outs += 1; dead = false; m = s.start; i -= 1; }   // back to this line
            continue;
        }
        let left = WIN * lerp(s.windowStart, s.windowEnd, i / (s.count - 1)) / 1000;
        while (!dead) {
            const k = t(think);
            if (k >= left) { add(rate * left + s.timeout); break; }
            left -= k; add(rate * k);
            if (Math.random() >= miss) { if (!dead) add(-s.cure); break; }
            add(s.miss);
        }
    }
    return { dead, hi, outs };
}

const N = 4000;
for (const [name, think, line, miss] of [["strong, 40 wpm", 0.9, 0.3, 0.05], ["steady, 30 wpm", 1.3, 0.4, 0.1],
    ["just passing, 25 wpm 85%", 1.7, 0.48, 0.15], ["slow, 20 wpm 80%", 2.2, 0.6, 0.2], ["struggling, 15 wpm 75%", 2.8, 0.8, 0.25]]) {
    let total = 0;
    const out = S.map(s => {
        let o = 0, h = 0, l = 0;
        for (let i = 0; i < N; i++) { const r = wave(s, think, line, miss); o += r.dead ? 1 : 0; h += r.hi; l += r.outs || 0; }
        const p = o / N;
        if (s.kind === "lines") { total += l / N; return `stage 6 ${(l / N).toFixed(1)} line restarts (${Math.round(h / N)})`; }
        total += p < 1 ? p / (1 - p) : Infinity;             // restarts before it is passed
        return `${s.kind} ${Math.round(100 * p)}% (${Math.round(h / N)})`;
    });
    console.log(`${name}: ${out.join(" | ")} | restarts in a win, at most ${total.toFixed(1)}`);
}
