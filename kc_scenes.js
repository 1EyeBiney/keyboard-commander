/* kc_scenes.js - v3.123.0
 * The scene player: one linear player for the tutorial and every cut scene
 * (Brian, 2026-12-16). It took the place of kc_tutorial.js, whose lesson
 * chain could no longer be reached.
 *
 * A scene lives in GAME_DATA.scenes[id]:
 *   title      what the replay list calls it
 *   steps      lesson ids from GAME_DATA.lessons, or step objects
 *   music      optional bgm playlist style; the hub music comes back afterwards
 *   music_tracks optional track keys; registered as playlist "scene_<id>"
 *   escape     "once" = Escape skips without asking (the tips); else it asks first
 *   hidden     true = never in the Archive's list
 *
 * A step (same fields the tutorial lessons always had):
 *   briefing, audio_briefing, briefing_prompt, sequence (keys to type),
 *   custom_cues, audio_cues, auto_start, force_prompt,
 *   expect: "shift_enter" (tutorial_action "shortcut_drill" means the same),
 *   image: path of a still picture shown during the step,
 *   image_desc: what the picture shows. Kept in the data for checking only;
 *   Brian decided (2026-12-16) it is never spoken or shown to screen readers.
 *   lines: spoken dialogue, in order: [{clips: [keys], text}]. Several clips
 *     means pick one at random (the Captain's excuses). A line with no clip
 *     yet is read by the screen reader. A typed step starts its typing when
 *     the lines end.
 *   after_lines: dialogue played when the typing is done, before moving on.
 *   read: true = no recordings: the screen reader reads the briefing whole.
 *   sfx: one sound effect played quietly as the step starts.
 *   sounds: sound effect keys played before the step's lines.
 *   guide: "belle" (Belle's finger help), guide_keys: the keys she explains
 *     in full; other keys she only names. Capitals always get the Shift help.
 * A scene with belle_intro plays Belle's patch-in line before her first help.
 *   film       one finished recording (audio_briefing) with pictures and captions
 *              by time: [{ at: seconds, image, text }]. It ends by itself.
 *              Optional: said (the words before it), lead (ms to wait for them), volume.
 *
 * Cut scenes live in kc_scene_data.js, generated from the scripts file.
 *
 * Keys: Enter moves on (or starts the typing), Shift+Enter replays the line,
 * Escape pauses the scene and asks Y or N (kc_skip_ask.js). Profiles keep profile.scenes_seen[id] = true.
 */

