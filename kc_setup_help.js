/* kc_setup_help.js - v3.70.0 (How to play guides v3.76.0)
 *
 * Mission setup screen help, shared by every mission setup screen (Brian,
 * 2026-12-09, after a tester froze on a setup screen with the intro off).
 *
 * 1. Idle prompt. No key for 15 seconds after the intro has finished (or
 *    after entering, when the intro is off) speaks a prompt through the
 *    screen reader and shows it on screen. Again 30 seconds later, then
 *    every 60 seconds. Any key restarts the count from 15 seconds.
 * 2. A visual-only line, "X: hear mission instructions", on every setup
 *    screen that has instructions (the display area is aria-hidden).
 * 3. X: plays the instructions when they are not playing. X while they are
 *    playing stops them and flips the saved on/off setting, and says which.
 *
 * 4. How to play guides (v3.76.0, Brian 2026-12-09). Row 1 of every setup
 *    screen opens a guide read one step at a time: Down next, Up previous,
 *    Enter or Escape back to the setup screen. The last step always ends
 *    with "Press Escape to return to the mission setup screen." While a
 *    guide is open the idle prompt waits and X does nothing.
 *
 * Adding a mission: add its setup status to `screens` below with its intro
 * id and recorded clip (src) or spoken text, and call
 * KC.setupHelp.pressX() for its X key. Give it a How to play row 1 that
 * calls KC.setupHelp.openGuide() with its steps (`howto` below).
 */

