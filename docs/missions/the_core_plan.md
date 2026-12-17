# The Core: Engineering Deck boss plan (draft 1)

Planning only. Nothing in the game changes from this file until Brian approves it.

Written 17 December 2026 from the story outline (v4.2), the cut scene scripts (Engineering ride), the boss unlock plan (progression_and_currency_plan.md), the Incinerator (mission_incinerator.js) and the Engineering Deck hub in kc_data.js.

## 1. The fight in one paragraph

The virus changed the Core's lock codes and a Glitch Swarm (the virus's offspring) keeps jamming them. The Core is the heart of the engine, and it is wobbling. You type Engineering Deck keys to steady it through three stages, built like the standard three games, the same way The Incinerator is. A Core Stability meter falls on its own and with every miss, and rises with every right key. If it hits zero, the Core hiccups (a "Core breach") and only that stage starts again. Win all three stages and you earn Core Stability, the prize that opens the lift to Medbay.

## 2. What the player hears

- **The meter is a sound.** The Core hums as two tones. When it is unstable the tones drift apart and wobble against each other. As you steady it, they slide together into one clean note. This is the same idea as the tuning hum in Engine Tuning, so Engineering players already know it.
- **Snippy warns at 25 percent** ("Core stability critical"), the way she warns about heat in The Incinerator.
- **Space** repeats what to type now and says the stability, for example "Stability 62 percent."
- **Tab** in Stage 3 says the digits you still need to type in the current code.
- Every line has a screen reader fallback, so the fight is fully playable before anything is recorded.

## 3. The three stages

### Stage 1: Jammed Relays (like System Override)

- Snippy calls an engine relay. You type its first letter before the relay sparks out. Some calls are just "Period!" or "Comma!".
- **Keys:** Z X C V B N M, comma and period.
- **Free audio:** Snippy already recorded relay names for every bottom row letter, for example Zenith, Xenon, Core, Vector, Beacon, Navigation, Mainframe. Period and comma use the existing Amelia symbol clips.
- 16 calls. Time to answer starts about 3.4 seconds and shrinks to about 1.9 seconds (a little kinder than The Incinerator, because the bottom row is harder to reach).

### Stage 2: Glitch Swarm (like Data Dump)

- Glitches pour into the Core as digits, one after another, at a rising pace. Type the digit at the front of the swarm to squash it. The bigger the swarm gets, the faster stability drains.
- **Keys:** the number row, 0 to 9.
- **Free audio:** the existing Amelia digit clips.
- 30 digits. A new glitch every 1.9 seconds at first, down to about 1.5 seconds.

### Stage 3: Lock Codes (the signature stage, like Launch Codes)

- Six lock codes, each six digits. Each code is read in two groups of three, "four seven two, nine one five", in the same digit voice Launch Codes uses, so practising Launch Codes really is practice for the boss.
- You can start typing while the code is still being read. Each right digit steadies the Core a little and each finished code steadies it a lot. A wrong digit buzzes, costs stability, and you stay on that digit.
- **The silly bit:** between codes, Commander Keyboard keeps "remembering" the real code. "One, two, three, four, five, six. No? Seven, seven, seven..." It never plays while a code is being read. In the win scene he claims he knew them all along.
- **Keys:** the number row.

### Length and tuning

- About 5 minutes for a steady player with no breaches, like The Incinerator.
- Before building I'll simulate players at 1, 1.2 and 1.5 seconds per key, as I did for The Incinerator, aiming for: 1 second a key never breaches, 1.5 seconds a key breaches a couple of times but can still win.

## 4. Before the fight: the talk with V-Ger (the talking task)

