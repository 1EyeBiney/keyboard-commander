# Keyboard Commander: Cut Scene Scripts, version 1.1 (draft for Brian)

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

> **Amelia:** Good job, cadet. Welcome aboard The Final Suggestion, a teaching ship that carries lessons around the galaxy. The crew are all AIs, and not one of us has hands.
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

> **Commander Keyboard:** Hmm? Who's that? Another cadet? Ack. I've typed every word on this ship for sixty years. Every word. And they send me... you.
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

Each ride plays once, the first time the player rides to that deck, in place of the elevator wait. Each one: something goes wrong in the lift, the fix needs the new keys, Commander Keyboard grumbles through a demonstration, the player types a few words, and the doors open on the deck's resident.

### Scene 1: Up to the Crew Quarters Deck (top row)

**Music:** bcs_crew, a bouncy lift-music tune that Jerry has turned up far too loud.

**Step 1** (Snippy, Commander Keyboard, Amelia)

> **Snippy:** Service elevator online. Voice control is broken. The virus ate it. I can only take typed commands now.
>
> **Commander Keyboard:** Typed commands. In my day the elevator had a crank.
>
> **Amelia:** Cadet, you've learned the home row. The keys above it are the top row. Commander, show them.
>
> **Commander Keyboard:** Fine. Reach up from the home row, then come straight back. Upstairs, and home again. Upstairs, and home.

Prompt: Press Enter to continue.

**Picture 1:** Inside the service elevator: a scuffed metal lift with a small glowing keyboard panel where the buttons used to be.

**Step 2, typed** (Snippy)

> **Snippy:** Command needed. Which way? Type up, and press Space.

Typed: `up `, Belle helps (her patch-in line, then U and P with her Archive finger guides).

**Step 3** (Jerry, then Snippy)

> Sound: the lift lurches upward. Loud, cheesy lift music blares.
>
> **Jerry:** Welcome, welcome, WELCOME to Crew Quarters! I made you a playlist!
>
> **Snippy:** Jerry has patched the welcome music into the lift. It is at maximum volume. It is always at maximum volume.

Prompt: Press Enter to continue.

**Picture 2:** The lift's panel flashing with dancing music notes while the whole elevator rattles.

**Step 4, typed** (Commander Keyboard)

> **Commander Keyboard:** Ack, my ears. Cadet, type quiet. Every letter's upstairs.

Typed: `quiet `, Belle helps (Q, I and E are new; U was met a moment ago, and T is new).

**Step 5** (Junie, Deiter, Amelia)

> Sound: the music stops. Doors slide open.
>
> **Junie:** Welcome to Crew Quarters, cadet. I made you a welcome card. It's triple laminated.
>
> **Amelia:** That's Lieutenant Junie, our navigator. She laminates everything. And the music was Ensign Jerry, our morale officer and DJ. His volume knob only has one setting.
>
> **Jerry:** MAXIMUM!
>
> **Deiter:** And I have locked ze lift behind you. There has been a breach. Everyone is a suspect. Including you. Especially you.
>
> **Amelia:** Lieutenant Deiter, head of security. He suspects everyone. He means hello.

Prompt: Press Enter to go to the Crew Quarters Deck.

**Picture 3:** The doors open on Crew Quarters: Junie holding up a shiny laminated card, Jerry mid-dance, and Deiter in the background with his arms (or whatever he has) crossed.

### Scene 2: Down to the Engineering Deck (bottom row, period, comma, numbers)

**Music:** bcs_engineering, low and clanking, with a hum that keeps slipping out of tune.

**Step 1** (Snippy, Commander Keyboard)

> Sound: the lift drops, too fast.
>
> **Snippy:** Warning. The virus has scrambled the floor numbers. We are falling between decks and I do not know which deck is which
>
> **Commander Keyboard:** She can't finish a sentence. She's lost her full stops.

Prompt: Press Enter to continue.

**Picture 1:** The elevator in free fall: deck numbers on the wall display spinning like a slot machine.

**Step 2, typed** (Commander Keyboard)

> **Commander Keyboard:** Period's in the basement, cadet. Bottom row, right ring finger, down from L. Give her one.

Typed: `.`, Belle helps (her patch-in line, then the period guide).

> **Snippy:** Thank you. That was very uncomfortable.

**Step 3, typed** (Snippy, Commander Keyboard)

> **Snippy:** Now we must stop the lift. I need a deck number. Engineering is deck two.
>
> **Commander Keyboard:** Numbers live above the top row. Reach high with your left ring finger. Type 2.

Typed: `2`, Belle helps (the number 2 guide).

**Step 4, typed** (Snippy, Commander Keyboard)

