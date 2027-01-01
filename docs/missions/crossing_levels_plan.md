# The Crossing: ideas for Levels 4 and 5

**Status: suggestions for Brian, 31 December 2026. Nothing is built.**

1. **Busy Street** (suggested for Level 4). Two vehicles pass at once, later three or four, in both directions and at different times. The screen reader names one. Press Enter when that one is right in front of you. Trains following one moving sound among others. The named one gets quieter and the passing moments get closer together. Free.
2. **Yellow Light** (suggested for Level 5). One vehicle slows down or speeds up where you can hear it, then goes silent behind the building at its new speed. Press Enter when it should be in front of you. Trains updating a prediction. The change gets smaller and comes later, and the silence gets longer. Free.
3. **The Turn.** A vehicle comes toward you, then turns left, turns right or goes straight on. Arrow keys. Trains hearing a change of path. Free. Needs another task with One Ear, and it is the closest to real street crossing, so the warning in How to play matters most here.
4. **Lost in Traffic.** Busy Street, but the named vehicle also goes silent while the others keep going. Free. The hardest, and mostly a mix of Level 3 and idea 1.

Optional spoken openings: about 300 credits for both levels. Best written together with the rest of the mission's dialog.

Parked (Brian): timing feedback in milliseconds, such as "340 milliseconds late".

## Brian's choice, 31 December 2026

- Level 4 is Busy Street. Built in v3.234.0.
- His idea for Level 5: a spaceship comes to the center, then flies off in a direction. Press the arrow key for it as soon as you can tell. When you are right, it changes direction. It measures how fast you recognize the direction as well as whether you are right.
- His idea for Level 6: traffic going left or right. Feedback sent, nothing built.
- Suggested: traffic first (two directions, Level 5), then the spaceship (four directions, Level 6). Time each answer from the moment it starts to move. A wrong key adds time, so that guessing never pays. One Ear: coming closer or going away.

Brian said yes to all of it. Levels 5 (Traffic) and 6 (The Ship) were built in v3.235.0. Five is not a fixed number of levels. Ship sounds: ship_1 to ship_3, and he picks (ship_2 is in the game: CROSS.ship in mission_away.js).

## Backstory ideas, for Brian to choose from (nothing recorded)

1. **It's All TerraByte** (suggested). The street has had no traffic for thirty years. Every vehicle is TerraByte, rolling around the block so that the signal has somebody to stop. In "Vanifest Destiny" Jerry hears a mildly anxious bicycle behind them, and it is TerraByte's new sound pack, Retro Mobility Pack, Volume 3. The ship is Volume 4, and he can't steer it.
2. **The Longest Lunch** (suggested as the ending of 1). The man who set the signal to wait went to Mac Taco King. He is still in line, because Unit 42 takes one order at a time. She comes out with his lunch, thirty years later.
3. **Nobody Told the Ship.** The ship overhead wants to land, but the signal says wait, and the pilot is very polite. When you type walk, it lands, and the pilot asks for the bathroom.
4. **The Haiku Signal.** With nothing else to do, the signal writes haikus about traffic. Ties in with the traffic ticket haiku that Deiter reads in "No More Prime Service".

## Brian's two new ideas, 31 December 2026 (feedback sent, nothing built; the backstory waits for these)

- **Zigzag Ship.** The ship doesn't come back to the center. Each right arrow key makes it turn on the spot and go another way, past you, over you and behind you. Suggested: a slower ship, inside an invisible room so that it never drifts out of earshot, and only turns that stay in the room. Suggested as Level 7, with The Ship kept as the warm-up. With One Ear there is no zigzag to hear, so that keeps Level 6's task.
- **Frogger.** Lanes of traffic, each with a repeating pattern to work out. Up Arrow hops to the next lane, in the gap. Suggested as Level 8: a wind-up toy frog makes the crossing, never the player, with a safe island after every lane, and one lane heard at a time. A hit is a bonk and another try. How to play says today that the mission never asks whether it is safe to cross, so that line has to change, and the warning has to be said before the level too.

