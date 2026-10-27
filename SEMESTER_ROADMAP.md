# AP6 Semester Roadmap — Meridian Health Hospital Website

This document is the **audit + chronological plan** for carrying the finished Phase-1
website through the rest of the AP6 syllabus. It does **not** change any working code.
Nothing in Stage A–E has been implemented yet — each stage below is a plan you execute
later, in syllabus order.

> **Companion to `README.md`.** The README documents what exists *today* and how to run
> it. This roadmap documents *what each syllabus topic maps to*, *what is missing*, and
> *how to migrate safely* week by week.

---

## 0. How to read this roadmap

Status labels used on every item:

| Label | Meaning |
|---|---|
| ✅ **Exists** | Already implemented and verified in the current codebase — you can point the instructor at it today. |
| 🛠 **Needs improvement** | Works, but should be renamed, documented, lightly restructured, or extended to fully satisfy the syllabus wording. |
| 📅 **Implement later** | Not present yet; planned in a specific stage below. Do not build it before that stage. |

**Golden rules for the whole semester**

1. **Never break what works.** Every stage must end with the regression checklist
   (Section 9) passing: all six pages load with zero console errors, booking, filtering,
   confirm/cancel, delete, and restore-sample-data all still work, and `localStorage`
   keys and behavior are unchanged.
2. **Checkpoint before every migration.** Git branch (or zip backup) *before* touching a
   stage — see Section 8. The project is not yet a git repository; creating the first
   commit is part of Stage A's preparation.
3. **One file / one feature at a time.** All migrations below are incremental by design.
   If a step gets confusing, the branch lets you roll back without losing the working site.
4. **You must be able to explain every line you show.** Each concept below has a
   1–3 sentence plain-English explanation written for exactly that purpose.

---

## 1. Audit summary — what exists today

### 1.1 File inventory (audited 28 Oct 2026)

| File | Lines | Role |
|---|---|---|
| `index.html` | 292 | Home: intro, services preview, doctors preview, hours, contact, emergency |
| `services.html` | 90 | 12 departments — live search + category chips |
| `doctors.html` | 104 | Doctor directory — search, department & availability filters, deep links |
| `appointment.html` | 224 | Booking form — live validation, dependent dropdowns, double-booking check |
| `patients.html` | 212 | Patient registration + searchable saved list |
| `manage.html` | 128 | Appointment management — stats, search, filter, sort, confirm/cancel, restore |
| `css/styles.css` | 2096 | Design system in 15 numbered sections (tokens → components → pages → responsive) |
| `js/data.js` | 602 | ALL sample data + date helpers + lookups |
| `js/storage.js` | 183 | localStorage read/write, ID generation, seeding, reset |
| `js/validation.js` | 139 | Pure validation rules (return messages, show nothing) |
| `js/ui.js` | 683 | Icons, header/footer, toasts, field errors, live validation, formatting |
| `js/services.js` | 214 | Services page + home preview rendering and filters |
| `js/doctors.js` | 254 | Doctor directory rendering and filters |
| `js/appointments.js` | 588 | Booking logic + appointment management logic |
| `js/patients.js` | 248 | Patient registration + patient list |
| `js/main.js` | 170 | Bootstrap: seed → header/footer → start current page (mini "router") |
| `README.md` | 143 | Run instructions, structure, concept table, features checklist |

### 1.2 Architecture (audited and verified)

- Every page loads the nine scripts **in dependency order** at the end of `<body>`
  (e.g. `index.html:315–323`): `data → storage → validation → ui → services → doctors
  → appointments → patients → main`.
- Each file is an **IIFE** that attaches itself to one global namespace
  (`window.HMS = window.HMS || {}` appears at the top of all nine files, e.g.
  `storage.js:16`), then exports its API (`storage.js`, `validation.js:145`,
  `main.js:193`).
- `main.js:140–166` is a **mini router**: a `switch` on the `<body data-page>`
  attribute decides which page module to start. `main.js:196–197` waits for
  `DOMContentLoaded` first.
- A **safety-net inline script** in each page `<head>` (e.g. `index.html:11–22`) keeps
  content visible if the JS ever fails, keyed on `window.__HMS_REVEAL_OK`.
- Persistence: `storage.js` uses versioned keys (`storage.js:21`) with an in-memory
  fallback when `localStorage` is blocked (`storage.js:28–35`). First run seeds sample
  appointments/patients (`ensureSeeded`, `storage.js:165`).

### 1.3 Verification already performed (Phase 1)

- ~90 automated checks in a `jsdom` harness (zero runtime errors, all filters,
  validation, booking, double-booking rejection, confirm/cancel/delete, ID generation
  `APT-1008`, sample-data restore), plus link/anchor/script-order/CSS checks.