- A Crew Comms talk, like Snippy before The Incinerator and Junie and Jerry before Deiter. You type one word and press Enter for each reply.
- **The joke:** Fluffernaut is sitting on the Core's console and shrieks at loud words. V-Ger offers you a calm word and a loud word each time. Pick the loud one and Fluffernaut shrieks, V-Ger sighs, and you get the question again. Nothing is lost.
- Reply words use letters from all three rows, leaning on the bottom row: calm, mellow, cozy, velvet, snooze, bubble, hum.
- **The clue (the deck's story beat):** V-Ger has analysed the virus. It was typed in at the ship's main keyboard, slowly, with two fingers. "Only one person on this ship types like that." Commander Keyboard, on the line: "Lots of people type with two fingers. Snippy, for example." Snippy: "I have no fingers." That plants the Medbay reveal without saying it.
- Optional extra joke: Deiter has sent V-Ger a laminated poem in Klingon, and she asks you to type her reply: "no".
- The talk is needed before the fight, however the boss was opened, as on the other decks.

## 5. Opening the boss (the unlock goal)

This is already set in the boss unlock plan you approved on 16 December, and the Deck status row already reads it:

- **Mission goal:** finish 3 Launch Codes runs, and tune 1 Engine Tuning level to 100 percent.
- **Or a bribe:** 350 Data Blocks. V-Ger takes it "for science" and buys Fluffernaut earmuffs.

My suggestion: keep it, with one tightening. Only Launch Codes runs on a number zone (number row or numpad) count, since the boss is about numbers. Gates are still switched off for testing, as on the other decks.

## 6. Reward

- **Prize:** Core Stability, the pass for the lift to Medbay.
- **Data Blocks:** 100 for the first win, 25 after, the same as The Incinerator and Deiter.
- **Record:** best result with the fewest breaches, tries and wins, saved like The Incinerator's.
- **Victory picture:** already made for the hub (art\story\03_core_boss.jpg for the boss, plus the victory picture in art\victories).

## 7. Screens and controls (the standards)

- **Hub row:** "The Core, deck boss" replaces the "not built yet" row, and opens a setup screen.
- **Setup rows:** 1 How to play, 2 Talk to V-Ger (says done once done), 3 Start mission. Rows announce their position, for example "2 of 3".
- **X** on the setup screen plays Amelia's intro.
- **During the fight:** Space repeats and says stability, Tab says the digits left (Stage 3), Escape leaves with no penalty.
- **Results:** Enter goes back to setup, Escape to the deck hub, Down Arrow reviews the score, and the exit line is said last.
- **Numbers:** I suggest the number row and the numpad both count, since laptops have no numpad (question 2).
- **Speech:** say "period", never "full stop".
- Sound effects never drown out the screen reader: the hum stays quiet under speech, as the heat drone does in The Incinerator.

## 8. Voices and recording (later, after you've tested the screen reader version)

| Who | What | Lines | Rough credits |
|---|---|---|---|
| Amelia | Setup intro | 1 | 750 |
| Snippy (with her Reaper effect) | Stage briefings, warnings, breach, stage clears, win | about 18 | 1,800 |
| The Core | A few short lines per stage, on breach and on defeat | about 8 | 250, plus a 170 voice test |
| Commander Keyboard | Wrong code guesses and his win line | about 7 | 450 |
| V-Ger | The talk, the clue and the win line | about 14 | 1,200 |
| Sound effects | Core breach, code accepted, relay spark, power up, Fluffernaut shriek (also needed for the Engineering lift ride) | 5 | 350 |
| **Total** | | | **about 5,000 credits** |

- Reused for free: Snippy's relay names, Amelia's digits and symbols, Fluffernaut's chatter, giggle and growl, the Engine Tuning room loop.
- **The Core's voice (question 3):** my suggestion is a big, sleepy, hiccuping mainframe, like The Incinerator's robot treatment but deeper and slower, with a glitchy stutter on some words. "I. Am. The. Core. Hic." A short voice test first, as we did for The Incinerator.
- Cost: about 5,000 credits. If it all lands as extra charges, that's very roughly $1.50 to $2, well inside your $30 standing approval. I'll still show you the script wording first.

## 9. Music

Suggested Suno style for bmu_core: "slow, warm engine-room groove, deep round synth bass, soft metallic pipe percussion, a gentle clock-like tick, a lead synth that drifts slightly out of tune and snaps back, light and playful, no guitar, no distortion, instrumental".

- It plays on the setup screen and keeps going low in the fight, like The Incinerator's music.
- Avoid long steady drones, so it doesn't fight the Core hum, which is the meter.

## 10. Build order once approved

1. Build the fight and the V-Ger talk with screen reader lines only, plus the hub and setup screen, How to play, and records. Simulate the tuning. Test in the browser, muted.
2. Push live for your test (as v3.146.0 or whatever is next).
3. After your test: the script for your review, then the recordings and sound effects, then your music.
