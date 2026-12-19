# The Final Exam: Bridge Deck boss plan (draft 1)

**Status: approved by Brian 2026-12-19 and built in v3.158.0 (screen reader lines only). Recording, the credits and the Earth Archive teaser wait for his test. Credits names are still open.**

Changed while building:
- Stage 2 has one ship at a time, straight ahead, with no left, centre and right. Brian found two drones at once confusing in Interception (v3.157.0).
- The typing test gate counts only a real pass: 25 words per minute at 85 percent on Level 2 or 3, whatever targets were set.
- The final numbers are in `GAME_DATA.final_stages`; check them with `node tools/final_sim.js`.

Planning only. Nothing in the game changes from this file until Brian approves it.

Written 19 December 2026 from the story outline (v4.2), the deck plan (v1.10), the Bridge ride script, the boss unlock plan, the typing test and the five finished bosses. Lines marked "decided" are Brian's earlier decisions. Everything else is a suggestion.

## 1. The fight in one paragraph

You pass the typing test, and the whole Chrome Armada attacks. It has one last offer, its "final suggestion": switch off the crew for good. It starts switching the ship off one deck at a time, from the bottom up. Only the Captain's Chair can command every deck at once, so you sit in it, laminated DO NOT SIT sign and all. You win the decks back one by one with the keys you learned on each, hold off the fleet, and then type the crew's answer. Win, and you are Keyboard Commander.

## 2. What is already decided

- It is played from the Captain's Chair, in spite of the sign, because it is an emergency.
- Waves test every key learned so far and borrow earlier missions' styles.
- The Armada makes its own "final suggestion", and this fight ends the Armada's story.
- Commander Keyboard stands beside the chair and calls out what is coming.
- The gate is the typing test, with no bribe. Losing never means taking the test again.
- Winning gives the title Keyboard Commander. Credits follow, then a teaser about the Earth Archive.
- The DO NOT SIT sign stays on the chair until the end of Shortcut Safari.

## 3. The meter: Shutdown

- It rises on its own. Right keys bring it down; misses and slow answers push it up.
- **You hear it as light switches clicking off.** Slow, soft clicks are good. Faster clicks are bad. They stay quiet under speech, and no other boss uses clicks.
- Snippy warns at 75 percent.
- **At 100 percent the crew goes silent.** Commander Keyboard is the only one left: "They can't switch me off. I'm not a smart device." He tries the one cure he has heard about for years, and reboots them. Doctor Didja: "It worked! It finally worked!" Then you carry on from the restart point in each stage below.

## 4. The three stages

### Stage 1: Deck by Deck

Five short waves, one for each deck, in the order the player climbed the ship. Each uses that deck's keys and one of its games.

| Wave | Keys | Style borrowed from | What you type |
|---|---|---|---|
| Garbage Deck | Home row | System Override | 8 called letters, each against the clock |
| Crew Quarters Deck | Top row | Data Dump | 8 letters that queue up; type the one at the front |
| Engineering Deck | Bottom row and numbers | The Core | 5 bottom row keys, then one six-digit code |
| Medbay Deck | Shift | Shift Change | 4 patients' names with their capitals |
| Tactical Deck | Symbols | Interception | 6 called symbols |

- When a deck comes back, somebody from that deck says one short line, and its lights click on.
- **Restart point:** only the deck you were on. Decks you have won stay won.

### Stage 2: The Whole Fleet

- Ships fly in from the left, centre and right, as in Interception, with at most two in the sky. You choose which to hit first.
- 18 ships. Each carries one key of any kind: a letter, a capital, a number or a symbol.
- **What is new:** each lane protects one crew member: Deiter on the left, Snippy in the centre, Jerry on the right. If a ship gets through, the meter jumps and that person is cut off mid-sentence.
- Commander Keyboard warns you about what is next: "Numbers, Cadet. Lots of them."
- Two ships in the sky never need the same key, and never the capital and small form of one letter.
- **Restart point:** the start of Stage 2.

### Stage 3: The Final Suggestion (the signature stage)

The Armada suggests switching off the crew one at a time, with a reason for each. You type the crew's answer as a whole line, the same skill the typing test just proved.

| The Armada's reason | You type |
|---|---|
| Your navigator laminates too much. | Lamination is not a crime. |
| Your morale officer is too loud. | Jazz hands are vital! |
| Your head of security suspects everyone. | Deiter suspects you, too. |
| Your science officer keeps a screaming pet. | Be quiet near the fluffball. |
| Your doctor has only one idea. | Have you tried rebooting? |
| Your archivist lives with animals. | Belle knows an ox from a fox. |
| Your ship thinks it is a warship. | Snippy is a tactical vessel! |
| Your instructor is too cheerful. | Amelia taught me to type. |
| Your typist is fifty years out of date. | He gave this ship 50 years. |

