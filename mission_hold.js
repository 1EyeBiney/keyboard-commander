/* mission_hold.js - v3.240.0
 * On Hold, Levels 4 to 9: the same listening as Levels 1 to 3, but on a busy radio
 * station, Johnny Dynamite's call-in show, and Bid a Note, with famous old songs. The engine is mission_away.js.
 *
 * SONGS: [title, seconds a beat, notes]. A note is a step of the scale, 1 to 7, with
 * # or b, ' for the octave above and , for the one below, then :beats (1 if left out).
 * Every melody is older than 1926, or was settled to be free (Happy Birthday), and the
 * game plays it itself. Don't add newer songs: their melodies belong to somebody.
 */
GAME_DATA.holdSongs = [
    ["Twinkle, Twinkle, Little Star", 0.45, "1 1 5 5 6 6 5:2 4 4 3 3 2 2 1:2"],
    ["Jingle Bells", 0.36, "3 3 3:2 3 3 3:2 3 5 1:1.5 2:.5 3:4"],
    ["Ode to Joy", 0.45, "3 3 4 5 5 4 3 2 1 1 2 3 3:1.5 2:.5 2:2"],
    ["Happy Birthday to You", 0.5, "5,:.75 5,:.25 6, 5, 1 7,:2 5,:.75 5,:.25 6, 5, 2 1:2"],
    ["Mary Had a Little Lamb", 0.42, "3 2 1 2 3 3 3:2 2 2 2:2 3 5 5:2"],
    ["Row, Row, Row Your Boat", 0.4, "1:1.5 1:1.5 1 2:.5 3:1.5 3 2:.5 3 4:.5 5:3"],
    ["London Bridge Is Falling Down", 0.4, "5:1.5 6:.5 5 4 3 4 5:2 2 3 4:2 3 4 5:2"],
    ["Yankee Doodle", 0.34, "1 1 2 3 1 3 2 5, 1 1 2 3 1:2 7,:2"],
    ["Oh! Susanna", 0.38, "1:.5 2:.5 3 5 5:1.5 6:.5 5 3 1:1.5 2:.5 3 3 2 1 2:2"],
    ["When the Saints Go Marching In", 0.36, "1 3 4 5:5 1 3 4 5:5 1 3 4 5:2 3:2"],
    ["Take Me Out to the Ball Game", 0.36, "1:2 1' 6 5 3 5:3 2:3 1:2 1' 6 5 3 5:5"],
    ["Are You Sleeping, Brother John", 0.45, "1 2 3 1 1 2 3 1 3 4 5:2 3 4 5:2"],
    ["Old MacDonald Had a Farm", 0.4, "1 1 1 5, 6, 6, 5,:2 3 3 2 2 1:3"],
    ["Silent Night", 0.5, "5:1.5 6:.5 5 3:3 5:1.5 6:.5 5 3:3 2':2 2' 7:3 1':2 1' 5:3"],
    ["Deck the Halls", 0.4, "5:1.5 4:.5 3 2 1 2 3 1 2:.5 3:.5 4:.5 2:.5 3:1.5 2:.5 1"],
    ["Joy to the World", 0.5, "1' 7:.75 6:.25 5:1.5 4:.5 3 2 1:1.5 5:.5 6:1.5 6:.5 7:1.5 7:.5 1':3"],
    ["We Wish You a Merry Christmas", 0.42, "5, 1 1:.5 2:.5 1:.5 7,:.5 6, 6, 6, 2 2:.5 3:.5 2:.5 1:.5 7, 5,"],
    ["Auld Lang Syne", 0.5, "5, 1:1.5 1:.5 1 3 2:1.5 1:.5 2 3 1:1.5 1:.5 3 5 6:3"],
    ["Amazing Grace", 0.5, "5, 1:2 3:.5 1:.5 3:2 2 1:2 6, 5,:2 5, 1:2 3:.5 1:.5 3:2 2 5:3"],
    ["Greensleeves", 0.42, "6, 1:2 2 3:1.5 4#:.5 3 2:2 7, 5,:1.5 6,:.5 7, 1:2 6,"],
    ["Scarborough Fair", 0.42, "2:2 2 6:2 6 3:1.5 4:.5 3 2:3 6 1' 2':2 1' 6 7 5 6:3"],
    ["Beethoven's Fifth Symphony", 0.38, "5:.5 5:.5 5:.5 3b:2.5 4:.5 4:.5 4:.5 2:3 5:.5 5:.5 5:.5 3b:.5 6b:.5 6b:.5 6b:.5 5:.5"],
    ["For Elise, by Beethoven", 0.42, "3':.5 2#':.5 3':.5 2#':.5 3':.5 7:.5 2':.5 1':.5 6:1.5 1:.5 3:.5 6:.5 7:1.5"],
    ["Here Comes the Bride", 0.5, "5, 1:.75 1:.25 1:2 5, 2:.75 7,:.25 1:2 5, 1:.75 4:.25 4 3:.75 2:.25 1"],
    ["The William Tell Overture", 0.42, "5,:.25 5,:.25 5,:.5 5,:.25 5,:.25 5,:.5 5,:.25 5,:.25 1:.5 2:.5 3:.5 5,:.25 5,:.25 5,:.5"],
    ["Pop Goes the Weasel", 0.38, "1 1:.5 2 2:.5 3:.5 5:.5 3:.5 1 5,:.5 1 1:.5 2 2:.5 3:1.5 1:1.5"],
    ["The Farmer in the Dell", 0.4, "5,:.5 1 1:.5 1 1:.5 1:2.5 2:.5 3 3:.5 3 3:.5 3:2.5"],
    ["If You're Happy and You Know It", 0.45, "5,:.75 5,:.25 1:.75 1:.25 1:.75 1:.25 1:.75 1:.25 7,:.75 1:.25 2:3 5,:.75 5,:.25 2:.75 2:.25"],
    ["This Old Man", 0.38, "5 3 5:2 5 3 5:2 6 5 4 3 2 3 4:2"],
    ["Camptown Races", 0.36, "5 5 3 5 6 5 3:2 3 2:3 3 2:3 5 5 3 5"],
    ["Home on the Range", 0.42, "5, 5, 1 2 3:2 1:.5 7,:.5 6, 4 4 4:3"],
    ["Oh My Darling, Clementine", 0.42, "1:.75 1:.25 1 5, 3:.75 3:.25 3 1 1:.75 3:.25 5:1.5 5:.5 4:.5 3:.5 2:2"],
    ["My Bonnie Lies Over the Ocean", 0.4, "5, 3:1.5 2:.5 1 2 1 6, 5, 3,:4 5, 3:1.5 2:.5 1 1 7, 1 2:4"],
    ["The Battle Hymn of the Republic", 0.48, "5:.75 5:.25 5:.75 4:.25 3:.75 5:.25 1':.75 2':.25 3':.75 3':.25 3':.75 2':.25 1'"],
    ["The Star-Spangled Banner", 0.55, "5:.75 3:.25 1 3 5 1':2 3':.75 2':.25 1' 3 4# 5:2"],
    ["My Country, 'Tis of Thee", 0.5, "1 1 2 7,:1.5 1:.5 2 3 3 4 3:1.5 2:.5 1"],
    ["America the Beautiful", 0.48, "5 5:1.5 3:.5 3 5 5:1.5 2:.5 2 3 4 5 6 7 5:3"],
    ["The Blue Danube", 0.36, "1 1 3 5 5 5':2 5' 3':2 3' 1 1 3 5 5"],
    ["The Can-Can", 0.34, "1:2 2:.5 4:.5 3:.5 2:.5 5 5 5:.5 6:.5 3:.5 4:.5 2 2 2:.5 4:.5 3:.5 2:.5"],
    ["A Little Night Music, by Mozart", 0.42, "1:1.5 5,:.5 1:1.5 5,:.5 1:.5 5,:.5 1:.5 3:.5 5:2 4:1.5 2:.5 4:1.5 2:.5"],
    ["Brahms' Lullaby", 0.5, "3:.5 3:.5 5:2 3:.5 3:.5 5:2 3:.5 5:.5 1' 7 6 6 5"],
    ["Skip to My Lou", 0.42, "3 1 3:.75 3:.25 3:.5 5:1.5 2 7, 2:.75 2:.25 2:.5 4:1.5"],
    ["She'll Be Coming 'Round the Mountain", 0.38, "5,:.5 6,:.5 1:.5 1:.5 1:.5 1:.5 6,:.5 5,:.5 3,:.5 5,:.5 1:3 1:.5 2:.5 3:.5 3:.5"],
    ["Swing Low, Sweet Chariot", 0.5, "3 1:3 3 1:.5 1:.5 6, 5,:2 1:.5 1:.5 1:.5 1:.5 3 5:.5 5:2"],
    ["Danny Boy", 0.5, "7,:.5 1:.5 2:.5 3:1.5 2:.5 3 6 5:.5 3:.5 2:.5 1:.5 6,:3"],
    ["Swan Lake", 0.48, "3:2 6,:.5 7,:.5 1:.5 2:.5 3:1.5 1:.5 3:1.5 1:.5 3:1.5 6,:.5 1:.5 6,:.5"],
    ["In the Hall of the Mountain King", 0.46, "6,:.5 7,:.5 1:.5 2:.5 3:.5 1:.5 3 2#:.5 7,:.5 2# 2:.5 6#,:.5 2"],
    ["Spring, by Vivaldi", 0.42, "1 3 3 3 2:.5 1:.5 5:3 5:.5 4:.5 3 3 3 2:.5 1:.5 5:3"],
    ["The Hallelujah Chorus", 0.5, "1':1.5 5:.5 6:.5 5:1.5 1':1.5 5:.5 6:.5 5:1.5 1':.25 1':.25 1':.5 1':.25 1':.25 1':.5"],
    ["The Toreador Song", 0.48, "5 6:.75 5:.25 3 3 3:.75 2:.25 3:.75 4:.25 3:2 4 2:.75 5:.25 3:2"],
    ["La Cucaracha", 0.4, "5,:.5 5,:.5 5,:.5 1:1.5 3 5,:.5 5,:.5 5,:.5 1:1.5 3:2 1 1:.5 7,:.5"],
    ["O Christmas Tree", 0.46, "5, 1:.75 1:.25 1:1.5 2:.5 3:.75 3:.25 3:1.5 3:.5 2:.5 3:.5 4 7, 2 1"],
    ["God Rest Ye Merry, Gentlemen", 0.42, "6, 6, 3 3 2 1 7, 6, 5, 6, 7, 1 2 3:3"],
    ["Hark! The Herald Angels Sing", 0.44, "5, 1 1:1.5 7,:.5 1 3 3 2 5 5 5:1.5 4:.5 3 2 3:2"],
    ["The First Noel", 0.44, "3:.5 2:.5 1:1.5 2:.5 3:.5 4:.5 5:2 6:.5 7:.5 1' 7 6 5:2"],
    ["Up on the Housetop", 0.4, "5 5:.5 6:.5 5 3 1 3 5:2 6 6:.5 6:.5 5 3"],
    ["The Entertainer", 0.4, "2:.5 2#:.5 3:.5 1' 3:.5 1' 3:.5 1':2.5 1':.5 2':.5 2#':.5 3':.5 1':.5 2':.5 3'"],
    ["Hot Cross Buns", 0.42, "3 2 1:2 3 2 1:2 1:.5 1:.5 1:.5 1:.5 2:.5 2:.5 2:.5 2:.5 3 2 1:2"],
    ["The Itsy Bitsy Spider", 0.4, "5,:.5 1 1:.5 1 2:.5 3:1.5 3 3:.5 2 1:.5 2 3:.5 1:2"],
    ["Three Blind Mice", 0.45, "3 2 1:2 3 2 1:2 5 4:.5 4:.5 3:2 5 4:.5 4:.5 3:2"],
    ["Dance of the Sugar Plum Fairy", 0.46, "5':.5 3':.5 5' 4#' 2#' 3' 2':.5 2':.5 2' 1#':.5 1#':.5 1#' 1':.5 1':.5 1'"],
    ["A Bicycle Built for Two", 0.34, "5:3 3:3 1:3 5,:3 6, 7, 1 6,:2 1 5,:5"],
    ["For He's a Jolly Good Fellow", 0.4, "1:.5 3 3:.5 3:.5 2:.5 3:.5 4:1.5 3 3:.5 2 2:.5 2:.5 1:.5 2:.5 3:1.5"],
    ["Ring Around the Rosie", 0.42, "5 5:.5 3 6:.5 5:1.5 3 4:.5 5 5:.5 3 6:.5 5:1.5 3"],
    ["Jolly Old Saint Nicholas", 0.4, "3 3 3 3 2 2 2:2 1 1 1 1 3:4"],
    ["Simple Gifts", 0.42, "5,:.5 5,:.5 1 1:.5 2:.5 3:.5 1:.5 3:.5 4:.5 5 5:.5 4:.5 3"]
];

