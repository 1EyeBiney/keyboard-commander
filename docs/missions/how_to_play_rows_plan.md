# Plan: How to play row on every mission setup screen

December 9, 2026

This is a plan only. Nothing is built or pushed until Brian says yes.

## What changes

- Every mission setup screen gets a **How to play** row as row 1. Its label matches Engine Tuning and Typing Certification: "How to play, press Enter for a step-by-step guide".
- Enter on it opens a guide that the screen reader reads one step at a time, the same way as Engine Tuning: "Step 2 of 7. ...". Down Arrow goes to the next step, and Up Arrow goes back one.
- The last step always ends with: **"That's the last step. Press Escape to return to the mission setup screen."** This also goes on the two guides that already exist (Engine Tuning and Typing Certification). Today they say "Enter or Escape goes back to the menu".
- Enter still closes the guide too, as it does now, so nobody gets stuck. Only Escape is mentioned in what's spoken.
- No new audio. The steps are screen reader text, like the two guides that already exist.

## Which missions need it

I checked the code. Engine Tuning and Typing Certification already have the row. These eight do not:

- System Override: 8 rows now, 9 after
- Keyboard Commander race: 8 rows now, 9 after
- Data Dump: 7 rows now, 8 after
- Launch Codes: 9 rows now, 10 after
- Earth Archive: 4 rows now, 5 after
- Acoustic Analysis: 5 rows now (4 levels and Start), 6 after
- Crew Comms: 4 rows now (Junie, Jerry, Deiter, Start), 5 after
- The Incinerator: 3 rows now (Talk to Snippy, The Incinerator, Start), 4 after

The first four use the same setup screen in the code, so they get the row together.

## How it fits the existing standards

- Every row's position goes up by one, for example "Quadrant: Home Row, 2 of 9". Positions are counted from the list of rows, so they update on their own.
- Start mission stays the last row. On the four shared screens, Exit to Deck Hub stays just above it.
- X still plays Amelia's recorded intro, unchanged. While a guide is open, X does nothing and the line "X: hear mission instructions" is hidden from the screen, as on Engine Tuning today.
- The idle prompt (after 15 seconds with no key pressed) waits while a guide is open, as on Engine Tuning today.
- Escape in a guide goes back to the setup screen, not to the deck hub. Escape on the setup screen itself still goes to the deck hub.
- On screens where Left and Right change a setting, they do nothing on the How to play row. On Acoustic Analysis, Crew Comms and The Incinerator, Left and Right move between rows, and they keep doing that.
- Sighted keyboard players: the row shows on screen with the usual "> " marker and highlight. The guide shows on screen as the mission name, "HOW TO PLAY", "STEP 2 OF 7", the text of the step, and the footer "[Down: next step | Up: previous | Escape: back to mission setup]". No mouse is needed.

## Proposed wording changes on the setup screens

- When you open each setup screen, the spoken greeting gets one more sentence at the end: "New here? Choose How to play, the first row." Engine Tuning and Typing Certification already say this in their intro text.
- The idle prompt says "Use the Up and Down Arrows to choose, then press Enter on Start mission." I propose adding: "How to play, the first row, explains the mission."

## How I'll build it

- One shared guide reader in kc_setup_help.js that every setup screen uses, so every guide works and sounds the same. Each mission's steps sit in one list there.
- Engine Tuning moves onto the shared guide reader. Its steps stay word for word.
- Typing Certification: only the last-step line and the footer change. Another thread may be working on that file, so I'll check its latest version before I change it.
- The standards doc (.rules/ux_ui.md) gets a new rule under Mission Setup Screens. It says How to play is row 1 on every setup screen, how you move through the guide, and that the last step ends with the Escape line.
- Testing: I'll check all ten setup screens in a silent browser, with no sound on the speakers. For each one I'll check that the row is first, the positions are right, every step is read, Escape goes back to the setup screen, and Start mission still starts the mission.
- Then a version bump (v3.76.0, or the next free number when I build it), a changelog entry, and a push to main.

## Draft steps for each mission

I wrote these from how each mission plays in the code today. The Escape line is added on its own after each mission's last step.