- Real-Chrome screenshots at 1440 px and 390 px (CDP-based).
- The harness lives **outside** the project (`%TEMP%\opencode\hms-test\`:
  `test.js`, `links.js`, `jsclasses.js`, `cdp-shot.js`) so the project itself stays
  dependency-free. It is reused as the regression suite for every stage below.

### 1.4 Key audit finding — which ES6+ features are *not* used yet

A regex sweep of all nine JS files found **zero** occurrences of:

| Feature | Status | Where it will be addressed |
|---|---|---|
| Arrow functions `=>` | ❌ absent — every callback is a classic `function () {}` | Stage A demo + natural adoption in Stage C |
| Template literals `` ` ` `` | ❌ absent — strings use `+` concatenation (README calls this "template-free concatenation") | Stage A demo + Stage C |
| Spread / rest `...` | ❌ absent | Stage A demo |
| Destructuring | ❌ absent | Stage A demo |
| `class` syntax | ❌ absent | Stage E (Node) demo; Backbone deliberately uses functions |
| `async`/`await` / `fetch` | ❌ absent — the site is fully synchronous | Stage E, when the server exists |
| `Set` / `Array.from` | ✅ used once — `data.js:432` in `getServiceCategories()` | Week 2 talking point |

This is **not a defect** — the current style (classic functions, string concatenation)
is consistent and easy to read. But the syllabus's Week 2 almost certainly expects
arrow functions and template literals, so Stage A adds a **small, isolated demo activity**
for them without rewriting working code. Stages C and E then adopt them naturally in
*new* code.

---

## 2. Quick syllabus → code map

| Syllabus topic | Strongest existing anchor | Status |
|---|---|---|
| Variables & naming | `const`/`let` everywhere; `findSlotConflict`, `populateDoctorSelect` (`appointments.js:111, 52`) | ✅ |
| Objects | `hospital` (`data.js:24`), every doctor/appointment/patient record, `manageState` (`appointments.js:359`) | ✅ |
| Arrays & array methods | `map/filter/find/some/reduce/sort/forEach` across `services.js`, `doctors.js`, `appointments.js`, `patients.js`, `storage.js` | ✅ |
| Functions | 98 function declarations total; pure functions in `validation.js` | ✅ |
| Loops | Nested `for` loops in `buildTimeSlots()` (`data.js:415–417`); `for…of` in 5 files (10 total) | ✅ |
| Conditionals | `switch` in `startPage()` (`main.js:141`); `if/else` + ternaries in `appointmentRow()` (`appointments.js:456`) | ✅ |
| Module pattern | IIFE + `window.HMS` in all 9 files | ✅ |
| Factory pattern | `buildAppointmentRecord()` (`appointments.js:206`), `buildTimeSlots()` (`data.js:408`) | ✅ (naming 🛠) |
| Observer pattern | `IntersectionObserver` (`ui.js:708`); DOM events as built-in observers | ✅ built-in / 📅 custom |
| MVC | data/storage = Model, `render*` functions = View, `init*` + `manageState` = Controller | 🛠 informal |
| Strategy pattern | 12 pure rule functions in `validation.js` | 📅 formalize Stage B |
| Event delegation | List click on `#appointments-list` (`appointments.js:608`), patient list (`patients.js:256`), chip bar (`services.js:188`) | ✅ |
| ES Modules | Namespace files are already 1:1 with future module files | 📅 Stage C |
| Modular events (custom bus) | Toasts + live validation are point-to-point today | 📅 Stage C |
| Backbone Models/Collections | `storage.js` API is a ready-made persistence layer to wrap | 📅 Stage D |
| Backbone Views | `render*` functions are ready to become views one page at a time | 📅 Stage D |
| Node.js HTTP server | `startPage()` switch is a ready-made routing analogy | 📅 Stage E |

---

## 3. Stage A — Week 2: JavaScript Fundamentals

### 3.1 Learning objectives

- Point to a **real, working example** of every fundamental: variables, naming
  conventions, objects, arrays, functions, loops, conditionals, array methods.
- Read aloud and explain any small piece of the site's code with confidence.
- Demonstrate the missing ES6 conveniences (arrow functions, template literals,
  spread, destructuring) in an isolated demo, and argue *why* the main codebase
  doesn't use them yet.

### 3.2 Concept map — where each fundamental lives (all ✅ Exists)

| Concept | Best example to show | Plain-English explanation to give |
|---|---|---|
| `const` vs `let` | `const manageState = {...}` (`appointments.js:359`) vs `let` counters inside loops | "`const` is for things that never get reassigned — a record, a key name. `let` is for a value that genuinely changes, like a loop counter." |
| Naming conventions | `findSlotConflict`, `getDoctorsByDepartment`, `buildTimeSlots` | "Functions that return something start with `get`/`build`/`is`; functions that do something to the page start with `render`/`init`/`show`. camelCase throughout." |
| Objects | `hospital` (`data.js:24`), an appointment record (`appointments.js:206`) | "An object groups related data under named keys — one appointment's id, name, date, time and status travel together as one value." |
| Arrays | `departments` (`data.js:66`), `doctors` (`data.js:193`), `timeSlots` | "An ordered list. Everything the page renders starts as an array of plain objects." |
| `map` | `services.js:117` — `list.map(departmentCard).join("")` | "`map` transforms every item and returns a new array — here each department object becomes one HTML card string." |
| `filter` | `services.js:153`, `doctors.js:156`, `patients.js:163` | "`filter` keeps only the items that pass a test — here the test is whether the text matches what the user typed." |
| `find` / `findIndex` | `findSlotConflict()` (`appointments.js:111`), patient delete (`patients.js:262`) | "`find` returns the *first* item matching a condition — that's exactly how double-booking is detected." |
| `some` | `services.js:108`, `doctors.js:147`, `patients.js:168` | "`some` answers a yes/no question: does *any* field contain the search word?" |
| `reduce` | Stats totals (`appointments.js:410` `renderStats`) | "`reduce` boils a whole array down to a single number — here, counting appointments per status." |
| `sort` | The four sort branches (`appointments.js:390–403`) | "`sort` takes a comparison function: return negative if `a` comes first, positive if `b` does." |
| `forEach` / `for…of` | `for (const character of String(name))` (`ui.js:179`, name hue) | "`for…of` walks each value in a collection when you don't need a transformed array back." |
| Nested loops | `buildTimeSlots()` (`data.js:415–417`) | "Three nested loops build the whole day's grid: for each range, for each hour, for each half-hour." |
| `switch` | `startPage()` (`main.js:141`) | "One attribute (`data-page`) selects which page's code runs — a tiny router." |
| Ternary + `if/else` | `appointmentRow()` (`appointments.js:456`) | "The row builder picks classes and labels conditionally — pending shows yellow, confirmed green, cancelled red." |
| Pure functions | All 12 rules in `validation.js` (`isName`, `isEmail`, `isPhone`…) | "These functions receive a value and return a message or `null`. They never touch the page, so they're trivial to reuse and test." |
| Closures / callbacks | `bindLiveValidation(form, validateFn)` (`ui.js:582`) | "The validation function is passed *in*; the inner `checkField` still remembers it — that's a closure." |
| `try/catch` + JSON | `storage.js:43–58` (`read`/`write`) | "If localStorage is blocked or data is corrupt, we catch it and fall back instead of crashing." |
| Regular expressions | `PATTERNS` (`validation.js:20`) | "Each field's rule is a regex; `.test(value)` answers match/no-match." |
| `Set` (ES6 extra) | `getServiceCategories()` (`data.js:432`) | "`Set` automatically removes duplicates — that's how we derive unique department categories from 12 departments." |
| URL parameters | `doctors.html?department=…`, `appointment.html?doctor=…` | "Deep links pre-fill forms — the page reads the query string and selects the right dropdown." |

### 3.3 Missing concepts + practical addition (📅 Implement later, Stage A activity)

- **Arrow functions, template literals, spread, destructuring, default parameters** —
  absent project-wide (Section 1.4).
- **Proposed addition (non-breaking):** a single new file `js/fundamentals-lab.js`
  (~40 lines), **loaded by no page**, containing the same logic written twice —
  classic style (as used in the project) and modern style (arrow + template literal) —
  with `console.log` output. You open it in the browser console/ editor and explain the
  difference. Zero risk to the site because nothing imports or loads it.
- Alternative if your instructor wants modern syntax *in the app*: apply it during
  Stage C's module conversion, where every file is already being edited on a branch.

### 3.4 Files touched

- **Existing files: none.** (Read-only walkthrough.)
- **New files (optional activity):** `js/fundamentals-lab.js`, and a `Week 2` section
  appended to this roadmap's traceability matrix once demonstrated.

### 3.5 Testing requirements

- Open each of the six pages, open DevTools console, confirm zero errors.
- Run the existing harness from the temp folder: `node test.js`, `node links.js`.
- If you create `fundamentals-lab.js`, verify it parses: `node --check js/fundamentals-lab.js`.

### 3.6 Dependencies & risks

- **None.** This stage adds no libraries and changes no working code.
- Only risk: accidentally saving the lab file into a loaded script path — keep the
  filename out of every `<script>` tag.

### 3.7 Checkpoint strategy

- **Before Stage A:** run `git init` in the project folder and commit everything as
  `main` (see Section 8). Tag it `phase1-baseline`. All later stages branch from here.
- Stage A itself needs no branch if the lab file is standalone.

### 3.8 Video demo plan (8–10 min)

| Time | What to show | What to say (short) |
|---|---|---|
| 0:00–1:00 | `data.js:24` `hospital` object + `departments` array | "All data is plain objects in arrays — nothing hidden." |
| 1:00–2:30 | `appointments.js:359` `manageState` + `361` `filterAndSort()` | "This one function chains `filter` then `sort` — walk through a live filter on manage.html while explaining." |
| 2:30–4:00 | `data.js:408–420` `buildTimeSlots()` nested loops | "Explain the three loops; then show the generated time dropdown on appointment.html." |
| 4:00–5:30 | `appointments.js:111` `findSlotConflict()` | "The business rule — no double booking — is one `find` call. Book a conflicting slot live to prove it." |
| 5:30–7:00 | `validation.js` `PATTERNS` + `isPhone()` | "Pure functions: input → answer. No DOM, easy to test." |
| 7:00–8:30 | `js/fundamentals-lab.js` side-by-side classic vs arrow/template | "Same behaviour, modern syntax — and here's why the big codebase chose classic style for consistency." |
| 8:30–10:00 | `storage.js` `read`/`write` + DevTools → Application → localStorage | "Where the data actually lives; `try/catch` keeps private mode from crashing the site." |

---

## 4. Stage B — Weeks 3–4: JavaScript Design Patterns

### 4.1 Learning objectives

- Identify the patterns **already in the code** (Module, Factory, Observer-lite, MVC-ish).
- Formalize two of them with small, safe refactors: **Strategy** for validation and a
  documented **MVC** mapping for the manage page.
- Explain each pattern in one sentence + point at the file — no pattern-jargon without
  an example.

### 4.2 Patterns already present (✅ Exists — explain, don't rewrite)

| Pattern | Where | Explanation to give |
|---|---|---|
| **Module (namespace)** | All 9 files: IIFE + `window.HMS` (e.g. `storage.js:16`, exports `storage.js:176+`) | "An IIFE creates a private scope; only what we attach to `HMS` is public. Nothing leaks into global space, and load order in the HTML decides dependencies." |
| **Singleton** | `storage.js` — one storage API shared by every page | "There is exactly one persistence layer; every module talks to the same instance." |
| **Factory** | `buildAppointmentRecord()` (`appointments.js:206`), `buildTimeSlots()` (`data.js:408`), card builders (`services.js:32`, `doctors.js:46`, `patients.js:130`) | "A factory's job is to *produce correctly-shaped things* — a full appointment record with a fresh ID, or one HTML card from one data object — so callers never assemble fields by hand." |
| **Observer (built-in)** | `IntersectionObserver` (`ui.js:708`) | "The observer subscribes to scroll visibility; when a section enters the viewport it *notifies* us and we add a class. The subject (browser) never knows what we do with the message." |
| **Observer (DOM events)** | 30 `addEventListener` calls; delegation at `appointments.js:608`, `patients.js:256`, `services.js:188` | "Events are the browser's built-in observer system: many listeners can watch one element's clicks without the element knowing who they are." |
| **MVC (informal)** | Model: `data.js` + `storage.js`; View: `render*` functions (`ui.js:203/283`, `appointments.js:456/504`); Controller: `init*` handlers + `manageState` (`appointments.js:534, 359`) | "Data & persistence is the Model, anything that builds HTML is the View, and the event handlers that connect the two — reading inputs, updating state, calling render — are the Controller." |

### 4.3 Needs improvement / to formalize (🛠 → 📅 in Stage B)

1. **Strategy pattern for validation** — `validation.js`'s 12 pure rules already *are*
   strategies; the plan is to add one small registry object
   (`RULES = { name: isName, email: isEmail, … }`) so a form's rules can be declared as
   data. Additive: existing rule functions keep working unchanged.
2. **Documented MVC wiring for the manage page** — add comments (or a short
   `docs/patterns.md`) that trace one user action end-to-end:
   `input event (appointments.js:559) → manageState.query → filterAndSort() (361) →
   refreshManage() (504) → appointmentRow() (456) → DOM`. This is the artifact you hand
   the instructor to prove MVC without a rewrite.
3. **Custom Observer / event bus** — a tiny `HMS.events` (`on`/`off`/`emit`) so modules
  can talk without direct references. **Deliberately deferred to Stage C** (its natural
  home is "modular events"); doing it twice would waste the Weeks 6–8 activity.
4. **Naming 🛠** — optionally rename nothing, but *describe* `buildAppointmentRecord` as
   the Factory and `ensureSeeded`/`resetDemoData` as the Singleton's lifecycle hooks in
   your explanation.

### 4.4 Proposed features (small, hospital-flavoured, no overengineering)

- **Validation Strategy registry** (above).
- **A one-page `docs/patterns.md`** mapping pattern → file → line (this is a graded
  artifact in most modules and costs zero risk).
- Optional, only if the instructor expects a *new* user-visible feature: a
  "Booking rules" panel on `manage.html` listing the five validation rules as
  cards — rendered from the same `RULES` registry (single source of truth demo).

### 4.5 Files touched

- `js/validation.js` — additive registry export (existing rules untouched).
- `docs/patterns.md` — new doc.
- Optionally one small render function in `js/manage` section of `js/appointments.js`.
- **Not touched:** `storage.js` behaviour, `data.js`, all HTML structure, CSS classes.

### 4.6 Testing requirements

- Harness: `node test.js` (all validation cases must pass identically — the registry
  delegates to the same functions).
- Manual: submit the booking form empty → same five errors; type an invalid email →
  same live message; valid booking → same success panel + ID.
- `node links.js` if any doc links are added to README.

### 4.7 Dependencies & breaking changes

- **No libraries. No breaking changes by design** — the registry is a new export, not a
  replacement. The only risk is a typo in the export list; the harness catches it.
- Do **not** implement the event bus here (deferred to Stage C) to avoid double work.

### 4.8 Checkpoint strategy

- Branch `feat/design-patterns` from `main`. One commit for the registry, one for
  docs. Merge back only when the checklist passes.

### 4.9 Video demo plan (8–10 min)

| Time | Show | Say |
|---|---|---|
| 0:00–1:30 | A whole file IIFE (`storage.js`) top and bottom | "This is the Module pattern — private scope, public API." |
| 1:30–3:00 | `buildAppointmentRecord()` (`appointments.js:206`) | "Factory: one function guarantees every appointment has all fields + fresh ID." |
| 3:00–4:30 | `IntersectionObserver` (`ui.js:691–715`) + scroll the home page | "Observer: the browser notifies us; we react. Built-in, real-world observer." |
| 4:30–6:30 | Trace one manage-page keystroke: event → `manageState` → filter/sort → render | "MVC without a framework — Model, View, Controller are roles, not folders." |
| 6:30–8:30 | The new `RULES` registry + add one rule live (e.g. reason length) | "Strategy: rules are interchangeable objects; the form engine doesn't care which rule runs." |
| 8:30–10:00 | `docs/patterns.md` | "Everything I claimed, with file:line evidence — this is my study sheet." |

---

## 5. Stage C — Weeks 6–8: ES Modules + Modular Events

### 5.1 Learning objectives

- Convert the `window.HMS` namespace architecture to **real ES Modules**
  (`import`/`export`) incrementally, page by page, keeping every feature working.
- Demonstrate **module scope** (no globals), **named exports**, and how import graphs
  replace HTML script ordering.
- Build a small **custom event bus** and route at least one workflow through it
  (modular events), plus re-demonstrate **event delegation** in module code.

### 5.2 Conversion plan (incremental, one file per commit)

Order chosen so each step has zero or one dependency (mirrors today's load order):

| Step | File | From | To | Risk notes |
|---|---|---|---|---|
| 1 | `validation.js` | IIFE + `HMS.validation` | `export const PATTERNS`, `export function isName…` | No dependencies, no events — the safest first module. |
| 2 | `storage.js` | IIFE | `export`ed functions; internal `keys`/`memoryStore` become module-private | Module scope replaces the IIFE's privacy — same visibility rules, now enforced by the language. |
| 3 | `data.js` | IIFE | `export const hospital/departments/doctors/…` | Keep it **free of `window` references** — this deliberately enables Stage E (Node can import the same file). |
| 4 | `ui.js` | IIFE | `export` helpers; internally `import` data | Biggest file — do it in one commit, run harness immediately. |
| 5 | Page modules (`services`, `doctors`, `appointments`, `patients`) | IIFE | `export function initXPage()` | Their `HMS.x.start()` calls become imports in `main.js`. |
| 6 | `main.js` | IIFE + `window.HMS.app` | `import { initServicesPage } …`; `startPage()` switch now calls imported functions | The switch logic itself stays — good teaching continuity. |
| 7 | All six HTML files | 9 `<script src>` tags | **one** `<script type="module" src="js/main.js">` | Imports pull in the rest automatically; order no longer hand-managed. The `<head>` safety-net script stays a **classic** inline script (modules can't be inline without `src`, and the net must work even if modules fail). |

**After step 7:** `window.HMS` is gone from application code; the namespace
demonstration is complete and the concept ("modules are the modern module pattern")
ties directly back to Week 2/3.

### 5.3 Modular events — the custom bus (📅 new in this stage)

- New file `js/events.js`: a ~30-line pub-sub built on **`CustomEvent`/`EventTarget`**
  or a plain listeners array — `on(type, fn)`, `off(type, fn)`, `emit(type, detail)`.
- Rewire one workflow through it, keeping behaviour identical:
  - `appointment:created` → `manage.html` stats refresh (today `refreshManage()` is
    only called on its own page);
  - `patient:registered` → `fillPatientDatalist()` refresh on the booking form;
  - `filters:changed` → optional toast-free state sync.
- Re-demonstrate **delegation** (`appointments.js:608`) unchanged inside module code —
  proves events and modules compose.
- Explain: "A bus means the booking form doesn't need to know the manage page exists.
  It emits a fact; anyone interested subscribes. That's the Observer pattern from
  Weeks 3–4, now with our own implementation."

### 5.4 Files touched

- All nine `js/*.js` files (converted one at a time), new `js/events.js`.
- All six `.html` files' script sections (step 7 only).
- **Not touched:** `css/styles.css`, form field names, localStorage keys/format,
  validation rules, fictional data.

### 5.5 Testing requirements

- ⚠️ **Known limitation:** `jsdom` does **not** execute `<script type="module">`.
  From step 7 onward, the primary regression tool becomes the **real-browser CDP
  harness** (`cdp-shot.js` + new checks): load each page, assert zero console errors,
  drive filters/booking/confirm/cancel through CDP, screenshot desktop + mobile.
- Before step 7, keep using `node test.js` per file-conversion commit.
- Feature parity checklist (run on every page, both harnesses where possible):
  header/footer render, nav active state, burger menu, all filters, booking incl.
  double-booking rejection, patient register + delete, manage confirm/cancel/restore,
  deep links with query params, reveal animations, toasts.

### 5.6 Dependencies & breaking changes

| Dependency / risk | Mitigation |
|---|---|
| **`file://` stops working** — browsers block module imports from `file://` (CORS). Double-clicking `index.html` will show a black/empty page. | Document the new run method in README: `python -m http.server 8080` or the new Stage E server. Keep a "classic scripts" tag (`phase1-classic`) as the emergency fallback. This is the single biggest user-visible change of the semester — announce it in the video. |
| jsdom can't test modules | Real-browser CDP harness (already proven in Phase 1). |
| Missed `window.HMS` reference after conversion | Grep for `HMS.` before deleting the namespace; conversion order (leaf files first) minimises cross-references. |
| Safety-net script expectations | It keys on `window.__HMS_REVEAL_OK`, which the module `main.js` still sets — verify on every page after step 7. |
| Event-bus double-firing after re-render | `off()` before `on()` when rebinding; test booking → manage flow twice in a row. |

### 5.7 Checkpoint strategy

- Branch `feat/es-modules` from `main`.
- One commit per step 1–7 (`modules: convert validation.js`, …). `git bisect`-able.
- Tag `phase1-classic` on the last classic-scripts commit before step 7.
- Merge to `main` only after the CDP parity run passes on all six pages.

### 5.8 Video demo plan (8–10 min)

| Time | Show | Say |
|---|---|---|
| 0:00–1:00 | Before/after of `validation.js` (IIFE → exports) | "Same code; the IIFE's privacy is now real module scope." |
| 1:00–2:30 | DevTools console: a converted module variable is `undefined` | "Modules don't create globals — that's the whole point." |
| 2:30–4:00 | The HTML script section collapsing to one `type="module"` tag | "The import graph replaces hand-ordered script tags." |
| 4:00–5:30 | **The `file://` failure, then the local server working** | "Honest demo of the one breaking change and its fix." |
| 5:30–7:30 | `js/events.js` bus + booking on `appointment.html`, then show updated stats/list | "Modular events: the form emits a fact; subscribers react. No circular references between pages." |
| 7:30–8:30 | Delegated list click still working (confirm/cancel) | "Delegation and modules are orthogonal — both survive." |
| 8:30–10:00 | Full regression run in Chrome (book, filter, confirm, restore) | "Behaviour identical, architecture modern — that's the migration contract." |

---

## 6. Stage D — Weeks 10–12: Backbone.js

### 6.1 Learning objectives

- Explain what Backbone adds over today's code: **Models** (data + change events),
  **Collections** (ordered sets + `sort`/`filter` + change events), **Views** (one
  object per UI region, `$el`, `render()`), **Events** (Backbone's own mixin).
- Configure the environment (vendor files, script order) and integrate with the
  existing ES-module site **without a rewrite**.

### 6.2 Environment setup (📅 dependencies — added here for the first time)

- Download three files into a new `vendor/` folder (local copies, no CDN, so the site
  still works offline and in the lab):
  - `jquery.min.js` (Backbone's DOM layer, required by Views)
  - `underscore.min.js` (Backbone's utility dependency — `_.extend`, `_.each`, …)
  - `backbone.min.js`
- Load them **before** the app's module script in the pages that use Backbone:
  `<script src="vendor/jquery.min.js"></script>` → underscore → backbone →
  `<script type="module" src="js/main.js"></script>`.
- Inside module code, reach the classic globals via a tiny wrapper module
  `js/vendor-libs.js` (`const { Backbone, $, _ } = window;` + re-export) — clean
  teaching moment: "how to use a non-module library from module code."
- This stage also **reintroduces a local-server requirement** for the same reason as
  Stage C (already in place) — and sets up the Stage E Node server as the natural host.

### 6.3 Migration scope — deliberately partial (avoid unnecessary rewrites)

| Feature | Backbone treatment | Why this one |
|---|---|---|
| **Appointments (manage page)** | `Appointment` Model + `Appointments` Collection (with `comparator` for the 4 sort modes) + `AppointmentsView` rendering `#appointments-list` | Most stateful page: it has the `manageState` object, sorting, per-row actions — a textbook Backbone showcase. |
| **Patients list** | `Patient` Model + `Patients` Collection + view | Small, second reinforcement of Model/Collection. |
| Booking form | **Stays vanilla** | Form validation is already excellent; Backbone buys nothing here. Explain this decision — "choosing *not* to rewrite" is part of the marks. |
| Services & Doctors pages | **Stay vanilla** | Read-only `map`/`filter` rendering — no shared state. |

### 6.4 Keeping localStorage behaviour identical — custom `sync`

- Backbone's default `sync` talks to a REST server. We have none yet (Stage E), so:
  **override `Backbone.sync`** (or `Model/Collection.prototype.sync`) to call the
  existing `storage.js` functions — `getAppointments`, `addAppointment`,
  `updateAppointment`, `removeAppointment` — using the model's `id`.
- Result: Backbone models read/write the **exact same versioned keys** as before;
  the vanilla booking form (which still uses `storage.js` directly) and the Backbone
  collection see each other's data. This is the crux of "integrate, don't rewrite."
- Wire the Stage C bus to Backbone: `Backbone.Events` can *be* the app bus
  (`_.extend(HMS.events, Backbone.Events)`) or listen alongside it — one sentence in
  the video connects Weeks 3–4, 6–8 and 10–12 into one Observer story.
- The `appointmentRow()` builder (`appointments.js:456`) moves into the view as
  `template(model.toJSON())` — the row HTML itself survives the migration.

### 6.5 Files touched

- New: `vendor/` (3 files), `js/vendor-libs.js`, `js/backbone/appointment-model.js`,
  `js/backbone/appointments-collection.js`, `js/backbone/manage-view.js`
  (+ optional patient equivalents).
- Edited: `js/appointments.js` (manage section delegates to the view; booking form
  untouched), `manage.html` / `patients.html` script tags.
- **Not touched:** `storage.js` API and keys, booking flow, `css/styles.css` classes
  (the view reuses existing card/row classes), other pages.

### 6.6 Testing requirements

- CDP regression on all six pages (as in Stage C).
- Backbone-specific: change a status via the view → confirm the same record changed in
  `localStorage`; then confirm/cancel via the **old vanilla path** still works → both
  paths share one store.
- Sort modes produce identical order to the pre-Backbone comparator (screenshot diff).
- Double-booking still enforced on the booking form (the untouched vanilla path).

### 6.7 Dependencies & breaking changes

| Dependency / risk | Mitigation |
|---|---|
| **First third-party libraries of the project** (jQuery, Underscore, Backbone) — README's "no dependencies" claim changes | Update README ("vendor copies, loaded locally, no build step"); keep them out of the untouched pages so 4 of 6 pages remain dependency-free. |
| Backbone Views could tempt a full rewrite | Hard scope rule (Section 6.3): only manage + patients list. |
| Two data paths (vanilla + Backbone) over one store | Custom `sync` delegates to `storage.js` — single source of truth. Tested explicitly (6.6). |
| `$`/`_`/`Backbone` globals leaking into module scope | Only via `vendor-libs.js`; never `window.` elsewhere. |
| `render()` vs existing `innerHTML` helpers | View keeps the same row HTML builder — visual diff via screenshots. |

### 6.8 Checkpoint strategy

- Branch `feat/backbone` from post-Stage-C `main`.
- Commits: vendor files → wrapper module → model+collection (no UI yet, console demo) →
  view replaces list rendering → patient equivalents.
- Tag `pre-backbone-manage` before the view swap so the rollback point is one command.
- Merge only after 6.6 passes.

### 6.9 Video demo plan (8–10 min)

| Time | Show | Say |
|---|---|---|
| 0:00–1:30 | `vendor/` folder + script tags + `vendor-libs.js` | "Environment setup — Backbone isn't npm magic, it's three files loaded first." |
| 1:30–3:30 | `Appointment` Model in console: `get`/`set`/`change` event firing | "A Model is data *plus* a change notification — the Observer pattern again." |
| 3:30–5:00 | Collection with `comparator`, `where()`, live sorting on manage.html | "Collection = array + brain: sorting and filtering built in." |
| 5:00–7:00 | The custom `sync` → show a Backbone `save()` writing the same localStorage key the form uses | "No server yet — `sync` is a replaceable adapter. Same keys, same behaviour." |
| 7:00–8:30 | `ManageView.render()`; confirm/cancel a row | "One view object owns one page region; the row template is the old `appointmentRow()` HTML." |
| 8:30–10:00 | Booking form (vanilla) creates an appointment → refresh manage → Backbone list shows it | "Rewrite where it pays, leave alone where it doesn't — integration beats replacement." |

---

## 7. Stage E — Weeks 14–17: Node.js

### 7.1 Learning objectives

- Configure Node.js and explain its core ideas: single-threaded event loop, npm (used
  only lightly), and — the graded core — the **built-in `http` module**.
- Contrast **CommonJS (`require`/`module.exports`)** with the **ES Modules
  (`import`/`export`)** the student already knows from Stage C, and use both.
- Build `server.js`: a static file server for the existing site **plus** a JSON API
  (`/api/...`) that serves the same hospital data — then connect one website feature to
  it, without changing default behaviour.

### 7.2 Proposed server design (built-in modules only — no Express)

New folder `server/` inside the project:

| File | Built-ins used | Responsibility |
|---|---|---|
| `server.js` | `http`, `fs`, `path`, `url` | `http.createServer`, one `request`/`response` handler; route table; MIME types; 404s; starts on port 8080 |
| `server/store.js` | `fs` (promises), `path` | JSON-file persistence (`server/data/appointments.json`) mirroring today's `storage.js` semantics: same record shape, same ID generation, seed-on-first-run |
| `server/router.js` | — (plain JS, CommonJS) | Route table mapping `method + pathname` → handler — a deliberate mirror of `main.js:140`'s `switch`: "a browser router picks a page from an attribute; a server router picks a handler from the URL." |

**API (first version):**

- `GET /api/health` → `{ ok: true }`
- `GET /api/departments`, `GET /api/doctors` → from `js/data.js` (Stage C made it
  window-free so Node can `import` it — this is where that decision pays off)
- `GET /api/appointments` · `POST /api/appointments` · `PATCH /api/appointments/:id` ·
  `DELETE /api/appointments/:id`
- `GET /api/patients` · `POST /api/patients` · `DELETE /api/patients/:id`
- Static: `GET /` and any other path → the real site files, with correct
  `Content-Type`, `404` for missing files, and **path-traversal protection**
  (`path.resolve` + verify the result stays inside the project root).

**Request-handling demo core** (what you must be able to explain):

```js
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith("/api/")) return handleApi(req, res, url);
  return serveStatic(req, res, url);      // the existing website
});
```

### 7.3 Connecting the website to the server (safely)

- New `js/api.js`: a thin `fetch`-based client for `/api/...` (**first `async/await`
  in the project** — new code, so no style clash with the classic codebase).
- Storage becomes **adapter-shaped**: `storage.js` keeps its current API, and one new
  branch — *only when a flag is on* — routes reads/writes through `js/api.js` instead
  of `localStorage`:
  - **Default: flag OFF → behaviour identical to today** (localStorage, works
    offline, works from any static server). This is the non-negotiable constraint.
  - Demo toggle: a small "Cloud demo" checkbox on `manage.html` (or a query param
    `?dataSource=server`) that flips the flag at runtime.
- Teaching line for the video: "The UI asks an *interface* for data, never a specific
  storage. Today the interface is localStorage; with one flag it's our Node server.
  That's exactly why Stage B separated rules from views."

### 7.4 Also demonstrate (Node features, brief)

- Running: `node server.js`, `node --watch`, `node --check`.
- The event loop: one `console.log` ordering demo (`setTimeout` vs sync log).
- `console.time`/timing a request; status codes & headers set by hand
  (`200`, `201`, `400`, `404`, `application/json` vs `text/html`).
- Optional 2-minute `npm init -y` + `"scripts": { "start": "node server.js" }` —
  explains npm without adding any dependency.

### 7.5 Files touched

- New: `server.js` (or `server/` folder), `server/store.js`, `server/router.js`,
  `server/data/*.json` (seeded at runtime, git-ignored or committed as samples),
  `js/api.js`.
- Edited: `storage.js` (one adapter branch only — keys/behaviour preserved),
  `manage.html` (flag toggle), `README.md` (how to run the server).
- **Not touched:** booking/validation/render logic, CSS, other pages, fictional data
  definitions in `js/data.js`.

### 7.6 Testing requirements

- **Unit:** Node's built-in `node:test` runner for `server/store.js` (CRUD + seeding +
  ID generation) and `server/router.js` (route matching, 404, traversal attempts) —
  no test framework to install.
- **Integration:** PowerShell `Invoke-WebRequest` / `curl` script hitting every API
  endpoint, checking status codes and JSON shapes; `POST` then `GET` round-trip.
- **End-to-end (browser):** start server → open `http://localhost:8080` → run the
  full CDP regression (site served by *our* server now) → toggle the server flag on
  manage.html → create + confirm an appointment → verify it appears in
  `server/data/appointments.json` **and** that with the flag off the same actions
  still hit `localStorage` exactly as before.
- **Security spot-check:** `GET /../../windows/win.ini` style requests → 404/400, never
  file contents.

### 7.7 Dependencies & breaking changes

| Dependency / risk | Mitigation |
|---|---|
| Node.js must be installed (LTS) | Week-14 prep step; verify `node -v` in the video's first 30 seconds. |
| Server storage ≠ browser storage (no `localStorage` in Node) | `server/store.js` JSON files replicate the semantics; **keys/records stay shaped identically**. The browser's localStorage remains the default store — nothing migrates. |
| Accidentally making the server mandatory | Flag-off default; README keeps the static-server instructions; the site must still work opened from any static host. |
| Path traversal / MIME bugs | Explicit resolve-check + MIME table; tested in 7.6. |
| CORS | Avoid entirely: the server serves the site itself (same origin). Mention this as the reason no CORS headers are needed — and what they'd be for. |
| CommonJS vs ESM confusion in `server/` | Use **CommonJS for the server files** (`require`) and keep browser files as ES modules — the *comparison itself* is a syllabus talking point. Node can still `import()` the ESM `js/data.js` where needed. |
| Port conflicts | Port from `process.env.PORT || 8080` — one line, good talking point for `process`. |

### 7.8 Checkpoint strategy

- Branch `feat/node-server` from post-Stage-D `main`.
- Commits: store + unit tests → router + unit tests → static serving → API endpoints →
  `js/api.js` + flag integration → README.
- The flag-integration commit is the riskiest; keep it last and separate so reverting
  it alone restores pure-localStorage behaviour.

### 7.9 Video demo plan (8–10 min)

| Time | Show | Say |
|---|---|---|
| 0:00–1:00 | `node -v`, `node server.js`, browser → `localhost:8080` | "Node configured; it's serving the exact same site we've built all semester." |
| 1:00–2:30 | `server.js` request handler + a `console.log` of method/URL while clicking around | "Every click is an HTTP request we can see and answer." |
| 2:30–4:00 | Route table + the `startPage()` switch side by side | "Same idea, server edition: URL → handler." |
| 4:00–5:30 | `GET /api/appointments` in the browser, then `POST` via PowerShell, then `GET` again | "Request handling with real methods and status codes — 200, 201, 404." |
| 5:30–6:30 | `server/data/appointments.json` on disk | "No localStorage here — the server persists to a JSON file with the same record shape." |
| 6:30–8:30 | manage.html with the flag ON: book + confirm, watch the JSON update live | "One interface, two backends — the UI never knew the difference." |
| 8:30–9:30 | Flag OFF → same actions → DevTools localStorage unchanged | "Default behaviour preserved — the constraint we set at the start of the semester." |
| 9:30–10:00 | `node:test` output | "Tests with zero dependencies — Node's built-in runner." |

---

## 8. Checkpoint, branch & backup strategy (global)

> The project is **not yet a git repository**. Establishing history is itself a
> semester deliverable — do it in Stage A, before any stage below edits code.

```
git init
git add -A
git commit -m "Phase 1: complete vanilla site (baseline)"
git tag phase1-classic-baseline
```

| Stage | Branch | Merge gate | Rollback point |
|---|---|---|---|
| A — Fundamentals | (none needed; optional `docs/week2-notes`) | harness passes | baseline tag |
| B — Design patterns | `feat/design-patterns` | `node test.js` + manual validation parity | `git checkout main` |
| C — ES modules | `feat/es-modules` | CDP parity run, all 6 pages, 0 console errors | tag `phase1-classic` (last classic commit) |
| D — Backbone | `feat/backbone` | CDP parity + dual-path storage test | tag `pre-backbone-manage` |
| E — Node server | `feat/node-server` | `node:test` + curl suite + flag-on/off E2E | revert the single flag-integration commit |

**Extra safety (OneDrive caveat):** this folder lives in OneDrive, which can sync-lock
`.git` files. If git ever conflicts with syncing, fall back to **manual checkpoints**:
before each stage, copy the project folder to
`../backups/hms-<stage>-<YYYY-MM-DD>.zip`. Either mechanism satisfies the "backup
before migration" requirement.

**Rules:** never work directly on `main`; every merge is preceded by the Section 9
checklist; tags mark *known-good* states you can demo from under time pressure.

---

## 9. Regression checklist (run before and after every stage)

**Automated (from the external harness folder):**

1. `node test.js` — page loads, filters, validation, booking, double-booking
   rejection, confirm/cancel/delete, ID sequence, restore sample data.
2. `node links.js` — internal links, anchors, script order, CSS references.
3. `node cdp-shot.js <page> <out>.png 1440 900` — desktop screenshots; repeat at
   `390 844` for mobile (used for visual diffs).
4. From Stage C on: CDP console-error check on all six pages (jsdom can't run modules).

**Manual smoke (≈3 minutes, any browser):**

- [ ] Header/footer on every page; burger menu at mobile width.
- [ ] Services: search + category chip + reset + empty state.
- [ ] Doctors: search + department + "available today"; deep link `?department=…`.
- [ ] Appointment: submit empty → 5 errors + summary; invalid email live error;
      valid booking → success panel + ID; conflicting slot → rejected;
      deep link `?doctor=…` pre-selects.
- [ ] Patients: register (with consent) → appears in list; search; delete (with confirm).
- [ ] Manage: stats correct; search; status + department filters; all 4 sorts;
      confirm; cancel (confirm dialog); restore sample data.
- [ ] DevTools → localStorage: versioned keys still present after all of the above.
- [ ] Private-window load: in-memory fallback, no crash.
- [ ] Reveal animations + `prefers-reduced-motion` respected.

**Stage-specific additions:** C → `file://` expected to fail (documented); D → dual-path
storage test (6.6); E → flag-off default test + traversal 404 (7.6).

---

## 10. Traceability matrix — every syllabus topic × status × home

### Week 2 — JavaScript Fundamentals

| Topic | Status | Home (file:line / activity) |
|---|---|---|
| Variables (`const`/`let`) | ✅ | everywhere; `appointments.js:359` |
| Naming conventions | ✅ | `findSlotConflict` `appointments.js:111`, `buildTimeSlots` `data.js:408` |
| Objects | ✅ | `data.js:24` `hospital`; record builders `appointments.js:206` |
| Arrays | ✅ | `data.js:66/193` departments/doctors |
| Functions (declaration, expression, callback) | ✅ | `validation.js` (12 pure), `ui.js:582` callback param |
| Loops (`for`, `for…of`) | ✅ | `data.js:415–417` nested; `for…of` ×10 across 5 files |
| Conditionals (`if/else`, ternary, `switch`) | ✅ | `main.js:141` switch; `appointments.js:456` ternaries |
| Array methods (`map/filter/find/some/reduce/sort/forEach`) | ✅ | `services.js:108/117/153`, `appointments.js:390–410`, `storage.js:121/129` |
| String methods, regex | ✅ | `validation.js:20` `PATTERNS`; `ui.js:115` `escapeHtml` |
| JSON, localStorage | ✅ | `storage.js:43–74` |
| URL query parameters | ✅ | doctors/appointment deep links |
| `Set`/`Array.from` | ✅ | `data.js:432` |
| Arrow functions | 📅 | Stage A `fundamentals-lab.js`; adopted in Stages C/E |
| Template literals | 📅 | Stage A lab; adopted in Stage C views |
| Spread/rest, destructuring, default params | 📅 | Stage A lab (explain; optional adoption Stage C) |

### Weeks 3–4 — Design Patterns

| Pattern | Status | Home |
|---|---|---|
| Module (IIFE + namespace) | ✅ | all 9 JS files (`window.HMS` at each top) |
| Singleton | ✅ | `storage.js` |
| Factory | ✅ (naming 🛠) | `appointments.js:206`, `data.js:408`, card builders |
| Observer (built-in) | ✅ | `ui.js:708` `IntersectionObserver`; DOM events ×30 |
| Observer (event delegation) | ✅ | `appointments.js:608`, `patients.js:256`, `services.js:188` |
| MVC (informal) | 🛠 | Model `data.js`+`storage.js` / View `render*` / Controller `init*`+`manageState` — formalize doc in Stage B |
| Strategy | 📅 | Stage B `RULES` registry in `validation.js` (additive) |
| Custom Observer / event bus | 📅 | Stage C `js/events.js` |

### Weeks 6–8 — ES Modules & Modular Events

| Topic | Status | Home |
|---|---|---|
| Namespace architecture ready for modules | ✅ | 1:1 file layout; README §5.3 |
| `import`/`export` conversion | 📅 | Stage C steps 1–7, leaf files first |
| Module scope (no globals) | 📅 | Stage C (demo: module variable invisible in console) |
| `type="module"` + local-server requirement | 📅 | Stage C step 7 + README run-method update |
| Custom event bus (`on`/`off`/`emit`) | 📅 | Stage C `js/events.js`; `appointment:created`, `patient:registered` |
| Event delegation in module code | ✅ 🛠 re-demo | `appointments.js:608` survives conversion |

### Weeks 10–12 — Backbone.js

| Topic | Status | Home |
|---|---|---|
| Environment (jQuery + Underscore + Backbone, local vendor) | 📅 | Stage D `vendor/` + `js/vendor-libs.js` |
| Model (`get/set/change` events) | 📅 | Stage D `js/backbone/appointment-model.js` |
| Collection (`comparator`, `where`, reset) | 📅 | Stage D `appointments-collection.js` |
| View (`$el`, `render`, events hash) | 📅 | Stage D `manage-view.js` reusing `appointmentRow()` HTML |
| Backbone.Events integration | 📅 | Stage D — bus + Backbone share one Observer lineage |
| Custom `sync` → localStorage | 📅 | Stage D crux: wraps `storage.js`, same keys |
| Partial migration rationale | 📅 | manage + patients only; booking/services/doctors stay vanilla (explain why) |

### Weeks 14–17 — Node.js

| Topic | Status | Home |
|---|---|---|
| Node setup & features (event loop, `process`, `node --watch`) | 📅 | Stage E §7.2, §7.4 |
| CommonJS vs ESM | 📅 | Stage E: server in `require`, browser in `import` — compared on camera |
| Built-in `http` server | 📅 | Stage E `server.js` (`createServer`, request/response, status codes, MIME) |
| Routing / request handling | 📅 | `server/router.js` mirroring `main.js:140` switch |
| File system persistence for server | 📅 | `server/store.js` JSON files, same record shape |
| JSON API (`/api/appointments`, `/api/patients`, …) | 📅 | Stage E §7.2 |
| Connect website to server (`fetch`, `async/await`) | 📅 | Stage E `js/api.js` + **flag-off default**; `js/data.js` importable thanks to Stage C |
| Security (path traversal, same-origin/CORS) | 📅 | resolve-check + 404 tests (7.6) |
| Built-in test runner (`node:test`) | 📅 | Stage E unit tests, zero installs |

---

## 11. What must never change (semester-wide constraints)

1. **Features:** all six pages and every behaviour in README §4 keep working after
   every stage (verified by Section 9).
2. **Fictional data & disclaimer:** hospital name, doctors, patients, footer
   disclaimer stay fictional; no real personal data, ever.
3. **localStorage behaviour:** versioned keys, seeding on first run, in-memory
   fallback, and reset-to-sample-data semantics are preserved. Stages D and E wrap
   this layer; they do not replace it.
4. **Validation:** the same rules and messages (same fields rejected, same errors
   shown) — the Stage B registry delegates to the existing rule functions.
5. **Responsiveness & accessibility:** no stage may regress the mobile layout,
   keyboard use, `aria-*` wiring, or reduced-motion support (visual diffs in 9).
6. **Beginner-explainability:** every new construct (modules, bus, Backbone, `http`)
   must be explainable in the plain-English style used in this document — if a change
   can't be explained in a few sentences, it's over-engineered for this course.
