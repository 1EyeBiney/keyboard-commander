# Engine Tuning: Mission Plan

Written 2026-12-08 for game version 3.65.6. A plan for approval only. Nothing is built or rendered.

## In short

- Engineering Deck (Deck 2) unique mission. The deck plan lists it as "press keys in time with a beat (rhythm)", skill "Rhythm and focus".
- Each key is a cylinder in the ship's engine. Snippy plays a short firing pattern, then you play it back on the beat.
- Trains an even, steady typing rhythm and the reach from the home row down to the bottom row.
- The game makes the beat itself, so every hit can be judged to the millisecond. Suno music plays in the menus and results, and fades out while you play.
- Beginners are safe: slow start, a count-in every round, wide timing windows, no speed-up during a play, and the engine never fails on you unless you turn that on.
- Sits in the Arcade for testing, like the Incinerator.

If you would rather build a different mission next (The Core, Sonar Mining, Case Sensitive and so on), say so and I will plan that one instead.

## What the deck plan says (checked)

From `z.archive/ship progression merged v1.8.xlsx`:

- Engineering Deck new keys: bottom row plus period and comma, the number row, and the numpad (optional).
- Standard 3 games here default to bottom row and numbers, with earlier rows still selectable.
- Built mission here: Launch Codes (with the Sequence mode). Engine Tuning and Sonar Mining are listed as suggested extras.
- Game types sheet: Engine Tuning, input style "Rhythmic tapping", skill "Rhythm and focus", phase "Flow". The plan's variety rule says an extra mission should use a different input style from the deck's others. Rhythm is new, so it passes.
- Boss: The Core, unlocked by completing 5 missions on this deck. Engine Tuning plays can count toward that.
- Characters on this deck: none yet. Hub sound: loud steam, clanking metal, heavy bass hum.

## Story hook

- You ride the lift up with Lieutenant Deiter's Security Badge and step out on the Engineering Deck. It is loud, hot and the floor keeps lurching.
- The virus scrambled the engine's firing timing. The cylinders fire whenever they like, and the whole ship hiccups.
- Snippy can hear what the timing should be, but she has no hands (the crew are all AIs, as in Chatbot Chronicles). Each bottom row key is wired to one cylinder, so you fire them by hand, on the beat.
- As you play in time, the engine's rough wobbling hum smooths out into one clean tone. That sound is the reward.
- A smooth engine keeps power steady for The Core, which sets up the deck's boss.

### Characters

- **Commander Amelia Circuit**: the mission intro on the setup screen (X toggles it, like the other missions).
- **Snippy**: runs the mission. She counts you in, plays each pattern, and tells you how the round went. Her count-in reuses her existing number clips (one to four), which already have your Snippy effect.
- **Commander V-Ger** (suggested): the Engineering Deck has no characters yet, so I suggest V-Ger lives here. As science officer, V-Ger listens to the engine's harmonics ("Resonance at 80 percent"). V-Ger's pet Fluffernaut shrieks when the engine backfires, which gives misses a funny sound. A short line from V-Ger at a few milestones, not every round.

## Keys

The Keys row in setup offers:

1. Bottom Row: z x c v b n m comma period (default)
2. Home and Bottom Rows
3. Number Row: 1 to 0
4. Numpad (optional, for players who have one)
5. All Letter Rows

New keys arrive a few at a time inside each key set, so a new player never faces all nine at once:

- Bottom Row: Level 1 uses v and m (the pointer fingers reaching down), Level 2 adds c and comma, Level 3 adds x and period, Level 4 and up use all of them.
- Number Row: 4 and 7 first, then 3 and 8, and so on outward.
- Each key also has its own sound place: pitch rises and the sound moves from left to right across the keyboard, so z is low on the left and period is high on the right. Over time players learn a key by where it sounds.

## The skill it trains

- Typing at an even pace instead of in bursts. Steady rhythm is what fast typists have.
- Reaching down to the bottom row and back without looking or hunting.
- Listening and short memory: hearing a pattern of keys and playing it back.