### System Override

1. Starting. After you press Enter on Start mission, you hear three, two, one, go. Then the first ship system is called.
2. Each call. You hear a ship system, such as Boosters or Cargo. Press the key for its first letter: B for Boosters, C for Cargo. If you wait about two seconds, you hear the letter itself, for example Type B.
3. Right and wrong. A click means right, and the next system is called at once. A buzz means wrong, and you hear the letter to type.
4. Sparks. Every wrong key makes the sparking sound louder. Four wrong keys before you recover blow up the system and end the mission. Five right keys in a row calm the sparks by one step.
5. Settings. Quadrant chooses which keys are used. Hand Mode chooses left hand, right hand or both. Length is 12, 24 or 36 systems.
6. The end. After the last system, your report gives your speed and accuracy. Escape leaves at any time.

### Keyboard Commander race

1. The race. You and Commander Keyboard race to type the same word. Whoever finishes it first wins the point.
2. Each word. Junie says the word, and then it is spelled letter by letter. Commander Keyboard starts typing straight away. You hear him say each letter with a key click, and sometimes he mutters while he thinks.
3. Your answer. Type the word and press Space or Enter. A success sound means the point is yours. Backspace fixes a typo before you press Space.
4. A wrong word. If what you typed does not match, you hear a buzz and your typing is cleared. Type the whole word again. Commander Keyboard keeps going while you do.
5. If he finishes first, you hear Point to Commander, and the next word starts.
6. Settings. Difficulty sets his speed, from Cadet at 2 seconds a letter to Commander at less than half a second. Length is 8, 14 or 20 words. Quadrant chooses which keys the words use.
7. Winning. Win more words than Commander Keyboard for a victory and a Logic Shard. Escape leaves at any time.

### Data Dump

1. The stream. Characters drop into a queue, one at a time, on a steady beat. You hear a drop sound each time. Clear the queue faster than it fills.
2. The front of the queue. You hear the character at the front. Type it, and the next one is said. A wrong key costs points, and the character is said again.
3. The load. The drop sound gets harsher as the queue grows. At 4 you hear Warning, at 5 Critical. At 6 the buffer overflows and the mission fails.
4. Space tells you how many are in the queue and what the target is. It never counts as a mistake.
5. Phases. There are three phases. Between them you hear Phase 2 or Phase 3, the queue is cleared, and you get a 4 second break.
6. Scoring. Faster answers score more: under half a second is 100 points, under a second is 50, slower is 20. A wrong key takes away 50.
7. Settings. Difficulty sets the drop beat, from 1.6 seconds down to 0.8 seconds. Length makes each phase 10, 20 or 30 seconds. Quadrant and Hand Mode choose the keys.
8. Winning. Last all three phases and clear the queue. Escape leaves at any time.

### Launch Codes

1. The goal. The Core reads a launch code one character at a time. Type it back exactly. Press Space to begin, and Space again for each new code.
2. Modes. The Mode row picks Shadow, Recall or Sequence.
3. Shadow. Type along while the code is read. You do not have to wait.
4. Recall. Wait for the tone at the end of the code, then type it. Typing before the tone is an early launch: 10 seconds off the clock, and you type the code again after the tone.
5. Right and wrong in Shadow and Recall. A whole code right gives Code accepted. One wrong key rejects the code and tells you what was expected; press Space for the next code. Down Arrow repeats the code, but costs 10 seconds.
6. The clock. Shadow and Recall last 30, 60 or 120 seconds, set by Length. Beeps warn at 15 and 10 seconds and on each of the last 5. Each code scores 10 points a character.
7. Sequence. No clock. The Core reads a chain, and after the tone you type the whole chain. Each round adds one link, and the next chain plays by itself. One wrong key breaks the chain and ends the run. Down Arrow repeats the chain, once a run. Your best chain in each zone is saved.
8. Settings. Quadrant chooses the characters: numbers on the number pad or the number row, letters, symbols, or a mix. In the number pad zone only number pad keys count. Code Length is 4 to 12. In Sequence mode that row is Start Length, 2 to 6.
9. Escape leaves at any time.

