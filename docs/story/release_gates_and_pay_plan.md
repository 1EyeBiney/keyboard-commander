# Release plan: gates, pay and Call Commander Keyboard (draft 1)

**Changed 25 December 2026 (v3.196.0, Brian):** bosses pay store vouchers, a deck's keys pay a quarter as soon as its boss is beaten, and The Core also needs 150 correct number row keys. Where this file differs, the game is right.

Approved by Brian on 19 December 2026 and built in v3.169.0. Two details were settled while building: Launch Codes also pays by its Length row (a Sequence chain of 7 or more counts as a full run), and the test profiles are paid by the deck they stand on.

This replaces the unlock and payout parts of progression_and_currency_plan.md. The goal is that Brian can make a new profile and play the game from the start, the way a player will at release.

Left for later: deck stores, item sets, titles and loot.

## 1. The short version

- Every deck boss costs **500 Data Blocks**, paid once. It stays open after that. (Price decided by Brian, 19 December 2026.)
- Nothing else opens a boss: no required number of missions.
- The talk before each boss is still needed, because it is story. It opens with the boss, after paying (changed by Brian, 20 December 2026, v3.172.0). Junie and Jerry in Crew Comms are always open.
- Beating a boss opens the elevator to the next deck.
- The Final Exam is never for sale. It opens with a real pass on Typing Certification: 25 words per minute at 85 percent, on Level 2 or 3.
- Pay depends on how well you play. Special missions pay more than the standard three.
- Each deck's key sets open with that deck. Key sets from decks you have finished pay about a quarter.
- Call Commander Keyboard tells you what is left, in his own voice.

## 2. Why 500

I ran the proposed pay (section 4) through a small simulation of three made-up players. The time and success figures behind it are my estimates, not measurements, so play testing should correct them. They are listed in section 6.

Average time per deck, including the ride, the talks, unpaid practice and losing to the boss a few times:

| Price | Experienced typist, per deck | New typist, per deck | New typist, all five decks |
| --- | --- | --- | --- |
| 300 | 24 to 28 minutes | 2.2 to 3 hours | 12 hours |
| 400 | 29 to 34 minutes | 2.7 to 3.5 hours | 14 hours |
| **500** | **34 to 38 minutes** | **3.2 to 4 hours** | **17 hours** |
| 600 | 39 to 45 minutes | 3.6 to 4.6 hours | 19 hours |
| 750 | 47 to 55 minutes | 4.3 to 5.5 hours | 23 hours |
| 1,000 | 60 to 72 minutes | 5.6 to 7 hours | 30 hours |

The Bridge comes on top. Reaching 25 words per minute is the long part there, and I guess 5 to 8 hours for a new typist. So:

- **At 500,** a new typist needs about 22 to 25 hours for the whole game. That is the 20 to 25 hour target.
- **At 750,** it is about 28 to 31 hours. That is still under the 40 hour limit, but an experienced typist gets close to an hour on every deck.
- **500 is also easy to keep in your head.** If the decks feel too quick or too slow, the pay changes and the price stays.

### Time per deck at 500

"Runs" means missions started, including failed ones.

| Deck | Experienced typist | New typist |
| --- | --- | --- |
| Garbage | 34 minutes, about 11 runs | 4 hours, about 38 runs |
| Crew Quarters | 38 minutes, about 7 runs | 3.2 hours, about 26 runs |
| Engineering | 37 minutes, about 7 runs | 3.3 hours, about 26 runs |
| Medbay | 37 minutes, about 8 runs | 3.2 hours, about 27 runs |
| Tactical | 38 minutes, about 8 runs | 3.2 hours, about 27 runs |
| Bridge, a guess, not simulated | 35 minutes | 5 to 8 hours |
| Whole game | under 4 hours | about 22 to 25 hours |

- A typist in between, who already knows the keys but is not fast, needs about 72 minutes per deck.
- The opening scene and tutorial add about 15 minutes for anyone who plays them.
- The new typist's time on the Garbage Deck includes about an hour in the Earth Archive, which pays nothing.

## 3. Gates

### What happens to the rules in the game now

