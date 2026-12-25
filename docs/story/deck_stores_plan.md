# Deck stores and items

**Changed 25 December 2026 (v3.196.0, Brian):** stores take vouchers from boss wins first, then Data Blocks. An item's sound and picture come only with buying it.

Brian approved this plan on 23 December 2026 (yes to every question). It is built in kc_store.js, live from v3.182.0. Where this file and the game differ, the game is right. The pictures came in v3.183.0 (docs/art/batch_08_stores.txt). Brian's song for finishing all six sets, A Whole Lot of Nothing, came in v3.184.0 (docs/music/store_song_whole_lot_of_nothing.md).

Written 22 December 2026. It builds on release_gates_and_pay_plan.md, which stays as it is: one currency, 500 Data Blocks for each boss, and the pay table.

- **Earlier decisions (Brian, 19 December 2026, as recorded in the project notes):** rewards are for show only, 3 to 4 items for each store, one title for each completed set and one for all sets, and the chosen title is spoken in the hub greeting and the results. First boss wins also give loot, probably shown beside the store purchases. Elevator speed upgrades are probably not needed.
- **Everything else here is a suggestion:** names, items, prices and rules.

## 1. The short version

- Six stores, one on each deck, each with its own name and its own shopkeeper.
- Four items in each store, so 24 in all. A whole store costs 250 Data Blocks, which is half a boss.
- Every item is a thing you can play with. It has its own sound, a picture, a spoken description and a line from a crew member.
- Three items in each store are keepsakes. The fourth is a **ship sound**, which changes something you hear around the ship from then on.
- Buying all four completes the set. That gives a title, a badge and a short comic scene in which all four items go wrong together.
- Completing all six sets gives the top title and one full song from Brian.
- Nothing in a store makes typing easier, faster or better paid.

## 2. What kind of items

| Kind | For blind players | For sighted players | Verdict |
| --- | --- | --- | --- |
| **Keepsake:** a silly object you can use | Its sound, a description and a crew line | Its picture, and the same words on screen | **Yes.** The heart of the stores. |
| **Ship sound:** changes a sound around the ship | Heard every day | Heard every day, with the item's picture shown for a moment | **Yes.** One for each store. It keeps giving after the day you buy it. |
| **Title** | Spoken with your name | Shown with your name | **Yes,** as the prize for a set. |
| **Badge** | A two second jingle and a one line description | A small picture | **Yes,** with the title. |
| **Comic scene** | A sketch with voices and sounds | The same, with a picture | **Yes,** as the surprise for a set. |
| **Song from Suno** | Works well | Works well | **One only,** for all six sets. See below. |
| **Colours and themes** | Nothing to hear | Nice to look at | **No.** Not equal for everyone, and colours that help somebody see must stay free in Settings. |
| **Power ups:** extra time, auto correct, more pay | Works | Works | **No.** They would hide what the player still needs to practise, and spoil the records a teacher reads. |

### Why not a song in every store

- A song on its own is heard once or twice, and the game already plays a lot of music for free.
- An item that makes a noise in your collection, or changes the elevator, is met again and again.
- A song means more as the last prize. Everyone who hears it has finished all six sets, so it can be about that.
- It should also join the player's music choices, so it can play in the hub.

## 3. The stores

The first name in each row is my pick.

| Deck | Name | Other choices | Shopkeeper | The joke |
| --- | --- | --- | --- | --- |
| Garbage | **The Second Hand Store** | Finders Keepers; One Cadet's Trash | Belle | Old things from Earth, rescued from the chute. Nobody in the crew has a first hand, let alone a second one. |
| Crew Quarters | **The Jazz Hands Emporium** | Jerry's Merch Table; Encore | Jerry, with Junie on receipts | Jerry sells his own fame. Junie laminates the receipt before you have paid. |
| Engineering | **Spare Parts and Inner Peace** | The Quiet Shop; Softly Sold | V-Ger, with Fluffernaut | Please browse calmly. The stock is frightened of you, and so is Fluffernaut. |
| Medbay | **The Reboot-ique** | Side Effects; Take Two and Call Me | Doctor Didja | Every item has been turned off and on again. No refunds, only second opinions. |
| Tactical | **The Twelve Thruster Gift Shop** | Snippy's Surplus; Books on Wheels | Snippy | A real warship would not have a gift shop. She has decided that a real warship has the best one. |
| Bridge | **The Final Sale** | The Captain's Lost Property; Star Quality | Amelia | Named after the ship, The Final Suggestion. Everything must go, except the Captain, who has an excuse. |

