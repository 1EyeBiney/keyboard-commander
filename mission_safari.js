/* mission_safari.js - v0.1.0 (game v3.101.0)
 *
 * "Shortcut Safari" — the Bridge Deck (Deck 5) mission that practises the
 * shortcuts from Brian's Screen Reader Fundamentals teaching (Windows
 * Screenreader Primer, Fifth Edition, Appendix 1 Keystrokes). In the Arcade
 * for testing. Plan: docs/missions/shortcut_safari_plan.md (version 4).
 *
 * Story  : Lieutenant Junie, at the navigation console, has no hands. The
 *          Captain sends orders full of mistakes and, with a fresh excuse
 *          every time, refuses to edit them himself. You press the keys.
 *          Amelia keeps offering to sing her song, "Shortcut Safari". Junie
 *          keeps saying no.
 * Levels : 1 Call signs   - Junie calls an action at a stop, press the
 *                           shortcut. Hands off questions mixed in for keys
 *                           the game can never catch (choose from a list).
 *          2 Captain's Orders - a real edit box holds one line; Junie gives
 *                           one task at a time; checked by what the box looks
 *                           like, keys counted against par.
 *          3 Full watch   - a four-line log, then Junie's laminated sign on
 *                           the Captain's Chair: delete the word NOT.
 * Stops  : Captain's Log (text and Word), Navigation (web), Ship Systems
 *          (Windows and files), Comms (Outlook), Snippy's Core (screen
 *          reader commands, Hands off only). Shortcuts not caught by Brian's
 *          capture test (2026-12-12) are Hands off. No Applications key.
 * Keys   : Slash repeats, Backslash hint, Equals status, Escape ends the
 *          round. Tab and Shift+Tab are targets here, never repeat keys.
 *          Levels 2 and 3: moving and selecting keys are native, so the
 *          screen reader reads the edit box itself; copy, cut, paste, undo,
 *          redo and find are done by the game (its own clipboard).
 *
 * Sentinel Compliance:
 *   S1 strict === checks. S2 async steps check `dictationId`.
 *   S3 stop() clears every timer and hides the edit box.
 *   S4 held keys never fire twice in Level 1 (native repeat allowed for
 *      moving keys in the edit box). S6 exit path as other missions.
 *   S7 feedback via KC.core.announce; no native modals.
 */

window.KC = window.KC || {};
KC.handlers = KC.handlers || {};
KC.mission  = KC.mission  || {};
window.GAME_DATA = window.GAME_DATA || {};

/* =========================================================================
 *  1. GAME DATA
 * ========================================================================= */
