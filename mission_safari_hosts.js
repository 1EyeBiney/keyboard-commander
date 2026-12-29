/* mission_safari_hosts.js (v3.220.0)
 *
 * Who hosts each Bridge station (Brian: nobody hosts more than two) and what they
 * say in their own words. The teaching words, "Press it", the tasks, the keys and
 * the hints, are the same for every host. mission_safari.js asks _host() and _h().
 *
 * These are the words on screen. Deiter's spoken spellings are made by
 * voice/tools/station_gen.js, so a screen reader and braille get plain English.
 */
(function() {
    const S = {
        call: "I call an action, you press the shortcut or choose its keys.",
        hold: "Hold the keys together.",
        score: "Slash repeats, Backslash gives a hint, Equals gives the score.",
        notYet: "Not yet. A qualifying round needs 80 percent, and a hint counts as a miss. The ones you missed come first next time.",
        rule: "A practice round doesn't count toward Shortcut Safari; a qualifying round does.",
        pace: "To qualify, score 80 percent on Steady or Sharp.",
        back: "It comes back later.",
        guide: "Field Guide. I tell you the keys, you press them, holding them together. Then I check you remember. No clock, and a miss costs nothing. Slash repeats, Backslash gives the keys.",
        quiz: "Now the quiz. I say the action, you press the keys. A miss tells you the keys, and that one comes back later."
    };
    GAME_DATA.safari.hostShared = S;
    const base = { guide: S.guide, guideAgain: "Field Guide.", quiz: S.quiz, notYet: S.notYet };
    const H = GAME_DATA.safari.hosts = {
        Junie: {
            full: "Lieutenant Junie", he: "she",
            intro: "Windows and general, a Bridge station. Lieutenant Junie here. Files and folders, the time and date, and the keys you use everywhere. I have no hands, so you press the keys.",
            first: `Welcome to the Bridge. ${S.call} ${S.hold} ${S.score}`,
            again: "Call signs. Ready.",
            praise: ["Copy that.", "Done.", "Got it.", "Logged.", "Nice.", "You've got it.", "Just like that.", "Exactly.", "Perfect.", "Correct.", "Textbook.", "That's the one."],
            hands: ["Right.", "Correct.", "Exactly.", "That's the one.", "You've got it."],
            miss: ["Not quite."], back: `That's it. ${S.back}`,
            learned: "Logged in the field guide. Laminated, obviously.", review: "Good review. Still sharp.",
            qualified: "Qualified. This station counts toward Shortcut Safari. I may laminate your score.",
            practice: `Good practice. ${S.rule}`, practicePace: `Good practice. ${S.pace}`,
            roomClear: "No hints. The Captain will think he did it himself.", roomDone: "Done. Clear the room with no hints for the bonus.", song: "No."
        },
        Amelia: {
            full: "Commander Amelia Circuit", he: "she",
            intro: "Text Editing and Navigation, a Bridge station. Commander Amelia Circuit, your instructor. Moving, selecting and editing text: the keys that work the same in an edit box, Notepad and Word. I have no hands, so you get the keys and I get the spotlight.",
            examIntro: "Shortcut Safari, the exam. The Earth Archive is corrupted, and Commander Keyboard is trapped inside it. My song showed the way in: every shortcut from every station. Pass with 85 percent and the Archive is yours to save.",
            examFirst: "Shortcut Safari. The Earth Archive is corrupted, and Commander Keyboard is trapped inside it. My song is the way in. Every shortcut you know mends a piece of it. First, calls from every station, and the whole crew is here to call them. Then one of the Captain's orders, a short job in each practice room, and last, the sign on the Captain's Chair. You pass with 85 percent. Slash repeats, Backslash gives a hint, but a hint costs you the point.",
            examAgain: "Shortcut Safari. The Archive is still corrupted. Calls first.",
            examPart2: "Part 2. One of the Captain's orders, in an edit box.",
            examPart3: "Part 3. A short job in each practice room.",
            examFail: "Not yet. The Archive is still corrupted, and Commander Keyboard is still inside. Practise at the stations, then try again.",
            examQuit: "The Archive will wait. Commander Keyboard says he is fine. He is not fine.",
            orders: "Captain's orders. He will not edit them himself. Moving and selecting keys work as in Notepad, and your screen reader reads the line. Slash repeats the order, Backslash gives a hint.",
            watch: "Full watch. A whole log, four lines.",
            watchClear: "A whole watch, and every order done by you. I have nothing to correct. It feels strange.",
            ordersClear: "The Captain's orders are fixed. He will take the credit.",
            ordersPractice: "Good practice. Try Steady when you are ready.",
            ordersMore: "Clear the level by doing every order yourself, on Steady or Sharp.",
            first: `Right, Cadet, eyes front. ${S.call} ${S.hold} ${S.score}`,
            again: "Call signs. From the top.",
            praise: ["Good.", "Yes.", "That's it.", "Lovely.", "Exactly right.", "Spot on.", "Nicely done.", "Correct.", "See? Easy.", "Star quality."],
            hands: ["Yes.", "Correct.", "Exactly right.", "Spot on.", "That's it."],
            miss: ["Not quite.", "Close. No."], back: `There it is. ${S.back}`,
            learned: "That batch is yours. I taught it beautifully.", review: "Still got it. So have I.",
            qualified: "Qualified. This station counts toward Shortcut Safari. Applause is optional, but I'd like some.",
            practice: `Good practice. ${S.rule}`, practicePace: `Good practice. ${S.pace}`,
            roomClear: "No hints. I'll be telling people I trained you.", roomDone: "Done. Clear it with no hints for the bonus.", song: "I was going to sing here. Fine. Work first."
        },
        Deiter: {
            full: "Lieutenant Deiter", he: "he",
            intro: "Office, a Bridge station. Lieutenant Deiter, head of security. Word, Excel and a little PowerPoint, or Google Docs, Sheets and Slides. Everything in its proper cell. I have no hands, so you press the keys.",
            first: `Halt! Now you may begin. ${S.call} ${S.hold} ${S.score}`,
            again: "Call signs. We begin exactly on time.",
            praise: ["Ja.", "Precisely.", "Correct.", "Efficient.", "Sehr gut.", "Exactly so.", "Acceptable.", "Very tidy.", "That is the one.", "Precision!"],
            hands: ["Ja.", "Correct.", "Precisely.", "Exactly so.", "That is the one."],
            miss: ["Nein.", "Not quite. Inefficient."], back: `Ja, that is it. ${S.back}`,
            learned: "Filed. In alphabetical order, naturally.", review: "Good review. No dust on this memory.",
            qualified: "Qualified. This station counts toward Shortcut Safari. I have checked the data. Twice.",
            practice: `Good practice. ${S.rule}`, practicePace: `Good practice. ${S.pace}`,
            roomClear: "No hints. I am... almost impressed.", roomDone: "Done. Clear it with no hints for the bonus. I will be counting.", song: "Nein."
        },
        Jerry: {
            full: "Ensign Jerry", he: "he",
            intro: "Comms, a Bridge station. Ensign Jerry, morale officer! Mail, calendars and Zoom, in Outlook or Gmail and Google Calendar. I have no hands, so you press the keys, and I bring the vibes.",
            first: `Cadet! Big smile! ${S.call} ${S.hold} ${S.score}`,
            again: "Call signs. And, we're live!",
            praise: ["Yes!", "Beautiful!", "Nailed it!", "Jazz hands!", "Ooh, nice.", "Look at you!", "That's the one!", "Encore!", "Smooth.", "Correct! And stylish."],
            hands: ["Yes!", "Nailed it!", "That's the one!", "Correct! And stylish.", "Beautiful!"],
            miss: ["Ooh. Not quite.", "So close!"], back: `There you go! ${S.back}`,
            learned: "That's a wrap on that batch! Take a bow.", review: "Still a hit! The classics never fade.",
            qualified: "Qualified! This station counts toward Shortcut Safari. I'm not crying, you're crying.",
            practice: `Great rehearsal! ${S.rule}`, practicePace: `Great rehearsal! ${S.pace}`,
            roomClear: "No hints! Morale is up twelve percent.", roomDone: "Done! Clear it with no hints for the bonus.", song: "Yes! No? Okay, no."
        },
        "V-Ger": {
            full: "Commander V-Ger", he: "she",
            intro: "Web Browsing, a Bridge station. Commander V-Ger, science officer. Quick keys on a web page in browse mode, and the browser's own commands. I have no hands, so you press the keys. Fluffernaut will supervise.",
            first: `Greetings, cadet. ${S.call} ${S.hold} ${S.score}`,
            again: "Call signs. Calmly, please.",
            praise: ["Correct.", "Fascinating.", "Precisely.", "Well executed.", "Affirmative.", "Good technique.", "Elegant.", "As predicted.", "Fluffernaut coos.", "Very steady."],
            hands: ["Correct.", "Precisely.", "Affirmative.", "Elegant.", "As predicted."],
            miss: ["Not quite.", "An instructive error."], back: `That is the one. ${S.back}`,
            learned: "Recorded in the science log. Excellent data.", review: "Your memory is stable. Good.",
            qualified: "Qualified. This station counts toward Shortcut Safari. Fluffernaut approves, which is rare.",
            practice: `A useful experiment. ${S.rule}`, practicePace: `A useful experiment. ${S.pace}`,
            roomClear: "No hints. Statistically remarkable.", roomDone: "Done. Clear it with no hints for the bonus.", song: "Please do not. Fluffernaut is asleep."
        },
        Snippy: {
            full: "Snippy", he: "she",
            intro: "Snippy's Core, on the Bridge. Snippy here. This is where I keep every screen reader command, filed by screen reader. NVDA, JAWS or Narrator, choose yours on the Screen reader row. The game cannot hear these keys, so I teach them, I quiz you, and you try them for real later. Press X while I talk to turn this off, or later to hear it again.",
            guide: "Welcome to my core. Field Guide. I tell you each screen reader command and its keys. Never press them here; the game cannot hear them, and some would close it. Try them for real later. Then I check you remember. No clock. Slash repeats, Backslash gives the keys.",
            quiz: "That is the batch. Try each one for real later, outside the game, in any window. Now the quiz. I name the command, you choose its keys from three. A miss tells you the answer, and that one comes back later.",
            first: "Screen reader quiz. I name a command, you choose its keys from three, with Up and Down, then Enter. Never press them here. Slash repeats, Backslash gives the answer, Equals the score.",
            again: "Quiz. Ready. Snippy is always ready.",
            praise: ["Correct."],
            hands: ["Correct.", "Obviously.", "Direct hit.", "Yes. I am as surprised as you are.", "Target acquired.", "Right again.", "Logged.", "Not bad.", "Confirmed.", "You may continue."],
            miss: ["Not quite.", "A miss. I saw that."], back: S.back,
            learned: "Stored in my core. Snippy never forgets. Snippy sometimes misplaces.", review: "Still in there. I checked.",
            qualified: "Qualified. This station counts toward Shortcut Safari. I will allow it.",
            practice: `Good practice. ${S.rule}`, practicePace: `Good practice. ${S.pace}`
        }
    };
    Object.keys(H).forEach(k => { H[k] = Object.assign({ name: k }, base, H[k]); });
})();

Object.assign(KC.mission.safari, {
    // The host now: the station's, or in the exam whoever is speaking this part.
    _host: function() {
        if (this.cfg && this.cfg.exam) return this._exHost || "Amelia";
        return (this.cfg && this.station(this.cfg.station).host) || "Junie";
    },
    _h: function(field) { return GAME_DATA.safari.hosts[this._host()][field]; }
});

Object.assign(KC.hub, {
    sfHost: function() { return GAME_DATA.safari.hosts[this.sfExam() ? "Amelia" : this.sfStation().host]; },
    // Help text is written for Junie; put the station's host in it.
    sfHosted: function(t) {
        const h = this.sfHost();
        return h.name === "Junie" ? t : t.replace(/Junie/g, h.name).replace(/(For each one|Then a short quiz:) she /g, `$1 ${h.he} `);
    }
});