KC.setupHelp = {
    FIRST_MS: 15000,
    SECOND_MS: 30000,
    REPEAT_MS: 60000,
    TICK_MS: 500,

    // S1 whitelist: status -> where that screen's instructions live.
    screens: {
        MISSION_START: function() {
            const l = KC.state.activeLesson;
            return l ? { id: l.id, src: KC.mission.introFor(l), text: null, howto: !!KC.setupHelp.lessonHowtoKey(l) } : null;
        },
        ARCHIVE_SETUP:  function() { return { id: KC.hub.archiveIntroId,  src: KC.hub.archiveIntroSrc,  text: null, howto: true }; },
        // v3.126.0 (Brian): the deck hub menu gets the same idle prompt.
        MENU_NAV: function() {
            return { id: "hub", src: null, text: null, howto: false, paused: !!(KC.audio && KC.audio.activeAudio), nav: "You are on the deck menu. Use the Up and Down arrows to move through the rows, and press Enter to choose one." };
        },
        // v3.170.0 (Brian): the profile screen, its name entry and its delete question.
        LOGIN:        function() { return KC.setupHelp.loginInfo(); },
        LOGIN_INPUT:  function() { return KC.setupHelp.loginInfo(); },
        LOGIN_DELETE: function() { return KC.setupHelp.loginInfo(); },
        LOGIN_RENAME: function() { return KC.setupHelp.loginInfo(); },
        LOGIN_SEND:   function() { return KC.setupHelp.loginInfo(); },   // v3.188.0: kc_transfer.js
        LOGIN_SHORT:  function() { return KC.setupHelp.loginInfo(); },
        LOGIN_LONG:   function() { return KC.setupHelp.loginInfo(); },
        LOGIN_BRING:  function() { return KC.setupHelp.loginInfo(); },
        LOGIN_FOUND:  function() { return KC.setupHelp.loginInfo(); },
        ACOUSTIC_SETUP: function() { return { id: KC.hub.acousticIntroId, src: KC.hub.acousticIntroSrc, text: null, howto: true }; },
        COMMS_SETUP:    function() { return { id: KC.hub.commsIntroId,    src: KC.hub.commsIntroSrc,    text: null, howto: true }; },
        INCIN_SETUP:    function() { return { id: KC.hub.incinIntroId,    src: KC.hub.incinIntroSrc,    text: null, howto: true }; },
        CORE_SETUP:     function() { return { id: KC.hub.coreIntroId,     src: KC.hub.coreIntroSrc,     text: KC.hub.coreIntroSrc ? null : KC.hub.coreIntroText, howto: true }; },   // v3.146.0
        VIRUS_SETUP:    function() { return { id: KC.hub.virusIntroId,    src: KC.hub.virusIntroSrc,    text: KC.hub.virusIntroSrc ? null : KC.hub.virusIntroText, howto: true }; },   // v3.149.0
        ADVANCE_SETUP:  function() { return { id: KC.hub.advanceIntroId,  src: KC.hub.advanceIntroSrc,  text: KC.hub.advanceIntroSrc ? null : KC.hub.advanceIntroText, howto: true }; },   // v3.151.0
        FINAL_SETUP:    function() { return { id: KC.hub.finalIntroId,  src: KC.hub.finalIntroSrc,  text: KC.hub.finalIntroSrc ? null : KC.hub.finalIntroText, howto: true }; },   // v3.158.0
        TYPETEST_SETUP: function() {
            return { id: KC.hub.ttIntroId, src: KC.hub.ttIntroSrc || null, text: KC.hub.ttIntroSrc ? null : KC.hub.ttIntroText(), paused: KC.hub.ttPage !== null, howto: true };
        },
        SHIFT_SETUP:    function() {                     // v3.80.0
            return { id: KC.hub.scIntroId, src: KC.hub.scIntroSrcNow() || null, text: KC.hub.scIntroSrcNow() ? null : KC.hub.scIntroText(), paused: KC.hub.scPage !== null, howto: true };
        },
        SAFARI_SETUP: function() {                       // v3.101.0
            const src = KC.mission.safari.introSrc && KC.mission.safari.introSrc();   // v3.219.0: recorded at some stations
            return { id: KC.hub.sfIntroId, src: src || null, text: src ? null : KC.hub.sfIntroText(), paused: KC.hub.sfPage !== null, howto: true };
        },
        INTERCEPT_SETUP: function() {                    // v3.95.0
            return { id: KC.hub.icIntroId, src: KC.hub.icSettings().voice === "reader" ? null : KC.hub.icIntroSrc, text: KC.hub.icSettings().voice === "reader" ? KC.hub.icIntroText() : null, paused: KC.hub.icPage !== null, howto: true };
        },
        TERRA_SETUP: function() {                        // v3.208.0: TerraByte's two missions
            const D = GAME_DATA.terra[KC.hub.tbGame];
            return { id: D.id, src: D.introSrc, text: D.intro, howto: true };
        },
        AWAY_SETUP: function() {                         // v3.210.0
            const D = KC.hub.awayData();
            return { id: D.id, src: D.introSrc || null, text: D.intro, howto: true };
        },
        ENGINE_SETUP:   function() {
            return {
                id: KC.hub.engineIntroId,
                src: KC.hub.engineIntroSrcNow(),
                text: KC.hub.engineIntroText || null,
                howto: true,
                navHowto: KC.hub.engineCalibrated() ? "How to play, row 2, explains the mission." : "Calibrate timing, row 1, comes before anything else. How to play is row 2."   // v3.194.0
            };
        }
    },

    // --- HOW TO PLAY GUIDES (v3.76.0) ---
    // Steps for each mission, read one at a time. Engine Tuning keeps its
    // steps in kc_hub.js (engineHowto); Typing Certification has its own
    // pages in mission_typetest.js.
    howto: {
        reflex: [
            "Starting. After you press Enter on Start mission, you hear three, two, one, go. Then the first ship system is called.",
            "Each call. You hear a ship system, such as Boosters or Cargo. Press the key for its first letter: B for Boosters, C for Cargo. If you wait about two seconds, you hear the letter itself, for example Type B. On Elite and Commander you hear it only after a miss.",
            "Right and wrong. A click means right, and the next system is called at once. A buzz means wrong, and you hear the letter to type.",
            "Sparks. Every wrong key, and every time you are too slow, makes the sparking sound louder. Four of these before you recover blow up the system and end the mission. Five right keys in a row calm the sparks by one step.",
            "Settings. Difficulty is the time you have for each system. Novice has no limit, Standard is 5 seconds, Hard is 4, Elite is 3 and Commander is 2. Run out of time and you hear Too slow and the letter, and you try again. Quadrant chooses which keys are used, and more key sets open on each new deck. Hand Mode chooses left hand, right hand or both. Length is 12, 24 or 36 systems.",
            "The end. After the last system, your report gives your speed and accuracy. Clean, quick typing earns more Data Blocks. A Short run pays half, and a Long run pays one and a half times. Escape goes back to the setup screen. The run is saved as unfinished and earns no Data Blocks."
        ],
        race: [
            "The race. You and Commander Keyboard race to type the same word. Whoever finishes it first wins the point.",
            "Each word. Junie says the word, and Commander Keyboard starts typing straight away. You hear him say each letter with a key click, and sometimes he mutters while he thinks.",
            "The keys. On the Garbage Deck the words use the home row, plus E, I, O, U and Y from the row above. If you miss one of those three times, Belle tells you which finger to use before the next word. Commander Keyboard waits for her, and Enter skips her. To learn the keys first, visit the Earth Archive or the Echo Chamber.",
            "Your answer. Type the word and press Space or Enter. A success sound means the point is yours. Backspace fixes a typo before you press Space.",
            "A wrong word. If what you typed does not match, you hear a buzz and your typing is cleared. Type the whole word again. Commander Keyboard keeps going while you do.",
            "Hearing it again. Shift Tab or Up Arrow says the word again. Tab spells the rest of the word, from the letter you are on. Slash spells the whole word. Commander Keyboard keeps typing while you listen, so a repeat costs time.",
            "If he finishes first, you hear Point to Commander, and the next word starts.",
            "Settings. Difficulty sets his speed, from Cadet at 2 seconds a letter to Commander at less than half a second. Length is 8, 14 or 20 words. Quadrant chooses which keys the words use, and more key sets open on each new deck. Word spelling is off at first. Turn it on to have every word spelled for you, letter by letter, after Junie says it.",
            "Winning. Win more words than Commander Keyboard. Clean typing earns more Data Blocks, and so does winning at Veteran, Elite or Commander. A Short race pays half, and a Long one pays one and a half times. Escape goes back to the setup screen. The run is saved as unfinished and earns no Data Blocks."
        ],
        stream: [
            "The stream. Characters drop into a queue, one at a time, on a steady beat. You hear a drop sound each time. Clear the queue faster than it fills.",
            "The front of the queue. You hear the character at the front. Type it, and the next one is said. A wrong key costs points, and the character is said again.",
            "The load. The drop sound gets harsher as the queue grows. At 4 you hear Warning, at 5 Critical. At 6 the buffer overflows and the run ends. In phase 1 that is a failure. In phase 2 or 3, with 85 percent accuracy or better, the run is Partly complete: half pay, but not a win.",
            "Space tells you how many are in the queue and what the target is. It never counts as a mistake.",
            "Phases. There are three phases. Between them you hear Phase 2 or Phase 3, the queue is cleared, and you get a 4 second break.",
            "Scoring. Faster answers score more: under half a second is 100 points, under a second is 50, slower is 20. A wrong key takes away 50.",
            "Settings. Difficulty sets the drop beat, from 1.6 seconds down to 0.8 seconds. Length makes each phase 10, 20 or 30 seconds. Quadrant and Hand Mode choose the keys, and more key sets open on each new deck.",
            "Winning. Last all three phases. When the time is up you hear Time, and nothing more drops. Clear what is left in the queue to win. Clean typing earns more Data Blocks, and so do Hard, Elite and Commander. A Short run pays half, and a Long run pays one and a half times. Escape goes back to the setup screen. The run is saved as unfinished and earns no Data Blocks."
        ],
        launch: [
            "The goal. The Core reads a launch code one character at a time. Type it back exactly. Press Space to begin. Snippy counts 3, 2, 1, go, and then the first code is read. Press Space again for each new code.",
            "Modes. The Mode row picks Shadow, Recall or Sequence.",
            "Shadow. Type along while the code is read. You do not have to wait.",
            "Recall. Wait for the tone at the end of the code, then type it. Typing before the tone is an early launch: 10 seconds off the clock, and you type the code again after the tone.",
            "Right and wrong in Shadow and Recall. Type every character, even after a mistake. When the code is full, you hear Code accepted, or a buzz, how many were correct and what went wrong. Press Space for the next code. If you skipped a character, Space ends the code, and the missing one counts as wrong. There is no Backspace. Down Arrow repeats the code, but costs 10 seconds.",
            "The clock. Shadow and Recall last 30, 60 or 120 seconds, set by Length. Beeps warn at 15 and 10 seconds and on each of the last 5. Each correct character scores 10 points, even in a rejected code.",
            "Sequence. No clock. The Core reads a chain, and after the tone you type the whole chain. Each round adds one link, and the next chain plays by itself. One wrong key breaks the chain and ends the run. Down Arrow repeats the chain, once a run. Your best chain in each zone is saved.",
            "Settings. Quadrant chooses the characters, and more of these open on later decks: numbers on the number pad or the number row, letters, symbols, or a mix. In the number pad zone only number pad keys count. Code Length is 4 to 12. In Sequence mode that row is Start Length, 2 to 6.",
            "Data Blocks. A run of 30 seconds pays half, and 120 seconds pays one and a half times. In Sequence, a chain of 7 or more counts as a full run. Escape goes back to the setup screen. The run is saved as unfinished and earns no Data Blocks."
        ],
        archive: [
            "The goal. Snippy is restoring old Earth records about animals. You spell each animal's name, one letter at a time. There is no clock and no hurry.",
            "Before the first animal. With Home Row Intro on, Belle helps you find the home row, using the bumps on F and J. Then she reminds you about Space. Enter skips either one.",
            "Each animal. You hear the animal's sound, and Belle names it, for example: Listen! That's a dog! Let's spell dog.",
            "Each letter. Belle says the letter to type. With Finger Guide on, she also says which finger to use and where the key is.",
            "Right and wrong. A chime means right, and Belle gives the next letter. A knock means wrong. Belle says which key you pressed and how to reach the right one.",
            "Space says the current letter again, with its finger guide unless the guide is off. Up Arrow, or Shift Tab, says the animal's name again, spells it, and then says the current letter. Keys pressed while Belle is talking are ignored, and a soft tick tells you so.",
            "Each play has 5 animals. Level 1 is three-letter words, Level 2 four letters, Level 3 five letters, Level 4 long words. Escape goes back to the setup screen, and the run is saved as unfinished."
        ],
        acoustic: [
            "The goal. The virus has chewed holes in the crew's voice messages. Each message plays with one word lost under static. Type the missing word and press Enter or Space, so Snippy can deliver it.",
            "Listening. Up Arrow or Shift Tab plays the message again at any time. Space does too, when you have not typed anything. Slash spells what you have typed so far. Backspace fixes typos.",
            "Right. The repaired message plays clean, and the next message begins.",
            "Wrong. You hear a knock, your screen reader says what you typed, and the message plays again. After 2 misses, Snippy plays just the missing word. After 3, the word is told and spelled, and you type it to move on.",
            "If you go quiet, the message plays again after 10 seconds, then every 15 seconds. If you have typed a word and not checked it, you are told that instead.",
            "Levels. Levels 1 and 2 use home row and top row keys, with short words and then longer ones. Level 3 uses any letters, in longer messages. Level 4 has two missing words, filled one at a time.",
            "Data Blocks. Finishing always pays 10. The words add up to 25 more. A word on the first try pays the most, the second try pays a little less, and a word after Snippy's hint still pays something. Getting half of the words on the first try wins the level, and the first win pays 50 extra.",
            "Escape goes back to the setup screen. The run is saved as unfinished and earns no Data Blocks."
        ],
        comms: [
            "The idea. The crew are AIs with no hands, so you type their side of the talk. On this menu, choose who to talk to: Junie, Jerry, then Lieutenant Deiter.",
            "Each turn. A crew member speaks. Then they either offer choices, and you type the word of the one you want, or they ask for one word, and you type it. Press Enter to answer. Backspace fixes typos.",
            "Hearing it again. Space, Up Arrow or Shift Tab repeats the question and any choices. Tab says just the choices, and Slash spells them. When you are asked for one word, Slash spells what you have typed so far.",
            "Help with Junie and Jerry. Miss once and you hear the question again. Miss twice and you get the first letter. Miss three times and the word is spelled for you.",
            "Remember your words. The words you type for Junie and Jerry are the ones Lieutenant Deiter respects, and he asks for every one.",
            "Deiter's Deductions. It unlocks after you talk to Junie and Jerry. No timer and no hints. Three wrong answers and you are out. A one-letter slip gets Precision! and no strike. Beat him for the Security Badge.",
            "Harder options, for extra store vouchers. Two rows after the crew, each worth 10 extra when you beat Deiter. Strikes One: the first wrong answer ends it, but a one-letter slip is still forgiven once on each question. Answer timer On: you have 10 seconds once he stops talking, with a tick for each of the last three. Running out counts as a wrong answer. Left and Right change them.",
            "Escape goes back to the setup screen. The talk is saved as unfinished and earns nothing. Leaving Deiter counts as a try."
        ],
        // v3.208.0: TerraByte's two memory missions.
        compost: [
            "The goal. The virus wiped the labels in Doctor Barb's garden, and every plant is called Pearl. TerraByte tells you what each one wants. You remember it, and type it when he asks.",
            "First, the plants. TerraByte introduces them one at a time, such as the sleepy one, who wants salsa. Type the word he gives you and press Enter. This part is not scored. It is only there to help you remember. Space, Up Arrow or Shift Tab repeats what he said, as often as you like.",
            "Then, the questions. He asks about the plants in a different order. Type one word and press Enter. Now Space repeats only the question.",
            "Keys. Every answer is on the home row. Backspace fixes typos, and Slash spells what you have typed so far. On Level 1, Tab reads the possible answers.",
            "If you get stuck. Miss once and you hear the question again. Miss twice and you get the first letter and the length. Miss three times and the word is spelled for you. There are no strikes and no timer.",
            "Levels. Level 1 has 3 plants, with one thing to remember about each. Level 2 has 4 plants, with two things each. Level 3 has 5 plants, and then Doctor Barb changes one of them. The answers are new every time you play.",
            "The last question is about the ship. You get one try. A right answer makes up for one miss, and a wrong one costs nothing.",
            "Data Blocks. Finishing always pays. Answers that are right on the first try add up to 15 more.",
            "Escape goes back to the setup screen. The run is saved as unfinished and earns no Data Blocks."
        ],
        alarms: [
            "The goal. TerraByte shouts an alarm, and Commander V-Ger tells you what really happened. You keep the ship's log, so remember what V-Ger says.",
            "First, the alarms. For example, he shouts about 90 leaks in the pump room, and V-Ger says there were 9. Remember the 9. Space, Up Arrow or Shift Tab repeats the whole alarm, as often as you like. Enter goes on to the next one.",
            "Then, the log. V-Ger asks about the alarms in a different order, and each question has a clue in it, such as it was an odd number. Type one number or one word, then press Enter. Now Space repeats only the question.",
            "Keys. The number row and the numpad both work. Right answers typed on the number row count toward the 150 number keys that The Core asks for, if you get at least 85 percent. Backspace fixes typos, and Slash spells what you have typed so far.",
            "Strikes and hints. A wrong answer is a strike, and three strikes end the run. After a strike you get a hint. After a second strike on the same question, V-Ger tells you the answer, and you type it. One wrong letter in a word is forgiven once for each question. A wrong number is always a strike. There is no timer.",
            "Levels. Level 1 has 3 alarms, with a number in each. Level 2 has 4 alarms, and sometimes TerraByte is right. Level 3 has 4 alarms, and for two of them you also remember what really caused the trouble, such as soup. The answers are new every time you play.",
            "The last question is about the ship. You get one try. A right answer makes up for one miss, and a wrong one costs nothing. It never gives you a strike.",
            "Data Blocks. Finishing pays, and answers that are right on the first try add up to 15 more. A run that ends on three strikes pays only a little.",
            "Escape goes back to the setup screen. The run is saved as unfinished and earns no Data Blocks."
        ],
        incinerator: [
            "The goal. The garbage chute jammed and the incinerator is overheating. Talk to Snippy first. Then fight the Incinerator to win the Access Card to the Service Elevator.",
            "Heat. Heat runs from 0 to 100 and rises on its own. Every right key vents heat. Misses and slow answers add heat. A crackling drone gets louder and higher as it heats up, and Snippy warns you at 75.",
            "Meltdown. At 100 the chamber melts down, and only the stage you were on starts again.",
            "Stage 1, Sort the Trash. Snippy calls a system, such as Fuel or Grid. Type its first letter before the call burns up.",
            "Stage 2, Burn Queue. Letters drop into a queue, faster and faster. Type the one at the front. A long queue runs hotter.",
            "Stage 3, Heavy Trash. Type home row words, letter by letter. Tab spells the rest of the word, and Slash spells the whole word.",
            "Harder options, for extra store vouchers. Two rows on the setup screen, each worth 10 extra when you win. Fire speed Fast: heat climbs faster, and the letters come sooner. One chance On: a meltdown sends you back to stage 1. Left and Right change them.",
            "Keys. Home row only: A S D F G H J K L. Space, Up Arrow or Shift Tab repeats the current call, letter or word and tells you the heat. Enter skips Snippy's briefing. Escape goes back to the setup screen. The fight is saved as unfinished and counts as a try, and it earns nothing."
        ],
        // v3.149.0: The Virus, the Medbay Deck boss.
        virus: [
            "The goal. The virus is cornered in Medbay quarantine. It eats small letters, but capitals are too big for it to swallow, so capitals are the medicine. Talk to Doctor Didja first. Then beat the virus to win the Antivirus Patch, the pass for the lift to Tactical.",
            "Infection. It starts low and rises on its own. Every right key brings it down. Misses and slow answers push it up. Snippy warns you at 75 percent. You hear it as bubbles: slow and low is good, fast and high is bad.",
            "Outbreak. At 100 percent there is an outbreak, and only the stage you were on starts again. In the uninstall order, only the order starts again.",
            "The right Shift key. Use Shift on the other hand. Left hand letters take Right Shift, and right hand letters take Left Shift. The wrong Shift key still types the letter, but Doctor Didja zaps you and the infection goes up a little. To turn the zaps off, set Shift Shocks to Off in Shift Change.",
            "Stage 1, Pop the Bubbles. Belle calls a capital, such as cap F. Type it before the bubble gets away.",
            "Stage 2, The Outbreak. Capitals and small letters pour in, mixed together. Type the one at the front. If Belle says cap, use Shift. If she only says the letter, let go of Shift.",
            "Stage 3, The Cure. Type eight patients' names, each with its capital. Belle spells every name letter by letter as you type. Then type the uninstall order, one word at a time. There is no timer there: only mistakes raise the infection. Belle spells these words too, and if you pause, she gives you the next letter. You never need to press Enter.",
            "Caps Lock. If Caps Lock is on, the fight pauses until you turn it off.",
            "The voice. The Prompt voice row on the setup screen chooses who says what to type: Belle or your screen reader.",
            "Harder options, for extra store vouchers. Three rows on the setup screen, each worth 10 extra when you win. Spelling help Off: Belle says each name and word but does not spell it, and Tab and Slash don't either. If you miss a letter, she tells you that letter, and she still helps if you pause in the uninstall order. Infection speed Fast: the infection rises faster, and the letters come sooner. Strict Shift On: a wrong Shift key does not count, and you type the letter again. Left and Right change them.",
            "Keys. Space, Up Arrow or Shift Tab tells you the infection and repeats what to type. In Stage 3, Tab spells the rest of the word, and Slash spells the whole word. Enter skips a briefing. Escape goes back to the setup screen. The fight is saved as unfinished and counts as a try, and it earns nothing."
        ],
        // v3.151.0: The Armada's Advance Guard, the Tactical Deck boss.
        advance: [
            "The goal. The Chrome Armada's first ships are selling smart upgrades that switch the crew off. Talk to Snippy first. Then send the Advance Guard running to win the Bridge Pass, the pass for the lift to the Bridge.",
            "Upgrades. They start low and rise on their own. Every right key brings them down. Misses and slow answers push them up. Snippy warns you at 75 percent. You hear them as a polite sales chime: slow and low is good, fast and high is bad.",
            "Optimised. At 100 percent Snippy is optimised, and only the stage you were on starts again.",
            "Stage 1, Warning Shots. You hear a symbol, such as percent. Type it before the time runs out. The time starts after the symbol has been said.",
            "Stage 2, Side by Side. Commander Keyboard types some words, and you add the symbol at the end. If he types Surrender and you hear question mark, type a question mark.",
            "Stage 3, The Laminated Cannon. Type eight short orders, such as 50 percent, or Go with an exclamation point. If a word needs a capital, you hear cap first, such as cap Go. You hear the order, then each key as you type. Then type the firing order in turns with Commander Keyboard, while the upgrades hold still. You never need to press Enter.",
            "Harder options, for extra store vouchers. Three rows on the setup screen, each worth 10 extra when you win. Upgrade speed Fast: the upgrades rise faster, and you have less time for each symbol. Key by key help Off: in stage 3 you hear each order once, and then you type it on your own. Space repeats it, and Tab still tells you where the next key is. One chance On: at 100 percent you go back to stage 1. Left and Right change them.",
            "Finding a key. Press Tab to hear where the next key is, such as Shift and 5. You also hear it after a miss. Either Shift key will do.",
            "Caps Lock. If Caps Lock is on, the fight pauses until you turn it off.",
            "The voice. The Target voice row on the setup screen chooses who names the symbols: Belle, Amelia or your screen reader.",
            "Keys. Space, Up Arrow or Shift Tab tells you the upgrades and repeats what to type. Enter skips a briefing. Escape goes back to the setup screen. The fight is saved as unfinished and counts as a try, and it earns nothing."
        ],
        // v3.158.0: The Final Exam, the Bridge Deck boss.
        finalexam: [
            "The goal. The whole Chrome Armada is here, and its final suggestion is to switch off the crew. Take the Captain's Chair, send the Armada away, and you are the Keyboard Commander.",
            "Opening it. Pass Typing Certification at 25 words per minute and 85 percent accuracy, on Level 2 or Level 3.",
            "The scenes. Taking the Chair plays before your first fight, and the whole ending plays after your first win. Enter goes to the next line, and Escape asks if you want to skip the scene. You can hear both again in the Archive, under Story scenes. Once you have heard the start of a fight, one Enter goes straight to the countdown.",
            "Shutdown. It rises on its own. Every right key brings it down. Misses and slow answers push it up. Snippy warns you at 75 percent. You hear it as light switches clicking off: slow is good, fast is bad. A quick run of clicks means a mistake, or a key you were too slow for.",
            "At 100 percent. The crew is switched off, and Commander Keyboard reboots them. You go back to the stage or the sentence you were on, not to the beginning.",
            "Stage 1, Garbage Deck: System Override. You hear a system, such as Fuel or Grid. Type its first letter before the time runs out. It can be any letter.",
            "Stage 2, Crew Quarters: the race. You hear a word, and then its letters. Type it before the Armada's autopilot does. Each beep is one of its letters, and the beeps climb as it gets close. You do not press Space or Enter.",
            "Stage 3, Engineering: Data Dump. Letters and numbers pile up, faster and faster. Always type the oldest one.",
            "Stage 4, Medbay: reboot codes. Seven codes of four numbers. Start typing as soon as you like, even while the code is being read.",
            "Stage 5, Tactical: Interception. Sixteen ships, one at a time, and each one needs one symbol. The second half has the odd ones, such as caret and curly braces.",
            "Stage 6, The Final Suggestion. The Armada gives a reason to switch off each of the crew, and you type the answer: nine sentences, with capitals, spaces and punctuation. You hear the whole sentence first, with cap before each capital and the punctuation by name, and then each word as you get to it. If you slip, keep typing: the game finds your place again, and one slip counts once. You do not press Enter after a sentence.",
            "The last answer. Type No, with a capital and a period. Then sign it with the ship's name, and press Enter to send it. This is the only time you need Enter. The shutdown holds still, so take your time.",
            "Harder options, for extra store vouchers. Three rows on the setup screen, each worth 10 extra when you win. Shutdown speed Fast: the shutdown rises faster, and you have less time for each key. Key hints Off: a miss only buzzes, and Tab still tells you where the key is. One chance On: at 100 percent you go back to the Garbage Deck. Left and Right change them.",
            "Caps Lock. If Caps Lock is on, the fight pauses until you turn it off. Either Shift key will do.",
            "The voice. The Target voice row on the setup screen chooses who names the letters, numbers and symbols: Belle, Amelia or your screen reader. With Amelia, Belle still reads the sentences.",
            "Keys. Up Arrow or Shift Tab tells you the shutdown and repeats what to type. Space does too, except in a sentence, where it is a key you type. Tab tells you where the next key is, or reads the rest of a sentence, a code or a race word. In a sentence or the race, Slash spells the word. Enter skips whatever the crew or the Armada is saying. Escape goes back to the setup screen. The fight is saved as unfinished and counts as a try, and it earns nothing."
        ],
        // v3.146.0: The Core, the Engineering Deck boss.
        core: [
            "The goal. The virus changed the Core's lock codes, and a Glitch Swarm keeps jamming them. Talk to V-Ger first. Then steady the Core to win Core Stability, the pass for the lift to Medbay.",
            "Stability. Core Stability starts high and falls on its own. Every right key pushes it back up. Misses, slow answers and a big swarm make it fall faster. Snippy warns you at 25 percent.",
            "The hum. The Core hums two notes. When it is shaky they wobble apart and throb. When it is steady they come together into one calm note.",
            "Breach. At zero the Core breaches, and only the stage you were on starts again.",
            "Stage 1, Jammed Relays. Snippy calls an engine relay, such as Zenith or Vector, and you type its first letter before it sparks out. Some calls are just period or comma. Keys: Z X C V B N M, comma and period.",
            "Stage 2, Glitch Swarm. Digits pour in, faster and faster. Type the one at the front to squash it. A big swarm drains stability faster.",
            "Stage 3, Lock Codes. Six codes of six digits, read in two groups of three. Start typing whenever you like, even while the code is being read. After a wrong digit, you hear the digit you need. Between codes, Commander Keyboard tries to remember the old codes. He doesn't.",
            "Harder options, for extra store vouchers. Three rows on the setup screen, each worth 10 extra when you win. Number pace Quick: short pauses between the numbers of a code. Swarm speed Fast: the glitches in stage 2 come sooner. Codes read once On: Belle reads each code once, and no key repeats it. If you forget a digit, a wrong guess tells you the one you need. Left and Right change them.",
            "Number keys. The number row works, and so does the numpad with Num Lock on.",
            "Keys. Space, Up Arrow or Shift Tab repeats the current call, digit or code and tells you the stability. In Stage 3, Tab says the digits you still need, and Slash says the whole code. Enter skips a briefing. Escape goes back to the setup screen. The fight is saved as unfinished and counts as a try, and it earns nothing."
        ]
    },

    HOWTO_ROW: "How to play, press Enter for a step-by-step guide",
    HOWTO_NEW: "New here? Choose How to play, the first row.",
    HOWTO_LAST: "That's the last step. Press Escape to return to the mission setup screen.",
    HOWTO_FIRST: "Down Arrow for the next step. Left Arrow or Escape goes back to the mission setup screen.",
    HOWTO_FOOTER: "[Down: next step | Up: previous | Left or Escape: back to mission setup]",

    guide: null,         // null, or { status, title, steps, index, onClose }

    // The shared setup screen (kc_mission_core.js) serves four missions.
    lessonHowtoKey: function(lesson) {
        if (!lesson) return null;
        const map = { "D00-MISSION-REFLEX": "reflex", "D00-MISSION-RACE": "race", "ARC-STREAM-01": "stream", "D00-MISSION-LAUNCH": "launch" };
        return Object.prototype.hasOwnProperty.call(map, lesson.id) ? map[lesson.id] : null;
    },

    guideOpen: function() {
        if (this.guide && this.guide.status !== KC.state.status) this.guide = null;   // left the screen
        return this.guide !== null;
    },

    // title: shown on screen, e.g. "SYSTEM OVERRIDE". steps: array of text.
    // onClose: re-renders the setup screen.
    openGuide: function(title, steps, onClose) {
        if (!Array.isArray(steps) || steps.length === 0) return;
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        this.textHoldUntil = 0;
        this.guide = { status: KC.state.status, title: title, steps: steps, index: 0, onClose: onClose };
        this.stepGuide(0);
    },

    stepGuide: function(dir) {
        const g = this.guide;
        if (!g) return;
        const n = g.steps.length;
        g.index = Math.max(0, Math.min(n - 1, g.index + dir));
        const i = g.index;
        const last = (i === n - 1);
        let shown = `${g.title} — HOW TO PLAY\n\nSTEP ${i + 1} OF ${n}\n\n${g.steps[i]}`;
        if (last) shown += `\n\n${this.HOWTO_LAST}`;
        KC.els.displayText.textContent = `${shown}\n\n${this.HOWTO_FOOTER}`;
        let tail = "";
        if (last) tail = ` ${this.HOWTO_LAST}`;
        else if (i === 0 && dir === 0) tail = ` ${this.HOWTO_FIRST}`;
        this.say(`Step ${i + 1} of ${n}. ${g.steps[i]}${tail}`);
    },

    closeGuide: function() {
        const g = this.guide;
        this.guide = null;
        this.idleSince = Date.now();
        this.prompts = 0;
        if (g && typeof g.onClose === "function") g.onClose();
    },

    // Keys while a guide is open (from KC.input, before the screen's own keys).
    guideKey: function(e) {
        if (e.repeat) return;
        e.preventDefault();
        const click = () => { if (KC.audio && KC.audio.playSound) KC.audio.playSound('click'); };
        if (e.key === "ArrowDown")    { click(); this.stepGuide(1); }
        else if (e.key === "ArrowUp") { click(); this.stepGuide(-1); }
        else if (e.key === "Enter" || e.key === "Escape" || e.key === "ArrowLeft") {
            click();
            if (KC.input && KC.input.flush) KC.input.flush();
            this.closeGuide();
        }
    },

    MSG_DEFAULT: "X: hear mission instructions",
    MSG_OFF_PROMPT: "The mission instructions are turned off. Press X to hear them.",
    MSG_NAV: "Use the Up and Down Arrows to choose, then press Enter on Start mission.",
    MSG_NAV_HOWTO: "How to play, the first row, explains the mission.",   // v3.76.0
    MSG_ON_PROMPT_X: "Press X to hear the instructions again.",
    MSG_NOW_ON: "Mission instructions on. They will play each time you open this mission.",
    MSG_NOW_OFF: "Mission instructions off.",
    MSG_STILL_OFF: "Mission instructions are still off. To turn them on, press X while they are playing.",

    current: null,       // setup status being tracked, or null
    idleSince: 0,
    prompts: 0,
    textHoldUntil: 0,    // spoken-text instructions (no clip): treated as playing until then
    hintEl: null,
    hintMode: "default", // default | prompt | status | playing
    timer: null,

    init: function() {
        this.hintEl = document.getElementById('setup-hint');
        if (this.timer) clearInterval(this.timer);
        this.timer = setInterval(() => this.tick(), this.TICK_MS);
    },

    // showNav: the reminder is also shown on screen while it stands.
    loginInfo: function() {
        return { id: "login", src: null, text: null, howto: false, showNav: true,
                 paused: KC.state.status === "LOGIN" && Date.now() < KC.hub.loginHoldUntil, nav: KC.hub.loginReminder() };
    },

    info: function() {
        const fn = Object.prototype.hasOwnProperty.call(this.screens, KC.state.status) ? this.screens[KC.state.status] : null;
        const info = fn ? fn() : null;
        if (info && this.guideOpen()) info.paused = true;      // v3.76.0: a How to play guide is open
        return info;
    },

    hasInstructions: function(info) {
        return !!(info && (info.src || info.text));
    },

    isDisabled: function(id) {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[id] === true;
    },

    isPlaying: function() {
        const n = KC.audio && KC.audio.introNode;
        if (n && !n.paused && !n.ended) return true;
        return Date.now() < this.textHoldUntil;
    },

    // About 240 words a minute, a typical screen reader rate.
    speechMs: function(text) {
        const words = String(text || "").split(/\s+/).filter(Boolean).length;
        return Math.max(4000, words * 250);
    },

    say: function(text) {
        const lr = KC.els && KC.els.liveRegion;
        if (lr && lr.innerText === text) {                    // same text twice is not re-read otherwise
            lr.innerText = "";
            setTimeout(() => KC.core.announce(text), 80);
            return;
        }
        KC.core.announce(text);
    },

    showHint: function(text, mode) {
        this.hintMode = mode || "default";
        const el = this.hintEl;
        if (!el) return;
        if (el.textContent !== text) el.textContent = text;
        el.classList.toggle('setup-hint-alert', this.hintMode === "prompt" || this.hintMode === "status");
    },

    syncHint: function(info) {
        const el = this.hintEl;
        if (!el) return;
        const show = !!(this.current && info && !info.paused && (this.hasInstructions(info) || (info.showNav && this.hintMode === "prompt")));
        if (el.hidden === show) {
            el.hidden = !show;
            if (!show && KC.core) KC.core._fitKey = null;      // room again: back to full size
            if (KC.core && KC.core.fitDisplay) KC.core.fitDisplay();
        }
        if (show && this.hintMode === "playing" && !this.isPlaying()) this.showHint(this.MSG_DEFAULT);
    },

    enter: function(status, info) {
        this.current = status;
        this.idleSince = Date.now();
        this.prompts = 0;
        this.textHoldUntil = 0;
        // Engine Tuning speaks its instructions through the screen reader on
        // entry; hold the idle clock while that is likely still being read.
        if (info && !info.src && info.text && !this.isDisabled(info.id)) {
            this.textHoldUntil = Date.now() + this.speechMs(info.text);
        }
        this.showHint(this.MSG_DEFAULT);
    },

    leave: function() {
        this.current = null;
        this.textHoldUntil = 0;
        this.showHint(this.MSG_DEFAULT);
    },

    dueMs: function() {
        if (this.prompts === 0) return this.FIRST_MS;
        return this.FIRST_MS + this.SECOND_MS + (this.prompts - 1) * this.REPEAT_MS;
    },

    tick: function() {
        const info = this.info();
        if (!info) {
            if (this.current) this.leave();
            this.syncHint(null);
            return;
        }
        if (this.current !== KC.state.status) this.enter(KC.state.status, info);
        this.syncHint(info);

        const now = Date.now();
        if (info.paused || this.isPlaying()) {                // the clock starts when the intro ends
            this.idleSince = now;
            this.prompts = 0;
            return;
        }
        if (now - this.idleSince >= this.dueMs()) {
            this.prompts++;
            this.prompt(info);
        }
    },

    prompt: function(info) {
        let text;
        const howto = info.navHowto || this.MSG_NAV_HOWTO;
        const nav = info.nav || (info.howto ? `${this.MSG_NAV} ${howto}` : this.MSG_NAV);
        if (!this.hasInstructions(info))       text = nav;
        else if (this.isDisabled(info.id))     text = info.howto ? `${this.MSG_OFF_PROMPT} ${howto}` : this.MSG_OFF_PROMPT;
        else                                   text = `${nav} ${this.MSG_ON_PROMPT_X}`;
        this.say(text);
        this.showHint(text, "prompt");
        if (info.showNav) this.syncHint(info);
    },

    // Every key press, from KC.input before any screen handles it.
    activity: function() {
        if (!this.current) return;
        this.idleSince = Date.now();
        this.prompts = 0;
        if (this.hintMode === "prompt" || this.hintMode === "status") this.showHint(this.MSG_DEFAULT);
        setTimeout(() => this.tick(), 0);                     // hide the line at once when the key leaves the screen
    },

    pressX: function() {
        const info = this.info();
        if (!info || info.paused) return;
        if (!KC.state.profile) return;
        if (!this.hasInstructions(info)) {
            this.say("This mission has no recorded instructions.");
            return;
        }
        KC.state.profile.disabled_intros = KC.state.profile.disabled_intros || {};

        if (this.isPlaying()) {
            // Stop and flip the saved setting.
            if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro(false);
            this.textHoldUntil = 0;
            const turnOff = !this.isDisabled(info.id);
            KC.state.profile.disabled_intros[info.id] = turnOff;
            if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
            const msg = turnOff ? this.MSG_NOW_OFF : this.MSG_NOW_ON;
            this.say(msg);
            this.showHint(msg, "status");
            return;
        }

        // Not playing: play them once; the saved setting does not change.
        const off = this.isDisabled(info.id);
        this.showHint(`Playing mission instructions. Press X again to stop them and turn them ${off ? "on" : "off"}.`, "playing");
        if (info.src && KC.audio && KC.audio.playIntro) {
            KC.audio.playIntro(info.src, () => {
                if (KC.state.status !== this.current) return;
                if (this.isDisabled(info.id)) this.say(this.MSG_STILL_OFF);
            });
        } else {
            this.textHoldUntil = Date.now() + this.speechMs(info.text);
            this.say(info.text);
        }
    }
};

KC.setupHelp.init();
