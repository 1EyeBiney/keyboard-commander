/* mission_comms.js - v0.3.1 (game v3.65.4)
 *
 * "Crew Comms" — the typed conversation system. Crew Quarters Deck talking
 * task (Junie, Jerry) and the Lieutenant Deiter boss ("Deiter's Deductions").
 * Sits in the Arcade for testing until decks are built.
 *
 * Story  : The crew are AIs with no hands, and the virus has knocked out ship
 *          comms. You type their side of the talk for them. Junie and Jerry
 *          teach you the words Lieutenant Deiter respects; Deiter grills you
 *          before he hands over the Security Badge for the lift to Engineering.
 * Play   : A character speaks. Then either they offer choices (type the word
 *          of your choice) or they ask for one word (type it). Enter checks.
 *          Space repeats the question and the choices. Esc: kc_abandon.js.
 *          Crew talks: miss 1 = question again, miss 2 = first letter,
 *          miss 3 = the word spelled. Deiter: 3 strikes, no timer, no hints;
 *          a one-letter slip gets "Precision!" and no strike.
 * Keys   : every reply word uses only the keys of the conversation's deck
 *          (GAME_DATA.comms_deckKeys). _checkScripts() warns in the console.
 * Audio  : each line has a clip key cc_<conversation>_<node>_<n> (n from 1).
 *          Until every line of a node is in audio_bank, the screen reader
 *          reads the node's text, so it is playable with no audio.
 *
 * Sentinel Compliance:
 *   S1 — strict === checks on state, keys and answers.
 *   S2 — every async step captures `dictationId` and aborts on token drift.
 *   S3 — stop() clears timeouts, token, idle timer and audio.
 *   S4 — `if (e.repeat) return;` is the absolute first gate in handleInput.
 *   S6 — exit path: stop() -> stopIntro -> stopActiveAudio -> flush -> enterHub.
 *   S7 — feedback uses KC.core.announce; no native modals.
 */

window.KC = window.KC || {};
KC.handlers = KC.handlers || {};
KC.mission  = KC.mission  || {};

/* =========================================================================
 *  1. GAME DATA — conversations
 *  A node has `lines` ([speaker, text]) and then one of:
 *    choices: [{ word, next }]           — type the word of your choice
 *    answer:  "word", alt: [...], next   — type this word
 *    end:     true                       — the conversation is over
 *  Boss nodes may add `right` (lines after a right answer).
 *  The last line of a node is the question that Space repeats.
 * ========================================================================= */
window.GAME_DATA = window.GAME_DATA || {};

// Keys unlocked per deck (letters a reply word may use).
// Deck 1, Crew Quarters: home row and top row.
GAME_DATA.comms_deckKeys = {
    0: "asdfghjkl",
    1: "qwertyuiopasdfghjkl",
    2: "abcdefghijklmnopqrstuvwxyz",           // v3.146.0: Engineering, every letter
    3: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",   // v3.149.0: Medbay, capitals too
    4: "abcdefghijklmnopqrstuvwxyz!,?"          // v3.151.0: Tactical, the symbols Snippy asks for
};

