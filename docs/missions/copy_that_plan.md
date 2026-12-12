# Copy That (working name): Bridge Deck shortcut mission plan, version 1

Bridge Deck (Deck 5) unique mission. Planning only, nothing built. Written 11 December 2026 from Brian's ask: practise the modifier-key shortcuts from his Screen Reader Fundamentals course (Control+C, Control+V, Control+B and so on), for players who already know the keyboard.

## Questions for Brian

1. **Name?** Recommended: **Copy That**. It is radio talk on a ship's bridge ("Copy that, Captain") and it is also the first shortcut you learn. Other names, best first:
   - **Control Room**: the Bridge is the ship's control room, and you hold Control the whole time.
   - **Shortcut Safari**: Amelia's song title from the Chronicles (season 2). Could instead be the name of the Bridge cut scene, or of Level 1.
   - **Captain's Orders**: says what happens, less of a pun.
   - **Hotkey Helm**: short and silly.
2. **Which shortcuts?** Can you give me the shortcut list from your Screen Reader Fundamentals course (or tell me where the file is)? I couldn't find the course material on this computer. Recommended until then: the starter list in "Shortcuts" below, then trimmed to match your course.
3. **Three levels: a quick-fire drill, then real editing, then a long chained edit?** Recommended: yes (see "Game play"). Level 2 and 3 use a real edit box, so NVDA and JAWS read every move exactly as they would in Notepad or Word. That is what makes it practice for real life rather than a reflex quiz.
4. **What about shortcuts the game can never catch** (Alt+Tab, Alt+F4, Control+W, Windows key shortcuts, screen reader commands such as Insert+T)? Recommended: a "Hands off" round, where Junie asks "Which keys close a window?" and you choose the answer from a short list with the arrows and Enter. You learn them without ever pressing them. The alternative is to leave them out.
5. **Leave Alt shortcuts (Alt+F for the File menu, F10, Alt+letter) out of the first build?** Recommended: yes. Pressing and letting go of Alt can move focus to the browser's own menu, which drops a screen reader out of the game. They go into the "Hands off" round until a capture test proves they are safe.
6. **Who runs it?** Recommended: Lieutenant Junie calls the orders from the navigation console (flat, deadpan, laminates things). The Captain sends his messy orders with that day's excuse for not editing them himself. Amelia's "Shortcut Safari" opens the mission as a one-line joke (she wants to sing it, Junie says no). Commander Keyboard gets one proud line when you clear Level 3. First build is screen reader lines only.
7. **How it leads to the Captain's Chair?** Recommended: Level 3's last order is Junie's laminated sign on the Captain's Chair, "DO NOT SIT. THIS MEANS YOU." You select and delete the word NOT. Clearing Level 3 is not required for the ending (the 25 words per minute exam stays the only gate), but it is the first time the chair is offered to you.
8. **Two game-wide key fixes before this mission?** Recommended: yes to both.
   - The progress wipe (Control+Shift+Backspace or Control+Shift+Delete) happens at once today with no question. Make it ask "Press Enter to wipe all progress, Escape to cancel", and switch it off while Copy That is running.
   - The music keys (Shift+V volume, Shift+M style) also fire on Control+Shift+V (paste as plain text). Make them work only when Control, Alt and Windows are not held, and switch them off during Copy That, the same as the typing test.

## Story framing

- The ship is fixed and free, and the Bridge is where it gets steered. Every order to the ship is typed, and the Captain refuses to edit his own orders. Today's excuse is always fresh ("My keyboard is Bluetoothed to the toaster").
- His orders arrive full of mistakes. Junie, at the navigation console, has no hands, so you do the editing. "Copy that" is your reply every time.
- Junie is the host: flat, efficient, quietly proud of her laminator. Snippy chips in on wrong keys ("You pressed Control W. Please never do that on my Bridge.").
- The theme fits the ending: a ship's typist doesn't just type fast, they can fix anything, quickly, without looking.

## Game play

### Level 1: Call signs (the drill)

- Junie calls an action ("Copy that", "Bold it", "Undo"). You press the shortcut. One call at a time, a round is 10, 20 or 30 calls.
- No text and no edit box: this level teaches which keys go with which action.
- A right answer: a soft confirm sound and the next call. A wrong combination: a soft miss sound and the game says what you actually pressed, for example "That was Control V, paste." That teaches as well.
- A letter pressed without Control: "Hold Control". Pressing Control, Shift or Alt on their own is ignored, never a miss.
- After two misses on one call, the keys are spoken once ("Control and C").
- Calls are drawn only from the sets chosen on the setup screen.