KC.scenes = {
    sceneId: null,
    scene: null,
    steps: [],
    index: 0,
    typing: false,
    onDone: null,

    // --- Public ---
    play: function(sceneId, opts = {}) {
        const scene = GAME_DATA.scenes && GAME_DATA.scenes[sceneId];
        if (!scene) {
            if (opts.onDone) opts.onDone();
            return;
        }
        if (scene.custom) { scene.custom(opts.onDone || (() => KC.hub.enterHub())); return; }   // v3.163.0: a boss's own scene
        this.sceneId = sceneId;
        this.scene = scene;
        this.steps = (scene.steps || []).map(s => typeof s === "string" ? GAME_DATA.lessons[s] : s).filter(Boolean);
        this.index = Math.max(0, Math.min(opts.startAt || 0, this.steps.length - 1));
        this.onDone = opts.onDone || null;
        this._belleIntroDone = false;
        this._afterPlaying = false;
        this._afterDone = false;
        if (KC.input && KC.input.flush) KC.input.flush();
        this._startMusic();
        if (this.steps.length === 0) { this.finish(false); return; }
        this.startStep();
    },

    seen: function(sceneId) {
        const p = KC.state.profile;
        return !!(p && p.scenes_seen && p.scenes_seen[sceneId]);
    },

    // Scenes the Archive's replay list offers: the opening and the tutorial always, the rest once seen.
    // v3.135.0 (Brian): in the order the player meets them, with short labels.
    REPLAY_ORDER: ["opening", "tutorial", "hub_0", "meet_terrabyte", "ride_1", "hub_1", "ride_2", "hub_2", "ride_3", "hub_3", "ride_4", "hub_4", "ride_5", "hub_5", "final_chair", "final_ending", "archive_way_in", "ck_rescue", "ck_rescue_away", "warp_jump", "away_open", "away_ch1", "away_ch2", "away_ch2_call", "away_ch3", "away_ch3_call", "store_song"],
    REPLAY_LABELS: {
        tutorial: "Tutorial: Welcome aboard",
        hub_0: "Amelia's Garbage Deck briefing",
        ride_1: "Elevator to Crew Quarters",
        ride_2: "Elevator to Engineering",
        ride_3: "Elevator to Medbay",
        ride_4: "Elevator to Tactical",
        ride_5: "Elevator to the Bridge"
    },
    replayList: function() {
        const all = GAME_DATA.scenes || {};
        const order = this.REPLAY_ORDER;
        const rank = id => { const i = order.indexOf(id); return i < 0 ? order.length : i; };
        return Object.keys(all).filter(id => id === "tutorial" || id === "opening" || (this.seen(id) && !all[id].hidden)
            || (id === "store_song" && KC.store.allSets())
            || (all[id].part2 && KC.hub.bossDev()))         // v3.206.0: the test profiles can always play part 2
            .sort((a, b) => rank(a) - rank(b))
            .map(id => ({ id: id, title: this.REPLAY_LABELS[id] || all[id].title || id }));
    },

    // --- Steps ---
    current: function() { return this.steps[this.index]; },

    startStep: function() {
        const step = this.current();
        if (step && step.loop === "stop") this._stopLoop();
        else if (step && step.loop) this._startLoop(step.loop);
        // v3.136.0 (Brian): a second layer alongside the music, such as the falling lift.
        if (step && step.ambient === "stop") this._stopAmbient();
        else if (step && step.ambient) this._startAmbient(step.ambient);
        KC.state.status = "TUTORIAL";
        KC.state.activeLesson = step;
        KC.state.pointer = 0;
        this.typing = false;

        const prompt = step.briefing_prompt || "Press Enter to continue.";
        KC.state.currentPrompt = prompt;
        KC.els.displayText.textContent = `${step.briefing || step.name || ""}\n\n[${prompt}]`;
        const title = (this.scene && this.scene.title) ? this.scene.title : "Scene";
        KC.els.statusBar.textContent = `${title.toUpperCase()}: ${step.name || ""} | Step ${this.index + 1} of ${this.steps.length}`;
        this._showImage(step);

        const token = this._token = (this._token || 0) + 1;
        this._showContinue(null);
        if (step.film) { this._playFilm(step, token); return; }
        if (step.sfx) KC.audio.playSFX(step.sfx, 0.5);         // v3.206.0
        if (step.read) { this._readStep(step, prompt); return; }
        if (step.lines) {
            this.playLines(step.lines, () => {
                if (token !== this._token || KC.state.status !== "TUTORIAL") return;
                if (step.sequence) { if (!this.typing) this.startTyping(false); }
                else { KC.core.announce(prompt); this._showContinue(prompt); }
            }, step.sounds);
            return;
        }
        if (step.sequence && !step.audio_briefing && step.guide) { this.startTyping(false); return; }
        KC.audio.playAudio(step.audio_briefing, (step.briefing || "") + " " + prompt, () => {
            if (token !== this._token || KC.state.status !== "TUTORIAL") return;   // skipped or moved on
            if (!step.auto_start || step.force_prompt) {
                KC.core.announce(prompt);
                if (!this.typing) this._showContinue(prompt);
            }
        });

        if (step.auto_start && step.sequence) this.startTyping(true);
    },

    // v3.168.0: a finished recording. Pictures and captions follow the
    // recording's own clock, so a pause or a slow start never puts them out of step.
    _playFilm: function(step, token) {
        step.film.forEach(f => { if (f.image) new Image().src = f.image; });
        this._filmOn = this._filmDuck = true;
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(true);
        KC.core.announce(step.said || `${this.scene.title}. Press Escape to skip.`);
        let shown = -1, played = false;
        const timer = this._filmTimer = setInterval(() => {
            if (token !== this._token) { clearInterval(timer); return; }
            const a = KC.audio.activeAudio;
            if (!a) return;
            const t = a.currentTime;
            if (t > 0) played = true;
            let i = -1;
            while (i + 1 < step.film.length && step.film[i + 1].at <= t) i++;
            if (i === shown || i < 0) return;
            shown = i;
            const f = step.film[i];
            if (f.image) this._showImage(f);
            KC.els.displayText.textContent = f.text || "";
            KC.els.displayText.classList.toggle("film-title", !!f.title);
            KC.els.statusBar.textContent = `${this.scene.title.toUpperCase()} | Esc: skip`;
        }, 100);
        const roll = () => {
            if (token !== this._token) return;
            KC.audio.playAudio(step.audio_briefing, step.briefing + " Press Enter to continue.", () => {
                if (token !== this._token || KC.state.status !== "TUTORIAL") return;
                clearInterval(timer);
                this._filmOn = false;
                if (played) { this.finish(false); return; }
                this._showContinue("Press Enter to continue.");      // no recording: the screen reader reads the story
            });
            if (step.volume && KC.audio.activeAudio) KC.audio.activeAudio.volume = step.volume;
        };
        if (step.lead) { KC.audio.stopActiveAudio(); KC.skipAsk.later(step.lead, roll); }
        else roll();
    },

    // v3.206.0: a step with no recordings yet. The screen reader gets all of it in one
    // piece, so nothing cuts it off, and Enter moves on at any time.
    _readStep: function(step, prompt) {
        KC.core.announce(`${step.briefing.replace(/\n+/g, " ")} ${prompt}`);
        this._showContinue(prompt);
    },

    // Spoken dialogue: recorded clips, or the screen reader for lines not recorded yet.
    playLines: function(lines, done, sounds) {
        const items = (sounds || []).map(k => ({ clip: k })).concat(lines.map(l => {
            const c = l.clips && l.clips.length ? l.clips[Math.floor(Math.random() * l.clips.length)] : null;
            const it = c ? { clip: c, who: l.who } : { text: l.text, who: l.who };
            if (l.cut) it.cut = true;
            return it;
        }));
        // v3.123.0 (Brian): a short pause between speakers so jokes land.
        for (let i = 1; i < items.length; i++) {
            const prev = items[i - 1], cur = items[i];
            if (!cur.who) continue;
            // A sound effect follows its cue line at once (Brian: the door right after "Blast doors opening").
            if (cur.who === "sfx") cur.gap = 120;
            else if (cur.cut) cur.gap = 0; // v3.133.0: an interruption barges straight in
            else cur.gap = (prev.who && prev.who === cur.who) ? 250 : (prev.who === "sfx" ? 300 : (prev.who ? 650 : 300));
        }
        this.playChain(items, done);
    },

    replayStep: function() {
        const step = this.current();
        const prompt = KC.state.currentPrompt || "Press Enter.";
        if (step.read) { this._readStep(step, prompt); return; }
        KC.core.announce("Replaying...");
        const token = this._token;
        if (step.lines) {
            this.playLines(step.lines, () => {
                if (token !== this._token || KC.state.status !== "TUTORIAL") return;
                if (this.typing) this.announceCue(); else KC.core.announce(prompt);
            });
            return;
        }
        KC.audio.playAudio(step.audio_briefing, (step.briefing || "") + " " + prompt, () => {
            if (token !== this._token || KC.state.status !== "TUTORIAL") return;
            if (!step.auto_start || step.force_prompt) KC.core.announce(prompt);
            else if (this.typing && step.sequence && !(step.audio_cues && step.audio_cues.length)) this.announceCue();
        });
    },

    startTyping: function(fromAutoStart) {
        const step = this.current();
        if (!fromAutoStart) this._chainTok = (this._chainTok || 0) + 1;
        this.typing = true;
        KC.state.pointer = 0;
        KC.els.displayText.textContent = step.sequence.replace(/ /g, "␣");
        if (KC.els.inputTrap) { KC.els.inputTrap.value = ""; KC.els.inputTrap.focus(); }
        // A spoken line that already says what to press is not talked over;
        // per-key audio cues (or no spoken line) start the cues straight away.
        const hasCues = step.audio_cues && step.audio_cues.length;
        if (fromAutoStart && step.audio_briefing && !hasCues) return;
        KC.skipAsk.later(step.audio_briefing ? 100 : 0, () => this.announceCue());
    },

    announceCue: function() {
        const step = this.current();
        if (!step || KC.state.pointer >= step.sequence.length) return;
        const ch = step.sequence[KC.state.pointer];
        if (step.guide === "belle") {
            // v3.136.0: an empty guide_keys means no new letters (Medbay teaches capitals only).
            // v3.145.0 (Brian): guide_letters_only = Belle names each key, no finger directions.
            const full = !step.guide_letters_only && ch !== " " && (step.guide_keys == null || step.guide_keys.indexOf(ch.toLowerCase()) >= 0 || /[A-Z]/.test(ch));
            let items = this.guideClips(ch, full);
            if (step.guide_letters_only && ch !== ch.toLowerCase()) items = items.slice(0, 2);   // "Capital", then the letter
            if (full && this.scene && this.scene.belle_intro && !this._belleIntroDone) {
                this._belleIntroDone = true;
                items.unshift(this._clipOrText("belle_patch_in_snu", "Belle here, patched in from the Earth Archive. I'll walk your fingers there, sugar. Take your time."));
            }
            // v3.134.0 (Brian): after Belle says where a key is, a clear instruction.
            if (full && ch !== " " && (GAME_DATA.audio_bank || {}).belle_press_now_snu) items.push({ clip: "belle_press_now_snu" });
            this.playChain(items.filter(Boolean));
            return;
        }
        let cue;
        if (step.custom_cues && step.custom_cues[KC.state.pointer]) {
            cue = step.custom_cues[KC.state.pointer];
        } else {
            cue = ch === " " ? "Space" : `Type ${ch}`;
        }
        const audioPath = step.audio_cues && step.audio_cues[KC.state.pointer];
        if (audioPath) KC.audio.playAudio(audioPath, cue, null);
        else KC.core.announce(cue);
    },

    // Capitals must match exactly (Shift held); everything else ignores case.
    _matches: function(ch, target) {
        if (/[A-Z]/.test(target)) return ch === target;
        return ch.toLowerCase() === target.toLowerCase();
    },

    typeKey: function(ch) {
        const step = this.current();
        const target = step.sequence[KC.state.pointer];
        if (this._matches(ch, target)) {
            KC.audio.playSound('click');
            KC.state.pointer++;
            if (KC.state.pointer < step.sequence.length) KC.skipAsk.later(100, () => this.announceCue());
            else this.completeStep();
        } else {
            KC.audio.playSound('error');
            if (step.guide === "belle") this.playChain(this.missClips(ch, target));
            else this.announceCue();
        }
        if (KC.els.inputTrap) KC.els.inputTrap.value = "";
    },

    /* --- Belle's finger guides (v3.120.0, Brian 2026-12-16) ---
     * A step with guide: "belle" works like The Earth Archive: Belle names each
     * key and says which finger to use and where it is; a wrong key gets her
     * "That was X" and directions. Letters use her recorded clips (char_x_snu,
     * guide_x_snu, the Archive's miss clips). Keys she has no clip for yet are
     * read by the screen reader from GUIDE_TEXT until her clips are recorded
     * under the names in GUIDE_CLIP (cost check with Brian first). */
    LEFT_HAND: "qwertasdfgzxcvb12345`~!@#$%",
    GUIDE_CLIP: {
        ".": "guide_period_snu", ",": "guide_comma_snu", " ": "space_tip_snu",
        "0": "guide_0_snu", "1": "guide_1_snu", "2": "guide_2_snu", "3": "guide_3_snu", "4": "guide_4_snu",
        "5": "guide_5_snu", "6": "guide_6_snu", "7": "guide_7_snu", "8": "guide_8_snu", "9": "guide_9_snu",
        "!": "guide_exclamation_snu", "@": "guide_at_snu", "#": "guide_hash_snu", "$": "guide_dollar_snu",
        "%": "guide_percent_snu", "^": "guide_caret_snu", "&": "guide_ampersand_snu", "*": "guide_asterisk_snu",
        "(": "guide_open_paren_snu", ")": "guide_close_paren_snu", "?": "guide_question_snu",
        "shiftLeft": "guide_shift_left_snu", "shiftRight": "guide_shift_right_snu"
    },
    NAME_CLIP: {
        ".": "sym_period_snu", ",": "sym_comma_snu", " ": "sym_spacebar_snu",
        "!": "sym_exclamation_point_snu", "@": "sym_at_symbol_snu", "#": "sym_hash_snu", "$": "sym_dollar_sign_snu",
        "%": "sym_percent_snu", "^": "sym_carat_snu", "&": "sym_ampersand_snu", "*": "sym_asterisk_snu",
        "(": "sym_open_parenthesis_snu", ")": "sym_closed_parenthesis_snu", "?": "sym_question_mark_snu"
    },
    GUIDE_TEXT: {
        ".": "Period. Right ring finger. From L, reach down one row.",
        ",": "Comma. Right middle finger. From K, reach down one row.",
        " ": "Space bar. Either thumb, along the bottom of the keyboard.",
        "1": "One. Left little finger. From A, reach up two rows.",
        "2": "Two. Left ring finger. From S, reach up two rows.",
        "3": "Three. Left middle finger. From D, reach up two rows.",
        "4": "Four. Left pointer finger. From F, reach up two rows.",
        "5": "Five. Left pointer finger. From F, reach up two rows and one key right.",
        "6": "Six. Right pointer finger. From J, reach up two rows and one key left.",
        "7": "Seven. Right pointer finger. From J, reach up two rows.",
        "8": "Eight. Right middle finger. From K, reach up two rows.",
        "9": "Nine. Right ring finger. From L, reach up two rows.",
        "0": "Zero. Right little finger. From the semicolon, reach up two rows.",
        "!": "Exclamation point. Hold the right Shift with your right little finger, and press 1 with your left little finger.",
        "@": "At sign. Hold the right Shift with your right little finger, and press 2 with your left ring finger.",
        "#": "Hash. Hold the right Shift with your right little finger, and press 3 with your left middle finger.",
        "$": "Dollar sign. Hold the right Shift with your right little finger, and press 4 with your left pointer finger.",
        "%": "Percent. Hold the right Shift with your right little finger, and press 5 with your left pointer finger.",
        "^": "Caret. Hold the left Shift with your left little finger, and press 6 with your right pointer finger.",
        "&": "Ampersand. Hold the left Shift with your left little finger, and press 7 with your right pointer finger.",
        "*": "Asterisk. Hold the left Shift with your left little finger, and press 8 with your right middle finger.",
        "(": "Open parenthesis. Hold the left Shift with your left little finger, and press 9 with your right ring finger.",
        ")": "Close parenthesis. Hold the left Shift with your left little finger, and press 0 with your right little finger.",
        "?": "Question mark. Hold the left Shift with your left little finger, and press slash with your right little finger, below the semicolon.",
        "shiftLeft": "Hold the left Shift with your left little finger. It is below the A, at the far left of the bottom row.",
        "shiftRight": "Hold the right Shift with your right little finger. It is below the semicolon, at the far right of the bottom row."
    },

    _clipOrText: function(clipKey, text) {
        if (clipKey && GAME_DATA.audio_bank && GAME_DATA.audio_bank[clipKey]) return { clip: clipKey };
        return text ? { text: text } : null;
    },

    // What Belle says for one key: its name, then (if asked) where it is.
    guideClips: function(ch, withGuide) {
        const out = [];
        const lower = ch.toLowerCase();
        if (/[a-z]/i.test(ch)) {
            if (ch !== lower) {
                const side = this.LEFT_HAND.indexOf(lower) >= 0 ? "shiftRight" : "shiftLeft";
                out.push(this._clipOrText("belle_capital_snu", "Capital"));
                out.push(this._clipOrText(`char_${lower}_snu`, ch));
                out.push(this._clipOrText(this.GUIDE_CLIP[side], this.GUIDE_TEXT[side]));
            } else {
                out.push(this._clipOrText(`char_${lower}_snu`, ch));
            }
            if (withGuide && ch === lower) out.push(this._clipOrText(`guide_${lower}_snu`, null));
        } else if (/[0-9]/.test(ch)) {
            if (withGuide) out.push(this._clipOrText(this.GUIDE_CLIP[ch], this.GUIDE_TEXT[ch]));
            else out.push(this._clipOrText(`num_${ch}_snu`, ch));
        } else {
            if (withGuide) out.push(this._clipOrText(this.GUIDE_CLIP[ch], this.GUIDE_TEXT[ch] || ch));
            else out.push(this._clipOrText(this.NAME_CLIP[ch], this.GUIDE_TEXT[ch] || ch));
        }
        return out.filter(Boolean);
    },

    // A wrong key: Belle's Earth Archive miss help for letters, else the guide again.
    missClips: function(pressed, target) {
        const arch = KC.mission && KC.mission.archive;
        const lower = target.toLowerCase();
        if (/[a-z]/.test(lower) && /^[a-z0-9]$/i.test(pressed) && target === lower && arch && arch._missClips) {
            try {
                const clips = arch._missClips(pressed.toUpperCase(), target.toUpperCase());
                if (clips && clips.length) return clips.map(c => ({ clip: c }));
            } catch (err) { /* fall through */ }
        }
        const said = pressed === " " ? "Space" : pressed;
        return [{ text: `That was ${said}.` }].concat(this.guideClips(target, true));
    },

    // Plays clips and spoken text one after another; a new cue or the end of the
    // scene stops the chain.
    playChain: function(items, done) {
        const tok = this._chainTok = (this._chainTok || 0) + 1;
        const step = (i) => {
            if (tok !== this._chainTok || KC.state.status !== "TUTORIAL") return;
            if (i >= items.length) { if (done) done(); return; }
            const it = items[i];
            if (it.gap && !it._waited) { it._waited = true; KC.skipAsk.later(it.gap, () => step(i)); return; }
            if (it.clip) KC.audio.playAudio(it.clip, "", () => step(i + 1));
            else { KC.core.announce(it.text); KC.skipAsk.later(600 + it.text.length * 55, () => step(i + 1)); }
        };
        step(0);
    },

    completeStep: function() {
        KC.audio.stopActiveAudio();
        this._chainTok = (this._chainTok || 0) + 1;
        KC.audio.playSound('success');
        this.typing = false;
        const step = this.current();
        if (step && step.after_lines && !this._afterDone) {
            this._afterPlaying = true;
            const token = this._token;
            KC.skipAsk.later(400, () => {
                if (token !== this._token || !this._afterPlaying) return;
                this.playLines(step.after_lines, () => this._endAfter());
            });
            return;
        }
        this._afterPlaying = false;
        this._afterDone = false;
        if (this.index + 1 < this.steps.length) {
            this.index++;
            this.startStep();
        } else {
            this.finish(false);
        }
    },

    // The reaction after a typed step is over (or Enter skipped it): move on.
    _endAfter: function() {
        if (!this._afterPlaying) return;
        this._afterPlaying = false;
        this._afterDone = true;
        this._chainTok = (this._chainTok || 0) + 1;
        KC.audio.stopActiveAudio();
        this.completeStep();
    },

    finish: function(skipped) {
        this._token = (this._token || 0) + 1;
        this._showContinue(null);
        KC.audio.stopActiveAudio();
        this._showImage(null);
        KC.els.displayText.classList.remove("film-title");
        const id = this.sceneId;
        const p = KC.state.profile;
        if (p && id) {
            if (!p.scenes_seen) p.scenes_seen = {};
            p.scenes_seen[id] = true;
            if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        }
        this._stopMusic();
        const done = this.onDone;
        this.sceneId = null; this.scene = null; this.steps = []; this.onDone = null; this.typing = false;
        KC.state.activeLesson = null;
        if (skipped) KC.core.announce("Scene skipped.");
        if (done) done(skipped);
        else KC.hub.enterHub();
    },

    // v3.167.0 (Brian): Escape stops everything and asks first.
    askToSkip: function() {
        KC.skipAsk.ask({
            text: this.sceneId === "tutorial"
                ? "Skip the rest of the tutorial? It stays in the Archive, under Story scenes. Press Y to skip, or N to carry on."
                : this.SKIP_TEXT,
            escape: true,
            hold: [this._loopAudio, this._ambAudio],
            yes: () => this.finish(true),
            no: () => {
                if (KC.audio.activeAudio || KC.skipAsk.waiting()) return;   // it was talking, and still is
                if (this.typing) { this.announceCue(); return; }
                const step = this.current() || {};                          // it was waiting for Enter
                const read = !step.audio_briefing && !step.lines;           // the question cut the screen reader off
                KC.core.announce((read ? step.briefing + " " : "") + KC.state.currentPrompt);
                this._showContinue(KC.state.currentPrompt);
            }
        });
    },
    SKIP_TEXT: "Skip this scene? It stays in the Archive, under Story scenes. Press Y to skip, or N to carry on.",

    // --- Keys (KC.input routes status TUTORIAL here) ---
    handleKey: function(e) {
        const step = this.current();
        if (!step) return;
        const expectShiftEnter = step.expect === "shift_enter" || step.tutorial_action === "shortcut_drill";

        if (e.key === "Escape") {
            e.preventDefault();
            if (e.repeat) return;
            if (this.scene && this.scene.escape === "once") this.finish(true);
            else this.askToSkip();
            return;
        }

        if (step.film) {                                         // Enter asks too: one key press must not end the film
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (e.repeat) return;
            if (this._filmOn) this.askToSkip(); else this.finish(false);
            return;
        }

        if (this._afterPlaying) {
            if (e.key === "Enter") { e.preventDefault(); this._endAfter(); }
            return;
        }

        if (e.key === "Enter" && e.shiftKey) {
            e.preventDefault();
            if (expectShiftEnter) this.completeStep();
            else this.replayStep();
            return;
        }
        if (e.key === "Enter") {
            e.preventDefault();
            if (expectShiftEnter) { KC.core.announce("Not quite. Hold Shift and press Enter."); return; }
            if (this.typing) { this.announceCue(); return; }
            if (!step.sequence) { this.completeStep(); return; }
            KC.audio.stopActiveAudio();
            this.startTyping(false);
            return;
        }
        if (this.typing && e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
            e.preventDefault();
            this.typeKey(e.key);
        }
    },

    // --- Pictures and music ---
    // v3.143.0 (Brian, after Barb's playthrough): a bright bar at the bottom of the
    // screen when the scene is waiting for Enter, so sighted players without a screen
    // reader know what to do. Hidden from screen readers, which hear the prompt instead.
    _showContinue: function(prompt) {
        let bar = document.getElementById("scene-continue");
        if (!prompt) { if (bar) bar.hidden = true; return; }
        if (!bar) {
            bar = document.createElement("div");
            bar.id = "scene-continue";
            bar.setAttribute("aria-hidden", "true");
            document.body.appendChild(bar);
            setInterval(() => { if (!bar.hidden && (KC.state.status !== "TUTORIAL" || this.typing)) bar.hidden = true; }, 300);
        }
        bar.textContent = prompt.replace(/\.$/, "");
        bar.hidden = false;
        if (KC.audio.playYourTurn) KC.audio.playYourTurn();   // v3.144.0 (Brian): soft chime
    },

    _showImage: function(step) {
        let img = document.getElementById("scene-image");
        if (!step || !step.image) { if (img) { img.hidden = true; img.removeAttribute("src"); } return; }
        if (!img) {
            img = document.createElement("img");
            img.id = "scene-image";
            img.alt = "";                         // never read aloud (Brian, 2026-12-16)
            img.setAttribute("aria-hidden", "true");
            const area = document.getElementById("display-area");
            if (area) area.insertBefore(img, area.firstChild); else return;
        }
        img.src = step.image;
        img.hidden = false;
    },

    _startMusic: function() {
        const s = this.scene;
        this._musicStyle = null;
        if (!s || !KC.bgm || !KC.bgm.isInitialized) return;
        let style = s.music || null;
        if (s.music_tracks && s.music_tracks.length) {
            style = "scene_" + this.sceneId;
            KC.bgm.playlists[style] = s.music_tracks.slice();
            if (KC.bgm.missionOnly.indexOf(style) === -1) KC.bgm.missionOnly.push(style);
        }
        if (style && KC.bgm.playlists[style]) {
            this._musicStyle = style;
            KC.bgm.switchToStyle(style);
        }
    },

    // v3.130.0 (Brian's polka): a song that loops under a scene's talk, from a
    // step with loop: key until a step with loop: "stop" or the scene ends.
    // Kept low so speech stays clear; the hub music fades out meanwhile.
    LOOP_VOLUME: 0.3,
    MUZAK_STARTS: [0, 106.5, 234.1, 353.6],
    // v3.140.0 (Brian): "spacebattle" plays one of his eight space battle songs, picked at
    // random, at about the level of the elevator muzak so speech stays clear.
    SPACEBATTLE_VOLUME: 0.085,
    _startLoop: function(key) {
        let path = (GAME_DATA.audio_bank || {})[key];
        // v3.141.0: "spacewonder" does the same with his Orchestral Space Wonder songs (the Bridge).
        if (key === "spacebattle" || key === "spacewonder") path = "audio/music/mu_" + key + (1 + Math.floor(Math.random() * 8)) + ".mp3";
        if (!path || (this._loopAudio && this._loopKey === key)) return;
        this._stopLoop();
        const a = new Audio(path);
        a.loop = true;
        a.volume = (key === "spacebattle" || key === "spacewonder") ? this.SPACEBATTLE_VOLUME : this.LOOP_VOLUME;
        // v3.135.0 (Brian): bcs_muzak holds his four elevator songs back to back;
        // each ride starts on a different song, and the four loop on from there.
        if (key === "bcs_muzak" && this.MUZAK_STARTS) {
            const m = /^ride_(\d+)$/.exec(this.sceneId || "");
            const n = m ? (+m[1] - 1) : Math.floor(Math.random() * this.MUZAK_STARTS.length);
            const at = this.MUZAK_STARTS[n % this.MUZAK_STARTS.length];
            const seek = () => { try { a.currentTime = at; } catch (e) {} };
            if (a.readyState >= 1) seek(); else a.addEventListener("loadedmetadata", seek, { once: true });
        }
        const p = a.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
        this._loopAudio = a;
        this._loopKey = key;
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(true);
    },

    AMBIENT_VOLUME: 0.8,
    // v3.193.0 (Brian heard a gap each time the falling lift looped): an Audio element
    // pauses for a moment before it starts over. These loops play through Web Audio
    // instead, which does not. Each file has half a second extra at both ends, so the
    // loop [start, end] in seconds never touches the silence an MP3 decoder may add.
    SEAMLESS: { sfx_lift_fall_loop: [0.5, 14.5] },
    _startAmbient: function(key) {
        const path = (GAME_DATA.audio_bank || {})[key];
        if (!path || (this._ambAudio && this._ambKey === key)) return;
        this._stopAmbient();
        this._ambKey = key;
        if (this.SEAMLESS[key] && this._startSeamless(key, path)) return;
        this._ambAudio = this._ambientElement(path);
    },
    _ambientElement: function(path) {
        const a = new Audio(path);
        a.loop = true;
        a.volume = this.AMBIENT_VOLUME;
        const p = a.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
        return a;
    },
    _startSeamless: function(key, path) {
        let ctx;
        try {
            if (!KC.audio.ctx) KC.audio.init();
            ctx = KC.audio.ctx;
            if (ctx.state === "suspended") ctx.resume();
        } catch (e) { return false; }
        // paused: true keeps the skip question from pausing it by hand; the question
        // suspends the whole audio context, which freezes this sound and lets it go on.
        const h = { paused: true, src: null, gain: null, stopped: false };
        h.pause = () => {
            h.stopped = true;
            if (!h.src) return;
            const t = ctx.currentTime;
            h.gain.gain.setValueAtTime(this.AMBIENT_VOLUME, t);
            h.gain.gain.linearRampToValueAtTime(0, t + 0.03);
            h.src.stop(t + 0.04);
        };
        this._ambAudio = h;
        fetch(path).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
            .then(b => ctx.decodeAudioData(b))
            .then(buf => {
                if (h.stopped) return;
                const src = ctx.createBufferSource(), gain = ctx.createGain();
                src.buffer = buf;
                src.loop = true;
                src.loopStart = this.SEAMLESS[key][0];
                src.loopEnd = this.SEAMLESS[key][1];
                gain.gain.value = this.AMBIENT_VOLUME;
                src.connect(gain); gain.connect(ctx.destination);
                src.start(0, src.loopStart);
                h.src = src; h.gain = gain;
            })
            .catch(() => { if (!h.stopped && this._ambAudio === h) this._ambAudio = this._ambientElement(path); });
        return true;
    },
    _stopAmbient: function() {
        if (!this._ambAudio) return;
        this._ambAudio.pause();
        this._ambAudio = null; this._ambKey = null;
    },

    _stopLoop: function() {
        if (!this._loopAudio) return;
        this._loopAudio.pause();
        this._loopAudio = null;
        this._loopKey = null;
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(false);
    },

    _stopMusic: function() {
        this._stopLoop();
        this._stopAmbient();
        if (this._filmDuck) { this._filmDuck = false; if (KC.bgm && KC.bgm.duck) KC.bgm.duck(false); }
        if (this._musicStyle && KC.bgm && KC.bgm.restoreStyle) KC.bgm.restoreStyle();
        this._musicStyle = null;
    }
};

