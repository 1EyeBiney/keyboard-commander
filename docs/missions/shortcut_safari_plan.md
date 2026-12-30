# Shortcut Safari: Bridge Deck shortcut mission plan, version 4

Bridge Deck (Deck 5) unique mission. Planning only, nothing built. The goal is to practise the shortcuts from Brian's Screen Reader Fundamentals teaching, for players who already know the keyboard.

- Version 1 (11 December 2026) was called "Copy That". Brian answered all eight of its questions the same evening (see "Decided").
- Version 2 adds his answers and a much fuller shortcut list, taken from his Windows Screenreader Primer, Fifth Edition, Appendix 1 Keystrokes (C:\Gdrive\.FAFTB\.JAWS training\Windows Screenreader Primer Fifth Edition\Windows Screenreader Primer Fifth EditionChapter Files in Word\A1 Keystrokes.docx).
- The two game-wide key fixes he approved were built in v3.99.0.
- Version 3 (12 December 2026): Brian said yes to all five version 2 questions. No questions are open. The shortcut capture test is built (v3.100.0, developer console) and waits for Brian to run it. The mission itself is not built yet.
- Built in v3.101.0 (12 December 2026, Brian said proceed): mission_safari.js, in the Arcade. First build differences from this plan: the Stop row picks one stop or all (not on/off per stop); Hands off questions have double the call time; Level 2 rounds are 3 orders from 6; Level 3 is one of 2 logs plus the chair sign.
- Version 4 (12 December 2026): Brian ran the capture test in Chrome with NVDA: 87 of 91 caught (see "Capture test results"). Brian: the Applications key is not used in the mission at all.

## Decided (Brian, 11 December 2026)

1. **Name: Shortcut Safari.** Amelia wrote the song in her spare time. It plays in the Bridge cut scene, and Escape skips it.
2. **Shortcut list:** the starter list is fine, but a full mission needs more. Use the Primer's keystrokes appendix.
3. **Three levels:** Call signs (the drill), Captain's Orders (real editing), Full watch (a chained log).
4. **"Hands off" round:** shortcuts the game can never catch are learned by choosing the answer from a list, never pressed.
5. **Alt shortcuts are left out of the first build.** They go in the Hands off round until a capture test proves them safe.
6. **Cast:** Junie calls the orders. The Captain sends messy orders with that day's excuse. Amelia wants to sing, and Junie says no. Commander Keyboard gets one proud line at the end.
7. **Lead-in to the Captain's Chair:** Level 3's last order is Junie's laminated sign, "DO NOT SIT. THIS MEANS YOU." You delete the word NOT. It is not required for the ending.
8. **Two game-wide fixes:** done in v3.99.0. The progress wipe (Control+Shift+Backspace or Delete) now asks first, with Enter to wipe and any other key to cancel. The music keys Shift+V and Shift+M no longer fire when Control, Alt or Windows is held, so Control+Shift+V is free.

## Round 2 decisions (Brian, 12 December 2026, all yes)

1. **Shortcuts sorted by program, each program a "stop" on the safari.** Each stop is one Bridge console with its own programs (see "Stops"). The setup screen picks which stops are in a round, and Level 1 can mix them. A round can also say "Same keys, different room": Control+R is Reply in Outlook but Right align in Word, and Control+F is Forward in Outlook but Find everywhere else.
2. **First build stops:** Captain's Log (text reading, selecting, editing, Word formatting), Navigation (web browsing), Ship Systems (Windows and files), Comms (Outlook), and Snippy's Core (screen reader commands, Hands off only). Excel, PowerPoint, PDFs, Gmail, Google Calendar, Google Drive and Zoom come in a second build.
3. **A "Screen reader" row on the setup screen: NVDA (first), JAWS, Narrator.** The commands differ (find text is Control+Insert+F in NVDA, Control+F in JAWS), so the Hands off questions and the hints ask about your own screen reader. The Primer already marks which is which.
4. **Single-letter keys are practised too.** These are the web quick keys (H for heading, B for button, T for table, Shift+H to go back) and the Gmail and Calendar letters (C to compose, G then I for Inbox). They live at the Navigation stop. The game can catch them because it keeps the screen reader in focus mode, and each call says where they work ("On a web page, in browse mode: next heading").
5. **Office ribbon sequences (Alt, H, I, R and so on) are Hands off in the first build**, because they start with Alt. If the capture test shows Alt can be caught safely, they move to a "press it" round in the second build, where you press Alt and then the letters one at a time.

