# On Hold: Johnny Dynamite's call-in show

Brian, 1 and 2 January 2027. Johnny Dynamite (ElevenLabs "Johnny Dynamite - Vintage Radio DJ") is a clueless but kind human radio host. His hold music is really an AI, Holdee Line, who wants to write her own song and have somebody hear all of it. Johnny thinks she is an old tape machine. She changes notes to be noticed. She is set free at the end of Level 9. It leaves room for a Chatbot Chronicles episode.

- Holdee's voice: Sally Ford (kBag1HOZlaVBH7ICPE8x), Brian's choice, inside a phone line (voice/tools/hold_fx.py), clear after she is released. "She", since Sally is a woman.
- Name: Brian changed Holden to Holdee Line on 2 January 2027, because Holden is a man's name. Spelled "Holdee" in the recordings, which sounds right.
- Levels 4 to 9 went live in v3.240.0, and the recorded story in v3.241.0: intro, scenes, Johnny's talk on Level 5, and the ending after Level 9.
- Script: voice/scripts/hold_story.txt, approved by Brian. Record with voice/tools/hold_story_render.py, then voice/tools/hold_story_export.py. Listen copies: voice/listen/hold/story.
- Songs: only melodies older than 1926, or settled to be free. "Name That Tune" is a TV show, so the game is called Bid a Note.

## Fix list from Brian's play test (started 2 January 2027)

SAVED ONLY: don't build until Brian says he has finished testing On Hold.

Level 1:
1. The screen reader says "Press S, or D" in the first 3 rounds, once the tunes have played, to remind players what to do. (He wrote "after the first 3 round"; his Level 2 note, "again for the first 3 rounds", shows he means during each of them.)

Level 2:
2. The same in the first 3 rounds: "Press the number of the note that was different, 1 through 5."

All levels:
3. The same reminder of the keys in the first 3 rounds of every higher level too. Today the key is only said after a long wait.
4. The mission should fail if the player makes too many mistakes, instead of just going on. Work out a rule to suggest when he is done: how many misses, whether the first levels are gentler, what is paid (The Crossing pays the right answers of a failed run), whether a failed run counts toward the 3 finished runs that rescue (in The Crossing it does not), who says it (Johnny or Holdee, a new line costs credits), and whether the other away missions should do the same.

Level 6:
5. Move the distracting sounds (phones, jingles, the drummer) out of the center. Start them at the center, then as the player improves make them wider and louder, with a random width each time, and sometimes alternating from side to side. The tune stays in the center. To work out for the suggestion: players with one ear or speakers hear no width, so for them only the loudness climbs; and sounds away from the tune can be easier to ignore, so the loudness must carry the difficulty too.
