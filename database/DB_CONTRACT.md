# Database Contract — Campus Navigator

**For the teammate building the MySQL database.**
The UI and the FastAPI linking code are already built against this contract.
If the database matches this document, everything connects by changing **one
line** (the `DATABASE_URL` in `backend/.env`). If a column name or meaning
changes, tell the team first — the code reads these exact names.

Full DDL: see **`schema.sql`** in this folder. It matches
`backend/models.py` exactly.

## How the connection works

- Backend reads `DATABASE_URL` from `backend/.env` (SQLAlchemy).
- Local demo default: `sqlite:///./campus_navigator.db` (no MySQL needed).
- Teammate's MySQL: `mysql+pymysql://<user>:<password>@localhost:3306/campus_navigator`
- Two ways to create the tables in MySQL — pick one:
  1. Run `schema.sql` in MySQL Workbench, **or**
  2. Just start the backend with the MySQL `DATABASE_URL` set — SQLAlchemy
     creates the same tables automatically — then run `python seed.py`
     to load the sample data.

## Tables the UI / linking depends on

### 1. `users`
| Column | Notes the code depends on |
|---|---|
| `email` | UNIQUE, used as the login id |
| `password_hash` | `salt$hash` (PBKDF2) — the backend hashes on register; never store plain passwords |
| `role` | exactly `student` or `faculty` — the announcement **Post** button/API is faculty-only |
| `semester`, `section`, `branch` | student's group, e.g. `5`, `B`, `AI/ML` — announcements and notifications are filtered by these three fields |

### 2. `locations` ⭐ most important table
| Column | Notes |
|---|---|
| `name` | searched by the Search box (`GET /api/locations?q=`) |
| `type` | one of: `classroom`, `laboratory`, `department`, `office`, `seminar_hall`, `interactive_classroom`, `library`, `facility` — used for filter chips and the Spaces page |
| `x_coord`, `y_coord` | ⭐ **position on the campus map.** The frontend draws an SVG map with `viewBox="0 0 1000 600"`, so x must be 0–1000 and y must be 0–600. A location with wrong/zero coordinates will appear in the wrong place on the map. |
| `status` | `Open` / `Closed` / `In Use` / `Available` — shown on the Spaces page (library open/closed comes from here) |
| `opening_hours` | display text, e.g. `8:00 AM - 8:00 PM` (library hours) |
| `building`, `floor`, `description` | shown on location cards |

### 3. `map_edges` ⭐ powers route finding
- One row = one walking path between two locations, with `distance_m`.
- **Undirected:** store each path once; the API uses it in both directions.
- ⭐ **The graph must be connected** — every location needs at least one edge,
  and there must be a chain of edges between any two locations, otherwise
  Dijkstra returns "No path found" for that pair.
- When you add a real VVCE location, also add its edges to nearby locations.

### 4. `lab_timetable`
| Column | Notes |
|---|---|
| `semester`, `section`, `day_of_week` | the three filters on the Timetable page. `day_of_week` is the full English name: `Monday` … `Saturday` |
| `location_id` | ⭐ FK to `locations` — powers the **Navigate** button on each timetable row |
| `start_time`, `end_time` | display text like `10:00 AM` |

### 5. `announcements`
| Column | Notes |
|---|---|
| `semester`, `section`, `branch` | ⭐ the target student group. A student only sees announcements matching **their** semester + section + branch |
| `type` | `extra_class` / `cancellation` / `room_change` / `general`. `extra_class` rows also appear as **reminders** in Notifications |
| `location_id` | ⭐ nullable FK to `locations`. For a room change, this is the **new** room — it powers the student's **Navigate** button (e.g. Room 201 → AI/ML Laboratory) |
| `faculty_id` | FK to `users` (the faculty who posted) |

## Sample data

`backend/seed.py` loads sample VVCE-style data (14 locations with map
coordinates and a connected edge graph, timetable for 5th Sem B AI/ML,
4 announcements, 2 demo users). For the real database, keep the same
structure and replace the rows with real VVCE locations, coordinates,
edges and timetables.

Demo users created by the seed (README only — do not share publicly):
`student@vvce.ac.in` (5th Sem, B, AI/ML) and `faculty@vvce.ac.in`.