## Modes

1. **Warm Up**: one cylinder. Snippy names a key and you press it on every beat for 8 beats. Pure timing, nothing to remember.
2. **Call and Response** (the main mode): Snippy plays a 4 beat pattern of keys, then you play it back on the next 4 beats.
3. **Firing Order** (could come in a second build): a word is spoken and spelled, then you type it one letter per beat, for example "box" or "zinc". Needs letters from all rows, so it uses the All Letter Rows key set.

## How a round plays, second by second

Example: Call and Response, Level 1, Bottom Row, 60 beats a minute (one beat each second).

| Time | What you hear | What you do |
|---|---|---|
| 0.0 s | Snippy: "Round 1 of 8. Listen." | Nothing. |
| 2.0 s | The engine starts idling: a low hum that wobbles because it is out of tune, and a soft click on every beat. | Nothing. |
| 2 to 5 s | Count-in. Snippy says "one, two, three, four", one number on each click. | Feel the beat. |
| 6 to 9 s | The call. On each beat a cylinder fires: a piston thump with that key's pitch, and Amelia's letter clip: "V, V, M, M". V sounds a little left of centre, M a little right. | Listen. |
| 10 and 11 s | Two breath beats (Levels 1 and 2 only). The click changes to a brighter tick and Snippy says "Your turn". | Get your fingers ready. |
| 12 to 15 s | Your bar. The bright tick keeps going. | Press V, V, M, M, one on each tick. |
| 16 s | The engine idles. Snippy sums up: "Four out of four. Right on the beat." | Nothing. |
| about 18 s | Next round starts, either by itself or when you press Enter (a setup choice). | Press Enter if you chose that. |

One round takes about 18 seconds at Level 1. A play is 8 rounds, about 2 and a half minutes. Higher levels drop the breath beats and run faster, so rounds get shorter.

### Feedback during your bar

Nothing is spoken while you play, because speech would land on top of the beat. Every hit answers with a sound right away:

