/* kc_call.js - v3.169.0
 *
 * Call Commander Keyboard (Brian, 2026-12-19; docs/story/release_gates_and_pay_plan.md
 * section 7). The hub row rings him up: he answers, says what is left on this
 * deck, gives one piece of advice and hangs up. Enter skips to the next line,
 * Escape hangs up. Clips are ck_call_* in audio/mg_call; a line without its
 * clip is read by the screen reader.
 *
 * profile.ck_calls = { total, d0..d5, trapped, beaten, advice }: which line is next.
 */

GAME_DATA.ck_call = {
    pickup: {
        0: ["Hmm? Who's this? Oh. The cadet. I was hoping for a wrong number.", "You again. I had you down as gone by Tuesday."],
        1: ["Still aboard, are you? I've had this job for fifty years, cadet. You've had yours since breakfast.", "Make it quick. I'm very busy not worrying about you."],
        2: ["Ah. Cadet. You wouldn't happen to know a six digit number, would you? No reason.", "Speak up. It's noisy down there, and the fluffy thing is breathing on the microphone."],
        3: ["Quietly, cadet. The doctor's looking for me.", "Hmm? Oh, it's you. My hands are tired today. Don't tell the doctor."],
        4: ["There you are, partner. Don't let that go to your head.", "Cadet. Good. I was just about to call you. I wasn't, but I was about to."],
        5: ["All the way up to the Bridge. Hmm. That's a bet I've lost.", "Come in, cadet. Mind the chair. Nobody sits in the chair."]
    },
    talk: {
        snippy: "You still have to talk to Snippy about the Incinerator. She's the whole ship, so she's not hard to find.",
        junie:  "You still have to talk to Junie, in Crew Comms. Stand well back from the laminator.",
        jerry:  "You still have to talk to Jerry, in Crew Comms. Bring earplugs.",
        vger:   "Talk to V-Ger before you go near the Core. Softly. Mind the fluff.",
        didja:  "Talk to Doctor Didja before you fight that virus. If he asks, you haven't seen me.",
        orders: "Talk to Snippy about the battle orders. Put the punctuation in, or she sulks."
    },
    need: "You still need",
    more: "more Data Blocks.",
    price: {
        0: "Then Snippy will open the Incinerator. She calls it a processing fee. I call it robbery.",
        1: "Then Deiter will see you. He never takes bribes. He takes donations.",
        2: "Then V-Ger will open the Core. It all goes on earmuffs. Don't ask.",
        3: "Then the doctor will let you at that virus. Why do you think I missed all those checkups? Have you seen his bills?",
        4: "Then Snippy will let you at the Advance Guard. She calls it a war bond. I bought one fifty years ago. I'm still waiting for my change."
    },
    enough: "You've got enough Data Blocks. Choose the boss on the deck menu, and pay up.",
    numbers: "And V-Ger wants to see you on the number row first. It's the one above the letters. It's been there the whole time.",   // v3.196.0
    paid: "It's paid for. The door's open. What are you calling me for? Go and fight it.",
    beaten: ["You've beaten the boss on this deck. The elevator's working. Up you go. I'll take the stairs.", "There's nothing left to fight on this deck. Try the elevator. I don't trust it, but you're young."],
    advice: {
        acoustic:  "Try Acoustic Analysis. Messages with holes in them. It pays better than the everyday training.",
        launch:    "Try Launch Codes, on the number row. There's good money in numbers.",
        engine:    "Try Engine Tuning. It pays well, and it's the only music I'll put up with.",
        shift:     "Try Shift Change. The doctor pays well for capital letters.",
        intercept: "Try Interception. You splat things, and they pay you for it. In my day we did it for nothing.",
        short:     "Stop doing the short runs. Short runs, short pay.",
        old:       "Leave the old keys alone. You know them already, so they only pay a quarter.",
        accuracy:  "Slow down. Clean typing pays more than sloppy typing. I've been telling people that for fifty years.",
        vowels:    "Can't find the vowels? E, I, O and U live on the row above. The Earth Archive will show you, or poke about in the Echo Chamber. They haven't moved in fifty years.",
        general:   "Keep at the everyday training. Clean runs pay best."
    },
    exam: {
        no:  "You haven't passed my typing exam yet. Twenty five words a minute, eighty five percent right, on level two or level three. And no bribes. I have standards.",
        yes: "You've passed my exam. Now the Final Exam is waiting, and so is the whole Armada. Off you go, cadet. I'll be right beside you."
    },
    trapped: ["Hello? Cadet? Is that you? No. That's a duck. I'm stuck in the Earth Archive. It's very loud, and nobody in here has a keyboard.",
              "Cadet! The stations on the Bridge! Learn the shortcuts, and get me out of here. The goat has eaten my hat."],
    rescued: "Ah. The Keyboard Commander. I'm retired, you know. Properly, this time. What do you want? No, no. Don't hang up. Stay on the line a minute.",
    bye: ["Fingers on F and J, cadet.", "That's all. I'm hanging up now. Which button is it?", "Goodbye. Don't call before lunch.", "Back to work, cadet."]
};

