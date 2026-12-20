/* kc_skip_ask.js - v3.167.0 (Brian, 2026-12-20)
 * Yes or no questions, asked with Y and N:
 *   - Escape in a cut scene pauses it and asks "Skip this scene?".
 *   - A new cadet is asked "Play the tutorial?".
 * While a question is up the status is SCENE_ASK, and KC.input sends every key here.
 *
 * Scene code times its gaps with KC.skipAsk.later(ms, fn) in place of setTimeout,
 * so a question freezes them and they go on from where they were.
 */

KC.skipAsk = {
    on: false,
    CARRY_ON_MS: 900,        // "Carrying on." is said before the scene talks again

    /* opts: text    spoken, and shown on screen
     *       yes     function for Y
     *       no      function for N, after everything held is running again
     *       hold    sounds (Audio elements) to pause with the question; leave out when no scene is playing
     *       escape  true: a second Escape means N */
    ask: function(opts) {
        if (this.on) return;
        this.on = true;
        this.opts = opts;
        this.closing = false;
        this.back = KC.state.status;
        this.held = null;
        if (opts.hold) this._hold(opts.hold);
        KC.state.status = "SCENE_ASK";
        this._show(opts.text);
        KC.core.announce(opts.text, true);
    },

    key: function(e) {
        if (["F5", "F11", "F12"].includes(e.key) || (e.ctrlKey && e.key.toLowerCase() === "r")) return;
        e.preventDefault();
        if (e.repeat || this.closing) return;
        const k = e.key.toLowerCase();
        if (k === "y") { KC.audio.playSound('click'); this._yes(); }
        else if (k === "n" || (k === "escape" && this.opts.escape)) this._no();
        else KC.core.announce(this.opts.text, true);
    },

    _close: function() {
        this.on = false;
        this.opts = null;
        this._show(null);
        KC.state.status = this.back;
    },

    _yes: function() {
        const o = this.opts;
        this._timers = [];                                   // the scene is over: nothing held may run
        const ctx = this.held && this.held.ctx;
        this.held = null;
        this._close();
        o.yes();
        if (ctx) ctx.resume();
    },

    _no: function() {
        const o = this.opts;
        if (!this.held) { this._close(); o.no(); return; }
        this.closing = true;
        KC.core.announce("Carrying on.", true);
        this._show(null);
        setTimeout(() => {
            this._close();
            const h = this.held;
            this.held = null;
            if (h.ctx) h.ctx.resume();
            h.sounds.forEach(a => { const p = a.play(); if (p && p.catch) p.catch(() => {}); });
            (this._timers || []).forEach(t => this._arm(t));
            if (o.no) o.no();
        }, this.CARRY_ON_MS);
    },

    _hold: function(sounds) {
        const voice = KC.audio.activeAudio;                  // may already be paused: focus left the page
        const list = sounds.filter(a => a && a !== voice && !a.paused && !a.ended);
        if (voice && !voice.ended) list.push(voice);
        list.forEach(a => a.pause());
        const ctx = KC.audio.ctx && KC.audio.ctx.state === "running" ? KC.audio.ctx : null;
        if (ctx) ctx.suspend();
        this.held = { sounds: list, ctx: ctx };
        (this._timers || []).forEach(t => {
            clearTimeout(t.h);
            t.left = Math.max(0, t.left - (Date.now() - t.at));
        });
    },

    // Is this clip only waiting for an answer? (kc_audio.js: not a failed play.)
    holds: function(audio) { return !!(this.held && this.held.sounds.includes(audio)); },

    later: function(ms, fn) {
        const t = { left: ms, fn: fn };
        this._timers = (this._timers || []).concat(t);
        if (!this.held) this._arm(t);
    },
    waiting: function() { return !!(this._timers && this._timers.length); },
    _arm: function(t) {
        t.at = Date.now();
        t.h = setTimeout(() => {
            this._timers = this._timers.filter(x => x !== t);
            t.fn();
        }, t.left);
    },

    // The question on screen. Hidden from screen readers, which hear it.
    _show: function(text) {
        let box = document.getElementById("scene-ask");
        if (!box) {
            if (!text) return;
            box = document.createElement("div");
            box.id = "scene-ask";
            box.setAttribute("aria-hidden", "true");
            document.body.appendChild(box);
        }
        box.hidden = !text;
        box.textContent = text || "";
    }
};