- "Reboot-ique" may be read oddly by a screen reader. Doctor Didja says the name himself, and the spelling for speech gets tested first.
- Only voices already used in the game speak.
- On the Garbage Deck, Belle's store would be some players' first meeting with her. It should open her crew file, as a visit to the Earth Archive does now.

## 4. The items

**Price** is in Data Blocks. The fourth item in each store is the ship sound.

### The Second Hand Store (Garbage Deck, Belle)

| Item | Price | What you hear | What it looks like |
| --- | --- | --- | --- |
| Left Glove, Never Worn | 25 | A rubber glove snaps, then a lonely squeak | One yellow rubber glove on a velvet cushion |
| Singing Fish on a Board | 50 | A click, a flapping tail, and one sad bar of song that winds down | A rubber fish on a wooden plaque, mid flap |
| Rotary Telephone | 75 | A dial whirrs round, it rings, and somebody hangs up | A heavy red telephone with a tangled cord |
| **Typewriter Keys** (ship sound) | 100 | A key clack for each menu move, and a bell and carriage return for Enter | A dented black typewriter with one key missing |

### The Jazz Hands Emporium (Crew Quarters Deck, Jerry and Junie)

| Item | Price | What you hear | What it looks like |
| --- | --- | --- | --- |
| Jazz Hands on Sticks | 25 | Two tambourines shaken with far too much feeling | Two sparkly gloves on sticks, for a crew with no hands |
| Laminated Napkin | 50 | A laminator hums and beeps, then a stiff plastic wobble | A paper napkin, triple laminated, now useless |
| Signed Photo of Jerry | 75 | A crowd gasps, a camera clicks, and one person claps | Jerry's best grin, signed "To my biggest fan, Jerry" |
| **Jerry's Elevator Music** (ship sound) | 100 | A short, very keen lounge tune on ordinary elevator rides | A tiny gold microphone in an elevator |

### Spare Parts and Inner Peace (Engineering Deck, V-Ger)

| Item | Price | What you hear | What it looks like |
| --- | --- | --- | --- |
| Box of Mostly Bolts | 25 | A rattle of bolts, and one that rolls away for a long time | A tin box with bolts, a spring and half a biscuit |
| Fluffernaut's Old Earmuffs | 50 | The room goes muffled, then a small happy coo | Tiny lavender earmuffs covered in fluff |
| Pocket Wind Chime | 75 | Three soft notes, then a wrench falls on it | A wind chime made from spanners |
| **The Purring Engine** (ship sound) | 100 | Fluffernaut purrs for two seconds when you arrive at a deck hub | A round engine wrapped in cream and lavender fluff |

### The Reboot-ique (Medbay Deck, Doctor Didja)

| Item | Price | What you hear | What it looks like |
| --- | --- | --- | --- |
| Bandage for a Keyboard | 25 | A long rip of sticky tape, then a muffled key press | A keyboard with a bandage round the space bar |
| Stethoscope for Machines | 50 | A heartbeat that turns into an old modem | A stethoscope made of cable, plugged into a toaster |
| Jar of Spare Capitals | 75 | A lid pops, and one enormous letter A booms out | A glass jar of large, bossy capital letters |
| **The Farewell Reboot** (ship sound) | 100 | Save and Exit plays a power down, a pause, then a hopeful little beep | Two crossed Reboot Paddles and a big round button |

### The Twelve Thruster Gift Shop (Tactical Deck, Snippy)