Built in v3.236.0: Level 7, Zigzag, and Level 8, Mini TerraByte (Brian's idea instead of the toy frog). One lane in each round. The backstory comes after his test.

## Two-way street, Brian's idea, 1 January 2027 (feedback sent, nothing built)

Brian: Level 8 is fairly easy to work out, because everything goes the same way. He wants traffic both ways, about 30 seconds of listening, and one direction whose pattern repeats twice while the other goes around once.

- Suggested as Level 9, with Level 8 kept as the warm-up. Free.
- The short pattern (5 to 8 seconds) goes around twice while the long one (10 to 16 seconds) goes around once. So each long loop has two gaps that sound open, and only one is.
- Level 8 is also easy because you can hear a vehicle about 2.4 seconds before it passes, and crossing takes 1 second: a quiet moment is enough, without the pattern. On Level 9 they should be audible for about 1 second only.
- Later steps: three short loops to one long one, so a guess is right one time in three instead of one in two.
- Car and truck one way, streetcar and bicycle the other way, so that it also works with One Ear.
- 6 rounds instead of 10, and 4 right to rescue, because each round takes 30 seconds or more.

Built in v3.237.0 after Brian's yes: Level 9, The Two-Way Street. Crossing takes 2 seconds there, so that one vehicle in the middle spoils a whole gap. Level 8 speeds up with every right answer (gap, speed, warning and distance between vehicles). Milliseconds everywhere in The Crossing, so nothing is parked any more.

## Backstory, second round, 1 January 2027 (ideas for Brian, nothing recorded)

Brian: TerraByte has to be part of the story, because Levels 8 and 9 steer his little model. The spaceship stays.

1. **The Button** (suggested). The signal has a button on the far side, and in thirty years nobody has pressed it. TerraByte wants to, but the signal says wait, and he follows rules. So he builds a tiny model of himself and sends that. His own wheels squeak too loudly for him to hear the traffic, so he needs the player's ears: first to learn the street (Levels 1 to 5), then to send Mini across (8 and 9). The spaceship is the lunch delivery from Mac Taco King, zigzagging because it has been looking for the address for thirty years. Ending: Mini presses the button with his head, bonk, the player types walk, and TerraByte finally crosses, looking both ways twice.
2. **Mini Ran Away.** The model rolls off to see the world, and the signal is his first friend. TerraByte is the worried father on the curb. Ending: he crosses for the first time in his life, to fetch him.
3. **It's All TerraByte, with Mini.** All the traffic is TerraByte with his sound packs, so he keeps running over his own model and apologizing. Ending: he can't stop, because nobody has told him he may.

## The Button is chosen, 1 January 2027

Brian chose The Button, told by TerraByte, with dialog before each level that builds up to the ending. Draft script: voice/scripts/cross_story.txt (not in git), 33 lines, 3,325 characters: TerraByte 2,582, the signal 421, Unit 42 322. Sent to him for approval with these proposals: Bill (pqHfZKP75CvOlQylNhV4) as the signal; each scene plays the first time its level is started, and Enter skips it; passing any level opens the next mission as now, but the ending waits for Level 9. Nothing recorded or built.

**Recorded and live in v3.238.0, 1 January 2027.** Brian approved the script, Bill as the signal, and the ending on Level 9. 3,325 credits, no clip redone. Tools: voice/tools/cross_story_render.py and cross_story_export.py.

## Fix list from Brian's play test, started 1 January 2027 (HOLD: fix nothing until he has played the whole mission)

Level 1:
1. The signal's "Wait" (cross_1_a) seemed far to the right and was not very long. It is placed at 45 degrees and lasts 0.3 seconds.
2. Perhaps let TerraByte talk a little first, and have the "Wait" come after that.
3. Tell players to use the arrow keys for the way the vehicles travel, both in TerraByte's spoken intro and through the screen reader. (New or changed spoken lines need the script, the exact cost and his yes first. Today the round only says "A car. Press Space." after the first rounds.)

Level 2:
4. Brian's Bluetooth headphones: when he presses exactly on time by ear he is always about 100 ms late, and he has to press early for 0 ms. He calls it an observation, not sure it should be fixed. What the code does: KC.ear.lag() takes off the delay the browser reports (outputLatency + baseLatency), so the 100 ms is what the browser doesn't know about, or his reaction. Possible fix: use Engine Tuning's calibration (settings.engine.offset, same player and headphones), or its own short one. It would matter on Levels 2, 3 and 4, in the times of 5, 6 and 7, and a little on 8 and 9. Check that an offset measured in Engine Tuning doesn't already include the reported delay, or it would be taken off twice.
5. He is leaning towards Up Arrow in place of Enter for "right in front of you", since the later levels use all four arrows (Levels 2, 3 and 4). That touches the screen reader lines, How to play and the level texts; no recorded line says Enter.

Setup screen:
6. A setup option to replay the TerraByte scenes, since each one plays only the first time its level is started. Idea to offer: a "Story scene" row with "first time only" and "every time"; set to every time, the scene for the chosen level plays again before round 1. Free. Order Up has the same first-time-only scenes (its opening, Levels 4 and 5), so ask whether it should get the row too. The ending on Level 9 could be covered as well.

Level 3:
7. TerraByte should say how the level is played, not only the screen reader: it goes silent behind the building, and you press the key when it should be right in front of you. Brian asked for this on Level 1 too (note 3), so check every scene when rewriting: today none of TerraByte's scenes names a key. Write the key he settles on (note 5, Up Arrow or Enter) before recording. Needs new lines, the exact cost and his yes.

Liked: TerraByte's whispering works great. Keep the whisper tags.

8. Level 3 timing, checked 1 January 2027 (not changed, on hold). Brian is 300 to 400 ms early even when he waits, and "right in front" seems close to the moment the sound comes back. He is right that it isn't in the middle of the silence. In _pass the silence runs from `gap` seconds before the center to a fixed 0.6 seconds after it, so the center is always 0.6 seconds before the sound returns, whatever the silence. Lead-in silence by step: 0.5, 0.7, 0.9, 1.1, 1.3, 1.5, 1.8, 2.1 seconds. Pressing in the middle of the silence is scored early by 250 ms at step 4, 350 at step 5, 450 at step 6, 750 at step 8 (and 50 ms late at step 1). The moving sound itself is right: a steady speed, and zero is the true center.
   Suggested fix: make the silence even on both sides, [before - gap, before + gap], with `after` at least gap + 0.9 so it is heard coming back. The time to hold it in your head stays the same, so the difficulty does too; the longest silence becomes 4.2 seconds. Free.

Level 4:
9. After the signal's last "Wait" (cross_4_d), TerraByte should remark on it, before he goes on with "Follow the one you are told to" (cross_4_e). Needs a new or changed line, the exact cost and Brian's yes.

The signal, on every level:
10. Its voice should be mechanical, or better, sound like a real APS (accessible pedestrian signal), because many blind people hear those at crossings. Options to offer:
   - Put the recorded Bill clips through a speaker-box effect (free, no new recording).
   - Add APS sounds: the slow locator tick, about once a second, under its scenes and while it says "Wait", and the rapid ticking at the ending when it says "Walk". Both can be synthesized for free. Check the real timings before building.
   - Together with note 1: a longer "Wait", nearer the middle.
   Keep the ticks out of the rounds themselves: nothing may sound like real crossing training, and they would cover the traffic.

Level 5:
11. TerraByte's scene should tell players better what to do (needs a changed line, the cost and Brian's yes). Same idea as notes 3 and 7.
12. Jumping the gun and guessing. Brian wants players to wait until they know, and wants to consider failing the mission for guessing. How it is today: every vehicle waits a random 0.7 to 1.8 seconds (Level 7: only before the first turn; after that the ship turns the moment the right key is pressed). A wrong key, or a key before it moves, adds 500 ms and the round can't count as right, but nothing else happens: you can press again at once, the round still earns 0.4 of its points, and three finished runs count as a pass. A lucky key from 50 ms after it moves counts as right, sooner than anybody can hear a direction. Two choices, four in a row: a pure guess gets a clean round 1 time in 16.
   Suggested, for Levels 5, 6 and 7:
   a. The wait varies more, about 0.5 to 3 seconds.
   b. A key before it moves, or in the first 150 ms or so, is a false start: that one starts over, with a new wait and a new direction.
   c. Two wrong keys or false starts in a round end that round as a miss, with no points.
   d. Three rounds lost that way end the run: the mission fails, it doesn't count towards the three finished runs, and TerraByte says why. Right answers still pay. This breaks the no-lose habit of the away missions, so it is Brian's choice (asked 1 January 2027).