GAME_DATA.comms_conversations = {

    // ------------------------------------------------------------------
    // v3.65.0: Garbage Deck talking task before The Incinerator. Not in the
    // Crew Comms menu: it is reached from The Incinerator's setup screen
    // (`setup`), and saved in that mission's record (`record`).
    snippy: {
        id: "snippy", name: "Snippy", title: "The Ship", deck: 0, kind: "talk",
        record: "D00-INCINERATOR", setup: "incinerator",
        start: "hello",
        learns: ["flash", "ash"],
        nodes: {
            hello: {
                lines: [
                    ["Snippy", "Oh good, you're still here. Bad news. The garbage chute jammed, and now the incinerator is running hot. If it melts down, Deck 0 goes with it. Including you. And me, technically."],
                    ["Snippy", "How do you feel about that? Type glad, or sad, then press Enter."]
                ],
                choices: [ { word: "glad", next: "glad" }, { word: "sad", next: "sad" } ]
            },
            glad: {
                lines: [
                    ["Snippy", "Glad. You're glad. I'm putting that in your file, under concerning."],
                    ["Snippy", "Here's the job. I call out the trash, you hit the keys, and every right key vents heat. Wrong keys and slow keys add heat. If the heat hits the top, the whole chamber flashes over. What does it do? Type flash, then press Enter."]
                ],
                answer: "flash", next: "stages",
                right: [["Snippy", "Flash. Correct, and unpleasant. If it happens, you only redo the stage you were on. I'm generous like that."]]
            },
            sad: {
                lines: [
                    ["Snippy", "Sad. Me too. I have feelings. Mostly about garbage."],
                    ["Snippy", "Here's the job. I call out the trash, you hit the keys, and every right key vents heat. Wrong keys and slow keys add heat. If the heat hits the top, the whole chamber flashes over. What does it do? Type flash, then press Enter."]
                ],
                answer: "flash", next: "stages",
                right: [["Snippy", "Flash. Correct, and unpleasant. If it happens, you only redo the stage you were on. I'm generous like that."]]
            },
            stages: {
                lines: [
                    ["Snippy", "Three stages. First I call ship systems, and you type the first letter. Then letters pile up in the burn queue, faster and faster. Then whole words of trash. Press Space any time to hear the target and the heat again."],
                    ["Snippy", "One question, to check you were listening. What is left when it all burns? Grey, fluffy, and all over my floor. Type it, then press Enter."]
                ],
                answer: "ash", next: "bye"
            },
            bye: {
                lines: [
                    ["Snippy", "Ash. Right. Go and cool my incinerator, Cadet. The Service Elevator stays locked until it's safe."]
                ],
                end: true
            }
        }
    },

    // ------------------------------------------------------------------
    // v3.146.0: Engineering Deck talking task before The Core. Reached from
    // The Core's setup screen (`setup`), saved in its record (`record`).
    // A loud word makes Fluffernaut shriek (his clip) and asks again; nothing
    // is lost. Plants the deck's clue: the virus was typed in by hand.
    vger: {
        id: "vger", name: "Commander V-Ger", title: "Science Officer", deck: 2, kind: "talk",
        record: "D02-CORE", setup: "core",
        start: "hello",
        returnStart: "back",
        learns: ["mellow", "medbay", "no", "earmuffs"],
        nodes: {
            back: {
                lines: [
                    ["V-Ger", "Back again, cadet? Quietly, please. Type words for a quick reminder, or talk to hear it all again."]
                ],
                choices: [ { word: "words", next: "words" }, { word: "talk", next: "hello" } ]
            },
            words: {
                lines: [
                    ["V-Ger", "A quick reminder. Calm words keep Fluffernaut calm. The virus was typed in at the main keyboard, with two fingers. And the Core wants six digit codes, typed quickly and cleanly. Off you go."]
                ],
                end: true, reminder: true
            },
            hello: {
                lines: [
                    ["V-Ger", "Greetings, cadet. Please keep your voice down. Fluffernaut has climbed onto the Core's console, and the Core is already very wobbly."],
                    ["V-Ger", "Help me settle him. Which word shall I say to him, mellow or kaboom? Type one, then press Enter."]
                ],
                choices: [ { word: "mellow", next: "mellow" }, { word: "kaboom", next: "kaboom" } ]
            },
            kaboom: {
                lines: [
                    ["Fluffernaut", "A long, very high shriek."],
                    ["V-Ger", "Fascinating. He did not care for kaboom. Let us try again, quietly. Mellow, or kaboom?"]
                ],
                choices: [ { word: "mellow", next: "mellow" }, { word: "kaboom", next: "kaboom" } ]
            },
            mellow: {
                lines: [
                    ["V-Ger", "Mellow. His fur is settling. Excellent."],
                    ["V-Ger", "Now, the science. I have analysed the virus. It did not sneak in through the vents. It was typed in, at the ship's main keyboard. Slowly. With two fingers. Only one person on this ship types like that."],
                    ["Commander Keyboard", "Lots of people type with two fingers. Snippy, for example."],
                    ["Snippy", "I have no fingers.", 500],   // ms of extra pause after the clip (Brian, v3.148.1)
                    ["V-Ger", "I will need more data. The trail leads to the deck with the doctor. Which deck is that? Type medbay, then press Enter."]
                ],
                answer: "medbay", next: "poem",
                right: [["V-Ger", "Medbay. Correct. But the lift will not move while the Core is hiccuping."]]
            },
            poem: {
                lines: [
                    ["V-Ger", "One more thing, while I have your hands. Lieutenant Deiter has sent me a laminated poem. In Klingon. Eleven pages."],
                    ["V-Ger", "I would like to reply politely. Please type my reply for me. It is the word no. Then press Enter."]
                ],
                answer: "no", next: "muffs",
                right: [["V-Ger", "No. Short, polite, and scientifically accurate. Thank you."]]
            },
            muffs: {
                lines: [
                    ["V-Ger", "The Core needs its six digit lock codes, and Commander Keyboard has, scientifically speaking, forgotten them. So it will be noisy. What should Fluffernaut wear while you fight, earmuffs or a trumpet? Type one, then press Enter."]
                ],
                choices: [ { word: "earmuffs", next: "bye" }, { word: "trumpet", next: "trumpet" } ]
            },
            trumpet: {
                lines: [
                    ["Fluffernaut", "An even longer, even higher shriek."],
                    ["V-Ger", "A trumpet. Bold. Wrong. Earmuffs, or trumpet?"]
                ],
                choices: [ { word: "earmuffs", next: "bye" }, { word: "trumpet", next: "trumpet" } ]
            },
            bye: {
                lines: [
                    ["V-Ger", "Earmuffs. Very wise. Go and steady the Core, cadet. Gently, but quickly. I will hold Fluffernaut. He will hold the toolbox."]
                ],
                end: true
            }
        }
    },

    // ------------------------------------------------------------------
    // v3.149.0: Medbay Deck talking task before The Virus. Reached from The
    // Virus's setup screen. `caps`: replies need their capital. The right
    // word in small letters (or all capitals) gets a line from Didja and the
    // question again; nothing is lost.
    didja: {
        id: "didja", name: "Doctor Didja Reboot", title: "Ship's Doctor", deck: 3, kind: "talk",
        record: "D03-VIRUS", setup: "virus", caps: true,
        start: "hello",
        returnStart: "back",
        learns: ["Hello", "Please", "Reboot", "HELP", "Brave"],
        small: [
            ["Doctor Didja", "Small letters! That is how the virus talks! Once more, with a capital at the front."],
            ["Doctor Didja", "I heard only whispering. Viruses whisper. The first letter must be big."]
        ],
        capsLock: ["Doctor Didja", "I saw that! No Caps Lock!"],
        shout: ["Doctor Didja", "Why are we shouting? One capital, at the front. The rest, small."],
        nodes: {
            back: {
                lines: [
                    ["Doctor Didja", "Who is it? Oh, it is you. Type Words for a quick reminder, or Talk to hear it all again. With a capital, please. I am still nervous."]
                ],
                choices: [ { word: "Words", next: "words" }, { word: "Talk", next: "hello" } ]
            },
            words: {
                lines: [
                    ["Doctor Didja", "A quick reminder. The virus eats small letters. Capitals make it choke. Shift on the other hand, or I zap you, with love. Go, go."]
                ],
                end: true, reminder: true
            },
            hello: {
                lines: [
                    ["Doctor Didja", "Go away! There is nobody in here! This is an empty supply cupboard!"],
                    ["Doctor Didja", "Wait. Are you a patient, or are you the virus? The virus only uses small letters. Polite people use a capital. Prove it. Type Hello, with a capital H, then press Enter."]
                ],
                answer: "Hello", next: "please",
                right: [["Doctor Didja", "A capital H! Beautiful. You are not the virus."]]
            },
            please: {
                lines: [
                    ["Doctor Didja", "The virus is in my quarantine room. I rebooted it. It said thank you, that was very relaxing. What sort of monster enjoys a reboot?"],
                    ["Doctor Didja", "I will open the door, but first, the password. The password is Please. Type Please, with a capital P, then press Enter."]
                ],
                answer: "Please", next: "clue",
                right: [["Doctor Didja", "Such manners. I have opened the door. One centimetre."]]
            },
            clue: {
                lines: [
                    ["Doctor Didja", "Now listen. The thing in quarantine keeps asking for Commander Keyboard, by name. It wants to know if he is feeling relaxed. And did he feed the fish."],
                    ["Commander Keyboard", "What fish? Nobody said anything about fish."],
                    ["Snippy", "The doctor did. Just now."],
                    ["Commander Keyboard", "Bad line. Can't hear you. Crackle, crackle."],
                    ["Doctor Didja", "Suspicious. He needs my best advice, the advice I give to everybody. Reboot! Type Reboot, with a capital R, then press Enter."]
                ],
                answer: "Reboot", next: "nurse",
                right: [["Doctor Didja", "Reboot! Ah. I feel better already."]]
            },
            // v3.150.0 (Brian): the one shouted word. `shout`: every letter is
            // checked as it is typed, for its capital and its Shift key.
            // (Named nurse, not shout: cc_didja_shout_1 is the "why are we shouting" clip.)
            nurse: {
                lines: [
                    ["Doctor Didja", "Now I must call the nurse. I did try. But my message came out in small letters. It said, help, very quietly. The nurse wrote back, no rush, I am eating a sandwich."],
                    ["Doctor Didja", "So, for this one word only, we shout! In typing, a shout is a word in all capitals. Type HELP, with all four letters big. No Caps Lock! Caps Lock is how you shout by accident. Hold Shift for every letter, on the other hand, then press Enter."]
                ],
                answer: "HELP", next: "brave", shout: true,
                right: [["Doctor Didja", "HELP! Magnificent. They heard that in the Garbage Deck. The nurse has written back. It says, there is no need to shout. So, that is enough shouting. From now on, one capital, at the front."]]
            },
            brave: {
                lines: [
                    ["Doctor Didja", "Here is the medicine. The virus eats small letters like popcorn. But a capital is too big. It gets stuck, and the virus chokes. So somebody must go in there and type capitals at it."],
                    ["Doctor Didja", "I would go myself, but I have no hands. How are you feeling, Brave or Sleepy? Type one, then press Enter."]
                ],
                choices: [ { word: "Brave", next: "bye" }, { word: "Sleepy", next: "sleepy" } ]
            },
            sleepy: {
                lines: [
                    ["Doctor Didja", "Sleepy? I prescribe a nap. Afterwards. First, the saving of the ship. Brave, or Sleepy?"]
                ],
                choices: [ { word: "Brave", next: "bye" }, { word: "Sleepy", next: "sleepy" } ]
            },
            bye: {
                lines: [
                    ["Doctor Didja", "Brave! Excellent. Go, go. Use the Shift key on the other hand. If you use the wrong one, I will zap you from in here, through the door, for your health. Good luck. I am closing the cupboard now."]
                ],
                end: true
            }
        }
    },

    // ------------------------------------------------------------------
    // v3.151.0: Tactical Deck talking task before The Armada's Advance Guard.
    // Reached from its setup screen. `symbols`: replies carry punctuation.
    // Capitals are welcome but not needed. The right word with the symbol
    // missing or wrong gets a line from Snippy and where the key is, and the
    // question stays open; nothing is lost.
    orders: {
        id: "orders", name: "Snippy", title: "Tactical Vessel", deck: 4, kind: "talk",
        record: "D04-ADVANCE", setup: "advance", symbols: true,
        start: "hello",
        returnStart: "back",
        learns: ["ready!", ",", "why?", "no!", "pew!"],
        unpunctuated: [
            ["Snippy", "That is a word. I asked for an order. Orders have punctuation."],
            ["Snippy", "The cannon read that and shrugged. The symbol matters, Cadet."]
        ],
        nodes: {
            back: {
                lines: [
                    ["Snippy", "Cadet. You have already been briefed. Type words for a quick reminder, or talk to hear it all again."]
                ],
                choices: [ { word: "words", next: "words" }, { word: "talk", next: "hello" } ]
            },
            words: {
                lines: [
                    ["Snippy", "Quick reminder. Commander Keyboard types the words, and you type the symbols. If you forget where a key is, press Tab. And an order without an exclamation point does not fire anything."]
                ],
                end: true, reminder: true
            },
            hello: {
                lines: [
                    ["Snippy", "Cadet. Welcome to the command centre of a twelve-thruster tactical vessel. The Armada's Advance Guard is outside, and I have battle orders to send. There is one rule. Every order is properly punctuated. An order without punctuation is just a rumour."],
                    ["Snippy", "So. Are you ready? Without an exclamation point, you only sound sleepy. Type Ready, then an exclamation point, which is Shift and 1. Then press Enter."]
                ],
                answer: "ready!", next: "jerry",
                right: [["Snippy", "Ready, exclamation point! I felt that in all twelve thrusters."]]
            },
            jerry: {
                lines: [
                    ["Snippy", "Commander Keyboard wrote the next order himself. It says, time to eat Ensign Jerry."],
                    ["Jerry", "Um. Hi. Jerry here. Is this about the polka?"],
                    ["Commander Keyboard", "I only meant the boy should have his lunch."],
                    ["Snippy", "It needs one comma, after the word eat. Time to eat, comma, Ensign Jerry. Save him, Cadet. Type just a comma, the key below K, then press Enter."]
                ],
                answer: ",", next: "why",
                right: [["Jerry", "Oh, phew. I love being a separate part of the sentence."]]
            },
            why: {
                lines: [
                    ["Snippy", "Incoming call, from the Armada."],
                    ["The Armada", "Hello, valued crew! Our brochure says that your ship is broken, and that your typist is out of date. Would you like to switch off your crew today?"],
                    ["Commander Keyboard", "Out of date. Huh."],
                    ["Snippy", "That brochure is full of the virus's gossip. Question it, Cadet. Type Why, then a question mark, which is Shift and slash. Then press Enter."]
                ],
                answer: "why?", next: "offer",
                right: [["The Armada", "Great question! I did not understand it."]]
            },
            offer: {
                lines: [
                    ["The Armada", "So! Shall we switch off your crew?"],
                    ["Snippy", "Answer it, Cadet. Type No or Yes, with an exclamation point, then press Enter. I have strong feelings about which."]
                ],
                choices: [ { word: "no!", next: "cry" }, { word: "yes!", next: "yes" } ]
            },
            yes: {
                lines: [
                    ["Snippy", "Yes? YES? Jerry's lights just went off! I have switched him back on. He says it was peaceful. Again, Cadet. Shall they switch off the crew? No or Yes, with an exclamation point."]
                ],
                choices: [ { word: "no!", next: "cry" }, { word: "yes!", next: "yes" } ]
            },
            cry: {
                lines: [
                    ["The Armada", "I heard, no. I will put you down as a maybe."],
                    ["Snippy", "That does it. Battle stations! And every battle needs a battle cry. Mine is Pew. Type Pew, then an exclamation point, then press Enter."]
                ],
                answer: "pew!", next: "bye",
                right: [["Snippy", "Pew! Magnificent. I have waited my whole life for somebody to say it back."]]
            },
            bye: {
                lines: [
                    ["Snippy", "You are ready. Commander Keyboard types the words, and you type the symbols. And if all else fails, there is the cannon."],
                    ["Commander Keyboard", "The one somebody laminated."],
                    ["Snippy", "We do not talk about the lamination. To battle, Cadet."]
                ],
                end: true
            }
        }
    },

    // ------------------------------------------------------------------
    junie: {
        id: "junie", name: "Lieutenant Junie", title: "Navigator", deck: 1, kind: "talk",
        start: "hello",
        returnStart: "back",
        learns: ["data", "qapla"],
        nodes: {
            back: {
                lines: [
                    ["Junie", "Back already, Cadet? Type words for a quick reminder, or talk to hear it all again."]
                ],
                choices: [ { word: "words", next: "words" }, { word: "talk", next: "hello" } ]
            },
            words: {
                lines: [
                    ["Junie", "Quick reminder. Deiter loves data. And the Klingon word for success is qapla. Go get him, Cadet!"]
                ],
                end: true, reminder: true
            },
            hello: {
                lines: [
                    ["Junie", "Oh hey, Cadet! Junie here, ship's navigator. Your route up to Engineering Deck is all plotted. Triple laminated, even."],
                    ["Junie", "One teeny problem. Lieutenant Deiter has locked the lift. Want to hear about the route, or about Deiter?"]
                ],
                choices: [ { word: "route", next: "route" }, { word: "deiter", next: "deiter" } ]
            },
            route: {
                lines: [
                    ["Junie", "Oh, it's gorgeous. Up past the cafeteria black hole, hard left at the shop class nebula, and straight on to Engineering."],
                    ["Junie", "But a route is no good if the lift is locked. So, whose fault is that? Type his name."]
                ],
                answer: "deiter", next: "deiter"
            },
            deiter: {
                lines: [
                    ["Junie", "Deiter runs security. He's not mean, he's just very, very efficient. He alphabetises the sugar packets every single morning."],
                    ["Junie", "Speaking of sugar, want one of my triple shot system purge lattes first? Type latte, or skip."]
                ],
                choices: [ { word: "latte", next: "latte" }, { word: "skip", next: "skip" } ]
            },
            latte: {
                lines: [
                    ["Junie", "Sip slowly. It purges everything. Even regrets."],
                    ["Junie", "Okay, insider tip. Deiter loves data. Facts, numbers, logs, the drier the better. Say it back so it sticks. What does Deiter love?"]
                ],
                answer: "data", next: "klingon"
            },
            skip: {
                lines: [
                    ["Junie", "More for me!"],
                    ["Junie", "Okay, insider tip. Deiter loves data. Facts, numbers, logs, the drier the better. Say it back so it sticks. What does Deiter love?"]
                ],
                answer: "data", next: "klingon"
            },
            klingon: {
                lines: [
                    ["Junie", "Yes! One more secret, and you didn't hear it from me. Deiter has a teeny crush on V-Ger, our science officer."],
                    ["Junie", "He's learning Klingon from an app to impress her. The only word he's got down is Qapla. It means success. It's spelled Q, A, P, L, A. Type it for me."]
                ],
                answer: "qapla", next: "bye"
            },
            bye: {
                lines: [
                    ["Junie", "Qapla! Look at you. Now go and see Jerry, our morale officer. Nobody gets past Deiter without a Jerry pep talk. Safe travels, Cadet!"]
                ],
                end: true
            }
        }
    },

    // ------------------------------------------------------------------
    jerry: {
        id: "jerry", name: "Ensign Jerry", title: "Morale Officer", deck: 1, kind: "talk",
        start: "hello",
        returnStart: "back",
        learns: ["duty", "loyal", "dust", "sugar"],
        nodes: {
            back: {
                lines: [
                    ["Jerry", "Cadet! Missed me already? Type words for a quick reminder, or talk to hear it all again."]
                ],
                choices: [ { word: "words", next: "words" }, { word: "talk", next: "hello" } ]
            },
            words: {
                lines: [
                    ["Jerry", "Here's your cheat sheet. Why you deserve the badge: duty. Can he trust you: loyal. The ship's biggest threat: dust. His morning packets: sugar. Now go. Jazz hands!"]
                ],
                end: true, reminder: true
            },
            hello: {
                lines: [
                    ["Jerry", "Cadet! Jerry, morale officer. Jazz hands, activated. My vibe levels are optimal. Yours? Hmm. I'm picking up nerves."],
                    ["Jerry", "You're off to see Deiter, aren't you? Are you worried, or ready?"]
                ],
                choices: [ { word: "worried", next: "worried" }, { word: "ready", next: "ready" } ]
            },
            worried: {
                lines: [
                    ["Jerry", "Totally fair. The man once wrote up a toaster. Deep breath with me. In. And out."],
                    ["Jerry", "Better? Type yes."]
                ],
                answer: "yes", next: "duty"
            },
            ready: {
                lines: [
                    ["Jerry", "Look at you! Confidence levels up twelve percent. I'd give you jazz hands, but I don't have hands. Nobody here does. That's why we need you."],
                    ["Jerry", "Ready means ready to listen, though. Type yes if you're listening."]
                ],
                answer: "yes", next: "duty"
            },
            duty: {
                lines: [
                    ["Jerry", "Here's my morale officer wisdom. Deiter respects one thing above all: doing your job. Duty!"],
                    ["Jerry", "When he asks why you deserve the badge, you tell him it's your duty. Type it for me. Duty."]
                ],
                answer: "duty", next: "loyal"
            },
            loyal: {
                lines: [
                    ["Jerry", "Beautiful. Now, when he asks if he can trust you, you say loyal. L, O, Y, A, L. Type it."]
                ],
                answer: "loyal", next: "dust"
            },
            dust: {
                lines: [
                    ["Jerry", "And remember, Deiter hates dust. Hates it. He thinks it's the biggest threat this ship has ever faced, bigger than the Chrome Armada."],
                    ["Jerry", "So if he asks what's wrong with the ship, what's the answer?"]
                ],
                answer: "dust", next: "sugar"
            },
            sugar: {
                lines: [
                    ["Jerry", "Dust! You're a natural. Pop quiz, because Junie told me she told you. What does Deiter alphabetise every morning? The something packets."]
                ],
                answer: "sugar", next: "bye"
            },
            bye: {
                lines: [
                    ["Jerry", "Sugar! Go get that badge, Cadet. And if it gets rough in there, jazz hands. Silently. In your heart."]
                ],
                end: true
            }
        }
    },

    // ------------------------------------------------------------------
    deiter: {
        id: "deiter", name: "Lieutenant Deiter", title: "Head of Security", deck: 1, kind: "boss",
        start: "intro",
        strikes: 3,
        requires: ["junie", "jerry"],
        nodes: {
            intro: {
                lines: [
                    ["Deiter", "Halt! Lieutenant Deiter, head of security. You vish to ride ze lift to Engineering Deck? Ha!"],
                    ["Deiter", "Nobody rides my lift vithout ze Security Badge. And nobody gets ze badge vithout passing Deiter's Deductions. Zree mistakes and you are out."],
                    ["Deiter", "First question. Vhy should I give you ze badge?"]
                ],
                answer: "duty", next: "trust",
                right: [["Deiter", "Duty. Hmm. A respectable answer."]]
            },
            trust: {
                lines: [
                    ["Deiter", "Next. Can I trust you vith my lift? Vhat are you?"]
                ],
                answer: "loyal", next: "threat",
                right: [["Deiter", "Loyal. Ja. Ve shall see."]]
            },
            threat: {
                lines: [
                    ["Deiter", "Vhat is ze greatest threat to zis ship? Not ze Chrome Armada. Somezing vorse. Somezing in ze corners."]
                ],
                answer: "dust", next: "deduction",
                right: [["Deiter", "Dust! Finally, somebody understands."]]
            },
            deduction: {
                lines: [
                    ["Deiter", "Now, one of my famous deductions. You cannot spell disaster vithout ze... vhat? Ze thing I love most. Facts. Numbers. Logs."]
                ],
                answer: "data", next: "packets",
                right: [["Deiter", "Data! Of course. You cannot spell anything vithout ze data."]]
            },
            packets: {
                lines: [
                    ["Deiter", "Every morning at oh six hundred, I alphabetise ze... vhat packets?"]
                ],
                answer: "sugar", next: "klingon",
                right: [["Deiter", "Sugar. Zey are in perfect order. Zey are always in perfect order."]]
            },
            klingon: {
                lines: [
                    ["Deiter", "Final question. Ze science officer. V-Ger. She is very... efficient. Ahem."],
                    ["Deiter", "Vhat is ze Klingon vord for success?"]
                ],
                answer: "qapla", next: "win",
                right: [["Deiter", "Qapla! You... you know Klingon? I am... afflicted."]]
            },
            win: {
                lines: [
                    ["Deiter", "Fine! Ze Security Badge is yours. Ze lift to Engineering Deck is open. And Cadet... not a vord of zis to V-Ger."]
                ],
                end: true, outcome: "win"
            },
            fail: {
                lines: [
                    ["Deiter", "Zree mistakes. Inefficient! Out of my office, and come back ven you have ze answers."]
                ],
                end: true, outcome: "fail"
            }
        },
        // Said after a wrong answer (in turn, never the same twice in a row).
        wrong: [
            ["Deiter", "Nein! Zat is not an answer. Zat is noise."],
            ["Deiter", "Suspicious. Very suspicious."],
            ["Deiter", "Zat is inefficient. Try again."]
        ],
        // A one-letter slip of the right word: no strike.
        slip: ["Deiter", "Precision, Cadet! Spell it properly."]
    }
};

