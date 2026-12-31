\# Watchdog Spoke: Persistence Contract



\## Storage Schema

\* \*\*Rule:\*\* Data is persisted in `localStorage` strictly under canonical keys.

\* \*\*Keys:\*\*

&#x20;   \* `kbc\_roster`: Master Roster array of user callsigns.

&#x20;   \* `kbc\_profile\_\[Name]`: Isolated profile data for a specific user.



\## Canonical Profile Shape

\* \*\*Rule:\*\* `createProfile()`, `resetProgress()`, and `loadProfile()` must remain shape-equivalent to prevent schema drift.

\* \*\*Required Top-Level Objects:\*\*

&#x20;   \* `wallet`: The 5-Tier economy (`data\_blocks`, `logic\_shards`, `sync\_sparks`, `consecutive\_coins`, `glitch`).

&#x20;   \* `career`: `history\_buffer` and `zone\_stats`.

&#x20;   \* `inventory`: Includes `patches`.

&#x20;   \* `mission\_records`: Historical metrics.

&#x20;   \* `settings`: User preferences.

\* \*\*Constraint:\*\* Do not patch missing keys at runtime during load. The initialization functions must construct the complete schema.

## Records for reports (Brian, 2026-12-30, v3.223.0)
* **Rule:** `profile.sid` is the student's permanent ID. Never change it, on a rename or a move to another computer. Reports go by it, not by the name.
* **Rule:** `profile.track` (kc_track.js, format at its top) is what reports read. Its days, weeks and tests are never dropped. `session_log` keeps the last 500 runs only.
* **Rule:** A mission that asks for single keys calls `KC.track.ask/hit/miss/late` for each one. One that takes typed answers calls `KC.track.word`, and one that asks for shortcuts calls `KC.track.shortcut`. `KC.economy.pay` or `kc_abandon.js` ends the run and saves it.
* **Rule:** Speed in `career.history_buffer` is `rate`, in keys per second. On screen it is always words per minute: times 12.
* **Rule (Brian, v3.224.0):** Every mission records the same things. A new mission whose accuracy is not about keys goes in `KC.track.measure`, so a report never mixes the two.

## Instructor (Brian, 2026-12-30, v3.225.0)
* **Rule:** Anything only an instructor may do goes in kc_instructor.js, behind the passcode. No student screen mentions the menu or its shortcut.
* **Rule:** `profile.target` is the instructor's target and wins over the student's own choice. Only the instructor menu writes it.
* **Rule:** `kbc_instructor` holds hashes only. A forgotten passcode must never cost a student record.
* **Rule:** report.html shows nothing without a grant from the game (`KC.report.GRANT`). Only the instructor menu may ask for the class.
* **Rule:** A progress file is outside data. It goes through `KC.report.open`, and the page shows it as text, never as HTML.
* **Rule:** Every number in a chart is also in a table, and everything an instructor screen says is also on the screen.
* **Rule:** A new version number goes in report.html as well as index.html.
