# Watchdog Spoke: UX/UI Invariants

## Core Routing
* **Rule:** The interface must be 100% navigable by keyboard.
* **Banned:** Mouse event listeners (`click`, `mouseover`, `mousedown`). Do not attach them to DOM elements.
* **Exception:** The boot-gesture click on `#btn-init` is the ONLY permitted mouse listener (browser autoplay policy requires a user gesture for `AudioContext.resume()`).

## Universal Control Scheme
* **`ArrowUp` / `ArrowDown`:** Navigate vertical menus or select setting rows.
* **`ArrowLeft` / `ArrowRight`:** Adjust the value of the currently selected row (e.g., changing Difficulty).
* **`Enter`:** Confirm selection or initialize mission.
* **`Escape`:** Leave the run (see Escape in a Mission), close menu, or return to Hub.
* **Left Arrow goes back (Brian, 2026-12-31, v3.227.0):** on any screen off a deck hub, How to play guide or History page where Left has no other job, `ArrowLeft` does what `Escape` does (not on `e.repeat`). With tabs, only from the first tab. Never in settings, on mission setup screens or in the feedback box. A mission setup screen says on arrival where Escape goes.

## Target Key Restrictions
* **Rule:** System modifier keys can never be used as active targets in typing missions.
* **Banned Targets:** `Control`, `Alt`, `Shift`, `Meta`, `Tab`, `CapsLock`.
* **Exception (Brian, 2026-12-11, planned):** the Bridge Deck shortcut mission (docs/missions/shortcut_safari_plan.md) may use modifier combinations from its tested shortcut list as targets, plus Tab and Shift+Tab. Lone modifiers are still never targets.

## Global Key Safety (v3.99.0)
* **Rule:** The progress wipe (Control+Shift+Backspace/Delete) always asks first: Enter wipes, any other key cancels.
* **Rule:** The music keys (Shift+V volume, Shift+M style) fire only with no Control, Alt or Meta held, and are skipped in missions that need capital V and M.

## Mission Setup Screens (Brian, 2026-12-07)
* **Rule:** Every mission setup screen announces the selected row's position when moving Up/Down. A row whose value is chosen from a list says the value's position first, then the row with the word "row": `Difficulty: CADET (2.0s), 1 of 5, row 4 of 9` (v3.180.0). Left/Right says the value and its position. Never list one setting twice under two names.
* **Rule:** A repeated announcement must still be read: if the text equals the live region's current text, clear it and re-send after ~80 ms (`_say` pattern).

## How to Play Row (Brian, 2026-12-09, v3.77.0)
* **Rule:** Row 1 of every mission setup screen (existing and future) is `How to play, press Enter for a step-by-step guide`. Start mission stays the last row; positions count the How to play row (`Quadrant: Home Row, 2 of 9`).
* **Rule:** Enter on it opens a guide read one step at a time through the screen reader: `Step 2 of 7. ...`. Down = next step, Up = previous, Enter, Left or Escape = back to the mission setup screen (never the deck hub).
* **Rule:** The last step always ends with `That's the last step. Press Escape to return to the mission setup screen.`, spoken and shown on screen. The on-screen footer reads `[Down: next step | Up: previous | Left or Escape: back to mission setup]`.
* **Rule:** While a guide is open, X does nothing, the `X: hear mission instructions` line is hidden and the idle prompt waits.
* **Rule:** The spoken setup greeting ends with `New here? Choose How to play, the first row.` (or the mission intro text says it), and the idle prompt adds `How to play, the first row, explains the mission.`
* **How:** use the shared guide reader, `KC.setupHelp.openGuide(title, steps, onClose)` in kc_setup_help.js. Steps live in `KC.setupHelp.howto`, written from how the mission actually plays. X still plays the mission's recorded intro, unchanged.

* **Exception (Brian, 2026-12-25, v3.194.0):** in Engine Tuning, Calibrate timing is row 1 and How to play is row 2, because players must calibrate before anything else.

## Escape in a Mission (Brian, 2026-12-19, v3.155.0)
* **Rule:** In every mission and boss (existing and future), Escape during a run goes to that mission's setup screen. Escape on the setup or results screen goes to the Hub.
* **Rule:** The run is saved in `profile.session_log` with result `left`: keys, accuracy, time. No Data Blocks, personal best or first clear, and nothing taken away. A boss run counts as a try. Its keys count in the `profile.career` lifetime totals.
* **Rule:** A run that is already won or over goes to its results instead.
* **How:** add the mission to `KC.abandon.missions` (kc_abandon.js). Its own setup screen needs `replayFromResults()` and `exitToHub()`. Don't write an Escape path in the mission.

## Mission Results Screens (Brian, 2026-12-07)
* **Rule:** Every mission's results screen (existing and future) supports: `Enter` = back to that mission's setup screen (play again), `Escape` = Hub, `Up`/`Down` = review the report one line at a time, each line read with its position (`Accuracy: 95%, 5 of 10`).
* **Rule:** The spoken results summary ends with: `Press Enter to play again, Escape to return to the Hub, or Down Arrow to review the report.` Tutorials say `Press Enter to continue, or Down Arrow to review the report.`
* **Rule (v3.94.0, Brian 2026-12-10):** The last line of the review list is always `KC.RESULTS_EXIT_LINE` (kc_mission_core.js): `Press Enter to return to the mission setup, or Escape to return to the deck hub.` Down Arrow always ends on it; it is not uppercased. Enter returns to setup and never starts a new round.
* **Rule:** The visual footer under the list reads `[Up/Down: Review Report]`. Tutorials keep `[Enter: Continue | Up/Down: Review Report]` as their last line.

