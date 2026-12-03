# StudyShelf — Learning Resource Hub for SDU Students

**PED 379 — Web Programming · Midterm 2 Project**
*Interactive Web Application with Client-Side Validation and API Integration*

| | |
|---|---|
| **Live application** | [GitHub Pages link — add after deployment](https://Ayaukin.github.io/StudyShelf/) |
| **GitHub repository** | [Repository link](https://github.com/Ayaukin/StudyShelf) |
| **Canva design** | [StudyShelf — UI Design (Canva)](https://canva.link/nxhp8pando7qk0s) · PDF export: [`design/StudyShelf-UI-Design-Canva.pdf`](https://github.com/Ayaukin/StudyShelf/raw/main/design/StudyShelf-UI-Design-Canva.pdf) |
| **Section** | 02-P |

![StudyShelf desktop screenshot](design/screenshots/desktop-hero.png)

---

## 1. Project concept

**Problem.** SDU students often do not know where to find good books for a course, and studying alone makes it
easy to lose motivation.

**Target users.** Undergraduate students of SDU who want extra learning materials for a subject and who want to
study in a small group with classmates.

**Solution.** StudyShelf is a single-page web application with two connected tools:

1. **Resource Finder** — searches millions of book records in the Open Library catalogue (live REST API) by
   keyword, title, author or subject and shows the results as cards with covers, authors, years and subjects.
2. **Study Group Registration** — a validated form where a student joins a weekly study group for a subject.
   After a successful registration the student can search books for that subject with one click.

---

## 2. Feature summary

| Feature | Details |
|---|---|
| Responsive layout | CSS Grid + Flexbox, two media queries (≤ 960 px, ≤ 720 px), mobile burger menu |
| Semantic, accessible HTML | `header`, `nav`, `main`, `section`, `footer`, `figure`, `fieldset/legend`; skip link; `aria-live` status messages; `aria-invalid` / `aria-describedby` on fields |
| Live API search | `fetch()` + `async/await` + `try/catch/finally`, JSON parsing, results built with DOM methods |
| 5 search states | **idle**, **loading** (spinner + skeleton cards), **success** (result count), **empty** (no results), **error** (message + *Try again*) |
| Robust requests | 10-second timeout with `AbortController`, HTTP status check (`response.ok`), placeholder image if a cover fails |
| Custom form validation | `event.preventDefault()`, 9 validation rules, messages under each field, error summary, focus on the first invalid field, live re-validation while typing |
| Success state | Personalised confirmation with all accepted data; *Find books on [subject]* connects the form to the API |
| Security | No API key is needed; API text is inserted with `textContent` (never `innerHTML`), so it cannot run as code; `.gitignore` blocks `.env` files |

---

## 3. API information

| | |
|---|---|
| **API** | [Open Library Search API](https://openlibrary.org/dev/docs/api/search) (Internet Archive) |
| **Type** | Public REST API, JSON responses, CORS enabled |
| **Authentication** | **None — no API key is required**, so no secret exists that could leak into GitHub |
| **Endpoint** | `GET https://openlibrary.org/search.json` |
| **Covers** | `https://covers.openlibrary.org/b/id/{cover_i}-M.jpg` ([Covers API](https://openlibrary.org/dev/docs/api/covers)) |

**Request parameters used**

| Parameter | Example | Meaning |
|---|---|---|
| `q` / `title` / `author` / `subject` | `q=javascript` | What to search for (chosen in the *Search by* menu) |
| `fields` | `key,title,author_name,first_publish_year,cover_i,edition_count,subject` | Return only the fields we display (smaller response) |
| `limit` | `12` | Maximum number of results |

**Example request**

```
https://openlibrary.org/search.json?q=javascript&fields=key,title,author_name,first_publish_year,cover_i,edition_count,subject&limit=12
```

**Shortened example response**

```json
{
  "numFound": 2981,
  "docs": [
    {
      "key": "/works/OL15444205W",
      "title": "Eloquent Javascript",
      "author_name": ["Marijn Haverbeke"],
      "first_publish_year": 2009,
      "cover_i": 7082166,
      "edition_count": 11,
      "subject": ["Computer science", "JavaScript", "Programming Languages"]
    }
  ]
}
```

**Fair use.** Open Library asks developers not to send bulk or automated traffic. StudyShelf sends one request per
user search, ignores new searches while a request is running, and requests only 12 records.

### Security of API keys

The chosen API is keyless, so the repository contains **no secrets**. If a future version uses an API that needs a
key, the key must **not** be written in `app.js`: anything in front-end JavaScript is visible to every visitor.
It would be stored in an environment variable on a small server or serverless proxy, and `.env` files are already
listed in [`.gitignore`](.gitignore).

---

## 4. Setup instructions

**Requirements:** any modern browser (Chrome, Edge, Firefox, Safari) and an internet connection for the API.
No installation, build step or package manager is needed.

```bash
git clone https://github.com/USERNAME/REPOSITORY.git
cd REPOSITORY
```

Then choose one option:

1. **Open directly** — double-click `index.html`.
2. **VS Code Live Server** (recommended) — right-click `index.html` → *Open with Live Server*.
3. **Python local server** — run `python3 -m http.server 8000` and open <http://localhost:8000>.

**Deploy to GitHub Pages:** repository *Settings → Pages → Source: Deploy from a branch → Branch: `main` / root →
Save*. The site appears at `https://USERNAME.github.io/REPOSITORY/` after about a minute.

### How to demonstrate every state

| State | How to see it |
|---|---|
| Idle | Open the page — the blue info message is shown |
| Loading | DevTools → *Network* → throttling **Slow 4G**, then search (spinner + skeleton cards) |
| Success | Search `JavaScript` or click a *Popular topics* button |
| Empty result | Search a nonsense word such as `qwzxqvbnm` |
| Error | DevTools → *Network* → **Offline**, then search → red error with *Try again* |
| Search validation | Click *Search* with an empty box, or type one letter |
| Form validation | Click *Join study group* with an empty form, then try the invalid examples below |
| Form success | Fill in valid data → green confirmation → *Find books on [subject]* |

---

## 5. Form validation rules

All rules are custom JavaScript (the form has `novalidate`, so the browser's default pop-ups are disabled and our
own messages are shown under each field).

| Field | Rule | Invalid example → message |
|---|---|---|
| Full name | Required; letters (any alphabet), spaces, `-` and `'` only; at least 2 words; ≤ 60 characters | `Aruzhan` → *Please enter both your first name and your last name.* |
| Student ID | Required; exactly 9 digits | `22010` → *Your student ID must contain exactly 9 digits (numbers only).* |
| SDU email | Required; valid email format; must end with `@stu.sdu.edu.kz` or `@sdu.edu.kz` | `ali@gmail.com` → *Please use your SDU email address…* |
| Subject | Required (select) | *Please choose the subject you want to study.* |
| First session date | Required; not in the past; at most 60 days ahead | yesterday → *The first session cannot be in the past.* |
| Hours per week | Required; whole number from 1 to 10 | `2.5` → *Please enter a whole number of hours from 1 to 10.* |
| Session format | Required (radio group) | *Please choose online or on-campus sessions.* |
| Learning goals | Optional; ≤ 300 characters (live counter) | 310 characters → *Please shorten your goals…* |
| Agreement | Required checkbox | *You must agree before you can join a study group.* |

Invalid data is never processed: `processRegistration()` runs **only** when every rule returns an empty message.

---

## 6. Project structure

```
project-root/
├── index.html              # page structure (semantic HTML5)
├── styles.css              # all styles (external CSS, Grid/Flexbox, media queries)
├── app.js                  # navigation, API search, form validation (vanilla ES6+)
├── README.md               # this file
├── AGENTS.md               # instructions for AI assistants used in the project
├── .gitignore              # keeps secrets and system files out of Git
├── assets/
│   └── images/             # logo, illustration, icons, cover placeholder (SVG)
└── design/
    ├── StudyShelf-UI-Design-Canva.pdf  # exported Canva design (6 pages)
    ├── style-guide.md      # Canva-to-code design reference (colours, fonts, layout)
    └── screenshots/        # desktop, mobile and live-state screenshots of the implementation
```

`app.js` is organised top to bottom: configuration constants · DOM references · helpers · mobile navigation ·
resource search (API) · study-group form (validation) · start-up (`init()`).

---

## 7. Technical requirements checklist

| Requirement | Where |
|---|---|
| Only HTML5, CSS3, vanilla ES6+ — no Bootstrap / Tailwind / jQuery / React | whole project |
| All styling in external `styles.css` | `styles.css` (no `style` attributes or `<style>` tags) |
| Semantic elements | `index.html`: `header`, `nav`, `main`, `section`, `figure`, `footer`, `fieldset` |
| Descriptive `alt` on all meaningful images | logo, illustration, icons, success icon, every book cover (created in `createBookCard()`) |
| Every control has a `<label for>` matching its `id` | all inputs, selects, radios, checkbox and textarea |
| Flexbox and Grid | header/nav, buttons, chips (Flexbox); hero, features, results, form, about (Grid) |
| Media queries | `@media (max-width: 960px)`, `@media (max-width: 720px)`, `prefers-reduced-motion` |
| Event listeners, no inline JS attributes | `addEventListener` only — no `onclick`/`onsubmit` in HTML |
| `fetch()`, `async/await`, JSON parsing, `try/catch` | `fetchJson()` and `searchResources()` in `app.js` |
| Loading / success / empty / error states | `showLoadingState()`, `showSuccessState()`, `showEmptyState()`, `showErrorState()` |
| `event.preventDefault()` on submit | both form `submit` listeners |
| File header comment with names, IDs, course, section, assignment | top of every source file |
| No secrets committed | keyless API + `.gitignore` |

---

## 8. Group members and roles

| Member | Student ID | Main role | Also contributed to |
|---|---|---|---|
| Zhasmina Askarova | 240116069 | **Design & layout** — Canva design, semantic HTML, responsive CSS | testing on mobile, README, presentation |
| Ayaulym Altynbek | 240116049 | **Form validation** — study-group form, validation rules, success state | accessibility checks, README, presentation |
| Assylzat Tauyekel | 240116007 | **API integration** — Open Library search, loading/empty/error states, result cards | error-handling tests, README, presentation |

Every member is responsible for understanding and explaining the complete codebase, not only their own part.

## 9. Individual contributions

Each member committed their own part of the project from their own GitHub account in small, incremental commits.
The commit history shows who added each part:
[Commits](https://github.com/Ayaukin/StudyShelf/commits/main) ·
[Contributors graph](https://github.com/Ayaukin/StudyShelf/graphs/contributors)

| Member | Parts of the project they own and committed |
|---|---|
| Zhasmina Askarova | Project structure and `.gitignore`; semantic HTML skeleton (header, navigation, hero, features, about, footer); design tokens and base styles; header, hero, features, about and footer styles; images in `assets/images/`; mobile menu toggle in `app.js`; responsive media queries; Canva design and `design/` reference |
| Ayaulym Altynbek | Study-group form markup with labels, hints and error elements; the nine validation rules and regular expressions; field errors, error summary and focus on the first invalid field; live validation and the goals character counter; success state and the *Find books on [subject]* link to the search; form styles |
| Assylzat Tauyekel | Search form and results markup; `buildSearchUrl` and `fetchJson` with timeout; mapping API data and building book cards; loading, success, empty and error states with *Try again*; search validation and popular-topic buttons; styles for the search panel, status messages, skeletons and book cards |
| All members | `AGENTS.md`, this README, final testing, the presentation |

---

## 10. AI assistance disclosure

We used an AI assistant during this project, as allowed by the course rules. The instructions we gave the AI are
in [`AGENTS.md`](AGENTS.md). This section states honestly which work was done by the AI and which by us.

**Tool:** Claude (Anthropic), used through the Claude Code desktop app.

### Work done by the AI assistant

| Area | What the AI did |
|---|---|
| Requirements analysis | Read the Midterm 2 requirements document and turned it into a feature list and a checklist |
| Planning | Proposed the StudyShelf concept, the page sections, the choice of the keyless Open Library API, the form fields and validation rules |
| Design | Chose the colour palette, fonts and layout and drew the SVG logo, hero illustration and icons; wrote `design/style-guide.md` and took the screenshots in `design/screenshots/` |
| Canva design | Built the Canva design file (desktop layout, mobile layout, style guide, components and states) through the Canva connector, using the same palette, fonts and screenshots of the page |
| HTML | Wrote the first complete version of `index.html` |
| CSS | Wrote the first complete version of `styles.css` (Grid/Flexbox layouts, media queries, form states) |
| JavaScript | Wrote the first complete version of `app.js`: navigation, `fetch`/`async`/`await` search, the five search states, timeout handling, all validation rules and the success state |
| Testing | Tested the page in a browser: API success, empty result, simulated network and HTTP 503 errors, every validation message, the success state, the mobile layout and the console |
| Documentation | Drafted this README, `AGENTS.md` and `.gitignore`, and the contribution table from the group's role split |
| Code style | Removed explanatory code comments at the group's request (only the required file headers remain) |

### Work done by the students

- Provided the official Midterm 2 requirements and the group details that the AI and `AGENTS.md` follow.
- Chose the roles inside the group (design & layout, form validation, API integration) and approved the
  StudyShelf concept, the Open Library API and the final design.
- Decided on the code style: no code comments except the required file header.
- Created the shared GitHub repository; each member committed their own part in incremental commits
  (see section 9), deployed the site with GitHub Pages and prepared the Moodle archive.
- Prepared and gave the presentation; every member prepared to explain and modify the whole codebase in the
  oral defense.

---

## 11. Credits

- Book data and cover images: [Open Library](https://openlibrary.org/), a project of the Internet Archive.
- Fonts: [Inter](https://fonts.google.com/specimen/Inter) and [Poppins](https://fonts.google.com/specimen/Poppins) via Google Fonts (Open Font License).
- Logo, illustration and icons: original SVG files made for this project (`assets/images/`).

*Created for PED 379 — Web Programming, Midterm 2 Project, 2026.*
