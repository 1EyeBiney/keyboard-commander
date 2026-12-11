# Interception: mission plan, version 1

Tactical Deck (Deck 4) mission. Brian said yes to all seven questions on 11 December 2026. Built in v3.95.0 (mission_intercept.js), screen reader lines plus the reused podcast sounds; Snippy's own lines still to be rendered after a dry run.

## Questions for Brian

1. **Several drones at once, and you choose which to splat first?** Recommended: yes. Up to 3 drones are in the sky at once, in three lanes (left, centre, right). You fire at any of them by typing its symbol. Level 1 starts with one drone at a time and builds to two. This choice of order is what makes it different from System Override (one key at a time) and Data Dump (a queue you must clear front first).
2. **Targets by level?** Recommended: Level 1 plain punctuation (no Shift), Level 2 Shift symbols, Level 3 "Overwrite": short words with a symbol, such as bye! or no. or <3. On Level 3 only the symbols are judged. Letter slips are let through silently, as in Shift Change, so it is never a spelling test.
3. **Leave the six-pack keys (Insert, Delete, Home, End, Page Up, Page Down) out of Interception?** Recommended: yes. Insert is the screen reader key, and Home, End and the Page keys move the screen reader. They can get their own game later if wanted.
4. **Who speaks?** Recommended: Snippy runs the mission (she is the gunner and finally armed). The target symbols use the existing Amelia or Belle symbol clips, following the player's Tactical Voice setting, which costs nothing. The Armada drones never talk; they only make sounds. Commander Keyboard stays out, saved for the Chrome Armada boss, where he types beside you.
5. **What happens when drones get through?** Recommended: each drone that reaches the ship docks and installs one "smart upgrade". Five upgrades and Snippy is "optimised" (she reports it in a flat, horrified voice), and the wave ends. A Practice speed lets drones circle without docking.
6. **Reuse sounds and music from Vanifest Destiny?** Recommended: yes, the noodle splats and metal clanks, the interceptor flybys, the red alert loop, the energy hum, the generator start-up and the riser (list below). Please confirm two things: that the flybys file is free to use in the game, and that the three music cues (Red Alert Aria, Shield of Dissonance, Celestial Stand) are your own tracks, so they can be the mission music.
7. **Reuse Snippy's podcast line as the win line?** Recommended: yes. Her lines "I neutralized the threat. You're welcome. I call that a win." are already recorded in her voice. We would cut off the TI-30 part.

## What the Reaper project holds

- File: C:\.audio play\Demos and Tech Tuesday\Screen Reader Focus Intro\Chatbot Chronicles 2\S2.E2 Vanifest Destiny\REAPER CCS2.E2.S1.4 scen 1 bridge.rpp (read only, nothing changed).
- **Yes, it is the Armada scene.** It is the whole of scene 1 of season 2, episode 2. The combat alert starts at about 2 minutes 29 seconds, the calculator swarm follows, and a music track named "Celestial Stand - Alphabet Attack" starts at 5 minutes 6 seconds. Five tracks named noodle1 to noodle5 hold the splats from 5 minutes 36 seconds to about 6 minutes 30 seconds, and Snippy's "Snippy was here" wake-up lines follow.
- In the podcast it is a calculator armada, and the whole fight turns out to be Snippy's dream. The game keeps the idea (splatted letters overwrite the enemy's screen: "Not deleted, overwritten") and swaps the calculators for the Chrome Armada's shiny upgrade drones.
- Every file the project points to exists on disk. None is missing.

### Sound effects: what is there and what could be reused

Folder A is C:\.audio play\Demos and Tech Tuesday\Screen Reader Focus Intro\Chatbot Chronicles 2\S2.E2 Vanifest Destiny\Media.
Folder B is C:\.audio play\Demos and Tech Tuesday\Screen Reader Focus Intro\Generated  Backgrounds (note the two spaces in "Generated  Backgrounds").

