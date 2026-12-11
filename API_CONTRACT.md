# API Contract — Campus Navigator (for the backend teammate)

This is the exact contract the **React frontend** is built against. It was
extracted from the reference implementation (`backend/main.py` +
`backend/models.py` — that code is the spec; the deliverable split is:
**teammate = MySQL database + FastAPI backend, Nandan = frontend + all else**).

If the backend implements these endpoints with these shapes, the frontend
works with **zero frontend code changes** — just the `.env` switch in the
integration checklist at the bottom. Database tables/columns: see
`database/schema.sql` + `database/DB_CONTRACT.md`.

---

## Base URL & general rules

| Item | Value |
|---|---|
| Base URL (local) | `http://localhost:8000` (frontend reads it from `VITE_API_URL`) |
| Content type | `application/json` for all requests and responses |
| Auth header | `Authorization: Bearer <token>` — token comes from the login response |
| CORS | **Required:** allow origin `http://localhost:5173` (and `http://127.0.0.1:5173`), all methods/headers. Without CORS the browser blocks every call. |
| Errors | FastAPI style: `{ "detail": "<message>" }` with the HTTP status below. The frontend displays `detail` to the user, so keep messages human-readable. |

### Error codes used by the frontend flows

| Status | Where | Example `detail` |
|---|---|---|
| 400 | Post announcement, bad type | `Invalid announcement type` |
| 400 | Post announcement, bad location | `location_id does not exist` |
| **401** | Login, wrong email/password | `Invalid email or password` |
| **401** | Protected endpoint, no/invalid token | `Login required` / `Invalid token` |
| **403** | Student tries to post an announcement | `Only faculty can post announcements` |
| 404 | Location / route ids not found | `Location not found` / `Start or destination not found` |
| 404 | Route has no path | `No path found between these locations` |

### Shared object shapes

**User** (login/me response — note `token` is included on login):

```json
{ "id": 114, "name": "4VV24CI114", "email": "4vv24ci114@vvce.ac.in",
  "role": "student", "semester": 5, "section": "B", "branch": "AI/ML",
  "usn": "4VV24CI114", "is_cr": false, "token": "<opaque-token-string>" }
```

`role` is exactly `student` or `faculty`, and the login response **MUST
include `role`** — the frontend's two-portal separation depends on it: the
**Student Site** login accepts only `role: "student"` and the **Teacher
Site** login accepts only `role: "faculty"`; a mismatch is rejected in
the UI with a clear error. `semester`/`section`/`branch` may be `null`
(faculty have no semester/section).

**The Teacher Site is hidden (frontend routing detail — no backend
impact):** the public URL shows only the Student Login. Teachers open
their login via the secret link **http://localhost:5173/#/teacher**
(on the deployed site: `<deployed-URL>/#/teacher`), shared only with
faculty; it does not appear anywhere on the student site. The backend
needs no special endpoint for this — it is the same `POST
/api/auth/login`, and separation is enforced on the returned `role`.

**Location** (used in locations, spaces, and inside route responses):

```json
{ "id": 9, "name": "Central Library", "type": "library",
  "description": "Central library - books, journals and digital library",
  "building": "Library Block", "floor": "Ground",
  "x_coord": 680.0, "y_coord": 250.0,
  "status": "Open", "opening_hours": "8:00 AM - 8:00 PM",
  "updated_at": "2026-11-07T10:00:00" }
```

- `type` ∈ `classroom | laboratory | department | office | seminar_hall | interactive_classroom | library | facility`
- `x_coord`/`y_coord`: SVG map coordinates, viewBox `0 0 1000 600`.
- `status` ∈ `Open | Closed | In Use | Available`.
- `updated_at` may be `null`.

---

## Endpoints

### 1. `GET /` and `GET /api/health`

- `GET /` → `{ "app": "Campus Navigator API", "status": "running", "docs": "/docs" }`
- `GET /api/health` → `{ "status": "ok" }`
  The frontend probes this once on load to decide API mode vs demo mode.