| Rule now | At release |
| --- | --- |
| Mission goals open a boss (for example, each standard mission twice on the home row, or 3 rounds of Acoustic Analysis) | Removed. No counts anywhere. |
| Bribes of 150, 250, 350, 450 and 550 | Replaced by 500 on every deck |
| Who takes the bribe, and the jokes | Kept: Snippy's processing fee, Deiter's security fund donation, V-Ger's earmuffs, Didja's consultation fee, Snippy's war bond |
| The talk before each boss | Kept |
| The Final Exam needs a real typing test pass | Kept |
| The Elevator reaches every deck | Changed: it reaches a deck once the boss below it is beaten. Going back down is always allowed. |

### Paying for a boss

- Pressing Enter on a locked boss opens an unlock screen. The Deck status row keeps the same offer.
- The screen says the price, what you have, and what you would have left. Enter pays, and a second Enter confirms.
- If you are short, it says by how much and names the missions that pay best on this deck.
- It warns you about what comes next. For example: "You have 560 Data Blocks. The Incinerator costs 500 and leaves you 60. The next deck's boss also costs 500, so you would need 440 more."
- Later, the stores use the same warning. For example: "This leaves you 140. You would then be 360 short of The Incinerator."
- Data Blocks left over go with you to the next deck.

### What a new player can open on each deck

| Deck | Open on arrival | Costs 500 | Beating it opens |
| --- | --- | --- | --- |
| Garbage | Standard three, Earth Archive, Echo Chamber, the talk with Snippy | The Incinerator | Crew Quarters |
| Crew Quarters | Standard three, Acoustic Analysis, the talks with Junie and Jerry | Lieutenant Deiter | Engineering |
| Engineering | Standard three, Launch Codes, Engine Tuning, the talk with V-Ger | The Core | Medbay |
| Medbay | Standard three, Shift Change, the talk with Didja | The Virus | Tactical |
| Tactical | Standard three, Interception, the talk with Snippy | The Advance Guard | Bridge |
| Bridge | Typing Certification | Nothing for sale: The Final Exam needs the typing test | The six Bridge stations |

- **Always open on every deck:** Deck status, Call Commander Keyboard, Elevator, Arcade, Archive, Data Cache, Settings, Save and Exit.
- **Arcade:** it shows only what the player has opened: the special missions of every deck reached, and bosses that are paid for (changed by Brian, 20 December 2026, v3.171.0). On the Garbage Deck it starts empty, and its row says so. The standard three join it on the Bridge with every key set, as decided on 12 December.
- **Bridge stations and Away Missions:** both open after The Final Exam (Brian, 30 December 2026). Shortcut Safari keeps its own lock after that, and guards nothing else.
- **Shortcut Capture Test:** this is a testing tool, so only test profiles see it.

### Test profiles and older profiles

- **test1** keeps everything open: every deck, boss, key set, talk and Arcade mission. Its pay is normal, so prices can be checked there too.
- **BRIAN** also has every deck, boss, key set and Arcade mission open. As now, it still needs the talks.
- **Playing like a new player:** the new profile must not be called test1 or BRIAN, and must not have "bot" in its name.
- **Profiles that already exist** lose nothing. Bosses that are open stay open, decks already visited stay reachable, and Data Blocks stay.

## 4. Pay

### Two problems in the pay rule now

I found both by running the game's current pay rule.

1. **You get paid for doing nothing.** If you start a Keyboard Commander race or Launch Codes and never press a key, the run counts as finished and pays 10.
2. **The crew talks pay every time.** A talk with every answer right pays 25, and you can repeat it as often as you like. That would be the fastest way to 500.

There is also a fairness problem. A Short run pays the same as a Medium one (25 for a perfect System Override either way), and speed earns nothing except the small personal best bonus.

### The new pay table

Every payment is rounded up to a multiple of 5, so totals stay easy to say and remember. All of it sits in one table in the code, with the boss price.

**Standard three**

| Part | Data Blocks |
| --- | --- |
| Finishing the run | 10 |
| Accuracy of 90, 95 or 100 percent | 5, 10 or 15 |
| Speed: good, fast or very fast | 5, 10 or 15 |
| Length | Short pays half, Medium pays in full, Long pays one and a half times |
| New personal best | 5 |
| First clean win in each of the three, on the Garbage Deck only | 50 |

- **Speed in each mission:**
  - Keyboard Commander: winning the race at Veteran, Elite or Commander.
  - Data Dump: surviving at Hard, Elite or Commander.
  - System Override: your average time per key. Its Difficulty row does not change anything in play today, so paying for that setting would be free money.
