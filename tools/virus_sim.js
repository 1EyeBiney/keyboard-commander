// Tuning check for The Virus (mission_virus.js). Run: node tools/virus_sim.js
// A simulated player takes `secs` per small letter (+-30%), CAP times that for
// a capital (two hands), misses `miss` of keys and uses the wrong Shift on
// `zap` of capitals. Corrections and zap lines freeze the fight, so they cost
// only their points. Prints how often each stage has an outbreak, and the
// average highest infection.
const fs = require("fs");
global.window = global; global.KC = { handlers: {}, mission: {} }; global.GAME_DATA = {};
eval(fs.readFileSync(__dirname + "/../mission_virus.js", "utf8"));
// Infection speed: node tools/virus_sim.js fast
const SPEED = GAME_DATA.virus_options.speed.choices.find(c => c.id === (process.argv[2] || "steady"));
const S = GAME_DATA.virus_stages.map(s => Object.assign({}, s, {
  riseStart: s.riseStart * SPEED.rise, riseEnd: s.riseEnd * SPEED.rise, perQueued: (s.perQueued || 0) * SPEED.rise,
  windowStart: s.windowStart * SPEED.window, windowEnd: s.windowEnd * SPEED.window, dropStart: s.dropStart * SPEED.drop, dropEnd: s.dropEnd * SPEED.drop })), DT = 0.05, CAP = 1.3, ZAP = KC.mission.virus.ZAP_RISE;
const lerp = (a, b, p) => a + (b - a) * p;
function stage(s, secs, miss, zap) {
  let inf = s.start, hi = inf, t = 0, done = 0, issued = 0, q = 0, drop = 0, callT = 0, gap = 0, pos = 0;
  const isCap = () => s.kind === "calls" || (s.kind === "stream" ? Math.random() < s.capitals / s.count : pos === 0);
  let cap = isCap();
  // Stage 3: the fight waits while Belle says the name and its first letter.
  // After that she gives each letter, about 0.55 s to hear.
  const next = () => secs * (cap ? CAP : 1) * (0.7 + Math.random() * 0.6) + (s.kind === "names" && pos > 0 ? 0.55 : 0);
  let keyT = next(), len = 3 + Math.floor(Math.random() * 4);
  if (s.kind !== "names") { issued = 1; q = 1; }
  const up = x => { inf += x; hi = Math.max(hi, inf); };
  while (t < 900) {
    t += DT;
    let rate = lerp(s.riseStart, s.riseEnd, Math.min(1, done / s.count)) + (s.kind === "stream" ? s.perQueued * q : 0);
    up(rate * DT);
    if (inf >= 100) return { out: true, hi: 100, t };
    if (gap > 0) { gap -= DT; if (gap <= 0) { if (s.kind === "calls") { issued++; callT = 0; } pos = 0; cap = isCap(); keyT = next(); } continue; }
    if (s.kind === "calls") {
      callT += DT * 1000;
      if (callT >= lerp(s.windowStart, s.windowEnd, (issued - 1) / (s.count - 1))) { up(s.timeout); if (inf >= 100) return { out: true, hi: 100, t }; if (issued >= s.count) break; gap = 1.2; continue; }
    } else if (s.kind === "stream") {
      drop += DT * 1000;
      if (issued < s.count && drop >= lerp(s.dropStart, s.dropEnd, issued / s.count)) { drop = 0; if (q >= s.maxQueue) up(s.overflow); else { q++; issued++; } }
      if (!q) continue;
    }
    keyT -= DT;
    if (keyT > 0) continue;
    if (Math.random() < miss) { up(s.miss); if (inf >= 100) return { out: true, hi: 100, t }; keyT = next(); continue; }
    if (cap && Math.random() < zap) up(ZAP);
    if (s.kind === "calls") { inf = Math.max(0, inf - s.cure); done++; if (issued >= s.count) break; gap = 0.25; }
    else if (s.kind === "stream") { inf = Math.max(0, inf - s.cure); q--; done++; if (done >= s.count) break; cap = isCap(); keyT = next(); }
    else {
      inf = Math.max(0, inf - s.cureLetter); pos++; cap = false; keyT = next();
      if (pos >= len) { inf = Math.max(0, inf - s.cureName); done++; if (done >= s.count) break; len = 3 + Math.floor(Math.random() * 4); gap = 0.6; }
    }
  }
  return { out: false, hi, t };
}
for (const [secs, miss, zap] of [[0.6, 0.05, 0.1], [0.8, 0.08, 0.2], [1.0, 0.10, 0.3], [1.2, 0.12, 0.3], [1.5, 0.15, 0.4], [1.8, 0.18, 0.5]]) {
  const N = 1000;
  console.log(`${secs}s/key ${Math.round(miss * 100)}% miss ${Math.round(zap * 100)}% wrong Shift: ` + S.map(s => {
    let o = 0, h = 0, t = 0;
    for (let i = 0; i < N; i++) { const r = stage(s, secs, miss, zap); if (r.out) o++; h += r.hi; t += r.t; }
    return `S${s.id} outbreak ${(100 * o / N).toFixed(0)}% high ${(h / N).toFixed(0)} (${(t / N).toFixed(0)}s)`;
  }).join(" | "));
}
