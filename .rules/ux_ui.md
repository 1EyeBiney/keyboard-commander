# Watchdog Spoke: UX/UI Invariants

## Core Routing
* **Rule:** The interface must be 100% navigable by keyboard.
* **Banned:** Mouse event listeners (`click`, `mouseover`, `mousedown`). Do not attach them to DOM elements.
* **Exception:** The boot-gesture click on `#btn-init` is the ONLY permitted mouse listener (browser autoplay policy requires a user gesture for `AudioContext.resume()`).

## Universal Control Scheme
* **`ArrowUp` / `ArrowDown`:** Navigate vertical menus or select setting rows.
* **`ArrowLeft` / `ArrowRight`:** Adjust the value of the currently selected row (e.g., changing Difficulty).
* **`Enter`:** Confirm selection or initialize mission.
* **`Escape`:** Abort mission, close menu, or return to Hub.

## Target Key Restrictions
* **Rule:** System modifier keys can never be used as active targets in typing missions.
* **Banned Targets:** `Control`, `Alt`, `Shift`, `Meta`, `Tab`, `CapsLock`.

## Mission Setup Screens (Brian, 2026-12-07)
* **Rule:** Every mission setup screen announces the selected row's position when moving Up/Down, e.g. `Mode: Sequence, 7 of 9`. A row whose value is chosen from a list also says the value's position, e.g. `Target Zone: Bottom Row, 3 of 7`.
* **Rule:** A repeated announcement must still be read: if the text equals the live region's current text, clear it and re-send after ~80 ms (`_say` pattern).

## Mission Results Screens (Brian, 2026-12-07)
* **Rule:** Every mission's results screen (existing and future) supports: `Enter` = back to that mission's setup screen (play again), `Escape` = Hub, `Up`/`Down` = review the report one line at a time, each line read with its position (`Accuracy: 95%, 5 of 10`).
* **Rule:** The spoken results summary ends with: `Press Enter to play again, Escape to return to the Hub, or Down Arrow to review the report.` Tutorials say `Press Enter to continue, or Down Arrow to review the report.`
* **Rule:** The visual footer reads `[Up/Down: Review Report | Enter: Play Again | Escape: Return to Hub]`.

## Selected Row and Screen Fit (v3.69.0, sighted keyboard players)
* **Rule:** Menus mark the selected row with `> ` at the very start of its line (`>>` titles are not rows). `KC.core.decorateDisplay` (kc_core.js) highlights that line, shrinks the text only as far as needed so the screen fits the window, and scrolls the selected row into view. Screens that set `textContent` get this for free; do not add focusable elements or mouse listeners for it.
