# Keyboard Commander: Boss Unlocks, Currency and Progress Stats (proposal v1)

Planning only. Nothing in the game changes from this file until Brian approves it.

The unlock rules, prices and payouts here are being replaced by release_gates_and_pay_plan.md (19 December 2026, waiting for Brian's approval).

Written 16 December 2026 from Brian's notes after reading the story outline:

- Some players won't like, or can't manage, a deck's unique missions. They should be able to learn each deck's keys with the standard three alone, earn currency, and "bribe" their way into the deck's boss fight.
- Currency is paid for finishing a mission, with bonuses for accuracy and other measured stats. They are the same stats teachers will later need from rehab labs.
- The game is played through once. New typists need about 20 hours or more; experienced typists should not be made to grind.
- Most players never heard The Chatbot Chronicles, so every character needs an introduction.
- Early on, the player must be told plainly what the game expects: the decks, what happens on them, and the goal (reach the Bridge and pass the typing test).

## 1. What the game does today

**Currencies.** There are five, and none of them is needed for anything yet:

- **Data Blocks:** paid by every mission.
- **Logic Shards:** 1 for 90 percent or better.
- **Sync Sparks:** keys per second times difficulty.
- **Consecutive Coins:** 1 for every 15-key streak.
- **Glitch:** 1 for every typing error, and 5 for a failure. It's a penalty that only grows.

**Payouts.** Each mission pays in its own way:

| Mission | Pays today |
| --- | --- |
| System Override | Half a Data Block per key, plus 5; the shards, sparks, coins and Glitch above |
| Data Dump | Score divided by 100 |
| Keyboard Commander race | Win: 50 Data Blocks and 1 Logic Shard. Loss: 10 Data Blocks and 1 Glitch |
| Unique missions | Each has its own rules: Launch Codes about 30, Acoustic Analysis up to 160, Crew Comms up to 140, Incinerator up to 120, Engine Tuning up to 75, Shift Change, Interception and Typing Certification 10 to 50 |
| The Earth Archive | Nothing (decided 6 December: library mode, no pressure) |

**Spending.** Only in two shops on the Garbage Deck (Engineering and the System Fabricator). They sell patches, Logic Purge, Overclock, Auto-Correct and a Shield, most of which do little.

**Gates.** The Incinerator needs the Snippy talk first, and Deiter needs the Junie and Jerry talks. Nothing needs currency, and from v3.118.0 the Elevator opens every deck.

**Stats.**

- The standard missions write a shared history: the last 50 runs, plus averages for each key set.
- That history has two faults:
  - It saves the whole mission record where the mission's name belongs.
  - Its "WPM" figure is really keys per second.
- Each unique mission keeps its own record in its own shape.
- Nothing records which keys a player misses most, across missions.
- So there is nothing yet a teacher could read as one progress report.

## 2. Proposal: one currency, no penalties

- **Keep only Data Blocks.** Logic Shards, Sync Sparks, Consecutive Coins and Glitch leave the reports and the Data Cache. Old balances stay saved, but they aren't shown or used.
- **No penalties.** Mistakes and failures never take anything away. A failed or abandoned run simply pays nothing. This matters for rehab students.
- **One payout rule for every mission,** paid on the results screen and spoken in one line ("You earned 27 Data Blocks"):

| Part | Data Blocks |
| --- | --- |
| Finishing the mission | 10 |
| Effort: every 50 keys typed (most a run can earn: 10) | 1 |
| Accuracy 90 percent or better | 5 |
| Accuracy 95 percent or better (instead of 5) | 10 |
| Accuracy 100 percent (instead of 10) | 15 |
| Beating your own best speed or accuracy on this mission and key set | 5 |
| First clear of a level in a unique mission | 10 |

- A typical run pays about 15 to 35 Data Blocks.
- A new typist working at their own pace earns about 5 a minute; a confident typist about 10 to 15 a minute.
- The personal-best bonus rewards improvement rather than raw speed, so slow typists earn as fairly as fast ones.
- **The Earth Archive** stays free of pressure. Suggested: it pays the finishing 10 only, with no accuracy part, so it never feels like a test. (Brian decided on 6 December that it pays nothing; this needs his yes.)
- **The shops** (Engineering and the System Fabricator) are hidden for now. Data Blocks have one job: the boss bribes. The shops can come back later if they ever earn their place.

## 3. Proposal: boss unlocks per deck

Every boss opens one of two ways: the deck's unique mission goal, or a bribe in Data Blocks. The short talking task before a boss (Snippy before The Incinerator, Junie and Jerry before Deiter) stays required either way. Those talks are story, are only a few typed words, and need no skill beyond the deck's keys.

| Deck | Boss | Unique mission goal | Or a bribe of | Who takes the bribe (joke) |
| --- | --- | --- | --- | --- |
| Garbage | The Incinerator | Finish System Override, Keyboard Commander and Data Dump twice each, on a Home Row key set, Medium length or longer (changed 16 December 2026, Brian: the Earth Archive is for players still learning the keys and does not open the boss) | 150 | Snippy charges a "processing fee" |
| Crew Quarters | Lieutenant Deiter (in Crew Comms) | Acoustic Analysis: finish 3 rounds at Level 1 or above | 250 | Deiter refuses all bribes, but accepts a "donation to the security fund" |
| Engineering | The Core (not built) | Launch Codes: finish 3 runs; and Engine Tuning: tune 1 level | 350 | V-Ger takes it "for science" and buys Fluffernaut earmuffs |
| Medbay | The Virus (not built) | Shift Change: clear Level 1 and Level 2 | 450 | Didja bills it as a "consultation" |
| Tactical | The Armada's Advance Guard (not built) | Interception: clear Level 1 and Level 2 | 550 | Snippy calls it a "war bond" |
| Bridge | The Final Exam (not built) | Pass Typing Certification (25 words per minute at 85 percent) | No bribe | The test is the point of the game |

**How long a bribe takes,** at the payouts above, playing only the standard three:

- **New typist:** Garbage about 30 minutes, rising to about 1 hour 50 minutes on Tactical. That's about 6 hours across all five decks, which fits alongside the practice a new typist needs anyway.
- **Confident typist:** about 10 to 15 minutes on Garbage, and about 2 to 3 hours across all five decks. Most experienced typists will play the unique missions instead, which are quicker and more fun.

**Beating a boss** gives the deck's prize (Access Card, Security Badge and so on), and that opens the elevator to the next deck. Once real gates come back, the Elevator row lists only decks whose prize you hold.

**Bribing changes nothing else.** A bribed player can still play the unique missions later for the story and the Data Blocks.

**Where the player sees all this.** A "Deck status" row on every hub says what is done and what is left on that deck. For example: "The Incinerator: locked. Talk to Snippy: done. System Override: 2 of 2. Keyboard Commander: 1 of 2. Data Dump: 0 of 2. Or bribe for 150 Data Blocks; you have 96." Suggested:

- Build this first as plain spoken text.
- Later, voice it as the "Call Commander Keyboard" row, in his grumpy words.
  - When that row is built (Brian, 16 December 2026), it must follow the Garbage Deck goal: missions only count on a Home Row key set at Medium length or longer. If a player has been finishing missions on Short length, or on other key sets, Commander Keyboard tells them so directly. For example: "Short runs don't count, cadet. Medium or longer, on the home row." The game keeps profile.home_row_clears for the counted runs; Short runs are in profile.session_log.

**What the bribe needs before it is fair.** The standard three must use each deck's keys. Medbay (capitals) and Tactical (the race with symbols) still need that work, which was step 6 of the agreed order. With bribes, it moves up and must land before those two decks have real gates.

## 4. Proposal: progress stats for teachers

Every mission, standard or unique, writes one session line in the same shape to a shared log on the profile. The log keeps the last 500 sessions.

| Field | What it holds |
| --- | --- |
| When | Date and time |
| Mission and level | For example: Shift Change, Level 2 |
| Deck and key set | For example: Medbay, capitals |
| Time | How long the run lasted |
| Keys and errors | Total keys typed, and errors |
| Accuracy | Percent |
| Speed | Words per minute, at the standard 5 keys to a word |
| Most-missed keys | The 5 keys missed most this session, and what was typed instead |
| Result | Finished, cleared, passed, failed or left early |
| Data Blocks | What the run paid |

**Later, a progress report.** A "Progress report" screen in the Archive reads this out per week. It shows:

- Speed and accuracy trends.
- The time practised.
- The keys that still trouble the player.

It also saves the report as a text or spreadsheet file a teacher can collect. That file has no names or details beyond the player's call sign. Building the report is separate work; the log is the part that must start now, so the history exists when it's needed.

## 5. Proposal: who's who, and what the game expects

### The goal briefing (new tutorial step D00-04b, Amelia and Snippy)

This plays after Amelia's mission briefing, once she has named the ship. It runs about 750 characters.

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

### Character introductions

Each character is introduced the first time they appear. Each introduction says:

- Who they are on this ship.
- Where they came from, in one light line, for listeners who never heard the podcast.

| Character | First appears | Introduction (draft, to confirm with Brian) |
| --- | --- | --- |
| Amelia | Tutorial, D00-02 (recorded) | Already says "I'm Amelia". Add in D00-04: she's the ship's instructor, who helps the Captain teach screen reader lessons all over the galaxy. |
| Snippy | Tutorial, D00-05 (recorded) | Already says "I'm the ship". D00-04's correction (twelve-thruster tactical vessel) does the rest. |
| The Captain | Tutorial, D00-04 and D00-19 | Amelia: "the Captain, a human, who has hands and never uses them". He first speaks in the Bridge ride; suggested earlier, through a one-line intercom excuse in the Crew Quarters ride. |
| Commander Keyboard | Tutorial, new D00-28 | Amelia introduces him as the ship's typist (game-only, not from the podcast). |
| Belle | The Earth Archive intro (recorded) | Already "Belle, the Earth Archivist". |
| Junie | Crew Quarters ride | "Lieutenant Junie, our navigator, who laminates everything" |
| Jerry | Crew Quarters ride | "Ensign Jerry, morale officer and DJ, at maximum volume" |
| Deiter | Crew Quarters ride | "Lieutenant Deiter, head of security, suspects everyone" |
| V-Ger | Engineering ride | Introduces himself as the science officer. Suggested: Amelia adds that his name stands for VoiceOver Gesture Enabled Robot. |
| Fluffernaut | Engineering ride | V-Ger: "my research companion. Please don't startle him." |
| Doctor Didja Reboot | Medbay ride | "The ship's doctor; his cure for everything is a reboot" |

**What The Chatbot Chronicles is.** Suggested: one line from Amelia in the goal briefing or D00-04, such as "You might have heard about us; we're a bit famous," with nothing more. The game shouldn't depend on the podcast.

**The Crew files tab.** Suggested: a fourth Archive tab where each character met so far has a short spoken file: who they are, their deck, and one joke. It's a place to check "who was that again?" and costs one short recorded line per character, or the screen reader voice for free.

## 6. Order of work, if approved

1. Data Blocks only, the one payout rule, no Glitch, the shared session log. Code only, no recording.
2. The deck key modes for the standard three: Medbay capitals and Tactical race words. Tactical needs about 40 to 60 new Snippy word clips, with a cost check first.
3. The Deck status row, and the unlock rules and bribes, live but switched off until the elevator gates come back.
4. Script additions (goal briefing, character introductions) join the cut scene recording batch.
5. Later: the teacher progress report.