> **Snippy:** Deck two confirmed and now I cannot stop talking because there are no pauses anywhere and
>
> **Commander Keyboard:** Comma. Bottom row, right middle finger, down from K.

Typed: `,`, Belle helps (the comma guide).

> **Snippy:** Ah. A pause. Lovely.

**Step 5** (V-Ger, Commander Keyboard, Amelia)

> Sound: the lift grinds to a stop. Clanking engines. A shrill shriek from Fluffernaut.
>
> **V-Ger:** Greetings, cadet. I am Commander V-Ger, science officer. Please speak calmly. Fluffernaut, my research companion, does not care for loud noises. Or big emotions. Or engines.
>
> **Amelia:** V-Ger stands for VoiceOver Gesture Enabled Robot. Don't ask him to demonstrate.
>
> **Commander Keyboard:** I set up the Core's codes myself, you know. Decades ago. Hmm. Now what were they...
>
> **Amelia:** He's forgotten them. Welcome to Engineering.

Prompt: Press Enter to go to the Engineering Deck.

**Picture 2:** The lift doors open on a cavern of pipes, pistons and steam, with V-Ger and a small, very fluffy creature hiding behind him.

**Picture 3 (optional):** Fluffernaut close up, mid-shriek, fur on end.

### Scene 3: Down to the Medbay Deck (Shift and capitals)

**Music:** bcs_medbay, gentle hospital-waiting-room music that keeps getting interrupted.

**Step 1** (lift, Snippy)

> Sound: the lift music suddenly SHOUTS, all in capitals.
>
> **Snippy:** ALERT. CAPS LOCK IS STUCK. EVERYTHING I SAY IS NOW VERY LOUD AND VERY RUDE.

Prompt: Press Enter to continue.

**Picture 1:** The lift's panel showing a huge glowing Caps Lock light, and every display in the lift blaring.

**Step 2** (Amelia, Commander Keyboard)

> **Amelia:** Caps Lock shouts. Polite capitals use Shift. Hold Shift with one hand and press the letter with the other.
>
> **Commander Keyboard:** I only ever use the left Shift. Sixty years. Never needed the other one.
>
> **Amelia:** That's why Doctor Didja diagnosed you with Left Shift Syndrome.
>
> **Commander Keyboard:** Hmph.

Prompt: Press Enter to continue.

**Step 3, typed** (Snippy)

> **Snippy:** To turn off the SHOUTING, I need a polite greeting. Type Hello with a capital H. H is a right-hand letter, so hold the LEFT Shift.

Typed: `Hello `, Belle helps (her patch-in line, then capital H with the left Shift guide; the other letters are known).

**Step 4, typed** (Snippy, Commander Keyboard)

> **Snippy:** Thank you. Much quieter. Now the doctor's name, so the doors know we have an appointment. Didja, with a capital D. D is a left-hand letter, so this time hold the RIGHT Shift.
>
> **Commander Keyboard:** The right one? Ack. Fine. Show me how.

Typed: `Didja `, Belle helps (capital D with the right Shift guide).

**Step 5** (Didja, Commander Keyboard)

> Sound: doors open. A crowded waiting room murmurs.
>
> **Didja:** Ah, a new patient! Have you tried turning yourself off and on again?
>
> **Amelia:** Cadet, this is Doctor Didja Reboot, the ship's doctor. His cure for everything is a reboot.
>
> **Commander Keyboard:** That's not a patient, Didja. That's a typist. Er, a cadet.
>
> **Didja:** And you, Commander! Your checkup is overdue. And something in quarantine has been asking for you by name. It sounds like... bubbles.
>
> **Commander Keyboard:** Hmm? Nothing. Probably nothing.

Prompt: Press Enter to go to the Medbay Deck.

**Picture 2:** The lift opens on a bright, overcrowded Medbay: Doctor Didja waving his Reboot Paddles, a waiting room full of glitching patients, and a sealed quarantine door glowing red at the back.

### Scene 4: Down to the Tactical Deck (symbols)

**Music:** bcs_tactical, red alert: sirens, drums, and Snippy's own battle theme.

**Step 1** (lift, Snippy, Commander Keyboard)

> Sound: red alert klaxon.
>
> **Snippy:** RED ALERT. Chrome Armada drones detected. Finally. FINALLY. Somebody is attacking the twelve-thruster tactical vessel.
>
> **Commander Keyboard:** She's enjoying this.

Prompt: Press Enter to continue.

**Picture 1:** The lift bathed in red light, with drone silhouettes streaking past a small porthole.

**Step 2** (Snippy, Amelia)