### 2. Registration — **NOT part of the UI contract** (optional)

The frontend has **no registration / sign-up** — it is login-only. The
public site shows only the Student Login; the Teacher Login is hidden
behind the secret `/#/teacher` link (see the User shape note above).
Accounts are **pre-created**:
seeded in the database by the backend/DB owner (see
`database/DB_CONTRACT.md`).

- The backend does **NOT** need to implement `POST /api/auth/register`
  for the UI — it is removed from the required endpoint list. If an
  internal/admin version exists, the UI never calls it.
- Whoever seeds/creates the user rows must set `role` correctly
  (`student` or `faculty`) plus the student's `semester`/`section`/`branch`,
  because portal login is enforced on `role`.
- Passwords must be stored hashed (see DB contract: `salt$pbkdf2_hash`),
  never plain text.

### 3. `POST /api/auth/login`

Request: `{ "email": "4VV24CI114", "password": "4VV24CI114" }` — the `email`
field accepts a student's USN, their login-ID email
(`4vv24ci114@vvce.ac.in`), or a faculty email; matching is
case-insensitive. User objects also carry `usn` (students), `is_cr`
(class representative — announcement mail goes to the class CR) and
`must_change_password`. Seeded accounts start with a temporary password
(students: their USN) and `must_change_password: true`; the UI then
forces a reset via `POST /api/auth/change-password`
`{ "current_password": ..., "new_password": ... }` (new password 8+
chars, different from current, never the USN; stored only as a PBKDF2
hash; returns the user with a fresh token and the flag cleared).
Response `200`: **User** object with a fresh `token`.
Failure: `401 { "detail": "Invalid email or password" }`.

### 4. `GET /api/auth/me`  🔒 auth required

Response: **User** object (no token field).

### 5. `GET /api/locations?q=&type=`

Query params (both optional):

| Param | Meaning |
|---|---|
| `q` | case-insensitive substring match on `name` |
| `type` | exact match on the location `type` |

Response: array of **Location**, ordered by `name`.

### 6. `GET /api/locations/{id}`

Response: one **Location**. Unknown id → `404`.

### 6b. `GET /api/edges`

All walking paths (the undirected `map_edges` graph), for drawing the
path network on the map page.

Response: `[ { "from_location_id": 1, "to_location_id": 3, "distance_m": 105.48 }, ... ]`

### 7. `GET /api/route?from_id=&to_id=`

Shortest walking route, computed server-side with **Dijkstra** over the
undirected `map_edges` graph.

Response:

```json
{ "from": { "...Location (Main Gate)..." },
  "to":   { "...Location (AI/ML Laboratory)..." },
  "total_distance_m": 510.0,
  "path": [ { "...Location..." }, "... in walking order ..." ] }
```

Reference check (seed data): Main Gate → AI/ML Laboratory =
**510.0 m** via Administrative Block → CSE Department → ISE Department.
Unknown id → `404`; disconnected pair → `404 No path found...`.

### 8. `GET /api/timetable?semester=&section=&day=&branch=`

Query params (all optional, combined as AND filters):

| Param | ⚠️ Exact name | Matched against |
|---|---|---|
| `semester` | `semester` | row `semester` (int) |
| `section` | `section` | row `section` (upper-cased before compare) |
| `day` | **`day`** — not `day_of_week` | row `day_of_week` (`Monday`…`Saturday`) |
| `branch` | `branch` | row `branch` |

Response: array of

```json
{ "id": 1, "semester": 5, "section": "B", "branch": "AI/ML",
  "day_of_week": "Monday", "subject": "Machine Learning Lab",
  "lab_name": "AI/ML Laboratory", "location_id": 5,
  "location_name": "AI/ML Laboratory",
  "start_time": "10:00 AM", "end_time": "12:00 PM" }
```