| File | Where | Used in the episode for | Use in Interception |
| --- | --- | --- | --- |
| Blood_Suck_Pump_Splash_Fast_Slow_01.wav | Folder B\Body Sounds\Media (a second copy is in Folder B\Body Sounds) | The noodle splats (used about 33 times) | **Yes:** the hit sound when a noodle lands on a drone |
| Blood_Suck_Pump_Splash_Fast_Short_01.wav | Folder B\Body Sounds\Media | Short splats (18 times) | **Yes:** quick hits, varied with the one above |
| Box_Cookie_Metal_Small_Hit_01.wav | Folder B\metal wood tools\Media | Noodle hitting a calculator case | **Yes:** layered under the splat on a hit |
| Box_Cookie_Metal_Medium_Hit_Hollow.wav and Box_Cookie_Metal_Medium_Hit_Hollow_02.wav | Folder B\metal wood tools\Media | Bigger metal hits | **Yes:** the last hit that knocks a drone out |
| Interceptor flybys 12 sec.wav (11.8 s) | Folder A | Calculators streaking past | **Yes, if free to use:** cut into short whooshes for drones arriving in a lane |
| Space Station Alarm loop 6 min.wav (6 min 23 s, 99 MB) | Folder A | Red alert | **Yes:** a few seconds cut as the wave-start alarm, very quiet |
| Sci_Fi_Energy_Flow_01.wav (43 s) | Folder A | Shield of dissonance | **Yes:** the hum while a drone docks and installs an upgrade |
| Futuristic_Generator_Start_Up_Long_01.wav (20 s) | Folder A | Systems powering up | **Yes:** the noodle cannons arming at the start of a wave (trimmed) |
| Cinematic Sci-Fi Riser v1 v5.mp3 (3 s) | Folder A | Build-up | **Yes:** the last drone of a wave |
| record_scratch-108233.mp3 (1.7 s) | Folder A | Comic stop | Maybe: when Snippy is "optimised" |
| Hyper Flux 3.wav (6.5 s) | Folder A | End of scene | Maybe: wave cleared |
| Season 2 ship bridge (10 min).wav | Folder A (also in S2.E1 No Compass\Media) | Bridge room tone | Maybe: very low ambience on the setup screen |
| Razor_Smooth_Double_03.wav | Folder A | A gag after the alarm | No |
| male Goofy_Male_Frightened_Scream_01.wav, Male_Crying_Hard_01.wav | Folder A | Jerry's scream gag | No |
| Sliding glass.wav, Spaceship door quarters opening ChatCro.mp3, High Heels files | Folder A | Doors and footsteps later in the scene | No |
| Cassidy not important 1.mp3, character junie.wav | Folder A | Crew member in red, Junie's character bit | No |
| Space Warp (10 min).mp3 and the fade-in copy | Folder A | Ambient bed under the episode | No (too long, sits under everything) |

### Music cues in the project

- Red Alert Aria (3 min 56 s), Shield of Dissonance (3 min 9 s), Celestial Stand (2 min 43 s, the "Alphabet Attack" cue), all in Folder A. If they are Brian's own tracks, they could become bmu_intercept1 to 3, played on the setup and results screens and kept low or paused during waves.
- The other music (Threaded Processes, Corridor of TouchID, Vger's Vision, Familiar Waters, Looking for Doctor Barb's Shears) belongs to later parts of the scene. Not needed.

### Voice clips in the project

- Snippy: snippy01.2.mp3 and snippy02.2.mp3 (raw, before her Reaper effect). They hold "I neutralized the threat. You're welcome. I call that a win" and the TI-30 joke. The first part could be the win line, given her Snippy effect.
- Hope, Amelia, Deiter, Jerry and Junie lines are all about calculators, so they don't fit. David, TerraByte and Brian's own recordings stay podcast-only.

## Story framing

- The Chrome Armada sends its scout drones ahead of the fleet. Each one is shiny, polite and flashing a cheerful offer on its screen. If one reaches the ship, it docks and installs a "smart upgrade" that switches a bit more of the crew off.
- Snippy has waited her whole life for this. She is a twelve-thruster tactical vessel, not a teaching ship, and she finally has weapons: the galley's alphabet soup, loaded into the noodle cannons. You type, and she fires.
- Each splat sticks a letter or symbol over a drone's screen. Not deleted, overwritten. That is the nod to Vanifest Destiny.
- Intro (first build: screen reader lines): Snippy, thrilled and indignant at once. About four short lines, in the tone of the tutorial.
- Win: Snippy's own podcast line. Loss: Snippy, freshly "optimised", sounding horrified at how calm she has become.
- Ties to the main story: the Armada's sales pitch is that the crew is broken. Every splatted drone proves a crew with a human typist still works. It sets up the Chrome Armada boss.

## Game play

### A wave

- A wave is 10, 20 or 30 drones (setup choice). Drones fly in one by one, each in a lane: left, centre or right.
- Each drone carries one target: a symbol on Levels 1 and 2, or a short word with a symbol on Level 3.
- Type the target to splat the drone. On Levels 1 and 2 that is one key press. On Level 3, typing the first letter locks onto that drone, and you finish the word.
- Drones in the sky at the same moment never share a target, so a key press always means one drone.
- Each drone takes a set time to reach the ship (see Timing). If it gets there, it docks and installs one upgrade.
- The wave ends when every drone has been splatted or has docked. Five upgrades end it early.

### How it is not a reskin

- **System Override:** one key at a time, pure reaction. Interception has up to three targets at once, and you pick the order, nearest first or easiest first.
- **Data Dump:** a queue you must clear front first, and the overflow ends it. Interception has no fixed order, and a miss never blocks the next shot.
- **Launch Codes:** memory, a code spoken once. Interception never tests memory: any target can be heard again at any time.
- **New skill:** finding the symbol keys, including Shift plus a number, under light pressure. No other mission uses symbols as targets.

### Keys

