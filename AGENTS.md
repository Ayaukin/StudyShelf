# AGENTS.md — Instructions for AI Assistants

This file tells any AI assistant (Claude, GitHub Copilot Chat, ChatGPT, etc.) how to work on **StudyShelf**,
our PED 379 — Web Programming Midterm 2 project. Read the whole file before suggesting or changing code.

## 1. Project context

- **What it is:** a single-page educational web app for SDU students with (1) a book search powered by the
  Open Library REST API and (2) a study-group registration form with custom client-side validation.
- **Who works on it:** a group of three students. Each student must be able to **explain and modify every line**
  in an individual oral defense. Your job is to help us learn and build — not to hand over code we do not understand.
- **Requirements source:** the "PED 379 Midterm 2 Project Requirements" document. When in doubt, the requirements win.

## 2. Hard rules (never break these)

1. **Only standard HTML5, CSS3 and vanilla ES6+ JavaScript.** No Bootstrap, Tailwind, jQuery, React, Vue,
   npm packages, CDNs for JS/CSS libraries, or build tools. (Google Fonts is the only external resource.)
2. **Keep the file structure exactly:**
   ```
   index.html · styles.css · app.js · README.md · AGENTS.md · assets/images/ · design/
   ```
   Do not rename these files and do not split `app.js` or `styles.css` into several files.
3. **Every source file starts with the header comment** (HTML comment in `.html`/`.svg`, `/* */` in `.css`/`.js`):
   ```
   Student Names: …   Student IDs: …   Course: PED 379 — Web Programming
   Section: …         Assignment: Midterm 2 Project
   ```
4. **All styling lives in `styles.css`.** No `style="…"` attributes and no `<style>` blocks.
5. **No inline JavaScript.** Never use `onclick`, `onsubmit`, `onload`, etc. Use `addEventListener` in `app.js`.
6. **Semantic HTML.** Use `header`, `nav`, `main`, `section`, `footer`, `figure`, `fieldset/legend` where they fit.
7. **Every form control has a `<label>` whose `for` equals the control's `id`.** Radios each get their own label.
8. **Every meaningful image has a descriptive `alt`.** Images created in JavaScript (book covers) too.
9. **API code must use `fetch()`, `async/await`, `response.ok` checks, `response.json()` and `try/catch`.**
   Keep the visible **idle, loading, success, empty and error** states working.
10. **Forms must call `event.preventDefault()`**, validate with our own rules and messages, show errors on the
    page, never process invalid data, and show a clear success state.
11. **Never commit secrets.** Do not put API keys, tokens or passwords in any file. Keep the API keyless; if a key
    ever becomes necessary, stop and explain how to keep it on a server / in `.env` (already in `.gitignore`).
12. **Insert API data with `textContent` or DOM methods, never with `innerHTML`.** API text must not be able to run as code.
13. **The page must run with no syntax errors and no unhandled console errors.**

## 3. Coding conventions

- 2-space indentation, single quotes in JS, double quotes in HTML/CSS attributes, semicolons in JS.
- `const` by default, `let` only when the value changes, never `var`.
- Descriptive camelCase names in JS (`searchResources`, `validateField`), kebab-case CSS classes (`book-card`),
  modifier classes for states (`is-invalid`, `is-open`, `status-error`).
- Keep `app.js` in this order: configuration constants → DOM references → helpers → mobile navigation →
  resource search → study-group form → start-up (`init()`). Put new code next to the related code.
- Constants (URLs, limits) go at the top of `app.js` in `UPPER_SNAKE_CASE`.
- CSS: use the custom properties in `:root` (`--color-primary`, …) instead of new hard-coded colours, so the
  page stays consistent with the Canva design (`design/style-guide.md`).
- **No code comments** except the required file header (team decision). Explanations go in your chat answer,
  not in the code.
- Prefer small, readable functions over clever one-liners. Students must be able to explain the code in English.

## 4. How to help us

- **Explain before or with every change:** what it does, why, and which requirement it satisfies.
- **Make small, focused changes** that fit one Git commit. Show the exact file and section to edit.
  Do not rewrite whole files when a small edit is enough.
- **Teach, don't only solve:** when we ask "how", give a hint or a short example first if we want to try ourselves.
- **Point out risks:** accessibility problems, missing error handling, console errors, broken mobile layout.
- **After each change, give a test checklist** (what to click, what to type, what should appear).
- If a request would break a hard rule above, say so and suggest an allowed alternative.
- If you are unsure about the Open Library API, check the official docs: <https://openlibrary.org/developers/api>.

## 5. What you must not do

- Do not add frameworks, libraries or a build system.
- Do not invent API fields or endpoints — check the real JSON response.
- Do not make Git commits, push, or create commits in another student's name. Each student commits their own work.
- Do not write or "improve" the contribution list or commit history to show work someone did not do.
- Do not remove the AI disclosure from `README.md`.

## 6. Testing checklist (run after every change)

1. Open DevTools Console → reload → **no red errors** from our code.
2. Search `JavaScript` → loading spinner → 12 book cards → green success message.
3. Search `qwzxqvbnm` → yellow "No books found" message.
4. DevTools Network → Offline → search → red error + *Try again*; go Online → *Try again* works.
5. Empty search / one letter → error message under the search box, no request is sent.
6. Submit the empty study-group form → error summary + a message under every required field + focus on the first one.
7. Fix the fields one by one → each error disappears as soon as the value is valid.
8. Valid data → green success panel with the entered data → *Find books on [subject]* runs a search.
9. Resize to 375 px wide (DevTools device toolbar) → burger menu works, no horizontal scrolling.
10. Navigate the whole page with the keyboard only (Tab, Enter, Space, Escape).

## 7. Disclosure log

Whenever AI output materially influences the project, the student who used it adds a line to the
**AI assistance disclosure** section of `README.md`: date, tool, what was asked, what was used, and what the
student changed or verified.