KC.call = {
    lines: null,
    index: 0,
    token: 0,

    list: function(names) {
        return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] || "");
    },

    /* --- What he says --- */

    _records: function() { return (KC.state.profile && KC.state.profile.mission_records) || {}; },

    // The first talk this deck's boss still needs, or null.
    missingTalk: function(d) {
        const need = [["D00-INCINERATOR", "snippy"], ["D01-COMMS", "junie", "jerry"], ["D02-CORE", "vger"], ["D03-VIRUS", "didja"], ["D04-ADVANCE", "orders"]][d];
        if (!need) return null;
        const talked = (this._records()[need[0]] || {}).talked || {};
        return need.slice(1).find(who => !talked[who]) || null;
    },

    // Every piece of advice that fits, most useful first.
    adviceList: function(d) {
        const recs = this._records(), p = KC.state.profile || {}, out = [];
        const some = (o) => Object.keys(o || {}).length > 0;
        const wonLaunch = Object.keys(p.first_wins || {}).concat(Object.keys(p.fanfares || {})).some(k => k.indexOf("D00-MISSION-LAUNCH|") === 0);
        if (d === 1 && !some((recs["D01-MISSION-ACOUSTIC"] || {}).best_first_try)) out.push("acoustic");
        if (d === 2 && !wonLaunch) out.push("launch");
        if (d === 2 && !some((recs["D02-ENGINE"] || {}).tuned)) out.push("engine");
        if (d === 3 && !some((recs["D03-SHIFT"] || {}).cleared)) out.push("shift");
        if (d === 4 && !some((recs["D04-INTERCEPT"] || {}).cleared)) out.push("intercept");
        const runs = (p.session_log || []).filter(r => r.result !== "left" && KC.gates._kind(r.id)).slice(-5);
        if (runs.filter(r => r.len === 0).length >= 3) out.push("short");
        if (runs.filter(r => KC.gates.setIsOld(r.id, r.keySet)).length >= 3) out.push("old");
        const acc = runs.filter(r => typeof r.acc === "number").map(r => r.acc);
        if (acc.length && acc.reduce((a, b) => a + b, 0) / acc.length < 90) out.push("accuracy");
        out.push("general");
        // v3.173.0 (Brian): the Garbage Deck race needs the vowels. First for a player
        // who has not raced there yet or missed them last time, otherwise last.
        if (d === 0) { if (this._vowelTrouble(p)) out.unshift("vowels"); else out.push("vowels"); }
        return out;
    },

    _vowelTrouble: function(p) {
        const race = KC.handlers.race, id = "D00-MISSION-RACE";
        const last = (p.session_log || []).filter(r => r.id === id && KC.gates.setDeck(id, r.keySet) === 0).pop();
        return !last || race.helpMisses(Object.fromEntries(last.missed || [])) >= race.TIP_AFTER;
    },

    // Rounded up to a multiple of 5, and joined from "three hundred" and "forty five".
    numberClips: function(n) {
        const up = Math.ceil(n / 5) * 5, clips = [];
        if (up >= 100) clips.push(`ck_call_n${Math.floor(up / 100) * 100}`);
        if (up % 100) clips.push(`ck_call_n${up % 100}`);
        return clips;
    },

    build: function(d) {
        const L = GAME_DATA.ck_call, p = KC.state.profile, c = p.ck_calls = p.ck_calls || {};
        const turn = (key, n) => { const i = (c[key] || 0) % n; c[key] = i + 1; return i; };
        const say = (text, ...clips) => ({ text, clips });
        const one = (key, list, name) => { const i = turn(key, list.length); return say(list[i], `ck_call_${name}${i + 1}`); };

        const exam = this._records()["D05-SAFARI-EXAM"] || {};
        if (Object.keys(exam.cleared || {}).length) return [say(L.rescued, "ck_call_rescued")];
        if (KC.hub.bossBeaten(5)) return [Object.assign(one("trapped", L.trapped, "trapped"), { zoo: true })];

        const out = [one(`d${d}`, L.pickup[d], `pickup${d}_`)];
        if (d === 5) {
            const ok = KC.hub.typingPassed() ? "yes" : "no";
            out.push(say(L.exam[ok], `ck_call_exam_${ok}`));
        } else if (KC.hub.bossBeaten(d)) {
            out.push(one("beaten", L.beaten, "beaten"));
        } else {
            // v3.172.0: a boss's own talk opens with the boss; Junie and Jerry are always in.
            const who = (d === 1 || KC.hub.bossOpen(d)) ? this.missingTalk(d) : null;
            if (who) out.push(say(L.talk[who], `ck_call_talk_${who}`));
            const short = KC.gates.short(d);
            // The test profiles hear what a player would, although their bosses are open.
            if (KC.hub.bossBribed(d)) { if (!who) out.push(say(L.paid, "ck_call_paid")); }
            else if (short === 0 && KC.gates.numbersLeft(d)) {
                out.push(say(L.numbers, "ck_call_numbers"), say(L.advice.launch, "ck_call_advice_launch"));
            }
            else if (short === 0) out.push(say(L.enough, "ck_call_enough"));
            else {
                out.push(say(`${L.need} ${Math.ceil(short / 5) * 5} ${L.more}`, "ck_call_need", ...this.numberClips(short), "ck_call_more"));
                out.push(say(L.price[d], `ck_call_price${d}`));
                if (KC.gates.numbersLeft(d)) out.push(say(L.numbers, "ck_call_numbers"));
                const all = this.adviceList(d), pick = all.find(a => a !== c.advice) || all[0];
                c.advice = pick;
                out.push(say(L.advice[pick], `ck_call_advice_${pick}`));
            }
        }
        out.push(one("bye", L.bye, "bye"));
        return out;
    },

    /* --- The call --- */

    start: function() {
        const d = KC.hub.currentDeckID();
        this.lines = this.build(d);
        KC.core.saveProgress();
        this.index = -1;
        KC.state.status = "CK_CALL";
        if (KC.input && KC.input.flush) KC.input.flush();
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(true);
        KC.core.announce("Calling Commander Keyboard. Enter skips a line, Escape hangs up.");
        this._render("Ringing...");
        const t = ++this.token;
        // The ring starts after the screen reader has begun; it never strands the player.
        setTimeout(() => { if (t === this.token) this._clips(["sfx_call_ring"], t, () => this.next()); }, 2600);
    },

    next: function() {
        const t = ++this.token;
        KC.audio.stopActiveAudio();
        this.index += 1;
        const line = this.lines[this.index];
        if (!line) { this.hangUp(true); return; }
        this._render(line.text);
        if (line.zoo) this._zoo(true);
        const bank = GAME_DATA.audio_bank || {};
        const go = () => { if (t === this.token) setTimeout(() => { if (t === this.token) this.next(); }, 350); };
        if (line.clips.every(c => bank[c])) { this._clips(line.clips, t, go, line.text); return; }
        KC.core.announce(line.text);
        this.timer = setTimeout(go, 1500 + line.text.length * 65);
    },

    _clips: function(clips, t, done, text) {
        const bank = GAME_DATA.audio_bank || {};
        const step = (i) => {
            if (t !== this.token) return;
            if (i >= clips.length) { done(); return; }
            if (!bank[clips[i]]) { step(i + 1); return; }
            KC.audio.playAudio(clips[i], i === 0 ? text || "" : "", () => step(i + 1));
        };
        step(0);
    },

    // Trapped in the Earth Archive: the animals are behind him.
    _zoo: function(on) {
        if (this.zoo) { this.zoo.pause(); this.zoo = null; }
        const src = on && (GAME_DATA.audio_bank || {}).sfx_call_zoo;
        if (!src) return;
        this.zoo = new Audio(src);
        this.zoo.volume = 0.3;
        this.zoo.loop = true;
        this.zoo.play().catch(() => {});
    },

    hangUp: function(said) {
        this.token += 1;
        this.lines = null;
        KC.audio.stopActiveAudio();
        this._zoo(false);
        if (KC.bgm && KC.bgm.duck) KC.bgm.duck(false);
        if (KC.audio.playSFX) KC.audio.playSFX("sfx_call_hangup");
        KC.state.status = "MENU_NAV";
        const t = this.token;
        setTimeout(() => { if (t === this.token && KC.state.status === "MENU_NAV") KC.hub.renderGameMenu(true); }, said ? 900 : 500);
    },

    _render: function(text) {
        KC.els.displayText.textContent = `CALL: COMMANDER KEYBOARD\n\n${text}\n\n[Enter: Next line | Esc: Hang up]`;
        if (KC.els.statusBar) KC.els.statusBar.textContent = "On a call with Commander Keyboard";
        KC.hub.showHubImage(null, { label: "Call Commander Keyboard" });
    },

    key: function(e) {
        if (e.repeat) return;
        if (e.key === "Enter") this.next();
        else if (e.key === "Escape") this.hangUp(false);
    }
};