- Level 1, Punctuation (no Shift): semicolon, apostrophe, comma, period, slash, dash, equals, left and right bracket, backslash, back tick.
- Level 2, Shift symbols: exclamation point, at sign, number sign, dollar, percent, caret, ampersand, asterisk, left and right parenthesis, underscore, plus, colon, quote, less than, greater than, question mark, left and right brace, vertical bar, tilde.
- Level 3, Overwrite: short words of 2 to 5 characters with one symbol, such as bye! no. <3 :) (ok) #1 go! nope? hi@. Kept to easy words. Only the symbols are judged. A letter slip is let through silently and the word moves on. A wrong symbol is a miss, and you try that symbol again.
- Keys are named by their place: "Shift and 2" for the at sign, so a player never needs to know the US name of a key.
- Six-pack keys are left out (question 3).

### Controls (standard project keys)

- Type a target to fire.
- Space: radar sweep. Reads every drone in the sky, nearest first, for example "Left, at sign. Right, percent."
- Tab: where is that key? Says the key's place for the nearest drone, for example "Shift and 2."
- Shift plus Tab, or Up Arrow: repeat the nearest target. On Level 3 it says the whole word, then spells it.
- Slash is a target on Level 1, so it is never a repeat key in this mission.
- Down Arrow: status (drones left, upgrades, splats).
- Escape: leave the wave, with no penalty.

### Never stuck

- A wrong key is a miss: a soft plop, nothing spoken, and no lockout.
- After two misses on the same drone, the key's place is spoken once ("Shift and 5").
- Every drone moves on by itself when it docks, so no entry can hold the player.

## Timing and sounds

- Approach speed (setup row): Slow, 12 seconds from arrival to docking; Normal, 9 seconds; Fast, 6 seconds; Practice, drones circle until splatted and never dock.
- New drones arrive at a steady pace and never more than the level's limit at once: Level 1 one, then two; Level 2 up to two; Level 3 up to two (words take longer).
- The time pressure is shown by sound, not speech:
  - Each drone has a quiet hum panned to its lane, getting a little louder as it closes in.
  - In its last 3 seconds, a soft warning beep that speeds up.
  - Docking: a clunk, the energy hum, and a cheerful "upgrade installed" jingle.
- Volumes follow the Shift Change lesson: hums and beeps sit well under speech, and music is low or paused during the wave.
- Nothing talks over a target. A drone's target is spoken only when no other speech is playing, and arrivals are marked by the whoosh, not by words.
- Spoken lines are 5 words or fewer, for example "Left. At sign." or "Upgrade two of five."
- First build: all speech is screen reader lines, plus the existing symbol clips for targets. Snippy's lines get rendered later, after a dry run.

## Levels and difficulty

| Level | Name | Targets | Most drones at once |
| --- | --- | --- | --- |
| 1 | Warning shots | Plain punctuation | 1, then 2 after the first few |
| 2 | Shift fire | Shift symbols | 2 |
| 3 | Overwrite | Short words with a symbol | 2 |

- A level is cleared when a wave ends with fewer than five upgrades installed.

## Scoring and results

- During the wave: splats, misses, upgrades installed, best streak.
- Results screen, read line by line with Down Arrow: splatted X of Y, upgrades installed, symbol accuracy, fastest splat, best streak, Data Blocks earned, then the last line "Press Enter to return to the mission setup, or Escape to return to the deck hub."
- Record kept per level, with recent history, like Shift Change.

## Rewards

- 1 Data Block per drone splatted, plus 20 the first time each level is cleared, the same as Shift Change.

## Setup screen

- Row 1 How to play, then Level, Approach speed, Wave size (10, 20, 30), Target voice (clips or screen reader), History, and last Start mission.
- Row position numbers, idle prompts, and X for the mission instructions, like every mission.
- Placement: the Arcade on the Garbage Deck for now, until the Tactical Deck exists.

## Screen reader and sighted players

- Works with screen reader speech alone: every target, the radar sweep and the status are spoken. No sound is the only signal for anything.
- Symbols are named in words by the game ("at sign", not "@"), because many screen readers skip symbols at their default punctuation level.
- Sighted keyboard players see three lanes with each drone's symbol shown large, a distance bar for each, and five upgrade lights.

## Audio budget (later, nothing rendered now)

- Snippy, about 20 lines (intro, briefings, warnings, loss, results), roughly 1,500 credits, with her Reaper effect on every clip.
- New sound effects, if the podcast ones are not enough: a drone hum loop, the upgrade jingle and a docking clunk, roughly 200 credits.
- Each batch gets a dry-run cost and Brian's yes first, one take per clip.

## Build notes (for later)

- New file mission_intercept.js, setup state INTERCEPT_SETUP, Arcade item type intercept_mission, settings in profile.settings.intercept, record mission_records["D04-INTERCEPT"].
- Symbols arrive as typed characters, so Shift needs no special handling. The key-place hints assume a US keyboard layout.
- Missing Belle symbol clips (back tick, backslash, vertical bar, tilde) fall back to Amelia's or the screen reader.
