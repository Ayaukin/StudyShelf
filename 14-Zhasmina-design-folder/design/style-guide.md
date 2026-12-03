# StudyShelf — Design Reference (Canva → Code)

**Canva design:** [StudyShelf — UI Design (Canva)](https://www.canva.com/d/v5kwn8WJ_u-UrVS)
**PDF export of the Canva design:** [`StudyShelf-UI-Design-Canva.pdf`](StudyShelf-UI-Design-Canva.pdf)
**Screenshots of the implementation:** [`screenshots/`](screenshots/) — `desktop-hero.png`, `desktop-full.png`,
`mobile-hero.png`, `mobile-full.png`, `search-results.png`, `search-validation.png`, `search-error.png`,
`form-errors.png`, `form-success.png`

This file records the design decisions shared by the Canva design and the code, so both stay visually consistent.
Every value below exists in `styles.css` as a CSS custom property in `:root`.

## 1. Colour palette

| Swatch name | Hex | CSS variable | Used for |
|---|---|---|---|
| Primary blue | `#3347D6` | `--color-primary` | buttons, links, eyebrow labels, logo |
| Primary dark | `#2536B0` | `--color-primary-dark` | button hover |
| Primary soft | `#E8EBFF` | `--color-primary-soft` | search panel, cover background, chips hover |
| Accent amber | `#FFB547` | `--color-accent` | benefit ticks, focus outline, illustration |
| Accent soft | `#FFF3DC` | `--color-accent-soft` | subject tags, empty state |
| Ink | `#14183A` | `--color-ink` | headings, footer background |
| Text | `#3D4260` | `--color-text` | body text |
| Muted | `#646A8C` | `--color-muted` | hints, secondary text |
| Border | `#DFE2F0` | `--color-border` | card and input borders |
| Background | `#F6F7FB` | `--color-background` | page background |
| Success | `#13744A` / `#E3F6EC` | `--color-success(-soft)` | success state, valid fields |
| Error | `#B42318` / `#FDECEC` | `--color-error(-soft)` | error state, invalid fields |

All text/background pairs meet WCAG AA contrast (4.5 : 1 or more).

## 2. Typography

| Role | Font | Weight | Size (desktop → mobile) |
|---|---|---|---|
| Hero title (h1) | Poppins | 700 | 54 px → 35 px (`clamp(2.2rem, 5vw, 3.4rem)`) |
| Section title (h2) | Poppins | 700 | 38 px → 28 px |
| Card title (h3) | Poppins | 600–700 | 17–20 px |
| Body | Inter | 400 | 16 px, line-height 1.6 |
| Labels, buttons | Inter | 600 | 16 px |
| Eyebrow label | Inter | 600 | 13.6 px, uppercase, letter-spacing 0.08em |

Both fonts are available in Canva and on Google Fonts.

## 3. Shapes, spacing and effects

- Corner radius: 8 px (inputs), 14 px (cards), 24 px (large panels), fully rounded (buttons, chips).
- Content width: 1160 px, centred; side margin 20 px on mobile.
- Section spacing: 56–96 px vertical padding.
- Shadows: soft blue-grey (`rgba(20, 24, 58, 0.06–0.10)`).
- Buttons: 48 px high (comfortable touch target).

## 4. Layout

**Desktop (≥ 961 px)**

```
┌──────────────────────────────────────────────────────────┐
│ [logo] StudyShelf              Home  Resources  Groups  About │  sticky header
├──────────────────────────────────────────────────────────┤
│ FOR SDU STUDENTS                     ┌─────────────────┐ │
│ Find the right books.                │  illustration   │ │  hero: 2-column grid
│ Join the right study group.          │                 │ │
│ [Search resources] [Join a group]    └─────────────────┘ │
├──────────────────────────────────────────────────────────┤
│          [card 1]      [card 2]      [card 3]            │  features: 3-column grid
├──────────────────────────────────────────────────────────┤
│ [ search input ............ ] [Search by ▾] [ Search ]   │  search panel
│ Popular topics: (JavaScript) (HTML) (Web design) …       │
│ ● status message                                         │
│ [book] [book] [book] [book]                              │  results: auto-fill grid
├──────────────────────────────────────────────────────────┤
│ Join a study group        ┌──── form card ────────────┐  │  2-column grid
│ ✓ benefits                │ name / id / email / …     │  │
│                           └───────────────────────────┘  │
├──────────────────────────────────────────────────────────┤
│ About text + tech tags    │ team cards 01 02 03          │
├──────────────────────────────────────────────────────────┤
│ footer (dark)                                            │
└──────────────────────────────────────────────────────────┘
```

**Tablet (≤ 960 px):** hero, study-group and about sections become one column; feature cards stack.

**Mobile (≤ 720 px):** navigation collapses into a burger menu; search fields, form fields and buttons are
full-width and stacked; book results show two narrow columns.

## 5. Canva → code mapping

| Canva element | HTML | CSS |
|---|---|---|
| Top bar with logo and menu | `<header class="site-header">`, `<nav class="primary-nav">` | Flexbox, `position: sticky` |
| Hero text + illustration | `<section class="hero">`, `<figure class="hero-media">` | Grid `1.1fr 0.9fr` |
| Three feature cards | `<ol class="feature-list">` | Grid `repeat(3, 1fr)` |
| Search panel | `<form class="search-form">` | Grid `1fr 200px auto` |
| Book cards | `<ul class="results-grid">` (built by `app.js`) | Grid `repeat(auto-fill, minmax(210px, 1fr))` |
| Registration card | `<form class="study-form">` | Grid `repeat(2, 1fr)` |
| Team cards | `<ul class="team-list">` | Grid + Flexbox |

## 6. Canva file structure

1. **Cover** — project name, course, team, colour palette, desktop and mobile preview.
2. **Desktop layout** — hero at full size and the whole page with section labels.
3. **Mobile layout** — the 390 px phone view and the responsive rules.
4. **Style guide** — colour swatches with hex codes, typography, buttons, chips, input.
5. **Components and states** — search states, form field states, success panel, book card.
6. **Live states** — real screenshots: API results, validation errors, success state.
