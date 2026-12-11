# Campus Navigator

**Smart Campus Assistance and Navigation System with Integrated Academic Information and Digital Notifications**

Vidyavardhaka College of Engineering (VVCE), Mysuru — Mini Project
Team: Mahalakshmi M (4VV24CI094) · Nagasiri Mourya K N (4VV24CI111) · Nandan S V (4VV24CI114)
Guide: Prof. Megha V, Assistant Professor, Dept. of ISE, VVCE
Category: Automation of Administrative and Academic Tasks at VVCE · SDG 4 (Quality Education) · SDG 9 (Industry, Innovation and Infrastructure)

Campus Navigator brings campus services into one platform instead of many:

1. **Campus navigation** — search classrooms, laboratories, departments, offices, seminar halls, the library and other facilities.
2. **Interactive map + route finding** — pick a start and destination; the shortest walking route is calculated with **Dijkstra's algorithm** and drawn on the campus map.
3. **Laboratory timetable** — filter by semester + section + day to see lab name, subject, timings and location.
4. **Faculty announcement portal** — faculty publish announcements targeted at one student group (e.g. *5th Sem, Section B, AI/ML*) for extra classes, cancellations or room changes — instead of depending on WhatsApp groups.
5. **Student notifications & reminders** — students see announcements for their group, with extra classes flagged as reminders.
6. **Direct navigation from announcements / timetable** — e.g. a class shifted from Room 201 to the AI/ML Laboratory: tap **Navigate** on the announcement and the map opens with the route to the new room.
7. **Campus-space status + library info** — library hours and open/closed status, seminar hall / interactive classroom status.

## Tech stack (as per approved synopsis)

| Layer | Technology | Owner |
|---|---|---|
| Frontend | React.js (Vite) | Nandan |
| Backend | Python + FastAPI | Teammate |
| Database | MySQL | Teammate |

## Division of work ⭐ (updated)

| Part | Who | Status in this package |
|---|---|---|
| **Frontend (React UI) + everything else** | **Nandan** | ✅ Complete in this package |
| **Backend (FastAPI)** | **Teammate** | Specified exactly in `API_CONTRACT.md` |
| **Database (MySQL)** | **Teammate** | Specified in `database/schema.sql` + `database/DB_CONTRACT.md` |

An earlier build of a FastAPI backend + SQLAlchemy models exists in the
project history and now serves **only as the spec source** for
`API_CONTRACT.md` — the shapes in that file (endpoints, query params, JSON)
are exactly what the frontend calls. The teammate's backend just has to
match the contract; the database just has to match `database/DB_CONTRACT.md`.

So the frontend package is **demo-complete on its own**: it runs standalone
in demo mode (below) and switches to the real backend by config only.

## Project structure (this package)

```
campus-navigator/
├── README.md
├── API_CONTRACT.md        <- exact API spec for the teammate's backend ⭐
├── database/
│   ├── schema.sql         <- MySQL DDL for all tables
│   └── DB_CONTRACT.md     <- contract for the teammate building the database ⭐
└── frontend/              <- React UI (Nandan's deliverable)
    ├── .env.example       <- copy to .env; demo-mode / backend switches
    └── src/
        ├── api.js         <- central client: API mode + demo-mode fallback
        ├── mockData.js    <- sample seed data used in demo mode
        ├── mockEngine.js  <- in-browser mock of the API (same semantics)
        ├── route.js       <- client-side Dijkstra (demo mode only)
        ├── portals.js     <- portal config, role check, hidden-link rule
        ├── notifications.js <- "new notifications" counting (badge)
        ├── App.jsx
        └── pages/         <- Login (public Student Login; hidden
                              Teacher Login via #/teacher), Dashboard,
                              Map, Timetable, Announcements,
                              Notifications, Spaces
```

---

## Run the demo — frontend only, ONE terminal ⭐

This is all you need for the **20 Nov demo**, even if the backend isn't
ready. You need Node.js installed.

```bat
cd campus-navigator\frontend
copy .env.example .env
npm install
npm run dev
```