### Earth Archive

1. The goal. Snippy is restoring old Earth records about animals. You spell each animal's name, one letter at a time. There is no clock and no hurry.
2. Before the first animal. With Home Row Intro on, Belle helps you find the home row, using the bumps on F and J. Then she reminds you about Space. Enter skips either one.
3. Each animal. You hear the animal's sound, and Belle names it, for example: Listen! That's a dog! Let's spell dog.
4. Each letter. Belle says the letter to type. With Finger Guide on, she also says which finger to use and where the key is.
5. Right and wrong. A chime means right, and Belle gives the next letter. A knock means wrong. Belle says which key you pressed and how to reach the right one.
6. Space says the current letter again, with its finger guide unless the guide is off. Keys pressed while Belle is talking are ignored, and a soft tick tells you so.
7. Each play has 5 animals. Level 1 is three-letter words, Level 2 four letters, Level 3 five letters, Level 4 long words. Escape leaves at any time.

### Acoustic Analysis

1. The goal. The virus has chewed holes in the crew's voice messages. Each message plays with one word lost under static. Type the missing word and press Enter, so Snippy can deliver it.
2. Listening. Space plays the message again at any time. Backspace fixes typos.
3. Right. The repaired message plays clean, and the next message begins.
4. Wrong. You hear a knock, your screen reader says what you typed, and the message plays again. After 2 misses, Snippy plays just the missing word. After 3, the word is told and spelled, and you type it to move on.
5. If you go quiet, the message plays again after 10 seconds, then every 15 seconds.
6. Levels. Levels 1 and 2 use home row and top row keys, with short words and then longer ones. Level 3 uses any letters, in longer messages. Level 4 has two missing words, filled one at a time.
7. Escape leaves at any time, with no penalty.

### Crew Comms

1. The idea. The crew are AIs with no hands, so you type their side of the talk. On this menu, choose who to talk to: Junie, Jerry, then Lieutenant Deiter.
2. Each turn. A crew member speaks. Then they either offer choices, and you type the word of the one you want, or they ask for one word, and you type it. Press Enter to answer. Backspace fixes typos.
3. Space repeats the question and any choices.
4. Help with Junie and Jerry. Miss once and you hear the question again. Miss twice and you get the first letter. Miss three times and the word is spelled for you.
5. Remember your words. The words you type for Junie and Jerry are the ones Lieutenant Deiter respects, and he asks for every one.
6. Deiter's Deductions. It unlocks after you talk to Junie and Jerry. No timer and no hints. Three wrong answers and you are out. A one-letter slip gets Precision! and no strike. Beat him for the Security Badge.
7. Escape leaves any conversation, with no penalty.

### The Incinerator

1. The goal. The garbage chute jammed and the incinerator is overheating. Talk to Snippy first. Then fight the Incinerator to win the Access Card to the Service Elevator.
2. Heat. Heat runs from 0 to 100 and rises on its own. Every right key vents heat. Misses and slow answers add heat. A crackling drone gets louder and higher as it heats up, and Snippy warns you at 75.
3. Meltdown. At 100 the chamber melts down, and only the stage you were on starts again.
4. Stage 1, Sort the Trash. Snippy calls a system, such as Fuel or Grid. Type its first letter before the call burns up.
5. Stage 2, Burn Queue. Letters drop into a queue, faster and faster. Type the one at the front. A long queue runs hotter.
6. Stage 3, Heavy Trash. Type home row words, letter by letter.
7. Keys. Home row only: A S D F G H J K L. Space repeats the current call, letter or word and tells you the heat. Enter skips Snippy's briefing. Escape leaves with no penalty.

## Questions for Brian

1. When you open a setup screen, which row should the cursor start on? I recommend How to play for Earth Archive and the four shared screens, the same as Engine Tuning and Typing Certification today. Acoustic Analysis, Crew Comms and The Incinerator would keep starting on your last choice.
2. Should each setup greeting end with "New here? Choose How to play, the first row."? And should the idle prompt add its extra sentence? I recommend yes to both.
3. Are the draft steps right, or do you want any wording changed?