> **Snippy:** I am so angry my swear filter has blown. Bleep. Bleep bleep.
>
> **Amelia:** When Snippy swears, it comes out as symbols. They're on the number row, with Shift. Type each one she bleeps, so the battle log is accurate.

Prompt: Press Enter to continue.

**Step 3, typed** (Snippy)

> **Snippy:** Bleep! That one is an exclamation point. Shift and 1.

Typed: `!`, Belle helps (her patch-in line, then the exclamation point guide).

**Step 4, typed** (Snippy)

> **Snippy:** Bleep bleep! At sign, Shift and 2. Then a dollar sign, Shift and 4.

Typed: `@$`, Belle helps (at sign and dollar sign guides).

**Step 5, typed** (Snippy, Commander Keyboard)

> **Snippy:** And for the drones, my strongest word. Hash, Shift and 3. Percent, Shift and 5. Ampersand, Shift and 7. Exclamation point.
>
> **Commander Keyboard:** Snippy! Language! (quietly) ...Type it, cadet. Type the whole thing.

Typed: `#%&!`, Belle helps with hash, percent and ampersand; the exclamation point was met a moment ago.

**Step 6** (Snippy, Commander Keyboard)

> Sound: doors open on the tactical deck. Alarms, consoles, a big targeting screen.
>
> **Snippy:** Welcome to MY deck. The Tactical Deck. Where I am finally appreciated.
>
> **Commander Keyboard:** Cadet. You and me, then. Side by side. Don't slow me down.

Prompt: Press Enter to go to the Tactical Deck.

**Picture 2:** The doors open on a dark tactical deck full of glowing screens, a targeting display full of tiny chrome drones, and Snippy's presence lighting up every console.

### Scene 5: Up to the Bridge Deck (no new keys)

**Music:** bcs_bridge, slow and grand: the last ride, then the Armada swelling in.

**Step 1** (Commander Keyboard, Amelia)

> Sound: a quiet, smooth ride for once.
>
> **Commander Keyboard:** Last ride up to the Bridge as the ship's typist. Hmm. Sixty years.
>
> **Amelia:** You could stay on, you know.
>
> **Commander Keyboard:** My hands are tired, Amelia. Didja says so. The cadet types now. If the cadet passes my exam.

Prompt: Press Enter to continue.

**Picture 1:** Commander Keyboard and the player side by side in the lift, his old keyboard under his arm.

**Step 2** (Captain, Snippy)

> **Captain:** Commander, cadet, this is the Captain. I'd come up and type this myself, but my pinky is on a union-mandated break.
>
> **Snippy:** Logged. That is excuse number four hundred and twelve.

Prompt: Press Enter to continue.

Note: the Captain's excuse is picked from the outline's list. It can rotate later.

**Step 3, typed** (Commander Keyboard)

> **Commander Keyboard:** No new keys up here, cadet. Just every key you know, faster than you think you can. Ready? Type ready.

Typed: `ready ` (no new keys, so no help from Belle).

**Step 4** (Amelia, Snippy, Commander Keyboard)

> Sound: doors open. Silence, then a deep orchestral swell.
>
> **Amelia:** The Bridge.
>
> **Snippy:** And on the main viewscreen... the whole Chrome Armada. Shiny. Smug. Waiting.
>
> **Commander Keyboard:** Hmm. They're early. Take my exam, cadet. Then we'll see about them.

Prompt: Press Enter to go to the Bridge Deck.

**Picture 2:** The Bridge: the Captain's Chair in the centre with a laminated DO NOT SIT sign on it, and a huge viewscreen filled with a glittering chrome fleet.

---

## Length and cost (voice lines only, rough)

| Scene | Characters, about | Pictures |
| --- | --- | --- |
| Tutorial changes (5 steps, with the goal briefing) | 2,200 | 5 |
| Crew Quarters ride | 1,050 | 3 |
| Engineering ride | 980 | 2 or 3 |
| Medbay ride | 1,030 | 2 |
| Tactical ride | 800 | 2 |
| Bridge ride | 650 | 2 |
| Belle's new key guides and patch-in line | 1,700 | none |
| **Total** | **about 8,400** | **16 or 17** |

With a retake allowance of about a third, budget about 11,000 credits. A dry-run cost check comes first, before anything is recorded. Six Suno tracks are noted (bcs_crew, bcs_engineering, bcs_medbay, bcs_tactical, bcs_bridge, and an optional Commander Keyboard sting).

## Open points in this draft

1. Commander Keyboard's "sixty years": the old roadmap made him 90. Is sixty years as typist right?
2. Is Deiter's line fine with "his arms crossed" in the picture, given the crew have no hands? This depends on the character looks.
3. Should the Captain's excuse in the Bridge ride always be the same, or picked at random from a few recorded ones?