GAME_DATA.safari = {
    levels: [
        { id: "guide",  n: 1, name: "Field Guide",      detail: "Junie tells you the keys, then checks you remember" },
        { id: "calls",  n: 2, name: "Call signs",       detail: "press the shortcut Junie calls" },
        { id: "orders", n: 3, name: "Captain's Orders", detail: "real edits on one line" },
        { id: "watch",  n: 4, name: "Full watch",       detail: "a whole log, ending at the Captain's Chair" }
    ],
    stops: [
        { id: "all",     name: "All stops" },
        { id: "log",     name: "Captain's Log",  detail: "text, selecting, editing and Word" },
        { id: "nav",     name: "Navigation",     detail: "web browsing and quick keys" },
        { id: "systems", name: "Ship Systems",   detail: "Windows and files" },
        { id: "comms",   name: "Comms",          detail: "Outlook mail and calendar", say: "Comms, in Outlook" },
        { id: "excel",   name: "Cargo Manifest", detail: "Excel", say: "Cargo Manifest, in Excel" },
        { id: "brief",   name: "Briefing Room",  detail: "PowerPoint and PDFs" },
        { id: "fleet",   name: "Fleet Call",     detail: "Gmail, Google Calendar, Drive and Zoom" },
        // Its own mission since v3.106.0 (own: true keeps it off Shortcut Safari's Stop row).
        { id: "core",    name: "Snippy's Core",  detail: "screen reader commands, Hands off only", own: true }
    ],
    // Snippy's Core, the screen reader mission (v3.106.0): the same engine, stop "core".
    coreLevels: [
        { id: "guide", n: 1, name: "Field Guide", detail: "Snippy teaches the commands, then checks you remember" },
        { id: "calls", n: 2, name: "Quiz",        detail: "choose the right keys from three" }
    ],
    readers: [
        { id: "nvda",     name: "NVDA" },
        { id: "jaws",     name: "JAWS" },
        { id: "narrator", name: "Narrator" }
    ],
    paces: [
        { id: "practice", name: "Practice, no clock",                                callMs: 0,    orderMs: 0,     logMs: 0 },
        { id: "steady",   name: "Steady, 8 seconds a call, 30 seconds an order",      callMs: 8000, orderMs: 30000, logMs: 240000 },
        { id: "sharp",    name: "Sharp, 4 seconds a call, 15 seconds an order",       callMs: 4000, orderMs: 15000, logMs: 120000 }
    ],
    handsOffModes: [
        { id: "mixed", name: "mixed in" },
        { id: "off",   name: "off" }
    ],
    roundSizes: [10, 20, 30],

    // Shortcuts the game can catch: [stop, keys, action, screen reader or null].
    // Keys: Ctrl, Shift, Alt then the key's code, joined with +.
    press: [
        // Captain's Log: text reading, selecting, editing, Word
        ["log", "Ctrl+KeyC", "copy"], ["log", "Ctrl+KeyX", "cut"], ["log", "Ctrl+KeyV", "paste"],
        ["log", "Ctrl+KeyA", "select all"], ["log", "Ctrl+KeyZ", "undo"], ["log", "Ctrl+KeyY", "redo"],
        ["log", "Ctrl+KeyS", "save"], ["log", "Ctrl+KeyB", "bold"], ["log", "Ctrl+KeyI", "italic"],
        ["log", "Ctrl+KeyL", "align left"], ["log", "Ctrl+KeyE", "centre the text"], ["log", "Ctrl+KeyJ", "justify"],
        ["log", "Ctrl+KeyR", "align right"], ["log", "Ctrl+Alt+Digit1", "heading level 1"],
        ["log", "Ctrl+Alt+Digit2", "heading level 2"], ["log", "Ctrl+Alt+Digit3", "heading level 3"],
        ["log", "Ctrl+Shift+KeyE", "track changes on or off"], ["log", "Ctrl+KeyF", "find text"],
        ["log", "Ctrl+ArrowRight", "next word"], ["log", "Ctrl+ArrowLeft", "previous word"],
        ["log", "Ctrl+ArrowDown", "next paragraph"], ["log", "Ctrl+ArrowUp", "previous paragraph"],
        ["log", "Home", "start of the line"], ["log", "End", "end of the line"],
        ["log", "Ctrl+Home", "top of the document"], ["log", "Ctrl+End", "bottom of the document"],
        ["log", "Shift+ArrowRight", "select a character"], ["log", "Ctrl+Shift+ArrowRight", "select a word"],
        ["log", "Shift+ArrowDown", "select a line"], ["log", "Shift+Home", "select to the start of the line"],
        ["log", "Shift+End", "select to the end of the line"], ["log", "Ctrl+Shift+ArrowDown", "select a paragraph"],
        ["log", "Ctrl+Shift+Home", "select to the top"], ["log", "Ctrl+Shift+End", "select to the end"],
        ["log", "Ctrl+Backspace", "delete the previous word"], ["log", "Ctrl+Delete", "delete the next word"],
        // Navigation: web browsing (quick keys work in browse mode on a real page)
        ["nav", "KeyH", "next heading"], ["nav", "Shift+KeyH", "previous heading"],
        ["nav", "Digit1", "next level 1 heading"], ["nav", "Digit2", "next level 2 heading"],
        ["nav", "KeyB", "next button"], ["nav", "KeyC", "next combo box"], ["nav", "KeyE", "next edit box"],
        ["nav", "KeyX", "next checkbox"], ["nav", "KeyF", "next form field"], ["nav", "KeyT", "next table"],
        ["nav", "KeyG", "next graphic"], ["nav", "KeyN", "next block of text that is not a link"],
        ["nav", "KeyP", "next paragraph", "jaws"], ["nav", "KeyP", "next paragraph", "narrator"],
        ["nav", "KeyD", "next region or landmark", "nvda"], ["nav", "KeyD", "next region or landmark", "narrator"],
        ["nav", "KeyR", "next region or landmark", "jaws"],
        ["nav", "KeyR", "next radio button", "nvda"], ["nav", "KeyR", "next radio button", "narrator"],
        ["nav", "KeyA", "next radio button", "jaws"],
        ["nav", "Tab", "next link"], ["nav", "Shift+Tab", "previous link"],
        ["nav", "Ctrl+Home", "top of the page"], ["nav", "Ctrl+End", "bottom of the page"],
        ["nav", "Ctrl+KeyF", "find text", "jaws"],
        ["nav", "Ctrl+KeyD", "add a bookmark"], ["nav", "Ctrl+KeyH", "open history"], ["nav", "Ctrl+KeyJ", "open downloads"],
        // Ship Systems: Windows and files
        ["systems", "ArrowDown", "next file or folder"], ["systems", "Space", "select the first file"],
        ["systems", "Shift+ArrowDown", "select files in a row"], ["systems", "Ctrl+Space", "select files one at a time"],
        ["systems", "Ctrl+KeyA", "select every file in the folder"],
        ["systems", "Ctrl+Shift+Home", "select up to the first file"], ["systems", "Ctrl+Shift+End", "select down to the last file"],
        ["systems", "Ctrl+KeyC", "copy the files"], ["systems", "Ctrl+KeyX", "cut the files"], ["systems", "Ctrl+KeyV", "paste the files"],
        // Comms: Outlook
        ["comms", "Ctrl+Enter", "send the message"], ["comms", "Ctrl+KeyR", "reply"], ["comms", "Ctrl+Shift+KeyR", "reply all"],
        ["comms", "Ctrl+KeyF", "forward"], ["comms", "Ctrl+KeyY", "open the folder tree"],
        ["comms", "Ctrl+Shift+KeyE", "make a new folder"], ["comms", "Ctrl+Shift+KeyI", "go to the Inbox"],
        ["comms", "Ctrl+Digit1", "go to mail"], ["comms", "Ctrl+Digit2", "go to the calendar"], ["comms", "Ctrl+Digit3", "go to contacts"],
        ["comms", "Ctrl+Shift+KeyC", "make a new contact"], ["comms", "Ctrl+KeyE", "search"],
        ["comms", "Ctrl+Alt+KeyK", "search this folder only"],
        ["comms", "Ctrl+Alt+Digit1", "calendar day view"], ["comms", "Ctrl+Alt+Digit2", "calendar work week view"],
        ["comms", "Ctrl+Alt+Digit3", "calendar full week view"], ["comms", "Ctrl+Alt+Digit4", "calendar month view"],
        ["comms", "Ctrl+Shift+KeyA", "make a new appointment"], ["comms", "Ctrl+Shift+KeyQ", "make a new meeting"],
        ["comms", "Tab", "next field in a message"], ["comms", "Shift+Tab", "previous field in a message"],
        // Cargo Manifest: Excel (v3.102.0; all caught in Brian's capture test)
        ["excel", "Ctrl+Home", "go to cell A1"], ["excel", "Ctrl+End", "go to the last cell with data"],
        ["excel", "Ctrl+ArrowRight", "jump to the right edge of the data"], ["excel", "Ctrl+ArrowDown", "jump to the bottom of the data"],
        ["excel", "Ctrl+KeyG", "go to a cell"], ["excel", "Shift+Space", "select the row"], ["excel", "Ctrl+Space", "select the column"],
        ["excel", "Ctrl+Digit1", "open Format Cells"], ["excel", "Ctrl+Shift+Digit4", "format as dollars"],
        ["excel", "Ctrl+Shift+Digit5", "format as a percentage"], ["excel", "Ctrl+Semicolon", "type today's date"],
        ["excel", "Ctrl+Shift+KeyL", "turn filtering on or off"], ["excel", "Alt+Equal", "AutoSum"],
        // Briefing Room: PowerPoint and PDFs
        ["brief", "Ctrl+KeyM", "PowerPoint: a new slide like this one"], ["brief", "Space", "PowerPoint slide show: next slide"],
        ["brief", "Backspace", "PowerPoint slide show: previous slide"], ["brief", "Tab", "PowerPoint: next object on the slide"],
        ["brief", "Ctrl+Home", "PDF: start of the document"], ["brief", "Ctrl+End", "PDF: end of the document"],
        ["brief", "Ctrl+Shift+Digit5", "PDF: change the reading order"],
        // Fleet Call: Gmail and Google Calendar. "A B" = A, then B. "A|B" = A or B.
        ["fleet", "KeyC", "Gmail: write a new message"], ["fleet", "KeyX", "Gmail: select a message"],
        ["fleet", "KeyN", "Gmail: go to the message body"], ["fleet", "Shift+Digit3", "Gmail: delete the selected messages"],
        ["fleet", "Ctrl+Shift+KeyC", "Gmail: add the CC field"], ["fleet", "Ctrl+Shift+KeyB", "Gmail: add the BCC field"],
        ["fleet", "Ctrl+Enter", "Gmail: send the message"], ["fleet", "KeyG KeyI", "Gmail: go to the Inbox"],
        ["fleet", "KeyG KeyT", "Gmail: go to sent messages"], ["fleet", "KeyG KeyD", "Gmail: go to drafts"],
        ["fleet", "KeyG KeyC", "Gmail: go to contacts"],
        ["fleet", "KeyT", "Calendar: go to today"], ["fleet", "KeyA", "Calendar: agenda view"], ["fleet", "KeyG", "Calendar: go to a date"],
        ["fleet", "KeyC", "Calendar: create an event"], ["fleet", "Ctrl+KeyS", "Calendar: save the event"], ["fleet", "KeyE", "Calendar: edit the event"],
        ["fleet", "KeyD", "Calendar: day view"], ["fleet", "KeyW", "Calendar: week view"], ["fleet", "KeyM", "Calendar: month view"],
        ["fleet", "KeyP|KeyK", "Calendar: previous period"], ["fleet", "KeyN|KeyJ", "Calendar: next period"]
    ],

    // Hands off: never pressed. [stop, keys as spoken, action, screen reader or null].
    handsOff: [
        ["log", "Control U", "turn underline on or off"], ["log", "F7", "check the spelling in Word"],
        ["log", "F12", "open Save As in Word"], ["log", "Control Shift N", "apply the normal style in Word"],
        ["log", "Alt, then H, then E", "clear the formatting in Word"], ["log", "Alt, then R, then W", "count the words in Word"],
        ["log", "Insert F", "hear the formatting of the text"], ["log", "Alt Down Arrow", "read the next sentence", "nvda"],
        ["log", "Alt Down Arrow", "read the next sentence", "narrator"], ["log", "Insert N", "read the next sentence", "jaws"],
        ["log", "Insert Down Arrow", "read everything from here, say all"],
        ["nav", "Alt D", "move to the address bar"], ["nav", "Control T", "open a new tab"],
        ["nav", "Control Tab", "move to the next tab"], ["nav", "Control W", "close the tab"],
        ["nav", "Alt F4", "close the browser"], ["nav", "Alt Left Arrow", "go back a page"],
        ["nav", "Alt Right Arrow", "go forward a page"], ["nav", "Control Shift Delete", "clear the browsing history"],
        ["nav", "Alt F", "open the browser menu"], ["nav", "Insert F6", "list the headings", "jaws"],
        ["nav", "Insert F6", "list the headings", "narrator"], ["nav", "Insert F7", "list the links", "jaws"],
        ["nav", "Insert F7", "open the elements list", "nvda"], ["nav", "Insert F5", "list the form fields", "jaws"],
        ["nav", "Insert Spacebar", "switch browse mode on or off", "nvda"], ["nav", "Insert Z", "switch the virtual cursor on or off", "jaws"],
        ["nav", "Control Insert F", "find text", "nvda"], ["nav", "Control Insert F", "find text", "narrator"],
        ["nav", "Insert F3", "find the next match", "nvda"], ["nav", "F3", "find the next match", "jaws"],
        ["nav", "Control Alt Down Arrow", "move down a row in a table"],
        ["systems", "Control Shift N", "make a new folder"], ["systems", "Windows D", "go to the desktop"],
        ["systems", "the Windows key", "open the Start menu"], ["systems", "Windows B", "go to the notification area", "nvda"],
        ["systems", "Windows B", "go to the notification area", "narrator"], ["systems", "Insert F11", "open the system tray", "jaws"],
        ["systems", "Alt Tab", "switch between open windows"], ["systems", "Alt F4", "close a window or program"],
        ["comms", "Control N", "write a new message"], ["comms", "Alt S", "send the message from the keyboard ribbon"],
        ["comms", "Alt, then P, then B", "add or remove the BCC field"],
        ["excel", "Control Page Down", "move to the next worksheet"], ["excel", "Shift F11", "add a new worksheet"],
        ["excel", "F5", "go to a cell"], ["excel", "Control P", "open the print dialog"],
        ["excel", "Alt, then H, then I, then R", "insert a row"], ["excel", "Alt, then H, then D, then R", "delete a row"],
        ["excel", "Alt, then H, then O, then I", "autofit the column width"], ["excel", "Alt, then N, then V", "create a pivot table"],
        ["excel", "Insert Shift 1", "create monitor cell 1", "jaws"], ["excel", "Alt Shift 1", "read monitor cell 1", "jaws"],
        ["excel", "Control Shift S", "list the worksheets", "jaws"],
        ["brief", "F5", "PowerPoint: start the slide show from the first slide"], ["brief", "Shift F5", "PowerPoint: start the slide show from this slide"],
        ["brief", "Escape", "PowerPoint: leave the slide show"], ["brief", "F6", "PowerPoint: switch between panes"],
        ["brief", "Alt, then H, then I", "PowerPoint: add a slide of a different type"], ["brief", "Insert Tab", "PowerPoint: hear the selected object"],
        ["brief", "Control Page Down", "PDF: go to the next page"], ["brief", "Control Shift N", "PDF: go to a page"],
        ["fleet", "Alt, then G, then F", "Google Drive: switch to folder view"], ["fleet", "Alt A", "Google Drive: open the actions menu"],
        ["fleet", "Alt N", "Google Drive: open the create menu"], ["fleet", "Control Alt Z", "Google Docs: turn on screen reader support"],
        ["fleet", "Alt F", "Google Docs: open the File menu"],
        ["fleet", "Alt A", "Zoom: mute or unmute"], ["fleet", "Alt V", "Zoom: turn video on or off"], ["fleet", "Alt S", "Zoom: share the screen"],
        ["fleet", "Alt Y", "Zoom: raise or lower your hand"], ["fleet", "Alt H", "Zoom: open the chat"], ["fleet", "Alt U", "Zoom: open the participants list"],
        ["fleet", "Alt R", "Zoom: start or stop recording"],
        ["core", "Insert T", "hear the title of the window", "nvda"], ["core", "Control Alt N", "start NVDA", "nvda"],
        ["core", "Insert Q", "quit NVDA", "nvda"], ["core", "Insert N", "open the NVDA menu", "nvda"],
        ["core", "Insert 4", "switch speaking of command keys on or off", "nvda"],
        ["core", "Control Insert Up Arrow", "make the voice faster", "nvda"], ["core", "Insert S", "switch speech on or off", "nvda"],
        ["core", "Insert Spacebar", "switch browse mode on or off", "nvda"],
        ["core", "Insert F9", "mark the start of a selection", "nvda"], ["core", "Insert F10", "mark the end of a selection", "nvda"],
        ["core", "Insert T", "hear the title of the window", "jaws"], ["core", "Insert 1", "turn on keyboard help", "jaws"],
        ["core", "Insert F4", "quit JAWS", "jaws"], ["core", "Control Windows Alt Page Up", "make the voice faster", "jaws"],
        ["core", "Insert Spacebar, then S", "switch speech on or off", "jaws"], ["core", "Insert Z", "switch quick keys on or off", "jaws"],
        ["core", "Insert Spacebar, then T", "switch the table layer on", "jaws"],
        ["core", "Control Windows K", "drop a temporary placemarker", "jaws"],
        ["core", "Control Windows Enter", "start or stop Narrator", "narrator"], ["core", "Control Windows N", "open the Narrator menu", "narrator"],
        ["core", "Insert Spacebar", "switch scan mode on or off", "narrator"], ["core", "Insert Equals", "make the voice faster", "narrator"],
        ["core", "Insert Dash", "make the voice slower", "narrator"], ["core", "Insert Down Arrow", "read everything from here, say all", "narrator"],
        // v3.106.0: more for Snippy's Core
        ["core", "Insert Down Arrow", "read everything from here, say all", "nvda"], ["core", "Insert Up Arrow", "read the current line", "nvda"],
        ["core", "Insert Tab", "hear the item with focus", "nvda"], ["core", "Insert B", "read the whole window", "nvda"],
        ["core", "Insert F7", "open the elements list, for links and headings", "nvda"], ["core", "Insert F12", "hear the time", "nvda"],
        ["core", "Insert End", "read the status bar", "nvda"], ["core", "Insert F", "hear the font and formatting", "nvda"],
        ["core", "Insert Down Arrow", "read everything from here, say all", "jaws"], ["core", "Insert Up Arrow", "read the current line", "jaws"],
        ["core", "Insert Tab", "hear the item with focus", "jaws"], ["core", "Insert B", "read the whole window", "jaws"],
        ["core", "Insert F7", "list the links", "jaws"], ["core", "Insert F6", "list the headings", "jaws"],
        ["core", "Insert F5", "list the form fields", "jaws"], ["core", "Insert F12", "hear the time", "jaws"],
        ["core", "Insert Page Down", "read the status bar", "jaws"], ["core", "Insert J", "open the JAWS window", "jaws"],
        ["core", "Insert F7", "list the links", "narrator"], ["core", "Insert F6", "list the headings", "narrator"],
        ["core", "Insert Control D", "hear a description of a picture", "narrator"], ["core", "Insert F1", "list all Narrator commands", "narrator"],
        ["core", "Insert Tab", "hear the item with focus", "narrator"], ["core", "Control", "stop the speech for a moment", "narrator"],
        ["core", "Control", "stop the speech for a moment", "nvda"], ["core", "Control", "stop the speech for a moment", "jaws"]
    ],

    // The Captain never edits his own orders. A fresh excuse every time.
    excuses: [
        "My cuticles are tired today.",
        "I shaved an extra eighth of an inch off my index fingernail, and now I feel disoriented on the keyboard.",
        "My keyboard is Bluetoothed to the toaster, and the toaster won't let go.",
        "My keyboard is paired with Doctor Barb's waffle iron. It's a long story.",
        "I'm letting my knuckles air-dry.",
        "My pinky is on a union-mandated break.",
        "I've been told to rest my F key. Doctor's orders. Well, Didja's orders.",
        "I left my typing gloves in the space cow barn.",
        "My fingers are in a software update. Do not turn off your Captain.",
        "I'm saving my keystrokes for a special occasion.",
        "The J key and I had a disagreement, and we're giving each other space.",
        "I just moisturised. I'd slide right off the home row.",
        "Someone laminated my keyboard. Guess who.",
        "My left hand is busy holding my coffee, and my right hand is supervising it."
    ],

    // Level 2. Task kinds: end, start, at (caret at word start), sel (select
    // text), val (the line now reads v), cut (val + clipboard), clip (copied
    // text), all (select all), undo. Text checks compare words only.
    orders: [
        { line: "Set course for the the space cow barn.", tasks: [
            { k: "val", v: "Set course for the space cow barn.", say: "Delete the extra word, the.", hint: "Control Right Arrow moves one word at a time. Control Delete deletes the next word.", par: 4 },
            { k: "end", say: "Go to the end of the line.", hint: "End.", par: 1 },
            { k: "start", say: "Go back to the start of the line.", hint: "Home.", par: 1 },
            { k: "sel", text: "Set course", say: "Select the first two words, set course.", hint: "Control Shift Right Arrow selects a word. Press it twice.", par: 2 },
            { k: "clip", text: "Set course", say: "Copy them.", hint: "Control C.", par: 1 }
        ]},
        { line: "Junie says feed the hologram cat before lunch.", tasks: [
            { k: "sel", text: "hologram", say: "Select the word hologram.", hint: "Control Right Arrow to reach it, then Control Shift Right Arrow.", par: 5 },
            { k: "cut", v: "Junie says feed the cat before lunch.", text: "hologram", say: "Cut it.", hint: "Control X.", par: 1 },
            { k: "end", say: "Go to the end of the line.", hint: "End.", par: 1 },
            { k: "undo", say: "Undo the cut. The cat is a hologram after all.", hint: "Control Z.", par: 1 }
        ]},
        { line: "Please remind me remind me to water the space cactus.", tasks: [
            { k: "val", v: "Please remind me to water the space cactus.", say: "Delete the second, remind me.", hint: "Control Right Arrow to reach it, Control Shift Right Arrow twice to select it, then Delete.", par: 5 },
            { k: "sel", text: "space cactus", say: "Select the words space cactus.", hint: "Control Shift Right Arrow selects a word at a time.", par: 7 },
            { k: "clip", text: "space cactus", say: "Copy them.", hint: "Control C.", par: 1 },
            { k: "end", say: "Go to the end of the line.", hint: "End.", par: 1 },
            { k: "val", v: "Please remind me to water the space cactus. space cactus", say: "Paste them there, so the cactus feels important.", hint: "Control V.", par: 1 }
        ]},
        { line: "Snippy wants all the toasters unplugged right now.", tasks: [
            { k: "sel", text: "all the toasters", say: "Select the words all the toasters.", hint: "Control Right Arrow twice, then Control Shift Right Arrow three times.", par: 5 },
            { k: "clip", text: "all the toasters", say: "Copy them.", hint: "Control C.", par: 1 },
            { k: "all", say: "Select the whole line.", hint: "Control A.", par: 1 },
            { k: "val", v: "all the toasters", say: "Paste over it, so only all the toasters is left.", hint: "Control V. Pasting replaces whatever is selected.", par: 1 },
            { k: "undo", say: "Undo that. Snippy wants her sentence back.", hint: "Control Z.", par: 1 }
        ]},
        { line: "Captain Fingers says his keyboard is resting today.", tasks: [
            { k: "sel", text: "Fingers", say: "Junie whispers: the Captain must never see this. Select the word Fingers.", hint: "Control Right Arrow, then Control Shift Right Arrow.", par: 2 },
            { k: "val", v: "Captain says his keyboard is resting today.", say: "Delete it.", hint: "Delete, or Backspace.", par: 1 },
            { k: "end", say: "Go to the end of the line.", hint: "End.", par: 1 },
            { k: "val", v: "Captain says his keyboard is resting", say: "Delete the last word, today, without going letter by letter.", hint: "Control Backspace deletes the word before the cursor. It may take two presses because of the period.", par: 2 }
        ]},
        { line: "The space cow barn needs a new door and a tiny hat.", tasks: [
            { k: "at", word: "needs", say: "Move to the start of the word needs.", hint: "Control Right Arrow moves one word at a time.", par: 4 },
            { k: "sel", text: "needs a new door and a tiny hat.", say: "Select from there to the end of the line.", hint: "Shift End.", par: 1 },
            { k: "val", v: "The space cow barn ", say: "Delete it.", hint: "Delete.", par: 1 },
            { k: "undo", say: "Undo that. The cows really do want the hat.", hint: "Control Z.", par: 1 }
        ]}
    ],
    ordersPerRound: 3,

    // Level 3. Extra kinds: line (caret on line n, from 1), find (select a
    // word found with Control F). The chair sign is always the last log.
    logs: [
        { name: "The ship's log", text: "Log of the Final Suggestion\nWe fixed the ship today\nSnippy says she did it all herself\nThe space cows were not consulted", tasks: [
            { k: "line", n: 3, say: "Go to the third line.", hint: "Down Arrow moves a line. Control Down Arrow moves a paragraph.", par: 2 },
            { k: "sel", text: "Snippy says she did it all herself", say: "Select that whole line.", hint: "Home, then Shift Down Arrow.", par: 1 },
            { k: "cut", v: "Log of the Final Suggestion\nWe fixed the ship today\nThe space cows were not consulted", text: "Snippy says she did it all herself", say: "Cut it.", hint: "Control X.", par: 1 },
            { k: "end", whole: true, say: "Go to the very end of the log.", hint: "Control End.", par: 1 },
            { k: "val", v: "Log of the Final Suggestion\nWe fixed the ship today\nThe space cows were not consulted\nSnippy says she did it all herself", say: "Paste the line there, so Snippy gets the last word.", hint: "Control V. If it joins the line before, that is fine.", par: 1 },
            { k: "start", whole: true, say: "Go back to the top of the log.", hint: "Control Home.", par: 1 },
            { k: "find", word: "cows", say: "Find the word cows.", hint: "Control F, type cows, then Enter.", par: 6 },
            { k: "val", v: "Log of the Final Suggestion\nWe fixed the ship today\nThe space were not consulted\nSnippy says she did it all herself", say: "Delete it.", hint: "Delete.", par: 1 },
            { k: "undo", say: "Undo that. The cows want to be in the log.", hint: "Control Z.", par: 1 }
        ]},
        { name: "The galley list", text: "Shopping list for the galley\nAlphabet soup for the noodle cannons\nOne waffle iron that is not paired to a keyboard\nMoisturiser for the Captain", tasks: [
            { k: "end", whole: true, say: "Go to the end of the list.", hint: "Control End.", par: 1 },
            { k: "sel", text: "Moisturiser for the Captain", say: "Select the whole last line.", hint: "Shift Home.", par: 1 },
            { k: "val", v: "Shopping list for the galley\nAlphabet soup for the noodle cannons\nOne waffle iron that is not paired to a keyboard\n", say: "Delete it. The Captain is moisturised enough.", hint: "Delete.", par: 1 },
            { k: "start", whole: true, say: "Go to the top of the list.", hint: "Control Home.", par: 1 },
            { k: "sel", text: "Shopping list for the galley\nAlphabet soup for the noodle cannons\nOne waffle iron that is not paired to a keyboard", say: "Select everything from here to the end.", hint: "Control Shift End.", par: 1 },
            { k: "clip", text: "Shopping list for the galley\nAlphabet soup for the noodle cannons\nOne waffle iron that is not paired to a keyboard", say: "Copy it for Jerry.", hint: "Control C.", par: 1 },
            { k: "find", word: "waffle", say: "Find the word waffle.", hint: "Control F, type waffle, then Enter.", par: 8 },
            { k: "sel", text: "waffle iron that is not paired to a keyboard", say: "Select from waffle to the end of that line.", hint: "Left Arrow to go to the start of the word, then Shift End.", par: 2 },
            { k: "val", v: "Shopping list for the galley\nAlphabet soup for the noodle cannons\nOne \n", say: "Delete it.", hint: "Delete.", par: 1 },
            { k: "undo", say: "Undo that. Doctor Barb needs her waffle iron.", hint: "Control Z.", par: 1 }
        ]}
    ],
    chairSign: { name: "The Captain's Chair", text: "CAPTAINS CHAIR\nDO NOT SIT. THIS MEANS YOU.\nSigned, Lieutenant Junie. Laminated.", tasks: [
        { k: "line", n: 2, say: "Go to the second line.", hint: "Down Arrow.", par: 1 },
        { k: "at", word: "NOT", say: "Move to the start of the word NOT.", hint: "Control Right Arrow.", par: 2 },
        { k: "sel", text: "NOT", say: "Select it.", hint: "Control Shift Right Arrow.", par: 1 },
        { k: "val", v: "CAPTAINS CHAIR\nDO SIT. THIS MEANS YOU.\nSigned, Lieutenant Junie. Laminated.", say: "Delete it.", hint: "Delete.", par: 1 },
        { k: "all", say: "Select the whole sign.", hint: "Control A.", par: 1 },
        { k: "clip", text: "CAPTAINS CHAIR\nDO SIT. THIS MEANS YOU.\nSigned, Lieutenant Junie. Laminated.", say: "Copy it, so Junie can laminate the new one.", hint: "Control C.", par: 1 }
    ]}
};