// v3.168.0 (Brian): the opening, like the start of a film. Hope narrates. He mixed it
// himself, so the times below are from his Reaper project (docs/story/opening_scene_script.md).
GAME_DATA.scenes.opening = {
    title: "The opening scene",
    steps: [{
        id: "opening_1",
        name: "Opening",
        audio_briefing: "audio/scenes/opening.mp3?v=1",
        film: [
            { at: 0, image: "art/locations/web/01_ship_exterior.jpg" },
            { at: 8, text: "In the silence between the stars, one ship carries learning from world to world. Her name is The Final Suggestion." },
            { at: 18.3, text: "She is a teaching ship." },
            { at: 19.8, text: "Snippy: I am a tactical vessel." },
            { at: 22.2, text: "A teaching ship." },
            { at: 23.8, text: "Snippy: With a cannon." },
            { at: 25.4, image: "art/locations/web/02_ship_cutaway.jpg", text: "Her crew are artificial minds. Brilliant. Tireless. And very nearly in control." },
            { at: 32.2, image: "art/locations/web/04_garbage_deck.jpg", text: "(Crash)" },
            { at: 36.6, text: "Belle: Nobody panic! The garbage is only a little bit on fire!" },
            { at: 42, image: "art/scenes/web/05_medbay_didja.jpg", text: "Doctor Didja: Have you tried turning the garbage off, and on again?" },
            { at: 47, image: "art/locations/web/02_ship_cutaway.jpg", text: "But not one of them has hands. So for fifty years, every key on board has been pressed by one very old human." },
            { at: 55.4, image: "art/scenes/web/01_ck_first_meeting.jpg", text: "(One slow key. Then another.)" },
            { at: 58.6, text: "Commander Keyboard: Fifty years! And the E still sticks!" },
            { at: 61.9, image: "art/story/web/02_glitch_swarm.jpg", text: "" },
            { at: 65, text: "Now there is a virus loose in the ship." },
            { at: 68, image: "art/story/web/05_advance_guard.jpg", text: "And out of the dark comes the Chrome Armada, with one message." },
            { at: 76.6, text: "The Armada: Great news. Your crew has been selected for an upgrade. The upgrade is not having a crew." },
            { at: 84.2, image: "art/locations/web/01_ship_exterior.jpg", text: "To save the ship, they need someone new at the keyboard. Someone brave. Someone quick. Someone with fingers." },
            { at: 93.7, image: "art/scenes/web/02_amelia_welcome.jpg", text: "Amelia: Good news, everyone. We got a cadet." },
            { at: 96.6, text: "Snippy: Is it a good one?" },
            { at: 97.8, text: "Amelia: It's the one that answered the ad." },
            { at: 101.3, image: "art/locations/web/12_bridge.jpg", text: "Six decks. One keyboard. And at the very top, one empty chair." },
            { at: 108.3, title: true, text: "KEYBOARD COMMANDER" },
            { at: 116.9, image: "art/scenes/web/03_snippy_garbage_deck.jpg", text: "Snippy: Hey! Who is that? And who gave her control over my intercom?" }
        ]
    }]
};
GAME_DATA.scenes.opening.steps[0].briefing = GAME_DATA.scenes.opening.steps[0].film.map(f => f.text).filter(t => t && t[0] !== "(").join(" ");