- These nine lines use every letter of the alphabet, plus capitals, numbers and punctuation.
- Snippy goes quiet when somebody finally calls her a tactical vessel.
- **Restart point:** the line you were on.

**Then the last answer.** The meter holds still, as in the other bosses' endings.

1. The Armada: "This is our final suggestion. Switch off the crew. Please type Yes."
2. You type **No.** with a capital and a period. If you type Yes, Snippy shrieks and asks again.
3. Snippy needs it signed with the ship's name. Commander Keyboard reaches for his keyboard, then puts it down: "No. This one's yours."
4. You type **The Final Suggestion**
5. Nothing happens. Commander Keyboard: "You have to press Enter, Cadet. Fifty years, and they always forget Enter." You press Enter, and the fleet switches itself off.

In the Advance Guard fight he typed beside you. Here he chooses not to. That is the handover.

### Length and tuning

- About 8 minutes with no restarts. The other bosses take about 5.
- Simulated before the test, like the others. Target: somebody who has only just passed at 25 words per minute and 85 percent loses a stage once or twice and can still win.
- Whole lines are timed at an easier pace than the typing test, because the player also has to listen.

## 5. Key rules

- **The clock waits for the words.** Time never runs on a target until it has been said.
- **Wrong key:** a miss. You hear where the right key is, the fight waits, and you try that key again. No Backspace is needed.
- **Either Shift is fine.** The number row and the numpad both count.
- **Symbols, capitals and punctuation are said in words,** because many screen readers skip them.
- **The rarest symbols are left out,** as in the Advance Guard fight: caret, back tick, tilde, vertical bar, backslash and the curly braces.
- **Caps Lock:** the fight pauses and asks for it to be turned off.
- **Space, Up Arrow or Shift Tab repeats** in Stages 1 and 2. In Stage 3 Space is a real key, so only Up Arrow and Shift Tab repeat.
- **Tab** says where the next key is. In Stage 3 it says the rest of the line.
- **Slash** spells the current word in Stage 3 only, as in the typing test. It can be a target in the other stages.
- The music shortcuts are off during the fight.
- **Escape** goes to the setup screen and saves an unfinished run.

## 6. Before the fight: taking the chair

The typing test is the gate, so there is no talking task. Instead there is a short opening scene, about a minute long:

- The Captain orders you into his chair. He can't come himself, and gives a fresh excuse.
- Junie objects, sign in hand. Deiter reads you your rights.
- Snippy grants a one-time emergency exception and needs it stamped, so you type **Sit** with a capital S.
- Commander Keyboard stands beside the chair he never got to sit in.

It plays the first time you start the boss. Enter skips a line. It has its own setup row so you can hear it again, and it never locks the fight.

## 7. The win

- The Armada: "Thank you. Goodbye. Please enjoy one free upgrade, sent to your Archive." Nobody notices. This plants the Earth Archive story.
- Snippy: "They have switched themselves off. It was the only suggestion left."
- Commander Keyboard turns his own title around and gives it to you: Keyboard Commander. He retires to the Earth Archive, for some peace and quiet.
- Junie: "Wonderful. Now please get out of the chair."

**The credits and the Archive teaser** are a separate scene. Suggested: build the fight first, so you can test it, then add that scene as the next step.

## 8. Opening the boss, and the reward

- **Gate (decided):** pass Typing Certification at 25 words per minute and 85 percent. Passes already in your History count.
- **A gap to close:** the typing test lets a player lower the target, down to 10 words per minute, and the game then records the test as passed. The boss will check the real speed and accuracy, not that record. The Deck status row needs the same fix.
- **Which level counts:** Level 1 of the test has no capitals or punctuation. Suggested: a pass at Level 2 or 3, at any length.
- The profiles BRIAN and test1 skip the gate, as with the other bosses.
- **Prize:** the title Keyboard Commander, shown in Deck status and the results.
- **Data Blocks:** the standard payout rule, plus the options below.
- **Record:** fewest restarts, tries and wins.

## 9. Screens and controls (the standards)

- **Hub row:** "The Final Exam, deck boss" replaces the "not built yet" row on the Bridge. Also in the Arcade.
- **Setup rows:** 1 How to play, 2 Taking the chair, 3 The Final Exam, then three options, then Start mission last. Every row says its position.
- **Options, 10 extra Data Blocks each, easy choice first:**
  - Shutdown speed: Steady, or Fast.
  - Key hints: On, or Off (a miss no longer tells you where the key is; Tab still does).
  - One chance: Off, or On (at 100 percent you go back to Stage 1).
