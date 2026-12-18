// Tuning check for The Core (mission_core.js). Run: node tools/core_sim.js [steady|quick] [wait]
// A simulated player takes `secs` per key (+-30%) and misses `missRate` of keys.
// Prints breaches per stage and the lowest stability, averaged over runs.
const fs = require("fs");
global.window = global; global.KC = { handlers: {}, mission: {} }; global.GAME_DATA = {};
eval(fs.readFileSync(__dirname + "/../mission_core.js", "utf8"));
const S = GAME_DATA.core_stages, DT = 0.05;
const PACE = KC.mission.core.PACES[process.argv[2] || "steady"];
const WAIT = process.argv[3] === "wait";      // this player hears the whole code first
const AVG = KC.mission.core.SAY_MS.reduce((a, b) => a + b) / 10;
// Seconds from the start of a code until digit i has been heard.
const heard = i => (250 + AVG * (i + 1) + PACE.digit * (i - Math.floor(i / 3)) + PACE.group * Math.floor(i / 3)) / 1000;
const lerp = (a, b, p) => a + (b - a) * p;
function stage(s, secs, miss) {
  let st = s.start, done = 0, issued = 0, low = st, t = 0, q = 0, drop = 0, wait = 0, keyT = 0;
  let pos = 0, codeT = 0, codeOn = false, callT = 0, gap = 0;
  const next = () => secs * (0.7 + Math.random() * 0.6);
  if (s.kind === "calls") { issued = 1; keyT = next(); }
  if (s.kind === "stream") { q = 1; issued = 1; keyT = next(); }
  if (s.kind === "codes") { codeOn = true; keyT = next(); }
  while (t < 600) {
    t += DT;
    const p = Math.min(1, done / s.count);
    let rate = lerp(s.drainStart, s.drainEnd, p) + (s.kind === "stream" ? s.perQueued * q : 0);
    if (s.kind === "codes" && codeT < heard(s.digits - 1)) rate *= 0.5;
    if (gap > 0) { gap -= DT; if (gap <= 0 && s.kind === "calls") { issued++; callT = 0; keyT = next(); } if (gap <= 0 && s.kind === "codes") { codeOn = true; pos = 0; codeT = 0; keyT = next(); } continue; }
    st -= rate * DT; low = Math.min(low, st);
    if (st <= 0) return { breach: true, low: 0 };
    if (s.kind === "calls") {
      callT += DT * 1000;
      const win = lerp(s.windowStart, s.windowEnd, (issued - 1) / Math.max(1, s.count - 1));
      keyT -= DT;
      if (callT >= win) { st -= s.timeout; gap = 0.9; if (issued >= s.count) return { breach: st <= 0, low }; continue; }
      if (keyT <= 0) {
        if (Math.random() < miss) { st -= s.miss; keyT = next(); }
        else { st = Math.min(100, st + s.gain); done++; if (issued >= s.count) return { breach: false, low }; gap = 0.25; }
      }
    } else if (s.kind === "stream") {
      drop += DT * 1000;
      if (issued < s.count && drop >= lerp(s.dropStart, s.dropEnd, issued / s.count)) { drop = 0; if (q >= s.maxQueue) st -= s.overflow; else { q++; issued++; } }
      if (q > 0) { keyT -= DT; if (keyT <= 0) { if (Math.random() < miss) st -= s.miss; else { q--; done++; st = Math.min(100, st + s.gain); if (done >= s.count) return { breach: false, low }; } keyT = next(); } }
    } else {
      codeT += DT;
      if (codeT >= heard(WAIT ? s.digits - 1 : pos)) keyT -= DT;
      if (codeOn && keyT <= 0) {
        if (Math.random() < miss) { st -= s.miss; keyT = next() + 0.6; }
        else { pos++; st = Math.min(100, st + s.gainDigit); keyT = next();
          if (pos >= s.digits) { done++; st = Math.min(100, st + s.gainCode); codeOn = false; if (done >= s.count) return { breach: false, low }; gap = 0.7; } }
      }
    }
    if (st <= 0) return { breach: true, low: 0 };
  }
  return { breach: false, low };
}
const players = [[0.8, 0.05], [1.0, 0.10], [1.2, 0.12], [1.5, 0.15], [1.8, 0.18]];
for (const [secs, miss] of players) {
  const out = S.map(s => { let b = 0, low = 0, N = 400; for (let i = 0; i < N; i++) { const r = stage(s, secs, miss); if (r.breach) b++; low += r.low; } return `S${s.id} breach ${(100 * b / N).toFixed(0)}% low ${(low / N).toFixed(0)}`; });
  console.log(`${secs}s/key ${miss * 100}% miss: ${out.join(" | ")}`);
}