- **The Garbage Deck bonus** is there because that deck has no special mission. A clean win is Medium length or longer at 85 percent or better, the same rule as the fanfares.

**Special missions:** Acoustic Analysis, Launch Codes, Engine Tuning, Shift Change, Interception and Typing Certification

| Part | Data Blocks |
| --- | --- |
| Finishing the run | 20 |
| Accuracy of 90, 95 or 100 percent | 5, 10 or 15 |
| New personal best | 5 |
| First win on each level (for Launch Codes, on each key set) | 50 |

**Acoustic Analysis (changed 2026-12-26, v3.204.0)** has its own rule in place of the first two rows. Finishing always pays 10. The words share 25 more: a full share for the first try, 60 percent for the second, 20 percent after Snippy's hint, nothing after being told. The amount is not rounded to 5. It used to pay nothing under half right on the first try.

**Graded pay (changed 2026-12-27, v3.205.0, Brian: no player should get 0)** replaces the accuracy steps and the half-right minimum in both tables above:

- Accuracy pays 0 at 50 percent, 5 at 90 and 15 at 100, and every step in between.
- Under half right, finishing pays from half of the usual amount (at 0) up to all of it (at 50).
- A failed run pays half of what it would have, without speed, and at most 1 for every 5 right keys. It never counts as a first win or a personal best.
- Data Blocks are not rounded up to 5 any more. Boss vouchers still are, and keep their steps.
- Still nothing: no right keys at all, runs you leave, a lost boss, a repeated talk.

**Talks and bosses**

| Part | Data Blocks |
| --- | --- |
| A crew talk, first time only | 20 |
| Beating a boss | 25, plus the accuracy bonus |
| Beating a boss for the first time | 50 more |
| Each harder boss option | 10, as now |

**Nothing is paid for**

- The Earth Archive and the Echo Chamber.
- Runs you leave. (Failed runs too, until v3.205.0.)
- Runs with no right keys. (Under half right, until v3.205.0.) This closes the first problem above.

Nothing is ever taken away.

### What that feels like

| Player | Typical standard run | Standard runs alone to reach 500 |
| --- | --- | --- |
| New typist | 5 to 20; about 9 on average, counting failed runs | about 57 |
| In-between typist | 15 to 30; about 19 on average | about 27 |
| Experienced typist | 20 to 45; about 31 on average | about 16 |

Special missions shorten that a lot. A first win at a new level pays 70 to 90. The first win over a boss pays 75 to 90, so you reach the next deck with a head start.

### Key sets you have already finished

- What counts is the highest deck you have reached, not the deck you are standing on. Going back down does not bring full pay back.
- This deck's own key sets always pay in full, however often you play them.
- Key sets and special missions from lower decks pay a quarter, rounded to the nearest 5, and never less than 5.
- First wins always pay in full, even on a lower deck. A player who skipped something can still go back for it.
- The setup screen says it when you choose a key set: "Home Row, from an earlier deck, pays a quarter."
- Pay on the Bridge can wait until the stores exist, because there is nothing to spend Data Blocks on there yet.

## 5. Key sets by deck

**Recommendation: yes, lock them.** A new player hears a short list that fits the lesson, instead of 10 sets with function keys in it. Sets from lower decks stay open.

| Deck | New in System Override and Data Dump | New in Keyboard Commander | New in Launch Codes |
| --- | --- | --- | --- |
| Garbage | Home Row | Home Row with vowels | Not on this deck |
| Crew Quarters | Top and Home Row | Top and Home Row, and its Expert set | Not on this deck |
| Engineering | Home and Bottom Row, Number Row, Numpad | Home and Bottom Row, and its Expert set | Numpad, Number Row, Bottom Row |
| Medbay | All Alpha | All Alpha | Numbers and Alpha |
| Tactical | Shift Symbols, Punctuation and Brackets | All Alpha Expert | The three sets with symbols |
| Bridge | Function Keys, Navigation and Editing, in the Arcade | Everything, in the Arcade | Everything |