(function() {
    const M = KC.mission.away, E = KC.ear, amp = db => Math.pow(10, db / 20), SCALE = [0, 2, 4, 5, 7, 9, 11];

    /* Notes as a buffer: [{ m: MIDI number, t: start, len: seconds }].
     * voice: "box" a music box, "horn" a low horn, or nothing for the tune of Levels 1 to 3. */
    E.notes = function(list, voice) {
        const T = this.TAU, tail = voice === "horn" ? 0.08 : 0.3, hz = m => 440 * Math.pow(2, (m - 69) / 12);
        const N = list.map(n => ({ f: hz(n.m), t: n.t, len: n.len }));
        return this._make(Math.max(...list.map(n => n.t + n.len)) + tail + 0.05, t => {
            let v = 0;
            for (const n of N) {
                const u = t - n.t, x = T * n.f * u;
                if (u < 0 || u > n.len + tail) continue;
                const out = Math.min(1, (n.len + tail - u) / 0.06);
                if (voice === "horn") { let h = 0; for (let i = 1; i < 8; i++) h += Math.sin(x * i) / i; v += h * 0.5 * Math.min(1, u / 0.03) * out * (0.6 + 0.4 * Math.exp(-u * 3)); }
                else if (voice === "box") v += (Math.sin(x) + 0.5 * Math.sin(3 * x) * Math.exp(-u * 8) + 0.3 * Math.sin(5.4 * x) * Math.exp(-u * 20)) * Math.min(1, u / 0.003) * Math.exp(-u * 3.5) * out;
                else v += (Math.sin(x) + 0.35 * Math.sin(2 * x) + 0.15 * Math.sin(3 * x)) * Math.min(1, u / 0.008) * Math.exp(-u * 2.2) * out;
            }
            return v;
        });
    };
    E.MAKERS.block = { secs: 0.09, loop: false, fn: () => t => (Math.sin(E.TAU * 1250 * t) + 0.6 * Math.sin(E.TAU * 1900 * t)) * Math.exp(-t * 60) };
    E.MAKERS.smack = { secs: 0.25, loop: false, fn: () => { const s = E.soft(0.3); return t => (s() * 3 + Math.sin(E.TAU * 110 * t)) * Math.exp(-t * 24) + 0.4 * Math.sin(E.TAU * 620 * t) * Math.exp(-t * 16); } };

    const parse = text => { let t = 0; return text.split(" ").map(s => { const [n, d] = s.split(":"), len = d === undefined ? 1 : +d, r = /^([1-7])([#b]?)([',]?)$/.exec(n); const o = { m: SCALE[r[1] - 1] + (r[2] === "#" ? 1 : r[2] === "b" ? -1 : 0) + (r[3] === "'" ? 12 : r[3] === "," ? -12 : 0), t, len }; t += len; return o; }); };
    M.SONGS = GAME_DATA.holdSongs.map(([name, beat, text]) => ({ name, beat, notes: parse(text) }));
    // The way a song goes, as the ear first takes it in: up, down or the same.
    const shape = s => s.notes.slice(1, 6).map((n, i) => Math.sign(n.m - s.notes[i].m));
    const opening = s => s.notes.slice(1, 6).map((n, i) => `${n.m - s.notes[i].m}`).join();

    Object.assign(M, {
        /* By step, easiest first. semi: how far the note moves. static, talk, noise, drum and other:
         * how loud against the tune, in dB. most: the highest bid. side: degrees from the middle. */
        SHOW: {
            4: { semi: [4, 3, 2.5, 2, 1.5, 1, 0.8, 0.6], static: [-9, -6, -4, -2, 0, 2, 3.5, 5] },
            5: { semi: [4, 3, 3, 2, 2, 1.5, 1, 1], talk: [-16, -13, -10, -8, -6, -4, -2, 0] },
            6: { late: [0.2, 0.17, 0.15, 0.13, 0.11, 0.09, 0.075, 0.06], noise: [-18, -15, -12, -10, -8, -6, -5, -4], drum: [null, null, -14, -11, -8, -6, -4, -2], noises: [2, 2, 3, 3, 4, 4, 5, 5] },
            7: { most: [8, 8, 7, 7, 6, 6, 5, 5] },
            8: { most: [8, 8, 8, 7, 7, 6, 6, 5], static: [-8, -5, -3, -1, 1, 3, 4.5, 6], other: [null, -18, -15, -12, -10, -8, -6, -5] },
            9: { semi: [4, 3, 3, 2, 2, 1.5, 1, 1], side: [70, 60, 50, 40, 30, 20, 10, 0], decoy: [0, 0, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9] }
        },
        STUDIO: ["ad_phone", "mug_phone", "ad_jingle", "ad_cheer", "ad_drumroll", "ad_till"],

        // Static that swells and fades for `secs`, at its loudest db.
        _crackle: function(db, secs) {
            const t0 = E.now() + 0.05, s = E.play("static", { loop: true, at: t0, gain: 0, flat: true }), g = s.vol.gain;
            let t = t0, loud = Math.random() < 0.5;
            g.cancelScheduledValues(0); g.setValueAtTime(amp(db - 8), t0);
            while (t < t0 + secs) { t += 0.5 + Math.random() * 0.9; loud = !loud; g.linearRampToValueAtTime(amp(loud ? db : db - 6 - Math.random() * 8), t); }
            return s;
        },
        _tuneNotes: function() {
            const root = this._any([60, 62, 64, 65]), scale = [0, 2, 4, 5, 7, 9, 12], notes = [];
            while (notes.length < 5) { const n = root + this._any(scale); if (n !== notes[notes.length - 1]) notes.push(n); }
            return notes;
        },

        _holdShow: function(S) {
            const L = S.level, T = this.SHOW[L], s = S.step;
            if (L === 7 || L === 8) return this._bidRound(S);
            if (L === 6) {
                const R = this.make.hold.call(this, { level: 3, step: s, late: T.late[s] }), plain = R.play;
                R.ask = this._new() ? "Four bars, in a noisy studio. One bar stumbles." : "Four bars.";
                R.need = this.STUDIO;
                R.play = () => {
                    const secs = plain(), t0 = E.now() + 0.05, n = T.noises[s];
                    for (let i = 0; i < n; i++) E.play(this._deal("studio", this.STUDIO), { at: t0 + (i + Math.random() * 0.7) * (secs - 0.6) / n, gain: amp(T.noise[s]), flat: true });
                    if (T.drum[s] !== null) { const b = 0.34 * this._any([1.3, 1.45, 1.6]); for (let t = 0.1; t < secs - 0.2; t += b) E.play("block", { at: t0 + t, gain: amp(T.drum[s]), flat: true }); }      // a drummer in another tempo, who never stumbles
                    return secs;
                };
                return R;
            }
            const notes = this._tuneNotes(), note = Math.floor(Math.random() * 5), diff = L !== 4 || this._fair("same4"), other = notes.slice(), way = this._any([-1, 1]);
            if (diff) other[note] += T.semi[s] * way;
            const hint = () => way > 0 ? "The one that changed went up." : "The one that changed went down.";
            if (L === 4 || L === 5) {
                const play = () => {
                    const a = E.tune(notes, 0.42), b = E.tune(other, 0.42), t = E.now() + 0.15, secs = a.duration + b.duration + 0.55;
                    E.play(a, { at: t }); E.play(b, { at: t + a.duration + 0.55 });
                    if (L === 4) this._crackle(T.static[s], secs);
                    else for (let u = 0.2, i = 0; u < secs - 0.8 && i < 4; i++) { const x = E.play(this._deal("talk", this.TALK), { at: t + u, gain: amp(T.talk[s]), flat: true }); u = x.end - t + 0.15; x.src.stop(t + secs); }
                    return secs + 0.15;
                };
                if (L === 4) return { type: "key", tries: 1, keys: { s: "same", d: "different" }, answer: diff ? "different" : "same", play,
                    ask: this._new() ? "The tune plays twice, through static." : "Same or different?", prompt: "Was it the same both times? Press S for same, or D for different.",
                    said: () => "", tell: () => diff ? `They were different. Note ${note + 1} changed.` : "They were the same." };
                return { type: "key", tries: 2, keys: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 }, answer: note + 1, play, need: this.TALK,
                    ask: this._new() ? "The tune plays twice, and one note changes. Johnny talks over it." : "Which note?", prompt: "Which note changed? Press its number, 1 to 5.",
                    said: (g) => `Note ${g} stayed the same.`, hint, tell: () => `It was note ${note + 1}.` };
            }
            // Level 9, Two Stations: a music box up high and a horn down low, both at once.
            const box = this._fair("station"), name = box ? "music box" : "horn", rival = box ? "horn" : "music box", tune2 = this._tuneNotes(), other2 = tune2.slice();
            let fool = -1;
            if (Math.random() < T.decoy[s]) { do fool = Math.floor(Math.random() * 5); while (fool === note); other2[fool] += this._any([-2, 2, 3, -3]); }
            const side = this._any([-1, 1]) * T.side[s], line = (l, high) => l.map((m, i) => ({ m: m + (high ? 12 : -12), t: i * 0.5, len: 0.45 }));
            return { type: "key", tries: 2, keys: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 }, answer: note + 1,
                ask: `${this._new() ? `A music box and a horn play together, twice. In one of them, one note changes.${T.decoy[s] ? " The other one may change too, to fool you." : ""} ` : ""}Follow the ${name}.`,
                prompt: `Which note of the ${name} changed? Press its number, 1 to 5.`,
                said: (g) => g === fool + 1 ? `Note ${g} changed in the ${rival}.` : `Note ${g} of the ${name} stayed the same.`, hint, tell: () => `It was note ${note + 1} of the ${name}.`,
                play: () => {
                    const t = E.now() + 0.15;
                    let at = t;
                    [[notes, tune2], [other, other2]].forEach(([a, b]) => {
                        const x = E.play(E.notes(line(a, box), box ? "box" : "horn"), { at, az: side, flat: true });
                        E.play(E.notes(line(b, !box), box ? "horn" : "box"), { at, az: -side, flat: true });
                        at = x.end + 0.45;
                    });
                    return at - 0.3 - E.now();
                } };
        },

        /* ---------------- Bid a Note ---------------- */

        LEAST: 3,
        _points: n => 9 - n,                                  // 6 show points for three notes, 1 for eight
        _bidRound: function(S) {
            const L = S.level, T = this.SHOW[L], s = S.step, most = T.most[s], a = KC.away.data(), all = this.SONGS;
            const heard = a.heard = (a.heard || []).slice(-40), fresh = all.filter(x => !heard.includes(x.name)), song = this._any(fresh);
            a.heard.push(song.name);
            // Two other titles. Later they start the same way, up and down; never with the very same notes.
            const mine = shape(song), like = x => shape(x).filter((d, i) => d === mine[i]).length;
            const rest = this._shuffle(all.filter(x => x !== song && opening(x) !== opening(song)));
            if (s >= 3) rest.sort((x, y) => like(y) - like(x));
            const wrong = this._shuffle(rest.slice(0, s >= 3 ? 6 : rest.length)).slice(0, 2);
            const key = 60 + this._any([0, 2, 3, 5, -2]) - (Math.max(...song.notes.map(n => n.m)) > 14 ? 5 : 0), drift = this._any(all.filter(x => x !== song && !wrong.includes(x)));
            const sound = n => {
                const list = x => x.notes.slice(0, n).map(o => ({ m: key + o.m, t: o.t * x.beat, len: o.len * x.beat })), b = E.notes(list(song)), t = E.now() + 0.15;
                E.play(b, { at: t });
                if (L === 8) {
                    this._crackle(T.static[s], b.duration);
                    if (T.other[s] !== null) { const d = E.play(E.notes(drift.notes.map(o => ({ m: key - 12 + o.m, t: o.t * drift.beat, len: o.len * drift.beat })), "horn"), { at: t + 0.1, gain: amp(T.other[s]), flat: true }); d.src.stop(t + b.duration); }
                }
                return b.duration + 0.2;
            };
            const R = { type: "menu", tries: 2, bid: 0, most, song, items: this._shuffle([song].concat(wrong)).map(x => x.name), at: -1, answer: song.name,
                ask: this._new() ? "A famous old song. How many notes do you need? The fewer, the more points you win." : "How many notes?",
                press: `Press a number from ${this.LEAST} to ${most}.`,
                prompt: "Which song is it? Up and Down Arrow hear the titles, and Enter chooses.",
                worth: () => 0.7 + 0.05 * this._points(R.bid), good: "",
                said: g => `It isn't ${g}.`,
                hint: () => { R.items = R.items.filter(x => x !== R.items[R.at]); R.at = -1; R.n = Math.min(song.notes.length, R.n + 3); return "You get three more notes, for no points."; },
                tell: () => `It was ${song.name}.`,
                play: () => sound(R.n), show: () => sound(song.notes.length) };
            return R;
        },
        // Before the sound: the bid.
        _bid: function(k) {
            const R = this.cur, n = /^[0-9]$/.test(k) ? +k : 0;
            if (k === " ") { this._clearTimers(); this._speak(this.prompt); return true; }
            if (!/^[0-9]$/.test(k)) return false;
            this._clearTimers();
            if (n < this.LEAST || n > R.most) { this._speak(`${R.press} ${n > R.most ? `${R.most} is the most you can have now.` : ""}`.trim()); this._idle(() => this._speak(this.prompt)); return true; }
            R.bid = R.n = n; this.keys += 1; this.lettered = true;
            this._play();
            return true;
        },
        // The titles. An arrow while the notes still play stops them.
        _menuKey: function(k) {
            const R = this.cur;
            if (!["ArrowUp", "ArrowDown", "Enter"].includes(k)) return false;
            this._clearTimers();
            if (this.state === "PLAYING") { this._quiet(); this.state = "ANSWER"; }
            if (k === "Enter") {
                if (R.at < 0) { this._speak(R.prompt); this._idle(() => this._speak(R.prompt)); return true; }
                this.keys += 1;
                const g = R.items[R.at], ok = g === R.answer, p = ok && !this.misses ? this._points(R.bid) : 0;
                if (ok) this.show += p;
                this._judge({ ok, given: g, good: `${g}${this.misses ? "" : `, in ${R.bid} notes. ${p} ${p === 1 ? "point" : "points"}`}.` });
                return true;
            }
            R.at = R.at < 0 ? (k === "ArrowDown" ? 0 : R.items.length - 1) : (R.at + (k === "ArrowDown" ? 1 : R.items.length - 1)) % R.items.length;
            this._render();
            this._speak(`${R.items[R.at]}, ${R.at + 1} of ${R.items.length}`);
            this._idle(() => this._speak(`${R.items[R.at]}. ${R.prompt} Space plays the notes again.`));
            return true;
        },
        TALK: Array.from({ length: 10 }, (x, i) => `hold_talk_${i + 1}`)
    });
})();
