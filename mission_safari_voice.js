/* mission_safari_voice.js (v3.218.0)
 *
 * Recorded lines for the Bridge stations. mission_safari.js still writes every
 * line as text; here a station listed in GAME_DATA.safari.voice.stations plays
 * the parts that have a clip, in order, and the screen reader says the rest:
 * scores, numbers, wrong keys and what the pretend programs show.
 *
 * Clips  : mission_safari_clips.js, made by voice/tools/station_export.py:
 *          { host: { "the words": [clip id, milliseconds] } }. Add a station's
 *          lines there first, then its id to stations.
 * Joins  : only between sentences. "The keys are Control C." plays as "Control C."
 */
Object.assign(KC.mission.safari, {
    CLIP_GAP: 130,
    _vtok: 0,
    _cue: null,
    _oldSay: KC.mission.safari._say,
    _oldEst: KC.mission.safari._estMs,
    _oldStop: KC.mission.safari.stop,

    _voiced: function() {
        const v = GAME_DATA.safari.voice;
        return !!v && !!this.cfg && v.stations.indexOf(this.cfg.exam ? "exam" : this.cfg.station) !== -1;
    },
    // The setup screen's instructions as a list of clips, or "" when one is missing.
    introSrc: function() {
        if (!this._voiced()) return "";
        const v = GAME_DATA.safari.voice, c = v.clips[KC.hub.sfHost().name] || {};
        const list = KC.hub.sfIntroParts().map(t => c[t.toLowerCase().replace(/[.,:;!?]+$/, "")]);
        return list.every(Boolean) ? list.map(x => `${v.dir}${x[0]}.mp3`) : "";
    },

    // The clip in one voice whose words start at i and end at a punctuation mark: { id, ms, end }.
    _clipAt: function(who, text, i) {
        const v = GAME_DATA.safari.voice, clips = v.clips[who];
        if (!clips) return null;
        v.sorted = v.sorted || {};
        const sorted = v.sorted[who] = v.sorted[who] || Object.keys(clips).sort((a, b) => b.length - a.length);
        const low = text.toLowerCase();
        for (const p of sorted) {
            if (!low.startsWith(p, i)) continue;
            const rest = /^([.,:;!?]+|$)/.exec(text.slice(i + p.length));
            if (rest) return { id: clips[p][0], ms: clips[p][1], end: i + p.length + rest[0].length };
        }
        return null;
    },

    // text -> [{ id, ms, text }] for clips and [{ text }] for the screen reader; null when nothing is recorded.
    // "Amelia: " and the like change the voice. The Captain reads his own excuses.
    _parts: function(text) {
        if (this._prog || !this._voiced() || /^That was /.test(text)) return null;
        text = String(text);
        const out = [], tag = /^(Junie|Amelia|Deiter|Jerry|V-Ger|Snippy): /;
        let i = 0, any = false, who = this._host();
        while (i < text.length) {
            if (text[i] === " ") { i++; continue; }
            const w = tag.exec(text.slice(i));
            if (w) { who = w[1]; i += w[0].length; continue; }
            const lead = /^(The keys are|It is|It was) /.exec(text.slice(i));
            const c = this._clipAt(who, text, i) || (lead && this._clipAt(who, text, i + lead[0].length)) || this._clipAt("Captain", text, i);
            if (c) { out.push({ id: c.id, ms: c.ms, text: text.slice(i, c.end) }); any = true; i = c.end; continue; }
            const m = /^.*?[.!?](?=\s|$)/.exec(text.slice(i));
            const s = m ? m[0] : text.slice(i);
            const last = out[out.length - 1];
            if (last && !last.id) last.text += " " + s; else out.push({ text: s });
            i += s.length;
        }
        return any ? out : null;
    },

    _hushClips: function() {
        this._vtok++;
        if (!this._clip) return;
        const a = this._clip;
        this._clip = null;
        a.pause();
        if (KC.audio && KC.audio.activeAudio === a) KC.audio.activeAudio = null;
    },

    _say: function(text) {
        const cue = this._cue;
        this._cue = null;
        this._hushClips();
        const parts = this.isActive ? this._parts(text) : null;
        if (!parts) { this._oldSay(text); return; }
        if (cue) parts.unshift({ id: cue, ms: 300, text: "" });
        const tok = this._vtok, dir = GAME_DATA.safari.voice.dir;
        const play = (i) => {
            if (tok !== this._vtok || !this.isActive) return;
            if (KC.state.status === "PAUSED") { setTimeout(() => play(i), 200); return; }
            const p = parts[i];
            if (!p) return;
            if (!p.id) {
                this._oldSay(p.text);
                if (parts[i + 1]) setTimeout(() => play(i + 1), this._oldEst(p.text));
                return;
            }
            const a = new Audio(`${dir}${p.id}.mp3`);
            if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
            this._clip = a;
            if (KC.audio) KC.audio.activeAudio = a;      // so a pause and Escape treat it like any voice line
            let over = false;
            const next = () => {
                if (over || tok !== this._vtok) return;
                over = true;
                this._clip = null;
                if (KC.audio && KC.audio.activeAudio === a) KC.audio.activeAudio = null;
                setTimeout(() => play(i + 1), this.CLIP_GAP);
            };
            // A clip that cannot play hands everything that is left to the screen reader.
            const fail = () => {
                if (over || tok !== this._vtok || KC.state.status === "PAUSED") return;
                over = true;
                this._clip = null;
                if (KC.audio && KC.audio.activeAudio === a) KC.audio.activeAudio = null;
                this._oldSay(parts.slice(i).map(x => x.text).join(" ").trim());
            };
            a.onended = next;
            a.onerror = fail;
            a.play().catch(fail);
        };
        play(0);
    },

    _estMs: function(text) {
        const parts = this.isActive ? this._parts(text) : null;
        return parts ? 350 + parts.reduce((n, p) => n + (p.id ? p.ms + this.CLIP_GAP + 110 :     // 110: a clip's start-up
            this._oldEst(p.text)), 0) : this._oldEst(text);
    },
    _after: function(text, ms) { return this._voiced() ? Math.max(ms, this._estMs(text) + 150) : ms; },

    // A short sound in front of each call: a key press for Press it, two low knocks for Hands off.
    _labelCue: function(it) { this._cue = this._voiced() ? (it.type === "press" ? "cue_press" : "cue_hands") : null; },

    stop: function() {
        this._hushClips();
        this._cue = null;
        this._oldStop();
    }
});