- **All Alpha waits for Medbay.** A player knows every letter by the end of Engineering. But if the set opened there, Medbay would have no new set of its own and its standard three would pay a quarter.
- **Known gap 1:** the standard three still have no capital letters on Medbay, and the race has no symbols on Tactical. The table works without them. Adding them is separate work, and I suggest doing it after Brian's first play through.
- **Known gap 2:** the home row race already uses the vowels E, I, O and U, and the letter Y, which are on the top row. A brand new typist meets them one deck early. This is how the game works now, and I would leave it unless testing shows it is a problem.

## 6. The estimates behind the times

Minutes include the menus and the results. "Fails" means the run pays nothing.

| | Experienced | In-between | New |
| --- | --- | --- | --- |
| One standard run | 1.6 minutes, 4 percent fail | 2.2 minutes, 12 percent fail | 3.2 minutes, 30 percent fail |
| One special mission run | 3.5 minutes, 5 percent fail | 4.5 minutes, 12 percent fail | 6 minutes, 30 percent fail |
| Chance of a first win per try | 85 percent | 60 percent | 35 percent |
| Share of runs that are special missions, until every level is won | 75 percent | 50 percent | 30 percent |
| One boss try | 6 minutes, 70 percent win | 7 minutes, 45 percent win | 8 minutes, 25 percent win |
| Unpaid practice per deck | 3 minutes | 10 minutes | 35 to 75 minutes |

**How to tune it later.** The game already saves the time, accuracy and pay of every run. After Brian plays a deck on the new profile, I can read that history and compare it with this table. The pay amounts then move, and 500 stays.

## 7. Call Commander Keyboard

### How a call works

1. A crackle and a ring, then he picks up with a line for this deck. There are two per deck, and they take turns.
2. He says what is left, in this order: a talk you have not had and can open, then the Data Blocks you still need.
3. He gives one piece of advice, picked from how you have been playing.
4. He hangs up, and the menu is read again.

- A call lasts about 15 to 20 seconds. Enter skips to the next line, and Escape hangs up.
- He says the number of Data Blocks himself, joined from short recordings such as "three hundred" and "forty five". Because of that, the 500 can change later without recording him again.
- If the number is not a multiple of 5, he rounds up. The Deck status row gives the exact figure.
- His mood follows the story: dismissive on the Garbage Deck, a partner by Tactical, proud on the Bridge.
- While he is trapped in the Earth Archive, the row still works, with animal noises behind him.

### His lines

These are the exact words to record. They have no acting notes, because his voice reads those out loud.

**Picking up**

- Garbage 1: Hmm? Who's this? Oh. The cadet. I was hoping for a wrong number.
- Garbage 2: You again. I had you down as gone by Tuesday.
- Crew Quarters 1: Still aboard, are you? I've had this job for fifty years, cadet. You've had yours since breakfast.
- Crew Quarters 2: Make it quick. I'm very busy not worrying about you.
- Engineering 1: Ah. Cadet. You wouldn't happen to know a six digit number, would you? No reason.
- Engineering 2: Speak up. It's noisy down there, and the fluffy thing is breathing on the microphone.
- Medbay 1: Quietly, cadet. The doctor's looking for me.
- Medbay 2: Hmm? Oh, it's you. My hands are tired today. Don't tell the doctor.
- Tactical 1: There you are, partner. Don't let that go to your head.
- Tactical 2: Cadet. Good. I was just about to call you. I wasn't, but I was about to.
- Bridge 1: All the way up to the Bridge. Hmm. That's a bet I've lost.
- Bridge 2: Come in, cadet. Mind the chair. Nobody sits in the chair.

**A talk you still need**

- Garbage: You still have to talk to Snippy about the Incinerator. She's the whole ship, so she's not hard to find.
- Crew Quarters, Junie: You still have to talk to Junie, in Crew Comms. Stand well back from the laminator.
- Crew Quarters, Jerry: You still have to talk to Jerry, in Crew Comms. Bring earplugs.
- Engineering: Talk to V-Ger before you go near the Core. Softly. Mind the fluff.
- Medbay: Talk to Doctor Didja before you fight that virus. If he asks, you haven't seen me.
- Tactical: Talk to Snippy about the battle orders. Put the punctuation in, or she sulks.

**Data Blocks you still need**