// v3.184.0 (Brian): the prize for all six store sets. He made the song in Suno with
// Amelia's voice; the words and the store pictures follow it line by line.
GAME_DATA.scenes.store_song = {
    title: "A Whole Lot of Nothing",
    steps: [{
        id: "store_song_1",
        name: "Song",
        audio_briefing: "audio/music/whole_lot_of_nothin.mp3?v=1",
        said: "A Whole Lot of Nothing, sung by Commander Amelia. Press Escape to skip.",
        lead: 4500,                                          // the song waits for those words
        volume: 0.5,                                         // the file is much louder than speech
        film: [
            { at: 0, image: "art/store/web/song_stage.jpg", text: "A WHOLE LOT OF NOTHING\nSung by Commander Amelia Circuit" },
            { at: 13.4, image: "art/store/web/song_shop.jpg", text: "I popped in to browse, I was just passing through," },
            { at: 16.4, image: "art/store/web/glove.jpg", text: "Walked out with one glove, 'cause they didn't have two!" },
            { at: 19.8, image: "art/store/web/fish.jpg", text: "A fish on a board that can sing half a song," },
            { at: 23.0, image: "art/store/web/song_duet.jpg", text: "It flaps and it croaks and it gets the words wrong!" },
            { at: 26.5, image: "art/store/web/song_bags.jpg", text: "Data Blocks here, Data Blocks there," },
            { at: 29.6, text: "I spent my whole fortune, and what do I care?" },
            { at: 32.9, image: "art/store/web/napkin.jpg", text: "A napkin in plastic, a phone off the hook," },
            { at: 34.5, image: "art/store/web/phone.jpg", text: "A napkin in plastic, a phone off the hook," },
            { at: 36.2, image: "art/store/web/song_shop.jpg", text: "I said I'd buy nothing, I just came to look!" },
            { at: 39.2, image: "art/store/web/song_stage.jpg", text: "Oh, it's a whole lot of nothing," },
            { at: 41.0, text: "And all of it's mine!" },
            { at: 42.7, text: "A whole lot of nothing," },
            { at: 44.3, text: "And doesn't it shine!" },
            { at: 46.1, image: "art/store/web/song_bags.jpg", text: "Fifteen hundred Data Blocks, gone in a flash," },
            { at: 49.0, image: "art/store/web/song_queen.jpg", text: "I'm the queen of the bargains, the star of the trash!" },
            { at: 53, image: "art/store/web/song_stage.jpg", text: "" },
            { at: 57.1, image: "art/store/web/bolts.jpg", text: "A box full of bolts and a biscuit, just half," },
            { at: 62.2, image: "art/store/web/windchime.jpg", text: "A chime made of spanners, a signed photograph!" },
            { at: 63.9, image: "art/store/web/photo.jpg", text: "A chime made of spanners, a signed photograph!" },
            { at: 65.5, image: "art/store/web/capitals.jpg", text: "A jar full of capitals, all shouting \"A!\"" },
            { at: 68.7, image: "art/store/web/soup.jpg", text: "A dented old soup can that drips every day!" },
            { at: 72.2, image: "art/store/web/earmuffs.jpg", text: "Earmuffs with fluff, jazz hands on sticks," },
            { at: 73.6, image: "art/store/web/jazzhands.jpg", text: "Earmuffs with fluff, jazz hands on sticks," },
            { at: 75.2, image: "art/store/web/bandage.jpg", text: "A bandage for keyboards that nothing can fix!" },
            { at: 78.4, image: "art/store/web/carpet.jpg", text: "The red carpet's short, but I strut like a queen," },
            { at: 81.7, text: "The shortest parade that you've ever seen!" },
            { at: 84.6, image: "art/store/web/song_stage.jpg", text: "Oh, it's a whole lot of nothing," },
            { at: 86.5, text: "And all of it's mine!" },
            { at: 88.2, text: "A whole lot of nothing," },
            { at: 89.8, text: "And doesn't it shine!" },
            { at: 91.6, image: "art/store/web/song_bags.jpg", text: "Fifteen hundred Data Blocks, gone in a flash," },
            { at: 94.5, image: "art/store/web/song_queen.jpg", text: "I'm the queen of the bargains, the star of the trash!" },
            { at: 98.2, image: "art/store/web/store_0.jpg", text: "" },
            { at: 100.2, image: "art/store/web/store_1.jpg", text: "" },
            { at: 102.2, image: "art/store/web/store_2.jpg", text: "" },
            { at: 104.2, image: "art/store/web/store_3.jpg", text: "" },
            { at: 106.2, image: "art/store/web/store_4.jpg", text: "" },
            { at: 108.2, image: "art/store/web/store_5.jpg", text: "" },
            { at: 110.2, image: "art/store/web/stethoscope.jpg", text: "Did I need a stethoscope made for a toaster?" },
            { at: 113.4, text: "No! But I bought it!" },
            { at: 116.5, image: "art/store/web/thruster.jpg", text: "A thruster you blow up, a cannon with bows?" },
            { at: 118.1, image: "art/store/web/cannon.jpg", text: "A thruster you blow up, a cannon with bows?" },
            { at: 119.7, text: "Yes! Don't you knock it!" },
            { at: 123.2, image: "art/store/web/song_shop.jpg", text: "Twenty-four treasures from six little stores," },
            { at: 129.2, image: "art/store/web/song_bags.jpg", text: "And if they restock, I'll be back for some more!" },
            { at: 136.3, image: "art/store/web/song_stage.jpg", text: "Oh, it's a whole lot of nothing," },
            { at: 138.3, text: "And all of it's mine!" },
            { at: 139.9, text: "A whole lot of nothing," },
            { at: 141.5, text: "And doesn't it shine!" },
            { at: 143.5, image: "art/store/web/song_bags.jpg", text: "Fifteen hundred Data Blocks, gone in a flash," },
            { at: 146.1, image: "art/store/web/song_queen.jpg", text: "I'm the queen of the bargains, the star of the trash!" },
            { at: 149.3, image: "art/store/web/napkin.jpg", text: "It's plastic, fantastic," },
            { at: 151.0, image: "art/store/web/song_bags.jpg", text: "My spending was drastic," },
            { at: 152.6, image: "art/store/web/thruster.jpg", text: "My budget's elastic," },
            { at: 154.4, image: "art/store/web/cannon.jpg", text: "Completely bombastic!" },
            { at: 155.9, image: "art/store/web/song_finale.jpg", text: "A whole lot of nothing!" },
            { at: 161.9, text: "And I bought it all!" }
        ]
    }]
};
GAME_DATA.scenes.store_song.steps[0].briefing = GAME_DATA.scenes.store_song.steps[0].film.map(f => f.text).filter((t, i, all) => t && t !== all[i - 1]).join(" ");

// v3.167.0 (Brian): what a player who skips the tutorial still needs to know.
GAME_DATA.scenes.skip_tips = {
    title: "Quick tips",
    escape: "once",
    hidden: true,
    steps: [{
        id: "skip_tips_1",
        name: "Quick tips",
        briefing: "Four quick tips.\n\nOne. Rest your pointer fingers on F and J. Both keys have a small bump.\n\nTwo. In menus, Up and Down Arrow move, Enter chooses, and Escape goes back.\n\nThree. When the crew is talking, Enter moves on, and Shift plus Enter plays it again.\n\nFour. Every mission's setup screen starts with How to play.\n\nThe tutorial is in the Archive, under Story scenes, whenever you want it."
    }]
};
GAME_DATA.scenes.skip_tips.steps[0].lines = [{ text: GAME_DATA.scenes.skip_tips.steps[0].briefing.replace(/\n+/g, " ") + " Press Enter to continue.", who: "tips" }];

// The old name, for anything that still calls it.
KC.tutorial = {
    handleGlobalKeys: function(e) { KC.scenes.handleKey(e); }
};
