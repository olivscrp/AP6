# Meridian Health Hospital — Hospital Management Website

A complete, responsive **hospital management website** built with **HTML5, CSS3 and vanilla
JavaScript (ES6+)** for the AP6 (Advanced Programming 6) course.

> **Important:** Meridian Health Hospital is *fictional*. This project does **not** provide
> real medical services, and it must **not** be used to store real patient information.
> All doctors, patients, appointments and contact details are sample data created for the
> course. Records are saved only in your own browser (`localStorage`) — nothing is uploaded
> anywhere.

---

## 1. How to run it

There is **no build step, no framework and no server required**.

### Option A — simplest (double click)
1. Open the project folder.
2. Double-click **`index.html`** — it opens in your browser (Chrome, Edge or Firefox).

### Option B — local development server (recommended for the demo)
Any static server works. Two easy choices:

```powershell
# Python (usually pre-installed)
python -m http.server 8080

# …or Node (if you have it)
npx serve .
```

Then open <http://localhost:8080>.

> The whole site is linked with plain relative URLs, so it works identically from
> `file://` and from a local server.

---

## 2. Project structure

```
│
├── index.html            Home: introduction, services preview, doctors preview,
│                         operating hours, contact info, emergency contact
├── services.html         All 12 departments — live search + category filter
├── doctors.html          Doctor directory — search, department & availability filters
├── appointment.html      Appointment booking form (validated, saved to localStorage)
├── patients.html         Patient registration form + list of saved demo patients
├── manage.html           Appointment management: view / search / filter / sort /
│                         confirm / cancel + statistics
│
├── css/
│   └── styles.css        Complete design system (tokens → components → pages →
│                         responsive rules), organised in 15 numbered sections
│
├── js/
│   ├── data.js           ALL sample data: hospital info, departments, doctors,
│   │                     time slots, operating hours, seed appointments/patients
│   ├── storage.js        localStorage read/write, ID generation, seeding, reset
│   ├── validation.js     Pure validation rules (returns messages, shows nothing)
│   ├── ui.js             Shared UI: icons, header/footer, toasts, field errors,
│   │                     live validation binding, formatting, counters
│   ├── services.js       Services page + home preview rendering and filters
│   ├── doctors.js        Doctor directory rendering and filters
│   ├── appointments.js   Booking form logic + appointment management logic
│   ├── patients.js       Patient registration logic + patient list rendering
│   └── main.js           Bootstrap: seed data → render header/footer → start the
│                         current page → shared effects (the mini "router")
│
└── README.md
```

### Load order (this matters)
Every page loads the scripts **in dependency order**, at the end of `<body>`:

```
data.js → storage.js → validation.js → ui.js → services.js → doctors.js
        → appointments.js → patients.js → main.js
```

Each file attaches itself to one global namespace: `window.HMS`.
`data.js` creates it, every other file adds to it (`HMS.storage`, `HMS.ui`, …).
This is the **module/namespace pattern** and makes the later move to ES Modules trivial.

---

## 3. Where each JavaScript syllabus concept appears

| Concept | Where to find it |
|---|---|
| Variables (`const` / `let`) | everywhere; e.g. `HMS.appointments.manageState` |
| Naming conventions (camelCase, descriptive names) | all files — `findSlotConflict`, `populateDoctorSelect` |
| Objects | `data.js` → `hospital`, every doctor/appointment record |
| Arrays | `data.js` → `departments`, `doctors`, `timeSlots` |
| Functions (declaration, expression, arrow-style callbacks) | `ui.js`, `validation.js` |
| Loops (`for…of`, nested `for`) | `data.js → buildTimeSlots()`, `storage.generateId()` |
| Conditionals (`if/else`, ternary, `switch`) | `main.js → startPage()`, `appointments.js → appointmentRow()` |
| Array methods (`map`, `filter`, `find`, `some`, `forEach`, `reduce`, `sort`, `slice`) | `services.js`, `doctors.js`, `appointments.js`, `patients.js` |
| DOM manipulation (`innerHTML`, `createElement`, `textContent`, `classList`, `dataset`) | `ui.js`, all page modules |
| Event handling (`submit`, `input`, `change`, `click`, `focusout`, **event delegation**) | `appointments.js` (delegation on the list), `ui.bindLiveValidation()` |
| String methods & template-free concatenation | `ui.escapeHtml`, `validation` patterns |
| Regular expressions | `validation.js → PATTERNS` |
| `localStorage` persistence | `storage.js` |
| JSON (`JSON.parse` / `JSON.stringify`) | `storage.js` |
| URL query parameters (`URLSearchParams`) | `doctors.html?department=…`, `appointment.html?doctor=…` |
| Error handling (`try/catch`) | `storage.js`, `data.js` date helpers |
| ES6 extras: `Set`, spread, destructuring-ish usage, `const`, default params | `data.getServiceCategories()`, `ui.$$` |