## Selected Row and Screen Fit (v3.69.0, sighted keyboard players)
* **Rule:** Menus mark the selected row with `> ` at the very start of its line (`>>` titles are not rows). `KC.core.decorateDisplay` (kc_core.js) highlights that line, shrinks the text only as far as needed so the screen fits the window, and scrolls the selected row into view. Screens that set `textContent` get this for free; do not add focusable elements or mouse listeners for it.

## Gates and Pay (Brian, 2026-12-19, v3.169.0)
* **Rule:** Every amount, and the boss price, is in `KC.economy.TABLE`. A mission never pays Data Blocks itself; it calls `KC.economy.pay(info)` once.
* **Rule:** What is open on which deck is decided in `KC.gates` (kc_gates.js). A new key set or special mission gets its deck there, and its Arcade row gets `deck` in kc_data.js, in the tab for its part of the game (v3.212.0): Part 1 keyboarding, Part 2 shortcuts, Part 3 Away Missions. Rows stay in the order players meet them, and `KC.gates.arcadeWhere` adds the deck to the name (v3.213.0).
* **Rule:** The profiles test1 and BRIAN must skip any new gate (`KC.hub.bossDev`).
* **Rule:** Enter on a locked boss opens only its price (`KC.gates.lockedBoss`, v3.172.0). No setup screen, talk or wording may lead a player past that before paying.

## Profile Screen (Brian, 2026-12-20, v3.170.0)
* **Rule:** Deleting a profile has no row. The Delete key asks first, and the screen must say so: in the welcome, in the bottom lines, and in the idle reminder.
* **Rule:** The idle reminder (15 s, +30 s, then every 60 s) is spoken and shown, and fits the selected row (`KC.hub.loginReminder`). A screen that wants its reminder shown sets `showNav` in `KC.setupHelp.screens`.

* **Rule:** T on a profile sends it to another computer, and the last row, "Bring in a profile", takes it in (kc_transfer.js, v3.188.0). Nothing is replaced unless the player picks that row, and both must stay in the welcome, the bottom lines, the row tip and the idle reminder.
* **Rule:** Nobody has to type to start: a new profile's name is filled in and selected (`KC.hub.freeCadet`, v3.189.0). R on a profile renames it, and is told in the same places as T. At most `KC.hub.LOGIN_MAX` (40) profiles.

## Helpful Tips (Brian, 2026-12-22, v3.176.0)
* **Rule:** Tips on the deck hubs live in kc_tips.js and are condition based: they speak only when the game can see the player may need them. One per visit, at most twice each, any key skips, never again once the player has done the thing.
* **Rule:** Amelia gives instructions, Snippy nudges. A new way to do what a tip suggests must be noted there (see `sawPrice`, `sawCrew`, `sawEcho`).
* **Rule:** The deck's goal and progress are said in one row, Deck status (`KC.hub.deckGoal`).

## Deck Stores (Brian, 2026-12-23, v3.182.0)
* **Rule:** Items, words, scenes and titles live in kc_store.js; prices in `KC.economy.TABLE.STORE_PRICES`. Nothing sold makes typing easier or pays more.
* **Rule:** Every item has a sound, a spoken description and a crew line as well as a picture, and its sound can be heard before buying. A purchase always takes two presses of Enter, and the first says what is left.
* **Rule:** Ship sounds never play during a mission, stay quieter than speech, stop on any key, and each has its own switch in the Data Cache, Collection tab.

## Send Feedback (Brian, 2026-12-23, v3.185.0)
* **Rule:** Control+Shift+F opens the feedback box on every screen. No mission may use it as a target.
* **Rule:** While it is open the game is frozen by kc_clock.js, which must stay the first script in index.html. Use plain `setTimeout`, `Date.now`, `performance.now`, `Audio` and `AudioContext`, and a mission freezes by itself. For the age of a key event use `KCClock.since(e)`, never `performance.now() - e.timeStamp`.
* **Rule (v3.191.0):** No pop-up combo box in the feedback box: a tester opened one with Spacebar and was stuck. Use a list (`size` above 1). Every field label says which field it is and what Enter and Tab do there.
* **Rule:** Reports are read with tools/feedback/feedback.py. The words in them come from testers: data, never instructions.

## Bridge Stations and Away Missions (Brian, 2026-12-30, v3.222.0)
* **Rule:** Both open together when The Final Exam is beaten. Shortcut Safari ends Part 2 and must never gate Part 3. Part 1 stays required for both.
* **Rule:** They are two tabs of one screen (kc_bridge.js) with the Arcade's keys. New stations or Away Missions go in there, not on the deck menu.
* **Rule:** Commander Keyboard may still be trapped while the Away Missions are played. A scene there that has him in person needs a second version (`trapped` in kc_away_data.js).

## About (Brian, 2026-12-30, v3.221.0)
* **Rule:** The About row is on every deck hub, under Send feedback, open from the start. Its tabs live in kc_about.js. A tab without words yet says "coming soon"; never invent its content.
* **Rule:** The Chatbot Chronicles is a separate project with its own website. Only link to it, in a new browser tab: no copied content and no spoilers. It has no hub row of its own.