Open **http://localhost:5173** in the browser.

### Demo mode — how it works (honest by design)

The `.env.example` defaults to `VITE_USE_MOCK=true`, and the mode rule is:

1. `VITE_USE_MOCK=true` → **demo (mock) mode is forced**: no backend calls
   at all. The app runs entirely in the browser on built-in **sample seed
   data** (`src/mockData.js`, mirroring the backend seed: 14 locations,
   23 map edges, 8 timetable rows, 4 announcements, 2 demo users) with a
   client-side Dijkstra (`src/route.js`).
2. `VITE_USE_MOCK=false` → the app probes `GET {VITE_API_URL}/api/health`
   once. If the backend answers, it uses the real API. **If the backend
   can't be reached, it automatically falls back to demo mode** for that
   session (including mid-session network failures).
3. Whenever demo mode is active, an orange **"Demo mode — sample data"**
   badge is shown on screen (login page + top bar) — so nobody mistakes
   sample data for live data during the demo.

### Three sites — a public Student Site, a HIDDEN Teacher Site & an open Hackathon Visitors site (no registration)

Like the real world, students only ever see **one** site:

- **🎓 Student Site (public)** — opening **http://localhost:5173** shows
  the **Student Login** directly. Students search places, get routes,
  check the lab timetable, and read announcements and notifications.
  **Nothing on the student side shows, links to, or even mentions a
  teacher login** — no teacher card, no button, no "switch site" link.
- **👩‍🏫 Teacher Site (hidden)** — teachers reach their login **only**
  through a secret link known to faculty:

  > **Teachers: open http://localhost:5173/#/teacher** — this link is
  > shared only with faculty; it does not appear anywhere on the
  > student site.

  The Teacher Login page has its own demo hint and a "← Back to Student
  Site" link (the only place that navigates away from it). After login,
  teachers post announcements and view classes/spaces, the map and
  timetables; their sidebar shows their posts under **"📋 My
  Announcements"** and their Dashboard has a prominent **Post an
  Announcement** card. On the hosted site the same rule applies — the
  secret link is `<deployed-URL>/#/teacher`.
- **🏆 Hackathon Visitors site (open, no login)** — people visiting the
  college for a hackathon open **http://localhost:5173/#/hackathon**.
  No login: they get the hackathon venue (Sports Complex), the campus
  map with walking routes, and useful places (food, first aid, bank). It uses only the
  backend's public read endpoints, so it works with no account. Share
  this link with participants; on the hosted site it is
  `<deployed-URL>/#/hackathon`.