`location_name` is the joined location's name (falls back to `lab_name`).
Reference check: `semester=5&section=B&day=Monday&branch=AI/ML` returns
**exactly 1 row** — the one above.

### 9. `POST /api/announcements`  🔒 auth required, **faculty only**

Request:

```json
{ "title": "Room change - ML class shifted", "message": "ML class is shifted to the AI/ML Laboratory.",
  "type": "room_change", "semester": 5, "section": "B", "branch": "AI/ML", "location_id": 5 }
```

- `type` ∈ `extra_class | cancellation | room_change | general` (default `general`).
- `location_id` optional/`null` — for a room change it is the **new** room;
  it powers the student's Navigate button.
- Student token → `403`. Bad type or unknown `location_id` → `400`.
- Response `200`: the created announcement (shape of §10).

### 10. `GET /api/announcements?semester=&section=&branch=`

All params optional (AND filters; section upper-cased). Newest first
(`created_at` DESC). Response: array of

```json
{ "id": 1, "title": "Room change - ML class shifted", "message": "...",
  "type": "room_change", "semester": 5, "section": "B", "branch": "AI/ML",
  "location_id": 5, "location_name": "AI/ML Laboratory",
  "faculty_name": "Demo Faculty", "created_at": "2026-11-07T10:00:00" }
```

`location_name`/`faculty_name` are joined names (`null` when no location).

### 11. `GET /api/notifications`  🔒 auth required

Computed — no separate table. Students: announcements matching **their**
semester/section/branch (from their user record). Faculty: their own posts.
Extra classes are flagged as reminders. Newest first. Response: array of

```json
{ "id": 2, "kind": "reminder", "type": "extra_class",
  "title": "Extra class - Computer Networks", "message": "...",
  "location_id": 6, "location_name": "Computer Networks Lab",
  "created_at": "2026-11-07T09:00:00" }
```

`kind` is `reminder` when `type == "extra_class"`, else `announcement`.
No token → `401`.

Note: while a student is logged in, the frontend **polls this endpoint
every 30 seconds** to update the "new notifications" badge — keep it
cheap (it is a single indexed query over announcements).

### 12. `GET /api/hackathon` · `POST /api/hackathon/venue`

Public read: where the hackathon takes place. Response:
`{ "location_id": 12, "location_name": "Sports Complex", "note": null,
"status": ..., "opening_hours": ..., "description": ... }`.
A professor sets it from the teacher site:
`POST /api/hackathon/venue { "location_id": 15, "note": "Sat 9 AM" }`
(faculty token required; students get 403). The Hackathon Visitors
page routes visitors to this venue — they only pick a starting point.

### 13. `GET /api/spaces`

All locations whose `type` is one of `library, seminar_hall,
interactive_classroom, laboratory, facility`, ordered by `name`.
Response: array of **Location** (library hours + open/closed come from
`opening_hours` / `status`).

---

## Frontend integration checklist (when the backend is ready)

1. Teammate starts the backend: `uvicorn main:app --reload --port 8000`
   and confirms `http://localhost:8000/api/health` → `{"status":"ok"}`.
2. In `frontend/.env` (copy from `.env.example`) set exactly:

   ```
   VITE_API_URL=http://localhost:8000
   VITE_USE_MOCK=false
   ```

3. Restart the frontend: `cd frontend` → `npm install` (first time) →
   `npm run dev` → open `http://localhost:5173`.
4. The **"Demo mode — sample data" badge must disappear** — that confirms
   the frontend is talking to the real backend. Login with the seeded demo
   users and run the demo flow (route Main Gate → AI/ML Lab = 510 m,
   timetable 5/B/Monday = 1 ML Lab row).
5. If the badge stays: check the backend is running, the `.env` values have
   no spaces/quotes, CORS allows `localhost:5173`, and you restarted
   `npm run dev` after editing `.env` (Vite reads env only at startup).