Level 6:
13. The ship's delay before it moves should vary, the same as on Level 5. Today it uses the same random 0.7 to 1.8 seconds. Covered by 12a (0.5 to 3 seconds).
14. Unit 42 should explain the joke a little more (cross_6_a: "Delivery for the crossing signal. One lunch. It was ordered thirty years ago. It is still warm. Please do not ask."). My reading: make it clear that this is the lunch of the man who set the signal to wait and went to lunch thirty years ago, that Unit 42 takes one order at a time at Mac Taco King, so it has only now been served, and that she is flying it here herself. The intro never mentions the man, so a player meets him for the first time in the signal's line, cross_6_c. Needs a new line, the cost and Brian's yes.

Open question: may a run fail after three rounds lost to guessing (12d)? Not answered yet.

15. The signal's voice must be "Bill the Ancient One" (QPRY8gLO0Aik2vBYPfHe) from Brian's library, not the stock Bill (pqHfZKP75CvOlQylNhV4), whom he uses for reading the Bible and as the narrator of the FAFTB basic podcasts. So every signal clip is recorded again: 10 clips, 421 credits with today's words (more if the "Wait" or other lines change). It replaces reusing the old clips in note 10; the mechanical or APS sound goes on top of the new voice.

Level 8:
16. TerraByte's scene (cross_8_a) should tell the player to press Up Arrow when it is "mostly" safe to cross. Blind players can't see the quotes, so the voice has to land the joke. Ideas for the script:
   - A pause and a whisper: "Press Up Arrow when it is safe. [long pause] [whispers] Mostly safe."
   - Somebody catches it: "Press Up Arrow when it is mostly safe." Signal: "Mostly?" TerraByte: "[whispers] Mostly."
   - TerraByte defines it: "Mostly safe. That is a technical term. It means safe, but with a bonk in it."
   Suggested: the second, with the third as his answer, because the question makes everybody hear the word. Keep the pretend street warning before the level in plain words, outside the joke. Needs new lines, the cost and Brian's yes.