### Level 2: Captain's Orders (real editing)

- A real one-line edit box holds a short order from the Captain, for example "Set course for the the space cow barn."
- Junie gives one task at a time: "Delete the extra the", "Go to the end of the line", "Select the word cow", "Cut it", "Paste it after barn", "Undo that".
- The task is checked by what the edit box looks like, not by which keys you used. Any route works, but the results say how many keys you pressed against Junie's par ("4 keys, par 2"). Arrowing letter by letter still works, it is just slower and over par.
- Moving and selecting keys (arrows, Home, End, Control+arrows, Shift+arrows) behave natively, so the screen reader says the word, the line, or "selected" exactly as in Notepad.
- Copy, cut, paste and undo are handled by the game, with its own clipboard and undo list. This keeps the player's real clipboard untouched, and works the same in every browser. The game says what happened ("Cut: cow").
- Bold, italic and underline can't be shown in a plain edit box, so they stay in Level 1 and the "Hands off" round.

### Level 3: Full watch (the chained log)

- A three or four line Captain's log with several mistakes. Junie reads a list of orders once, then you work through them in order. Slash repeats the current order.
- Includes moving lines (cut, Control+End, paste), selecting to the end of a line (Shift+End), deleting whole words (Control+Backspace), and finding a word with Control+F (the game's own find, which jumps to the word).
- The last log of the level is Junie's laminated Captain's Chair sign (question 7).

### Hands off (question 4)

- Five to ten questions mixed into any level, or as a short round on its own: "Which keys switch between open windows?" with three choices read by the arrows. Nothing is pressed except arrows and Enter.

### How it is not a reskin

- System Override and Interception: one key or symbol, pure reaction. Copy That needs two or three keys held together, and Levels 2 and 3 are real editing with screen reader feedback.
- Typing Certification: speed on text you type. Copy That never asks you to type words, only to move, select and change them.
- No other mission uses the screen reader's own reading of an edit box as part of the game.

## Shortcuts

Windows names. On a Mac, Command is accepted wherever Control is asked for, and the game says "Command" instead (to confirm in testing; Windows is the target).

### Sets (each one can be switched on or off on the setup screen)

| Set | Shortcuts | Levels |
| --- | --- | --- |
| Clipboard | Control+C copy, Control+X cut, Control+V paste, Control+A select all, Control+Z undo, Control+Y redo | 1, 2, 3 |
| Documents | Control+S save, Control+O open, Control+P print, Control+F find | 1 (find also 3) |
| Formatting | Control+B bold, Control+I italic, Control+U underline | 1 |
| Moving | Home, End, Control+Home, Control+End, Control+Left and Right (by word), Control+Up and Down (by paragraph) | 1, 2, 3 |
| Selecting | Shift+arrows, Shift+Home, Shift+End, Control+Shift+Left and Right, Control+Shift+Home and End | 1, 2, 3 |
| Deleting | Backspace, Delete, Control+Backspace, Control+Delete (whole word) | 1, 2, 3 |
| Fields | Tab and Shift+Tab (next and previous field), Enter, Space | 1 |

### Never pressed in the game (Hands off round only)

- Browser keys the page can't catch in Chrome, Edge or Firefox: Control+W (close tab), Control+T, Control+N, Control+Tab, Control+Page Up and Page Down, Control+Shift+T. Chrome sends these straight to the browser.
- Windows keys: Alt+Tab, Alt+F4, the Windows key shortcuts (Windows+D, Windows+E), Control+Escape, Control+Shift+Escape, Control+Alt+Delete.
- Screen reader commands: anything with Insert or Caps Lock (the NVDA and JAWS keys), plus Control+Alt+N (starts NVDA).
- Alt and F10 menus (question 5), and Control+R (reload; the game already lets that through on purpose).
- Control+Shift on its own can switch keyboard language on computers with two layouts, and Alt+Shift does the same, so no target is ever just those.

### Capture test before building

- A hidden test screen in the developer console lists every planned shortcut and says "caught" or "not caught" as you press each one.
- Brian runs it in Chrome and Edge with NVDA, and with JAWS if possible. Anything not caught everywhere moves to the Hands off round. The final list in the build is the tested one, not this one.

## Controls during a round

- Tab and Shift+Tab are targets here, so they are never repeat keys in this mission (an exception to the repeat-key standard, like Slash in Interception).
- Slash: repeat the current call or order.
- Backslash: hint, says the keys once ("Control and X").
- Equals: status (calls left, misses, time).
- Escape: leave the round, no penalty.
- In Levels 2 and 3, Slash, Backslash and Equals are caught by the game and never typed into the edit box. The orders never need those characters.

## Screen reader notes

- Pressing Control stops NVDA and JAWS talking. That is normal and handy, but the How to play guide says to hear the whole call first. Slash repeats it.
- The game's spoken lines come after the player's keys, so the screen reader's own reading of the edit box comes first and the game's line follows. The game waits about 300 milliseconds after a move before speaking, so it never cuts off the screen reader saying "selected".
- The edit box keeps the screen reader in focus mode (forms mode in JAWS), the same as the game's input today.
- Sighted keyboard players see the edit box itself, with the caret and highlighted selection, plus the current order in large text.

## Timing

- Setup row "Pace": Practice (no clock, the calm option), Steady (8 seconds a call on Level 1, 30 seconds an order on Level 2), Sharp (4 seconds and 15 seconds).
- Level 3 has one clock for the whole log on Steady and Sharp, none on Practice.
- When time runs out on a call it counts as a miss and moves on; nothing ever gets stuck.
- Time is shown by sound: a soft tick in the last 3 seconds, well under speech.

## Levels and clearing

| Level | Name | What you do | Cleared when |
| --- | --- | --- | --- |
| 1 | Call signs | Press the shortcut Junie calls | 85 percent of a round right, on Steady or Sharp |
| 2 | Captain's Orders | Real edits on one line | Every order done, on Steady or Sharp |
| 3 | Full watch | A whole log of orders | The log done in time, on Steady or Sharp |

## Scoring and results

- Results read line by line with Down Arrow: calls right of total, accuracy, average time, keys pressed against par (Levels 2 and 3), most-missed shortcuts, Data Blocks, then the standard exit line "Press Enter to return to the mission setup, or Escape to return to the deck hub."
- Most-missed shortcuts are kept, and the next Level 1 round calls them more often.
- Record kept per level with recent history, like Shift Change.

## Rewards

- 1 Data Block per call or order done right, plus 20 the first time each level is cleared.

## Setup screen

- Row 1 How to play, then Level, Shortcut sets, Pace, Round size (10, 20, 30, Level 1 only), History, and last Start mission. Row positions spoken, X plays the mission instructions, idle prompt, like every mission.
- Placement: the Arcade until the Bridge Deck exists.

## Rule changes needed (.rules/ux_ui.md)

- "Banned targets" becomes: Control, Alt, Shift, Meta, Tab and Caps Lock are never targets on their own. Combinations from the tested shortcut list may be targets in the Bridge Deck shortcut mission only. Tab and Shift+Tab may be targets there too.
- Add the two key fixes from question 8 as rules: the progress wipe always asks first, and the music keys never fire with Control, Alt or Windows held.

## Audio (later, nothing rendered now)

- First build: screen reader lines and existing sounds only.
- Later, after a dry-run cost and Brian's yes: Junie's calls and orders (about 60 short lines), the Captain's excuses (Brian's clone), Snippy's wrong-key lines, Commander Keyboard's Level 3 line. Estimate when the wording is settled.
- Amelia's "Shortcut Safari" song could be a Suno track later for the Bridge cut scene.

## Build notes (for later)

- New file mission_copythat.js (name to follow question 1), setup state COPYTHAT_SETUP, Arcade item type copythat_mission, settings profile.settings.copythat, record mission_records["D05-COPYTHAT"].
- Add the mission to the list in kc_input.js that already switches off Shift+V and Shift+M during the typing test, Shift Change and Interception.
- Level 1 reads keydown with e.ctrlKey, e.shiftKey and e.key (or e.code for letters, so other keyboard layouts still work) and calls preventDefault on every target.
- Levels 2 and 3 use a real textarea (single line for Level 2). Moving and selecting keys are left native; copy, cut, paste, undo, redo and find are caught and done by the game with its own clipboard and history, because changing the text by code breaks the browser's own undo.
- Checks run after each keyup by comparing the text, caret and selection with the order's goal.
