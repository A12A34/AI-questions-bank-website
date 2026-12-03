# AI Questions Bank Website — Analysis

## Overview

A **static, single-page web application** that serves as a question bank for studying.
It is deployed to **GitHub Pages** via a simple push-to-`main` workflow and requires **no build step or server** — just plain HTML, CSS, and vanilla JavaScript (ES modules).

---

## Architecture

```
index.html              ← Single HTML page (home, quiz, folders, feedback, admin, quiz builder)
css/style.css           ← All styling (dark mode, responsive layout, RTL support)
js/app.js               ← Main application logic (ES module)
js/offline-export.js    ← Generates standalone downloadable HTML quiz files
data/banks.json         ← Registry of all published quiz banks
data/*.json             ← Individual question bank files
questions_in_txt/       ← Older source text files used to generate some JSON banks
.github/workflows/      ← GitHub Pages deployment (static.yml)
```

### How It Works

1. **Home view**: On load, `app.js` fetches `data/banks.json`, merges any quizzes created in the browser, and groups them into subject folders.
2. **Search**: The home search box filters quizzes by title, subject, grade level, and difficulty. An in-quiz search also finds prompts, choices, and correct answers across the full bank, including questions outside the active filters.
3. **Quiz view**: Opening a bank fetches its JSON file, prepares the questions (optionally shuffling questions, choices, or topic sections), and renders them as interactive cards.
4. **Two modes**:
   - **Practice** — per-question "Check" button reveals the answer immediately.
   - **Test** — answers stay hidden until "Submit", then the set is scored at once.
5. **Flashcards**: A separate practice view presents prompts without choices, with untimed or timed reveal, navigation, shuffle, and restart controls.
6. **Topics**: Questions with a `topic` (or `section`) field can be grouped, filtered, and shuffled by topic.
7. **Offline export**: "Download Interactive HTML" builds a self-contained `.html` file with the questions and quiz logic inlined.
8. **Local extras**: Folders, bookmarks, shuffle settings, attempt history, feedback, accounts, and browser-authored quizzes are stored in `localStorage`.

---

## File Statistics

| File | Lines | Size |
|---|---|---|
| `index.html` | 350 | 19.9 KB |
| `css/style.css` | 1,812 | 31.2 KB |
| `js/app.js` | 2,459 | 91.2 KB |
| `js/offline-export.js` | 2,672 | 88.7 KB |
| `data/banks.json` | 245 | 7.8 KB |
| `data/hydrocarbons-lesson-100.json` | 1,408 | 54.6 KB |

Counts were measured from the current files. The app has grown well past the earlier ~2,000-line snapshot.

---

## Question Banks

30 published banks, **2,446 questions**.

