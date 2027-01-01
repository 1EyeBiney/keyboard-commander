/* kc_ear.js - v3.210.0
 * KC.ear: sound with a direction, for the Away Missions (mission_away.js) and
 * listening_test.html. The idea and the numbers come from Headless Space Sim.
 *
 * - Direction is the browser's HRTF panner. Azimuth 0 is straight ahead, 90 is
 *   right, -90 is left, 180 is behind. Never up or down: that cue is too weak.
 * - Sounds behind are muffled (KC.ear.muffle, 0 to 1), because HRTF alone can
 *   hardly tell front from back.
 * - One Ear mode (KC.ear.one) has no direction. What is ahead is loud and clear,
 *   what is behind is soft and dull, the same in both ears.
 * - Exception to the audio rule: recorded voices go through Web Audio here,
 *   which a screen reader can't duck. That is safe only because the missions
 *   never play a sound while there is something to read.
 * - Every sound ends in one limiter, so a crowd is never louder than one voice.
 */

KC.ear = {
    one: false,
    muffle: 1,
    out: null,
    live: [],                 // every source that is playing
    buffers: {},              // clip and synth buffers
    DIR: "audio/mg_away/",

    ctx: function() {
        if (!KC.audio.ctx) KC.audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const c = KC.audio.ctx;
        if (c.state === "suspended" && !(window.KCClock && KCClock.frozen)) c.resume();
        if (!this.out || this.out.context !== c) {
            this.out = c.createGain();
            this.limit = c.createDynamicsCompressor();
            this.limit.threshold.value = -14; this.limit.knee.value = 6; this.limit.ratio.value = 12;
            this.limit.attack.value = 0.004; this.limit.release.value = 0.15;
            // The browser's limiter turns everything up by about 8 decibels; this takes it back.
            this.after = c.createGain(); this.after.gain.value = 0.55;
            this.out.connect(this.limit); this.limit.connect(this.after); this.after.connect(c.destination);
        }
        return c;
    },
    now: function() { return this.ctx().currentTime; },
    // How long after currentTime a sound is really heard (Bluetooth headphones can be slow).
    // The player's own measurement from Calibrate timing already has the browser's delay in it, so it is one or the other.
    lag: function() { const c = this.ctx(), own = ((KC.state.profile || {}).settings || {}).engine; if (own && typeof own.offset === "number") return own.offset; return Math.min(0.5, (c.outputLatency || 0) + (c.baseLatency || 0)); },

    /* ---------------- clips ---------------- */

    load: function(id) {
        if (this.buffers[id]) return Promise.resolve(this.buffers[id]);
        if (this.MAKERS[id]) return Promise.resolve(this.synth(id));
        const c = this.ctx();
        return fetch(`${this.DIR}${id}.mp3`).then(r => { if (!r.ok) throw new Error(`${id}: ${r.status}`); return r.arrayBuffer(); })
            .then(b => c.decodeAudioData(b)).then(b => (this.buffers[id] = b));
    },
    loadAll: function(ids) { return Promise.all(ids.map(id => this.load(id))); },

    /* ---------------- playing ---------------- */

    _wrap: function(deg) { return ((deg + 180) % 360 + 360) % 360 - 180; },
    // 1 straight ahead, 0 directly behind.
    _front: function(az) { return (1 + Math.cos(az * Math.PI / 180)) / 2; },
    _cutoff: function(az, d) {
        const f = this._front(az), haze = Math.min(1, 6 / Math.max(6, d || 1));
        const behind = this.one ? 900 + 17100 * f * f : 18000 - (18000 - 1100) * this.muffle * Math.min(1, Math.max(0, (0.5 - f) * 2.5));
        return Math.max(500, behind * haze);
    },
    _gain: function(az, d) { return (1.6 / (0.6 + (d || 1))) * (this.one ? 0.3 + 0.7 * this._front(az) : 1); },
    _xz: function(az) { const r = az * Math.PI / 180; return [Math.sin(r), -Math.cos(r)]; },

    /* o: { az, d (steps away, 1 is close), gain, loop, at (context time), offset,
     *      flat (voices in One Ear: no softening by direction), detune }
     * Returns a source: { place(az, d), setGain(g), stop(), end (context time) }. */
    play: function(buf, o) {
        const c = this.ctx(), E = this;
        if (typeof buf === "string") buf = this.buffers[buf] || this.synth(buf);
        o = Object.assign({ az: 0, d: 1, gain: 1, at: c.currentTime + 0.03 }, o);
        const src = c.createBufferSource(), lp = c.createBiquadFilter(), dist = c.createGain(), vol = c.createGain();
        src.buffer = buf; src.loop = !!o.loop;
        if (o.rate) src.playbackRate.value = o.rate;
        lp.type = "lowpass"; lp.Q.value = 0.3;
        vol.gain.value = o.gain;
        src.connect(lp); lp.connect(dist); dist.connect(vol);
        let pan = null;
        if (this.one) vol.connect(this.out);
        else {
            pan = c.createPanner();
            pan.panningModel = "HRTF"; pan.distanceModel = "linear"; pan.rolloffFactor = 0;
            vol.connect(pan); pan.connect(this.out);
        }
        const s = { src, lp, dist, vol, pan, az: o.az, d: o.d, flat: o.flat, end: o.loop ? Infinity : o.at + buf.duration / (o.rate || 1) };
        s.place = function(az, d, soon) {
            s.az = az; if (d !== undefined) s.d = d;
            const [x, z] = E._xz(az), t = c.currentTime, set = (p, v) => { if (soon) p.value = v; else p.setTargetAtTime(v, t, 0.03); };
            set(lp.frequency, s.flat && E.one ? 18000 : E._cutoff(az, s.d));
            set(dist.gain, s.flat && E.one ? 1 : E._gain(az, s.d));
            if (pan) { set(pan.positionX, x); set(pan.positionZ, z); }
        };
        s.setGain = (g, tc) => vol.gain.setTargetAtTime(g, c.currentTime, tc || 0.03);
        s.stop = function() {
            if (s.dead) return;
            s.dead = true;
            vol.gain.cancelScheduledValues(c.currentTime);
            vol.gain.setTargetAtTime(0, c.currentTime, 0.012);
            try { src.stop(c.currentTime + 0.08); } catch (err) { /* never started */ }
        };
        src.onended = () => { s.dead = true; this.live = this.live.filter(x => x !== s); try { (pan || vol).disconnect(); } catch (err) {} };
        s.place(o.az, o.d, true);
        if (pan) pan.positionY.value = 0;
        src.start(o.at, o.offset || 0);
        this.live.push(s);
        return s;
    },

    /* Drives a looping sound along a straight line in front of the listener.
     * o: { from, to (side to side, in steps; negative is left), depth, secs, at,
     *      gain, gap: [start, end] in seconds, where it is silent }
     * One Ear hears the same distance and pitch, without direction. */
    drive: function(id, o) {
        const c = this.ctx(), at = o.at || c.currentTime + 0.05, n = Math.max(8, Math.round(o.secs * 40));
        const s = this.play(id, { loop: true, at: at, gain: 0, az: 0, d: o.depth, flat: true });
        const X = [], Z = [], G = [], F = [], R = [], v = (o.to - o.from) / o.secs;
        for (let i = 0; i <= n; i++) {
            const x = o.from + (o.to - o.from) * i / n, d = Math.hypot(x, o.depth), t = o.secs * i / n;
            X.push(x / d); Z.push(-o.depth / d);
            const fade = Math.min(1, t / 0.12, (o.secs - t) / 0.12), silent = o.gap && t > o.gap[0] && t < o.gap[1];
            G.push(silent ? 0 : Math.max(0, fade) * (o.gain || 1) * 2.6 / (0.6 + d));
            F.push(Math.min(18000, 18000 * 9 / Math.max(9, d * 1.5)));
            R.push(1 / (1 + (v * x / d) / 90));                // Doppler, stronger than real life
        }
        const curve = (p, a) => { p.cancelScheduledValues(0); p.setValueCurveAtTime(new Float32Array(a), at, o.secs); };
        curve(s.vol.gain, G); curve(s.lp.frequency, F); curve(s.src.playbackRate, R);
        s.dist.gain.cancelScheduledValues(0); s.dist.gain.value = 1;
        if (s.pan) { curve(s.pan.positionX, X); curve(s.pan.positionZ, Z); }
        s.src.stop(at + o.secs + 0.05);
        s.start = at; s.end = at + o.secs;
        return s;
    },

    /* Waits in the center for o.hold seconds, then flies off one way, always at the same speed.
     * o: { dir: "left", "right", "ahead", "behind", or "closer" and "away" (One Ear), hold, at, gain,
     *      street (the center is the road in front of you, not right above you), muffle (behind you, 0 to 1) }
     * s.go is the moment it starts to move. */
    FLY: { left: [-1, 0], right: [1, 0], ahead: [0, -1], behind: [0, 1] },
    fly: function(id, o) {
        const at = o.at || this.now() + 0.05, secs = o.hold + 6.5, n = Math.round(secs * 50), way = this.FLY[o.dir], sign = o.dir === "closer" ? -1 : 1;
        const s = this.play(id, { loop: true, at, gain: 0, az: 0, d: 1, flat: true, offset: Math.random() * 3 });
        const X = [], Y = [], Z = [], G = [], F = [], R = [];
        let was = null;
        for (let i = 0; i <= n; i++) {
            const t = secs * i / n, go = Math.max(0, t - o.hold), m = Math.min(14, 6 * go);
            let x = 0, y = 0, z = 0, d;
            if (!way) d = Math.max(0.5, Math.min(14, 3 * Math.exp(sign * 1.3 * go)));
            else {
                x = way[0] * m; y = o.street ? 0 : 1.5; z = way[1] * m - (o.street ? 2.5 : 0);
                d = Math.hypot(x, y, z);
            }
            const v = was === null ? 0 : (d - was) * n / secs;
            was = d;
            X.push(x / d); Y.push(y / d); Z.push(way ? z / d : -1);
            G.push(Math.min(1, t / 0.12, (secs - t) / 0.12) * (o.gain || 1) * 2.6 / (0.6 + d));
            const back = Math.max(0, z / d), haze = 9 / Math.max(9, d * 1.5);
            F.push(Math.max(500, (18000 - 16900 * (o.muffle === undefined ? 1 : o.muffle) * Math.min(1, back * 1.25)) * haze));
            R.push(1 / (1 + v / 90));
        }
        const curve = (p, a) => { p.cancelScheduledValues(0); p.setValueCurveAtTime(new Float32Array(a), at, secs); };
        curve(s.vol.gain, G); curve(s.lp.frequency, F); curve(s.src.playbackRate, R);
        s.dist.gain.cancelScheduledValues(0); s.dist.gain.value = 1;
        if (s.pan) { curve(s.pan.positionX, X); curve(s.pan.positionY, Y); curve(s.pan.positionZ, Z); }
        s.src.stop(at + secs + 0.05);
        s.go = at + o.hold; s.end = at + secs;
        return s;
    },

    /* Like fly, but s.turn(way) sends it off another way from wherever it is. It stays at one height, so it
     * can pass right over you. Moved by a timer, because nobody knows when the next turn comes. */
    rove: function(id, o) {
        const c = this.ctx(), at = c.currentTime + 0.05, p = [0, 0], s = this.play(id, { loop: true, at, gain: 0, az: 0, d: 1, flat: true });
        let way = this.FLY[o.dir], t0 = at + o.hold, was = null;
        s.p = p; s.go = t0;
        s.turn = dir => { way = this.FLY[dir]; s.go = Math.max(c.currentTime, t0); return s.go; };
        const tick = () => {
            if (s.dead) { clearInterval(timer); return; }
            const t = c.currentTime, dt = Math.max(0, t - t0), set = (q, v) => q.setTargetAtTime(v, t, 0.02);
            if (dt > 0) { t0 = t; p[0] += way[0] * o.speed * dt; p[1] += way[1] * o.speed * dt; }
            const d = Math.hypot(p[0], 1.5, p[1]), v = was && t > was[1] ? (d - was[0]) / (t - was[1]) : 0, back = Math.max(0, p[1] / d);
            was = [d, t];
            set(s.vol.gain, t < at ? 0 : (o.gain || 1) * 2.6 / (0.6 + d));
            set(s.lp.frequency, Math.max(500, (18000 - 16900 * o.muffle * Math.min(1, back * 1.25)) * 9 / Math.max(9, d * 1.5)));
            s.src.playbackRate.setTargetAtTime(1 / (1 + v / 45), t, 0.04);
            if (s.pan) { set(s.pan.positionX, p[0] / d); set(s.pan.positionY, 1.5 / d); set(s.pan.positionZ, p[1] / d); }
        };
        s.dist.gain.cancelScheduledValues(0); s.dist.gain.value = 1;
        const timer = setInterval(tick, 20);
        tick();
        return s;
    },

    // Silence while the screen reader talks; the sounds carry on underneath.
    hush: function(on) { const c = this.ctx(); this.out.gain.cancelScheduledValues(0); this.out.gain.setTargetAtTime(on ? 0 : 1, c.currentTime, 0.04); },
    stopAll: function() {
        this.live.slice().forEach(s => s.stop());
        this.live = [];
        if (this.out) this.hush(false);
    },

    /* ---------------- made sounds ---------------- */

    // A buffer from a function of time. Steady sounds sit a little under the voices.
    _make: function(secs, fn, loop) {
        const c = this.ctx(), sr = c.sampleRate, n = Math.round(secs * sr), f = loop ? Math.round(0.08 * sr) : 0;
        const raw = new Float32Array(n + f);
        for (let i = 0; i < n + f; i++) raw[i] = fn(i / sr, i);
        const buf = c.createBuffer(1, n, sr), a = buf.getChannelData(0);
        for (let i = 0; i < n; i++) a[i] = i < f ? raw[i] * (i / f) + raw[n + i] * (1 - i / f) : raw[i];   // no click where it loops
        let sum = 0, peak = 0;
        for (let i = 0; i < n; i++) { sum += a[i] * a[i]; peak = Math.max(peak, Math.abs(a[i])); }
        const g = Math.min((loop ? 0.045 : 0.07) / Math.sqrt(sum / n || 1), 0.6 / (peak || 1));
        for (let i = 0; i < n; i++) a[i] *= g;
        return buf;
    },
    synth: function(id) {
        if (!this.buffers[id]) { const m = this.MAKERS[id]; this.buffers[id] = this._make(m.secs, m.fn(), m.loop !== false); }
        return this.buffers[id];
    },
    // Helpers for the makers: noise, low-passed noise, a decaying burst.
    noise: () => Math.random() * 2 - 1,
    soft: function(k) { let y = 0; return () => (y += k * (Math.random() * 2 - 1 - y)); },
    TAU: Math.PI * 2,

    /* Five notes (MIDI numbers) as a buffer, `beat` seconds each. late: { note, secs }
     * holds everything from that note on back a little. */
    tune: function(notes, beat, late) {
        const T = this.TAU, starts = notes.map((n, i) => i * beat + (late && i >= late.note ? late.secs : 0));
        return this._make(starts[starts.length - 1] + beat + 0.25, t => {
            let v = 0;
            for (let i = 0; i < notes.length; i++) {
                const u = t - starts[i];
                if (u < 0 || u > beat + 0.2) continue;
                const f = 440 * Math.pow(2, (notes[i] - 69) / 12), env = Math.min(1, u / 0.008) * Math.exp(-u * 3.2) * Math.min(1, (beat + 0.2 - u) / 0.05);
                v += env * (Math.sin(T * f * u) + 0.35 * Math.sin(2 * T * f * u) + 0.15 * Math.sin(3 * T * f * u));
            }
            return v;
        });
    }
};