- Every deck, before the number: You still need
- Every deck, after the number: more Data Blocks.
- Garbage: Then Snippy will open the Incinerator. She calls it a processing fee. I call it robbery.
- Crew Quarters: Then Deiter will see you. He never takes bribes. He takes donations.
- Engineering: Then V-Ger will open the Core. It all goes on earmuffs. Don't ask.
- Medbay: Then the doctor will let you at that virus. Why do you think I missed all those checkups? Have you seen his bills?
- Tactical: Then Snippy will let you at the Advance Guard. She calls it a war bond. I bought one fifty years ago. I'm still waiting for my change.

**When the Data Blocks are sorted**

- You have enough: You've got enough Data Blocks. Choose the boss on the deck menu, and pay up.
- Paid, not beaten yet: It's paid for. The door's open. What are you calling me for? Go and fight it.
- Boss beaten 1: You've beaten the boss on this deck. The elevator's working. Up you go. I'll take the stairs.
- Boss beaten 2: There's nothing left to fight on this deck. Try the elevator. I don't trust it, but you're young.

**Advice, one per call**

- Acoustic Analysis not won yet: Try Acoustic Analysis. Messages with holes in them. It pays better than the everyday training.
- Launch Codes not won yet: Try Launch Codes, on the number row. There's good money in numbers.
- Engine Tuning not won yet: Try Engine Tuning. It pays well, and it's the only music I'll put up with.
- Shift Change not won yet: Try Shift Change. The doctor pays well for capital letters.
- Interception not won yet: Try Interception. You splat things, and they pay you for it. In my day we did it for nothing.
- Too many Short runs: Stop doing the short runs. Short runs, short pay.
- Practising old key sets: Leave the old keys alone. You know them already, so they only pay a quarter.
- Accuracy under 90 percent: Slow down. Clean typing pays more than sloppy typing. I've been telling people that for fifty years.
- Anything else: Keep at the everyday training. Clean runs pay best.

**On the Bridge**

- Typing test not passed: You haven't passed my typing exam yet. Twenty five words a minute, eighty five percent right, on level two or level three. And no bribes. I have standards.
- Typing test passed: You've passed my exam. Now the Final Exam is waiting, and so is the whole Armada. Off you go, cadet. I'll be right beside you.

**After The Final Exam**

- Trapped 1: Hello? Cadet? Is that you? No. That's a duck. I'm stuck in the Earth Archive. It's very loud, and nobody in here has a keyboard.
- Trapped 2: Cadet! The stations on the Bridge! Learn the shortcuts, and get me out of here. The goat has eaten my hat.
- Rescued: Ah. The Keyboard Commander. I'm retired, you know. Properly, this time. What do you want? No, no. Don't hang up. Stay on the line a minute.

**Hanging up**

- 1: Fingers on F and J, cadet.
- 2: That's all. I'm hanging up now. Which button is it?
- 3: Goodbye. Don't call before lunch.
- 4: Back to work, cadet.

**Numbers**

- One hundred to nine hundred, in hundreds: 9 recordings.
- Five to ninety five, in fives: 19 recordings.

### One line of Amelia's to record again

Her welcome to the Garbage Deck still explains the old rule. I checked the other recorded lines about bosses, and they still fit. The new words leave the price out, so it can change later:

- Amelia: The Incinerator is this deck's boss, and it's locked. Snippy will open it for a pile of Data Blocks. Pay her once, and it stays open. And yes, cadet, it's a bribe. She prefers processing fee.

### Recording cost

| Part | Characters |
| --- | --- |
| Commander Keyboard, 47 lines | 3,543 |
| Commander Keyboard, 28 numbers | 254 |
| Amelia, 1 line | 191 |
| Total | 3,988 |

- One take costs about 4,000 credits. With some lines recorded again, about 4,800 credits, or about $1.45.
- A crackle, a ring and a hang up sound add about 100 credits.
- This is counted from the words above. A free dry run will confirm it before anything is recorded.
- This month's extra is about $18.15 of the $30 limit, so this would bring it to about $19.65. The monthly credits also start again on 23 December.

## 8. Order of work, if approved

1. The pay table, with the two problems fixed. No recording.
2. The gates: the unlock screen, Elevator, Arcade, key set locks, and the test1 and older profile rules.
3. Call Commander Keyboard, read by the screen reader first.
4. Test it all with a brand new profile, then push it live.
5. Record Commander Keyboard and the one Amelia line, once Brian has approved the words.
6. Brian makes a new profile and plays from the start. I compare his real times with section 6 and tune the pay.