| Bank ID | Title | Questions | Types |
|---|---|---|---|
| `biology-grade-12` | Grade 12 Biology: 100 MCQs | 100 | mcq |
| `sample` | Sample mixed bank | 7 | mcq, tf, multi, match, writing, code |
| `iot-quiz` | IoT Quiz (100 Questions) | 100 | mcq |
| `intro-dl` | Introduction to Deep Learning | 100 | mcq (50), tf (50) |
| `physics-test1` | Physics Test 1 (150 Questions) | 150 | mcq (100), tf (50) |
| `alhaqiqa-al-murra` | الحقيقة المرة | 15 | mcq (9), tf (6) |
| `alhaqiqa-al-murra-2` | الحقيقة المرة — المقطع الثاني | 22 | mcq (17), tf (5) |
| `alhaqiqa-al-murra-3` | الحقيقة المرة — المقطع الثالث | 22 | mcq (17), tf (5) |
| `istifham-2-1` | أسلوب الاستفهام 2.1 | 18 | mcq (9), tf (9) |
| `arabic-test-2-activities` | arabic test 2 activities | 90 | reading (3), mcq (43), tf (39), writing (4), match (1) |
| `arabic-love-bahrain-150` | 150 سؤالًا في قصيدة «أغنيات عشق البحرين» | 150 | mcq (100), tf (50) |
| `islamic-marriage-activities` | التربية الإسلامية: الخطبة وعقد الزواج | 30 | tf (12), mcq (16), match (2) |
| `islamic-test-3-activities` | Islamic Test 3: Activities 5–7 | 75 | tf (30), mcq (40), match (5) |
| `linear-regression` | Linear Regression (100 Questions) | 100 | mcq (50), tf (50) |
| `iot-ws4-ws5` | IoT WS4 & WS5 (100 Questions) | 100 | mcq (50), tf (50) |
| `iot301-ws6-ws7` | IoT301 – WS6 and WS7 | 150 | mcq (50), tf (50), code (50) |
| `iot301-ws6-ws7-mcq` | IoT301 – WS6 and WS7 MCQ | 50 | mcq |
| `iot301-ws9-pir-motion-sensor` | IoT301 – WS9: PIR Motion Sensor | 150 | mcq (100), code (50) |
| `code-practice-ws4-ws7` | code practice for WS4-WS7 | 30 | code-writing (30) |
| `iris-perceptron-coding` | Iris + Perceptron Coding | 30 | writing (30) |
| `organic-chemistry` | Organic Chemistry and Alkanes | 100 | mcq (75), tf (25) |
| `waterfall-methodology` | Waterfall Project Management | 100 | mcq (50), tf (50) |
| `it-project-management` | IT Project Management | 50 | mcq |
| `project-management-waterfall` | Project Management & Waterfall | 100 | mcq |
| `chm301-organic-chemistry-hydrocarbons` | CHM301: Organic Chemistry and Hydrocarbons | 170 | mcq (145), tf (25) |
| `hydrocarbons-lesson-100` | Hydrocarbons Lesson: 100 MCQs | 100 | mcq |
| `atomic-physics` | Atomic Physics & Quantum Theory | 33 | mcq (17), tf (5), match (4), numeric (4), writing (3) |
| `test-2-practice-question-ai-generate` | test 2 practice question AI generate | 150 | mcq |
| `rad-rapid-application-development` | Rapid Application Development (RAD) | 100 | mcq |
| `ne-summative-test-activities-3-4` | NE Summative test 2, activity 3,4 | 54 | mcq (31), tf (20), match (3) |
| **Total** | | **2,446** | |

### Newest bank: Hydrocarbons Lesson

- **File**: `data/hydrocarbons-lesson-100.json`
- **Registry id**: `hydrocarbons-lesson-100`
- **Folder**: chemistry (University, Intermediate)
- **Source lessons**: Week 5 homologous series and hydrocarbon introduction; Weeks 10–11 organic reactions of hydrocarbons
- **100 MCQs** (A–D), each with an explanation. Formulas use Unicode subscripts so they render as plain text.
- **10 topic sections**, used by the quiz topic filter and "group by topic" control:
  1. Organic compounds and hydrocarbons (1–10)
  2. Properties of organic compounds and carbon (11–20)
  3. Chemical formulas (21–30)
  4. Homologous series (31–40)
  5. Alkanes and alkenes (41–50)
  6. Combustion reactions (51–60)
  7. Substitution reactions (61–70)
  8. Addition reactions of alkenes (71–90)
  9. Equation balancing and missing coefficients (91–96)
  10. Applications, critical thinking and safety (97–100)
- Heavier exam skills sit in questions **52–60, 63–70, 72–90, and 91–96**: product prediction, reaction conditions, and equation balancing.

### Question Type Distribution

| Type | Count | Description |
|---|---|---|
| `mcq` | 1,721 | Multiple-choice, single correct answer (`answer` is an index) |
| `tf` | 532 | True/False (`answer` is `true` or `false`) |
| `code` | 101 | Code answer checked with whitespace ignored |
| `writing` | 38 | Free-text, shown against a model answer, not auto-scored |
| `code-writing` | 30 | Code-writing variant of the code checker |
| `match` | 16 | Matching pairs |
| `numeric` | 4 | Numeric input with tolerance |
| `reading` | 3 | Passage text, not scored |
| `multi` | 1 | Multiple-choice with more than one correct index |
| **Total** | **2,446** | |

The UI also labels `fill` and `essay`, but no published bank currently uses those types.

---

## Supported Question Types