/* =========================================================================
 *  2. INPUT HANDLER — KC.handlers.safari
 * ========================================================================= */
KC.handlers.safari = {
    handleInput: function(e) { KC.mission.safari.onKey(e); },
    endMission: function() { KC.mission.safari.escape(); }
};

/* =========================================================================
 *  3. MISSION CORE — KC.mission.safari
 * ========================================================================= */
KC.mission.safari = {
    id: "D05-SAFARI",
    isActive: false,
    state: "IDLE",            // IDLE | GUIDE | CALLS | ORDERS | FINISHING | COMPLETE
    dictationId: null,
    timeouts: [],
    tickTimer: null,
    RECENT_MAX: 50,
    REWARD_FIRST_CLEAR: 20,
    CLEAR_ACC: 85,
    VOL_RIGHT: 0.05, VOL_MISS: 0.06, VOL_TICK: 0.03,

    NAMES: { Ctrl: "Control", Shift: "Shift", Alt: "Alt", ArrowLeft: "Left Arrow", ArrowRight: "Right Arrow",
        ArrowUp: "Up Arrow", ArrowDown: "Down Arrow", Space: "Spacebar", Backspace: "Backspace", Delete: "Delete",
        Home: "Home", End: "End", Tab: "Tab", Enter: "Enter", Escape: "Escape", Slash: "Slash", Backslash: "Backslash",
        Equal: "Equals", Minus: "Dash", Semicolon: "Semicolon", Quote: "Quote", Comma: "Comma", Period: "Period",
        BracketLeft: "Left Bracket", BracketRight: "Right Bracket", Backquote: "Back tick", PageUp: "Page Up", PageDown: "Page Down",
        Insert: "Insert", ContextMenu: "Applications key" },

    /* ---------------- lifecycle ---------------- */
    init: function(cfg) {
        this.stop();
        this.isActive = true;
        this.cfg = Object.assign({ level: "calls", stop: "all", handsOff: "mixed", reader: "nvda", pace: "steady", round: 20, core: false }, cfg || {});
        const d = GAME_DATA.safari;
        // Snippy's Core is its own mission: stop "core" only, its own record.
        if (this.cfg.core) { this.cfg.stop = "core"; this.cfg.handsOff = "mixed"; }
        this.id = this.cfg.core ? "D05-CORE" : "D05-SAFARI";
        const levels = this.cfg.core ? d.coreLevels : d.levels;
        this.level = levels.find(l => l.id === this.cfg.level) || levels[0];
        this.pace = d.paces.find(p => p.id === this.cfg.pace) || d.paces[1];
        this.practice = this.pace.callMs === 0;
        this.calls = 0; this.right = 0; this.firstTry = 0; this.misses = 0;
        this.hoRight = 0; this.hoTotal = 0;
        this.times = []; this.missMap = {};
        this.done = 0; this.byJunie = 0; this.keys = 0; this.par = 0; this.tasksTotal = 0;
        this.resultLines = null; this.resultIndex = 0;
        this.cur = null;
        this.startedAt = performance.now();
        this.state = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = this.cfg.core ? "Snippy's Core" : "Shortcut Safari";
    },

    start: function() {
        if (!this.isActive) return;
        if (KC.input && KC.input.flush) KC.input.flush();
        this._newToken();
        const rec = this._getRecord();
        const first = rec.history.length === 0;
        const amelia = this.cfg.core ? "" : (first || Math.random() < 0.3)
            ? " Amelia: Shall I sing Shortcut Safari? I wrote it in my spare time. Junie: No." : "";
        if (this.level.room) {
            this._roomStart(amelia);
        } else if (this.level.id === "guide") {
            this._guideStart(first, amelia);
        } else if (this.level.id === "calls") {
            this.state = "CALLS";
            this.deck = this._buildDeck();
            if (!this.deck.length) { this._say("No shortcuts for that stop and screen reader. Change the Stop row."); this.exitSoon(); return; }
            const open = this.cfg.core
                ? (first ? "Snippy: Screen reader quiz. I name a command, you choose its keys from three, with Up and Down, then Enter. Never press them here. Slash repeats, Backslash gives the answer, Equals the score." : "Snippy: Quiz. Ready. Snippy is always ready.")
                : first
                ? `Junie: Welcome to the Bridge. I call an action and where you are, you press the shortcut. Hold the keys together. Slash repeats, Backslash gives a hint, Equals gives the score.${amelia}`
                : `Junie: Call signs. Ready.${amelia}`;
            this._say(open);
            this._later(() => this._nextCall(), this._estMs(open));
        } else {
            this.state = "ORDERS";
            this.queue = this._buildOrders();
            this.qIndex = 0;
            this.clip = "";
            const open = this.level.id === "orders"
                ? `Junie: Captain's orders. He will not edit them himself. Moving and selecting keys work as in Notepad, and your screen reader reads the line. Slash repeats the order, Backslash gives a hint.${amelia}`
                : `Junie: Full watch. A whole log, then one more job at the Captain's Chair.${this.practice ? "" : ` You have ${Math.round(this.pace.logMs / 60000)} minutes.`}${amelia}`;
            this._say(open);
            if (this.level.id === "watch" && !this.practice) this.logDeadline = performance.now() + this._estMs(open) + this.pace.logMs;
            this._later(() => this._startDoc(), this._estMs(open));
        }
        this.tickTimer = setInterval(() => this._tick(), 100);
    },

    stop: function() {
        this.dictationId = null;
        (this.timeouts || []).forEach(clearTimeout);
        this.timeouts = [];
        if (this.tickTimer) clearInterval(this.tickTimer);
        this.tickTimer = null;
        this._hideEdit();
        if (this._roomForm) this._roomForm(false);
        this.isActive = false;
        this.state = "IDLE";
    },

    exitSoon: function() { this._later(() => this.exitToHub(), 2500); },

    exitToHub: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush) KC.input.flush();
        if (KC.hub && KC.hub.enterHub) KC.hub.enterHub();
    },

    escape: function() {
        const progress = this.state === "ROOM" ? this.done > 0 :
            this.state === "GUIDE" ? (this.gIdx > 0 || this.right + this.misses > 0) :
            this.state === "CALLS" ? (this.right + this.misses > 0) : (this.state === "ORDERS" ? this.done + this.byJunie > 0 : false);
        if (progress) { KC.state.status = "ACTIVE_TYPING"; this._finish("ended"); return; }
        this.exitToHub();
    },

    replayFromResults: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.input && KC.input.flush) KC.input.flush();
        if (KC.hub && KC.hub.enterSafariSetup) KC.hub.enterSafariSetup(true);
    },

    /* ---------------- keys ---------------- */
    comboOf: function(e) {
        const m = [];
        if (e.ctrlKey || e.metaKey) m.push("Ctrl");   // Command on a Mac counts as Control
        if (e.shiftKey) m.push("Shift");
        if (e.altKey) m.push("Alt");
        return m.concat([e.code]).join("+");
    },

    speak: function(combo) {
        return combo.split("+").map(p => {
            if (this.NAMES[p]) return this.NAMES[p];
            if (p.indexOf("Key") === 0) return p.slice(3);
            if (p.indexOf("Digit") === 0) return p.slice(5);
            return p;
        }).join(" ");
    },

    // "Ctrl+KeyC" -> "Control C"; "KeyG KeyI" -> "G, then I"; "KeyP|KeyK" -> "P or K".
    speakKeys: function(keys) {
        return String(keys).split("|").map(alt => alt.split(" ").map(k => this.speak(k)).join(", then ")).join(" or ");
    },

    // Does this key press answer the shortcut? Handles "A|B" and "A B" (in order).
    // Returns "yes", "step" (first key of a sequence) or "no".
    _matchKey: function(c, combo) {
        const alts = String(c.it.keys).split("|");
        for (let i = 0; i < alts.length; i++) {
            const seq = alts[i].split(" ");
            const pos = (c.seqAlt === i) ? c.seqPos : 0;
            if (seq[pos] === combo) {
                if (pos + 1 >= seq.length) { c.seqPos = 0; c.seqAlt = -1; return "yes"; }
                c.seqPos = pos + 1; c.seqAlt = i; return "step";
            }
        }
        c.seqPos = 0; c.seqAlt = -1;
        return "no";
    },

    _stopSay: function(id) { const s = GAME_DATA.safari.stops.find(x => x.id === id); return s ? (s.say || s.name) : ""; },

    onKey: function(e) {
        if (["Control", "Shift", "Alt", "Meta"].indexOf(e.key) !== -1) return;
        if (e.key === "Escape") return;                    // the ACTIVE_TYPING router
        if (this.state === "COMPLETE") {
            e.preventDefault();
            if (e.repeat) return;
            if (e.key === "Enter") this.replayFromResults();
            else if (e.key === "ArrowDown") this._reviewResults(1);
            else if (e.key === "ArrowUp") this._reviewResults(-1);
            return;
        }
        if (this.state === "CALLS") { e.preventDefault(); if (!e.repeat) this._callKey(e); return; }
        if (this.state === "GUIDE") { e.preventDefault(); if (!e.repeat) this._guideKey(e); return; }
        if (this.state === "ROOM") { this._roomKey(e); return; }
        if (this.state === "ORDERS") { this._orderKey(e); return; }
        e.preventDefault();
    },

    /* ====================================================================
     *  Level 1: Call signs
     * ==================================================================== */
    _stopIds: function() {
        if (this.cfg.core) return ["core"];
        return this.cfg.stop === "all" ? GAME_DATA.safari.stops.filter(x => x.id !== "all" && !x.own).map(x => x.id) : [this.cfg.stop];
    },

    _buildDeck: function() {
        const d = GAME_DATA.safari, r = this.cfg.reader, stops = this._stopIds();
        const fits = x => stops.indexOf(x[0]) !== -1 && (!x[3] || x[3] === r);
        const press = d.press.filter(fits).map(x => ({ type: "press", stop: x[0], keys: x[1], action: x[2], id: x[0] + ":" + x[1] }));
        const ho = (this.cfg.handsOff === "off" && this.cfg.stop !== "core") ? [] :
            d.handsOff.filter(fits).map(x => ({ type: "hands", stop: x[0], keys: x[1], action: x[2], id: x[0] + ":" + x[1] }));
        const missed = this._getRecord().missed;
        const pick = [];
        const n = this.cfg.round;
        // About one Hands off question in four, unless Snippy's Core alone.
        for (let i = 0; i < n; i++) {
            const useHo = ho.length && (!press.length || Math.random() < 0.25);
            const pool = useHo ? ho : press;
            // Most-missed shortcuts come up more often.
            const weighted = [];
            pool.forEach(it => { const w = 1 + Math.min(3, missed[it.id] || 0); for (let j = 0; j < w; j++) weighted.push(it); });
            let it, tries = 0;
            do { it = weighted[Math.floor(Math.random() * weighted.length)]; tries++; }
            // No repeat within the last few calls (or the last one, in a small pool).
            while (tries < 40 && pick.slice(-Math.min(5, Math.floor(pool.length / 2))).some(p => p.id === it.id || (p.type === it.type && p.action === it.action)));
            pick.push(it);
        }
        return pick;
    },

    _stopName: function(id) { const s = GAME_DATA.safari.stops.find(x => x.id === id); return s ? s.name : ""; },

    _nextCall: function() {
        if (this.state !== "CALLS") return;
        if (this.calls >= this.deck.length) { this._finish("complete"); return; }
        const it = this.deck[this.calls];
        this.calls++;
        this.cur = { it: it, misses: 0, clockAt: 0, ticks: 0 };
        let text;
        if (it.type === "press") {
            text = this._callText(it);
        } else {
            this.hoTotal++;
            this.cur.choices = this._choices(it);
            this.cur.choice = -1;
            text = this._handsText(it);
        }
        this.cur.text = text;
        this._say(text);
        this.cur.askedAt = performance.now();
        if (!this.practice) this.cur.clockAt = performance.now() + this._estMs(text) + (it.type === "hands" ? this.pace.callMs * 2 : this.pace.callMs);
        this._render();
    },

    _choices: function(it) {
        const d = GAME_DATA.safari, r = this.cfg.reader;
        const fit = x => x[1] !== it.keys && (!x[3] || x[3] === r);
        // Wrong answers from the same stop first, so they sound alike.
        const near = d.handsOff.filter(x => fit(x) && x[0] === it.stop).map(x => x[1])
            .concat(d.press.filter(x => x[0] === it.stop).map(x => this.speakKeys(x[1])));
        const far = d.handsOff.filter(x => fit(x) && x[0] !== it.stop).map(x => x[1]);
        const pick = [];
        [near, far].forEach(list => {
            const uniq = list.filter((k, i) => list.indexOf(k) === i && k !== it.keys && pick.indexOf(k) === -1);
            while (pick.length < 2 && uniq.length) pick.push(uniq.splice(Math.floor(Math.random() * uniq.length), 1)[0]);
        });
        const all = pick.concat([it.keys]);
        for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = all[i]; all[i] = all[j]; all[j] = t; }
        return all;
    },

    _callKey: function(e) {
        const c = this.cur;
        if (!c) return;
        const plain = !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey;
        if (plain && e.code === "Slash") { this._say(c.text); return; }
        if (plain && e.code === "Equal") { this._say(this._status()); return; }
        if (plain && e.code === "Backslash") {
            this._say(c.it.type === "press" ? `The keys are ${this.speakKeys(c.it.keys)}.` : `It is ${c.it.keys}.`);
            return;
        }
        if (c.it.type === "hands") {
            const n = c.choices.length;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                c.choice = c.choice === -1 ? (e.key === "ArrowDown" ? 0 : n - 1) : (c.choice + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
                this._say(`${c.choices[c.choice]}, ${c.choice + 1} of ${n}.`);
                this._render();
            } else if (e.key === "Enter") {
                if (c.choice === -1) { this._say("Use Up and Down to hear the answers first."); return; }
                if (c.choices[c.choice] === c.it.keys) { this.hoRight++; this._right(`Right. ${c.it.keys}.${this.cfg.core ? "" : " Never press it here."}`); }
                else this._wrongFinal(`Not quite. It is ${c.it.keys}.`);
            }
            return;
        }
        const got = this.comboOf(e);
        const m = this._matchKey(c, got);
        if (m === "yes") { this._right(this._praise()); return; }
        if (m === "step") return;
        // A letter or number without Control, when Control is needed.
        if (c.it.keys.indexOf("Ctrl+") === 0 && !e.ctrlKey && !e.metaKey && c.it.keys.slice(-e.code.length) === e.code) {
            this._say("Hold Control.");
            return;
        }
        c.misses++;
        this.misses++;
        this.missMap[c.it.id] = (this.missMap[c.it.id] || 0) + 1;
        this._tone(196, 0, 0.12, this.VOL_MISS);
        let what = this._meaning(got, c.it.stop);
        let text = `That was ${this.speak(got)}${what ? `, ${what}` : ""}.`;
        if (c.misses >= 2) text += ` The keys are ${this.speakKeys(c.it.keys)}.`;
        this._say(text);
    },

    _praise: function() {
        const p = ["Copy that.", "Done.", "Got it.", "Logged.", "Nice."];
        return p[Math.floor(Math.random() * p.length)];
    },

    _meaning: function(combo, stop) {
        const d = GAME_DATA.safari, r = this.cfg.reader;
        const fit = x => x[1] === combo && (!x[3] || x[3] === r);
        const here = d.press.find(x => fit(x) && x[0] === stop) || d.press.find(fit);
        return here ? `${here[2]}${here[0] !== stop ? ` at ${this._stopName(here[0])}` : ""}` : "";
    },

    _right: function(text) {
        const c = this.cur;
        if (c.misses === 0) this.firstTry++;
        this.right++;
        this.times.push((performance.now() - c.askedAt) / 1000);
        this._tone(660, 0, 0.08, this.VOL_RIGHT); this._tone(880, 0.08, 0.1, this.VOL_RIGHT);
        this.cur = null;
        this._say(text);
        this._later(() => this._nextCall(), 700 + Math.min(1500, 45 * text.length));
    },

    _wrongFinal: function(text) {
        const c = this.cur;
        this.misses++;
        this.missMap[c.it.id] = (this.missMap[c.it.id] || 0) + 1;
        this._tone(196, 0, 0.12, this.VOL_MISS);
        this.cur = null;
        this._say(text);
        this._later(() => this._nextCall(), 900 + 45 * text.length);
    },

    _status: function() {
        if (this.state === "CALLS") return `Call ${this.calls} of ${this.deck.length}. ${this.right} right, ${this.misses} ${this.misses === 1 ? "miss" : "misses"}.`;
        const total = this.queue.reduce((a, q) => a + q.tasks.length, 0);
        let t = `Order ${this.done + this.byJunie + 1} of ${total}.`;
        if (this.logDeadline) t += ` ${Math.max(0, Math.ceil((this.logDeadline - performance.now()) / 1000))} seconds left.`;
        return t;
    },

    /* ---------------- clock ---------------- */
    _tick: function() {
        const now = performance.now();
        if (this.state === "CALLS" && this.cur && this.cur.clockAt) {
            const left = this.cur.clockAt - now;
            if (left <= 0) {
                const c = this.cur;
                this.misses++;
                this.missMap[c.it.id] = (this.missMap[c.it.id] || 0) + 1;
                this.cur = null;
                const t = c.it.type === "press" ? `Time. It was ${this.speakKeys(c.it.keys)}.` : `Time. It was ${c.it.keys}.`;
                this._tone(196, 0, 0.12, this.VOL_MISS);
                this._say(t);
                this._later(() => this._nextCall(), 900 + 45 * t.length);
            } else if (left < 3000 && Math.floor(left / 1000) < 3 - this.cur.ticks) {
                this.cur.ticks++;
                this._tone(1200, 0, 0.03, this.VOL_TICK);
            }
        }
        if (this.state === "ORDERS" && this.task) {
            if (this.logDeadline && now > this.logDeadline) { this._finish("time"); return; }
            if (this.task.clockAt) {
                const left = this.task.clockAt - now;
                if (left <= 0) this._taskTimeout();
                else if (left < 3000 && Math.floor(left / 1000) < 3 - this.task.ticks) { this.task.ticks++; this._tone(1200, 0, 0.03, this.VOL_TICK); }
            }
        }
    },

    /* ====================================================================
     *  Level 1: Field Guide (v3.102.0)
     *  One batch of up to 5 shortcuts from one stop. Junie teaches each,
     *  keys spoken; then a quiz with no keys, until each is right twice
     *  without help. No clock. Progress saved per stop and screen reader.
     * ==================================================================== */
    GUIDE_SIZE: 5,
    REWARD_BATCH: 5,
    TRY: {
        log: "It works the same in Notepad, Word and most edit boxes.",
        nav: "Try it for real on a web page, in browse mode.",
        systems: "It works anywhere in Windows.",
        comms: "Try it for real in Outlook.",
        excel: "Try it for real in an Excel sheet.",
        brief: "Try it for real in a slide deck or a PDF.",
        fleet: "Try it for real in your browser, on that site.",
        core: "Try it for real later, outside the game, in any window."
    },

    // "Gmail: write a new message" -> { app: "Gmail", what: "write a new message" }
    _split: function(action) {
        const m = /^([^:]+): (.*)$/.exec(action);
        return m ? { app: m[1], what: m[2] } : { app: "", what: action };
    },
    _place: function(it) { const s = this._split(it.action); return `${this._stopSay(it.stop)}${s.app ? `, in ${s.app}` : ""}`; },
    _callText: function(it) { return `${this._place(it)}: ${this._split(it.action).what}.`; },
    _handsText: function(it) {
        if (this.cfg.core) return `Which keys ${this._split(it.action).what}? Up and Down hear the answers, Enter chooses.`;
        return `Hands off. ${this._place(it)}: which keys ${this._split(it.action).what}? Up and Down hear the answers, Enter chooses.`;
    },

    _guideItems: function(stop, cfg) {
        cfg = cfg || this.cfg;
        const d = GAME_DATA.safari, r = cfg.reader;
        const fits = x => x[0] === stop && (!x[3] || x[3] === r);
        const press = d.press.filter(fits).map(x => ({ type: "press", stop: stop, keys: x[1], action: x[2], id: stop + ":" + x[1] }));
        const ho = (cfg.handsOff === "off" && stop !== "core") ? [] :
            d.handsOff.filter(fits).map(x => ({ type: "hands", stop: stop, keys: x[1], action: x[2], id: stop + ":" + x[1] }));
        return press.concat(ho);
    },

    guideBatches: function(stop, cfg) {
        const items = this._guideItems(stop, cfg), out = [];
        for (let i = 0; i < items.length; i += this.GUIDE_SIZE) out.push(items.slice(i, i + this.GUIDE_SIZE));
        return out;
    },

    _guideKeyOf: function(stop) { return `${stop}:${this.cfg.reader}`; },

    // Which stop and batch comes next: the first stop with a batch not yet done.
    _guidePick: function() {
        const g = this._getRecord().guide;
        const stops = this._stopIds();
        for (let i = 0; i < stops.length; i++) {
            const n = this.guideBatches(stops[i]).length;
            const done = g[this._guideKeyOf(stops[i])] || 0;
            if (n && done < n) return { stop: stops[i], b: done, n: n, fresh: true };
        }
        // All done: go round again, a random stop and batch.
        const withBatches = stops.filter(s => this.guideBatches(s).length);
        if (!withBatches.length) return null;
        const s = withBatches[Math.floor(Math.random() * withBatches.length)];
        const n = this.guideBatches(s).length;
        return { stop: s, b: Math.floor(Math.random() * n), n: n, fresh: false };
    },

    _guideStart: function(first, amelia) {
        const pick = this._guidePick();
        if (!pick) { this._say("No shortcuts for that stop and screen reader. Change the Stop row."); this.exitSoon(); return; }
        this.g = pick;
        this.gItems = this.guideBatches(pick.stop)[pick.b];
        this.gPhase = "teach";
        this.gIdx = 0;
        this.gQueue = [];
        this.gAsked = 0;
        this.state = "GUIDE";
        const where = `${this._stopSay(pick.stop)}, batch ${pick.b + 1} of ${pick.n}${pick.fresh ? "" : ", for review"}. ${this.gItems.length} ${this.cfg.core ? "commands" : "shortcuts"}.`;
        const open = this.cfg.core
            ? (first ? `Snippy: Welcome to my core. Field Guide. I tell you each screen reader command and its keys. Never press them here; the game cannot hear them, and some would close it. Try them for real later. Then I check you remember. No clock. Slash repeats, Backslash gives the keys. ${where}` : `Snippy: Field Guide. ${where}`)
            : first
            ? `Junie: Field Guide. I tell you the keys, you press them, holding them together. Then I check you remember. No clock, and a miss costs nothing. Slash repeats, Backslash gives the keys.${amelia} ${where}`
            : `Junie: Field Guide.${amelia} ${where}`;
        this._say(open);
        this._later(() => this._guideNext(), this._estMs(open));
    },

    _guideNext: function() {
        if (this.state !== "GUIDE") return;
        if (this.gPhase === "teach") {
            if (this.gIdx >= this.gItems.length) {
                this.gPhase = "quiz";
                // Each shortcut twice, shuffled, never the same one twice in a row.
                const q = this.gItems.concat(this.gItems);
                for (let t = 0; t < 20; t++) {
                    for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = q[i]; q[i] = q[j]; q[j] = x; }
                    if (!q.some((x, i) => i && q[i - 1] === x)) break;
                }
                this.gQueue = q;
                const t = this.cfg.core ? "That is the batch. Try each one for real later, outside the game, in any window. Now the quiz. I name the command, you choose its keys from three. A miss tells you the answer, and that one comes back later."
                    : "Now the quiz. I say the action, you press the keys. A miss tells you the keys, and that one comes back later.";
                this._say(t);
                this._later(() => this._guideNext(), this._estMs(t));
                return;
            }
            const it = this.gItems[this.gIdx];
            this.cur = { it: it, misses: 0, teach: true, seqPos: 0, seqAlt: -1 };
            let text;
            if (it.type === "press") {
                text = `${this._callText(it)} ${this.speakKeys(it.keys)}. Press it now.`;
            } else {
                const s = this._split(it.action);
                text = this.cfg.core ? `To ${s.what}: ${it.keys}. Press Enter to go on.` : `Hands off. ${this._place(it)}. To ${s.what}, ${it.keys}. Never press it here. ${this.TRY[it.stop] || ""} Press Enter to go on.`;
            }
            this.cur.text = text;
            this._say(text);
            this._render();
            return;
        }
        // Quiz
        if (!this.gQueue.length) { this._finish("complete"); return; }
        const it = this.gQueue.shift();
        this.gAsked++;
        this.calls++;
        this.cur = { it: it, misses: 0, hinted: false, seqPos: 0, seqAlt: -1, askedAt: performance.now() };
        let text;
        if (it.type === "press") text = this._callText(it);
        else { this.cur.choices = this._choices(it); this.cur.choice = -1; this.hoTotal++; text = this._handsText(it); }
        this.cur.text = text;
        this._say(text);
        this._render();
    },

    _guideKey: function(e) {
        const c = this.cur;
        if (!c) return;
        const plain = !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey;
        if (plain && e.code === "Slash") { this._say(c.text); return; }
        if (plain && e.code === "Equal") {
            this._say(this.gPhase === "teach" ? `Learning shortcut ${this.gIdx + 1} of ${this.gItems.length}.` : `Quiz: ${this.gQueue.length + 1} to go. ${this.right} right, ${this.misses} ${this.misses === 1 ? "miss" : "misses"}.`);
            return;
        }
        if (plain && e.code === "Backslash") {
            if (!c.teach) c.hinted = true;
            this._say(c.it.type === "press" ? `The keys are ${this.speakKeys(c.it.keys)}.` : `It is ${c.it.keys}.`);
            return;
        }
        // Teaching a Hands off shortcut: Enter goes on.
        if (c.teach && c.it.type === "hands") {
            if (e.key === "Enter") { this.cur = null; this.gIdx++; this._guideNext(); }
            else this._say("Never press it here. Press Enter to go on.");
            return;
        }
        // Quiz, Hands off: choose with Up, Down and Enter.
        if (c.it.type === "hands") {
            const n = c.choices.length;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                c.choice = c.choice === -1 ? (e.key === "ArrowDown" ? 0 : n - 1) : (c.choice + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
                this._say(`${c.choices[c.choice]}, ${c.choice + 1} of ${n}.`);
                this._render();
            } else if (e.key === "Enter") {
                if (c.choice === -1) { this._say("Use Up and Down to hear the answers first."); return; }
                this.cur = null;
                if (c.choices[c.choice] === c.it.keys && !c.hinted) {
                    this.hoRight++; this.right++; this.firstTry++;
                    this._chime();
                    this._say(`Right. ${c.it.keys}.${this.cfg.core ? "" : " Never press it here."}`);
                    this._later(() => this._guideNext(), 1600);
                } else {
                    this.misses++;
                    this.missMap[c.it.id] = (this.missMap[c.it.id] || 0) + 1;
                    this.gQueue.push(c.it);
                    const t = c.choices[c.choice] === c.it.keys ? `Right, with a hint. It is ${c.it.keys}. It comes back later.` : `Not quite. It is ${c.it.keys}. It comes back later.`;
                    this._tone(196, 0, 0.12, this.VOL_MISS);
                    this._say(t);
                    this._later(() => this._guideNext(), 900 + 45 * t.length);
                }
            }
            return;
        }
        const got = this.comboOf(e);
        const m = this._matchKey(c, got);
        if (m === "step") return;
        if (m === "yes") {
            this.cur = null;
            this._chime();
            if (c.teach) { this.gIdx++; this._say("Got it."); this._later(() => this._guideNext(), 900); return; }
            if (c.misses === 0 && !c.hinted) { this.right++; this.firstTry++; this._say(this._praise()); }
            else { this.gQueue.push(c.it); this._say("That's it. It comes back later."); }
            this._later(() => this._guideNext(), 1200);
            return;
        }
        if (c.it.keys.indexOf("Ctrl+") === 0 && !e.ctrlKey && !e.metaKey && c.it.keys.slice(-e.code.length) === e.code) {
            this._say(`Hold Control. The keys are ${this.speakKeys(c.it.keys)}.`);
            return;
        }
        c.misses++;
        if (!c.teach) {
            if (c.misses === 1) { this.misses++; this.missMap[c.it.id] = (this.missMap[c.it.id] || 0) + 1; }
        }
        this._tone(196, 0, 0.12, this.VOL_MISS);
        const what = this._meaning(got, c.it.stop);
        this._say(`That was ${this.speak(got)}${what ? `, ${what}` : ""}. The keys are ${this.speakKeys(c.it.keys)}. Press them now.`);
    },

    _chime: function() { this._tone(660, 0, 0.08, this.VOL_RIGHT); this._tone(880, 0.08, 0.1, this.VOL_RIGHT); },

    // After a finished batch: save it; true when every stop is now learned.
    _guideSave: function(rec) {
        const g = Object.assign({}, rec.guide);
        const k = this._guideKeyOf(this.g.stop);
        if (this.g.fresh) g[k] = Math.max(g[k] || 0, this.g.b + 1);
        return g;
    },

    guideAllDone: function(g, cfg) {
        const ids = cfg.core ? ["core"] : GAME_DATA.safari.stops.filter(x => x.id !== "all" && !x.own).map(x => x.id);
        return ids.every(s => { const n = this.guideBatches(s, cfg).length; return !n || (g[`${s}:${cfg.reader}`] || 0) >= n; });
    },

    /* ====================================================================
     *  Levels 3 and 4: the edit box
     * ==================================================================== */
    _buildOrders: function() {
        const d = GAME_DATA.safari;
        if (this.level.id === "orders") {
            const pool = d.orders.slice();
            const out = [];
            while (out.length < d.ordersPerRound && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
            return out.map(o => ({ name: "", text: o.line, tasks: o.tasks, multi: false }));
        }
        const log = d.logs[Math.floor(Math.random() * d.logs.length)];
        return [{ name: log.name, text: log.text, tasks: log.tasks, multi: true },
                { name: d.chairSign.name, text: d.chairSign.text, tasks: d.chairSign.tasks, multi: true, chair: true }];
    },

    _edit: function() {
        let el = document.getElementById("safari-edit");
        if (!el) {
            el = document.createElement("textarea");
            el.id = "safari-edit";
            el.setAttribute("autocomplete", "off");
            el.setAttribute("spellcheck", "false");
            el.setAttribute("rows", "4");
            // No soft wrapping: End and Home must reach the real end and start of a line.
            el.setAttribute("wrap", "off");
            const host = document.getElementById("game-terminal") || document.body;
            host.appendChild(el);
            el.addEventListener("input", () => this._onInput());
            el.addEventListener("keyup", () => this._checkSoon());
        }
        return el;
    },

    _hideEdit: function() {
        const el = document.getElementById("safari-edit");
        if (!el || el.hidden) return;
        const had = document.activeElement === el;
        el.hidden = true;
        el.value = "";
        if (had && KC.els && KC.els.inputTrap) KC.els.inputTrap.focus();
    },

    isEditFocused: function() {
        const el = document.getElementById("safari-edit");
        return !!el && !el.hidden && document.activeElement === el;
    },

    _startDoc: function() {
        if (this.state !== "ORDERS") return;
        const doc = this.queue[this.qIndex];
        if (!doc) { this._finish("complete"); return; }
        this.doc = doc;
        this.tIndex = 0;
        this.history = []; this.redo = [];
        this.findMode = false;
        const el = this._edit();
        el.hidden = false;
        el.setAttribute("rows", doc.multi ? "4" : "1");
        el.setAttribute("aria-label", doc.chair ? "The sign on the Captain's Chair" : (doc.multi ? "Captain's log" : "Captain's order"));
        el.value = doc.text;
        this.lastValue = el.value;
        el.setSelectionRange(0, 0);
        const ex = GAME_DATA.safari.excuses[Math.floor(Math.random() * GAME_DATA.safari.excuses.length)];
        let lead;
        if (doc.chair) lead = "Junie: One more. The sign on the Captain's Chair. I laminated it myself. Commander Keyboard says it is time it changed.";
        else if (doc.multi) lead = `Junie: ${doc.name}. The Captain says: ${ex} So it is yours. It has four lines.`;
        else lead = `Junie: Order ${this.qIndex + 1} of ${this.queue.length}. The Captain says: ${ex} So it is yours. The line reads: ${doc.text}`;
        el.focus();
        this._startTask(lead);
    },

    _startTask: function(lead) {
        const doc = this.doc;
        const t = doc.tasks[this.tIndex];
        if (!t) { this._docDone(); return; }
        this.task = { t: t, keys: 0, clockAt: 0, ticks: 0, done: false, undoTo: this.history.length ? this.history[this.history.length - 1].v : null };
        this.tasksTotal++;
        this.par += t.par;
        const text = `${lead ? lead + " " : ""}${t.say}`;
        this.task.text = t.say;
        this._say(text);
        if (!this.practice && this.level.id === "orders") this.task.clockAt = performance.now() + this._estMs(text) + this.pace.orderMs;
        this._render();
        this._checkSoon();
    },

    _docDone: function() {
        this.task = null;
        this.qIndex++;
        if (this.doc && this.doc.chair) {
            this._say("Commander Keyboard: Hmph. Do sit, it says. Well. Go on, then. It suits you. Junie: The chair is yours, Cadet. Mind the lamination.");
            this._later(() => this._finish("complete"), 7000);
            return;
        }
        if (this.qIndex >= this.queue.length) { this._later(() => this._finish("complete"), 1200); return; }
        this._later(() => this._startDoc(), 1500);
    },

    _snap: function(el) { return { v: el.value, a: el.selectionStart, b: el.selectionEnd }; },

    _onInput: function() {
        const el = this._edit();
        if (el.value !== this.lastValue) {
            this.history.push({ v: this.lastValue, a: el.selectionStart, b: el.selectionStart });
            this.redo = [];
            this.lastValue = el.value;
        }
        this._checkSoon();
    },

    _setValue: function(v, a, b, record) {
        const el = this._edit();
        if (record) { this.history.push({ v: el.value, a: el.selectionStart, b: el.selectionEnd }); this.redo = []; }
        el.value = v;
        this.lastValue = v;
        el.setSelectionRange(Math.min(a, v.length), Math.min(b === undefined ? a : b, v.length));
    },

    _orderKey: function(e) {
        const el = this._edit();
        if (document.activeElement !== el && !el.hidden) el.focus();
        const plain = !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey;
        const ctrl = e.ctrlKey || e.metaKey;
        const t = this.task;

        // Find mode (Level 3): type the word, Enter searches.
        if (this.findMode) {
            e.preventDefault();
            if (e.key === "Enter") { this._doFind(); return; }
            if (e.key === "Backspace") { this.findBuf = this.findBuf.slice(0, -1); this._say(this.findBuf ? this.findBuf : "Empty."); return; }
            if (e.key.length === 1 && !ctrl && !e.altKey) { this.findBuf += e.key; if (t) t.keys++; this.keys++; return; }
            return;
        }
        if (plain && e.code === "Slash") { e.preventDefault(); if (t) this._say(t.text); return; }
        if (plain && e.code === "Backslash") { e.preventDefault(); if (t) this._say(t.t.hint); return; }
        if (plain && e.code === "Equal") { e.preventDefault(); this._say(this._status()); return; }
        if (!t) { e.preventDefault(); return; }
        if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); return; }

        if (ctrl && !e.altKey) {
            const k = e.code;
            if (["KeyC", "KeyX", "KeyV", "KeyZ", "KeyY", "KeyF"].indexOf(k) !== -1) {
                e.preventDefault();
                if (e.repeat) return;
                this._count();
                const s = this._snap(el);
                const sel = s.v.slice(s.a, s.b);
                if (k === "KeyC") {
                    if (!sel) { this._say("Nothing selected to copy."); return; }
                    this.clip = sel; this._say(`Copied: ${this._short(sel)}`);
                } else if (k === "KeyX") {
                    if (!sel) { this._say("Nothing selected to cut."); return; }
                    this.clip = sel;
                    this._setValue(s.v.slice(0, s.a) + s.v.slice(s.b), s.a, s.a, true);
                    this._say(`Cut: ${this._short(sel)}`);
                } else if (k === "KeyV") {
                    if (!this.clip) { this._say("Nothing to paste yet."); return; }
                    this._setValue(s.v.slice(0, s.a) + this.clip + s.v.slice(s.b), s.a + this.clip.length, s.a + this.clip.length, true);
                    this._say(`Pasted: ${this._short(this.clip)}`);
                } else if (k === "KeyZ") {
                    const h = this.history.pop();
                    if (!h) { this._say("Nothing to undo."); return; }
                    this.redo.push(s);
                    this._setValue(h.v, h.a, h.b, false);
                    this._say("Undone.");
                } else if (k === "KeyY") {
                    const r = this.redo.pop();
                    if (!r) { this._say("Nothing to redo."); return; }
                    this.history.push(this._snap(el));
                    this._setValue(r.v, r.a, r.b, false);
                    this._say("Redone.");
                } else if (k === "KeyF") {
                    if (!this.doc.multi) { this._say("Find works in the log, on Level 3."); return; }
                    this.findMode = true; this.findBuf = "";
                    this._say("Find. Type the word, then Enter.");
                    return;
                }
                this._checkSoon();
                return;
            }
        }
        // Plain typing would change the order: not needed here.
        if (!ctrl && !e.altKey && e.key.length === 1) {
            e.preventDefault();
            this._tone(196, 0, 0.06, this.VOL_MISS / 2);
            return;
        }
        // Everything else (arrows, Home, End, Delete, Backspace, with Shift
        // and Control) works natively, and the screen reader reads it.
        this._count();
        this._checkSoon();
    },

    _count: function() { if (this.task) this.task.keys++; this.keys++; },

    _short: function(s) {
        const w = s.trim().split(/\s+/);
        return w.length > 6 ? w.slice(0, 6).join(" ") + ", and more" : s.trim();
    },

    _doFind: function() {
        this.findMode = false;
        const el = this._edit();
        const q = this.findBuf.trim();
        this._count();
        if (!q) { this._say("Find cancelled."); return; }
        const v = el.value, low = v.toLowerCase(), from = el.selectionEnd;
        let i = low.indexOf(q.toLowerCase(), from);
        if (i === -1) i = low.indexOf(q.toLowerCase());
        if (i === -1) { this._say(`${q} not found.`); return; }
        el.setSelectionRange(i, i + q.length);
        const line = v.slice(0, i).split("\n").length;
        this._say(`Found ${q}, line ${line}.`);
        this._checkSoon();
    },

    _words: function(s) {
        // Letters and digits only: spaces, line breaks and punctuation never
        // decide a task (a pasted line may join the line before, as in Notepad).
        return String(s || "").replace(/[^A-Za-z0-9]/g, "").toLowerCase();
    },

    _lineOf: function(v, pos) { return v.slice(0, pos).split("\n").length; },

    _goal: function(t, s) {
        const sel = s.v.slice(s.a, s.b);
        const caret = s.a === s.b;
        switch (t.k) {
            case "end":   return caret && (t.whole ? s.a === s.v.length : (s.a === s.v.length || s.v[s.a] === "\n"));
            case "start": return caret && (t.whole ? s.a === 0 : (s.a === 0 || s.v[s.a - 1] === "\n"));
            case "line":  return caret && this._lineOf(s.v, s.a) === t.n;
            case "at": {
                const i = s.v.indexOf(t.word);
                return i !== -1 && s.a === i && (caret || this._words(sel) === this._words(t.word));
            }
            case "sel":   return !caret && this._words(sel) === this._words(t.text);
            case "find":  return !caret && this._words(sel) === this._words(t.word);
            case "all":   return s.a === 0 && s.b === s.v.length && s.v.length > 0;
            case "val":   return this._words(s.v) === this._words(t.v);
            case "cut":   return this._words(s.v) === this._words(t.v) && this._words(this.clip) === this._words(t.text);
            case "clip":  return this._words(this.clip) === this._words(t.text);
            case "undo":  return this.task.undoTo !== null && s.v === this.task.undoTo;
        }
        return false;
    },

    _auto: function(t) {
        const el = this._edit();
        const v = el.value;
        switch (t.k) {
            case "end":   el.setSelectionRange(v.length, v.length); break;
            case "start": el.setSelectionRange(0, 0); break;
            case "line": { const p = v.split("\n").slice(0, t.n - 1).join("\n").length + (t.n > 1 ? 1 : 0); el.setSelectionRange(p, p); break; }
            case "at":    { const i = v.indexOf(t.word); if (i !== -1) el.setSelectionRange(i, i); break; }
            case "sel":   { const i = v.indexOf(t.text); if (i !== -1) el.setSelectionRange(i, i + t.text.length); break; }
            case "find":  { const i = v.indexOf(t.word); if (i !== -1) el.setSelectionRange(i, i + t.word.length); break; }
            case "all":   el.setSelectionRange(0, v.length); break;
            case "val":   this._setValue(t.v, Math.min(el.selectionStart, t.v.length), undefined, true); break;
            case "cut":   this.clip = t.text; this._setValue(t.v, Math.min(el.selectionStart, t.v.length), undefined, true); break;
            case "clip":  this.clip = t.text; break;
            case "undo":  { const h = this.history.pop(); if (h) this._setValue(h.v, h.a, h.b, false); break; }
        }
    },

    _checkSoon: function() {
        if (this._chk) clearTimeout(this._chk);
        this._chk = setTimeout(() => { this._chk = null; this._check(); }, 250);
    },

    _check: function() {
        if (this.state !== "ORDERS" || !this.task || this.task.done) return;
        const el = this._edit();
        if (!this._goal(this.task.t, this._snap(el))) return;
        this.task.done = true;
        this.done++;
        const over = this.task.keys > this.task.t.par ? ` ${this.task.keys} keys, par ${this.task.t.par}.` : "";
        this._tone(660, 0, 0.08, this.VOL_RIGHT); this._tone(880, 0.08, 0.1, this.VOL_RIGHT);
        const tok = this.dictationId;
        // Let the screen reader finish reading the move first.
        this._later(() => {
            if (this.dictationId !== tok) return;
            this.tIndex++;
            if (this.tIndex >= this.doc.tasks.length) { this._say(`Done.${over}`); this._docDone(); }
            else this._startTask(`Done.${over}`);
        }, 400);
    },

    _taskTimeout: function() {
        const t = this.task;
        if (!t || t.done) return;
        t.done = true;
        this.byJunie++;
        this._auto(t.t);
        this.missMap["order:" + t.t.say] = (this.missMap["order:" + t.t.say] || 0) + 1;
        this._tone(196, 0, 0.12, this.VOL_MISS);
        this.tIndex++;
        const lead = `Time. Junie did that one: ${t.t.hint}`;
        if (this.tIndex >= this.doc.tasks.length) { this._say(lead); this._docDone(); }
        else this._startTask(lead);
    },

    /* ====================================================================
     *  Results
     * ==================================================================== */
    _finish: function(why) {
        if (this.state === "FINISHING" || this.state === "COMPLETE") return;
        const tok = this._newToken();
        this.state = "FINISHING";
        this.cur = null; this.task = null;
        this._hideEdit();
        if (this._roomForm) this._roomForm(false);
        const rec = this._getRecord();
        const prev = rec.history.length ? rec.history[rec.history.length - 1] : null;
        const lv = this.level.id;
        let clear = false, acc = 0, lines = [], verdict;
        const mins = Math.round((performance.now() - this.startedAt) / 6000) / 10;
        let guide = null, batchBonus = 0;
        if (this.level.room) {
            const total = this.room.tasks.length;
            acc = Math.floor(this.done / total * 100);
            clear = why === "complete" && this.hints === 0;
            lines.push(`${why === "complete" ? `${this.room.name} complete.` : "You ended the round."} ${this.done} of ${total} jobs done.`);
            lines.push(`Hints: ${this.hints}. Keys pressed: ${this.keys}. Time: ${mins} minutes.`);
            verdict = clear ? "Junie: No hints. The Captain will think he did it himself." : (why === "complete" ? "Junie: Done. Clear the room with no hints for the bonus." : "Junie: The desk will wait. The Captain's inbox will not shrink by itself.");
        } else if (lv === "guide") {
            const g = this.g, done = why === "complete";
            acc = this.calls ? Math.floor(this.firstTry / this.calls * 100) : 0;
            guide = done ? this._guideSave(rec) : rec.guide;
            if (done && g.fresh) batchBonus = this.REWARD_BATCH;
            clear = done && this.guideAllDone(guide, this.cfg);
            lines.push(done ? `Batch complete. ${this._stopSay(g.stop)}, batch ${g.b + 1} of ${g.n}, ${this.gItems.length} ${this.cfg.core ? "commands" : "shortcuts"}.`
                : `You ended the batch. ${this._stopSay(g.stop)}, batch ${g.b + 1} of ${g.n} is not saved yet; it comes back next time.`);
            lines.push(this.calls ? `Quiz: ${this.right} right without help, ${this.misses} ${this.misses === 1 ? "miss" : "misses"}.` : "The quiz did not start.");
            const nx = done ? (() => { const nextG = guide; const stops = this._stopIds();
                for (let i = 0; i < stops.length; i++) { const n = this.guideBatches(stops[i]).length; const d0 = nextG[this._guideKeyOf(stops[i])] || 0; if (n && d0 < n) return `Next time: ${this._stopSay(stops[i])}, batch ${d0 + 1} of ${n}.`; }
                return "Every batch on this Stop is learned. Next time is review, or try Level 2, Call signs."; })() : "";
            if (nx) lines.push(nx);
            verdict = done ? (g.fresh ? (this.cfg.core ? "Snippy: Stored in my core. Snippy never forgets. Snippy sometimes misplaces." : "Junie: Logged in the field guide. Laminated, obviously.") : "Junie: Good review. Still sharp.") : "Junie: The guide waits for you.";
        } else if (lv === "calls") {
            const asked = Math.max(1, this.calls);
            acc = Math.floor(this.firstTry / asked * 100);
            clear = why === "complete" && !this.practice && acc >= this.CLEAR_ACC;
            const avg = this.times.length ? this.times.reduce((a, b) => a + b, 0) / this.times.length : 0;
            lines.push(`${why === "complete" ? "Round complete." : "You ended the round."} ${this.right} of ${this.calls} ${this.cfg.core ? "questions" : "calls"} right, ${this.firstTry} first time.`);
            lines.push(`Accuracy: ${acc} percent. ${this.misses} ${this.misses === 1 ? "miss" : "misses"}.`);
            lines.push(this.times.length ? `Average time to the right keys: ${avg.toFixed(1)} seconds.` : "No calls timed.");
            if (this.hoTotal) lines.push(`Hands off questions: ${this.hoRight} of ${this.hoTotal} right.`);
            verdict = clear ? "Junie: Efficient. I approve. I may laminate your score." : (this.practice ? "Junie: Good practice. Try Steady when you are ready." : `Junie: Clear the level with ${this.CLEAR_ACC} percent on Steady or Sharp.`);
        } else {
            const total = this.tasksTotal;
            acc = total ? Math.floor(this.done / total * 100) : 0;
            clear = why === "complete" && !this.practice && this.byJunie === 0;
            const whyText = { complete: lv === "watch" ? "Watch complete." : "Orders complete.", ended: "You ended the round.", time: "Time is up for the watch." }[why] || "Round over.";
            lines.push(`${whyText} ${this.done} of ${total} orders done by you, ${this.byJunie} by Junie.`);
            lines.push(`Keys pressed: ${this.keys}. Junie's par: ${this.par}.${this.keys <= this.par ? " Under par. Show-off." : ""}`);
            lines.push(`Time: ${mins} minutes.`);
            verdict = clear ? (lv === "watch" ? "Junie: The sign says do sit. So, sit. Carefully." : "Junie: The Captain's orders are fixed. He will take the credit.")
                : (this.practice ? "Junie: Good practice. Try Steady when you are ready." : "Junie: Clear the level by doing every order yourself, on Steady or Sharp.");
        }
        const missed = rec.missed;
        Object.keys(this.missMap).forEach(k => { if (k.indexOf("order:") !== 0) missed[k] = (missed[k] || 0) + this.missMap[k]; });
        const top = Object.keys(this.missMap).filter(k => k.indexOf("order:") !== 0).sort((a, b) => this.missMap[b] - this.missMap[a]).slice(0, 3);
        if (lv === "calls" || lv === "guide") lines.push(`Missed most: ${top.length ? top.map(k => { const it = (lv === "guide" ? this.gItems : this.deck).find(x => x.id === k); return it ? `${it.action}, ${it.type === "press" ? this.speakKeys(it.keys) : it.keys}` : k; }).join("; ") : "none"}.`);
        lines.push(verdict);
        if (prev && prev.level === lv && lv !== "guide" && !this.level.room) {
            const da = acc - (prev.acc || 0);
            lines.push(`Since your last round on this level: ${da === 0 ? "the same" : `${da > 0 ? "up" : "down"} ${Math.abs(da)} percent`}.`);
        } else lines.push("Round saved. Open History on the setup screen to hear your rounds.");
        const firstClear = clear && !rec.cleared[lv];
        const blocks = (lv === "calls" || lv === "guide" ? this.right : this.done) + batchBonus + (firstClear ? this.REWARD_FIRST_CLEAR : 0);
        this._payReward(blocks);
        const extras = [];
        if (batchBonus) extras.push(`${batchBonus} for a new batch`);
        if (firstClear) extras.push(lv === "guide" ? `${this.REWARD_FIRST_CLEAR} for learning every batch on every stop` : `${this.REWARD_FIRST_CLEAR} for clearing this level the first time`);
        lines.push(blocks > 0 ? `Earned ${blocks} Data Blocks${extras.length ? `, including ${extras.join(" and ")}` : ""}.` : "No Data Blocks this time.");
        lines.push(KC.RESULTS_EXIT_LINE);
        this._record({ date: new Date().toISOString(), level: lv, stop: this.cfg.stop, pace: this.pace.id,
            right: lv === "calls" || lv === "guide" ? this.right : this.done, total: lv === "calls" || lv === "guide" ? this.calls : this.tasksTotal,
            acc: acc, keys: this.keys, par: this.par, clear: clear, hints: this.level.room ? this.hints : undefined,
            gStop: lv === "guide" ? this.g.stop : undefined, gBatch: lv === "guide" ? this.g.b + 1 : undefined, gDone: lv === "guide" ? why === "complete" : undefined }, clear, missed, guide);
        this.resultLines = this.cfg.core ? lines.map(l => l.replace(/Junie:/g, "Snippy:")) : lines;
        this.resultIndex = 0;
        const summary = `${lines[0]} ${verdict} Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`;
        this._renderResults();
        this._later(() => {
            if (this.dictationId !== tok) return;
            this.state = "COMPLETE";
            this._renderResults();
            this._say(summary);
        }, 600);
    },

    _renderResults: function() {
        if (!KC.els || !KC.els.displayText || !this.resultLines) return;
        const body = this.resultLines.map((l, i) => (i === this.resultIndex ? "> " : "  ") + l).join("\n");
        KC.els.displayText.textContent = `${this.cfg && this.cfg.core ? "SNIPPY'S CORE" : "SHORTCUT SAFARI"} — RESULTS\n\n${body}\n\n[Up/Down: Review Report]`;
    },

    _reviewResults: function(dir) {
        if (!this.resultLines) return;
        const n = this.resultLines.length;
        this.resultIndex = Math.max(0, Math.min(n - 1, this.resultIndex + dir));
        this._renderResults();
        this._say(`${this.resultLines[this.resultIndex]} ${this.resultIndex + 1} of ${n}.`);
    },

    _payReward: function(blocks) {
        const p = KC.state && KC.state.profile;
        if (p && p.wallet && blocks > 0) p.wallet.data_blocks = (p.wallet.data_blocks || 0) + blocks;
    },

    _getRecord: function() {
        const p = KC.state && KC.state.profile;
        const rec = (p && p.mission_records && p.mission_records[this.id]) || {};
        return {
            history: Array.isArray(rec.history) ? rec.history : [],
            cleared: (rec.cleared && typeof rec.cleared === "object") ? rec.cleared : {},
            missed: (rec.missed && typeof rec.missed === "object") ? Object.assign({}, rec.missed) : {},
            guide: (rec.guide && typeof rec.guide === "object") ? rec.guide : {},
            rounds: typeof rec.rounds === "number" ? rec.rounds : 0
        };
    },

    // mission_records["D05-SAFARI"] = { history (last 50), cleared {level}, missed {stop:keys: count},
    //   guide {"stop:reader": batches done}, rounds }.
    _record: function(entry, clear, missed, guide) {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        const rec = this._getRecord();
        const cleared = Object.assign({}, rec.cleared);
        if (clear) cleared[this.level.id] = true;
        p.mission_records[this.id] = { history: rec.history.concat([entry]).slice(-this.RECENT_MAX), cleared: cleared, missed: missed, guide: guide || rec.guide, rounds: rec.rounds + 1 };
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    /* ---------------- screen ---------------- */
    _render: function() {
        if (!KC.els || !KC.els.displayText) return;
        const head = `${this.cfg.core ? "SNIPPY'S CORE" : "SHORTCUT SAFARI"} — LEVEL ${this.level.n}: ${this.level.name.toUpperCase()}${this.practice && this.level.id !== "guide" ? " (PRACTICE)" : ""}`;
        if (this.state === "CALLS" && this.cur) {
            const it = this.cur.it;
            let body = `${this._stopName(it.stop).toUpperCase()}\n\n${it.type === "press" ? it.action.toUpperCase() : "HANDS OFF: WHICH KEYS " + it.action.toUpperCase() + "?"}`;
            if (it.type === "hands") body += "\n\n" + this.cur.choices.map((c, i) => (i === this.cur.choice ? "> " : "  ") + c).join("\n");
            KC.els.displayText.textContent = `${head}\n\nCall ${this.calls} of ${this.deck.length}   Right: ${this.right}   Misses: ${this.misses}\n\n${body}\n\n[Press the shortcut | Slash: repeat | Backslash: hint | Equals: score | Escape: end]`;
        } else if (this.state === "ROOM" && this.rs) {
            KC.els.displayText.textContent = `SHORTCUT SAFARI — LEVEL ${this.level.n}: ${this.level.name.toUpperCase()}\n\n${this.task ? "JOB: " + this.task.t.say : ""}\n\n${this.room.render(this.rs)}\n\n[Program keys | Slash: repeat | Backslash: hint | Equals: status | Escape: end]`;
        } else if (this.state === "GUIDE" && this.cur) {
            const it = this.cur.it, sp = this._split(it.action);
            const top = this.gPhase === "teach" ? `LEARNING ${this.gIdx + 1} OF ${this.gItems.length}` : `QUIZ: ${this.gQueue.length + 1} TO GO   Right: ${this.right}   Misses: ${this.misses}`;
            let body = `${this._place(it).toUpperCase()}\n\n${sp.what.toUpperCase()}`;
            if (this.cur.teach) body += `\n\nKEYS: ${it.type === "press" ? this.speakKeys(it.keys).toUpperCase() : it.keys.toUpperCase() + " (HANDS OFF: NEVER PRESS IT HERE)"}`;
            if (it.type === "hands" && this.cur.choices) body += "\n\n" + this.cur.choices.map((c, i) => (i === this.cur.choice ? "> " : "  ") + c).join("\n");
            KC.els.displayText.textContent = `${head}\n\n${this._stopName(this.g.stop).toUpperCase()}, BATCH ${this.g.b + 1} OF ${this.g.n}\n${top}\n\n${body}\n\n[Press the keys | Slash: repeat | Backslash: keys | Equals: progress | Escape: end]`;
        } else if (this.state === "ORDERS" && this.task) {
            KC.els.displayText.textContent = `${head}\n\n${this.doc.name ? this.doc.name.toUpperCase() + "\n\n" : ""}${this.task.t.say}\n\n[Edit the box below | Slash: repeat | Backslash: hint | Equals: status | Escape: end]`;
        }
    },

    /* ---------------- speech and sound ---------------- */
    _say: function(text) {
        // In Snippy's Core, Snippy hosts.
        if (this.cfg && this.cfg.core && this.isActive) text = String(text).replace(/Junie:/g, "Snippy:").replace(/Junie /g, "Snippy ");
        const lr = KC.els && KC.els.liveRegion;
        if (!KC.core || !KC.core.announce) return;
        if (lr && lr.innerText === text) { lr.innerText = ""; setTimeout(() => KC.core.announce(text), 80); return; }
        KC.core.announce(text);
    },

    _estMs: function(text) { return 300 + 45 * String(text || "").length; },

    _later: function(fn, ms) { const t = setTimeout(fn, ms); this.timeouts.push(t); return t; },

    _ctx: function() {
        if (KC.audio && KC.audio.ctx) return KC.audio.ctx;
        if (!this._actx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; this._actx = new C(); }
        return this._actx;
    },

    _tone: function(hz, start, dur, vol) {
        const ctx = this._ctx();
        if (!ctx) return;
        try {
            const o = ctx.createOscillator(), g = ctx.createGain();
            const t0 = ctx.currentTime + start;
            o.type = "sine"; o.frequency.value = hz;
            g.gain.setValueAtTime(0, t0);
            g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
            g.gain.linearRampToValueAtTime(0, t0 + dur);
            o.connect(g); g.connect(ctx.destination);
            o.start(t0); o.stop(t0 + dur + 0.02);
        } catch (e) {}
    },

    _newToken: function() {
        const tok = (Date.now() << 0) ^ Math.floor(Math.random() * 0xffff);
        this.dictationId = tok;
        return tok;
    }
};

