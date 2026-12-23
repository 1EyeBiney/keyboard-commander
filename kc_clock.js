/* kc_clock.js - v3.185.0
 * Stops the whole game and starts it again exactly where it was. Used by the
 * feedback box (kc_feedback.js), which can open in the middle of any mission.
 *
 * It must be the first script on the page: it stands in for setTimeout,
 * setInterval, Date.now, performance.now, AudioContext and audio play(), so no
 * mission needs any code of its own. Until freeze() is called, everything
 * behaves as the browser's own.
 *
 *   KCClock.freeze()   timers, clocks, sounds and music all stop
 *   KCClock.thaw()     they carry on; time spent frozen never happened
 *   KCClock.real       the browser's own timers, for code that runs while frozen
 *   KCClock.since(e)   milliseconds since key event e, on the game's clock
 */

window.KCClock = (function() {
    const real = {
        setTimeout: window.setTimeout.bind(window), clearTimeout: window.clearTimeout.bind(window),
        setInterval: window.setInterval.bind(window), clearInterval: window.clearInterval.bind(window),
        now: performance.now.bind(performance), date: Date.now.bind(Date), play: HTMLMediaElement.prototype.play
    };
    const C = { real: real, frozen: false, offset: 0 };
    let frozenAt = 0;
    const lost = () => Math.round(C.offset + (C.frozen ? real.now() - frozenAt : 0));

    performance.now = () => real.now() - C.offset - (C.frozen ? real.now() - frozenAt : 0);
    Date.now = () => real.date() - lost();
    C.since = (e) => e.timeStamp ? Math.max(0, real.now() - e.timeStamp) : 0;

    /* ---- timers ---- */
    const timers = new Map();
    let nextId = 1000000000;                     // never the same as one of the browser's own

    function arm(t) {
        t.at = real.now();
        if (t.every && t.left === t.ms) t.h = real.setInterval(() => { t.at = real.now(); t.fn(...t.args); }, t.ms);
        else t.h = real.setTimeout(() => {
            if (t.every) { t.left = t.ms; arm(t); }        // back in step after a freeze
            else timers.delete(t.id);
            t.fn(...t.args);
        }, t.left);
    }
    function add(fn, ms, args, every) {
        const t = { id: nextId++, fn: typeof fn === "function" ? fn : () => {}, ms: Math.max(0, Number(ms) || 0), args: args, every: every };
        t.left = t.ms;
        timers.set(t.id, t);
        if (!C.frozen) arm(t);
        return t.id;
    }
    function stop(t) { real.clearTimeout(t.h); real.clearInterval(t.h); }
    function clear(id) {
        const t = timers.get(id);
        if (t) { stop(t); timers.delete(id); } else real.clearTimeout(id);
    }
    window.setTimeout = (fn, ms, ...args) => add(fn, ms, args, false);
    window.setInterval = (fn, ms, ...args) => add(fn, ms, args, true);
    window.clearTimeout = window.clearInterval = clear;

    /* ---- sounds ---- */
    const playing = new Set(), held = new Map();   // held: sound -> [functions waiting for its play()]
    C.onPlay = null;                               // kc_feedback.js notes which clips were heard
    HTMLMediaElement.prototype.play = function() {
        playing.forEach(a => { if (a.paused || a.ended) playing.delete(a); });
        if (C.onPlay) C.onPlay(this);
        if (C.frozen) return new Promise((ok, no) => held.set(this, (held.get(this) || []).concat({ ok: ok, no: no })));
        playing.add(this);
        // Paused by freeze() while still loading is not a failed play: wait for the thaw.
        return real.play.call(this).catch(err => {
            if (!held.has(this)) throw err;
            return new Promise((ok, no) => held.get(this).push({ ok: ok, no: no }));
        });
    };

    const contexts = [];
    let stopped = [];
    ["AudioContext", "webkitAudioContext"].forEach(name => {
        const Native = window[name];
        if (!Native) return;
        window[name] = class extends Native {
            constructor(...args) { super(...args); contexts.push(this); }
        };
    });

    C.freeze = function() {
        if (C.frozen) return;
        frozenAt = real.now();
        C.frozen = true;
        timers.forEach(t => { stop(t); t.left = Math.max(0, t.left - (frozenAt - t.at)); });
        playing.forEach(a => { if (!a.paused && !a.ended) { held.set(a, []); a.pause(); } });
        playing.clear();
        stopped = contexts.filter(c => c.state === "running");
        stopped.forEach(c => c.suspend());
        if (window.speechSynthesis) window.speechSynthesis.pause();
    };

    C.thaw = function() {
        if (!C.frozen) return;
        C.offset += real.now() - frozenAt;
        C.frozen = false;
        stopped.forEach(c => c.resume());
        const sounds = new Map(held);
        held.clear();
        sounds.forEach((waiting, a) => {
            playing.add(a);
            real.play.call(a).then(() => waiting.forEach(w => w.ok()), err => waiting.forEach(w => w.no(err)));
        });
        timers.forEach(arm);
        if (window.speechSynthesis) window.speechSynthesis.resume();
    };

    // First in line for every key, before any other script's listener.
    ["keydown", "keyup"].forEach(type => window.addEventListener(type, (e) => {
        if (window.KC && KC.feedback) KC.feedback.key(e);
    }, true));

    return C;
})();