1. **`mcq`** — one correct choice. `answer` is a zero-based index.
2. **`tf`** — true/false.
3. **`multi`** — more than one correct choice. `answer` is an array of indices.
4. **`match`** — pairs of left and right items.
5. **`writing`** — free text with `modelAnswer` and `explanation`. Excluded from the numeric score.
6. **`numeric`** — number entry with tolerance and a model answer.
7. **`code`** / **`code-writing`** — code string checked after whitespace is removed.
8. **`reading`** — passage only. Not scored.
9. **`fill`** and **`essay`** — recognized in the type list; not used by the current published banks.

Optional question fields used by the app include `topic` or `section`, `explanation`, and image lists.

---

## Key Features

### UI and design
- Dark theme built from CSS custom properties.
- Arabic and RTL: `hasArabic()` sets `dir="rtl"` and the Arabic font stack.
- Home page groups quizzes into folders, with search and attempt history on each card.
- Sticky jump navigation shows answered, bookmarked, correct, and incorrect state.
- Bookmarks can be filtered and are kept in `localStorage`.
- Topic filters, group-by-topic, and shuffle-topics when a bank has topic labels.
- Monospace styling for writing and code answers.

### Quiz engine
- Shuffle questions and/or choices. Preferences persist in `localStorage`.
- Practice mode checks one question at a time and shows the explanation.
- Test mode hides answers until submit, then scores the set.
- Incorrect questions can be retried with their latest answer reflected in the score and without adding another quiz attempt.
- Completed attempts persist per bank with score, percentage, duration, attempt number, and performance comparison. Practice has an explicit finish action.
- Search results are case-insensitive, highlight matches, and can navigate to a question outside the active type/topic filters.
- Flashcards use all questions in the selected bank and do not affect quiz attempts or scores.
- `IntersectionObserver` highlights the question currently in view.
- Writing and reading items are left out of the numeric grade.
- Completed quiz scores are appended to a per-bank history without a fixed attempt limit. In-progress answers are still lost on refresh.

### Accounts, authoring, and feedback
- Sign-in state, users, feedback, and browser-created quizzes live in `localStorage`.
- An admin dashboard can be opened for an admin session.
- "Create a quiz" stores an authored quiz in the browser. It is not written back to `data/banks.json`.
- Feedback can be filtered and exported from this browser only.
- Folder names and public/private folder visibility are configurable on this device.

### Offline export
- One self-contained HTML file includes the questions, styles, and quiz script.
- The exported file keeps Practice and Test modes, shuffle, bookmarks, and scoring.

### Deployment
- GitHub Pages via `actions/deploy-pages@v5` in `.github/workflows/static.yml`.
- A push to `main`, or a manual workflow run, deploys the repository root with no build step.

---

## Design Patterns

| Pattern | Implementation |
|---|---|
| State | One `state` object and render functions that read it |
| Views | Home and quiz regions toggled with the `hidden` attribute |
| Data | `fetch()` of JSON files, plus `localStorage` for device-only data |
| Persistence | Mode, shuffle, bookmarks, folders, progress, feedback, session, authored quizzes |
| Choice order | Fisher-Yates shuffle that keeps the original index for grading |
| Topics | `topic` or `section` on each question drives grouping and filters |
| XSS | `escapeHtml()` before data is inserted as HTML |
| RTL | Runtime check against the Arabic Unicode range |
| Accessibility | `aria-pressed` on bookmarks, labels on navigation, `.sr-only` where needed |

---

## Strengths

- No npm install, bundler, or framework. A push deploys the site.
- A new published quiz is a JSON file plus one entry in `data/banks.json`.
- Offline export produces a file that runs without a server.
- Arabic content works beside English.
- Topic labels let a long bank be studied one lesson section at a time.
- Question types cover MCQ, true/false, matching, numeric, writing, reading, and code.

## Potential Improvements

- Refreshing the page still drops unsaved answers. Only submitted attempt scores, bookmarks, and preferences are kept, and only in that browser.
- Attempt history does not sync across devices.
- `questions_in_txt/` is uploaded with the rest of the repo even though the app does not fetch those files.
- Offline export repeats grading and rendering logic instead of sharing it with `app.js`.
- Accounts and the admin password live entirely in the browser. A hardcoded default admin account is created in `js/app.js`, so it is not a server-side access control.
- A malformed question file still fails the whole bank load.