/* =========================================================================
 *  4. SETUP SCREEN — KC.hub (status SAFARI_SETUP)
 *  Rows: How to play, Level, Stop, Hands off, Screen reader, Pace, Round
 *  size, History, Start mission. Saved in profile.settings.safari.
 * ========================================================================= */
Object.assign(KC.hub, {
    sfIndex: 0,
    sfRows: ["howto", "level", "stop", "handsOff", "reader", "pace", "round", "history", "start"],
    SF_ROWS: ["howto", "level", "stop", "handsOff", "reader", "pace", "round", "history", "start"],
    CORE_ROWS: ["howto", "level", "reader", "pace", "round", "history", "start"],
    sfMode: "safari",          // "safari" or "core" (Snippy's Core, the screen reader mission)
    sfIntroId: "D05-SAFARI",
    sfCore: function() { return this.sfMode === "core"; },
    sfTitle: function() { return this.sfCore() ? "Snippy's Core" : "Shortcut Safari"; },
    sfLevels: function() { return this.sfCore() ? GAME_DATA.safari.coreLevels : GAME_DATA.safari.levels; },
    sfPage: null,
    sfPageIndex: 0,

    sfIntroText: function() {
        if (this.sfCore()) return "Snippy's Core, on the Bridge. Snippy here. This is where I keep every screen reader command, filed by screen reader. NVDA, JAWS or Narrator, choose yours on the Screen reader row. The game cannot hear these keys, so I teach them, I quiz you, and you try them for real later. New here? Choose How to play, the first row.";
        return "Shortcut Safari, on the Bridge. Lieutenant Junie here, at the navigation console. The Captain gives the orders, and he will not edit them himself. He always has an excuse. I have no hands, so you press the keys. Amelia wants to sing her song about it. She will not. New here? Choose How to play, the first row.";
    },

    sfHowtoCore: [
        "The goal. Learn your screen reader's own commands: reading, lists of links and headings, the time, the status bar, speech and the screen reader's own menu. Choose NVDA, JAWS or Narrator on the Screen reader row, row 3; each has its own commands and its own saved progress.",
        "Hands off, always. Screen reader commands use the Insert key, or Caps Lock, and they go to your screen reader, never to the game. Some would even close it. So here you never press them. Snippy says the keys, and you try them for real later, in any window.",
        "Level 1, Field Guide. Snippy teaches one batch of up to 5 commands: what it does and its keys, then Enter to go on. Then a short quiz: Snippy names the command, and you choose its keys from three answers with Up and Down, then Enter. A miss tells you the answer, and that one comes back later. Each one has to be right twice without help. There is no clock. Each finished batch is saved, and the Level row says how many you have learned.",
        "Level 2, Quiz. Snippy asks about commands from every batch, the ones you missed most more often. Choose the keys from three with Up, Down and Enter. Calls per round, row 5, sets the length.",
        "Keys during a round. Slash repeats the question. Backslash gives the answer, or the keys in the Field Guide. Equals gives the score. Escape ends the round.",
        "Pace, row 4. The Field Guide has no clock. On the Quiz, Practice has no clock, Steady gives 16 seconds a question and Sharp 8, with a soft tick in the last 3 seconds.",
        "Your results. Answers right, accuracy and the commands you missed most. You earn 1 Data Block for each right answer, 5 for each new Field Guide batch, and 20 the first time you clear a level: every batch for your screen reader on Level 1, or 85 percent on the Quiz on Steady or Sharp. Each round is saved in History, row 6."
    ],

    sfHowto: [
        "The goal. Practise the shortcuts from the Screen Reader Fundamentals course: copy and paste, moving and selecting text, web quick keys, files, Outlook, Excel, PowerPoint and PDFs, Gmail and Zoom. Start with Level 1, the Field Guide, which tells you the keys.",
        "Level 1, Field Guide. Junie teaches one batch of up to 5 shortcuts from one stop. For each one she says the action and the keys, for example: Captain's Log: copy. Control C. Press it now. Hold the keys together. Then a short quiz: she says only the action, you press the keys. A miss tells you the keys, and that one comes back later. Each shortcut has to be right twice without help. There is no clock. Each finished batch is saved, and the Stop row says how many you have learned.",
        "Level 2, Call signs. Junie names a stop and an action, for example: Captain's Log, copy. Press the shortcut. A right answer chimes and the next call comes. A wrong one makes a low tone and tells you what you pressed. After two misses on one call, Junie tells you the keys.",
        "Stops, row 3. Captain's Log is text, selecting, editing and Word. Navigation is web browsing, including quick keys such as H for the next heading; those work on a real web page in browse mode. Ship Systems is Windows and files. Comms is Outlook. Cargo Manifest is Excel. Briefing Room is PowerPoint and PDFs. Fleet Call is Gmail, Google Calendar, Drive and Zoom; some Gmail keys are two keys one after the other, such as G, then I, for the Inbox. Your screen reader's own commands have their own mission, Snippy's Core. The same keys can mean different things in different places, so listen for the stop.",
        "Hands off. Some shortcuts belong to the browser, Windows, another program or your screen reader, and pressing them here would close the game or the window. For those, Junie asks which keys do something, and you choose from three answers with Up and Down, then Enter. Never press them. The Hands off row turns these on or off.",
        "Screen reader, row 5. Choose NVDA, JAWS or Narrator, so the questions and quick keys match the one you use. The Field Guide keeps your progress for each screen reader.",
        "Level 3, Captain's Orders. An edit box holds one of the Captain's orders. Junie asks for one change at a time: go to the end, select a word, cut it, paste it, undo. Your screen reader reads the line as you move, just like in Notepad. Any way that works is fine, but the report compares your keys with Junie's par. Typing letters is switched off here.",
        "Level 4, Full watch. A four-line log with a list of orders, including Control F to find a word: type the word, then Enter. The last job is the sign on the Captain's Chair.",
        "Level 5, Comms desk. A practice room: a pretend Outlook inbox that the game reads aloud. Up and Down move through the messages, Enter reads one, Delete deletes it and Control Z brings it back. Control R replies, Control Shift R replies to everyone, Control F forwards, and Control Shift M writes a new message; in Outlook Control N does too, but in a browser Control N opens a new window, so the room uses Control Shift M. In a message, Tab and Shift Tab move between the To, Subject and Message fields, which are real edit fields your screen reader reads, and Control Enter sends. Control 2 opens the calendar and Control 1 goes back to mail. Junie gives one job at a time. There is no clock; clear the room by doing every job with no hints. In the fields, Slash, Backslash and Equals type as usual.",
        "Level 6, Cargo manifest. A practice room: a pretend Excel sheet, 8 columns and 12 rows, with the ship's cargo in the top corner. Each cell is read as its name and what is in it, such as C3, 64. Arrows move one cell, Control and an arrow jump to the edge of the data, Control Home goes to A1 and Control End to the last cell with data. Control G goes to a cell by name. Type a number and press Enter to put it in a cell. Shift Spacebar selects a row, Control Spacebar a column. Control Shift 4 formats as dollars, Control Shift 5 as a percentage, Control Semicolon types today's date, Alt Equals adds up the numbers above, then Enter puts in the total. Delete clears a cell and Control Z undoes. While you type in a cell, Slash, Backslash and Equals type as usual.",
        "Level 7, Navigation page. A practice room: the Galley's web page in browse mode, read line by line, as your screen reader shows a real page. Down and Up Arrow read the next and previous line. The quick keys jump, and with Shift they jump backwards: H headings, 1 to 6 headings at that level, B buttons, E edit boxes, X checkboxes, C combo boxes, F form fields, T tables, G graphics, and for the screen reader you chose, D or R landmarks, R or A radio buttons, K links and P paragraphs. Tab moves through links and controls. On the edit box, Enter starts typing and Enter again finishes; on a real page your screen reader switches to focus mode there. Spacebar ticks a checkbox or chooses a radio button, Enter presses a button.",
        "Keys during a round. Slash repeats the call or the order. Backslash gives a hint, or the keys in the Field Guide. Equals gives the score. Escape ends the round. Pressing Control on its own stops your screen reader talking, so hear the whole call first. Tab and Shift Tab are shortcuts here, so they never repeat anything.",
        "Pace, row 6. The Field Guide has no clock. Practice has no clock either. Steady gives 8 seconds a call and 30 seconds an order. Sharp gives 4 and 15. On Level 4 the whole watch has 4 minutes on Steady and 2 on Sharp. A soft tick sounds in the last 3 seconds of a call or order. If time runs out, Junie does the order for you and the round goes on.",
        "Your results. Calls right, accuracy, average time, Hands off answers, keys against par and the shortcuts you missed most, which come up more often next time. You earn 1 Data Block for each right call, quiz answer or order, 5 for each new Field Guide batch, and 20 more the first time you clear a level: every batch on every stop for Level 1, 85 percent on Level 2, or every order done yourself on Levels 3 and 4, on Steady or Sharp. Each round is saved in History, row 8."
    ],

    sfSettings: function() {
        const core = this.sfCore();
        const d = core ? { level: "guide", reader: "nvda", pace: "steady", round: 10 }
            : { level: "guide", stop: "all", handsOff: "mixed", reader: "nvda", pace: "steady", round: 20 };
        const key = core ? "safari_core" : "safari";
        const p = KC.state && KC.state.profile;
        if (!p) return Object.assign({}, d);
        p.settings = p.settings || {};
        p.settings[key] = p.settings[key] || {};
        const s = p.settings[key];
        Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
        if (!core && s.stop === "core") s.stop = "all";     // Snippy's Core left this list in v3.106.0
        if (!this.sfLevels().some(x => x.id === s.level)) s.level = d.level;
        return s;
    },

    // mode: "safari" or "core"; left out on a replay, which keeps the mode.
    enterSafariSetup: function(replay = false, mode) {
        if (KC.mission.safari.isActive) KC.mission.safari.stop();
        if (mode) this.sfMode = mode;
        const core = this.sfCore();
        this.sfRows = core ? this.CORE_ROWS : this.SF_ROWS;
        this.sfIntroId = core ? "D05-CORE" : "D05-SAFARI";
        KC.mission.safari.id = this.sfIntroId;
        KC.mission.safari.cfg = Object.assign({}, KC.mission.safari.cfg || {}, { core: core });
        KC.state.status = "SAFARI_SETUP";
        if (KC.input && KC.input.flush) KC.input.flush();
        this.sfPage = null;
        if (!replay) this.sfIndex = 0;
        this.sfSkipIntro = (replay === true);
        this.renderSafariSetup(true);
        this.sfSkipIntro = false;
    },

    sfPos: function(list, v) { const i = list.indexOf(v); return `${(i === -1 ? 0 : i) + 1} of ${list.length}`; },

    sfRowText: function(row, spoken) {
        const s = this.sfSettings(), d = GAME_DATA.safari;
        const pos = (txt) => spoken ? `, ${txt}` : "";
        switch (row) {
            case "howto": return KC.setupHelp ? KC.setupHelp.HOWTO_ROW : "How to play";
            case "level": {
                const lv = this.sfLevels(), L = lv.find(x => x.id === s.level) || lv[0];
                let learned = "";
                if (this.sfCore() && L.id === "guide") {
                    const m = KC.mission.safari, n = m.guideBatches("core", { reader: s.reader, handsOff: "mixed" }).length;
                    learned = `, ${Math.min(n, m._getRecord().guide[`core:${s.reader}`] || 0)} of ${n} batches learned`;
                }
                return `Level ${L.n}: ${L.name}, ${L.detail}${learned}${pos(this.sfPos(lv.map(x => x.id), L.id))}`; }
            case "stop": { const stops = d.stops.filter(x => !x.own), S = stops.find(x => x.id === s.stop) || stops[0]; 
                let learned = "";
                if (s.level === "guide") {
                    const m = KC.mission.safari, g = m._getRecord().guide, cfg = { reader: s.reader, handsOff: s.handsOff };
                    const ids = S.id === "all" ? stops.filter(x => x.id !== "all").map(x => x.id) : [S.id];
                    let tot = 0, dn = 0;
                    ids.forEach(id => { const n = m.guideBatches(id, cfg).length; tot += n; dn += Math.min(n, g[`${id}:${s.reader}`] || 0); });
                    learned = `, ${dn} of ${tot} batches learned`;
                }
                return `Stop, Levels 1 and 2: ${S.name}${S.detail ? `, ${S.detail}` : ""}${learned}${pos(this.sfPos(stops.map(x => x.id), S.id))}`; }
            case "handsOff": { const H = d.handsOffModes.find(x => x.id === s.handsOff) || d.handsOffModes[0]; return `Hands off questions, Levels 1 and 2: ${H.name}${pos(this.sfPos(d.handsOffModes.map(x => x.id), H.id))}`; }
            case "reader": { const R = d.readers.find(x => x.id === s.reader) || d.readers[0]; return `Screen reader: ${R.name}${pos(this.sfPos(d.readers.map(x => x.id), R.id))}`; }
            case "pace": { const P = d.paces.find(x => x.id === s.pace) || d.paces[1]; return `Pace: ${this.sfCore() ? ({ practice: "Practice, no clock", steady: "Steady, 16 seconds a question", sharp: "Sharp, 8 seconds a question" })[P.id] : P.name}${pos(this.sfPos(d.paces.map(x => x.id), P.id))}`; }
            case "round": return `${this.sfCore() ? "Questions per round, Quiz" : "Calls per round, Level 2"}: ${s.round}${pos(this.sfPos(d.roundSizes, s.round))}`;
            case "history": { const n = KC.mission.safari._getRecord().history.length; return n ? `History: ${n} ${n === 1 ? "round" : "rounds"} saved, press Enter to review` : "History: no rounds saved yet"; }
            case "start": return this.startRowLabel(this.sfTitle());
        }
        return "";
    },

    isSafariIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.sfIntroId] === true;
    },

    renderSafariSetup: function(isEntering = false) {
        const rows = this.sfRows, n = rows.length;
        this.sfIndex = ((this.sfIndex % n) + n) % n;
        let content = this.sfCore() ? "SNIPPY'S CORE — BRIDGE DECK, SNIPPY\n\nLearn your screen reader's own commands.\n\n"
            : "SHORTCUT SAFARI — BRIDGE DECK, LIEUTENANT JUNIE\n\nPress the shortcut Junie calls, then fix the Captain's orders.\n\n";
        rows.forEach((row, i) => { content += `${i === this.sfIndex ? "> " : "  "}${this.sfRowText(row, false)}\n`; });
        content += "\n[Up/Down: row | Left/Right: change | Enter: start | Escape: return to the deck hub]";
        KC.els.displayText.textContent = content;
        const row = rows[this.sfIndex] === "start"
            ? this.startRowSpeech(this.sfTitle(), this.sfIndex + 1, n)
            : `${this.sfRowText(rows[this.sfIndex], true)}, row ${this.sfIndex + 1} of ${n}.`;
        const lead = isEntering ? `${this.sfTitle()} setup. Up and Down choose a row, Left and Right change it, Enter starts. Press X to hear the mission instructions. ` : "";
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        if (isEntering && !this.sfSkipIntro && !this.isSafariIntroDisabled()) { KC.mission.safari._say(`${this.sfIntroText()} ${lead}${row}`); return; }
        KC.mission.safari._say(`${lead}${row}`);
    },

    moveSafariSetup: function(dir) { this.sfIndex += dir; this.renderSafariSetup(false); },

    changeSafariSetup: function(dir) {
        const row = this.sfRows[this.sfIndex], s = this.sfSettings(), d = GAME_DATA.safari;
        const step = (list, v) => { const i = list.indexOf(v); return list[Math.max(0, Math.min(list.length - 1, (i === -1 ? 0 : i) + dir))]; };
        if (row === "level") s.level = step(this.sfLevels().map(x => x.id), s.level);
        else if (row === "stop") s.stop = step(d.stops.filter(x => !x.own).map(x => x.id), s.stop);
        else if (row === "handsOff") s.handsOff = step(d.handsOffModes.map(x => x.id), s.handsOff);
        else if (row === "reader") s.reader = step(d.readers.map(x => x.id), s.reader);
        else if (row === "pace") s.pace = step(d.paces.map(x => x.id), s.pace);
        else if (row === "round") s.round = step(d.roundSizes, s.round);
        else { this.renderSafariSetup(false); return; }
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        this.renderSafariSetup(false);
    },

    sfHistoryLines: function() {
        const d = GAME_DATA.safari;
        return KC.mission.safari._getRecord().history.slice().reverse().map(h => {
            const dt = new Date(h.date);
            const when = isNaN(dt.getTime()) ? "" : dt.toLocaleDateString(undefined, { month: "long", day: "numeric" }) + ", ";
            const L = this.sfLevels().find(l => l.id === h.level) || { name: "Round", id: "" };
            const what = L.room ? `${h.right} of ${h.total} jobs done, ${h.hints || 0} ${h.hints === 1 ? "hint" : "hints"}` : L.id === "guide" ? `${KC.mission.safari._stopName(h.gStop) || "a stop"}, batch ${h.gBatch || 1}${h.gDone ? " learned" : " not finished"}, ${h.right} quiz answers right without help` :
                L.id === "calls" ? `${h.right} of ${h.total} ${this.sfCore() ? "answers" : "calls"} right, ${h.acc} percent` : `${h.right} of ${h.total} orders done yourself, ${h.keys} keys, par ${h.par}`;
            return `${when}${L.name}${L.id === "guide" || L.room ? "" : `, ${h.pace}`}: ${what}${h.clear ? ", cleared" : ""}.`;
        });
    },

    openSafariHistory: function() {
        if (KC.mission.safari._getRecord().history.length === 0) { KC.mission.safari._say("No rounds saved yet. Finish a round and it appears here."); return; }
        this.sfPage = "history"; this.sfPageIndex = 0; this.stepSafariPage(0);
    },

    stepSafariPage: function(dir) {
        const lines = this.sfHistoryLines(), n = lines.length;
        this.sfPageIndex = Math.max(0, Math.min(n - 1, this.sfPageIndex + dir));
        const i = this.sfPageIndex;
        KC.els.displayText.textContent = `${this.sfTitle().toUpperCase()} — HISTORY, NEWEST FIRST\n\nROUND ${i + 1} OF ${n}\n\n${lines[i]}\n\n[Down: next | Up: previous | Enter or Escape: back to the menu]`;
        let tail = "";
        if (i === 0 && dir === 0) tail = " Down Arrow for the next one. Enter or Escape goes back to the menu.";
        else if (i === n - 1 && dir !== 0) tail = " That's the last one. Enter or Escape goes back to the menu.";
        KC.mission.safari._say(`${(i === 0 && dir === 0) ? "History, newest first. " : ""}Round ${i + 1} of ${n}. ${lines[i]}${tail}`);
    },

    closeSafariPage: function() { this.sfPage = null; this.renderSafariSetup(false); },

    selectSafariSetup: function() {
        const row = this.sfRows[this.sfIndex];
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        if (KC.setupHelp) KC.setupHelp.textHoldUntil = 0;
        if (row === "howto") { KC.setupHelp.openGuide(this.sfTitle().toUpperCase(), this.sfCore() ? this.sfHowtoCore : this.sfHowto, () => this.renderSafariSetup(false)); return; }
        if (row === "history") { this.openSafariHistory(); return; }
        const s = this.sfSettings();
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.safari;
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.mission.safari.init({ level: s.level, stop: s.stop, handsOff: s.handsOff, reader: s.reader, pace: s.pace, round: s.round, core: this.sfCore() });
        KC.mission.safari.start();
    }
});