## Version 5 proposals (after Brian's play test, 12 December 2026)

Brian played all three levels and likes them. He found Level 1 hard to start cold, even as the teacher, and asked about levels for other programs and for screen reader use.

### Questions for Brian

1. **A guided level first, called Field Guide?** Recommended: yes, as the new Level 1. The others move up: 2 Call signs, 3 Captain's Orders, 4 Full watch.
   - Junie teaches a small batch of 4 or 5 shortcuts from one stop, one at a time: "Copy. Control and C. Press it now."
   - Once each has been pressed, she calls the same batch again without the keys. A miss gives the keys straight away, with no penalty.
   - The batch is finished when each shortcut has been pressed right twice without help. Then the next batch.
   - No clock. Progress is saved per batch, so a player can come back to the next batch later.
   - Hands off shortcuts are taught the same way, but Junie says "Never press this one here," and the player answers its question instead.
2. **Practice rooms for other programs, like Levels 3 and 4 do for text?** Recommended: yes, one at a time, each a small pretend version of the program that the game reads aloud (the screen reader can't read a real Outlook inside the game).
   - Comms desk (Outlook): an inbox list, Up and Down through messages, Control R to reply, Tab and Shift Tab through the To, Subject and message fields, Control Enter to send, Control Shift R reply all, Control 2 to the calendar.
   - Cargo manifest (Excel): a small grid read as "B3, 42", arrows, Control Home and End, Control arrows to the edges of the data, Shift Spacebar and Control Spacebar to select a row or column, Control Shift 4 for dollars, Control Semicolon for today's date.
   - Navigation page (web): a pretend page read in browse mode style, H and Shift H for headings, 1 to 6 for levels, B, E, X, F, T and Tab for buttons, edit boxes, checkboxes, form fields, tables and links, D or R for landmarks.
   - Which first? Recommended: Comms desk, then Cargo manifest, then Navigation page.
3. **Add the second build stops to Call signs and Field Guide now?** Recommended: yes. Cargo Manifest (Excel), Briefing Room (PowerPoint and PDFs) and Fleet Call (Gmail, Google Calendar, Drive and Zoom), using the shortcuts the capture test caught. The ones it didn't, and the Alt keys, stay Hands off until the Alt press-it round.
4. **Screen reader levels?** The game can never catch NVDA or JAWS commands (Insert and Caps Lock combinations), so Snippy's Core can't be a pressing level. Recommended: Snippy's Core gets its own Field Guide batches and a quiz round (Hands off questions only, with the screen reader row choosing NVDA, JAWS or Narrator), plus a short "try it for real" line after each batch, for example "Now press Insert T in any window to hear its title." Listening skills stay with the Away Missions after the Bridge.

## Story framing

- The ship is fixed and free, and the Bridge is where it gets steered. Every order to the ship is typed, and the Captain refuses to edit his own orders. Today's excuse is always fresh ("My keyboard is Bluetoothed to the toaster").
- Amelia wrote a song in her spare time, "Shortcut Safari", and she plays it in the Bridge cut scene whether anyone asked or not. Escape skips it. In the mission, she keeps offering to sing it, and Junie keeps saying no.
- Junie, at the navigation console, has no hands, so she calls the orders and you carry them out. She is flat, efficient and quietly proud of her laminator.
- The safari is a tour of the Bridge consoles, and each console runs different programs (see "Stops").
- Snippy chips in on wrong keys ("You pressed Control W. Please never do that on my Bridge.").
- The theme fits the ending: a ship's typist doesn't just type fast, they can drive any program from the keyboard.

## Stops (question 1)

| Stop | Bridge console | Programs from the Primer | First build? |
| --- | --- | --- | --- |
| Captain's Log | The Captain's log, which he never writes | Text reading and navigation, text selection and editing, Word formatting and headings | Yes |
| Navigation | Junie's console | Web browsing: opening pages, web navigation, forms and tables, quick keys | Yes |
| Ship Systems | Snippy's systems panel | Windows navigation, files and folders | Yes |
| Comms | The comms station | Outlook mail and calendar | Yes |
| Snippy's Core | Snippy herself | Screen reader basics (NVDA, JAWS, Narrator). Hands off only | Yes |
| Cargo Manifest | The supply officer's desk | Excel | Second build |
| Briefing Room | The big screen | PowerPoint, PDFs in Acrobat Reader | Second build |
| Fleet Call | The video link | Zoom, Gmail, Google Calendar, Google Drive, Docs and Sheets | Second build |

## Game play

### Level 1: Call signs (the drill)

- Junie calls an action with its stop ("Captain's Log: bold it", "Comms: reply to all"). You press the shortcut. One call at a time; a round is 10, 20 or 30 calls.
- No text and no edit box: this level teaches which keys go with which action, in which program.
- A right answer: a soft confirm sound and the next call. A wrong combination: a soft miss sound and the game says what you pressed, and what it does at this stop ("That was Control V, paste").
- A letter pressed without Control: "Hold Control". Control, Shift or Alt on their own are ignored, never a miss.
- After two misses on one call, the keys are spoken once ("Control and Shift and R").
- "Same keys, different room" calls turn up now and then once a player has more than one stop switched on.
- Hands off questions (below) are mixed in for shortcuts that can't be pressed.

### Level 2: Captain's Orders (real editing)

- A real one-line edit box holds a short order from the Captain, for example "Set course for the the space cow barn."
- Junie gives one task at a time: "Delete the extra the", "Go to the end of the line", "Select the word cow", "Cut it", "Paste it after barn", "Undo that".
- The task is checked by what the edit box looks like, not by which keys you used. Any route works, but the results compare your key count with Junie's par ("4 keys, par 2").
- Moving and selecting keys (arrows, Home, End, Control+arrows, Shift+arrows, Control+Shift+arrows) behave natively, so the screen reader says the word, the line or "selected" exactly as in Notepad.
- Copy, cut, paste, undo and select all are handled by the game, with its own clipboard and undo list. The player's real clipboard is never touched, and it works the same in every browser. The game says what happened ("Cut: cow").
- This level uses the Captain's Log stop only. Bold, italic and underline can't be shown in a plain edit box, so they stay in Level 1.

### Level 3: Full watch (the chained log)

- A three or four line Captain's log with several mistakes. Junie reads the list of orders once, then you work through them in order. Slash repeats the current order.
- Adds moving by paragraph (Control+Up and Down), selecting a line (Shift+Down), selecting to the end (Shift+End, Control+Shift+End), deleting whole words (Control+Backspace), moving a line (cut, Control+End, paste), and finding a word with Control+F (the game's own find, which jumps to the word).
- The last log of the level is Junie's laminated Captain's Chair sign. You select and delete NOT. Commander Keyboard says his proud line, and the chair is offered for the first time.

### Hands off

- Junie asks, for example, "Which keys switch between open windows?" Three answers are read with Up and Down, and Enter chooses. Nothing else is pressed.
- Used for every shortcut marked "Hands off" below, including the screen reader's own commands for the screen reader chosen on the setup screen.
- Wrong answers are always real shortcuts from the same stop, so the question also teaches the neighbours.

### How it is not a reskin

- System Override and Interception: one key or symbol, pure reaction. Shortcut Safari needs two or three keys held together, and Levels 2 and 3 are real editing with screen reader feedback.
- Typing Certification: speed on text you type. Shortcut Safari never asks you to type words, only to move, select, change and command.
- No other mission uses the screen reader's own reading of an edit box as part of the game.

## Shortcuts, from the Primer

Each shortcut is marked:
- **Press:** the game should be able to catch it. To be confirmed by the capture test.
- **Test:** might be caught, might be taken by the browser, Windows or the screen reader. The capture test decides.
- **Hands off:** the browser, Windows or the screen reader always takes it. It is learned in the Hands off round only.

Windows names. On a Mac, Command is accepted wherever Control is asked for, and the game says "Command" (Windows is the target).

### Captain's Log: text reading and navigation

| Keys | Action | Mark |
| --- | --- | --- |
| Left and Right Arrow | Read by character | Press |
| Control+Left and Right Arrow | Read by word | Press |
| Up and Down Arrow | Read by line | Press |
| Control+Up and Down Arrow | Read by paragraph | Press |
| Home, End | Start and end of line | Press |
| Control+Home, Control+End | Top and bottom of document | Press |
| Alt+Up and Down Arrow | Previous and next sentence (NVDA and Narrator) | Hands off (did not arrive) |
| Insert+Down Arrow, Insert+A | Say all (desktop and laptop layout) | Hands off |
| Insert+N, Insert+Y | Next and previous sentence (JAWS) | Hands off |

### Captain's Log: selecting and editing

| Keys | Action | Mark |
| --- | --- | --- |
| Shift+Right Arrow | Select a character | Press |
| Control+Shift+Right Arrow | Select a word | Press |
| Shift+Down Arrow | Select a line | Press |
| Shift+Home, Shift+End | Select to start or end of line | Press |
| Control+Shift+Down Arrow | Select a paragraph | Press |
| Control+Shift+Home, Control+Shift+End | Select to top or end of document | Press |
| Control+A | Select all | Press |
| Control+C, Control+X, Control+V | Copy, cut, paste | Press |
| Control+Z, Control+Y | Undo, redo | Press |
| Control+Backspace, Control+Delete | Delete a whole word | Press |
| Insert+F9, Insert+F10 | Mark start and end of a selection (NVDA) | Hands off |
| Control+Windows+K | Temporary placemarker (JAWS) | Hands off |

### Captain's Log: Word

| Keys | Action | Mark |
| --- | --- | --- |
| Control+S | Save | Press |
| Control+B, Control+I | Bold, italic | Press |
| Control+U | Underline | Hands off (Chrome opened its page source; the game never saw it) |
| Control+L, Control+E, Control+J, Control+R | Align left, centre, justify, right | Press |
| Control+Alt+1, 2, 3 | Heading levels 1, 2, 3 | Press |
| Control+Shift+N | Normal style | Hands off (Chrome takes it) |
| Control+Shift+E | Track changes on or off | Press |
| F7 | Spell check | Hands off (F keys belong to the browser) |
| F12 | Save As | Hands off |
| Alt, then ribbon letters (Alt H E, Alt R W, Alt N H and others) | Ribbon commands | Hands off (question 5) |
| Insert+F | Check formatting | Hands off |

### Navigation: web browsing

| Keys | Action | Mark |
| --- | --- | --- |
| H and Shift+H | Next and previous heading | Press |
| 1 to 6 | Next heading at that level | Press |
| Tab and Shift+Tab | Next and previous link or field | Press |
| B, C, E, X, F, T, G, N, P | Button, combo box, edit box, checkbox, form field, table, graphic, text, paragraph | Press |
| D (NVDA, Narrator), R (JAWS) | Next region or landmark | Press |
| R (NVDA, Narrator), A (JAWS) | Next radio button | Press |
| Control+Home, Control+End | Top and bottom of page | Press |
| Control+F | Find text (JAWS) | Press |
| Control+Insert+F, Insert+F3 | Find and find next (NVDA and Narrator) | Hands off |
| F3 | Find next (JAWS) | Hands off |
| Control+D, Control+H, Control+J | Bookmark, history, downloads | Press |
| Alt+D or F6 | Address bar | Hands off |
| Alt+Left and Right Arrow, Backspace | Back and forward a page | Hands off |
| Control+T, Control+Tab, Control+W, Control+F4 | New tab, next tab, close tab | Hands off |
| Alt+F4 | Close the browser | Hands off |
| Control+Shift+Delete | Clear browsing history | Hands off |
| Alt+F, then S or L | Browser menu, settings, more tools | Hands off |
| Insert+F6, Insert+F7, Insert+F5 | Headings, links or elements, form fields lists | Hands off |
| Insert+Spacebar, Insert+Z | Browse mode (NVDA), virtual cursor (JAWS) | Hands off |
| Control+Alt+arrows | Move through a table | Hands off (did not arrive) |

### Ship Systems: Windows and files

| Keys | Action | Mark |
| --- | --- | --- |
| Down Arrow, first letter | Move to a file | Press |
| Spacebar | Select the first file | Press |
| Shift+Down Arrow | Select files in a row | Press |
| Control+Spacebar | Select files one at a time | Press |
| Control+A | Select all files | Press |
| Control+Shift+Home, Control+Shift+End | Select to first or last file | Press |
| Control+C, Control+X, Control+V | Copy, cut, paste files | Press |
| Control+Shift+N | New folder | Hands off (Chrome takes it) |
| Windows+M, Windows+D | Go to the desktop | Hands off |
| Windows key | Start menu | Hands off |
| Windows+B | Notification area (NVDA and Narrator) | Hands off |
| Insert+F11 | System tray (JAWS) | Hands off |
| Alt+Tab | Switch windows | Hands off |
| Alt+F4 | Close a window or program | Hands off |

### Comms: Outlook

| Keys | Action | Mark |
| --- | --- | --- |
| Control+N | New message | Hands off (Chrome takes it) |
| Tab and Shift+Tab | Move through message fields | Press |
| Control+Enter, Alt+S | Send | Control+Enter Press, Alt+S Hands off |
| Control+R | Reply | Press (the mission must catch it; the game lets Control+R reload elsewhere) |
| Control+Shift+R | Reply all | Press |
| Control+F | Forward | Press |
| Control+Y | Folder tree | Press |
| Control+Shift+E | New folder | Press |
| Control+Shift+I | Go to Inbox | Press |
| Control+1, 2, 3 | Mail, calendar, contacts | Press |
| Control+Shift+C | New contact | Press |
| Control+E | Search | Press |
| Control+Alt+K | Search this folder only | Press |
| Control+Alt+1 to 4 | Day, work week, week, month view | Press |
| Control+Shift+A, Control+Shift+Q | New appointment, new meeting | Press |
| Alt P B | Add or remove BCC | Hands off |

### Snippy's Core: screen reader basics (all Hands off)

| Screen reader | Keys | Action |
| --- | --- | --- |
| NVDA | Insert+T | Title of window |
| NVDA | Control+Alt+N | Start NVDA |
| NVDA | Insert+Q | Quit NVDA |
| NVDA | Insert+N | NVDA menu |
| NVDA | Insert+4 | Command keys spoken on or off |
| NVDA | Control+Insert+Up and Down Arrow | Voice faster or slower |
| NVDA | Insert+S | Speech on or off |
| NVDA | Insert+Spacebar | Browse mode on or off |
| JAWS | Insert+T | Title of window |
| JAWS | Insert+1 | Keyboard help |
| JAWS | Insert+F4 | Quit JAWS |
| JAWS | Control+Windows+Alt+Page Up and Down | Voice faster or slower |
| JAWS | Insert+Spacebar, then S | Speech on or off |
| JAWS | Insert+Z | Quick keys on or off |
| JAWS | Insert+Spacebar, then T | Table layer |
| Narrator | Control+Windows+Enter | Start or stop Narrator |
| Narrator | Control+Windows+N | Narrator menu |
| Narrator | Insert+Spacebar | Scan mode on or off |
| Narrator | Insert+Equals, Insert+Dash | Voice faster or slower |

### Second build stops (from the same appendix)

- **Cargo Manifest (Excel):** Control+Home, Control+End, Control+arrows, Control+G, Shift+Spacebar, Control+Spacebar, Control+1, Control+Shift+4, Control+Shift+5, Control+Semicolon, Control+Shift+L, Alt+Equals, Control+P, and the ribbon sequences (Alt H I R and others, Hands off), plus the JAWS monitor cell keys (Hands off).
- **Briefing Room (PowerPoint and PDFs):** Control+M, Tab, Escape, Spacebar and Backspace in a slide show, F5, Shift+F5, F6 (Hands off), Control+Shift+N (Hands off), Control+Page Up and Down (Hands off).
- **Fleet Call (Zoom and Google):** Zoom's Alt keys (Alt+A mute, Alt+V video, Alt+Y raise hand and others, all Hands off unless Alt can be caught), Gmail letters (C, X, N, G then I, T, D, C, N, P, Shift+3) and Control+Shift+C or B for CC and BCC, Google Calendar letters (T, A, G, C, E, D, W, M, P or K, N or J), Drive's Alt keys (Hands off).

## Capture test results (Brian, 12 December 2026, Chrome with NVDA)

- **87 of 91 caught.** Every "Test" shortcut except the ones below was caught, so all of them are now marked Press.
- **Not caught (now Hands off):** Control+U (Chrome opened its page source in a new tab), Control+Alt+Down Arrow and Control+Alt+Right Arrow (table moves; never reached the game), Alt+Down Arrow (NVDA's next sentence; never reached the game).
- **Alt is safe:** Alt pressed and let go on its own was caught and focus stayed in the game. Alt+S, Alt+Equals and Alt+H were caught too. So the ribbon sequences (Alt, then H, I, R) can become a press-it round in the second build, as decision 5 allowed. The first build keeps them Hands off.
- **Applications key:** caught, but Brian does not want it used. Removed from the mission.
- Still worth a run in Edge and with JAWS before the build is final; the mission keeps one table of shortcuts, so moving one to Hands off is a one-line change.

## Capture test before building (built in v3.100.0)

- How to open it (v3.100.1): Arcade, first list, last item "Shortcut Capture Test", then Enter. It is also the last option in the developer console (Control+Shift+F2; on many laptops F2 needs the Fn key).
- It asks for 91 shortcuts one at a time ("5 of 91. Press Control Left Arrow. Read by word."). Press the shortcut. If the game says nothing, or the browser does something else, press Slash to mark it "did not arrive". Equals repeats. Escape stops and reads the report (Up and Down, line by line; Enter starts again; Escape closes).
- A different combination arriving is reported ("That came through as Control Shift C").
- The safe shortcuts come first. Before the risky ones (those that might reload the page or open a browser panel) it warns once. Results are saved after every key, so a reload loses nothing: the shortcut that was being tried is marked "lost", and the test resumes at the next one.
- If a shortcut is caught but the browser still acts on it (focus leaves the game, or the page reloads), it is marked that way. Alt on its own is checked by whether focus stays in the game after letting go.
- Results stay in the browser (localStorage "kc_shortcut_test"), so they can be read back afterwards.
- Brian runs it in Chrome and Edge with NVDA, and with JAWS if possible. Anything not caught everywhere moves to Hands off. The build uses the tested list, not this one.
- The test also checks whether pressing and letting go of Alt can be stopped from moving focus to the browser menu (question 5), and whether Control+R and Control+1 to 3 can be kept from the browser while the mission runs.

## Controls during a round

- Tab and Shift+Tab are targets here, so they are never repeat keys in this mission (an exception to the repeat-key standard, like Slash in Interception).
- Slash: repeat the current call or order.
- Backslash: hint, says the keys once ("Control and X").
- Equals: status (calls left, misses, time).
- Escape: leave the round, no penalty.
- On the Navigation stop, single letters are targets (question 4), so the repeat, hint and status keys stay Slash, Backslash and Equals, which no call uses.
- In Levels 2 and 3, Slash, Backslash and Equals are caught by the game and never typed into the edit box.

## Screen reader notes

- Pressing Control stops NVDA and JAWS talking. The How to play guide says to hear the whole call first; Slash repeats it.
- The game speaks after the screen reader has read a move (about 300 milliseconds later), so it never cuts off "selected".
- The edit box keeps the screen reader in focus mode (forms mode in JAWS), the same as the game's input today.
- Sighted keyboard players see the edit box with its caret and highlighted selection, the current call or order in large text, and the stop's name.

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
| 3 | Full watch | A whole log of orders, ending with the chair sign | The log done in time, on Steady or Sharp |

## Scoring and results

- Results read line by line with Down Arrow: calls right of total, accuracy, average time, keys pressed against par (Levels 2 and 3), most-missed shortcuts, Data Blocks, then the standard exit line "Press Enter to return to the mission setup, or Escape to return to the deck hub."
- Most-missed shortcuts are kept, and the next Level 1 round calls them more often.
- Record kept per level and per stop, with recent history, like Shift Change.

## Rewards

- 1 Data Block per call or order done right, plus 20 the first time each level is cleared.

## Setup screen

- Row 1 How to play, then Level, Stops (switch each on or off; Level 1 only), Screen reader (NVDA, JAWS, Narrator), Pace, Round size (10, 20, 30; Level 1 only), History, and last Start mission. Row positions spoken, X plays the mission instructions, idle prompt, like every mission.
- Placement: the Arcade until the Bridge Deck exists.

## The Bridge cut scene (later, with the elevator scenes)

- Amelia's "Shortcut Safari" song, which she wrote in her spare time. Escape skips the song at any point and goes straight on. The scene can be replayed from the Archive.
- The song could be a Suno track, with lyrics naming a few shortcuts per verse. Lyrics and a cost come to Brian before anything is made.

## Audio (later, nothing rendered now)

- First build: screen reader lines and existing sounds only.
- Later, after a dry-run cost and Brian's yes: Junie's calls and orders, the Captain's excuses (Brian's clone), Snippy's wrong-key lines, Amelia's offers to sing, Commander Keyboard's Level 3 line.

## Build notes (for later)

- New file mission_safari.js, setup state SAFARI_SETUP, Arcade item type safari_mission, settings profile.settings.safari, record mission_records["D05-SAFARI"].
- Add the mission to the list in kc_input.js that switches off Shift+V and Shift+M during the typing test, Shift Change and Interception. Also switch off the progress wipe and the Control+R pass-through while it runs.
- Level 1 reads keydown with e.ctrlKey, e.shiftKey, e.altKey and e.code for letters (so other keyboard layouts still work), and calls preventDefault on every target.
- Levels 2 and 3 use a real textarea (single line for Level 2). Moving and selecting keys are left native; copy, cut, paste, undo, redo, select all and find are caught and done by the game with its own clipboard and history, because changing the text by code breaks the browser's own undo.
- Checks run after each keyup by comparing the text, caret and selection with the order's goal.
- Shortcut data lives in one table (keys, action, stop, screen reader, mark), so the second build only adds rows.

## Built in v3.102.0 (Field Guide and new stops)

- Field Guide is Level 1; Call signs, Captain's Orders and Full watch are Levels 2, 3 and 4.
- Batches of up to 5 shortcuts per stop: the stop's Press shortcuts for your screen reader, then its Hands off ones. Teach (keys spoken, press it now; Hands off ones say "never press it here" plus a "try it for real" line), then a quiz where each is right twice without help. Progress saved per stop and screen reader; the Stop row says how many batches are learned. With All stops, the next unfinished batch comes first; when all are done, a random batch for review.
- New stops: Cargo Manifest (Excel), Briefing Room (PowerPoint and PDFs), Fleet Call (Gmail, Google Calendar, Drive and Zoom). Gmail's G then I style shortcuts are sequences; Calendar's P or K and N or J accept either key. Ribbon sequences, Zoom and Drive Alt keys, F5, Shift F11, Control P and the JAWS Excel commands are Hands off.
- Practice rooms: see below.

## Built in v3.103.0 to v3.105.0 (practice rooms)

- Each practice room is its own level, in mission_safari_rooms.js: Level 5 Comms desk (Outlook, v3.103.0), Level 6 Cargo manifest (Excel, v3.104.0), Level 7 Navigation page (web in browse mode, v3.105.0).
- Nine jobs from Junie in each. No clock. 1 Data Block per job, 20 for the first clear, which needs no hints.
- Comms desk: Control N would open a browser window, so a new message is Control Shift M (Outlook's other key); Control N is still accepted if it arrives. The To, Subject and Message boxes are real edit fields.
- Navigation page: quick keys follow the Screen reader row. The edit box uses Enter to start and finish typing, because Escape ends the round.

## Built in v3.206.0 and v3.207.0 (part 2 of the story)

- The stations and the exam are on the Bridge Deck once The Final Exam is won, and stay in the Arcade. Code: kc_part2.js.
- Since v3.222.0 (Brian, 30 December 2026) they are inside the Bridge Stations row, and passing the exam no longer opens the Away Missions: those open with the stations.
- The exam needs a qualifying round at all six stations, then the typed call to Commander Keyboard (row 2 of the exam setup). The test1 and BRIAN profiles skip both.
- Scenes: the way into the Archive (first Bridge arrival after winning), the rescue (first exam pass, before the results), the Warp Jump (next Bridge arrival). Screen reader lines only. Nothing is recorded.
- Animals: a right answer now and then plays a wrong animal, slow and low, then the right one.
- Shortcuts checked against the Primer. Three doubtful ones replaced in v3.218.0 (Brian: "just replace those"): JAWS Insert Up Arrow for the current line, Narrator Control Insert Period for the next sentence, and R to reply in Gmail.
