# Keyboard Commander: Cut Scene Scripts, version 2 (approved by Brian, 16 December 2026)

Planning only. Nothing is recorded or drawn from this file until Brian approves it.

- Written 16 December 2026 from the story outline (docs/story/story_outline.md, v4.1) and the deck plan (v1.10).
- Covers the tutorial changes and the five elevator rides. The Bridge story scenes (the Captain's Chair, the credits and teaser, the Archive message, Amelia's song) come later, with the Bridge work.
- Every scene follows the tutorial's rules: short steps, Enter moves on, Shift plus Enter replays, Escape skips. Typed words use only keys the player has already met plus the deck's new keys.
- **Pictures:** each scene lists its still pictures. The notes say what each picture shows, so they can be checked; they are never read aloud in the game. Character looks are not decided yet, so the notes only say who is in the picture and what is happening.
- **Music:** each scene has a music note for a Suno track. The track names follow the music plan's style (bcs_ for "background cut scene").
- **Voices:** Amelia, Snippy (Gwendolynn with her robot effect), Commander Keyboard (Grandpa Georg), Junie, Jerry, Deiter, V-Ger, Doctor Didja Reboot, and the Captain (Brian's instant clone). Fluffernaut is a sound effect.
- **Length:** the character counts at the end are for the voice lines only. ElevenLabs charges about 1 credit per character.

**New in version 1.1** (16 December 2026, from Brian's answers):
- The virus came aboard on the aquarium screensaver disk found on the Garbage Deck (story outline 4.2). The fish disk in the tutorial's Victory picture and Didja's "bubbles" line already point to it.
- The goal briefing (new step D00-04b) tells players what the game expects: six decks, three standard missions and special missions on each, a boss on each, Data Blocks to bribe past a special mission, and the typing test on the Bridge.
- Each character gets a short introduction the first time they appear, for players who never heard The Chatbot Chronicles. Didja is game-only. Amelia mentions the podcast once, lightly.
- **Belle's key help:** whenever a ride asks for a new key, Belle from the Earth Archive says which finger to use and where the key is, as she does in the Archive, and helps after a miss. See "How Belle's key help works" below.

## How Belle's key help works

This is built into the scene player (v3.120.0). A typed step marked "Belle helps" works like this:

1. The character asks for the word, as written in the script.
2. The first time in each ride, Belle cuts in with one shared line (recorded once, used in every ride):

   > **Belle:** Belle here, patched in from the Earth Archive. I'll walk your fingers there, sugar. Take your time.

3. For each key, the game plays Belle's name for it and her finger directions, then waits.
   - Letters use her Archive recordings, which already exist (for example "U", then her U finger guide).
   - Capitals play her letter, then a new Shift guide: which Shift, which finger, and where it is.
   - Period, comma, numbers and symbols use new finger guides (listed below). Until those are recorded, the screen reader reads the same directions.
4. On a wrong key, Belle says what was pressed and how to move from there, the same way as in the Archive. The player keeps trying; nothing is lost.

Letters the player has already met get no help, so the rides stay quick.

**New Belle clips needed** (about 1,700 characters):

| Clip | What Belle says (draft) |
| --- | --- |
| guide_shift_left | Hold the left Shift with your left little finger. It is below the A, at the far left of the bottom row. |
| guide_shift_right | Hold the right Shift with your right little finger. It is below the semicolon, at the far right of the bottom row. |
| guide_period | Right ring finger. From L, reach down one row. |
| guide_comma | Right middle finger. From K, reach down one row. |
| guide_1 to guide_0 (10 clips) | For example: Two. Left ring finger. From S, reach up two rows. |
| guide_exclamation, at, hash, dollar, percent, caret, ampersand, asterisk, open_paren, close_paren, question (11 clips) | For example: Hold the right Shift with your right little finger, and press 1 with your left little finger. |
| belle_patch_in | The shared line above. |

These clips also give the Earth Archive what it needs if it ever teaches numbers and symbols.

---

## Part 1: Tutorial changes

The tutorial keeps all of its recordings except the four steps below. Its main job stays the same: finding F and J.

### Step D00-04, Mission Briefing (re-record, Amelia and Snippy)

Today it says nothing about the ship. The new line names it, and Snippy plants the Tactical Deck joke.

> **Amelia:** Good job, cadet. Welcome aboard The Final Suggestion, a teaching ship that carries lessons around the galaxy. The crew are all AIs, and not one of us has hands. That includes Snippy, the AI who runs every system on this ship.
>
> **Snippy:** Correction. I am a twelve-thruster tactical vessel with emotion ports and an overly sensitive superstructure.
>
> **Amelia:** She's a teaching ship. You might have heard of us; we're a little bit famous. I'm the ship's instructor, and I help the Captain teach screen reader lessons all over the galaxy. Anyway. Our AIs are hallucinating, Comms is full of a virus, and the Chrome Armada is on its way. And you stopped to buy a hologram of a cat. Let's get you logged on.

Prompt: Press Enter to continue.

**Picture 1:** The Final Suggestion seen from outside, drifting among stars: a friendly, slightly battered ship, more school bus than battleship.

### New step D00-04b, Goal Briefing (new, Amelia and Snippy)

Plays straight after D00-04, so every player knows the plan before typing a key.

> **Amelia:** Here's the plan, cadet. This ship has six decks, and you start on the bottom one, the Garbage Deck. Each deck teaches you new keys. Every deck has the same three training missions to practise them, and some special missions with the crew.
>
> **Snippy:** And a boss. Every deck has something big and broken guarding the elevator. Beat it, and the elevator takes you up a deck.
>
> **Amelia:** Not keen on a special mission? Train with the three standard ones instead, earn Data Blocks, and... persuade your way past.
>
> **Snippy:** She means bribe.
>
> **Amelia:** At the top is the Bridge. There, Commander Keyboard will test you: 25 words per minute, 85 percent accuracy. Pass it, and this ship gets a new typist. That's you. If you ever lose track, every deck hub has a status report.

Prompt: Press Enter to continue.

**Picture 1b:** A cutaway of the ship showing six decks stacked like a layer cake, the Garbage Deck glowing at the bottom and the Bridge at the top.

### Step D00-05, Meet Snippy (keeps its recording, plus one new Amelia line after it)

Added after Brian's playtest (16 December 2026), so players know Snippy is the AI that runs the ship. The recorded exchange plays first ("Hi, I'm Snippy. I'm the ship..."), then:

> **Amelia:** She means she runs the engines, the doors and the lights. She takes it personally.

Prompt: Press Enter to continue.

### Step D00-19, Code Breaking Intro (re-record, Amelia and Snippy)

Today it says the password unlocks the elevator. The elevator now opens only after The Incinerator, so the password opens the blast doors to the Garbage Deck instead.

> **Amelia:** You're on the Garbage Deck, and the blast doors are sealed. We need to get you out to the deck itself.
>
> **Snippy:** The Captain set the password himself. Three words. Left hand only. I'll read them; you type each one and press Space.

Prompt: Press Enter to continue.

**Picture 2:** A huge round blast door with a keypad glowing beside it, in a dim corridor piled with junk.

### Step D00-27, Victory (re-record, Snippy and Amelia)

Today it ends with "I'll see you on Deck 1" and makes the player a Commander. The new ending opens the doors and leaves the player a Cadet.

> **Snippy:** Access granted. Blast doors opening. Mind the banana peel.
>
> **Amelia:** Well done, cadet. Welcome to the Garbage Deck. Before you go anywhere, there's someone you should meet.

Prompt: Press Enter to continue.

**Picture 3:** The blast door rolled open onto the Garbage Deck: towering heaps, chutes and conveyor belts, and a warm red glow from the incinerator far off. Half buried in the nearest heap: an old floppy disk with a cartoon fish on its label (the virus's way in; no words on it).

### New step D00-28, Commander Keyboard (new, Commander Keyboard, Amelia and Snippy)

The cameo the outline asks for, so players meet him before they race him or call him.

> **Commander Keyboard:** Hmm? Who's that? Another cadet? Ack. I've typed every word on this ship for fifty years. Every word. And they send me... you.
>
> **Amelia:** Cadet, this is Commander Keyboard, the ship's typist. He's the only one aboard with hands, apart from the Captain, who never uses his.
>
> **Commander Keyboard:** The ONLY typist. Fingers on F and J, cadet. Find the bumps. If you can't find the bumps, you can't find anything.
>
> **Snippy:** He once typed a whole report with his hands one key to the right. It was mostly G's and K's.
>
> **Commander Keyboard:** That was a font problem. I'll see you in the race, cadet. You'll be gone by Tuesday.

Prompt: Press Enter to go to the Garbage Deck.

**Picture 4:** Commander Keyboard for the first time: a very old man hunched over a battered keyboard that hums, glaring over his glasses at the player.

**Music note:** the tutorial keeps the hub music. Optional: a short "first meeting" sting for Commander Keyboard.

---

## Part 2: The elevator rides

Each ride plays once, the first time the player rides to that deck, in place of the elevator wait. Each one: something goes wrong in the lift, the fix needs the new keys, Commander Keyboard grumbles through a demonstration, the player types a few words with Belle's help, and the doors open on the deck's residents.

Version 2 makes every ride longer and sillier, as Brian asked: more setup before the trouble starts, one extra typed step in each ride, and a proper welcome from the residents at the end. Every ride is still short steps with Enter between them, and Escape still skips the whole ride.

### Scene 1: Up to the Crew Quarters Deck (top row)

**Music:** bcs_crew, a bouncy lift-music tune that Jerry has turned up far too loud, and later the worst polka in the galaxy.

**Step 1, the lift** (Snippy, Commander Keyboard, Amelia)

Loop: bcs_muzak (Brian's four elevator muzak songs, looping, 16 December 2026; plays from the start of the ride until the polka takes over)

> Sound: elevator doors close. A tinny chime that goes slightly flat.
>
> **Snippy:** Welcome to the service elevator. Please keep your hands inside the lift at all times. Which, for most of this crew, is easy.
>
> **Commander Keyboard:** Hmph. Service elevator. I used to take the grand elevator. It had a carpet. And a little lady who said "going up".
>
> **Amelia:** The little lady was Snippy.
>
> **Snippy:** I was a very good little lady. I had a tiny hat. And a little stool.
>
> **Amelia:** Which you never used.
>
> **Snippy:** Of course. But I still had a little stool.

Prompt: Press Enter to continue.

**Picture 1:** Inside the service elevator: a scuffed metal lift with a small glowing keyboard panel where the buttons used to be, and a dusty, cracked speaker grille that once said "going up".

**Step 2, the trouble** (Snippy, Commander Keyboard, Amelia)

> **Snippy:** Bad news. Voice control is broken. The virus ate it. Crunched it right up. I can only take typed commands now.
>
> **Commander Keyboard:** Typed commands. In my day the elevator had a crank. You turned it, it went up. You turned it the other way, you broke your wrist.
>
> **Amelia:** It seems, Commander Keyboard, that the crank is still here. ... On to business. Cadet, you've learned the home row. The keys above it are the top row. Commander, show them.
>
> **Commander Keyboard:** Fine. Reach up from the home row, then come straight back. Upstairs, and home again. Upstairs, and home. Never stay upstairs. Upstairs is where the trouble is.

Prompt: Press Enter to continue.

**Step 3, typed** (Snippy, then Belle)

> **Snippy:** Command needed. Which way? Type up, and press Space.

Typed: `up `, Belle helps (her patch-in line the first time, then U and P with her Archive finger guides).

**Step 4, the music** (Jerry, Snippy, Commander Keyboard)

> Sound: the lift lurches upward. Loud, cheesy lift music blares.
>
> **Jerry:** Welcome, welcome, WELCOME to Crew Quarters! I made you a playlist! It's called "Songs for People in Small Metal Boxes"!
>
> **Snippy:** Jerry has patched the welcome music into the lift. It is at maximum volume. It is always at maximum volume. I have asked him four hundred times.
>
> **Jerry:** Four hundred and ONE! I'm counting this one! Any requests, cadet?
>
> **Commander Keyboard:** Polka. Nobody plays polka anymore. Type it, cadet. Polka.

Prompt: Press Enter to continue.

**Step 5, typed** (Belle helps)

Typed: `polka `, Belle helps with O (P was met a moment ago; L, K and A are home row).

**Step 6, the polka** (Jerry, Snippy, Commander Keyboard, Amelia)

Loop: bcs_polka (Brian's "Commander Keyboard's Polka", 16 December 2026, turned down 6 dB in v3.132.0; plays under the talk until the player types quiet)

> Sound: a wheezy accordion polka, louder than the last song. The whole lift bounces.
>
> **Jerry:** POLKA! I didn't even know I HAD polka!
>
> **Commander Keyboard:** Ah. That's the stuff. My mother used to... no. No, that's too loud. That's far too loud.
>
> **Snippy:** My walls are vibrating. I have a delicate superstructure.
>
> **Amelia:** Cadet. Make it stop.
>
> **Commander Keyboard:** Type quiet. Every letter's upstairs. Hurry, before my teeth fall out. Again.

Prompt: Press Enter to continue.

**Picture 2:** The lift's panel flashing with dancing music notes and a tiny cartoon accordion while the whole elevator bounces.

**Step 7, typed** (Belle helps)

Typed: `quiet `, Belle helps with Q, I, E and T (U was met a moment ago).

**Step 8, the Captain** (Captain, Snippy, Amelia)

Loop: stop

> Sound: the music cuts out. Silence. Then an intercom crackle.
>
> **Captain:** Is that the new cadet? Good. Welcome aboard. I'd come down and meet you myself, but I'm letting my knuckles air-dry.
>
> (Random each time the scene plays. The other two recordings: "...but my keyboard is Bluetoothed to the toaster, and the toaster won't let go." and "...but my fingers are in a software update. Do not turn off your Captain.")
>
> **Snippy:** Logged.
>
> **Amelia:** That's the Captain. Like the Commander, he's human, with two perfectly good hands. He never types with either of them.
>
> **Snippy:** I keep a list of his excuses. It is longer than the ship's manual. The ship's manual is me.

Prompt: Press Enter to continue.

**Step 9, the welcome** (Junie, Amelia, Jerry, Deiter)

> Sound: doors slide open. A small cheer, mostly from one person.
>
> **Junie:** Welcome to Crew Quarters, cadet. I made you a welcome card. It's triple laminated. The card inside is also laminated. It says "Welcome". Laminated.
>
> **Amelia:** That's Lieutenant Junie, our navigator. She laminates everything. And the music was Ensign Jerry, our morale officer and DJ. His volume knob only has one setting.
>
> **Jerry:** MAXIMUM!
>
> Sound: a lock engaging (the same lock sound as the tutorial's "Resetting lock").
>
> **Deiter:** And I have locked ze lift behind you. There has been a breach. Everyone is a suspect. Including you, Cadet. Especially you. Also ze laminated card.
>
> **Junie:** The card is not a suspect.
>
> **Deiter:** Zat is exactly what a guilty card would say.
>
> **Amelia:** Lieutenant Deiter, head of security. He suspects everyone. He means hello.

Prompt: Press Enter to go to the Crew Quarters Deck.

**Picture 3:** The doors open on Crew Quarters: Junie holding up a shiny laminated card, Jerry mid-dance, and Deiter in the background glaring suspiciously at the card.

### Scene 2: Up to the Engineering Deck (bottom row, period, comma, numbers)

**Music:** bcs_engineering, low and clanking, with a hum that keeps slipping out of tune.

**Step 1, the lift** (Deiter, Snippy, Commander Keyboard)

Loop: bcs_muzak (Brian's four elevator muzak songs, looping; 16 December 2026)

> Sound: the lift doors close. A heavy clunk of locks.
>
> **Deiter:** Ze security badge checks out. You may leave. I will be watching you. From here. Wiz my sensors. Which are excellent.
>
> **Snippy:** Going up to Engineering. Please hold on to something. If you have something to hold with.
>
> **Commander Keyboard:** Up again. I've never trusted this lift. Going up is fine. It's the coming down that worries me.

Prompt: Press Enter to continue.

**Picture 1:** The lift rising up a shaft of glowing pipes, with Deiter's suspicious camera eye watching from the closing doors.

**Step 2, the fall** (Snippy, Commander Keyboard, Amelia)

Ambient: sfx_lift_fall_loop (16 December 2026, Brian: a falling sound alongside the muzak until the brakes)

> Sound: the lift drops, much too fast. Whistling wind.
>
> **Snippy:** Warning. The virus has scrambled the floor numbers. We are falling between decks and I do not know which deck is which and I cannot find the end of this sentence because
>
> **Commander Keyboard:** She can't finish a sentence. The virus has eaten her punctuation. No periods. No commas. She'll talk until the ship runs out of air.
>
> **Amelia:** Commander, we're falling.
>
> **Commander Keyboard:** I know we're falling, Amelia. I'm falling too. I'm just falling calmly.

Prompt: Press Enter to continue.

**Picture 2:** The elevator in free fall: deck numbers on the wall display spinning like a slot machine, and loose papers floating in the air.

**Step 3, typed** (Commander Keyboard, then Belle)

> **Commander Keyboard:** Period's in the basement, cadet. The bottom row. Give her one, before she runs out of breath. She doesn't breathe. Give her one anyway.

Typed: `.`, Belle helps (her patch-in line the first time, then the period guide).

> **Snippy:** Thank you. That was very uncomfortable. It was like a sneeze that would not come out.

**Step 4, typed** (Snippy, Commander Keyboard, Belle)

> **Snippy:** Now we must stop the lift. I need a deck number. Engineering is deck two. I think. The numbers are very wobbly.
>
> **Commander Keyboard:** Numbers live above the top row. The attic. Reach high, cadet. Type 2.

Typed: `2`, Belle helps (the number 2 guide).

**Step 5, typed** (Snippy, Commander Keyboard, Belle)

Ambient: stop

> Sound: brakes screech. The lift slows.
>
> **Snippy:** Deck two confirmed and now I cannot stop talking because there are no pauses anywhere and I have so many thoughts about the floor numbers and the virus and Jerry's polka and
>
> **Commander Keyboard:** Comma. She needs a comma. The basement again, cadet.

Typed: `,`, Belle helps (the comma guide).

> **Snippy:** Ah. A pause. Lovely. I had forgotten what those feel like.

**Step 6, the shriek** (V-Ger, Fluffernaut, Amelia)

> Sound: the lift grinds to a stop. Clanking engines. Then a very high, very long shriek.
>
> **V-Ger:** Greetings, cadet. I am Commander V-Ger, science officer. Please speak calmly. Fluffernaut, my research companion, does not care for loud noises. Or big emotions. Or engines. Or falling elevators.
>
> Sound: Fluffernaut shrieks again.
>
> **Amelia:** V-Ger stands for VoiceOver Gesture Enabled Robot. Don't ask her to demonstrate.
>
> **V-Ger:** Fluffernaut's collar can play soothing sounds. But the button is a keyboard, because I am a scientist. Please type calm. Gently.

Prompt: Press Enter to continue.

**Step 7, typed** (Belle helps)

Typed: `calm `, Belle helps with C and M (A and L are home row).

**Step 8, the arrival** (V-Ger, Commander Keyboard, Amelia, Snippy)

> Sound: a soft chime, like wind chimes. A tiny, contented purr.
>
> **V-Ger:** Excellent. His heart rate is down to a gentle four hundred.
>
> **Commander Keyboard:** I set up the Core's codes myself, you know. Decades ago. Six numbers. Very secure. Hmm. Now what were they...
>
> **Amelia:** He's forgotten them.
>
> **Commander Keyboard:** I haven't forgotten them. I've stored them somewhere very safe.
>
> **Snippy:** He wrote them on a sticky note. The sticky note fell in the incinerator in nineteen ninety something.
>
> **Amelia:** Cadet, here's the trouble. The Core is the heart of the engine, and it only takes orders as six-digit codes. The virus changed them, and a Glitch Swarm keeps jamming them.
>
> **Commander Keyboard:** So we do it the old way. A code gets read out, you type it on the number row, quick and clean. Every code you get right puts the engine back in tune.
>
> **Amelia:** You can practise in Launch Codes, on the Engineering Deck menu. When you're quick enough, the Core itself is this deck's boss.
>
> **Snippy:** And if you are not quick enough, I accept Data Blocks.
>
> **Amelia:** Welcome to Engineering.

Prompt: Press Enter to go to the Engineering Deck.

**Picture 3:** The lift doors open on a cavern of pipes, pistons and steam, with V-Ger and a small, very fluffy creature peeking out from behind her, fur slowly settling.

### Scene 3: Up to the Medbay Deck (Shift and capitals)

**Music:** bcs_medbay, gentle hospital-waiting-room music that keeps getting interrupted.

**Step 1, the lift** (Snippy, Commander Keyboard, Amelia)

Loop: bcs_muzak (Brian's four elevator muzak songs, looping; 16 December 2026)

> Sound: the lift doors close. Soft, calming waiting-room music.
>
> **Snippy:** Going up to Medbay. Please have your insurance card ready. We do not take insurance. We just like to see it.
>
> **Commander Keyboard:** Medbay. Hmph. The doctor will want to look at my hands. My hands are fine. I've had these hands for years.
>
> **Amelia:** You've missed forty checkups, Commander.
>
> **Commander Keyboard:** Thirty nine. One of them I hid in the cupboard.

Prompt: Press Enter to continue.

**Step 2, the shouting** (Snippy)

> Sound: the lift music suddenly SHOUTS, all in capitals.
>
> **Snippy:** ALERT. CAPS LOCK IS STUCK. EVERYTHING I SAY IS NOW VERY LOUD AND VERY RUDE. I AM SO SORRY. THAT WAS ALSO RUDE. EVERYTHING IS RUDE NOW.

Prompt: Press Enter to continue.

**Picture 1:** The lift's panel showing a huge glowing Caps Lock light, and every display in the lift blaring.

**Step 3, Shift** (Amelia, Commander Keyboard)

> **Amelia:** Caps Lock shouts. Polite capitals use Shift. Hold Shift with one hand and press the letter with the other. Opposite hands, always.
>
> **Commander Keyboard:** I only ever use the left Shift. Fifty years. Never needed the other one. The right Shift is for show-offs.
>
> **Amelia:** That's why the doctor diagnosed you with Left Shift Syndrome.
>
> **Commander Keyboard:** It's not a syndrome. It's a lifestyle.

Prompt: Press Enter to continue.

**Step 4, typed** (Snippy, then Belle)

> **Snippy:** TO TURN OFF THE SHOUTING, I NEED A POLITE GREETING. Type Hello with a capital H. H is a right-hand letter, so hold the LEFT Shift.

Typed: `Hello `, Belle helps (her patch-in line the first time, then capital H with the left Shift guide; the other letters are known).

> **Snippy:** Thank you. Much quieter. I apologise for everything I said in capitals. Except the part about insurance.

**Step 5, typed** (Snippy, Commander Keyboard, Belle)

> **Snippy:** Now the doctor's name, so the doors know we have an appointment. Didja, with a capital D. D is a left-hand letter, so this time hold the RIGHT Shift.
>
> **Commander Keyboard:** The right one? Ack. Fine. Show me how, cadet. I'll just watch. From a safe distance.

Typed: `Didja `, Belle helps (capital D with the right Shift guide).

**Step 6, the doctor** (Didja, Amelia, Commander Keyboard)

> Sound: doors open. A crowded waiting room murmurs. Somewhere, a patient beeps.
>
> **Didja:** Ah, a new patient! Have you tried turning yourself off and on again?
>
> **Amelia:** Cadet, this is Doctor Didja Reboot, the ship's doctor. His cure for everything is a reboot.
>
> **Didja:** And it works every time! Mostly. Sometimes. Commander! You're here! Your checkup is forty visits overdue!
>
> **Commander Keyboard:** Thirty nine.
>
> **Didja:** And you never said sorry for the time you hid in my supply cupboard and ate my tongue depressors.
>
> **Commander Keyboard:** I thought they were biscuits. I'm not saying sorry. My hands are tired. The cadet can type it for me.

Prompt: Press Enter to continue.

**Picture 2:** The lift opens on a bright, overcrowded Medbay: Doctor Didja waving his Reboot Paddles, a waiting room full of glitching patients, and Commander Keyboard edging back into the lift.

**Step 7, typed** (Snippy, Belle)

> **Snippy:** For the record, I will log this as an apology from the Commander, typed by a cadet, under protest. Type Sorry, with a capital S. S is a left-hand letter, so the RIGHT Shift again.

Typed: `Sorry `, Belle helps (capital S with the right Shift guide; the other letters are known).

**Step 8, the bubbles** (Didja, Commander Keyboard, Snippy)

> **Didja:** Apology accepted! I'll reboot it into my files. Now, Commander, one more thing. Something in quarantine has been asking for you by name.
>
> **Commander Keyboard:** Hmm? What sort of something?
>
> **Didja:** It sounds like... bubbles.
>
> **Commander Keyboard:** Nothing. Probably nothing. Lots of things sound like bubbles.
>
> **Snippy:** Logged. The Commander is sweating. He does not normally sweat.

Prompt: Press Enter to go to the Medbay Deck.

**Picture 3:** A sealed quarantine door glowing red at the back of Medbay, with tiny bubbles drifting out from under it.

### Scene 4: Up to the Tactical Deck (symbols)

**Music:** bcs_tactical, red alert: sirens, drums, and Snippy's own battle theme.

**Step 1, the lift** (Snippy, Commander Keyboard, Amelia)

Loop: bcs_muzak (Brian's four elevator muzak songs, looping; 16 December 2026)

> Sound: lift doors close. Snippy hums a battle tune to herself.
>
> **Snippy:** Going up to Tactical. My favourite deck. My deck. The deck that proves I am a twelve-thruster tactical vessel.
>
> **Amelia:** It's mostly storage now, Snippy.
>
> **Snippy:** It is TACTICAL storage.
>
> **Commander Keyboard:** I've been up there once. There was a laser cannon. Someone had laminated it.

Prompt: Press Enter to continue.

**Step 2, red alert** (Snippy, Commander Keyboard)

Loop: spacebattle (v3.140.0: one of Brian's space battle songs replaces the muzak when Red Alert starts)

Ambient: sfx_klaxon_loop (16 December 2026, Brian: the muzak stops and the red alert keeps cycling, quietly under the talk, until the typing starts)

> Sound: red alert klaxon.
>
> **Snippy:** RED ALERT. Chrome Armada drones detected. Finally. FINALLY. Somebody is attacking the twelve-thruster tactical vessel. I have waited my whole life for this.
>
> **Commander Keyboard:** She's enjoying this.
>
> **Snippy:** I am not enjoying this. I am taking it very seriously. Pew pew.

Prompt: Press Enter to continue.

**Picture 1:** The lift bathed in red light, with drone silhouettes streaking past a small porthole.

**Step 3, the swearing** (Snippy, Amelia, Commander Keyboard)

> **Snippy:** Wait. They scratched my paint. Those shiny little... I am so angry my swear filter has blown. Bleep. Bleep bleep.
>
> **Amelia:** When Snippy swears, it comes out as symbols. They're on the number row, with Shift. Type each one she bleeps, so the battle log is accurate.
>
> **Commander Keyboard:** In my day we didn't swear in symbols. We swore in Morse code. Took much longer. Very calming.

Prompt: Press Enter to continue.

**Step 4, typed** (Snippy, Belle)

Ambient: stop

> **Snippy:** Bleep! That one is an exclamation point. Shift and 1.

Typed: `!`, Belle helps (her patch-in line the first time, then the exclamation point guide).

**Step 5, typed** (Snippy, Belle)

> **Snippy:** Bleep bleep! At sign, Shift and 2. Then a dollar sign, Shift and 4. Because they will PAY for that paint job.

Typed: `@$`, Belle helps (at sign and dollar sign guides).

**Step 6, typed** (Snippy, Commander Keyboard, Belle)

> **Snippy:** And for the drones, my strongest word. Hash, Shift and 3. Percent, Shift and 5. Ampersand, Shift and 7. Exclamation point.
>
> **Commander Keyboard:** Snippy! Language! (quietly) ...Type it, cadet. Type the whole thing.

Typed: `#%&!`, Belle helps with hash, percent and ampersand; the exclamation point was met a moment ago.

**Step 7, the reply** (Snippy, Amelia, Commander Keyboard)

> Sound: a cold, crackly broadcast.
>
> **Snippy:** Incoming message from the drones. It says: SURRENDER, TEACHING SHIP.
>
> **Amelia:** We should answer carefully.
>
> **Snippy:** I have a reply. One character. A question mark. As in, "who, me?" Hold the left Shift, and press slash, down by your right little finger.
>
> **Commander Keyboard:** Ha. Cheeky. I like it. Don't tell her I like it.

Prompt: Press Enter to continue.

**Step 8, typed** (Belle helps)

Typed: `?`, Belle helps (the question mark guide).

**Step 9, the arrival** (Snippy, Commander Keyboard)

> Sound: the drones' signal fizzles out. Doors open on the tactical deck. Alarms, consoles, a big targeting screen.
>
> **Snippy:** They have retreated. To regroup. Out of fear. Of my question mark.
>
> **Snippy:** Welcome to MY deck. The Tactical Deck. Where I am finally appreciated.
>
> **Commander Keyboard:** Cadet. You and me, then. Side by side. Don't slow me down. And don't touch the laminated cannon.

Prompt: Press Enter to go to the Tactical Deck.

**Picture 2:** The doors open on a dark tactical deck full of glowing screens, a targeting display full of tiny chrome drones turning tail, and Snippy's presence lighting up every console.

### Scene 5: Up to the Bridge Deck (no new keys)

**Music:** bcs_bridge, slow and grand: the last ride, then the Armada swelling in.

**Step 1, the lift** (Commander Keyboard, Amelia)

Loop: bcs_muzak (Brian's four elevator muzak songs, looping; 16 December 2026)

> Sound: a quiet, smooth ride for once.
>
> **Commander Keyboard:** Last ride up to the Bridge as the ship's typist. Hmm. Fifty years.
>
> **Amelia:** You could stay on, you know.
>
> **Commander Keyboard:** My hands are tired, Amelia. Didja says so. And for once Didja didn't try to reboot them. That's how I knew it was serious.

Prompt: Press Enter to continue.

**Picture 1:** Commander Keyboard and the player side by side in the lift, his old keyboard under his arm.

**Step 2, the memories** (Commander Keyboard, Snippy, Amelia)

> **Commander Keyboard:** I remember my first ride up. The Captain shook my hand. Only time I ever saw him use it.
>
> **Snippy:** I have the footage. He used his left hand. He apologised to it afterwards.
>
> **Commander Keyboard:** And now there's a cadet. The cadet types now. If the cadet passes my exam.
>
> **Amelia:** The cadet will pass.
>
> **Commander Keyboard:** Hmph. We'll see. Fingers on F and J.

Prompt: Press Enter to continue.

**Step 3, the Captain** (Captain, Snippy)

> Sound: intercom crackle.
>
> **Captain:** Commander, cadet, this is the Captain. I'd come up and type this myself, but my pinky is on a union-mandated break.
>
> (Random each time the scene plays. The other two recordings: "...but I left my typing gloves in the space cow barn." and "...but the J key and I had a disagreement, and we're giving each other space.")
>
> **Snippy:** Logged. That is excuse number four hundred and twelve.
>
> **Captain:** Four hundred and thirteen. My thumb is also sitting this one out. In solidarity.
>
> **Snippy:** The log requires a stamp. Cadet, type Noted, with a capital N. N is a right-hand letter, so the left Shift.

Prompt: Press Enter to continue.

Note: Brian chose random excuses. Each Captain excuse has three recordings, and the game picks one each time.

**Step 4, typed** (no new keys, so Belle only says the letters)

Typed: `Noted ` (Belle says the letters)

> **Snippy:** Stamped. Filed. Ignored.

**Step 5, typed** (Commander Keyboard)

> **Commander Keyboard:** No new keys up here, cadet. Just every key you know, faster than you think you can. Ready? Type ready.

Typed: `ready ` (Belle says the letters; no new keys, so no finger directions).

**Step 6, the Bridge** (Amelia, Snippy, Junie, Commander Keyboard)

Loop: spacewonder (v3.141.0, Brian: the muzak stops as the lift doors open and one of his Orchestral Space Wonder songs takes over; it replaces the old orchestral swell sound)

> Sound: doors open. Silence, then a deep orchestral swell.
>
> **Amelia:** The Bridge.
>
> **Snippy:** And on the main viewscreen... the whole Chrome Armada. Shiny. Smug. Waiting.
>
> **Junie:** And that's the Captain's Chair. Please do not sit in it. I've laminated a sign. It says DO NOT SIT. Three layers. One for each word.
>
> **Commander Keyboard:** Fifty years, and I never sat in it either. Hmm. They're early. Take my exam, cadet. Then we'll see about them.

Prompt: Press Enter to go to the Bridge Deck.

**Picture 2:** The Bridge: the Captain's Chair in the centre with a laminated DO NOT SIT sign on it, and a huge viewscreen filled with a glittering chrome fleet.

---

## Length and cost (voice lines only, rough)

| Scene | Characters, about | Pictures |
| --- | --- | --- |
| Tutorial changes (5 steps, with the goal briefing) | 2,250 | 5 |
| Crew Quarters ride (9 steps, 3 typed) | 2,450 | 3 |
| Engineering ride (8 steps, 4 typed) | 2,100 | 3 |
| Medbay ride (8 steps, 3 typed) | 2,200 | 3 |
| Tactical ride (9 steps, 4 typed) | 1,700 | 2 |
| Bridge ride (6 steps, 2 typed) | 1,300 | 2 |
| Belle's new key guides and patch-in line | 1,700 | none |
| **Total** | **about 13,700** | **18** |

With a retake allowance of about a third, budget about 18,000 credits. A dry-run cost check comes first, before anything is recorded. Each ride now runs about two to three minutes with typing, instead of about one.

Six Suno tracks are noted (bcs_crew, bcs_engineering, bcs_medbay, bcs_tactical, bcs_bridge, and an optional Commander Keyboard sting). The Crew Quarters ride also needs a short, terrible polka.

## Open points in this draft

1. Decided: fifty years as the ship's typist.
2. Deiter's arms are gone from the Crew Quarters picture; he now glares at Junie's card instead.
3. Decided: the Captain's excuses are random, three recordings each.

## Garbage Deck hub briefing (added 16 December 2026, Brian)

Amelia, played once the first time a player reaches the Garbage Deck hub after the tutorial. Enter skips it, Shift+Enter plays it again, and it can be replayed from Archive, Story scenes. Code: KC.hub.HUB_BRIEFINGS in kc_hub.js. Recording script: voice/scripts/scenes_hub0.txt.

> **Amelia:** Welcome to the Garbage Deck, cadet. This is the deck hub, your home base down here. The Up and Down arrows move through the menu, and Enter picks a row.
>
> **Amelia:** The first three rows are your everyday training: System Override, Keyboard Commander and Data Dump. Every round you finish earns Data Blocks.
>
> **Amelia:** The Earth Archive is for brand new typists, still learning where the keys are. No timer, no pressure. You hear a sound from old Earth, and you spell what you hear.
>
> **Amelia:** The Incinerator is this deck's boss. It stays locked until you've finished each of those three training missions twice, on the home row, at Medium length or longer. Or until you bribe Snippy. She accepts Data Blocks.
>
> **Amelia:** And if you're ever stuck, Call Commander Keyboard. He'll grumble, but he'll tell you what's left to do on this deck.
>
> **Amelia:** That's the tour. Press Enter, and the deck is yours.

Prompt: Press Enter to start exploring, or Shift and Enter to hear Amelia again.

## Snippy's settings reminder (added 16 December 2026, Brian)

Played once, on the third return to a deck hub, if the player has never opened Sound and Sight Settings. Code: KC.hub.playSettingsHint in kc_hub.js.

> **Snippy:** Psst. Cadet. Snippy here. Did you know the Sound and Sight Settings row changes how I sound and how I look? Music, voices, text size, colours. Change anything you like. Except me. I am already perfect.

## Snippy's arrival lines (added 16 December 2026, Brian)

Played after the doors open on an ordinary elevator trip (not a deck's first ride). Ids arrive_0 to arrive_5.

- arrive_0: "Arriving, Garbage Deck. Mind the smell."
- arrive_1: "Arriving, Crew Quarters. Mind the music."
- arrive_2: "Arriving, Engineering. Mind the steam."
- arrive_3: "Arriving, Medbay. Mind the patients."
- arrive_4: "Arriving, Tactical. Mind the cannon. It's laminated."
- arrive_5: "Arriving, the Bridge. Mind the Captain's Chair. Do not sit in it."

Belle's "Press it now." (belle_press_now_snu) plays after every key guide in the cut scenes.