(function() {
    const E = KC.ear, T = E.TAU, N = E.noise, burst = (u, k) => u < 0 ? 0 : Math.exp(-u * k);
    const harm = (t, f, n, tilt) => { let v = 0; for (let i = 1; i <= n; i++) v += Math.sin(T * f * i * t + i) / Math.pow(i, tilt); return v; };
    E.MAKERS = {
        // Steady sounds have some hiss in them: the ear needs high notes to tell front from back.
        hum:      { secs: 4, fn: () => { const s = E.soft(0.6); return t => (harm(t, 220, 14, 0.9) * 0.5 + s() * 0.5) * (0.75 + 0.25 * Math.sin(T * 2 * t)); } },
        steam:    { secs: 5, fn: () => { let last = 0; return t => { const n = N(), h = n - last; last = n; return h * (0.7 + 0.3 * Math.sin(T * 0.4 * t)); }; } },
        tick:     { secs: 2, fn: () => t => { const u = t % 0.5, hi = Math.floor(t / 0.5) % 2; return N() * burst(u, 160) + Math.sin(T * (hi ? 2100 : 1700) * u) * burst(u, 90) * 0.8; } },
        gurgle:   { secs: 4, fn: () => { const p = Array.from({ length: 34 }, () => [Math.random() * 3.9, 300 + Math.random() * 900]), s = E.soft(0.3); return t => p.reduce((v, [a, f]) => { const u = t - a; return u < 0 || u > 0.15 ? v : v + Math.sin(T * (f * u + f * 3 * u * u)) * burst(u, 28); }, s() * 0.25); } },
        fan:      { secs: 2, fn: () => { const s = E.soft(0.35); return t => s() * (0.6 + 0.4 * Math.sin(T * 9 * t)) + 0.15 * Math.sin(T * 130 * t); } },
        musicbox: { secs: 4, fn: () => { const n = [84, 88, 91, 88, 86, 89, 93, 89]; return t => { let v = 0; for (let i = 0; i < 8; i++) { const u = t - i * 0.5, f = 440 * Math.pow(2, (n[i] - 69) / 12); if (u >= 0) v += (Math.sin(T * f * u) + 0.4 * Math.sin(T * f * 2.76 * u) * burst(u, 8)) * burst(u, 5); } return v + N() * 0.01; }; } },
        buzz:     { secs: 2, fn: () => t => (((t * 120) % 1) * 2 - 1) * 0.5 * (Math.sin(T * 1.5 * t) > -0.7 ? 1 : 0.15) + N() * 0.08 },
        drip:     { secs: 3, fn: () => t => { const u = (t % 1.0) - 0.1; return u < 0 ? 0 : Math.sin(T * (700 * u + 4000 * u * u)) * burst(u, 30) + N() * 0.5 * burst(u, 150); } },

        // A pedestrian signal: a short tick once a second while it waits, and eight a second for walk.
        aps_wait: { secs: 1, fn: () => t => { const u = t - 0.1; return u < 0 || u > 0.12 ? 0 : (Math.sin(T * 880 * u) + 0.5 * Math.sin(T * 1760 * u) + 0.3 * Math.sin(T * 2640 * u)) * burst(u, 45) + N() * 0.4 * burst(u, 300); } },
        aps_walk: { secs: 1, fn: () => t => { const u = (t % 0.125) - 0.01; return u < 0 ? 0 : (Math.sin(T * 880 * u) + 0.6 * Math.sin(T * 1760 * u) + 0.4 * Math.sin(T * 3520 * u)) * burst(u, 70) + N() * 0.6 * burst(u, 350); } },

        car:      { secs: 2, fn: () => { const s = E.soft(0.5); return t => harm(t, 75, 10, 1) * 0.35 + s() * 0.8; } },
        truck:    { secs: 2, fn: () => { const s = E.soft(0.25); return t => harm(t, 42, 16, 0.8) * 0.4 * (0.7 + 0.3 * Math.sin(T * 7 * t)) + s() * 0.7 + N() * 0.6 * burst(t % 0.4, 60); } },
        tram:     { secs: 2, fn: () => { const s = E.soft(0.4); return t => harm(t, 160, 8, 1.1) * 0.35 + 0.25 * Math.sin(T * 940 * t) + s() * 0.5; } },
        bike:     { secs: 2, fn: () => { const s = E.soft(0.5); return t => N() * burst(t % (1 / 14), 220) + s() * 0.15; } },
        signal:   { secs: 4, fn: () => { const s = E.soft(0.6); return t => Math.sin(T * 520 * t + 3 * Math.sin(T * 5 * t)) * (0.6 + 0.4 * Math.sin(T * 1.25 * t)) + 0.3 * Math.sin(T * 1560 * t) + s() * 0.3; } },

        static:   { secs: 4, fn: () => { const s = E.soft(0.5); return t => s() * (0.8 + 0.2 * Math.sin(T * 0.5 * t)) + (Math.random() > 0.9996 ? 2 : 0); } },

        ping:     { secs: 0.12, loop: false, fn: () => t => (Math.sin(T * (1400 * t + 3000 * t * t)) + 0.5 * N()) * burst(t, 38) * Math.min(1, t / 0.002) },
        plain:    { secs: 0.3, loop: false, fn: () => { const s = E.soft(0.4); return t => (s() * 1.5 + Math.sin(T * 1500 * t) * 0.3) * burst(t, 26); } },
        rock:     { secs: 0.45, loop: false, fn: () => { const s = E.soft(0.06); return t => (s() * 4 + Math.sin(T * 170 * t) * 0.6) * burst(t, 17); } },
        metal:    { secs: 0.9, loop: false, fn: () => t => (Math.sin(T * 1130 * t) + 0.8 * Math.sin(T * 1790 * t) + 0.6 * Math.sin(T * 2710 * t)) * burst(t, 5) + N() * 0.6 * burst(t, 80) },
        ice:      { secs: 0.45, loop: false, fn: () => { let last = 0; return t => { const n = N(), h = n - last; last = n; return h * burst(t, 18) * (Math.random() > 0.55 ? 1.4 : 0.2) + 0.3 * Math.sin(T * 5200 * t) * burst(t, 30); }; } },
        lock:     { secs: 0.03, loop: false, fn: () => t => Math.sin(T * 880 * t) * burst(t, 120) },
        warble:   { secs: 0.9, loop: false, fn: () => { const s = E.soft(0.7); return t => (Math.sin(T * 340 * t) * 0.5 + s()) * Math.min(1, t / 0.03, (0.9 - t) / 0.05) * (0.7 + 0.3 * Math.sin(T * 11 * t)); } },

        switch:   { secs: 0.08, loop: false, fn: () => t => N() * burst(t, 90) + N() * 0.7 * burst(t - 0.035, 120) },
        step:     { secs: 0.12, loop: false, fn: () => { const s = E.soft(0.15); return t => s() * 3 * burst(t, 45); } },
        turn:     { secs: 0.05, loop: false, fn: () => { const s = E.soft(0.5); return t => s() * burst(t, 70); } },
        honk:     { secs: 0.9, loop: false, fn: () => t => (t < 0.3 || t > 0.45) ? harm(t, 330, 6, 0.7) + harm(t, 415, 6, 0.7) : 0 },
        bell:     { secs: 1.2, loop: false, fn: () => t => (Math.sin(T * 2100 * t) + 0.5 * Math.sin(T * 5300 * t)) * burst(t, 4) },
        chimes:   { secs: 1.6, loop: false, fn: () => t => [523, 659, 784, 1047].reduce((v, f, i) => { const u = t - i * 0.16; return u < 0 ? v : v + Math.sin(T * f * u) * burst(u, 3.5); }, 0) }
    };
})();
