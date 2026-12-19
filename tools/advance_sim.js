// Tuning check for The Armada's Advance Guard. Run: node tools/advance_sim.js
// A simulated player takes `secs` per key (+-40%), counted from the end of the
// prompt, and misses `miss` of keys. The meter is frozen while anything is
// said, as in the game. Prints how often each stage restarts, and the highest
// meter. Add "fast" for the harder Upgrade speed. Letters and digits in Stage 3 take the same time as symbols.
const fs = require("fs");
global.window = global; global.KC = { handlers: {}, mission: { virus: {} } }; global.GAME_DATA = {};
eval(fs.readFileSync(__dirname + "/../mission_advance.js", "utf8"));
const FAST = process.argv[2] === "fast", RISE = FAST ? 1.5 : 1, WIN = FAST ? 0.85 : 1;   // kc_boss_options.js
const S = GAME_DATA.advance_stages, lerp = (a, b, p) => a + (b - a) * p;
function stage(s, secs, miss) {
  let m = s.start, hi = m;
  const key = () => secs * (0.6 + Math.random() * 0.8);
  const add = x => { m = Math.max(0, m + x); hi = Math.max(hi, m); return m >= 100; };
  for (let i = 0; i < s.count; i++) {
    const rate = RISE * lerp(s.riseStart, s.riseEnd, i / s.count);
    if (s.kind === "orders") {
      const len = 2 + Math.floor(Math.random() * 3);
      for (let k = 0; k < len; k++) {
        do { if (add(rate * (key() + 0.15))) return { out: 1, hi: 100 }; if (Math.random() >= miss) break; if (add(s.miss)) return { out: 1, hi: 100 }; } while (true);
        add(-s.cureLetter);
      }
      add(-s.cureName); if (add(rate * 0.6)) return { out: 1, hi: 100 };
      continue;
    }
    const win = WIN * lerp(s.windowStart, s.windowEnd, i / (s.count - 1)) / 1000;
    for (let t = 0; t < (s.kind === "duet" ? 2 : 1); t++) {
      let left = win, ok = false;
      while (true) {
        const k = key();
        if (k >= left) { if (add(rate * left + s.timeout)) return { out: 1, hi: 100 }; break; }
        left -= k; if (add(rate * k)) return { out: 1, hi: 100 };
        if (Math.random() >= miss) { ok = true; break; }
        if (add(s.miss)) return { out: 1, hi: 100 };
      }
      if (ok) { add(-s.cure); add(rate * 0.3); break; }
    }
  }
  return { out: 0, hi };
}
for (const [secs, miss] of [[1, 0.08], [1.5, 0.1], [2, 0.15], [2.5, 0.2], [3, 0.2], [3.5, 0.25]]) {
  const N = 4000;
  console.log(`${secs}s/key ${Math.round(miss * 100)}% miss: ` + S.map(s => {
    let o = 0, h = 0; for (let i = 0; i < N; i++) { const r = stage(s, secs, miss); o += r.out; h += r.hi; }
    return `S${s.id} restart ${(100 * o / N).toFixed(0)}% high ${(h / N).toFixed(0)}`;
  }).join(" | "));
}
