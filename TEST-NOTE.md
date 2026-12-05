# FSD-02 — Small Task List

A small responsive task-list app built from the supplied HTML/CSS starter. The supplied starter upload contained the earlier FSD-01 portfolio placeholder and did not include an `app.js`; this task-specific implementation keeps the supplied HTML/CSS file structure and adds the JavaScript required by the FSD-02 brief.

## Run
Open `index.html` in a modern browser. No install, build step, server, or external library is required. Tasks are stored in this browser using `localStorage`.

## Required checks
- Add form creates a task from nonblank text.
- Blank/whitespace-only input is rejected with a message.
- Every task has its own Delete action.
- `saveTasks()` persists changes and `loadTasks()` restores saved tasks on page load.
- Refreshing the page restores tasks from the same browser storage.

## Test note
- Ordinary case: entered `Read chapter 3`, submitted it, and confirmed it appeared in the list. Reloading the page restored the task. Deleting it removed it from the list and storage.
- Boundary/failure case: submitted spaces only; no task was added and the validation message appeared. Also test a very long task up to the 160-character input limit; it wraps within the card.
- One thing learned: `localStorage` stores strings, so an array of tasks must be converted with `JSON.stringify()` when saving and parsed with `JSON.parse()` when loading.

## Files
- `index.html` — page structure
- `style.css` — responsive layout and styling
- `app.js` — add/delete, rendering, validation, and localStorage helpers

## Automated functional check
A lightweight DOM/localStorage test harness was run with Node.js. It passed: blank input was rejected, a normal task was added and saved, the task returned after app reinitialization (refresh simulation), and Delete removed it from both the rendered list and stored data.