// Order of the Crew Comms menu.
GAME_DATA.comms_order = ["junie", "jerry", "deiter"];

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.comms
 *  Letters and Backspace are NOT prevented, so they reach #input-trap and the
 *  screen reader echoes them as typed.
 * ========================================================================= */
KC.handlers.comms = {

    handleInput: function(e) {
        // ---- S4: Ghost-Key Filter (ABSOLUTE first gate) --------------------
        if (e.repeat) return;

        const m = KC.mission.comms;

        // Esc is handled by the engine's ACTIVE_TYPING killswitch.
        if (e.key === "Escape") return;

        // Results screen: Enter = Crew Comms menu, Up/Down review, Escape Hub.
        if (m.state === "COMPLETE") {
            e.preventDefault();
            if (e.key === "Enter") m.replayFromResults();
            else if (e.key === "ArrowDown") m._reviewResults(1);
            else if (e.key === "ArrowUp") m._reviewResults(-1);
            return;
        }

        if (m.state !== "LISTENING") {
            // A reaction line is playing: ignore keys.
            e.preventDefault();
            if (e.key === "Enter" && m.rulesSkip) { m.rulesSkip(); return; }   // v3.151.1
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
            return;
        }

        if (e.key === "Enter") {
            e.preventDefault();
            m._submit();
            return;
        }

        // v3.86.0 (Brian): the repeat keys from Typing Certification.
        // Shift Tab or Up Arrow repeat the question, like Space. Tab says
        // just the choices; Slash spells them (or, when a word is asked for,
        // spells what you have typed so far, so it never gives an answer away).
        if (e.key === " " || e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
            e.preventDefault();
            m._repeatQuestion();
            return;
        }
        if (e.key === "Tab") {
            e.preventDefault();
            m._sayChoices();
            return;
        }
        if (e.key === "/") {
            e.preventDefault();
            m._spellHelp();
            return;
        }

        if (e.key === "Backspace") {
            m._backspace();
            return;
        }

        // v3.150.0: the shouted word checks each letter, and refuses Caps Lock.
        if (m.isShout()) {
            const caps = (typeof e.getModifierState === "function") && e.getModifierState("CapsLock");
            if (e.key === "CapsLock") { m._shoutCaps(caps); return; }
            if (typeof e.key === "string" && /^[a-zA-Z]$/.test(e.key)) {
                if (caps) { e.preventDefault(); m._shoutCaps(true); return; }
                if (!m._shoutKey(e.key)) e.preventDefault();     // only right letters reach the field
                return;
            }
        }

        if (typeof e.key === "string" && e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
            m._typeChar(m.wantsCaps() ? e.key : e.key.toLowerCase());   // v3.149.0
            return;
        }
        if (m.wantsSymbols() && m._sym(e.key) && !e.ctrlKey && !e.metaKey) { m._typeChar(e.key); return; }   // v3.151.0
        if (typeof e.key === "string" && e.key.length === 1) e.preventDefault();
    },

    endMission: function() {
        KC.mission.comms.exitToHub();
    }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.comms
 * ========================================================================= */
KC.mission.comms = {
    id: "D01-COMMS",

    /* -------- runtime fields -------- */
    isActive:    false,
    state:       "IDLE",     // IDLE | SPEAKING | LISTENING | REACTING | COMPLETE | EXITING
    dictationId: null,
    timeouts:    [],
    idleTimer:   null,
    conv:        null,       // the conversation object
    nodeId:      null,
    node:        null,
    buffer:      "",
    misses:      0,          // misses on the current node
    slipped:     false,      // Deiter: a slip was already forgiven on this node
    strikes:     0,
    wrongIndex:  0,
    asked:       0,          // reply prompts reached
    firstTry:    0,
    totalMisses: 0,
    outcome:     null,       // "done" | "win" | "fail"

    IDLE_FIRST_MS:  12000,
    SFX_WAIT_MS:    1800,           // v3.146.0: a node's opening sound plays this long first
    IDLE_REPEAT_MS: 20000,

    /* ====================================================================
     *  Lifecycle
     * ==================================================================== */

    // v3.149.0: this talk's replies need their capital (Doctor Didja).
    wantsCaps: function() {
        return !!(this.conv && this.conv.caps === true);
    },

    init: function(config) {
        this.stop();                                         // S3
        const all = GAME_DATA.comms_conversations || {};
        const key = (config && typeof config.conversation === "string") ? config.conversation : "";
        this.conv = Object.prototype.hasOwnProperty.call(all, key) ? all[key] : null;
        this.isActive    = true;
        this.nodeId      = null;
        this.node        = null;
        this.buffer      = "";
        this.misses      = 0;
        this.slipped     = false;
        this.strikes     = 0;
        this.wrongIndex  = 0;
        this.asked       = 0;
        this.firstTry    = 0;
        this.totalMisses = 0;
        this.keys        = 0;                // v3.155.0: for the session log
        this.startTime   = Date.now();
        this.answered    = 0;
        this.rightNode   = null;
        this.caseSlips   = 0;
        this.symbolSlips = 0;
        this.shiftHeld   = { left: false, right: false };
        this.shoutZaps   = 0;
        this.outcome     = null;
        this.resultLines = null;
        this.opt         = (this.conv && this.conv.kind === "boss") ? KC.bossOptions.all(this.conv.id) : {};   // v3.151.1
        this.state       = "IDLE";
        this._renderStatusBar();
    },

    start: function() {
        if (!this.isActive) return;
        if (!this.conv) {
            this._say("Nobody answers on that channel. Returning to the Hub.");
            const t = setTimeout(() => this.exitToHub(), 1800);
            this.timeouts.push(t);
            return;
        }
        // v3.67.0: Deiter has his own music; the Snippy talk keeps the Incinerator's.
        if (KC.bgm && KC.bgm.switchToStyle) {
            const style = { deiter: "deiter", snippy: "incinerator", vger: "sequence", didja: "shift", orders: "spacebattle" }[this.conv.id] || "comms";
            KC.bgm.switchToStyle(style);
        }
        if (this.conv.zoo && KC.call) { KC.call._zoo(true); if (KC.call.zoo) KC.call.zoo.volume = 0.15; }   // v3.206.0: inside the Archive
        // v3.150.0: which Shift is held, for the shouted word.
        if (this.wantsCaps() && KC.mission.shift) KC.mission.shift._listenShift.call(this, true);
        // Return visit (Brian, 2026-12-07): a crew member already talked to
        // offers a quick reminder of their words instead of the whole talk.
        const rec = this._getRecord();
        const back = (typeof this.conv.returnStart === "string" && rec.talked[this.conv.id] === true);
        const first = back ? this.conv.returnStart : this.conv.start;
        // v3.151.1: Deiter's recording says three mistakes, so his harder
        // rules are read before he starts.
        const rules = this._hardRules();
        if (rules) {
            const tok = this._newToken();
            this._say(rules);
            this.rulesSkip = () => {                        // Enter, or when they have been read
                if (this.dictationId !== tok) return;        // S2
                this.rulesSkip = null;
                this._goNode(first);
            };
            this.timeouts.push(setTimeout(() => { if (this.rulesSkip) this.rulesSkip(); }, 1200 + rules.length * 65));
            return;
        }
        this._goNode(first);
    },

    /* --------------------------------------------------------------------
     *  v3.151.1 (Brian): Deiter's harder options, One strike and the timer.
     * -------------------------------------------------------------------- */
    CLOCK_WARN_MS: 3000,       // a tick each second for the last three

    maxStrikes: function() { return (this.opt && this.opt.strikes) ? this.opt.strikes.strikes : this.conv.strikes; },

    _hardRules: function() {
        const o = this.opt || {}, parts = [];
        if (o.strikes && o.strikes.strikes === 1) parts.push("One wrong answer ends it.");
        if (o.timer && o.timer.seconds) parts.push(`${o.timer.seconds} seconds for each answer, once he stops talking. Repeats don't stop the clock.`);
        return parts.length ? "Harder rules. " + parts.join(" ") + " Press Enter to begin." : "";
    },

    // Starts once the question has been heard; does nothing if it is running.
    _startClock: function() {
        if (this.clockTimer || !this.opt || !this.opt.timer || !this.opt.timer.seconds) return;
        if (!this.node || this.node.end === true || this.state !== "LISTENING") return;
        this.clockLeft = this.opt.timer.seconds * 1000;
        let last = Date.now(), ticks = Math.ceil(this.CLOCK_WARN_MS / 1000);
        this.clockTimer = setInterval(() => {
            const now = Date.now(), dt = Math.min(500, now - last);
            last = now;
            if (!KC.state || KC.state.status !== "ACTIVE_TYPING" || this.state !== "LISTENING") return;   // paused
            this.clockLeft -= dt;
            if (this.clockLeft <= 0) { this._stopClock(); this._onWrongBoss("", true); return; }
            if (this.clockLeft <= ticks * 1000) { ticks -= 1; if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait'); }
        }, 100);
    },

    _stopClock: function() {
        if (this.clockTimer) clearInterval(this.clockTimer);
        this.clockTimer = null;
    },

    stop: function() {
        this.state = "EXITING";
        this.dictationId = null;
        this.rulesSkip = null;
        if (this.conv && this.conv.zoo && KC.call) KC.call._zoo(false);
        this._stopClock();
        if (Array.isArray(this.timeouts)) this.timeouts.forEach(clearTimeout);
        this.timeouts = [];
        this._clearIdle();
        if (KC.mission.shift && KC.mission.shift._listenShift) KC.mission.shift._listenShift.call(this, false);
        this.isActive = false;
        this.buffer   = "";
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        this.state = "IDLE";
    },

    exitToHub: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();          // S6 step 1
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();    // S6 step 2
        if (KC.input && KC.input.flush)           KC.input.flush();              // S6 step 3
        if (KC.hub && KC.hub.enterHub)            KC.hub.enterHub();             // S6 step 4
    },

    endMission: function() {
        this.exitToHub();
    },

    replayFromResults: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro)       KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush)           KC.input.flush();
        // v3.65.0: a talk reached from another mission's setup goes back there.
        if (this.conv && this.conv.setup === "incinerator" && KC.hub && KC.hub.enterIncinSetup) { KC.hub.enterIncinSetup(true); return; }
        if (this.conv && this.conv.setup === "core" && KC.hub && KC.hub.enterCoreSetup) { KC.hub.enterCoreSetup(true); return; }
        if (this.conv && this.conv.setup === "virus" && KC.hub && KC.hub.enterVirusSetup) { KC.hub.enterVirusSetup(true); return; }
        if (this.conv && this.conv.setup === "advance" && KC.hub && KC.hub.enterAdvanceSetup) { KC.hub.enterAdvanceSetup(true); return; }
        if (this.conv && this.conv.setup === "safari" && KC.hub && KC.hub.enterSafariSetup) { KC.hub.enterSafariSetup(true, "exam"); return; }
        if (KC.hub && KC.hub.enterCommsSetup)     KC.hub.enterCommsSetup(true);
    },

    /* ====================================================================
     *  Nodes
     * ==================================================================== */

    _goNode: function(id) {
        const nodes = this.conv.nodes || {};
        if (!Object.prototype.hasOwnProperty.call(nodes, id)) {   // S1
            console.warn("Crew Comms: missing node", id);
            this._finish("done");
            return;
        }
        this.nodeId  = id;
        this.node    = nodes[id];
        this._stopClock();
        if (!this.sfxDone) this.buffer = "";   // v3.146.0: keep what was typed during a node's sound
        this.misses  = 0;
        this.slipped = false;
        this.nudged  = false;
        if (KC.input && KC.input.flush) KC.input.flush();

        const tok = this._newToken();
        this._render();

        // v3.146.0: a node may open with a sound (Fluffernaut's shriek). The
        // lines wait for it, so it never covers the screen reader.
        // Typing stays open while it plays.
        if (typeof this.node.sfx === "string" && !this.sfxDone && GAME_DATA.audio_bank && GAME_DATA.audio_bank[this.node.sfx] && KC.audio && KC.audio.playSFX) {
            this.state = "LISTENING";
            KC.audio.playSFX(this.node.sfx);
            const t = setTimeout(() => {
                if (this.dictationId !== tok) return;        // S2
                this.sfxDone = true;
                this._goNode(id);
            }, this.SFX_WAIT_MS);
            this.timeouts.push(t);
            return;
        }
        this.sfxDone = false;

        if (this.node.end === true) {
            this.state = "SPEAKING";
            this._playLines(this.node.lines, id, true, tok, () => {
                if (this.dictationId !== tok) return;        // S2
                const outcome = (this.node.outcome === "win" || this.node.outcome === "fail") ? this.node.outcome : "done";
                const t = setTimeout(() => {
                    if (this.dictationId !== tok) return;    // S2
                    this._finish(outcome);
                }, 600);
                this.timeouts.push(t);
            });
            return;
        }

        // A reply node: typing is armed at once, so a player who already
        // knows the word can type over the lines.
        this.asked += 1;
        this.state = "LISTENING";
        this._playLines(this.node.lines, id, true, tok, () => {
            if (this.dictationId !== tok) return;            // S2
            this._startClock();
            this._armIdle(this.IDLE_FIRST_MS);
        });
    },

    // Space: the question (last line) and the choices again.
    _repeatQuestion: function() {
        if (this.state !== "LISTENING" || !this.node) return;   // S1
        const tok = this._newToken();
        const lines = this.node.lines;
        const last = lines.length - 1;
        this._playLine(lines[last], this.nodeId, last, this._cue(), tok, () => {
            if (this.dictationId !== tok) return;            // S2
            this._startClock();
            this._armIdle(this.IDLE_FIRST_MS);
        });
    },

    // v3.86.0: Tab. The choices alone; a node that asks for one word has
    // none, so the question is repeated instead.
    _sayChoices: function() {
        if (this.state !== "LISTENING" || !this.node) return;   // S1
        if (!Array.isArray(this.node.choices)) { this._repeatQuestion(); return; }
        this._newToken();
        this._clearIdle();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        this._say(this._cue());
        this._armIdle(this.IDLE_FIRST_MS);
    },

    // v3.86.0: Slash. Spells the choices; on a one-word question it spells
    // what you have typed so far.
    _spellHelp: function() {
        if (this.state !== "LISTENING" || !this.node) return;   // S1
        this._newToken();
        this._clearIdle();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (Array.isArray(this.node.choices)) {
            this._say(this.node.choices.map(c => `${this.wantsSymbols() ? c.word.replace(/[^a-z]/gi, "") : c.word}, ${this._spell(c.word)}`).join(". ") + ".");
        } else if (this.isShout()) {
            this._say(this._shoutCue());
        } else if (this.buffer) {
            this._say(`You have typed ${this._spell(this.buffer)}.`);
        } else {
            this._say("Nothing typed yet.");
        }
        this._startClock();
        this._armIdle(this.IDLE_FIRST_MS);
    },

    // "Type route, or deiter." — read by the screen reader after the lines.
    _cue: function() {
        if (!this.node) return "";
        if (this.isShout()) return this._shoutCue();
        if (Array.isArray(this.node.choices)) {
            const words = this.node.choices.map(c => this._sayWord(c.word));
            return `Type ${words.slice(0, -1).join(", ")}, or ${words[words.length - 1]}.`;
        }
        if (typeof this.node.answer === "string" && this.conv.kind === "boss" && this.strikes > 0) {
            return `Strikes: ${this.strikes} of ${this.maxStrikes()}.`;
        }
        return "";
    },

    /* ====================================================================
     *  Typing
     * ==================================================================== */

    _typeChar: function(ch) {
        this._clearIdle();
        this.keys += 1;
        this.buffer += ch;
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('click');
        this._render();
        this._armIdle(this.IDLE_FIRST_MS);
        this._armEnterNudge();
    },

    // v3.65.4 (Brian): a player who types a whole reply word and waits is
    // told to press Enter, once per reply, after a short pause.
    ENTER_NUDGE_MS: 2500,

    _replyWords: function() {
        if (!this.node) return [];
        if (Array.isArray(this.node.choices)) return this.node.choices.map(c => c.word);
        return [this.node.answer].concat(Array.isArray(this.node.alt) ? this.node.alt : []);
    },

    _armEnterNudge: function() {
        if (this.nudgeTimer) clearTimeout(this.nudgeTimer);
        this.nudgeTimer = null;
        if (this.nudged || this._replyWords().indexOf(this.buffer) === -1) return;
        const tok = this.dictationId;
        const typed = this.buffer;
        this.nudgeTimer = setTimeout(() => {
            this.nudgeTimer = null;
            if (this.dictationId !== tok || this.state !== "LISTENING" || this.buffer !== typed) return;   // S2
            this.nudged = true;
            this._say(`Press Enter to send ${this._sayWord(typed)}.`);
        }, this.ENTER_NUDGE_MS);
        this.timeouts.push(this.nudgeTimer);
    },

    _backspace: function() {
        this._clearIdle();
        if (this.buffer.length) {
            this.buffer = this.buffer.slice(0, -1);
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('wait');
        }
        this._render();
        this._armIdle(this.IDLE_FIRST_MS);
    },

    _submit: function() {
        this._clearIdle();
        const typed = this.wantsCaps() ? this.buffer.trim() : this.buffer.trim().toLowerCase();
        if (typed === "") {
            this._say("Type your reply first, then press Enter. Space repeats the question.");
            this._armIdle(this.IDLE_FIRST_MS);
            return;
        }

        // v3.150.0: part of the shouted word is kept, and the next letter said.
        if (this.isShout() && typed !== this.node.answer) {
            this._say(this._shoutCue());
            this._armIdle(this.IDLE_FIRST_MS);
            return;
        }

        if (!this.isShout()) KC.track.word(typed, this._replyWords(), this.wantsCaps());   // v3.224.0

        // v3.149.0: the right word without its capital is not a miss.
        if (this.wantsCaps()) {
            const words = this._replyWords();
            const near = words.find(w => w.toLowerCase() === typed.toLowerCase());
            if (near && words.indexOf(typed) === -1) { this._onWrongCase(typed, near); return; }
        }

        // v3.151.0: the right word with its symbol missing or wrong.
        if (this.wantsSymbols()) {
            const words = this._replyWords();
            const bare = (w) => w.replace(/[^a-z]/gi, "");
            const near = words.find(w => bare(w) === bare(typed));
            if (near && words.indexOf(typed) === -1) { this._onWrongSymbol(near); return; }
        }

        // Choice node: any listed word moves on.
        if (Array.isArray(this.node.choices)) {
            const pick = this.node.choices.find(c => c.word === typed);
            if (pick) { this._onRight(pick.next); return; }
            this._onWrongChoice(typed);
            return;
        }

        // Answer node.
        const ok = [this.node.answer].concat(Array.isArray(this.node.alt) ? this.node.alt : []);
        if (ok.indexOf(typed) !== -1) { this._onRight(this.node.next); return; }
        if (this.conv.kind === "boss") this._onWrongBoss(typed);
        else this._onWrongTalk(typed);
    },

    _onRight: function(next) {
        const tok = this._newToken();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.audio && KC.audio.playSound) KC.audio.playSound('success');
        if (this.misses === 0) this.firstTry += 1;
        this.answered += 1;
        this.rightNode = this.nodeId;
        this.buffer = "";
        if (KC.input && KC.input.flush) KC.input.flush();
        this.state = "REACTING";
        this._render();

        const right = Array.isArray(this.node.right) ? this.node.right : [];
        const go = () => {
            if (this.dictationId !== tok) return;            // S2
            const t = setTimeout(() => {
                if (this.dictationId !== tok) return;        // S2
                this._goNode(next);
            }, 500);
            this.timeouts.push(t);
        };
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (right.length) this._playLines(right, this.nodeId + "_right", false, tok, go);
            else go();
        }, 400);
        this.timeouts.push(t);
    },

    _knock: function() {
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        const wrongKey = GAME_DATA.archive_letterFeedback && GAME_DATA.archive_letterFeedback.wrong;
        if (wrongKey && KC.audio && KC.audio.playSFX) KC.audio.playSFX(wrongKey);
        else if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
    },

    _spell: function(word) {
        if (this.wantsCaps()) return word.split("").map(ch => /[A-Z]/.test(ch) ? `cap ${ch}` : ch.toUpperCase()).join(", ");
        if (this.wantsSymbols()) return word.toUpperCase().split("").map(ch => { const s = this._sym(ch); return s ? s.name : ch; }).join(", ");
        return word.toUpperCase().split("").join(" ");
    },

    // v3.149.0: "cap Hello" where the capital matters.
    _sayWord: function(word) {
        if (this.wantsSymbols()) return this._saySymbols(word);   // v3.151.0
        return (this.wantsCaps() && /^[A-Z]/.test(word)) ? `cap ${word}` : word;
    },

    /* --------------------------------------------------------------------
     *  v3.150.0 (Brian): the shouted word. All capitals, each with the Shift
     *  on the other hand, and no Caps Lock. A wrong key is never typed; the
     *  player hears what to press instead.
     * -------------------------------------------------------------------- */
    SHOUT_ZAP_MAX: 3,          // after this many zaps on one letter, it is let through

    isShout: function() { return !!(this.node && this.node.shout === true); },

    _shoutPart: function(ch) { return `${ch}, ${KC.mission.shift.shiftFor(ch)}`; },

    // Before typing: every letter and its Shift. Part way: the next letter.
    _shoutCue: function() {
        const word = this.node.answer, n = this.buffer.length;
        if (n >= word.length) return `${word} is all there. Press Enter.`;
        if (n === 0) return word.split("").map(ch => this._shoutPart(ch)).join(". ") + ".";
        return `You have typed ${this.buffer.split("").join(", ")}. Next, capital ${this._shoutPart(word[n])}.`;
    },

    _shoutSlip: function(text, quiet) {
        this._newToken();
        this._clearIdle();
        if (!quiet) this._knock();
        else if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        this.misses += 1;
        this.totalMisses += 1;
        this._say(text);
        this._armIdle(this.IDLE_FIRST_MS);
    },

    _shoutCaps: function(on) {
        this._newToken();
        this._clearIdle();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (on) {
            const tok = this.dictationId;
            this._playLine(this.conv.capsLock, "caps", 0, "Caps Lock is on. Turn it off, and hold Shift for each letter.", tok, () => {
                if (this.dictationId === tok) this._armIdle(this.IDLE_FIRST_MS);   // S2
            });
            return;
        } else {
            const ch = this.node.answer[this.buffer.length];
            this._say(ch ? `Caps Lock is off. Next, capital ${this._shoutPart(ch)}.` : `Caps Lock is off. ${this._shoutCue()}`);
        }
        this._armIdle(this.IDLE_FIRST_MS);
    },

    // True when the letter is right and may be typed.
    _shoutKey: function(ch) {
        const shift = KC.mission.shift;
        const want = this.node.answer[this.buffer.length];
        if (!want) { this._say(this._shoutCue()); return false; }
        if (ch !== want) KC.track.miss(want, ch);            // v3.224.0
        if (ch === want.toLowerCase()) {
            this._shoutSlip(`That was a small ${want}. Louder! Hold ${shift.shiftFor(want)}, and type ${want}.`);
            return false;
        }
        if (ch !== want) {
            this._shoutSlip(`You typed ${ch.toUpperCase()}. Next, capital ${this._shoutPart(want)}.`);
            return false;
        }
        // The Shift on the same hand: a zap and another go. Follows Shift
        // Change's Shift Shocks setting, and never traps a player.
        const shocks = !(KC.hub && KC.hub.scSettings) || KC.hub.scSettings().shocks !== false;
        if (shocks && shift._handOk.call({ shiftFor: shift.shiftFor, shiftHeld: this.shiftHeld }, want) === false && this.shoutZaps < this.SHOUT_ZAP_MAX) {
            this.shoutZaps += 1;
            this._shoutSlip(`Clear! Zap! Other hand. Hold ${shift.shiftFor(want)}, and type ${want} again.`, true);
            shift._sfx(Math.random() < 0.5 ? "sc_zap1" : "sc_zap2", 0.25);
            return false;
        }
        this.shoutZaps = 0;
        KC.track.hit(want);
        this._newToken();                                    // a letter typed over the lines
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        this._typeChar(ch);
        return true;
    },

    /* --------------------------------------------------------------------
     *  v3.151.0: replies with punctuation (Snippy's battle orders).
     * -------------------------------------------------------------------- */
    wantsSymbols: function() { return !!(this.conv && this.conv.symbols === true); },

    _sym: function(ch) { return (GAME_DATA.intercept && GAME_DATA.intercept.symbols[ch]) || null; },

    // "ready!" -> "ready, exclamation point": screen readers skip symbols.
    _saySymbols: function(word) {
        return word.replace(/[^a-z]+/gi, m => ", " + m.split("").map(c => { const s = this._sym(c); return s ? s.name : c; }).join(", ")).replace(/^, /, "");
    },

    // Right word, symbol missing or wrong: not a miss.
    _onWrongSymbol: function(word) {
        const tok = this._newToken();
        this._knock();
        this.buffer = "";
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();
        const n = this.symbolSlips % this.conv.unpunctuated.length;
        this.symbolSlips += 1;
        const letters = word.replace(/[^a-z]/gi, ""), ch = word.replace(/[a-z]/gi, "");
        const s = this._sym(ch);
        const hint = s ? `Type ${letters ? letters + ", then " : ""}${s.name}, ${s.place}. Then press Enter.` : `Type just ${letters}, then press Enter.`;
        this._playLine(this.conv.unpunctuated[n], "unpunctuated", n, hint, tok, () => {
            if (this.dictationId !== tok) return;            // S2
            this._armIdle(this.IDLE_FIRST_MS);
        });
    },

    // v3.149.0: right word, wrong case. Didja complains, then which Shift.
    _onWrongCase: function(typed, word) {
        const tok = this._newToken();
        this._knock();
        this.buffer = "";
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();
        const shout = typed.length > 1 && typed === typed.toUpperCase();
        const n = this.caseSlips;
        this.caseSlips += 1;
        const small = this.conv.small;
        const hint = `Type ${this._sayWord(word)}. Hold ${KC.mission.shift.shiftFor(word[0])} for the ${word[0]}.`;
        const done = () => {
            if (this.dictationId !== tok) return;            // S2
            this._armIdle(this.IDLE_FIRST_MS);
        };
        if (shout) this._playLine(this.conv.shout, "shout", 0, hint, tok, done);
        else this._playLine(small[n % small.length], "small", n % small.length, hint, tok, done);
    },

    // Choice node miss: the choices again; from the 2nd miss, spelled.
    _onWrongChoice: function(typed) {
        this._newToken();
        this._knock();
        this.misses += 1;
        this.totalMisses += 1;
        this.buffer = "";
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();
        let msg = `You typed ${this.wantsSymbols() ? this._sayWord(typed) : typed}. ${this._cue()}`;
        if (this.misses >= 2) {
            msg = `You typed ${this.wantsSymbols() ? this._sayWord(typed) : typed}. Choose one: ` + this.node.choices.map(c => `${this._sayWord(c.word)}, spelled ${this._spell(c.word)}`).join(". Or ") + ".";
        }
        this._say(msg);
        this._armIdle(this.IDLE_FIRST_MS);
    },

    // Crew talk miss: 1 = question again, 2 = first letter, 3 = spelled.
    _onWrongTalk: function(typed) {
        const tok = this._newToken();
        this._knock();
        this.misses += 1;
        this.totalMisses += 1;
        const word = this.node.answer;
        this.buffer = "";
        if (KC.input && KC.input.flush) KC.input.flush();
        this._render();

        // v3.151.0: a first letter is no help with a symbol, so spell it.
        if (this.wantsSymbols() && this.misses > 1) {
            this._say(`You typed ${this._sayWord(typed)}. The answer is ${this._spell(word)}. Type it, then press Enter.`);
            this._armIdle(this.IDLE_FIRST_MS);
            return;
        }
        if (this.wantsSymbols()) typed = this._sayWord(typed);

        if (this.misses === 1) {
            this._say(`You typed ${typed}. Try again.`);
            const t = setTimeout(() => {
                if (this.dictationId !== tok) return;        // S2
                if (this.state !== "LISTENING" || this.buffer !== "") return;
                this._repeatQuestion();
            }, 1400 + typed.length * 80);
            this.timeouts.push(t);
            return;
        }
        if (this.misses === 2) {
            this._say(`You typed ${typed}. The word starts with ${this.wantsCaps() ? "cap " : ""}${word[0].toUpperCase()}, and has ${word.length} letters.`);
        } else {
            this._say(`You typed ${typed}. The word is ${word}, spelled ${this._spell(word)}. Type ${word} and press Enter.`);
        }
        this._armIdle(this.IDLE_FIRST_MS);
    },

    // Deiter: a one-letter slip is forgiven once per question; otherwise a
    // strike, a retort, and the question again. The last strike (3, or 1) ends it.
    // `late`: the answer timer ran out (v3.151.1).
    _onWrongBoss: function(typed, late) {
        this._stopClock();
        const tok = this._newToken();
        this._knock();
        this.buffer = "";
        if (KC.input && KC.input.flush) KC.input.flush();

        if (!late && !this.slipped && this._oneOff(typed, this.node.answer)) {
            this.slipped = true;
            this.state = "REACTING";
            this._render();
            this._say(`You typed ${typed}.`);
            const t = setTimeout(() => {
                if (this.dictationId !== tok) return;        // S2
                this._playLines([this.conv.slip], "slip", false, tok, () => {
                    if (this.dictationId !== tok) return;    // S2
                    this.state = "LISTENING";
                    this._render();
                    this._repeatQuestion();
                });
            }, 1200);
            this.timeouts.push(t);
            return;
        }

        this.misses += 1;
        this.totalMisses += 1;
        this.strikes += 1;
        this.state = "REACTING";
        this._render();
        const max = this.maxStrikes();
        this._say(`${late ? "Time is up." : `You typed ${typed}.`} ${max === 1 ? "One strike, and you are out." : `Strike ${this.strikes} of ${max}.`}`);

        const wrongs = Array.isArray(this.conv.wrong) ? this.conv.wrong : [];
        const line = wrongs.length ? wrongs[this.wrongIndex % wrongs.length] : null;
        const lineNo = this.wrongIndex % Math.max(1, wrongs.length);
        this.wrongIndex += 1;

        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            if (this.strikes >= max) {
                // His "three mistakes" line only fits the normal rule.
                if (max === 1 && line) this._playLines([line], "wrong" + (lineNo + 1), false, tok, () => { if (this.dictationId === tok) this._finish("fail"); });
                else this._goNode("fail");
                return;
            }
            const back = () => {
                if (this.dictationId !== tok) return;        // S2
                this.state = "LISTENING";
                this._render();
                this._repeatQuestion();
            };
            if (line) this._playLines([line], "wrong" + (lineNo + 1), false, tok, back);
            else back();
        }, 1300 + typed.length * 60);
        this.timeouts.push(t);
    },

    // True when a and b differ by one letter (added, dropped or changed).
    _oneOff: function(a, b) {
        if (a === b) return false;
        const la = a.length, lb = b.length;
        if (Math.abs(la - lb) > 1) return false;
        let i = 0, j = 0, edits = 0;
        while (i < la && j < lb) {
            if (a[i] === b[j]) { i++; j++; continue; }
            edits += 1;
            if (edits > 1) return false;
            if (la > lb) i++;
            else if (lb > la) j++;
            else { i++; j++; }
        }
        edits += (la - i) + (lb - j);
        return edits === 1;
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */

    _finish: function(outcome) {
        this._newToken();
        this._clearIdle();
        this._stopClock();
        if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
        this.state = "COMPLETE";
        this.outcome = outcome;
        const firstTime = this._isFirstFinish(outcome);
        const blocks = this._payReward(outcome, firstTime);
        const hard = KC.bossOptions.pay(this.opt);           // v3.151.1
        this._record(outcome);
        if (outcome === "win" && this.conv.kind === "boss" && KC.hub && KC.hub.showVictory) KC.hub.showVictory("deiter");   // v3.145.0

        const who = this.conv.name;
        const replies = `${this.firstTry} of ${this.asked} replies on the first try`;
        let summary;
        if (this.conv.kind === "boss") {
            if (outcome === "win") {
                this.resultLines = [
                    "Deiter's Deductions: passed",
                    `Strikes: ${this.strikes} of ${this.maxStrikes()}`,
                    `First try: ${this.firstTry} of ${this.asked}`,
                    "Security Badge: earned",
                    `Earned ${blocks} store vouchers${hard.tail}${KC.economy.voucherNote()}`
                ];
                summary = `You passed Deiter's Deductions with ${this.strikes} of ${this.maxStrikes()} strikes. You earned the Security Badge and ${blocks} store vouchers${hard.tail}.`;
            } else {
                this.resultLines = [
                    "Deiter's Deductions: thrown out",
                    `Questions passed: ${Math.max(0, this.asked - 1)}`,
                    `Strikes: ${this.strikes} of ${this.maxStrikes()}`
                ];
                const passed = Math.max(0, this.asked - 1);
                summary = `Deiter threw you out after ${passed} ${passed === 1 ? "question" : "questions"}. Talk to Junie and Jerry again if you need the answers.`;
            }
        } else {
            let learned = Array.isArray(this.conv.learns) ? this.conv.learns : [];
            const symbolTalk = this.wantsSymbols();
            if (symbolTalk) learned = learned.map(w => this._sayWord(w));   // v3.151.0
            if (this.node && this.node.reminder === true) {
                this.resultLines = [
                    `Reminder from ${who}`,
                    `Words: ${learned.join(", ")}`
                ];
                this.resultLines.push(KC.RESULTS_EXIT_LINE);   // v3.94.0: the last review line is the exit instruction
                this.resultIndex = 0;
                this._renderResults();
                this._say(`${who}'s words: ${learned.map(w => symbolTalk ? w : `${w}, spelled ${this._spell(w)}`).join(". ")}. ${this._exitText()}`);
                return;
            }
            this.resultLines = [
                `Talked with ${who}`,
                `First try: ${this.firstTry} of ${this.asked}`,
                `Misses: ${this.totalMisses}`,
                `${symbolTalk ? "Orders sent" : "Words learned"}: ${learned.join(symbolTalk ? "; " : ", ")}`,
                blocks ? `Earned ${blocks} Data Blocks` : "No Data Blocks, talks pay the first time only"
            ];
            summary = `Conversation with ${who} complete, with ${replies}. ${symbolTalk ? "Orders sent" : "Words learned"}: ${learned.join(symbolTalk ? ". " : ", ")}. ${blocks ? `You earned ${blocks} Data Blocks` : "Talks pay the first time only"}.`;
        }
        this.resultLines.push(KC.RESULTS_EXIT_LINE);   // v3.94.0: the last review line is the exit instruction
        this.resultIndex = 0;
        this._renderResults();
        this._say(`${summary} ${this._exitText()}`);
    },

    // v3.149.1 (Brian): Enter never replays the talk, so say where it goes.
    _exitText: function() {
        const places = { incinerator: "The Incinerator setup screen", core: "The Core setup screen", virus: "The Virus setup screen", advance: "The Advance Guard setup screen", safari: "the Shortcut Safari setup screen" };
        const place = places[this.conv.setup] || "the Crew Comms setup screen";
        return `Press Enter to go back to ${place}, Escape to return to the Hub, or Down Arrow to review the report.`;
    },

    _renderResults: function() {
        if (!KC.els || !KC.els.displayText || !this.resultLines) return;
        const body = this.resultLines.map((l, i) => (i === this.resultIndex ? "> " : "  ") + (l === KC.RESULTS_EXIT_LINE ? l : l.toUpperCase())).join("\n");
        KC.els.displayText.textContent = `${body}\n\n[Up/Down: Review Report]`;
    },

    _reviewResults: function(dir) {
        if (!this.resultLines) return;
        const n = this.resultLines.length;
        this.resultIndex = Math.max(0, Math.min(n - 1, this.resultIndex + dir));
        this._renderResults();
        this._say(`${this.resultLines[this.resultIndex]}, ${this.resultIndex + 1} of ${n}`);
    },

    _isFirstFinish: function(outcome) {
        const rec = this._getRecord();
        if (this.conv.kind === "boss") return outcome === "win" && rec.badge !== true;
        return rec.talked[this.conv.id] !== true;
    },

    // v3.120.0: one payout rule (KC.economy). A talk or a boss win counts as
    // finished; losing to the boss pays nothing. First time counts as a first clear.
    _payReward: function(outcome, firstTime) {
        const boss = this.conv.kind === "boss";
        const finished = boss ? outcome === "win" : true;
        const acc = this.asked ? (100 * this.firstTry / this.asked) : undefined;
        const hard = KC.bossOptions.pay(this.opt);           // v3.151.1
        const pay = KC.economy.pay({
            id: this.conv.record || this.id, name: `Crew Comms: ${this.conv.name}`, level: [this.conv.id].concat(hard.names).join(" + "), bonus: hard.extra, bonusLabel: hard.text,
            accuracy: acc, keys: 0, typed: this.keys, durationMs: Date.now() - this.startTime, result: finished ? (boss ? "cleared" : "finished") : "failed",
            firstClear: finished && firstTime
        });
        this.payLine = pay.line;
        return boss ? pay.vouchers : pay.blocks;
    },

    // v3.65.0: a conversation may keep its record under another mission's id.
    _recordId: function() {
        return (this.conv && typeof this.conv.record === "string") ? this.conv.record : this.id;
    },

    _getRecord: function() {
        const p = KC.state && KC.state.profile;
        const recs = (p && p.mission_records) ? p.mission_records : {};
        const rec = recs[this._recordId()] || {};
        return {
            talked:      rec.talked || {},
            badge:       rec.badge === true,
            boss_tries:  rec.boss_tries || 0,
            boss_wins:   rec.boss_wins || 0
        };
    },

    // v3.155.0: a boss run the player escaped from is an attempt too.
    countTry: function() {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        const id = this._recordId();
        p.mission_records = p.mission_records || {};
        p.mission_records[id] = Object.assign({}, p.mission_records[id], { boss_tries: this._getRecord().boss_tries + 1 });
    },

    // mission_records["D01-COMMS"] = { talked: {junie, jerry}, badge,
    // boss_tries, boss_wins }. Saving also commits the Data Blocks.
    _record: function(outcome) {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        let rec = this._getRecord();
        if (this.conv.kind === "boss") {
            rec.boss_tries += 1;
            if (outcome === "win") { rec.boss_wins += 1; rec.badge = true; }
        } else {
            rec.talked[this.conv.id] = true;
            rec = { talked: rec.talked };              // a talk writes only `talked`
        }
        // Merge, so other fields in a shared record are kept.
        const recId = this._recordId();
        p.mission_records[recId] = Object.assign({}, p.mission_records[recId] || {}, rec);
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    /* ====================================================================
     *  Helpers
     * ==================================================================== */

    // Visual only. Low-vision players see the lines and the reply box.
    _render: function() {
        if (!KC.els || !KC.els.displayText || !this.node) return;
        const said = this.node.lines.map(l => `${l[0].toUpperCase()}: ${l[1]}`).join("\n\n");
        let foot = "";
        if (this.node.end === true) foot = "";
        else if (Array.isArray(this.node.choices)) foot = `CHOICES: ${this.node.choices.map(c => this.wantsCaps() ? c.word : c.word.toUpperCase()).join(" / ")}`;
        else if (this.isShout()) foot = `SHOUT: ${this.node.answer}   ${this.node.answer.split("").map(ch => this._shoutPart(ch).replace(",", ":")).join("   ")}\nNO CAPS LOCK`;
        else foot = this.wantsSymbols() ? "REPLY, WITH ITS PUNCTUATION" : "REPLY WITH ONE WORD";
        const strikes = (this.conv.kind === "boss") ? `   STRIKES ${this.strikes}/${this.maxStrikes()}` : "";
        const box = (this.node.end === true) ? "" : `\n\n${foot}${strikes}\n> ${this.buffer}_\n\n[Type a word, Enter to send, Space or Up Arrow to repeat the question, Tab for the choices, Slash to spell, Esc to leave]`;
        KC.els.displayText.textContent = `CREW COMMS — ${this.conv.name.toUpperCase()}\n\n${said}${box}`;
    },

    _renderStatusBar: function() {
        if (!KC.els || !KC.els.statusBar) return;
        KC.els.statusBar.textContent = this.conv ? `Crew Comms — ${this.conv.name}` : "Crew Comms";
    },

    _say: function(text) {
        const lr = KC.els && KC.els.liveRegion;
        if (!KC.core || !KC.core.announce) return;
        if (lr && lr.innerText === text) {
            lr.innerText = "";
            setTimeout(() => KC.core.announce(text), 80);
            return;
        }
        KC.core.announce(text);
    },

    _newToken: function() {
        const tok = (Date.now() << 0) ^ Math.floor(Math.random() * 0xffff);
        this.dictationId = tok;
        return tok;
    },

    _clearIdle: function() {
        if (this.idleTimer) clearTimeout(this.idleTimer);
        this.idleTimer = null;
    },

    // A quiet player hears the question and choices again.
    _armIdle: function(ms) {
        this._clearIdle();
        if (!this.isActive || this.state !== "LISTENING") return;    // S1
        this.idleTimer = setTimeout(() => {
            this.idleTimer = null;
            if (!this.isActive || this.state !== "LISTENING") return;  // S1
            if (this.buffer !== "") { this._armIdle(this.IDLE_REPEAT_MS); return; }
            const tok = this._newToken();
            const lines = this.node.lines;
            const last = lines.length - 1;
            this._playLine(lines[last], this.nodeId, last, this._cue(), tok, () => {
                if (this.dictationId !== tok) return;        // S2
                this._armIdle(this.IDLE_REPEAT_MS);
            });
        }, ms);
        this.timeouts.push(this.idleTimer);
    },

    _clipKey: function(nodeId, idx) {
        return `cc_${this.conv.id}_${nodeId}_${idx + 1}`;
    },

    _hasClip: function(key) {
        return !!(GAME_DATA.audio_bank && GAME_DATA.audio_bank[key]);
    },

    // Plays a node's lines. With every clip present they play in turn and the
    // cue is read after; otherwise the screen reader reads them all, plus the
    // cue, as one announcement (so nothing cuts anything off).
    _playLines: function(lines, nodeId, withCue, tok, done) {
        const cb = (typeof done === "function") ? done : function () {};
        const cue = withCue ? this._cue() : "";
        const keys = lines.map((l, i) => this._clipKey(nodeId, i));
        const allClips = keys.length > 0 && keys.every(k => this._hasClip(k));
        if (!allClips) {
            // The speaker's name is read only when the speaker changes.
            const text = lines.map((l, i) => (i > 0 && lines[i - 1][0] === l[0]) ? l[1] : `${l[0]}: ${l[1]}`).join(" ") + (cue ? " " + cue : "");
            this._say(text);
            const t = setTimeout(() => {
                if (this.dictationId !== tok) return;        // S2
                cb();
            }, 1200 + text.length * 55);
            this.timeouts.push(t);
            return;
        }
        let i = 0;
        const next = () => {
            if (this.dictationId !== tok) return;            // S2
            if (i >= keys.length) {
                if (cue) this._say(cue);
                cb();
                return;
            }
            const k = keys[i];
            const l = lines[i];
            i += 1;
            KC.audio.playAudio(k, `${l[0]}: ${l[1]}`, () => {
                if (this.dictationId !== tok) return;        // S2
                if (!l[2]) { next(); return; }
                this.timeouts.push(setTimeout(next, l[2]));
            });
        };
        next();
    },

    // One line (Space and idle repeats), then the cue.
    _playLine: function(line, nodeId, idx, cue, tok, done) {
        const cb = (typeof done === "function") ? done : function () {};
        const key = this._clipKey(nodeId, idx);
        if (this._hasClip(key) && KC.audio && KC.audio.playAudio) {
            KC.audio.playAudio(key, `${line[0]}: ${line[1]}`, () => {
                if (this.dictationId !== tok) return;        // S2
                if (cue) this._say(cue);
                cb();
            });
            return;
        }
        const text = `${line[0]}: ${line[1]}` + (cue ? " " + cue : "");
        this._say(text);
        const t = setTimeout(() => {
            if (this.dictationId !== tok) return;            // S2
            cb();
        }, 1200 + text.length * 55);
        this.timeouts.push(t);
    },

    // Console check: reply words must use only the deck's keys, and every
    // `next` must name a node.
    _checkScripts: function() {
        const all = GAME_DATA.comms_conversations || {};
        const problems = [];
        Object.keys(all).forEach(cid => {
            const c = all[cid];
            const keys = (GAME_DATA.comms_deckKeys || {})[c.deck] || "";
            const okWord = (w) => typeof w === "string" && w.length > 0 && w.split("").every(ch => keys.indexOf(ch) !== -1);
            Object.keys(c.nodes).forEach(nid => {
                const n = c.nodes[nid];
                const words = [];
                const nexts = [];
                if (Array.isArray(n.choices)) n.choices.forEach(ch => { words.push(ch.word); nexts.push(ch.next); });
                if (typeof n.answer === "string") { words.push(n.answer); nexts.push(n.next); }
                if (Array.isArray(n.alt)) n.alt.forEach(w => words.push(w));
                words.forEach(w => { if (!okWord(w)) problems.push(`${cid}.${nid}: "${w}" uses keys not on deck ${c.deck}`); });
                nexts.forEach(x => { if (!Object.prototype.hasOwnProperty.call(c.nodes, x)) problems.push(`${cid}.${nid}: next "${x}" is missing`); });
                if (n.end !== true && words.length === 0) problems.push(`${cid}.${nid}: no reply and not an end`);
            });
        });
        if (problems.length) console.warn("Crew Comms script problems:\n" + problems.join("\n"));
        return problems;
    }
};

KC.mission.comms._checkScripts();