**Extra concepts worth mentioning in the video**
- **Separation of concerns:** *data* (data.js) → *persistence* (storage.js) → *rules*
  (validation.js) → *presentation* (ui.js) → *page logic* (services/doctors/appointments/
  patients) → *bootstrap* (main.js).
- **XSS protection:** every piece of user input goes through `ui.escapeHtml()` before it
  is inserted with `innerHTML`.
- **Accessibility:** labels, `aria-invalid`, `aria-describedby`, `role="alert"` summaries,
  skip link, focus management, keyboard-friendly controls, `prefers-reduced-motion`.
- **Double-booking prevention:** `findSlotConflict()` uses `Array.find()`.

---

## 4. Features checklist (initial version)

- [x] Home page — introduction, services, operating hours, contact info, emergency contact
- [x] Services page — 12 departments, live search + category filter + reset + empty state
- [x] Appointment booking — name, phone, email, department, doctor, date, time, reason
      with live validation, dependent department → doctor drop-down, date limits,
      double-booking check, success panel with appointment ID
- [x] Doctor directory — search, department filter, "available today" filter, availability
      day chips, fee/experience, deep links into the booking form
- [x] Patient registration — name, age, gender, blood group, phone, optional email,
      address, allergies, consent + validation + saved list with search & delete
- [x] Appointment management — statistics, search, status/department filters, sort,
      confirm, cancel (with confirmation), restore sample data
- [x] Interactive navigation — sticky header, active states, mobile burger menu,
      in-page section spy on the home page
- [x] Success/error feedback — field errors, form summary boxes, toast notifications
- [x] `localStorage` persistence with first-run seeding and an in-memory fallback
- [x] Fully responsive (desktop → tablet → phone)
- [x] Fictional data only + visible disclaimer in the footer

---

## 5. How to add features in later semester activities

The structure is intentionally ready for the rest of the syllabus:

1. **New page** → copy any `.html` file, change `data-page`, add the page id to
   `HMS.data.navItems`, and add a `case` in `main.js → startPage()`.
2. **New data** → add it to `data.js` (never inside rendering code).
3. **ES Modules** → change each IIFE to `export`/`import`, add `type="module"` to the
   script tags, and remove `window.HMS` (the file layout stays the same).
4. **Design patterns** → `storage.js` is already a *module*; it can become a
   *singleton/DAO*; `ui.js` helpers are ready to become *helpers/strategies*;
   validation rules are pure functions → ideal for a *strategy pattern*.
5. **Modular events** → replace the inline listeners with a tiny event bus
   (`HMS.events.on("appointment:created", …)`).
6. **Backbone.js** → models/collections can wrap `storage.getAppointments()`;
   views can replace the `render*()` functions one page at a time.
7. **Node.js HTTP module** → `main.js`'s page switch mirrors a server router; the same
   `data.js`/`storage.js` can be `require`d by a small `server.js` that serves these
   static files and exposes `/api/appointments`.

### Testing
A temporary `jsdom` harness was used during development to load every page and check for
runtime errors, plus all filters, forms, validation, confirm/cancel and persistence.
It lives **outside** this project folder, so the project itself stays dependency-free.

---

## 6. Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari). Uses `IntersectionObserver`,
`URLSearchParams`, `localStorage` and ES2015+ syntax. If `localStorage` is blocked
(private mode), the site automatically falls back to an in-memory store for the session.
