# On Hold: Johnny Dynamite's call-in show

Brian, 1 and 2 January 2027. Johnny Dynamite (ElevenLabs "Johnny Dynamite - Vintage Radio DJ") is a clueless but kind human radio host. His hold music is really an AI, Holdee Line, who wants to write her own song and have somebody hear all of it. Johnny thinks she is an old tape machine. She changes notes to be noticed. She is set free at the end of Level 9. It leaves room for a Chatbot Chronicles episode.

- Holdee's voice: Sally Ford (kBag1HOZlaVBH7ICPE8x), Brian's choice, inside a phone line (voice/tools/hold_fx.py), clear after she is released. "She", since Sally is a woman.
- Name: Brian changed Holden to Holdee Line on 2 January 2027, because Holden is a man's name. Spelled "Holdee" in the recordings, which sounds right.
- Levels 4 to 9 went live in v3.240.0, and the recorded story in v3.241.0: intro, scenes, Johnny's talk on Level 5, and the ending after Level 9.
- Script: voice/scripts/hold_story.txt, approved by Brian. Record with voice/tools/hold_story_render.py, then voice/tools/hold_story_export.py. Listen copies: voice/listen/hold/story.
- Songs: only melodies older than 1926, or settled to be free. "Name That Tune" is a TV show, so the game is called Bid a Note.

## Fix list from Brian's play test (started 2 January 2027)

ALL BUILT in v3.242.0, 2 January 2027. Rules chosen: 5 rounds missed on the first answer fail a run (not Levels 7 and 8), a failed run isn't a finished one, and Johnny's hold_talk_8 plays. Title for 40 show points: The Human Jukebox.

Level 1:
1. The screen reader says "Press S, or D" in the first 3 rounds, once the tunes have played, to remind players what to do. (He wrote "after the first 3 round"; his Level 2 note, "again for the first 3 rounds", shows he means during each of them.)

Level 2:
2. The same in the first 3 rounds: "Press the number of the note that was different, 1 through 5."

All levels:
3. The same reminder of the keys in the first 3 rounds of every higher level too. Today the key is only said after a long wait.
4. The mission should fail if the player makes too many mistakes, instead of just going on. Work out a rule to suggest when he is done: how many misses, whether the first levels are gentler, what is paid (The Crossing pays the right answers of a failed run), whether a failed run counts toward the 3 finished runs that rescue (in The Crossing it does not), who says it (Johnny or Holdee, a new line costs credits), and whether the other away missions should do the same.

Level 6:
5. Move the distracting sounds (phones, jingles, the drummer) out of the center. Start them at the center, then as the player improves make them wider and louder, with a random width each time, and sometimes alternating from side to side. The tune stays in the center. To work out for the suggestion: players with one ear or speakers hear no width, so for them only the loudness climbs; and sounds away from the tune can be easier to ignore, so the loudness must carry the difficulty too.

Level 7 (and 8, which is the same game):
6. After the notes play, the screen reader says to use Up and Down Arrow for the choices and Enter to select. (First 3 rounds, like item 3. Today it only comes after a long wait, or when Enter is pressed with no title chosen.)
7. While the titles are up, let the player press a number to hear the song again with more notes: they chose 3, didn't get it, and go up to 5 for the second playing. It shouldn't affect the title they are on. Brian wants this EVALUATED.
   Evaluation: it works. The number keys are free while the titles are up, and the chosen title stays put. Suggest: the round is scored by the most notes heard, so going from 3 to 5 pays what a bid of 5 pays; Space repeats the same number for no extra cost; a smaller number may be played, but doesn't raise the points again; the most allowed at that step still applies. A wrong title still adds three notes and pays no show points.
8. BUG, round 10: Brian missed the first 2 choices, and when he tried to pick the right song, no title was announced before he made the selection. Cause: after two misses the round is over (the answer is told, and the state is KNOWN), so Down Arrow says nothing, Up Arrow only repeats the message about Space and Enter, and Enter just goes on, which on round 10 ends the run. It can happen in any round, and on Level 8 too. It is the same kind of dead key as v3.239.1 fixed for the answer keys (_retry only covers type "key", not "menu"). Suggested fix: after two misses, the arrows still read the title that is left, and Enter on it says "That's it" and goes on, as practice with no points.

Levels 7 and 8, who they are for:
9. Some players won't know these songs (young, or not from America). Brian thinks these rounds may need to leave advancement and point collection, and give some other title or reward instead. He finds the game very fun, so it stays.
   To suggest when he is done: make 7 and 8 bonus levels. They never fail (so item 4 skips them) and aren't needed for the story, a rescue or a best score in the reports. Finishing one still pays the normal finishing Data Blocks, so nobody loses by trying. Show points and the best score stay, for fun, and earn a title by show points (for example, one for a first finish and a better one for a high score). The scenes for 7 and 8 must still be reachable for everybody, or Holdee's story has a gap. Check how _score, the 3 finished runs, the Workout (_pick), the Story scenes and the instructor report treat the two levels today.

Level 9:
10. It is too hard to tell which is the horn and which is the music box. The horn doesn't sound like a trumpet, and players will get confused. Brian wants SUGGESTIONS so the player quickly knows which is which, and can then focus on the right one.
   To suggest when he is done:
   - Play the one to follow alone first: its first two or three notes (or a short fixed signature, so the tune isn't given away) right after the screen reader names it, then both together.
   - In the first 3 rounds, introduce both by name and sound: "Music box", its sound, "Horn", its sound.
   - A brighter, brassier horn with a real trumpet attack, in place of the soft low one, or an instrument nobody can mistake for a music box. Make two or three free samples for Brian to choose from.
   - Start the one to follow a beat early in the easier steps, so the ear locks on.
   - Keep the sides apart longer (headphones), and always give the same instrument the same side in the first steps.

Whole mission:
11. Make the AI's speech 20% faster. Read as Holdee Line (the coordinator told Brian so). Free: speed up the recorded clips without changing the pitch (ffmpeg atempo=1.2, before the phone effect in hold_story_export.py), all 16 of her lines. No new recording.
