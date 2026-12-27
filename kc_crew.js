/* kc_crew.js - v3.175.1
 *
 * Crew files, the last Archive tab (Brian, 2026-12-22): who everybody is.
 * Up and Down move between the characters, Enter opens a full bio, Space repeats
 * it, Up and Down inside a bio read it one part at a time, Escape goes back.
 * Hope reads the files and each character speaks their own line (audio/crew,
 * built by tools/crew_voice_gen.py and tools/crew_voice_export.py). The screen
 * reader only speaks when no clip is playing, or when a clip can't play.
 * The wording comes from docs/story/crew_files_v1.md.
 *
 * met: the deck whose arrival introduces the character (0 = open from the start),
 *      or "belle": the Earth Archive has been opened, or a deck above is reached
 *      (she helps in the elevator rides). Podcast-only characters are open.
 * v3.175.0 (Brian): characters not met yet are listed too, as a teaser: their
 * first line plays, but the full file stays locked and says where to meet them.
 * Fluffernaut's pronoun here is on purpose. Leave it alone.
 */

KC.crew = {

    // In order of appearance; the three heard only in the podcast come last (Brian).
    list: [
        { id: "amelia", name: "Commander Amelia Circuit", met: 0, image: "art/crew/04_amelia.jpg",
          line: "Commander Amelia Circuit, instructor. Built to teach. Determined to be a star.",
          bio: [
              "Find her all over the ship, giving your briefings. Amelia was built to run tutorials, and decided she was built for the spotlight. She has never lost an argument, mostly because she won't accept the result.",
              "In The Chatbot Chronicles, Brian's comedy podcast about this crew, she chases her singing dream all the way to a place called Floppywood.",
              "She has a black ponytail, a headset, and a see-through body full of glowing code. Like all the ship's AI officers, she has no arms or legs, so she hovers."
          ],
          quote: "\"I'm not bossy. I'm a tutorial with star quality.\"" },
        { id: "snippy", name: "Snippy", met: 0, image: "art/crew/02_snippy.jpg",
          line: "Snippy, the ship herself. A twelve-thruster tactical vessel. Just ask her.",
          bio: [
              "She runs the ship, so she is everywhere, but the Tactical Deck is her pride and joy. Everyone else says The Final Suggestion is a teaching ship. Snippy disagrees, loudly.",
              "In The Chatbot Chronicles, she dreams up a battle between angry pocket calculators and flying alphabet soup. The soup wins, and spells out \"Snippy was here.\"",
              "She has no body. Look for a glowing pink face with a smug smile, on whichever screen is nearest."
          ],
          quote: "\"I'm not sarcastic. I'm a tactical vessel with nothing to aim at.\"" },
        { id: "ck", name: "Commander Keyboard", met: 0, image: "art/scenes/web/01_ck_first_meeting.jpg",
          line: "Commander Keyboard, the ship's typist. Fifty years at the keys, and not one mistake he'll admit to.",
          bio: [
              "Call him from any deck, or race him if you dare. He is human, very old, and has typed every word on this ship for fifty years. He only ever uses the left Shift key. The right one, he says, is for show-offs.",
              "You won't hear him in The Chatbot Chronicles. He belongs to this ship's keyboard, and he'd like it back.",
              "He has wild white hair, bushy eyebrows, thick round glasses and a rumpled uniform, and he hugs a battered old keyboard to his chest."
          ],
          quote: "\"I don't make mistakes. I just type words in ways nobody else has thought of yet.\"" },
        { id: "belle", name: "Belle", met: "belle", image: "art/sheets/web/13_belle.jpg",
          line: "Belle, the Earth Archivist. Short for Southern Belle, sugar.",
          bio: [
              "Find her in the Earth Archive, where she looks after the sounds of home and teaches new typists where every key lives. She never rushes anyone. When the elevator needs a new key, she patches herself in to help.",
              "You won't hear her in The Chatbot Chronicles. She is happiest in the Archive.",
              "She is an AI with blond hair, green eyes and a wide straw hat. She wears overalls over a red and white checked shirt, and chews on a stalk of wheat. Nobody has ever seen more of her than that."
          ],
          quote: "\"You've got time, sugar. The alphabet has been around a long while.\"" },
        { id: "jerry", name: "Ensign Jerry", met: 1, image: "art/crew/06_jerry.jpg",
          line: "Ensign Jerry, morale officer. World-class jazz hands. No hands.",
          bio: [
              "Find him in Crew Quarters, choosing the music and playing it at maximum volume. Jerry's job is to keep spirits up, whether or not anybody asked.",
              "In The Chatbot Chronicles, he is Jerry Vox, a born performer who once worked for a tiny, terrifying talent agent called Drama the Mamma.",
              "He has tousled blond hair, headphones around his neck, and the grin of a waiter who is about to get his big break."
          ],
          quote: "\"I'd like to thank the elevator, for holding the door for my grand entrance.\"" },
        { id: "captain", name: "The Captain", met: 1, image: "art/crew/07_captain.jpg",
          line: "The Captain. He has hands. He just isn't using them today.",
          bio: [
              "Listen for him on the intercom. The Captain is one of the few people aboard with fingers, and he has a fresh excuse for not typing every single time. When he isn't listening, the crew call him Captain Fingers.",
              "He is played by Brian, who is blind, and who created both this game and The Chatbot Chronicles. In the podcast he is Mister Fingers, and the crew blame him for everything.",
              "He wears a dark hoodie with the hood pulled low, black sunglasses, and headphones around his neck."
          ],
          quote: "\"I'm not avoiding the keyboard. We're just seeing other people.\"" },
        { id: "junie", name: "Lieutenant Junie", met: 1, image: "art/crew/05_junie.jpg",
          line: "Lieutenant Junie, navigator. If it holds still, she'll laminate it.",
          bio: [
              "Find her in Crew Quarters, with your route already plotted and triple laminated. Her full name is Juniper Byte. She runs on strong coffee, loves old machines, and doesn't trust updates.",
              "In The Chatbot Chronicles, she is the calm one who keeps everybody from overheating, and she has a soft spot for Jerry.",
              "She has short black hair, bold teal glasses and gold trim on her uniform."
          ],
          quote: "\"Have you ever heard the sweet hum of a dial-up modem? That's real music, baby.\"" },
        { id: "deiter", name: "Lieutenant Deiter", met: 1, image: "art/crew/03_deiter.jpg",
          line: "Lieutenant Deiter, head of security. Everyone is a suspect. Including you.",
          bio: [
              "Find him in Crew Quarters, guarding the elevator. Deiter loves data, hates dust, and puts the sugar packets in alphabetical order every morning.",
              "In The Chatbot Chronicles, he chases the world record at the arcade game Defender. He is also learning Klingon to impress V-Ger, which he insists is purely analytical.",
              "He is young, with neat brown hair, round glasses, an earpiece and a security badge."
          ],
          quote: "\"Ja, I know how to relax. It is on ze schedule. Thursday, from four until four oh one.\"" },
        { id: "vger", name: "Commander V-Ger", met: 2, image: "art/crew/01_vger.jpg",
          line: "Commander V-Ger, science officer. Calm, wise, and correcting your technique.",
          bio: [
              "Find her in Engineering, near the Core, speaking softly. Her name stands for VoiceOver Gesture Enabled Robot. VoiceOver is the screen reader on Apple devices, and she knows every tap, flick and swipe of it.",
              "In The Chatbot Chronicles, she joins the crew in season two and is not impressed.",
              "She is tall and serene, with a very long black ponytail that falls forward over one shoulder."
          ],
          quote: "\"I've seen things you bots wouldn't believe. Blindfolded swipe tests in unstable orientations. Memos dictated into the void. Bluetooth pairings that should never have been. I watched help tickets cry out, unanswered. All these moments will be lost to logs, forever.\"" },
        { id: "fluffernaut", name: "Fluffernaut", met: 2, image: "art/sheets/web/12_fluffernaut.jpg",
          line: "Fluffernaut, V-Ger's research companion. Please use your indoor voice.",
          bio: [
              "Find him in Engineering, wherever V-Ger is. He doesn't care for loud noises, big emotions, engines or falling elevators. Keep things calm and he coos. Don't, and he shrieks.",
              "In The Chatbot Chronicles, Deiter's crush on V-Ger has to be approved by Fluffernaut. It goes badly.",
              "He is a ball of cream and lavender fluff about the size of a cat, with enormous eyes and two tiny fangs. When he is startled, every hair stands on end."
          ],
          quote: "\"Coo.\" V-Ger translates: \"He says you may stay. For now.\"" },
        { id: "didja", name: "Doctor Didja Reboot", met: 3, image: "art/scenes/web/05_medbay_didja.jpg",
          line: "Doctor Didja Reboot, ship's doctor. He has one cure, and you can guess it.",
          bio: [
              "Find him in Medbay, with a full waiting room. His cure for everything is to turn it off and on again, and it works every time. Mostly. Sometimes.",
              "You won't hear him in The Chatbot Chronicles. He is new, and he is very keen.",
              "He has trimmed gray hair and a crisp white coat, and his tools float around him, including two glowing Reboot Paddles."
          ],
          quote: "\"Ah, a new patient! Have you tried turning yourself off and on again?\"" },
        { id: "barb", name: "Doctor Barb", met: 0, image: "art/crew/09_doctor_barb.jpg",
          line: "Doctor Barbara Fingers, space botanist. Every plant is called Pearl. Not every plant survives.",
          bio: [
              "You may come across her name on the Bridge, where people are looking for her waffle iron. To hear her, try The Chatbot Chronicles. She is cheerful, forgetful, and nearly always watering something with the wrong thing. She named all her plants Pearl, after her mother.",
              "She also has hands, which makes her unbeatable at foosball. By her own count she has won seventy-two games in a row.",
              "She has a round, freckled face, dark wavy hair with silver at the temples, and black cat-eye glasses. She is usually wearing her gardening gloves, or looking for them."
          ],
          quote: "\"That's not fertilizer? That's ammonia? Well, that explains the smell.\"" },
        // unrecorded: Hope's old clip says he is not on this keyboard (v3.208.0), so the
        // screen reader reads that part until it is recorded again.
        { id: "terrabyte", name: "TerraByte", met: 0, image: "art/crew/08_terrabyte.jpg", unrecorded: [1],
          line: "TerraByte, plant guardian. Small robot, loud warnings, magnificent hair.",
          bio: [
              "Find him in The Compost Run on the Garbage Deck, and in False Alarms on the Engineering Deck. In The Chatbot Chronicles, you can hear him screeching to a halt in the garden. He is Doctor Barb's little robot, and he spends his days saving her plants from her. The name is Terra, as in Earth.",
              "He started out measuring pollen in a retirement dome on Venus, and escaped by way of Doctor Barb's phone. Jerry built him a body.",
              "He is a boxy, knee-high robot on chunky wheels, with a winking screen for a face, two antennae and a swept-up chrome pompadour."
          ],
          quote: "\"I hid the pruning shears. For the good of the plants!\"" },
        { id: "jacques", name: "Cap'n Jacques", met: 0, image: "art/crew/10_jacques.jpg",
          line: "Cap'n Jacques, pirate. Not the Captain. A captain.",
          bio: [
              "You won't meet him on this ship's keyboard, but in The Chatbot Chronicles he runs through at top speed, shouting. He is a real pirate at heart, with a ridiculous yacht called the Jolly Overkill, and he sometimes babysits Doctor Barb's Pearls. The chatbots can't pronounce his name. It's a known issue.",
              "He has a weathered face, a gray-streaked beard, a gold-trimmed coat, tall boots, and a blue hat almost too wide for the corridor."
          ],
          quote: "\"I've sailed the seven seas, and I was lost on six of 'em!\"" }
    ],

    isMet: function(c) {
        const p = KC.state.profile || {};
        if (KC.hub.bossDev()) return true;
        if (c.met === "belle") return p.met_belle === true || KC.gates.highest() >= 1;
        return c.met <= KC.gates.highest();
    },
    open: function() { return this.list.filter(c => this.isMet(c)); },

    // Why a file is shut, or "" when it is open.
    DECKS: ["Garbage Deck", "Crew Quarters Deck", "Engineering Deck", "Medbay Deck"],
    lock: function(c) {
        if (this.isMet(c)) return "";
        return c.met === "belle" ? "Locked. Visit the Earth Archive on the Garbage Deck to open this file."
                                 : `Locked. Reach the ${this.DECKS[c.met]} to open this file.`;
    },
    // What follows a character's first line in the list: "Locked. ... 5 of 14."
    place: function(i) { return `${this.lock(this.list[i])} ${i + 1} of ${this.list.length}.`.trim(); },

    // "9 of 14 crew files open. 5 more to meet."
    count: function() {
        const n = this.open().length, all = this.list.length, left = all - n;
        return `${n} of ${all} crew files open.${left ? ` ${left} more to meet.` : ""}`;
    },

    // --- Voices ---
    // The clips for part i of a character: 0 = the list line, then the bio, then their own line.
    clips: function(c, i) {
        if (i <= c.bio.length) return [`audio/crew/crew_${c.id}_${i}.mp3`];
        const own = `audio/crew/crew_${c.id}_q.mp3`;
        return c.id === "fluffernaut" ? ["audio/mg_engine/eng_fluff_chatter.mp3", own] : [own];
    },
    audio: null,
    stop: function() {
        clearInterval(this._watch);
        clearTimeout(this._gap);
        if (this.audio) { this.audio.onended = null; this.audio.pause(); this.audio = null; }
    },
    // After the whole bio, Up and Down start again from the top.
    _heardAll: function() { if (this.reading && this.reading.part < 0) this.reading.at = -1; },
    // v3.175.1 (Brian): a second of quiet before the character's own line, and
    // another before the screen reader's advice at the end of a bio.
    GAP: 1000,
    // Plays queue items { src, part, gap } in order, then says `after`. If a clip can't
    // play, the screen reader gets `fallback` instead.
    play: function(queue, after, fallback) {
        this.stop();
        if (!queue.length) { this._heardAll(); if (after) KC.core.announce(after); return; }
        if (queue[0].say) {                                    // v3.208.0: a part with no recording yet
            if (this.reading) this.reading.at = queue[0].part;
            const text = queue[0].say, rest = queue.slice(1);
            KC.core.announce(text);
            this._gap = setTimeout(() => this.play(rest, after, fallback), 1200 + text.length * 60);
            this._watch = setInterval(() => { if (KC.state.status !== "ARCHIVE") this.stop(); }, 200);
            return;
        }
        const a = new Audio(queue[0].src);
        this.audio = a;
        if (this.reading && queue[0].part != null) this.reading.at = queue[0].part;
        a.onended = () => {
            if (this.audio !== a) return;
            const rest = queue.slice(1), next = () => this.play(rest, after, fallback);
            const wait = rest.length ? rest[0].gap : (after && this.reading ? this.GAP : 0);
            // stop() clears this, so any key or leaving the Archive cancels it.
            if (wait) this._gap = setTimeout(next, wait); else next();
        };
        a.play().catch(() => {
            if (this.audio !== a) return;      // stopped while loading
            this.stop();
            this._heardAll();
            KC.core.announce(fallback);
        });
        // However the player leaves the Archive, the voice stops.
        this._watch = setInterval(() => { if (KC.state.status !== "ARCHIVE") this.stop(); }, 200);
    },
    // Up and Down in the list: Hope says who it is, then the screen reader says the place.
    playLine: function(c, place) {
        this.play([{ src: this.clips(c, 0)[0] }], place, `${c.line} ${place}`);
    },

    // --- The full bio ---
    reading: null,   // { c, parts, part, at }; part -1 = the whole bio, at = the part being heard

    read: function(index) {
        const c = this.list[index];
        if (!c) return;
        if (this.lock(c)) { this.stop(); KC.audio.playSound('error'); KC.core.announce(this.lock(c)); return; }
        KC.audio.playSound('click');
        this.reading = { c: c, parts: [c.line].concat(c.bio, [c.quote]), part: -1, at: 0 };
        this.render(true);
    },
    render: function(entering) {
        const r = this.reading;
        const body = r.parts.map((t, i) => (i === r.part ? "> " : "") + t).join("\n\n");
        KC.els.displayText.textContent = `>> CREW FILE: ${r.c.name.toUpperCase()} <<\n\n${body}\n\n[Space: Repeat | Up/Down: One part at a time | Esc: Back to the list]`;
        KC.hub.showHubImage(null, null, r.c.image);
        const keys = "Space repeats. Escape goes back to the list.";
        // The list has just said the first line, so the whole bio starts after it.
        const from = r.part < 0 ? 1 : r.part, to = r.part < 0 ? r.parts.length - 1 : r.part;
        const queue = [];
        for (let i = from; i <= to; i++) if ((r.c.unrecorded || []).indexOf(i) >= 0) queue.push({ say: r.parts[i], part: i, gap: 0 });
        else this.clips(r.c, i).forEach((src, n) => queue.push({ src: src, part: i, gap: i === r.parts.length - 1 && n === 0 ? this.GAP : 0 }));
        const text = r.parts.slice(from, to + 1).join(" ");
        this.play(queue, entering ? keys : "", entering ? `${text} ${keys}` : text);
    },
    // Keys while a bio is open. Every key stays here.
    key: function(e) {
        const r = this.reading, last = r.parts.length - 1;
        if (e.key === "Escape" || e.key === "ArrowLeft") {
            KC.audio.playSound('click');
            this.reading = null;
            KC.hub.renderArchive();
        }
        else if (e.key === " " || e.key === "Enter") this.render(false);
        // Up and Down move from the part being heard.
        else if (e.key === "ArrowDown") { KC.audio.playSound('click'); r.part = Math.min(last, r.at + 1); this.render(false); }
        else if (e.key === "ArrowUp") { KC.audio.playSound('click'); r.part = Math.max(0, r.at - 1); this.render(false); }
    }
};