| Item | Price | What you hear | What it looks like |
| --- | --- | --- | --- |
| Can of Alphabet Soup | 25 | A ring pull, a splat, and a slow drip | A dented can labelled as ammunition |
| Inflatable Thruster | 50 | A mighty roar that ends as a leaking balloon | The thirteenth thruster, with a visible patch |
| "Not a Teaching Ship" Snow Globe | 75 | A shake, tiny snow, and a tiny red alert | The ship in a snow globe, among falling commas |
| **Ceremonial Cannon** (ship sound) | 100 | A cannon salute, then a car alarm, for a new personal best | A very small cannon with a very large bow |

### The Final Sale (Bridge Deck, Amelia)

| Item | Price | What you hear | What it looks like |
| --- | --- | --- | --- |
| The Captain's Typing Gloves | 25 | A box opens, tissue paper rustles, and a price tag swings | A pair of gloves still in the packet |
| Doctor Barb's Waffle Iron | 50 | It sizzles, dings, and pairs itself with the ship | A waffle iron with a glowing pairing light |
| Chrome Armada Brochure | 75 | A glossy page turns, and a smooth jingle glitches | A shiny leaflet with a soup stain |
| **The Red Carpet** (ship sound) | 100 | A cheer and camera flashes when your results come up at 95 percent or better | A red carpet that is slightly too short |

### Rules for the sounds

- A keepsake sound lasts 2 to 4 seconds, and any key stops it.
- Ship sounds play in menus, elevator rides and results only, never during a mission, where they could cover a key call.
- They never delay the screen reader or a menu. If speech is due, the sound is cut short.
- Each ship sound changes a different thing, so a player can have all six on. Each has its own on and off switch.
- They stay quieter than speech, and nothing sudden plays without the player choosing it first.

## 5. What a set gives

| Set | Title | The comic scene |
| --- | --- | --- |
| Garbage | Keeper of Junk | The fish answers the telephone |
| Crew Quarters | Star of the Hallway | Jerry gets his award, and it is laminated |
| Engineering | Calm Under Fluff | Fluffernaut meets the wind chime |
| Medbay | Fully Rebooted | The toaster asks for a second opinion |
| Tactical | Admiral of Soup | Snippy fires the cannon indoors |
| Bridge | Captain's Favourite | The Captain finds a new excuse for not opening the gloves |
| All six | **Curator of The Final Suggestion** | Brian's song, and the crew admire the collection |

- **The title** is chosen in the collection. The hub greeting then says, for example, "Welcome back, Brian, Admiral of Soup." Results say it too. "No title" is always a choice.
- **Keyboard Commander stays above all of these.** It is won in The Final Exam and can't be bought. It appears in the same list of titles.
- **The badge** plays its jingle when the title is chosen, and is shown beside the name.
- **The scene** plays once on completing the set, and can be replayed from the collection. Hidden jokes can go here, which covers the easter egg idea.

## 6. How the store works

### In the menu

- Each deck hub gets one row with the store's name, just above Data Cache: "The Second Hand Store, 1 of 4 bought."
- It opens on the first visit to the deck, and stays open for good.

### Inside the store

1. The shopkeeper says one line of welcome. Any key skips it.
2. Up and Down move between the four items. Each one says its name, price, whether you own it, and its place: "Singing Fish on a Board, 50 Data Blocks, 2 of 4."
3. **Space tries the item.** You hear its sound before you pay, because a blind player should be able to look at the goods too.
4. **D reads the description** of the picture.
5. Enter asks, and a second Enter buys. Escape goes back.

The keys are said on entering and are shown on screen, as elsewhere in the game. The picture of the chosen item fills the picture area.

### The warning about the boss

- The question before buying says what is left, and how that compares with the boss: "This costs 75 and leaves you 440. You would then be 60 short of The Incinerator."
- If the purchase doesn't delay the boss, it says only what is left.
- The helpful tips should keep pointing at the boss first, and mention the store only once the deck's boss is paid for.

### A reason to come back and practise

Suggested: the fourth item in each store asks for more than Data Blocks.

