# The Virus: Medbay Deck boss plan (approved)

Approved by Brian on 18 December 2026 (yes to all 4 questions). Built in v3.149.0 with screen reader lines only; recordings come after his test. Data Blocks follow the standard payout rule, not the figures below.

Written 18 December 2026 from the story outline (v4.2), the cut scene scripts (Medbay ride), the boss unlock plan, the Shift Change plan and the Core and Incinerator bosses.

## 1. The fight in one paragraph

The virus is cornered in Medbay quarantine. It came aboard inside a fish tank screensaver, so it bubbles, and it talks like a relaxation app: "Breathe in. Breathe out. Delete your files." It eats small letters, but capital letters are too big for it to swallow. So capitals are the medicine. You type them through three stages while an Infection meter rises. If it reaches 100 percent there is an outbreak, and only that stage starts again. Win and you earn the Antivirus Patch, the pass for the lift to Tactical.

This replaces the old idea of scrambled keys (type F, get J), which the deck plan flagged for teaching the wrong habit.

## 2. What the player hears

- **The meter is bubbles.** A few slow, low bubbles when the infection is low. Faster, higher, crowded bubbles as it climbs. They stay very quiet under speech, at Shift Change's final sound levels.
- **Snippy warns at 75 percent.**
- **Belle says what to type,** as in Shift Change: "cap F" for a capital, "F" for a small letter.
- **Space** repeats what to type and says the infection level.
- Every line has a screen reader fallback, so the fight is playable before anything is recorded.

## 3. The three stages

### Stage 1: Pop the Bubbles (like System Override)

- Belle calls one capital. Type it before the bubble gets away.
- 16 capitals, all letters, balanced between the left and right Shift.
- Starts a little slower than the Core, because Shift takes two hands: about 3.8 seconds each, down to about 2.3.

### Stage 2: The Outbreak (like Data Dump)

- Letters stream in, capitals and small letters mixed. Type the one at the front. The longer the line gets, the faster the infection rises.
- The skill is letting go of Shift as well as holding it. The wrong case is a miss.
- 30 letters, about half of them capitals.

### Stage 3: The Cure (the signature stage)

- **First, 8 patients.** The virus has made their names small. Belle says a name from Shift Change, such as "Bessie", and you type it with its capital to cure them.
- **Then the big moment.** Snippy can delete the virus for good, but she needs the program's full name, and nobody knows it. Silence. Then Commander Keyboard, very quietly: "Hypothetically, if somebody had installed some fish..."
- **The last thing you type is the uninstall order,** one word at a time: Uninstall, Relaxing, Aquarium, Deluxe. Belle spells each word letter by letter as you type, so it is not a spelling test. The infection holds still during this part.

### Length and tuning

- About 5 minutes for a steady player with no outbreaks.
- Simulated before your test, as for the Core. Target: 1 second a key almost never has an outbreak; 1.5 seconds a key has one or two and can still win.

## 4. Shift rules

- **Wrong Shift key:** the letter counts, Didja shouts "Clear!" with a short zap, and the infection rises a little. No keys are ever ignored.
- **Wrong case:** a miss. The infection rises and you try that letter again.
- **Shift Shocks off:** if the player turned this off in Shift Change, the boss respects it.
- **Caps Lock:** the fight pauses and asks for it to be turned off.
- The Shift V and Shift M music shortcuts are off during the fight.

## 5. Before the fight: the talk with Didja (the talking task)

- A Crew Comms talk. Didja has locked himself in the supply cupboard, because rebooting doesn't fix viruses.
- **The joke:** he only opens the door to polite people, and polite people use capitals. Type a reply in small letters and he thinks you are the virus. Nothing is lost; you get the question again.
- Short replies with a capital, such as Hello, Doctor, Please, Brave.
- **The clue:** the thing in quarantine keeps asking for Commander Keyboard by name, and wants to know if he is feeling relaxed.
- The talk is needed before the fight, as on the other decks.
- Crew Comms ignores capitals today, so this talk needs a small addition there.

## 6. The reveal (the deck's story beat)

- Commander Keyboard's confession happens in Stage 3, when the program's name is needed, and finishes in the win scene.
- Win scene draft:
  - The Virus: "Goodbye. You have been... very... stressful." A last bubble pops.
  - Commander Keyboard: "It said Deluxe. I thought Deluxe meant safe. And it had a little castle."
  - Snippy: "He typed it in with two fingers. I am adding this to the file."
  - Didja: "It is cured! Without a reboot! I must lie down."
  - Snippy gives you the Antivirus Patch.

## 7. Opening the boss, and the reward

- **Goal (already approved and already tracked):** clear Shift Change Level 1 and Level 2.
- **Or a bribe:** 450 Data Blocks, Didja's "consultation fee". Gates stay off for testing.
- **Data Blocks:** 100 for the first win, 25 after, like the other bosses.
- **Record:** fewest outbreaks, tries and wins.

## 8. Screens and controls (the standards)

- **Hub row:** "The Virus, deck boss" replaces the "not built yet" row.
- **Setup rows:** 1 How to play, 2 Talk to Doctor Didja, 3 Start mission, with positions such as "2 of 3".
- **X** on the setup screen plays the mission instructions.
- **In the fight:** Space, Up Arrow or Shift Tab repeats. Tab says what is left of a word, and Slash spells it. Enter skips a briefing. Escape leaves with no penalty.
- **On screen:** the target in large text, which Shift key to use, and the infection percent.
- **Idle prompt:** repeats the target, as in the other missions.
- **Results:** infection peak, outbreaks, wrong Shift keys, and capitals missed most. Enter goes to setup, Escape to the hub, Down Arrow reviews, exit line last.

## 9. Voices and recording (later, after your test)

| Who | What | Lines | Rough credits |
|---|---|---|---|
| Amelia | Setup intro | 1 | 750 |
| Snippy (with her effect) | Briefings, warnings, stage clears, win | about 15 | 1,500 |
| The Virus | Taunts, outbreaks, defeat | about 10 | 500, plus a 200 voice test |
| Doctor Didja (slowed, as before) | The talk, a few fight lines, win | about 16 | 1,400 |
| Commander Keyboard | The confession and the win | about 6 | 500 |
| Belle | The four uninstall words | 4 | 50 |
| Sound effects | Bubble pop, outbreak, uninstall, cupboard door | 4 | 300 |
| **Total** | | | **about 5,200** |

- Free already: Belle's capitals, small letters and patient names, Didja's zap lines, the zap sounds.
- **The Virus's voice, suggested:** a silky, smug relaxation-app voice with a bubbly underwater effect. Short test first.
- Cost is about the same as the Core's estimate. The script and the cost come first, as always.

## 10. Music

Suggested Suno style for bmu_virus: "instrumental, fake spa music gone wrong, soft marimba and mellow synth bass, sneaky and playful, slowly speeding up groove, light brushed drums, 110 bpm, no vocals, no bubbles, no water sounds, no beeps". Bubbles are the meter, so the music must not have any.

## 11. Build order once approved

1. The fight, the Didja talk, hub and setup screens, How to play and records, with screen reader lines only. Simulate, then test silently.
2. Live for your test.
3. After your test: script and cost, recordings, then your music.

## 12. Questions for Brian

1. Is the fight OK as described: capitals as the medicine, and these three stages?
2. Should Commander Keyboard confess in the middle of the fight, when Snippy needs the program's name?
3. Is the Virus's voice right: a smug relaxation app with bubbles?
4. Wrong Shift key: the letter counts, with a zap and a small rise in infection. OK?