17. Level 8 is too easy: Brian isn't "struggling one bit". It does climb (a step for every right answer until the first miss, then a step for two in a row), but checked in the code 1 January 2027, the climb misses the point. In _oneWay a vehicle is heard `warn` seconds before it passes, and `warn` is longer than the time between vehicles (`beat`) at every step (2.4 against 1.05 at the easiest, 0.95 against 0.7 at the hardest). So the next one is always heard coming, except in the real gap. "Press when nothing new is coming" wins at every step, without learning the pattern. The v3.237.0 report said waiting for a quiet moment stops working at the top; that was wrong.
   Suggested:
   a. False gaps in the pattern, as on Level 9: holes that start with silence and are a little too short to cross in. None on the first two steps, one from step 3, two from step 5, three at the top. `warn` must be shorter than those holes. The tell after the second miss names them.
   b. A faster climb: two steps for each right answer until the first miss.
   c. More room at the top: four more steps.
   Free. Check with the robot that a player who only waits for silence fails from step 3 on, and that one who knows the pattern can always pass.

Level 9:
18. The signal must give a better clue for "walk": players are amped up by then. Brian is done testing (1 January 2027) and asked for an evaluation and suggestions of the whole list.

## Proposal for the whole list, sent 1 January 2027, waiting for Brian's yes

New and changed lines: voice/scripts/cross_story_2.txt (not in git), 31 clips, 2,208 credits. Instructions are clips of their own, so One Ear players get the right keys (Up and Down) on Levels 1, 5 and 6.
- Clue: "For thirty years, my sign has said, don't walk. Take away the don't. What is left?" The screen reader asks the same, and a wrong word gets "Type walk."
- Headphone delay: Engine Tuning's calibrated offset already stands in for the browser's reported delay, so KC.ear.lag() should return it when it is set, and never add the two. Put a Calibrate timing row on the setup screen.
- Everything else as noted in 1 to 17.

## Done, 1 January 2027: v3.239.0

Brian said yes to the whole proposal, including a run that fails after three rounds lost to guessing. All 18 points are live. Tested with a robot player on all nine levels, with headphones and One Ear. On Level 8 a player who only waits for a long silence fails from step 3 on, and there is always exactly one safe gap. Waiting for Brian's ear.