- **X** plays the mission instructions.
- **On screen:** the target in large text, the five decks with their lights on or off, and the meter.
- **Idle prompt:** repeats the target.
- **Results:** restarts, highest shutdown, accuracy, speed on the Stage 3 lines, keys missed most, time, title. Enter goes to the setup, Escape to the deck hub, Down Arrow reviews, exit line last.
- The boss picture and the victory picture are already made (06_final_exam.jpg and 14_win_final_exam.jpg).

## 10. Voices and recording (later, after Brian's test)

| Who | What | Rough credits |
|---|---|---|
| Amelia | Setup intro | 750 |
| The Captain, Junie, Deiter and others | Opening scene, deck lines, win | 1,600 |
| Snippy (with her effect) | Briefings, warnings, the last answer, win | 2,000 |
| The Armada (voice A, Flat Machine) | Nine suggestions, the final one, taunts, goodbye | 1,300 |
| Commander Keyboard | Calls, the reboot, the handover, win | 1,600 |
| Belle | The lines you type | 400 |
| Sound effects | Switch clicks, power down, power up, fleet switching off | 300 |
| **Total** | | **about 8,000** |

- These are guesses until the script is written. The script and the exact cost come first, as always.
- Free already: Belle's letters, capitals, numbers, symbols and patient names, and Interception's battle sounds.
- The credits scene is not in this total.
- Suggested: record after the billing period ends on 22 December, so it comes out of the new month's credits.

## 11. Music

- Nothing new is needed. The setup screen plays Brian's Space Wonder songs, and the fight plays his space battle songs, low under speech.
- Optional: one new song for the credits.

## 12. Build order once approved

1. The fight, the opening scene, hub and setup screens, How to play, records, the gate and unfinished runs, with screen reader lines only. Simulate, then test silently.
2. Live for Brian's test.
3. The credits and the Archive teaser.
4. Script and cost, then recordings.

## 13. Questions for Brian

1. Is the fight OK as described: win back the decks, hold off the fleet, then type the crew's answer?
2. At the end, should Commander Keyboard put his keyboard down and leave the last line to you?
3. At 100 percent, is the joke right: he reboots the crew, and Didja's cure finally works?
4. Which typing test should open the boss: Level 2 or 3 only (suggested), or any level?
5. Is it OK to build the fight first, and the credits and Archive teaser right after your test?
6. Who should be named in the credits? This can wait until step 3.

## Revision 2, after Brian's test of v3.158.0 (19 December 2026): approved and built in v3.159.0

**What Brian said:** too easy at times. Use the standard missions' mechanics: System Override for stage 1, then the next two. No key sets limited to one row. Interception for symbols. In the sentences he forgot words or got lost, so consider Belle reading each word. More numbers, as 4-digit codes, not six digits in two groups. A voice row here, and on every setup screen that borrows the voice from another mission.

**Proposed stages.** Six, all sharing the Shutdown meter. At 100 percent only the current stage (or sentence) starts again.

| Stage | Deck won back | Game | Keys |
| --- | --- | --- | --- |
| 1 | Garbage | System Override: hear a system word, type its first letter | all 26 letters |
| 2 | Crew Quarters | Keyboard Commander race: type the word before the Armada's autopilot does | words from all letters |
| 3 | Engineering | Data Dump: characters pile up, type the oldest | letters and numbers |
| 4 | Medbay | Launch Codes: Doctor Didja's reboot codes, 4 digits read in one go, one code at a time | numbers |
| 5 | Tactical, and the fleet | Interception: one ship at a time | all symbols |
| 6 | The Final Suggestion | sentences, then No. and the ship's name | everything, with capitals and punctuation |

- Stage 5 replaces The Whole Fleet. The one-row waves, the six-digit code and the Medbay names go.
- Sentences: the whole line once, then each word as the player reaches it, with "cap" and punctuation. The meter waits while a word is said. All nine sentences stay (Brian: this is the last boss fight for keys before Shortcut Safari, so he does not mind that it takes longer).
- Difficulty: aim for a player who just passed the typing test to be shut down two or three times in a win (v3.158.0 simulated at about once every two wins). The harder options stay.
- Target voice row (Belle, Amelia, screen reader), remembered per mission, on The Final Exam and The Advance Guard (borrows from Interception). The Virus borrows Belle or screen reader from Shift Change, so it gets its own row too. No other setup screen borrows a voice.
- Belle's sentences and words are recorded (561 credits): `audio/mg_final`. The crew's dialog waits for his next test.

**v3.160.0, after Brian's second round (19 December 2026):** all dialog recorded. Belle says "cap" and the punctuation in the whole sentence, not when the player reaches the word. Snippy and Belle both say to press Enter after the ship's name. Still to come: the credits and the Earth Archive teaser.