**There is no registration / sign-up anywhere in the UI.** Accounts are
pre-created (seeded in the teammate's database — see `API_CONTRACT.md`);
users only log in. Each login also **enforces its role**: the Student
Login accepts only student accounts and the Teacher Login only teacher
accounts. Logging in on the wrong one clears the session and shows a
clear error (e.g. *"This is a student account — please use the Student
Site login."*). The top bar always shows a **Student Portal / Teacher
Portal** chip so it is obvious which site you are on.

In demo mode everything in the flow works: demo-user login, search, routes,
timetable filters, faculty posting (the new announcement appears in the
student feed and in Notifications **for that browser session** — mock state
is in-memory and resets on reload), notifications and spaces.

### Student notifications — updates from time to time

Students should not have to keep checking manually, so the Student Site
**watches for new announcements**:

- The **🔔 Notifications** nav button shows a **red count badge** of
  *new* notifications (posted after the last time the student opened
  the Notifications page — tracked per user in the browser).
- While a student is logged in, the app **re-checks every 30 seconds**,
  so a teacher's fresh post appears as a badge without a page reload.
- Opening the **Notifications page** marks everything as seen (badge
  clears to 0). The page also has a **↻ Refresh** button and a
  **"Last updated HH:MM:SS"** line.
- In **API mode** this is real-time across devices (data comes from the
  backend). In **demo/mock mode** the data lives in one page-load's
  memory, so the badge reflects posts made in that same browser
  session — cross-tab real-time updates are API-mode only.

### Logins (wave-1 real data, 2026-12-08)

| Site | How to open it | Login | Password | Who |
|---|---|---|---|---|
| Student Site | http://localhost:5173 (the normal link) | Your USN (e.g. 4VV24CI114) or login-ID email (4vv24ci114@vvce.ac.in) | Your USN | 360 students: 5th sem 4VV24CI001–180, 3rd sem 4VV25CI001–180 (sections A/B/C of 60) |
| Teacher Site (role `faculty`, hidden) | http://localhost:5173/#/teacher (secret link) | Faculty email (e.g. pramilarm@vvce.ac.in) | `Vvce@prof` (same for all teachers; first login forces a reset) | 28 faculty |
| Hackathon Visitors site (no login) | http://localhost:5173/#/hackathon | — | — | Visitors |

Each account works **only on its own site** — the other site's login
rejects it (role enforcement, see above). Student mailboxes are
admission-order based and not collected: announcement **mail goes to the
class CR** (who forwards it), while every student gets the in-app
notification. CR flags are set from the CR details file. The timetable is
the real Odd Sem 2026-27 timetable (5th + 3rd sem); BCIXX504 (Cloud /
Crypto) stays combined until its allocation hold is released.

**Demo flow to rehearse:** open **http://localhost:5173** → you land
straight on the **Student Login** → login as **student** → Dashboard
shows the room-change announcement → open **Announcements** → tap
**Navigate** on "Room change – ML class shifted" → the map opens with
the route drawn (Main Gate → AI/ML Laboratory, 510 m) → check **Lab
Timetable** (5 / B / Monday = Machine Learning Lab, 10 AM–12 PM) →
**Spaces** for library hours → open **Notifications** (the nav badge
clears). Then logout, open the **secret teacher link
http://localhost:5173/#/teacher** → login as **faculty** → post a new
announcement for 5 / B / AI/ML → login as student again → within ~30 s
the **🔔 Notifications badge** shows the new post (badge/polling —
API mode; in demo mode use the same browser session), and it appears in
Announcements and Notifications. (Try the wrong login once: the student
account on the teacher link is rejected with a clear message — that is
the role check working. Notice the student side never shows the teacher
link anywhere.)

## Connect the real backend (when the teammate's is ready)

No code changes — configuration only (full checklist in `API_CONTRACT.md`):

1. Teammate runs the backend on port 8000 and confirms
   `http://localhost:8000/api/health` returns `{"status":"ok"}`.
2. Edit `frontend/.env` to exactly:

   ```
   VITE_API_URL=http://localhost:8000
   VITE_USE_MOCK=false
   ```

3. Restart `npm run dev` (Vite reads `.env` only at startup).
4. The **"Demo mode" badge disappears** = the frontend is now on the real
   backend + MySQL data. In API mode the **backend** computes routes
   (server-side Dijkstra); the client-side Dijkstra is demo-mode only.

## What is done (50% demo) vs remaining

**Done for the 50% review (20 Nov):** complete React frontend — a
public Student Site and a hidden Teacher Site (teacher login only via
the secret `/#/teacher` link, never shown to students), each login
with role enforcement (no registration — accounts are pre-created),
student notifications with a new-items badge + 30-second refresh,
location search, SVG campus map + Dijkstra route finding,
lab timetable with filters, faculty announcement portal with group
targeting, student notifications/reminders, direct Navigate from
announcements & timetable, spaces + library status page; standalone demo
mode so the demo never depends on the backend being up; `API_CONTRACT.md`
for the backend and the MySQL schema + DB contract for the database.

**Remaining for the final version:** teammate's FastAPI backend + MySQL
connected via the contract (config switch above), replace sample map
coordinates/edges with the real VVCE campus layout and full location list,
real timetables + announcements data, real-time space-status updates,
push/email reminders, and hosting (below).

## Honest limits

- The map layout is a **sample** VVCE-style layout, not surveyed real
  positions; coordinates come from the `locations` data (`x_coord`/`y_coord`).
- Demo-mode data is the **sample seed data**, in-memory only: faculty posts
  made in demo mode live for the browser session and are lost on reload.
  Nothing in demo mode is stored on a server. Consequently the student
  notification badge's 30-second polling reflects the same browser
  session in demo mode; **cross-tab / cross-device real-time updates
  work in API mode only**.
- The MySQL path has **not been live-tested from this frontend package** —
  the integration is a config switch against `API_CONTRACT.md`, to be
  verified once with the teammate's backend using the checklist above
  (route = 510 m, timetable 5/B/Monday = 1 row are the reference checks).

## Hosting (after the localhost demo)

- **Frontend:** Render Static Site (or similar) — build `npm run build`,
  publish `frontend/dist`, set `VITE_API_URL` to the hosted backend URL and
  `VITE_USE_MOCK=false` at build time. The hidden teacher link works the
  same on the deployed URL: `<deployed-URL>/#/teacher`, shared only with
  faculty.
- **Backend + Database (teammate):** Render Web Service + a cloud MySQL
  (e.g. Aiven or Railway free tier) created from `database/schema.sql`.
  (Render itself does not offer free MySQL.)

## Current backend dataset (wave 1, 8 Dec 2026)

For this backend's MySQL: run **`database/MYSQL_WORKBENCH_FULL.sql`** in
MySQL Workbench — 57 locations, 87 routes, 379 users (360 students +
19 faculty), 145 real timetable rows, 3 sample announcements. Verify line
at the end prints 57 / 87 / 379 / 145 / 3. `backend/seed_full.py` seeds
the same data. The teammate-format files below are the older handover
format (locations/routes only matter there now).

## Final MySQL database (added 9 Nov 2026)

For the teammate's MySQL: run **`database/CAMPUS_NAVIGATOR_FINAL_DB.sql`** ALONE in
MySQL Workbench. It creates the complete `campus_navigator` database by itself
(21 locations with map coordinates, 33 walking routes, Central Library, AI & ML
Laboratory, Mon-Fri timetable for 5th Sem B AI/ML, demo users with real bcrypt
hashes for student123 / faculty123, room-change announcement + notification).
Do NOT run it together with the starter SQL or any other seed file — it drops
and recreates all tables. `database/schema.sql` + `DB_CONTRACT.md` remain the
reference contract for the backend's own ORM models.

**Add-on (same evening):** after the final DB above, also run
**`database/CAMPUS_NAVIGATOR_ADD_BLOCK_ROOMS.sql`** — it adds the 35 real
block-floor locations from the VVCE floor directories (ISE / G Block Basic
Science / H Block / M Block), taking locations to 56 and routes to 68.
Run order is fixed: FINAL_DB first, ADD_BLOCK_ROOMS second. Central Library
stays a standalone location; Basic Science is G Block.

## MySQL setup (MySQL Workbench) — the project's database

1. Open MySQL Workbench and connect to your local MySQL server.
2. Open **`database/MYSQL_WORKBENCH_FULL.sql`** and run it completely.
   It creates the `campus_navigator` database, all tables and ALL data
   (57 locations, 87 routes, Mon–Fri 5/B AI/ML timetable, 3 announcements,
   2 demo users). No seed script is needed afterwards.
3. In `backend/.env` keep the line
   `DATABASE_URL=mysql+pymysql://root:<your MySQL password>@localhost:3306/campus_navigator`
   (template is in `backend/.env.example`).
4. Start the backend (`uvicorn main:app --reload --port 8000`), then the
   frontend (`npm run dev`). Everything now reads/writes MySQL.

## One-click start (Windows)

Double-click **`start.bat`** in the project root. It checks the two `.env`
files (first run: it creates them and opens `backend/.env` so you can put
your MySQL password in), then opens the two server windows for you —
backend via `start_backend.bat`, frontend via `start_frontend.bat` — and
opens http://localhost:5173 in the browser. Keep both server windows
open while using the project; close them (or Ctrl+C) to stop.