// The recordings: every line above, the numbers and the sounds (audio/mg_call).
KC.call.UNRECORDED = ["ck_call_numbers"];                 // the screen reader reads these until they are recorded
KC.call.clipTexts = function() {
    const L = GAME_DATA.ck_call, out = {};
    const tens = ["", "ten", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
    const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
    Object.keys(L.pickup).forEach(d => L.pickup[d].forEach((t, i) => { out[`ck_call_pickup${d}_${i + 1}`] = t; }));
    [["beaten", "beaten"], ["trapped", "trapped"], ["bye", "bye"]].forEach(([k, id]) => L[k].forEach((t, i) => { out[`ck_call_${id}${i + 1}`] = t; }));
    Object.keys(L.talk).forEach(k => { out[`ck_call_talk_${k}`] = L.talk[k]; });
    Object.keys(L.price).forEach(d => { out[`ck_call_price${d}`] = L.price[d]; });
    Object.keys(L.advice).forEach(k => { out[`ck_call_advice_${k}`] = L.advice[k]; });
    Object.keys(L.exam).forEach(k => { out[`ck_call_exam_${k}`] = L.exam[k]; });
    ["need", "more", "enough", "numbers", "paid", "rescued"].forEach(k => { out[`ck_call_${k}`] = L[k]; });
    for (let h = 1; h <= 9; h++) out[`ck_call_n${h * 100}`] = `${ones[h]} hundred`;
    for (let n = 5; n < 100; n += 5) {
        out[`ck_call_n${n}`] = n === 5 ? "five" : n === 15 ? "fifteen" : n % 10 ? `${tens[Math.floor(n / 10)]} five` : tens[n / 10];
    }
    return out;
};
(function() {
    const bank = GAME_DATA.audio_bank = GAME_DATA.audio_bank || {};
    Object.keys(KC.call.clipTexts()).concat("sfx_call_ring", "sfx_call_hangup", "sfx_call_zoo").filter(id => !KC.call.UNRECORDED.includes(id))
        .forEach(id => { bank[id] = `audio/mg_call/${id}.mp3?v=1`; });
})();