- **Right key, right on the beat (Perfect)**: the cylinder fires cleanly, plus a tiny sparkle.
- **Right key, close (Good)**: the cylinder fires cleanly.
- **Right key, a bit off (OK)**: the cylinder fires with a small rattle.
- **Too early or too late to count**: the engine coughs.
- **Wrong key**: a metal clank (the Incinerator's clank sounds can be reused).
- **No press on a beat**: the cylinder stays silent and the engine coughs.
- **Press on a rest** (Level 3 and up, where some beats are silent): a soft clank.

### Feedback after your bar

Snippy says one short line:

- How many you got: "Three out of four."
- Which way you drift, when your average is clearly off: "You're rushing a little" (early) or "You're dragging a little" (late).
- Wrong keys by name, so the player learns: "That was X. You needed C."
- Space between rounds replays the last pattern and says how tuned the engine is.

### The engine meter

- The engine's hum is the score you can hear. At 0 percent it is two tones wobbling against each other. As you play in time the wobble slows and the tones merge. At 100 percent it is one clean tone with a soft harmony on top.
- Perfect adds 4, Good 3, OK 1. A cough or clank takes off 2.
- Snippy marks 25, 50 and 75 percent. V-Ger reacts at 50 and 100.
- The meter never falls below zero and nothing ends the play early, unless the player turns on Engine Stall (see Difficulty).

## Difficulty and protecting beginners

You found the end of Incinerator Stage 2 too fast for starting players. This mission is built the other way round: it starts slow and only gets faster when the player chooses.

### Levels

| Level | Name | Default tempo | Pattern |
|---|---|---|---|
| 1 | Idle | 60 a minute | 4 beats, 2 keys, every beat played, breath beats, letters spoken |
| 2 | Warm | 70 | 4 beats, up to 4 keys, breath beats |
| 3 | Cruise | 80 | 4 beats, up to 6 keys, some silent rest beats, no breath beats |
| 4 | Full Throttle | 90 | 8 beat patterns, all keys |
| 5 | Overdrive | 100 | 8 beats, some pairs of quick half-beat presses (like typing a short burst) |

### Timing windows

How far from the beat a press can land, in milliseconds (a thousandth of a second), either side:

| Timing setting | Perfect | Good | OK |
|---|---|---|---|
| Relaxed (default) | 80 | 160 | 250 |
| Standard | 50 | 100 | 170 |
| Precise | 35 | 70 | 120 |

At fast tempos the windows shrink so they never overlap the next beat.

### Built-in protection

- Every round starts with a count-in. Nobody is thrown in cold.
- The first round of every play is a warm-up that does not count.
- Tempo never speeds up during a play. A setup option "Speed up each round" exists but is off by default.
- Engine Stall is off by default. When turned on, the engine stalls after a round with fewer than half the beats right, once it is 25 percent tuned, and you play the same round again with 10 percent less tuning (v3.190.0; before that it had to fall to 0 percent, which hardly ever happened).
- Timing calibration (below) means slow speakers or Bluetooth headphones do not make every hit sound late.

## Timing calibration

Bluetooth headphones and some sound cards add a delay of 100 to 250 milliseconds. Without fixing it, a player hitting exactly on what they hear would be judged late every time.

- Setup has a row "Calibrate timing". Enter starts it: 8 clicks at a steady pace, and you tap Space with each click.
- The game takes the middle value of your taps, ignores wild ones, and saves the result. Snippy says, for example: "Your sound arrives about 120 milliseconds late. I'll allow for that."
- It is saved in your settings and can be redone any time, for example after switching headphones.
- The first time anyone opens Engine Tuning, the game offers to calibrate.

## Setup menu

Each row announces its place, for example "Level, 2 of 9". Up and Down move between rows, Left and Right change a value.

1. Mode: Warm Up, Call and Response, Firing Order (if built)
2. Level: 1 to 5
3. Keys: Bottom Row, Home and Bottom Rows, Number Row, Numpad, All Letter Rows
4. Tempo: Auto (follows the level), or 50 to 140 a minute in steps of 10
5. Call voice: Letters and tones (default), Tones only
6. Timing: Relaxed, Standard, Precise
7. Between rounds: Wait for Enter (default), Automatic
8. Calibrate timing: Enter to start, and it says your current setting
9. Start Engine Tuning

Speed up each round and Engine Stall could be rows 10 and 11, or sit together in one "Challenge" row. I lean toward one Challenge row (Off, Speed up, Stall, Both) to keep the menu short.

## Controls during play

- Your key set: fire cylinders.
- Space: between rounds, replays the last pattern and says the engine percent. During a bar, Space does nothing and costs nothing. The keys you play never include Space, so it is free for this.
- Enter: starts the next round (when "Wait for Enter" is chosen) and skips the briefing.
- Escape: leave at any time, no penalty.
- Key repeat from holding a key down is ignored, as in every other mission.

## Results screen

Follows the standard for every mission:

- It speaks a prompt: Enter returns to setup, Escape goes to the hub, Down Arrow reviews the score.
- Lines to review: accuracy, counts of Perfect, Good, OK, missed and wrong, your timing habit in plain words ("slightly early on average"), engine percent reached, Data Blocks earned, and your best for this mode, level and key set.
- Typed keys are cleared after each round and at the end, so the results screen never reads them back (the fix the Incinerator needed).

## Scoring and rewards

Suggested amounts, easy to change:

- Score: Perfect 3, Good 2, OK 1.
- Data Blocks: 1 for each Perfect or Good hit (up to 28 in a Level 1 play, since the warm-up round does not count), plus a finish bonus of 5 times the level.
- First time you reach 100 percent on a level: 10 bonus Data Blocks.
- Saved in `mission_records["D02-ENGINE"]`: plays, best score per mode, level and key set, best engine percent, and your timing calibration.
- Each finished play counts toward The Core's unlock ("complete 5 missions on this deck"). Not enforced while it lives in the Arcade.
- Later idea from the deck plan: a perfect play could earn a Logic Shard for the Upgrade Bench, once that exists.

## Where it sits for testing

- A new Arcade item, "Engine Tuning", next to the Incinerator.
- Code: a new file `mission_engine.js`, a setup screen in `kc_hub.js`, its key handling in `kc_input.js`, and data in `kc_data.js`, the same layout as the Incinerator and Crew Comms.
- Version 3.66.0.

## Music and the beat

### The game makes the beat itself

- The music player today (`kc_bgm.js`) plays tracks through ordinary audio elements. They cannot be started or kept in time to the millisecond, and a Suno track's tempo is never exactly a round number. A rhythm game judged against a song would drift and feel unfair.
- So the game builds the beat in Web Audio, the same tool that makes the Incinerator's heat sound. It can schedule sounds to the exact sample and needs no files.
- The engine groove is the music while you play: a piston thump on each beat, a soft steam hiss between beats, and the tuning hum underneath. It matches the deck plan's hub sound (steam, clanking metal, bass hum).

### Where Suno music fits

- Your own Suno tracks play on the setup screen, during the briefing and on the results screen, as a new mission style `bmu_engine`.
- When a play starts, the music fades out over the first count-in. It fades back in on the results screen.
- I do not recommend playing Suno music under the rounds. Even at the right tempo it would slowly slip against the game's beat.
- A possible later step: a Suno track at a known tempo, cut into a short exact loop and played through Web Audio so it locks to the game's clock. Worth trying only if the plain engine groove feels too bare once you have played it.

### Suno prompt for the menu music (when you get to it)

`instrumental steady engine room groove, warm analog synth bass, muted funky guitar, soft mechanical percussion, steam hiss texture kept quiet, confident and smooth, 95 bpm, clean mix, no sudden hits, no sirens, no beeps, no vocals`

I would add this to the mission music plan once you approve.

## Audio it will need eventually

The first build uses screen reader lines for all speech and Web Audio for the beat sounds, so it is fully playable with nothing rendered. Later, with your go and a dry run first, one take per clip:

| What | Voice or source | Rough size | Rough credits |
|---|---|---|---|
| Mission intro | Amelia | about 800 characters | 800 |
| Round lines, summaries, timing tips, milestones (about 22 short lines) | Snippy, then your Reaper Snippy effect | short lines | 900 |
| Harmonics comments (about 8 lines) | V-Ger | short lines | 400 |
| Sound effects: engine start, engine stall, two backfires, fully tuned purr, Fluffernaut shriek | ElevenLabs sound effects | 6 to 8 sounds | 250 to 350 |
| Count-in | Snippy's existing one to four clips | already have | 0 |
| Letter calls | Amelia's existing letter, comma and period clips | already have | 0 |
| Wrong key clank | The Incinerator's clank sounds | already have | 0 |
| Click, piston, rattle, sparkle, tuning hum | Made by the game | none | 0 |
| Menu music | Your Suno tracks, `bmu_engine` | 3 or 4 tracks | Suno |

Total voice and effects: about 2,400 credits. The account had about 47,000 left at the last check.

Letter clips need their leading silence trimmed so the letter lands on the beat. The game can measure that when it loads them, so no re-render is needed.

## Things I will test before showing you

- A timing test that feeds the game key presses at known offsets and checks each is graded right, at every tempo and timing setting.
- That the screen reader is silent during bars and typed letters do not echo. If your screen reader still speaks each typed letter, I will look for a fix and tell you what I found.
- That the music fades out and back in cleanly.
- Played through muted in the browser pane, which I close afterwards.

## Questions for you

1. Engine Tuning as the next mission, or a different one?
2. V-Ger as the Engineering Deck's character, appearing here?
3. Music: pause Suno music during rounds and let the game's engine groove carry the beat?
4. Engine Stall off by default (no failing unless the player turns it on)?
5. Rewards as suggested above, or different amounts?
6. Firing Order (words on the beat) in the first build, or later?