- It goes on sale after that deck's boss is beaten **and** one clean run on that deck's own keys afterwards. Clean means Medium length or longer at 85 percent, the rule the game already uses.
- The shopkeeper asks for it as a favour: "The good stuff's in the back, sugar. Show me that home row again first."
- This is what brings a player back to an old deck. Pay alone won't, because an older deck's keys pay a quarter.
- **On the Bridge,** where the everyday training is in the Arcade, it is The Final Exam and one clean run there on any key set.
- A player who types slowly can still manage this. There is no speed rule and no time limit.

## 7. Prices against real pay

The amounts come from the pay table in the game now.

| Player | A typical everyday run | Runs for one store (250) | Runs for all six (1,500) |
| --- | --- | --- | --- |
| New typist | about 9 | about 28 | about 167 |
| In-between typist | about 19 | about 13 | about 79 |
| Experienced typist | about 31 | about 8 | about 48 |
| A perfect, very fast, Long run | 60 | 5 | 25 |

- The number of runs is rounded. The first three rows use the estimates in the release plan, not measured play. The last row is the most the pay table gives for one repeated run on the current deck's keys, before a personal best. Brian's own run reached that, so experienced players may be quicker than the estimate.
- Special missions, first wins and boss wins pay more, so real play needs fewer runs than this.
- For a new typist, one store is about an hour and a half of everyday runs at the plan's 3.2 minutes each. All six would be about 9 hours, on top of the 22 to 25 hour game. That is fine only because it is optional.
- 25 is one to three runs for most players, so the first item comes early.
- 250 is half a boss, and the four prices are the same in every store. That is one thing to remember, as with the 500.
- Prices belong in the same table as the pay, so they can change after a play test. Pay tuning is parked for now, and these prices should be checked again when it is settled.
- **On the Bridge there is no boss to buy,** so everything earned there can go to the stores. This gives Bridge pay its purpose.

## 8. The collection

The Data Cache row already holds the balance. It would get four tabs, moved with Left and Right as in the Archive:

1. **Balance:** Data Blocks, and how they are earned, as now.
2. **Collection:** every item by deck, with a count: "The Second Hand Store, 3 of 4." Enter uses an item again, D describes it, and Enter on a ship sound turns it on or off. Items not bought yet are listed by name, with their deck and price.
3. **Boss prizes:** the Access Card, Security Badge, Core Stability, Antivirus Patch and Bridge Pass. The game already names these. Each gets a sound and a picture like a store item, but it is won, never sold.
4. **Titles:** choose the one the ship calls you by.

The wording avoids "wallet" and "inventory", which older versions used for something else.

## 9. Building it

1. The stores, prices, collection and titles, with screen reader speech and simple stand in sounds. No recording and no cost. Brian tests this first.
2. The 24 item sounds, 6 of them ship sounds, after he has approved the item list. Some ship sounds need a second, shorter version for daily use.
3. The voices: about 48 crew lines. That is one for each item, and four for each shopkeeper: welcome, sold, not enough Data Blocks, and set complete. Hope could read the descriptions.
4. The pictures: 24 items, 6 stores and 5 boss prizes, made the same way as the earlier batches and checked by Barb.
5. The set scenes, then Brian's song.

**Rough recording cost, guessed and not measured:** about 4,300 credits for the crew lines, 4,300 for Hope's descriptions and 1,500 for sounds. That is about 10,000 credits, or $3 if it were all charged as extra. The set scenes would add to that. A free dry run gives the exact number before anything is recorded.

**Things to look after when building**

- The test profiles, test1 and BRIAN, need every item available, like the other gates.
- The Data Cache text now says Data Blocks are for bosses. That needs a new line.
- The old Fabricator and Engineering shops are still in the code, hidden. The new stores should replace them.
- Hidden or not, no item description should give away the floppy disk story before Medbay.

## 10. Questions for Brian

1. Are these the right names and shopkeepers?
2. Are silly objects with sounds the right main item, with one ship sound in each store?
3. Is a title, a badge and a comic scene the right prize for a set, with one song saved for all six?
4. Should the fourth item need a clean practice run on that deck's keys?
5. Are 25, 50, 75 and 100 the right prices?
6. Can the first version be built with screen reader speech and stand in sounds?
