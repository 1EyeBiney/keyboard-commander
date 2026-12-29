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
        { id: "watch",  n: 4, name: "Full watch",       detail: "a whole four-line log" }
    ],
    // Topics. Since v3.107.0 each belongs to a Bridge station (stations, below).
    stops: [
        { id: "all",     name: "All topics" },
        { id: "log",     name: "Text editing",  detail: "moving, selecting and editing, the same in an edit box, Notepad and Word" },
        { id: "word",    name: "Word",          detail: "formatting and Word's own keys" },
        { id: "excel",   name: "Excel",         detail: "cells, ranges and formats" },
        { id: "ppt",     name: "PowerPoint",    detail: "the basics" },
        { id: "gdocs",   name: "Google Docs, Sheets and Slides", say: "Google Workspace", detail: "and Google Drive" },
        { id: "comms",   name: "Outlook",       detail: "mail and calendar" },
        { id: "gmail",   name: "Gmail",         detail: "including the two-key shortcuts, such as G then I" },
        { id: "gcal",    name: "Google Calendar" },
        { id: "zoom",    name: "Zoom",          detail: "meetings" },
        { id: "nav",     name: "Web page",      detail: "quick keys in browse mode" },
        { id: "browser", name: "Browser",       detail: "bookmarks, history, find and the address bar" },
        { id: "systems", name: "Windows",       detail: "files, folders, time and common keys" },
        { id: "core",    name: "Snippy's Core", detail: "screen reader commands, Hands off only", own: true }
    ],
    // The six Bridge stations (story outline v4, deck plan v1.10). Each is its own
    // mission: Field Guide, Call signs, then its practice rooms. Office and Comms
    // have a Platform row; each platform has its own topics, rooms and progress.
    stations: [
        { id: "edit",    name: "Text Editing and Navigation", host: "Junie", topics: ["log"], rooms: ["orders", "watch"],
          blurb: "Moving, selecting and editing text: the keys that work the same in an edit box, Notepad and Word." },
        { id: "office",  name: "Office", host: "Junie", blurb: "Word, Excel and a little PowerPoint, or Google Docs, Sheets and Slides.",
          platforms: { ms: { topics: ["word", "excel", "ppt"], rooms: ["room_word", "room_cargo", "room_ppt"] }, google: { topics: ["gdocs"], rooms: ["room_gdoc", "room_gsheet"] } } },
        { id: "comms",   name: "Comms", host: "Junie", blurb: "Mail, calendars and Zoom, in Outlook or Gmail and Google Calendar.",
          platforms: { ms: { topics: ["comms", "zoom"], rooms: ["room_comms", "room_zoom"] }, google: { topics: ["gmail", "gcal", "zoom"], rooms: ["room_gmail", "room_zoom"] } } },
        { id: "web",     name: "Web Browsing", host: "Junie", topics: ["nav", "browser"], rooms: ["room_nav", "room_browser"],
          blurb: "Quick keys on a web page in browse mode, and the browser's own commands." },
        { id: "core",    name: "Snippy's Core", host: "Snippy", topics: ["core"], rooms: [],
          blurb: "Your screen reader's own commands, for NVDA, JAWS or Narrator." },
        { id: "windows", name: "Windows and general", host: "Junie", topics: ["systems"], rooms: ["room_files"],
          blurb: "Files and folders, the time and date, and the keys you use everywhere." }
    ],
    platforms: [
        { id: "ms",     name: "Microsoft" },
        { id: "google", name: "Google" }
    ],
    // Snippy's Core, the screen reader mission (v3.106.0): the same engine, stop "core".
    examLevels: [
        { id: "exam", n: 1, name: "Shortcut Safari", detail: "the exam: every station, 85 percent to pass" }
    ],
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
    // v3.115.0: a Call signs round is a qualifying round (half the station's list, no repeats,
    // 80 percent unlocks Shortcut Safari) or a 10-call practice round that doesn't count.
    roundSizes: ["qualify", 10],

    // Shortcuts the game can catch: [stop, keys, action, screen reader or null].
    // Keys: Ctrl, Shift, Alt then the key's code, joined with +.
    press: [
        // Captain's Log: text reading, selecting, editing, Word
        ["log", "Ctrl+KeyC", "copy"], ["log", "Ctrl+KeyX", "cut"], ["log", "Ctrl+KeyV", "paste"],
        ["log", "Ctrl+KeyA", "select all"], ["log", "Ctrl+KeyZ", "undo"], ["log", "Ctrl+KeyY", "redo"],
        ["log", "Ctrl+KeyS", "save"], ["word", "Ctrl+KeyB", "bold"], ["word", "Ctrl+KeyI", "italic"],
        ["word", "Ctrl+KeyL", "align left"], ["word", "Ctrl+KeyE", "center the text"], ["word", "Ctrl+KeyJ", "justify"],
        ["word", "Ctrl+KeyR", "align right"], ["word", "Ctrl+Alt+Digit1", "heading level 1"],
        ["word", "Ctrl+Alt+Digit2", "heading level 2"], ["word", "Ctrl+Alt+Digit3", "heading level 3"],
        ["word", "Ctrl+Shift+KeyE", "track changes on or off"], ["log", "Ctrl+KeyF", "find text"],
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
        ["browser", "Ctrl+KeyD", "add a bookmark"], ["browser", "Ctrl+KeyH", "open history"], ["browser", "Ctrl+KeyJ", "open downloads"],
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
        ["ppt", "Ctrl+KeyM", "a new slide like this one"], ["ppt", "Space", "in a slide show, the next slide"],
        ["ppt", "Backspace", "in a slide show, the previous slide"], ["ppt", "Tab", "next object on the slide"],
        // Fleet Call: Gmail and Google Calendar. "A B" = A, then B. "A|B" = A or B.
        ["gmail", "KeyC", "write a new message"], ["gmail", "KeyX", "select a message"],
        ["gmail", "KeyR", "reply"], ["gmail", "Shift+Digit3", "delete the selected messages"],
        ["gmail", "Ctrl+Shift+KeyC", "add the CC field"], ["gmail", "Ctrl+Shift+KeyB", "add the BCC field"],
        ["gmail", "Ctrl+Enter", "send the message"], ["gmail", "KeyG KeyI", "go to the Inbox"],
        ["gmail", "KeyG KeyT", "go to sent messages"], ["gmail", "KeyG KeyD", "go to drafts"],
        ["gmail", "KeyG KeyC", "go to contacts"],
        ["gcal", "KeyT", "go to today"], ["gcal", "KeyA", "agenda view"], ["gcal", "KeyG", "go to a date"],
        ["gcal", "KeyC", "create an event"], ["gcal", "Ctrl+KeyS", "save the event"], ["gcal", "KeyE", "edit the event"],
        ["gcal", "KeyD", "day view"], ["gcal", "KeyW", "week view"], ["gcal", "KeyM", "month view"],
        ["gcal", "KeyP|KeyK", "previous period"], ["gcal", "KeyN|KeyJ", "next period"],
        // v3.107.0 additions. All caught in Brian's capture test (12 December 2026).
        ["word", "Ctrl+Enter", "start a new page"], ["word", "Ctrl+Shift+KeyL", "start a bulleted list"],
        ["browser", "Ctrl+KeyL", "move to the address bar"], ["browser", "Ctrl+KeyF", "find on the page"],
        ["browser", "Ctrl+Shift+KeyB", "show or hide the bookmarks bar"], ["browser", "Ctrl+KeyE", "search from the address bar"],
        ["systems", "Enter", "open the file or folder"], ["systems", "Delete", "move the file to the Recycle Bin"],
        ["systems", "Backspace", "go back to the last folder"],
        ["gdocs", "Ctrl+KeyB", "Docs: bold"], ["gdocs", "Ctrl+KeyI", "Docs: italic"],
        ["gdocs", "Ctrl+Alt+Digit1", "Docs: heading level 1"], ["gdocs", "Ctrl+Alt+Digit2", "Docs: heading level 2"],
        ["gdocs", "Ctrl+Shift+KeyL", "Docs: align left"], ["gdocs", "Ctrl+Shift+KeyE", "Docs: center the text"],
        ["gdocs", "Ctrl+Shift+KeyR", "Docs: align right"], ["gdocs", "Ctrl+Enter", "Docs: start a new page"],
        ["gdocs", "Ctrl+Shift+KeyC", "Docs: count the words"], ["gdocs", "Ctrl+KeyH", "Docs: find and replace"],
        ["gdocs", "Ctrl+Shift+KeyV", "Docs: paste without formatting"],
        ["gdocs", "Ctrl+Shift+Digit4", "Sheets: format as currency"], ["gdocs", "Ctrl+Shift+Digit5", "Sheets: format as a percentage"],
        ["gdocs", "Ctrl+Semicolon", "Sheets: type today's date"], ["gdocs", "Shift+Space", "Sheets: select the row"],
        ["gdocs", "Ctrl+Space", "Sheets: select the column"], ["gdocs", "Ctrl+Home", "Sheets: go to cell A1"],
        ["gdocs", "Ctrl+KeyM", "Slides: add a new slide"], ["gdocs", "Ctrl+KeyD", "Slides: duplicate the slide"],
        // v3.114.0: Zoom's Alt keys reach the game, so they are pressed now (Meeting room).
        ["zoom", "Alt+KeyA", "mute or unmute"], ["zoom", "Alt+KeyV", "turn video on or off"], ["zoom", "Alt+KeyS", "share the screen"],
        ["zoom", "Alt+KeyY", "raise or lower your hand"], ["zoom", "Alt+KeyH", "open the chat"], ["zoom", "Alt+KeyU", "open the participants list"],
        ["zoom", "Alt+KeyR", "start or stop recording"]
    ],

    // Hands off: never pressed. [stop, keys as spoken, action, screen reader or null].
    handsOff: [
        ["word", "Control U", "turn underline on or off"], ["word", "F7", "check the spelling in Word"],
        ["word", "F12", "open Save As in Word"], ["word", "Control Shift N", "apply the normal style in Word"],
        ["word", "Alt, then H, then E", "clear the formatting in Word"], ["word", "Alt, then R, then W", "count the words in Word"],
        ["log", "Insert F", "hear the formatting of the text"], ["log", "Alt Down Arrow", "read the next sentence", "nvda"],
        ["log", "Control Insert Period", "read the next sentence", "narrator"], ["log", "Insert Up Arrow", "read the current line", "jaws"],
        ["log", "Insert Down Arrow", "read everything from here, say all"],
        ["browser", "Alt D", "move to the address bar"], ["browser", "Control T", "open a new tab"],
        ["browser", "Control Tab", "move to the next tab"], ["browser", "Control W", "close the tab"],
        ["browser", "Alt F4", "close the browser"], ["browser", "Alt Left Arrow", "go back a page"],
        ["browser", "Alt Right Arrow", "go forward a page"], ["browser", "Control Shift Delete", "clear the browsing history"],
        ["browser", "Alt F", "open the browser menu"], ["nav", "Insert F6", "list the headings", "jaws"],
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
        ["ppt", "F5", "start the slide show from the first slide"], ["ppt", "Shift F5", "start the slide show from this slide"],
        ["ppt", "Escape", "leave the slide show"], ["ppt", "F6", "switch between panes"],
        ["ppt", "Alt, then H, then I", "add a slide of a different type"], ["ppt", "Insert Tab", "hear the selected object"],
        ["gdocs", "Alt, then G, then F", "Drive: switch to folder view"], ["gdocs", "Alt A", "Drive: open the actions menu"],
        ["gdocs", "Alt N", "Drive: open the create menu"], ["gdocs", "Control Alt Z", "Docs: turn on screen reader support"],
        ["gdocs", "Alt F", "Docs: open the File menu"],
        // v3.107.0 additions: never reach the game, or not tested.
        ["word", "Control K", "insert a link"], ["word", "Shift F7", "open the thesaurus"],
        ["browser", "F5", "reload the page"], ["browser", "Control Shift T", "reopen the tab you just closed"],
        ["browser", "Control N", "open a new window"], ["browser", "Control P", "print the page"],
        ["browser", "Control Plus", "zoom in"], ["browser", "Control Minus", "zoom out"], ["browser", "Control 0", "reset the zoom"],
        ["browser", "F6", "move between the page and the address bar"], ["browser", "Control Shift O", "open the bookmark manager"],
        ["systems", "Windows E", "open File Explorer"], ["systems", "F2", "rename the file"], ["systems", "Alt Up Arrow", "go up one folder"],
        ["systems", "Alt Enter", "open the file's properties"], ["systems", "Windows I", "open Settings"], ["systems", "Windows R", "open the Run box"],
        ["systems", "Windows X", "open the quick link menu"], ["systems", "Control Shift Escape", "open Task Manager"], ["systems", "Windows L", "lock the computer"],
        ["systems", "Insert F12", "hear the time", "nvda"], ["systems", "Insert F12", "hear the time", "jaws"],
        ["systems", "Insert F12, twice quickly", "hear the date", "nvda"], ["systems", "Insert F12, twice quickly", "hear the date", "jaws"],
        ["gdocs", "Control U", "Docs: underline"], ["gdocs", "Control Shift 7", "Docs: start a numbered list"],
        ["gdocs", "Control Shift 8", "Docs: start a bulleted list"], ["gdocs", "Control K", "Docs: insert a link"],
        ["gdocs", "Control Alt M", "Docs: add a comment"], ["gdocs", "Alt Slash", "Docs: search the menus"],
        ["gdocs", "Control Alt X", "Docs: check the spelling and grammar"], ["gdocs", "Control F5", "Slides: start presenting"],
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
            { k: "sel", text: "Fingers", say: "Quietly now. The Captain must never see this. Select the word Fingers.", hint: "Control Right Arrow, then Control Shift Right Arrow.", par: 2 },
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
    endMission: function() { KC.mission.safari.exitToHub(); }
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
    QUALIFY_PASS: 80,
    VOL_RIGHT: 0.05, VOL_MISS: 0.06, VOL_TICK: 0.03, VOL_CHOICE: 0.05,

    NAMES: { Ctrl: "Control", Shift: "Shift", Alt: "Alt", ArrowLeft: "Left Arrow", ArrowRight: "Right Arrow",
        ArrowUp: "Up Arrow", ArrowDown: "Down Arrow", Space: "Spacebar", Backspace: "Backspace", Delete: "Delete",
        Home: "Home", End: "End", Tab: "Tab", Enter: "Enter", Escape: "Escape", Slash: "Slash", Backslash: "Backslash",
        Equal: "Equals", Minus: "Dash", Semicolon: "Semicolon", Quote: "Quote", Comma: "Comma", Period: "Period",
        BracketLeft: "Left Bracket", BracketRight: "Right Bracket", Backquote: "Back tick", PageUp: "Page Up", PageDown: "Page Down",
        Insert: "Insert", ContextMenu: "Applications key" },

    EXAM_CALLS: 30,
    EXAM_PASS: 85,
    REWARD_EXAM: 50,

    /* ---------------- stations ---------------- */
    station: function(id) { return GAME_DATA.safari.stations.find(x => x.id === id) || GAME_DATA.safari.stations[0]; },
    // Topics and rooms of a station, for the platform chosen.
    stationPart: function(id, platform) {
        const st = this.station(id);
        if (!st.platforms) return { topics: st.topics, rooms: st.rooms };
        return st.platforms[platform] || st.platforms.ms;
    },
    recordId: function(cfg) {
        if (cfg.exam) return "D05-SAFARI-EXAM";
        if (cfg.station === "core") return "D05-CORE";
        return "D05-ST-" + cfg.station.toUpperCase();
    },
    // Levels of a station: Field Guide, Call signs, then its practice rooms, numbered.
    levelsFor: function(cfg) {
        const d = GAME_DATA.safari;
        if (cfg.exam) return d.examLevels;
        if (cfg.station === "core") return d.coreLevels;
        const part = this.stationPart(cfg.station, cfg.platform);
        const ids = ["guide", "calls"].concat(part.rooms);
        return ids.map(id => d.levels.find(l => l.id === id)).filter(Boolean).map((L, i) => Object.assign({}, L, { n: i + 1 }));
    },
    // Every topic of every station (for the exam), for one platform.
    allTopics: function(platform) {
        const out = [];
        GAME_DATA.safari.stations.forEach(st => this.stationPart(st.id, platform).topics.forEach(t => { if (out.indexOf(t) === -1) out.push(t); }));
        return out;
    },
    _title: function() { return this.cfg && this.cfg.exam ? "Shortcut Safari" : this.station(this.cfg ? this.cfg.station : "edit").name; },
    _clearKey: function(lv) { const st = this.station(this.cfg.station); return st.platforms && !this.cfg.exam ? `${lv}:${this.cfg.platform}` : lv; },

    /* ---------------- lifecycle ---------------- */
    init: function(cfg) {
        this.stop();
        this.isActive = true;
        this.cfg = Object.assign({ level: "calls", stop: "all", handsOff: "mixed", reader: "nvda", pace: "steady", round: 20,
            station: "edit", platform: "ms", exam: false }, cfg || {});
        // v3.107.0: each Bridge station is its own mission; Snippy's Core is the "core" station;
        // exam is the Shortcut Safari boss, across every station.
        this.cfg.core = !this.cfg.exam && this.cfg.station === "core";
        if (this.cfg.core) { this.cfg.stop = "core"; this.cfg.handsOff = "mixed"; }
        if (this.cfg.exam) { this.cfg.stop = "all"; this.cfg.handsOff = "mixed"; this.cfg.round = this.EXAM_CALLS; }
        if (this.cfg.round !== 10 && !this.cfg.exam) this.cfg.round = "qualify";      // old 20 and 30 call rounds are qualifying rounds now
        // A qualifying round is the whole station, Hands off questions included.
        this.qualify = !this.cfg.exam && this.cfg.round === "qualify";
        if (this.qualify && this.cfg.level === "calls") { this.cfg.stop = this.cfg.core ? "core" : "all"; this.cfg.handsOff = "mixed"; }
        const d = GAME_DATA.safari;
        this.id = this.recordId(this.cfg);
        const levels = this.levelsFor(this.cfg);
        this.level = levels.find(l => l.id === this.cfg.level) || levels[0];
        this.exam = this.cfg.exam ? { phase: -1, pts: 0, total: 0 } : null;
        this.pace = d.paces.find(p => p.id === this.cfg.pace) || d.paces[1];
        this.practice = this.pace.callMs === 0;
        this.calls = 0; this.right = 0; this.firstTry = 0; this.misses = 0;
        this.hoRight = 0; this.hoTotal = 0; this.hints = 0; this.exLog = [];
        this.times = []; this.missMap = {};
        this.done = 0; this.byJunie = 0; this.keys = 0; this.par = 0; this.tasksTotal = 0;
        this.resultLines = null; this.resultIndex = 0;
        this.cur = null;
        this.task = null; this.room = null; this.rs = null; this.queue = []; this.logDeadline = 0; this._exSnap = null;   // v3.207.0: nothing left over from a round that was left halfway
        this.allDone = false;                // v3.155.0: the last task is done, the results come next
        this.startedAt = performance.now();
        this.state = "IDLE";
        if (KC.els && KC.els.statusBar) KC.els.statusBar.textContent = this.cfg.exam ? "Shortcut Safari" : this.station(this.cfg.station).name;
    },

    start: function() {
        if (!this.isActive) return;
        if (KC.input && KC.input.flush) KC.input.flush();
        this._newToken();
        const rec = this._getRecord();
        const first = rec.history.length === 0;
        // Amelia sang her song in the cut scene before the stations opened. She would like an encore.
        const amelia = (this.cfg.core || this.cfg.exam) ? "" : (first || Math.random() < 0.25)
            ? " Amelia: Shall I sing Shortcut Safari again? Junie: No." : "";
        if (this.exam) {
            this._examStart(first);
        } else if (this.level.room) {
            this._roomStart(amelia);
        } else if (this.level.id === "guide") {
            this._guideStart(first, amelia);
        } else if (this.level.id === "calls") {
            this.state = "CALLS";
            this.deck = this._buildDeck();
            if (!this.deck.length) { this._say("No shortcuts for that stop and screen reader. Change the Topic row."); this.exitSoon(); return; }
            const open = this.cfg.core
                ? (first ? "Snippy: Screen reader quiz. I name a command, you choose its keys from three, with Up and Down, then Enter. Never press them here. Slash repeats, Backslash gives the answer, Equals the score." : "Snippy: Quiz. Ready. Snippy is always ready.")
                : first
                ? `Junie: Welcome to the Bridge. I call an action, you press the shortcut or choose its keys. Hold the keys together. Slash repeats, Backslash gives a hint, Equals gives the score.${amelia}`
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
                : `Junie: Full watch. A whole log, four lines.${this.practice ? "" : ` You have ${Math.round(this.pace.logMs / 60000)} minutes.`}${amelia}`;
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

    _finishSoon: function(ms) { this.allDone = true; this._later(() => this._finish("complete"), ms); },

    exitSoon: function() { this._later(() => this.exitToHub(), 2500); },

    exitToHub: function() {
        this.stop();
        if (KC.mission) KC.mission.activeHandler = null;
        if (KC.audio && KC.audio.stopIntro) KC.audio.stopIntro();
        if (KC.audio && KC.audio.stopActiveAudio) KC.audio.stopActiveAudio();
        if (KC.input && KC.input.flush) KC.input.flush();
        if (KC.hub && KC.hub.enterHub) KC.hub.enterHub();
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
        if (e.key === "Escape" && !(this.wantsKey && this.wantsKey(e))) return;   // the ACTIVE_TYPING router (a room may want it)
        if (this.state === "COMPLETE") {
            e.preventDefault();
            if (e.repeat) return;
            if (e.key === "Enter") this.replayFromResults();
            else if (e.key === "ArrowDown") this._reviewResults(1);
            else if (e.key === "ArrowUp") this._reviewResults(-1);
            return;
        }
        if (this.state === "CALLS") { e.preventDefault(); if (!e.repeat) { this.keys++; this._callKey(e); } return; }   // v3.206.0: keys counted, or the run paid nothing
        if (this.state === "GUIDE") { e.preventDefault(); if (!e.repeat) { this.keys++; this._guideKey(e); } return; }
        if (this.state === "ROOM") { this._roomKey(e); return; }
        if (this.state === "ORDERS") { this._orderKey(e); return; }
        e.preventDefault();
    },

    /* ====================================================================
     *  Level 1: Call signs
     * ==================================================================== */
    _stopIds: function() {
        if (this.cfg.exam) return this.allTopics(this.cfg.platform);
        const topics = this.stationPart(this.cfg.station, this.cfg.platform).topics;
        return this.cfg.stop === "all" || topics.indexOf(this.cfg.stop) === -1 ? topics.slice() : [this.cfg.stop];
    },

    _buildDeck: function() {
        const d = GAME_DATA.safari, r = this.cfg.reader, stops = this._stopIds();
        const fits = x => stops.indexOf(x[0]) !== -1 && (!x[3] || x[3] === r);
        const press = d.press.filter(fits).map(x => ({ type: "press", stop: x[0], keys: x[1], action: x[2], id: x[0] + ":" + x[1] }));
        const ho = (this.cfg.handsOff === "off" && this.cfg.stop !== "core") ? [] :
            d.handsOff.filter(fits).map(x => ({ type: "hands", stop: x[0], keys: x[1], action: x[2], id: x[0] + ":" + x[1] }));
        const missed = this._getRecord().missed;
        if (this.qualify || this.exam) return this._dealDeck(press.concat(ho));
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

    // v3.115.0: deal without repeats. A qualifying round is half the list, rounded up: the
    // shortcuts missed last round first, then the ones not dealt last round, so two rounds in
    // a row cover the whole station. The exam deals 30 from every station.
    _dealKey: function() { return `${this.cfg.platform || "ms"}:${this.cfg.reader}`; },
    qualifySize: function(cfg) {
        const d = GAME_DATA.safari, r = cfg.reader;
        const topics = cfg.station === "core" ? ["core"] : this.stationPart(cfg.station, cfg.platform).topics;
        const fits = x => topics.indexOf(x[0]) !== -1 && (!x[3] || x[3] === r);
        return Math.ceil((d.press.filter(fits).length + d.handsOff.filter(fits).length) / 2);
    },
    _dealDeck: function(all) {
        const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
        const n = this.exam ? Math.min(this.EXAM_CALLS, all.length) : Math.ceil(all.length / 2);
        const deal = (this._getRecord().deal || {})[this._dealKey()] || { last: [], missed: [] };
        const pool = shuffle(all.slice());
        const rank = it => this.exam ? 0 : deal.missed.indexOf(it.id) !== -1 ? 0 : deal.last.indexOf(it.id) === -1 ? 1 : 2;
        pool.sort((a, b) => rank(a) - rank(b));
        const pick = shuffle(pool.slice(0, n));
        // Not the same action twice in a row, where it can be helped.
        for (let i = 1; i < pick.length; i++) if (pick[i].action === pick[i - 1].action) { const j = (i + 2) % pick.length; const t = pick[i]; pick[i] = pick[j]; pick[j] = t; }
        return pick;
    },

    _stopName: function(id) { const s = GAME_DATA.safari.stops.find(x => x.id === id); return s ? s.name : ""; },

    _nextCall: function() {
        if (this.state !== "CALLS") return;
        if (this.calls >= this.deck.length) {
            if (this.exam) { this.cur = null; this._examNext(); return; }
            this._finish("complete"); return;
        }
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
        this._labelCue(it);
        this._say(text);
        this.cur.askedAt = performance.now();
        if (!this.practice) this.cur.clockAt = performance.now() + this._estMs(text) + (it.type === "hands" ? this.pace.callMs * 2 : this.pace.callMs);
        this._render();
    },

    _choices: function(it) {
        const d = GAME_DATA.safari, r = this.cfg.reader;
        // v3.218.0: never a second right answer (Alt D and Control L both reach the address bar).
        const fit = x => x[1] !== it.keys && x[2] !== it.action && (!x[3] || x[3] === r);
        // Wrong answers from the same stop first, so they sound alike.
        const near = d.handsOff.filter(x => fit(x) && x[0] === it.stop).map(x => x[1])
            .concat(d.press.filter(x => fit(x) && x[0] === it.stop).map(x => this.speakKeys(x[1])));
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
            // v3.115.0: a hint counts as a miss.
            if (!c.hinted) { c.hinted = true; this.hints = (this.hints || 0) + 1; if (!c.misses) { c.misses = 1; this.missMap[c.it.id] = (this.missMap[c.it.id] || 0) + 1; } }
            this._say(c.it.type === "press" ? `The keys are ${this.speakKeys(c.it.keys)}.` : `It is ${c.it.keys}.`);
            return;
        }
        if (c.it.type === "hands") {
            const n = c.choices.length;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                c.choice = c.choice === -1 ? (e.key === "ArrowDown" ? 0 : n - 1) : (c.choice + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
                this._choiceTone(c.choice);
                this._say(`${c.choices[c.choice]}, ${c.choice + 1} of ${n}.`);
                this._render();
            } else if (e.key === "Enter") {
                if (c.choice === -1) { this._say("Use Up and Down to hear the answers first."); return; }
                if (c.choices[c.choice] === c.it.keys) { this.hoRight++; this._right(this._handsRight(c.it)); }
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

    // v3.219.0: every line in a list comes once before any comes again, never the same twice in a row.
    _vary: function(name, list) {
        const v = this._varied = this._varied || {}, b = v[name] = v[name] || { bag: [], last: "" };
        if (!b.bag.length) b.bag = list.slice();
        const pool = b.bag.filter(x => x !== b.last), from = pool.length ? pool : b.bag;
        b.last = from[Math.floor(Math.random() * from.length)];
        b.bag.splice(b.bag.indexOf(b.last), 1);
        return b.last;
    },
    // A right Hands off answer: "Correct. Alt F4. Never press it here."
    _handsRight: function(it) {
        return `${this._vary("hands", ["Right.", "Correct.", "Exactly.", "That's the one.", "You've got it."])} ${it.keys}.${this.cfg.core ? "" : " Never press it here."}`;
    },

    _praise: function() {
        return this._vary("praise", ["Copy that.", "Done.", "Got it.", "Logged.", "Nice.", "You've got it.", "Just like that.", "Exactly.", "Perfect.", "Correct.", "Textbook.", "That's the one."]);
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
        if (this.exam && this.right % 6 === 0) this._animal(true);   // the corrupted Archive stirs
        else if (!this.exam && this.right % 6 === 0 && KC.part2.trapped()) this._mend();   // v3.206.0: one more animal mended
        this.cur = null;
        this._say(text);
        this._later(() => this._nextCall(), this._after(text, 700 + Math.min(1500, 45 * text.length)));
    },

    _wrongFinal: function(text) {
        const c = this.cur;
        this.misses++;
        this.missMap[c.it.id] = (this.missMap[c.it.id] || 0) + 1;
        this._tone(196, 0, 0.12, this.VOL_MISS);
        this.cur = null;
        this._say(text);
        this._later(() => this._nextCall(), this._after(text, 900 + 45 * text.length));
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
                this._later(() => this._nextCall(), this._after(t, 900 + 45 * t.length));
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
        word: "Try it for real in a Word document.",
        ppt: "Try it for real in a PowerPoint deck.",
        gdocs: "Try it for real in Google Docs, Sheets or Slides, in your browser.",
        gmail: "Try it for real in Gmail, in your browser, with keyboard shortcuts turned on in Gmail's settings.",
        gcal: "Try it for real in Google Calendar, in your browser.",
        zoom: "Try it for real in your next Zoom meeting.",
        browser: "Try it for real in Chrome, Edge or Firefox.",
        core: "Try it for real later, outside the game, in any window."
    },

    // "Gmail: write a new message" -> { app: "Gmail", what: "write a new message" }
    _split: function(action) {
        const m = /^([^:]+): (.*)$/.exec(action);
        return m ? { app: m[1], what: m[2] } : { app: "", what: action };
    },
    _place: function(it) { const s = this._split(it.action); return `${this._stopSay(it.stop)}${s.app ? `, in ${s.app}` : ""}`; },
    // v3.117.0: every call opens the same way: the label (Press it or Hands off), then the
    // area (the program, or Any program), then the task.
    _cap: function(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; },
    _label: function(it) { return it.type === "press" ? "Press it" : "Hands off"; },
    _area: function(it) {
        if (it.stop === "core") { const r = GAME_DATA.safari.readers.find(x => x.id === this.cfg.reader); return r ? r.name : "Screen reader"; }
        if (it.stop === "log") return "Any program";
        const s = this._split(it.action);
        if (it.stop === "gdocs" && s.app) return `Google ${s.app}`;
        return this._stopSay(it.stop);
    },
    // v3.219.0 (Brian): the program is said only when a round mixes programs: always in the
    // exam, and in a round whose items belong to more than one.
    _mixed: function() {
        if (this.exam) return true;
        const list = (this.state === "GUIDE" ? this.gItems : this.deck) || [];
        return list.some(x => this._area(x) !== this._area(list[0]));
    },
    _areaSay: function(it) { return this._mixed() ? `${this._area(it)}. ` : ""; },
    // "Windows, batch 1 of 6"; just "Batch 1 of 6" at a station with one topic.
    _batchSay: function(stop, b, n) {
        const one = this.stationPart(this.cfg.station, this.cfg.platform).topics.length === 1;
        return `${one ? "Batch" : this._stopSay(stop) + ", batch"} ${b} of ${n}`;
    },
    // A sound to go with each label, to come later: put a file name here, such as "audio/sfx_press.mp3".
    LABEL_SOUNDS: { press: "", hands: "" },
    _labelCue: function(it) {
        const f = this.LABEL_SOUNDS[it.type === "press" ? "press" : "hands"];
        if (!f) return;
        try { const a = new Audio(f); a.volume = 0.6; a.play().catch(() => {}); } catch (e) { }
    },
    _callText: function(it) { return `Press it. ${this._areaSay(it)}${this._cap(this._split(it.action).what)}.`; },
    _handsText: function(it) {
        return `Hands off. ${this._areaSay(it)}Which keys ${this._split(it.action).what}? Up and Down hear the answers, Enter chooses.`;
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
        if (!pick) { this._say("No shortcuts for that stop and screen reader. Change the Topic row."); this.exitSoon(); return; }
        this.g = pick;
        this.gItems = this.guideBatches(pick.stop)[pick.b];
        this.gPhase = "teach";
        this.gIdx = 0;
        this.gQueue = [];
        this.gAsked = 0;
        this.state = "GUIDE";
        const where = `${this._batchSay(pick.stop, pick.b + 1, pick.n)}${pick.fresh ? "" : ", for review"}. ${this.gItems.length} ${this.cfg.core ? "commands" : "shortcuts"}.`;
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
                text = `Press it. ${this._areaSay(it)}${this._cap(this._split(it.action).what)}: ${this.speakKeys(it.keys)}. Press it now.`;
            } else {
                const s = this._split(it.action);
                text = this.cfg.core ? `Hands off. ${this._areaSay(it)}To ${s.what}: ${it.keys}. Press Enter to go on.` : `Hands off. ${this._areaSay(it)}${this._voiced() ? `Which keys ${s.what}?` : `To ${s.what},`} ${it.keys}. Never press it here. ${this.TRY[it.stop] || ""} Press Enter to go on.`;
            }
            this.cur.text = text;
            this._labelCue(it);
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
        this._labelCue(it);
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
                this._choiceTone(c.choice);
                this._say(`${c.choices[c.choice]}, ${c.choice + 1} of ${n}.`);
                this._render();
            } else if (e.key === "Enter") {
                if (c.choice === -1) { this._say("Use Up and Down to hear the answers first."); return; }
                this.cur = null;
                if (c.choices[c.choice] === c.it.keys && !c.hinted) {
                    this.hoRight++; this.right++; this.firstTry++;
                    this._chime();
                    const ok = this._handsRight(c.it);
                    this._say(ok);
                    this._later(() => this._guideNext(), this._after(ok, 1600));
                } else {
                    this.misses++;
                    this.missMap[c.it.id] = (this.missMap[c.it.id] || 0) + 1;
                    this.gQueue.push(c.it);
                    const t = c.choices[c.choice] === c.it.keys ? `Right, with a hint. It is ${c.it.keys}. It comes back later.` : `Not quite. It is ${c.it.keys}. It comes back later.`;
                    this._tone(196, 0, 0.12, this.VOL_MISS);
                    this._say(t);
                    this._later(() => this._guideNext(), this._after(t, 900 + 45 * t.length));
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
            if (c.teach) { this.gIdx++; const ok = this._praise(); this._say(ok); this._later(() => this._guideNext(), this._after(ok, 900)); return; }
            let said = "That's it. It comes back later.";
            if (c.misses === 0 && !c.hinted) { this.right++; this.firstTry++; said = this._praise(); }
            else this.gQueue.push(c.it);
            this._say(said);
            this._later(() => this._guideNext(), this._after(said, 1200));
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

    // v3.219.0: moving through the Hands off answers, one pitch for each place in the list.
    _choiceTone: function(i) { this._tone([294, 370, 466][i] || 466, 0, 0.09, this.VOL_CHOICE); },

    _chime: function() { this._tone(660, 0, 0.08, this.VOL_RIGHT); this._tone(880, 0.08, 0.1, this.VOL_RIGHT); },

    // After a finished batch: save it; true when every stop is now learned.
    _guideSave: function(rec) {
        const g = Object.assign({}, rec.guide);
        const k = this._guideKeyOf(this.g.stop);
        if (this.g.fresh) g[k] = Math.max(g[k] || 0, this.g.b + 1);
        return g;
    },

    guideAllDone: function(g, cfg) {
        const ids = this.stationPart(cfg.station, cfg.platform).topics;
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
        // Since v3.107.0 the chair sign is the last order of the Shortcut Safari exam, not of Full watch.
        return [{ name: log.name, text: log.text, tasks: log.tasks, multi: true }];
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
        if (!this.practice && (this.level.id === "orders" || this.exam)) this.task.clockAt = performance.now() + this._estMs(text) + this.pace.orderMs;
        this._render();
        this._checkSoon();
    },

    _docDone: function() {
        this.task = null;
        this.qIndex++;
        if (this.doc && this.doc.chair) {
            this._examTally();
            this._say("Junie: DO SIT. It says so now, and I laminated it myself. The chair is yours, Cadet. Mind the lamination.");
            this._finishSoon(5500);
            return;
        }
        if (this.qIndex >= this.queue.length) {
            if (this.exam) { this._examTally(); this._later(() => this._examNext(), 1200); return; }
            this._finishSoon(1200); return;
        }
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
                    if (!this.doc.multi) { this._say("Find works in the log, on Level 4, Full watch."); return; }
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
     *  The Shortcut Safari exam (v3.107.0): the second Bridge boss.
     *  The Earth Archive is corrupted and Commander Keyboard is trapped in
     *  it. Part 1: calls from every station. Part 2: one Captain's order.
     *  Part 3: a short job in each practice room. Part 4: the chair sign.
     *  Pass: 85 percent of everything right, first time and without help.
     *  Each part restores a wing of the Archive, with its animal.
     * ==================================================================== */
    ANIMALS: ["level_1/sfx_animal_cat", "level_1/sfx_animal_cow", "level_1/sfx_animal_dog", "level_1/sfx_animal_owl",
        "level_1/sfx_animal_hen", "level_1/sfx_animal_pig", "level_2/sfx_animal_frog", "level_2/sfx_animal_goat",
        "level_2/sfx_animal_duck", "level_2/sfx_animal_wolf", "level_2/sfx_animal_seal", "level_3/sfx_animal_horse",
        "level_3/sfx_animal_goose", "level_3/sfx_animal_eagle"],
    WINGS: ["the Mammal Wing", "the Bird Aviary", "the Farmyard", "the Night Gallery"],

    // An Earth Archive animal, quietly; glitch makes it slow and low, as if still corrupted.
    _animal: function(glitch, which) {
        try {
            const a = new Audio(`audio/mg_archive/${which || this.ANIMALS[Math.floor(Math.random() * this.ANIMALS.length)]}.mp3`);
            a.volume = glitch ? 0.18 : 0.3;
            if (glitch) { a.playbackRate = 0.6; a.preservesPitch = false; }
            a.play().catch(() => {});
        } catch (err) { /* no audio */ }
    },

    // v3.206.0 (Brian): the Armada mixed the animals up. The wrong sound first, slow and
    // low, then the animal's own. Returns { name, wrong } for the words about it.
    MEND_GAP_MS: 1500,
    _mend: function() {
        const list = this.ANIMALS, i = Math.floor(Math.random() * list.length);
        const j = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
        const name = f => f.split("sfx_animal_")[1];
        this._animal(true, list[j]);
        this._later(() => this._animal(false, list[i]), this.MEND_GAP_MS);
        return { name: name(list[i]), wrong: name(list[j]) };
    },
    // While he is trapped, a cleared level or a finished batch mends one animal.
    _mendLine: function() {
        const m = this._mend();
        return `In the Earth Archive, the ${m.name} sounded like ${/^[aeiou]/.test(m.wrong) ? "an" : "a"} ${m.wrong}. You put its own sound back.`;
    },

    _examStart: function(first) {
        const open = first
            ? "Junie: Shortcut Safari. The Earth Archive is corrupted, and Commander Keyboard is trapped inside it. Amelia's song is the way in. Every shortcut you know mends a piece of it. First, calls from every station; then one of the Captain's orders; then a short job in each practice room; and last, the sign on the Captain's Chair. You pass with 85 percent. Slash repeats, Backslash gives a hint, but a hint costs you the point."
            : "Junie: Shortcut Safari. The Archive is still corrupted. Calls first.";
        this._say(open);
        this._animal(true);
        this.exam.phase = -1;
        this._later(() => this._examNext(), this._estMs(open));
    },

    // Move to the next part of the exam.
    _examNext: function() {
        const ex = this.exam;
        if (!ex || !this.isActive) return;
        const was = ex.phase;
        if (was === 0) { ex.pts += this.firstTry; ex.total += this.calls; this._examCallsLog(); }
        ex.phase++;
        const wingName = this.WINGS[was % this.WINGS.length] || "";
        const mended = was >= 0 && ex.phase < 4 ? this._mend() : null;
        const wing = mended ? `${wingName.charAt(0).toUpperCase()}${wingName.slice(1)} is restored. The ${mended.name} has stopped sounding like ${/^[aeiou]/.test(mended.wrong) ? "an" : "a"} ${mended.wrong}. ` : "";
        const say = (t, fn) => { this._say(t); this._later(fn, this._estMs(t)); };
        if (ex.phase === 0) {
            this.state = "CALLS";
            this.deck = this._buildDeck();
            this._nextCall();
        } else if (ex.phase === 1) {
            this.state = "ORDERS"; this.clip = "";
            const d = GAME_DATA.safari, o = d.orders[Math.floor(Math.random() * d.orders.length)];
            this.queue = [{ name: "", text: o.line, tasks: o.tasks, multi: false }];
            this.qIndex = 0;
            this._exSnap = { d: this.done, j: this.byJunie };
            say(`${wing}Junie: Part 2. One of the Captain's orders, in an edit box.`, () => this._startDoc());
        } else if (ex.phase === 2) {
            const rooms = this.stationRoomsAll();
            this.exRooms = rooms.slice();
            say(`${wing}Junie: Part 3. A short job in each practice room: ${rooms.map(r => GAME_DATA.safari.rooms[r].name).join(", ")}.`, () => this._examRoom());
        } else if (ex.phase === 3) {
            this.state = "ORDERS"; this.clip = "";
            const c = GAME_DATA.safari.chairSign;
            this.queue = [{ name: c.name, text: c.text, tasks: c.tasks, multi: true, chair: true }];
            this.qIndex = 0;
            this._exSnap = { d: this.done, j: this.byJunie };
            say(`${wing}Junie: Last part. The sign on the Captain's Chair.`, () => this._startDoc());
        }
    },

    // Points for the edit box parts: orders done by you count, Junie's don't.
    _examTally: function() {
        if (!this.exam || !this._exSnap) return;
        const d = this.done - this._exSnap.d, j = this.byJunie - this._exSnap.j;
        this.exam.pts += d; this.exam.total += d + j;
        for (let i = 0; i < d + j; i++) this.exLog.push({ st: "edit", ok: i < d });
        this._exSnap = null;
    },

    // v3.115.0: which station each exam point came from, so a failed exam can name the weakest.
    _stationOfTopic: function(t) { const st = GAME_DATA.safari.stations.find(x => this.stationPart(x.id, this.cfg.platform).topics.indexOf(t) !== -1); return st ? st.id : "edit"; },
    _stationOfRoom: function(rid) {
        const st = GAME_DATA.safari.stations.find(x => this.stationPart(x.id, this.cfg.platform).rooms.some(l => { const L = GAME_DATA.safari.levels.find(y => y.id === l); return L && L.room === rid; }));
        return st ? st.id : "edit";
    },
    _examCallsLog: function() {
        this.deck.slice(0, this.calls).forEach(it => this.exLog.push({ st: this._stationOfTopic(it.stop), ok: !this.missMap[it.id] }));
    },
    _examWeakest: function() {
        const by = {};
        this.exLog.forEach(x => { by[x.st] = by[x.st] || { r: 0, t: 0 }; by[x.st].t++; if (x.ok) by[x.st].r++; });
        return Object.keys(by).map(id => ({ id: id, r: by[id].r, t: by[id].t, p: by[id].r / by[id].t }))
            .filter(x => x.p < this.EXAM_PASS / 100).sort((a, b) => a.p - b.p).slice(0, 3);
    },

    // Practice rooms for the exam: every station's rooms for the platform.
    stationRoomsAll: function() {
        const out = [];
        GAME_DATA.safari.stations.forEach(st => this.stationPart(st.id, this.cfg.platform).rooms.forEach(r => {
            const L = GAME_DATA.safari.levels.find(l => l.id === r);
            if (L && L.room && GAME_DATA.safari.rooms[L.room] && GAME_DATA.safari.rooms[L.room].exam) out.push(L.room);
        }));
        return out;
    },

    _examRoom: function() {
        if (!this.exam || !this.isActive) return;
        const id = this.exRooms.shift();
        if (!id) { this._roomForm(false); this._examNext(); return; }
        const R = GAME_DATA.safari.rooms[id];
        this._roomStart("", id, R.exam, `Junie: ${R.name}. ${R.examIntro || ""}`);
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
        let guide = null, batchBonus = 0, deal = null;
        if (this.exam) {
            const ex = this.exam;
            if (ex.phase === 0) { ex.pts += this.firstTry; ex.total += this.calls; ex.phase = 0.5; this._examCallsLog(); }
            this._examTally();
            if (this.state === "ROOM" || this.rTasks) { /* rooms are counted as they go */ }
            acc = ex.total ? Math.floor(ex.pts / ex.total * 100) : 0;
            clear = why === "complete" && acc >= this.EXAM_PASS;
            lines.push(`${why === "complete" ? "Shortcut Safari complete." : "You ended the exam."} ${ex.pts} of ${ex.total} right, first time and without help: ${acc} percent. The pass mark is ${this.EXAM_PASS}.`);
            lines.push(`Calls: ${this.firstTry} of ${this.calls} right first time.${this.hoTotal ? ` Hands off questions: ${this.hoRight} of ${this.hoTotal}.` : ""} Hints: ${this.hints || 0}.`);
            lines.push(`Time: ${mins} ${Number(mins) === 1 ? "minute" : "minutes"}.`);
            const weak = clear ? [] : this._examWeakest();
            if (weak.length) lines.push(`Weakest stations: ${weak.map(w => `${this.station(w.id).name}, ${w.r} of ${w.t}`).join("; ")}. Go back to their Call signs, and their practice rooms.`);
            verdict = clear
                ? "The Earth Archive is restored, every animal has its own sound back, and Commander Keyboard is free."
                : (why === "complete" ? `Junie: Not yet. The Archive is still corrupted, and Commander Keyboard is still inside. ${weak.length ? `Practise at ${weak.map(w => this.station(w.id).name).join(" and ")}` : "Practise at the stations"}, then try again.` : "Junie: The Archive will wait. Commander Keyboard says he is fine. He is not fine.");
        } else if (this.level.room) {
            const total = this.rTasks.length;
            acc = Math.floor(this.done / total * 100);
            clear = why === "complete" && this.hints === 0;
            lines.push(`${why === "complete" ? `${this.room.name} complete.` : "You ended the round."} ${this.done} of ${total} jobs done.`);
            lines.push(`Hints: ${this.hints}. Keys pressed: ${this.keys}. Time: ${mins} ${Number(mins) === 1 ? "minute" : "minutes"}.`);
            verdict = clear ? "Junie: No hints. The Captain will think he did it himself." : (why === "complete" ? "Junie: Done. Clear the room with no hints for the bonus." : "Junie: The desk will wait. The Captain's inbox will not shrink by itself.");
        } else if (lv === "guide") {
            const g = this.g, done = why === "complete";
            acc = this.calls ? Math.floor(this.firstTry / this.calls * 100) : 0;
            guide = done ? this._guideSave(rec) : rec.guide;
            if (done && g.fresh) batchBonus = this.REWARD_BATCH;
            clear = done && this.guideAllDone(guide, this.cfg);
            lines.push(done ? `Batch complete. ${this._batchSay(g.stop, g.b + 1, g.n)}, ${this.gItems.length} ${this.cfg.core ? "commands" : "shortcuts"}.`
                : `You ended the batch. ${this._batchSay(g.stop, g.b + 1, g.n)} is not saved yet; it comes back next time.`);
            lines.push(this.calls ? `Quiz: ${this.right} right without help, ${this.misses} ${this.misses === 1 ? "miss" : "misses"}.` : "The quiz did not start.");
            const nx = done ? (() => { const nextG = guide; const stops = this._stopIds();
                for (let i = 0; i < stops.length; i++) { const n = this.guideBatches(stops[i]).length; const d0 = nextG[this._guideKeyOf(stops[i])] || 0; if (n && d0 < n) return `Next time: ${this._batchSay(stops[i], d0 + 1, n)}.`; }
                return "Every batch here is learned. Next time is review, or try Level 2, Call signs."; })() : "";
            if (nx) lines.push(nx);
            verdict = done ? (g.fresh ? (this.cfg.core ? "Snippy: Stored in my core. Snippy never forgets. Snippy sometimes misplaces." : "Junie: Logged in the field guide. Laminated, obviously.") : "Junie: Good review. Still sharp.") : "Junie: The guide waits for you.";
        } else if (lv === "calls") {
            const asked = Math.max(1, this.calls);
            acc = Math.floor(this.firstTry / asked * 100);
            clear = why === "complete" && this.qualify && !this.practice && acc >= this.QUALIFY_PASS;
            if (this.qualify && why === "complete") deal = { last: this.deck.map(x => x.id), missed: this.deck.filter(x => this.missMap[x.id]).map(x => x.id) };
            const avg = this.times.length ? this.times.reduce((a, b) => a + b, 0) / this.times.length : 0;
            lines.push(`${why === "complete" ? "Round complete." : "You ended the round."} ${this.right} of ${this.calls} ${this.cfg.core ? "questions" : "calls"} right, ${this.firstTry} first time.`);
            lines.push(`Accuracy: ${acc} percent. ${this.misses} ${this.misses === 1 ? "miss" : "misses"}${this.hints ? `, ${this.hints} ${this.hints === 1 ? "hint" : "hints"}` : ""}.${this.qualify ? ` A qualifying round, pass mark ${this.QUALIFY_PASS} percent.` : " A practice round."}`);
            lines.push(this.times.length ? `Average time to the right keys: ${avg.toFixed(1)} seconds.` : "No calls timed.");
            if (this.hoTotal) lines.push(`Hands off questions: ${this.hoRight} of ${this.hoTotal} right.`);
            verdict = clear ? "Junie: Qualified. This station counts toward Shortcut Safari. I may laminate your score."
                : !this.qualify ? "Junie: Good practice. A practice round doesn't count toward Shortcut Safari; a qualifying round does."
                : this.practice ? `Junie: Good practice. To qualify, score ${this.QUALIFY_PASS} percent on Steady or Sharp.`
                : `Junie: Not yet. A qualifying round needs ${this.QUALIFY_PASS} percent, and a hint counts as a miss. The ones you missed come first next time.`;
        } else {
            const total = this.tasksTotal;
            acc = total ? Math.floor(this.done / total * 100) : 0;
            clear = why === "complete" && !this.practice && this.byJunie === 0;
            const whyText = { complete: lv === "watch" ? "Watch complete." : "Orders complete.", ended: "You ended the round.", time: "Time is up for the watch." }[why] || "Round over.";
            lines.push(`${whyText} ${this.done} of ${total} orders done by you, ${this.byJunie} by Junie.`);
            lines.push(`Keys pressed: ${this.keys}. Junie's par: ${this.par}.${this.keys <= this.par ? " Under par. Show-off." : ""}`);
            lines.push(`Time: ${mins} ${Number(mins) === 1 ? "minute" : "minutes"}.`);
            verdict = clear ? (lv === "watch" ? "Junie: A whole watch, and every order done by you. I have nothing to correct. It feels strange." : "Junie: The Captain's orders are fixed. He will take the credit.")
                : (this.practice ? "Junie: Good practice. Try Steady when you are ready." : "Junie: Clear the level by doing every order yourself, on Steady or Sharp.");
        }
        const missed = rec.missed;
        Object.keys(this.missMap).forEach(k => { if (k.indexOf("order:") !== 0) missed[k] = (missed[k] || 0) + this.missMap[k]; });
        const top = Object.keys(this.missMap).filter(k => k.indexOf("order:") !== 0).sort((a, b) => this.missMap[b] - this.missMap[a]).slice(0, 3);
        if (lv === "calls" || lv === "guide") lines.push(`Missed most: ${top.length ? top.map(k => { const it = (lv === "guide" ? this.gItems : this.deck).find(x => x.id === k); return it ? `${it.action}, ${it.type === "press" ? this.speakKeys(it.keys) : it.keys}` : k; }).join("; ") : "none"}.`);
        lines.push(verdict);
        if (prev && prev.level === lv && lv !== "guide" && !this.level.room && !this.exam) {
            const da = acc - (prev.acc || 0);
            lines.push(`Since your last round on this level: ${da === 0 ? "the same" : `${da > 0 ? "up" : "down"} ${Math.abs(da)} percent`}.`);
        } else lines.push("Round saved. Open History on the setup screen to hear your rounds.");
        const firstClear = clear && !rec.cleared[this._clearKey(lv)];
        // v3.120.0: one payout rule (KC.economy). Ending a round yourself pays nothing.
        const pay = KC.economy.pay({
            id: this.id, name: this.exam ? "Shortcut Safari exam" : `Bridge station: ${this._title()}`, level: lv,
            keySet: this.cfg.platform, keys: this.keys, accuracy: acc, wpm: null,
            // v3.206.0: anything right pays; a run with nothing right does not.
            errors: this.right || this.done || (this.exam && this.exam.pts) ? Math.min(this.misses, Math.max(0, this.keys - 1)) : this.keys,
            durationMs: this.startedAt ? performance.now() - this.startedAt : undefined,
            result: why === "complete" ? (clear ? (this.exam ? "passed" : "cleared") : "finished") : "left",
            firstClear: firstClear
        });
        const blocks = pay.blocks;
        lines.push(pay.line);
        // v3.206.0 (Brian): one more piece of the Archive mended; after he is free, just the animal.
        if (clear || batchBonus) {
            if (this.exam || !KC.part2.trapped()) this._later(() => this._animal(false), 400);
            else lines.push(this._mendLine());
        }
        lines.push(KC.RESULTS_EXIT_LINE);
        this._record({ date: new Date().toISOString(), level: lv, stop: this.cfg.stop, pace: this.pace.id,
            right: this.exam ? this.exam.pts : lv === "calls" || lv === "guide" ? this.right : this.done,
            total: this.exam ? this.exam.total : lv === "calls" || lv === "guide" ? this.calls : this.tasksTotal, platform: this.cfg.platform,
            acc: acc, keys: this.keys, par: this.par, clear: clear, hints: this.level.room ? this.hints : undefined,
            gStop: lv === "guide" ? this.g.stop : undefined, gBatch: lv === "guide" ? this.g.b + 1 : undefined, gDone: lv === "guide" ? why === "complete" : undefined, qualify: lv === "calls" ? !!this.qualify : undefined }, clear, missed, guide, deal);
        this.resultLines = this.cfg.core ? lines.map(l => l.replace(/Junie:/g, "Snippy:")) : lines;
        this.resultIndex = 0;
        const summary = `${this._voiced() ? `${verdict} ${lines[0]}` : `${lines[0]} ${verdict}`} Press Enter to return to the mission setup, Escape to return to the deck hub, or Down Arrow to review the report.`;
        this._renderResults();
        const report = () => {
            if (this.dictationId !== tok) return;
            if (this.exam && clear) KC.hub.showVictory("shortcut_safari");   // v3.206.0
            if (KC.input && KC.input.forgetTyped) KC.input.forgetTyped("Mission report");   // v3.148.0
            this.state = "COMPLETE";
            this._renderResults();
            this._say(summary);
        };
        this._later(() => {
            if (this.dictationId !== tok) return;
            if (!(this.exam && clear)) { report(); return; }
            // v3.206.0 (Brian): the first pass plays Commander Keyboard's rescue, then the report.
            KC.part2.rescue(() => { KC.state.status = "ACTIVE_TYPING"; report(); });
        }, this.exam && clear ? 2500 : 600);
    },

    _renderResults: function() {
        if (!KC.els || !KC.els.displayText || !this.resultLines) return;
        const body = this.resultLines.map((l, i) => (i === this.resultIndex ? "> " : "  ") + l).join("\n");
        KC.els.displayText.textContent = `${this._title().toUpperCase()} — RESULTS\n\n${body}\n\n[Up/Down: Review Report]`;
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
            rounds: typeof rec.rounds === "number" ? rec.rounds : 0,
            deal: (rec.deal && typeof rec.deal === "object") ? rec.deal : {}
        };
    },

    // mission_records["D05-SAFARI"] = { history (last 50), cleared {level}, missed {stop:keys: count},
    //   guide {"stop:reader": batches done}, rounds }.
    _record: function(entry, clear, missed, guide, deal) {
        const p = KC.state && KC.state.profile;
        if (!p) return;
        p.mission_records = p.mission_records || {};
        const rec = this._getRecord();
        const cleared = Object.assign({}, rec.cleared);
        if (clear) cleared[this._clearKey(this.level.id)] = true;
        const deals = Object.assign({}, rec.deal);
        if (deal) deals[this._dealKey()] = deal;
        // v3.206.0: merged, so the call with Commander Keyboard (talked) stays in the record.
        p.mission_records[this.id] = Object.assign({}, p.mission_records[this.id], { history: rec.history.concat([entry]).slice(-this.RECENT_MAX), cleared: cleared, missed: missed, guide: guide || rec.guide, rounds: rec.rounds + 1, deal: deals });
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
    },

    /* ---------------- screen ---------------- */
    _render: function() {
        if (!KC.els || !KC.els.displayText) return;
        const head = this.exam ? `SHORTCUT SAFARI — PART ${Math.max(0, Math.floor(this.exam.phase)) + 1} OF 4`
            : `${this._title().toUpperCase()} — LEVEL ${this.level.n}: ${this.level.name.toUpperCase()}${this.practice && this.level.id !== "guide" ? " (PRACTICE)" : ""}`;
        if (this.state === "CALLS" && this.cur) {
            const it = this.cur.it;
            const what = this._split(it.action).what;
            let body = `${this._label(it).toUpperCase()}\n${this._mixed() ? this._area(it).toUpperCase() + "\n" : ""}\n${it.type === "press" ? what.toUpperCase() : "WHICH KEYS " + what.toUpperCase() + "?"}`;
            if (it.type === "hands") body += "\n\n" + this.cur.choices.map((c, i) => (i === this.cur.choice ? "> " : "  ") + c).join("\n");
            KC.els.displayText.textContent = `${head}\n\nCall ${this.calls} of ${this.deck.length}   Right: ${this.right}   Misses: ${this.misses}\n\n${body}\n\n[Press the shortcut | Slash: repeat | Backslash: hint | Equals: score | Escape: back to the setup]`;
        } else if (this.state === "ROOM" && this.rs) {
            KC.els.displayText.textContent = `${head}${this.exam ? ": " + this.room.name.toUpperCase() : ""}\n\n${this.task ? "JOB: " + this.task.t.say : ""}\n\n${this.room.render(this.rs)}\n\n[Program keys | Slash: repeat | Backslash: hint | Equals: status | Escape: back to the setup]`;
        } else if (this.state === "GUIDE" && this.cur) {
            const it = this.cur.it, sp = this._split(it.action);
            const top = this.gPhase === "teach" ? `LEARNING ${this.gIdx + 1} OF ${this.gItems.length}` : `QUIZ: ${this.gQueue.length + 1} TO GO   Right: ${this.right}   Misses: ${this.misses}`;
            let body = `${this._label(it).toUpperCase()}\n${this._mixed() ? this._area(it).toUpperCase() + "\n" : ""}\n${sp.what.toUpperCase()}`;
            if (this.cur.teach) body += `\n\nKEYS: ${it.type === "press" ? this.speakKeys(it.keys).toUpperCase() : it.keys.toUpperCase() + " (HANDS OFF: NEVER PRESS IT HERE)"}`;
            if (it.type === "hands" && this.cur.choices) body += "\n\n" + this.cur.choices.map((c, i) => (i === this.cur.choice ? "> " : "  ") + c).join("\n");
            KC.els.displayText.textContent = `${head}\n\n${this._stopName(this.g.stop).toUpperCase()}, BATCH ${this.g.b + 1} OF ${this.g.n}\n${top}\n\n${body}\n\n[Press the keys | Slash: repeat | Backslash: keys | Equals: progress | Escape: back to the setup]`;
        } else if (this.state === "ORDERS" && this.task) {
            KC.els.displayText.textContent = `${head}\n\n${this.doc.name ? this.doc.name.toUpperCase() + "\n\n" : ""}${this.task.t.say}\n\n[Edit the box below | Slash: repeat | Backslash: hint | Equals: status | Escape: back to the setup]`;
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
    // mission_safari_voice.js replaces these for a station with recorded lines.
    _voiced: function() { return false; },
    _after: function(text, ms) { return ms; },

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
 *  One screen for every Bridge station and for the Shortcut Safari exam.
 *  sfMode is a station id (edit, office, comms, web, core, windows) or
 *  "exam". Rows depend on the mode (Platform only for Office and Comms,
 *  Topic only where a station has more than one). Saved per mode in
 *  profile.settings: safari_st_<station>, safari_core, safari_exam.
 * ========================================================================= */
Object.assign(KC.hub, {
    sfIndex: 0,
    sfRows: ["howto", "start"],
    sfMode: "edit",
    sfIntroId: "D05-ST-EDIT",
    sfPage: null,
    sfPageIndex: 0,

    sfExam: function() { return this.sfMode === "exam"; },
    sfCore: function() { return this.sfMode === "core"; },
    sfStation: function() { return KC.mission.safari.station(this.sfExam() ? "edit" : this.sfMode); },
    sfTitle: function() { return this.sfExam() ? "Shortcut Safari" : this.sfStation().name; },
    sfCfg: function() { const s = this.sfSettings(); return Object.assign({}, s, { station: this.sfExam() ? "edit" : this.sfMode, exam: this.sfExam() }); },
    sfLevels: function() { return KC.mission.safari.levelsFor(this.sfCfg()); },
    sfTopics: function() { const s = this.sfSettings(); return KC.mission.safari.stationPart(this.sfMode, s.platform).topics; },

    // Shortcut Safari unlocks once Call signs (Snippy's Quiz) is cleared at every station,
    // on either platform. Test callsigns (BRIAN, or any with "bot") skip the lock.
    sfExamMissing: function() {
        const p = KC.state && KC.state.profile, recs = (p && p.mission_records) || {};
        const cs = ((p && p.name) || "").toString();
        if (KC.hub.bossDev()) return [];                 // the test profiles
        if (cs.toUpperCase() === "BRIAN" || cs.toLowerCase().includes("bot")) return [];
        return GAME_DATA.safari.stations.filter(st => {
            const c = (recs[KC.mission.safari.recordId({ station: st.id, exam: false })] || {}).cleared || {};
            return !(c.calls || c["calls:ms"] || c["calls:google"]);
        }).map(st => st.name);
    },

    sfRowList: function() {
        if (this.sfExam()) return ["howto", "talk", "platform", "reader", "pace", "history", "start"];   // v3.206.0: the call
        if (this.sfCore()) return ["howto", "level", "reader", "pace", "round", "history", "start"];
        const rows = ["howto", "level"];
        if (this.sfStation().platforms) rows.push("platform");
        if (this.sfTopics().length > 1) rows.push("stop");
        return rows.concat(["handsOff", "reader", "pace", "round", "history", "start"]);
    },

    // v3.219.0 (Brian): the two ways of testing and the X key, in every station's instructions.
    SF_X: "Press X while I talk to turn this off, or later to hear it again.",
    SF_WAYS: "I test you two ways. Press it: press the shortcut. Hands off: don't press those keys, because they would leave the game. Use Up and Down to hear three answers, then Enter.",
    SF_NEW: "New here? Choose How to play, the first row.",

    sfIntroText: function() {
        if (this.sfExam()) return "Shortcut Safari, the exam. Junie here. The Earth Archive is corrupted, and Commander Keyboard is trapped inside it. Amelia's song showed the way in: every shortcut from every station. Pass with 85 percent and the Archive is yours to save. " + `${this.SF_WAYS} ${this.SF_X} ${this.SF_NEW}`;
        if (this.sfCore()) return "Snippy's Core, on the Bridge. Snippy here. This is where I keep every screen reader command, filed by screen reader. NVDA, JAWS or Narrator, choose yours on the Screen reader row. The game cannot hear these keys, so I teach them, I quiz you, and you try them for real later. " + `${this.SF_X} ${this.SF_NEW}`;
        const st = this.sfStation();
        return `${st.name}, a Bridge station. Lieutenant Junie here. ${st.blurb} I have no hands, so you press the keys. ${this.SF_WAYS} ${this.SF_X} ${this.SF_NEW}`;
    },

    sfHowtoCore: [
        "The goal. Learn your screen reader's own commands: reading, lists of links and headings, the time, the status bar, speech and the screen reader's own menu. Choose NVDA, JAWS or Narrator on the Screen reader row, row 3; each has its own commands and its own saved progress.",
        "Hands off, always. Screen reader commands use the Insert key, or Caps Lock, and they go to your screen reader, never to the game. Some would even close it. So here you never press them. Snippy says the keys, and you try them for real later, in any window.",
        "Level 1, Field Guide. Snippy teaches one batch of up to 5 commands: what it does and its keys, then Enter to go on. Then a short quiz: Snippy names the command, and you choose its keys from three answers with Up and Down, then Enter. A miss tells you the answer, and that one comes back later. Each one has to be right twice without help. There is no clock. Each finished batch is saved, and the Level row says how many you have learned.",
        "Level 2, Quiz. Snippy asks about commands from every batch. Choose the keys from three with Up, Down and Enter. The Round row, row 5, chooses a qualifying round or a practice round. A qualifying round asks half of your screen reader's commands, never the same one twice, and the ones you missed come first next time, so two rounds cover them all. Pass it with 80 percent on Steady or Sharp, where Backslash for the answer counts as a miss, and Snippy's Core counts toward unlocking Shortcut Safari. A practice round is 10 questions and doesn't count.",
        "Keys during a round. Slash repeats the question. Backslash gives the answer, or the keys in the Field Guide. Equals gives the score. Escape goes back to the setup screen, and the round is saved as unfinished.",
        "Pace, row 4. The Field Guide has no clock. On the Quiz, Practice has no clock, Steady gives 16 seconds a question and Sharp 8, with a soft tick in the last 3 seconds.",
        "Your results. Answers right, accuracy and the commands you missed most. Finishing pays 10 to 35 Data Blocks: the more you get right, the more you earn. A new personal best pays 5 extra, and your first clear pays 50. Each round is saved in History, row 6."
    ],

    HOWTO_ROOMS: {
        orders: "An edit box holds one of the Captain's orders. Junie asks for one change at a time: go to the end, select a word, cut it, paste it, undo. Your screen reader reads the line as you move, just like in Notepad. Any way that works is fine, but the report compares your keys with Junie's par. Typing letters is switched off here.",
        watch: "A four-line log with a list of orders, including Control F to find a word: type the word, then Enter. On Steady or Sharp the whole watch has a time limit.",
        room_comms: "A practice room: a pretend Outlook inbox that the game reads aloud. Up and Down move through the messages, Enter reads one, Delete deletes it and Control Z brings it back. Control R replies, Control Shift R replies to everyone, Control F forwards, and Control Shift M writes a new message; in Outlook Control N does too, but in a browser Control N opens a new window, so the room uses Control Shift M. In a message, Tab and Shift Tab move between the To, Subject and Message fields, which are real edit fields your screen reader reads, and Control Enter sends. Control 2 opens the calendar and Control 1 goes back to mail. Junie gives one job at a time. There is no clock; clear the room by doing every job with no hints. In the fields, Slash, Backslash and Equals type as usual.",
        room_cargo: "A practice room: a pretend Excel sheet, 8 columns and 12 rows, with the ship's cargo in the top corner. Each cell is read as its name and what is in it, such as C3, 64. Arrows move one cell, Control and an arrow jump to the edge of the data, Control Home goes to A1 and Control End to the last cell with data. Control G goes to a cell by name. Type a number and press Enter to put it in a cell. Shift Spacebar selects a row, Control Spacebar a column. Control Shift 4 formats as dollars, Control Shift 5 as a percentage, Control Semicolon types today's date, Alt Equals adds up the numbers above, then Enter puts in the total. Delete clears a cell and Control Z undoes. While you type in a cell, Slash, Backslash and Equals type as usual.",
        room_files: "A practice room: the Captain's Documents folder in a pretend File Explorer, read aloud. Up and Down move and select, Home and End go to the first and last file, and a letter jumps to the next name that starts with it. Enter opens a folder or file, Backspace goes back. Spacebar selects the file you are on, Control and an arrow move without selecting, Control Spacebar adds or removes one file, Shift and an arrow select a run, Control A selects everything. Control C copies, Control X cuts, Control V pastes, Delete sends to the Recycle Bin and Control Z undoes. F2 renames, in a real edit field with the name selected: type the new name, Enter saves, Escape cancels. On some laptops F2 needs the Fn key.",
        room_browser: "A practice room: the ship's web browser. Up and Down read the page line by line. Control L goes to the address bar, a real edit field with the address selected: type an address or a search, then Enter. F6 does the same. Control E goes straight to a search. Control F opens the find bar: type a word, Enter finds it, Enter again finds the next one, Escape closes the bar. Control D bookmarks the page, Control Shift B shows or hides the bookmarks bar, Control H opens the history and Control J the downloads, with Up, Down and Enter. In a real browser history and downloads open in a tab and Control W closes it; the game can't hear Control W, so here Escape closes them. F5 reloads the page.",
        room_word: "A practice room: the Captain's parade speech in Word, five lines in a real edit field, so your screen reader reads it as you move and select. Control Alt 1, 2 and 3 make a heading, Control E centers, Control L, R and J align left, right and justified. Select words, then Control B for bold or Control I for italic. Control Shift L makes a bulleted list of the lines you select. Control Enter starts a new page, Control Shift E turns track changes on or off, Control S saves, Control Z undoes. Moving to a line says its style, such as heading 1.",
        room_gmail: "A practice room: the Captain's Gmail. It uses Gmail's own one-key shortcuts; in real Gmail, turn on Keyboard shortcuts in the settings first. J and K, or Down and Up, move through the messages. Enter or O opens one, U goes back to the list. R replies, A replies to everyone, F forwards, C writes a new message. X selects a message, Shift 3, the number sign, deletes, and Z undoes. G then I goes to the Inbox, G then T to Sent, G then D to Drafts. In a message, Tab and Shift Tab move between the fields, Control Shift C adds a CC field, Control Shift B a BCC field, and Control Enter sends.",
        room_gdoc: "A practice room: the parade speech in Google Docs, in a real edit field. In real Docs, turn on screen reader support first with Control Alt Z. Control Alt 1 and 2 make headings. Alignment keys have Shift: Control Shift L, E, R and J. Select words, then Control B or Control I. Control Shift C counts the words, Control Enter starts a new page.",
        room_gsheet: "A practice room: the cargo manifest in Google Sheets. Arrows move, Control and an arrow jump to the edge of the data, Control Home and Control End. Type a number and Enter. Shift Spacebar selects a row, Control Spacebar a column. Control Shift 4 formats as currency, Control Shift 5 as a percentage, Control Semicolon types today's date.",
        room_ppt: "A practice room, the basics of PowerPoint: the Captain's parade briefing, four slides. In the slide list, Up and Down move through the slides, Control M adds a new slide after the one you are on, and Delete deletes one. F6 moves between the slide list and the slide itself. On the slide, Tab moves through the boxes, such as the title; type to fill one, and Escape finishes. F5 starts the slide show from the first slide, Shift F5 from the slide you are on. In the show, Spacebar goes forward, Backspace goes back, Escape ends it. On some laptops F5 and F6 need the Fn key.",
        room_zoom: "A practice room: the Captain's parade meeting on Zoom. The Zoom keys all start with Alt. Alt A mutes and unmutes, Alt V turns video on or off, Alt Y raises or lowers your hand, Alt S shares the screen. Alt H opens the chat, a real edit field: type, Enter sends, Escape closes it. Alt U opens the participants list: Up and Down move through it. In a real meeting these keys work while the Zoom window has focus.",
        room_nav: "A practice room: the Galley's web page in browse mode, read line by line, as your screen reader shows a real page. Down and Up Arrow read the next and previous line. The quick keys jump, and with Shift they jump backwards: H headings, 1 to 6 headings at that level, B buttons, E edit boxes, X checkboxes, C combo boxes, F form fields, T tables, G graphics, and for the screen reader you chose, D or R landmarks, R or A radio buttons, K links and P paragraphs. Tab moves through links and controls. On the edit box, Enter starts typing and Enter again finishes; on a real page your screen reader switches to focus mode there. Spacebar ticks a checkbox or chooses a radio button, Enter presses a button."
    },

    sfHowtoFor: function() {
        if (this.sfCore()) return this.sfHowtoCore;
        if (this.sfExam()) return [
            "The story. The Earth Archive is corrupted and Commander Keyboard is trapped inside it. Shortcut Safari is the way to save it: every shortcut from every Bridge station, in one exam. Practise at the stations first.",
            "Talk to Commander Keyboard first, on row 2. It is a short typed call from inside the Archive. The exam opens after it, and you only need to do it once.",
            "Part 1, calls. 30 calls from every station, for your platform and screen reader: press the shortcut, or choose the keys from three for the Hands off ones. Each call counts once, right first time.",
            "Part 2, one of the Captain's orders, in a real edit box, as at the Text Editing station.",
            "Part 3, a short job in each practice room: two jobs in each.",
            "Part 4, the sign on the Captain's Chair: delete the word NOT.",
            "Unlocking. Shortcut Safari opens once you have passed a qualifying Call signs round at every station, the Quiz at Snippy's Core included: 80 percent on Steady or Sharp. Either platform counts for Office and Comms. You don't have to finish the Field Guides or the practice rooms first.",
            "Passing. 85 percent of everything, right first time and without help. A hint with Backslash costs that point, and an order Junie does for you when time runs out doesn't count. Escape goes back to the setup screen. The exam is saved as unfinished and counts as a try.",
            "Rows. Platform, Microsoft or Google, chooses the Office and Comms parts. Screen reader chooses the Hands off questions and quick keys. Pace sets the clock for calls and orders; the practice rooms have no clock.",
            "Your results. Your score, the calls and the time. Finishing pays 10 to 35 Data Blocks: the more you get right, the more you earn. A new personal best pays 5 extra, and your first clear pays 50. Each run is saved in History."
        ];
        const st = this.sfStation(), lv = this.sfLevels();
        const out = [
            `The goal. ${st.blurb} Start with Level 1, the Field Guide, which tells you the keys. When you know them, Call signs tests you, then the practice rooms put them to work.`,
            "Two ways to test you. Press it means press the shortcut, now. Hands off means don't press it: that shortcut belongs to Windows, the browser, another program or your screen reader, and pressing it here would close or leave the game. Junie asks which keys do it, and you choose from three answers: Up and Down hear them, with a different tone for each one, and Enter chooses. The Hands off row turns those questions on or off.",
            "Level 1, Field Guide. Junie teaches one batch of up to 5 shortcuts. For each one she says the action and the keys, for example: Press it. Copy: Control C. Press it now. Hold the keys together. Then a short quiz: she says only the action, you press the keys. A miss tells you the keys, and that one comes back later. Each shortcut has to be right twice without help. There is no clock. Each finished batch is saved, and the Topic or Level row says how many you have learned.",
            "Level 2, Call signs. Every call opens the same way: Press it or Hands off, then the task. For example: Press it. Copy. When a round mixes programs, the program comes before the task: Press it. Word. Bold. A right answer chimes and the next call comes. A wrong one makes a low tone and tells you what you pressed. After two misses on one call, Junie tells you the keys. Call signs is open from the start; you don't have to finish the Field Guide first.",
            "The Round row. A qualifying round is half of the station's shortcuts, Hands off questions included, never the same one twice. The ones you missed come first next time, then the ones you didn't get, so two rounds in a row cover the whole station. Pass with 80 percent on Steady or Sharp, where Backslash for the keys counts as a miss, and the station counts toward unlocking Shortcut Safari. A practice round is 10 calls from the Topic you choose; it doesn't count."
        ];
        if (st.platforms) out.push("Platform. Microsoft or Google. Each platform has its own shortcuts, practice rooms and saved progress, so you can learn both.");
        out.push("Screen reader. Choose NVDA, JAWS or Narrator, so the questions and quick keys match the one you use. The Field Guide keeps your progress for each screen reader.");
        lv.filter(L => this.HOWTO_ROOMS[L.id]).forEach(L => out.push(`Level ${L.n}, ${L.name}. ${this.HOWTO_ROOMS[L.id]}`));
        out.push("Keys during a round. Slash repeats the call or the order. Backslash gives a hint, or the keys in the Field Guide. Equals gives the score. Escape goes back to the setup screen, and the round is saved as unfinished. Pressing Control on its own stops your screen reader talking, so hear the whole call first.");
        out.push("Pace. The Field Guide and the practice rooms have no clock. On Practice nothing does. Steady gives 8 seconds a call and 30 seconds an order; Sharp gives 4 and 15. A soft tick sounds in the last 3 seconds.");
        out.push("Your results. Calls right, accuracy, Hands off answers, keys against par and the shortcuts you missed most, which come up more often next time. Finishing pays 10 to 35 Data Blocks: the more you get right, the more you earn. A new personal best pays 5 extra, and your first clear pays 50. Each round is saved in History. The stations are practice for Shortcut Safari, the exam.");
        return out;
    },

    sfSettings: function() {
        const mode = this.sfMode;
        const d = mode === "exam" ? { reader: "nvda", pace: "steady", platform: "ms" }
            : mode === "core" ? { level: "guide", reader: "nvda", pace: "steady", round: "qualify" }
            : { level: "guide", stop: "all", handsOff: "mixed", reader: "nvda", pace: "steady", round: "qualify", platform: "ms" };
        const key = mode === "exam" ? "safari_exam" : mode === "core" ? "safari_core" : "safari_st_" + mode;
        const p = KC.state && KC.state.profile;
        let s;
        if (!p) { s = this._sfTmp = this._sfTmp || Object.assign({}, d); }
        else {
            p.settings = p.settings || {};
            // A screen reader chosen earlier carries over to a new station.
            if (!p.settings[key] && p.settings.safari && p.settings.safari.reader) d.reader = p.settings.safari.reader;
            p.settings[key] = p.settings[key] || {};
            s = p.settings[key];
        }
        Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
        if (s.round !== undefined && s.round !== 10 && s.round !== "qualify") s.round = "qualify";   // v3.115.0: 20 and 30 call rounds became qualifying rounds
        if (mode !== "exam") {
            const lv = KC.mission.safari.levelsFor(Object.assign({}, s, { station: mode, exam: false }));
            if (!lv.some(x => x.id === s.level)) s.level = "guide";
            if (mode !== "core" && s.stop !== "all" && KC.mission.safari.stationPart(mode, s.platform).topics.indexOf(s.stop) === -1) s.stop = "all";
        }
        return s;
    },

    // mode: a station id or "exam"; left out on a replay, which keeps the mode.
    enterSafariSetup: function(replay = false, mode) {
        if (KC.mission.safari.isActive) KC.mission.safari.stop();
        if (mode) this.sfMode = mode;
        this.sfIntroId = KC.mission.safari.recordId(this.sfCfg());
        KC.mission.safari.id = this.sfIntroId;
        KC.mission.safari.cfg = this.sfCfg();
        KC.state.status = "SAFARI_SETUP";
        if (KC.input && KC.input.flush) KC.input.flush();
        this.sfPage = null;
        if (!replay) this.sfIndex = 0;
        this.sfSkipIntro = (replay === true);
        this.renderSafariSetup(true);
        this.sfSkipIntro = false;
    },

    sfPos: function(list, v) { const i = list.indexOf(v); return `${(i === -1 ? 0 : i) + 1} of ${list.length}`; },

    // "3 of 7 batches learned" for some topics.
    sfLearned: function(ids) {
        const s = this.sfSettings(), m = KC.mission.safari, g = m._getRecord().guide;
        const cfg = { reader: s.reader, handsOff: this.sfCore() ? "mixed" : s.handsOff };
        let tot = 0, dn = 0;
        ids.forEach(id => { const n = m.guideBatches(id, cfg).length; tot += n; dn += Math.min(n, g[`${id}:${s.reader}`] || 0); });
        return `, ${dn} of ${tot} batches learned`;
    },

    sfRowText: function(row, spoken) {
        const s = this.sfSettings(), d = GAME_DATA.safari;
        const pos = (txt) => spoken ? `, ${txt}` : "";
        switch (row) {
            case "talk": return `Talk to Commander Keyboard, in the corrupted Archive: ${KC.part2.called() ? "talked" : "not talked yet"}`;
            case "howto": return KC.setupHelp ? KC.setupHelp.HOWTO_ROW : "How to play";
            case "level": {
                const lv = this.sfLevels(), L = lv.find(x => x.id === s.level) || lv[0];
                const learned = L.id === "guide" && (this.sfCore() || this.sfTopics().length === 1) ? this.sfLearned(this.sfTopics()) : "";
                return `Level ${L.n}: ${L.name}, ${L.detail}${learned}${pos(this.sfPos(lv.map(x => x.id), L.id))}`; }
            case "platform": { const P = d.platforms.find(x => x.id === s.platform) || d.platforms[0]; return `Platform: ${P.name}${pos(this.sfPos(d.platforms.map(x => x.id), P.id))}`; }
            case "stop": {
                const ids = ["all"].concat(this.sfTopics());
                const S = d.stops.find(x => x.id === (ids.indexOf(s.stop) === -1 ? "all" : s.stop));
                const learned = s.level === "guide" ? this.sfLearned(S.id === "all" ? this.sfTopics() : [S.id]) : "";
                return `Topic, Field Guide and practice rounds: ${S.name}${S.detail ? `, ${S.detail}` : ""}${learned}${pos(this.sfPos(ids, S.id))}`; }
            case "handsOff": { const H = d.handsOffModes.find(x => x.id === s.handsOff) || d.handsOffModes[0]; return `Hands off questions, Field Guide and practice rounds: ${H.name}${pos(this.sfPos(d.handsOffModes.map(x => x.id), H.id))}`; }
            case "reader": { const R = d.readers.find(x => x.id === s.reader) || d.readers[0]; return `Screen reader: ${R.name}${pos(this.sfPos(d.readers.map(x => x.id), R.id))}`; }
            case "pace": { const P = d.paces.find(x => x.id === s.pace) || d.paces[1]; return `Pace: ${this.sfCore() ? ({ practice: "Practice, no clock", steady: "Steady, 16 seconds a question", sharp: "Sharp, 8 seconds a question" })[P.id] : P.name}${pos(this.sfPos(d.paces.map(x => x.id), P.id))}`; }
            case "round": {
                const n = KC.mission.safari.qualifySize(Object.assign({}, s, { station: this.sfMode }));
                const what = s.round === "qualify" ? `Qualifying, ${n} ${this.sfCore() ? "questions" : "calls"}, half the list, counts toward Shortcut Safari` : `Practice, 10 ${this.sfCore() ? "questions" : "calls"}, doesn't count`;
                return `Round, ${this.sfCore() ? "Quiz" : "Level 2"}: ${what}${pos(this.sfPos(d.roundSizes, s.round))}`; }
            case "history": { const n = KC.mission.safari._getRecord().history.length; return n ? `History: ${n} ${n === 1 ? "round" : "rounds"} saved, press Enter to review` : "History: no rounds saved yet"; }
            case "start": {
                const miss = this.sfExam() ? this.sfExamMissing() : [];
                return miss.length ? `Start mission: locked. Pass a qualifying Call signs round at every station first. Still to pass: ${miss.join(", ")}`
                    : this.sfExam() && KC.part2.callNeeded() ? "Start mission: locked. Talk to Commander Keyboard first, on row 2" : this.startRowLabel(this.sfTitle()); }
        }
        return "";
    },

    isSafariIntroDisabled: function() {
        const d = (KC.state.profile && KC.state.profile.disabled_intros) ? KC.state.profile.disabled_intros : {};
        return d[this.sfIntroId] === true;
    },

    renderSafariSetup: function(isEntering = false) {
        this.sfRows = this.sfRowList();
        const rows = this.sfRows, n = rows.length;
        this.sfIndex = ((this.sfIndex % n) + n) % n;
        const st = this.sfStation();
        let content = this.sfExam() ? "SHORTCUT SAFARI — THE EXAM, BRIDGE DECK\n\nSave the Earth Archive: every shortcut from every station.\n\n"
            : `${st.name.toUpperCase()} — BRIDGE STATION, ${st.host === "Snippy" ? "SNIPPY" : "LIEUTENANT JUNIE"}\n\n${st.blurb}\n\n`;
        rows.forEach((row, i) => { content += `${i === this.sfIndex ? "> " : "  "}${this.sfRowText(row, false)}\n`; });
        content += "\n[Up/Down: row | Left/Right: change | Enter: start | Escape: return to the deck hub]";
        KC.els.displayText.textContent = content;
        const row = rows[this.sfIndex] === "start" && !(this.sfExam() && (this.sfExamMissing().length || KC.part2.callNeeded()))
            ? this.startRowSpeech(this.sfTitle(), this.sfIndex + 1, n)
            : `${this.sfRowText(rows[this.sfIndex], true)}, row ${this.sfIndex + 1} of ${n}.`;
        const lead = isEntering ? `${this.sfTitle()} setup. Up and Down choose a row, Left and Right change it. Start mission is the last row. Press X to hear the mission instructions. ` : "";
        if (KC.audio && KC.audio.clearIntroCallback) KC.audio.clearIntroCallback();
        if (isEntering && !this.sfSkipIntro && !this.isSafariIntroDisabled()) {
            // v3.218.0: a station with recorded lines has a recorded intro.
            const src = KC.mission.safari.introSrc && KC.mission.safari.introSrc();
            if (src) { KC.audio.playIntro(src, (prefix) => KC.mission.safari._say(`${prefix ? prefix + " " : ""}${lead}${row}`)); return; }
            KC.mission.safari._say(`${this.sfIntroText()} ${lead}${row}`); return;
        }
        KC.mission.safari._say(`${lead}${row}`);
    },

    moveSafariSetup: function(dir) { this.sfIndex += dir; this.renderSafariSetup(false); },

    changeSafariSetup: function(dir) {
        const row = this.sfRows[this.sfIndex], s = this.sfSettings(), d = GAME_DATA.safari;
        const step = (list, v) => { const i = list.indexOf(v); return list[Math.max(0, Math.min(list.length - 1, (i === -1 ? 0 : i) + dir))]; };
        if (row === "level") s.level = step(this.sfLevels().map(x => x.id), s.level);
        else if (row === "platform") { s.platform = step(d.platforms.map(x => x.id), s.platform); this.sfSettings(); }
        else if (row === "stop") s.stop = step(["all"].concat(this.sfTopics()), s.stop);
        else if (row === "handsOff") s.handsOff = step(d.handsOffModes.map(x => x.id), s.handsOff);
        else if (row === "reader") s.reader = step(d.readers.map(x => x.id), s.reader);
        else if (row === "pace") s.pace = step(d.paces.map(x => x.id), s.pace);
        else if (row === "round") s.round = step(d.roundSizes, s.round);
        else { this.renderSafariSetup(false); return; }
        if (KC.core && KC.core.saveProgress) KC.core.saveProgress();
        this.renderSafariSetup(false);
    },

    sfHistoryLines: function() {
        const plat = id => { const P = GAME_DATA.safari.platforms.find(x => x.id === id); return P ? P.name : ""; };
        return KC.mission.safari._getRecord().history.slice().reverse().map(h => {
            const dt = new Date(h.date);
            const when = isNaN(dt.getTime()) ? "" : dt.toLocaleDateString(undefined, { month: "long", day: "numeric" }) + ", ";
            const all = KC.mission.safari.levelsFor(Object.assign({}, this.sfCfg(), { platform: h.platform || "ms" }));
            const L = all.find(l => l.id === h.level) || GAME_DATA.safari.levels.find(l => l.id === h.level) || { name: "Round", id: "" };
            const what = L.id === "exam" ? `${h.right} of ${h.total}, ${h.acc} percent, ${h.clear ? "passed" : "not passed"}` :
                L.room ? `${h.right} of ${h.total} jobs done, ${h.hints || 0} ${h.hints === 1 ? "hint" : "hints"}` :
                L.id === "guide" ? `${KC.mission.safari._stopName(h.gStop) || "a topic"}, batch ${h.gBatch || 1}${h.gDone ? " learned" : " not finished"}, ${h.right} quiz answers right without help` :
                L.id === "calls" ? `${h.right} of ${h.total} ${this.sfCore() ? "answers" : "calls"} right, ${h.acc} percent` : `${h.right} of ${h.total} orders done yourself, ${h.keys} keys, par ${h.par}`;
            const p = this.sfStation().platforms || this.sfExam() ? `, ${plat(h.platform || "ms")}` : "";
            return `${when}${L.name}${p}${L.id === "guide" || L.room ? "" : `, ${h.pace}`}: ${what}${h.clear && L.id !== "exam" ? ", cleared" : ""}.`;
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
        if (row === "howto") { KC.setupHelp.openGuide(this.sfTitle().toUpperCase(), this.sfHowtoFor(), () => this.renderSafariSetup(false)); return; }
        if (row === "history") { this.openSafariHistory(); return; }
        if (this.sfExam() && this.sfExamMissing().length) { KC.mission.safari._say(`Locked. ${this.sfExamMissing().length} stations still need a qualifying Call signs round: ${this.sfExamMissing().join(", ")}.`); return; }
        // v3.206.0 (Brian): a short, glitchy typed call with him opens the exam (kc_part2.js).
        if (row === "talk") {
            KC.state.status = "ACTIVE_TYPING";
            KC.mission.activeHandler = KC.handlers.comms;
            if (KC.input && KC.input.flush) KC.input.flush();
            KC.mission.comms.init({ conversation: "trapped" });
            KC.mission.comms.start();
            return;
        }
        if (this.sfExam() && KC.part2.callNeeded()) {
            if (KC.audio && KC.audio.playSound) KC.audio.playSound('error');
            KC.mission.safari._say("Locked. Talk to Commander Keyboard first, on row 2.");
            return;
        }
        KC.state.status = "ACTIVE_TYPING";
        KC.mission.activeHandler = KC.handlers.safari;
        if (KC.input && KC.input.flush) KC.input.flush();
        KC.mission.safari.init(this.sfCfg());
        KC.mission.safari.start();
    }
});
