"""Campus Navigator — FastAPI backend.

Linking layer between the React UI and the MySQL database (via SQLAlchemy).
Run:  uvicorn main:app --reload --port 8000   ->  API docs at http://localhost:8000/docs
"""
import heapq
from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

import models
from auth_utils import hash_password, new_token, verify_password
from database import Base, engine, get_db
from email_notify import send_announcement_emails
from faculty_teaching import BCIXX504_GROUP_CRS, FACULTY_TEACHING

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Campus Navigator API", version="0.5.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ------------------------- schemas -------------------------
class RegisterIn(BaseModel):
    name: str
    email: str
    password: str
    role: str = "student"
    semester: Optional[int] = None
    section: Optional[str] = None
    branch: Optional[str] = None


class LoginIn(BaseModel):
    email: str
    password: str


class AnnouncementIn(BaseModel):
    title: str
    message: str
    type: str = "general"
    semester: int
    section: str
    branch: Optional[str] = None
    location_id: Optional[int] = None


# ------------------------- helpers -------------------------
# The class filter (announcements, notifications, announcement mail)
# matches branch EXACTLY, and the app's stored value is "AI/ML".
# A teacher or a seeded row writing "AI&ML" / "CSE (AI&ML)" would
# silently match nobody, so every branch entering or filtering the
# system is normalised here first. Other branches (e.g. "CSE") pass
# through unchanged apart from trimming.
BRANCH_ALIASES = {
    "AI&ML": "AI/ML", "AIML": "AI/ML", "AI ML": "AI/ML",
    "CSE (AI&ML)": "AI/ML", "CSE(AI&ML)": "AI/ML",
    "CSE AI&ML": "AI/ML", "CSE (AI/ML)": "AI/ML",
    "ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING": "AI/ML",
}


def normalize_branch(value):
    if value is None:
        return None
    cleaned = str(value).strip()
    if not cleaned:
        return None
    return BRANCH_ALIASES.get(cleaned.upper(), cleaned)


def user_out(u: models.User, token: Optional[str] = None):
    out = {
        "id": u.id, "name": u.name, "email": u.email, "role": u.role,
        "semester": u.semester, "section": u.section, "branch": u.branch,
        "usn": u.usn, "is_cr": bool(u.is_cr),
        "must_change_password": bool(u.must_change_password),
    }
    if token:
        out["token"] = token
    return out


def location_out(loc: models.Location):
    return {
        "id": loc.id, "name": loc.name, "type": loc.type,
        "description": loc.description, "building": loc.building, "floor": loc.floor,
        "x_coord": loc.x_coord, "y_coord": loc.y_coord,
        "status": loc.status, "opening_hours": loc.opening_hours,
        "updated_at": loc.updated_at.isoformat() if loc.updated_at else None,
    }


def get_current_user(authorization: Optional[str] = Header(default=None),
                     db: Session = Depends(get_db)) -> models.User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Login required")
    token = authorization.split(" ", 1)[1]
    user = db.query(models.User).filter(models.User.auth_token == token).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid token")
    return user


# ------------------------- health -------------------------
@app.get("/")
def root():
    return {"app": "Campus Navigator API", "status": "running", "docs": "/docs"}


@app.get("/api/health")
def health():
    return {"status": "ok"}


def validate_new_password(new: str, user=None):
    """Strong password policy for every new password.

    At least 10 characters with uppercase, lowercase, a digit and a
    special character; no spaces; must not contain predictable words
    (college name, USN, email name) — e.g. 'Vvce@prog123' is rejected.
    """
    import re
    rules = [
        (len(new) >= 10, "New password must be at least 10 characters"),
        (bool(re.search(r"[A-Z]", new)), "New password needs an uppercase letter"),
        (bool(re.search(r"[a-z]", new)), "New password needs a lowercase letter"),
        (bool(re.search(r"[0-9]", new)), "New password needs a number"),
        (bool(re.search(r"[^A-Za-z0-9]", new)), "New password needs a special character (e.g. @ # $)"),
        (" " not in new, "New password cannot contain spaces"),
        ("vvce" not in new.lower(), "New password cannot contain 'VVCE'"),
        ("password" not in new.lower(), "New password cannot contain the word 'password'"),
    ]
    for ok, msg in rules:
        if not ok:
            raise HTTPException(status_code=400, detail=msg)
    if user is not None:
        if user.usn and user.usn.lower() in new.lower():
            raise HTTPException(status_code=400, detail="New password cannot contain your USN")
        email_name = (user.email or "").split("@")[0].lower()
        if email_name and len(email_name) >= 4 and email_name in new.lower():
            raise HTTPException(status_code=400, detail="New password cannot contain your email name")


# ------------------------- auth -------------------------
@app.post("/api/auth/register")
def register(data: RegisterIn, db: Session = Depends(get_db)):
    if data.role not in ("student", "faculty"):
        raise HTTPException(status_code=400, detail="role must be student or faculty")
    if db.query(models.User).filter(models.User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = models.User(
        name=data.name, email=data.email, password_hash=hash_password(data.password),
        role=data.role, semester=data.semester,
        section=data.section.upper() if data.section else None,
        branch=normalize_branch(data.branch), must_change_password=False,
        auth_token=new_token(),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user_out(user, user.auth_token)


@app.post("/api/auth/login")
def login(data: LoginIn, db: Session = Depends(get_db)):
    # Students log in with their USN (e.g. 4VV24CI114) or their login-ID
    # email; faculty log in with their email. Matching is case-insensitive.
    ident = (data.email or "").strip()
    user = (db.query(models.User)
            .filter(func.lower(models.User.email) == ident.lower())
            .first())
    if not user:
        user = (db.query(models.User)
                .filter(func.upper(models.User.usn) == ident.upper())
                .first())
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email/USN or password")
    password_ok = verify_password(data.password, user.password_hash)
    if not password_ok and user.usn and (data.password or "").upper() == user.usn.upper():
        # Temp password is still the USN: accept it in any letter case,
        # so typing the USN in lowercase still logs in. After the
        # first-login reset, the personal password stays case-sensitive.
        password_ok = verify_password(user.usn, user.password_hash)
    if not password_ok:
        raise HTTPException(status_code=401, detail="Invalid email/USN or password")
    user.auth_token = new_token()
    db.commit()
    return user_out(user, user.auth_token)


@app.get("/api/auth/me")
def me(user: models.User = Depends(get_current_user)):
    return user_out(user)


class ChangePasswordIn(BaseModel):
    current_password: str
    new_password: str


@app.post("/api/auth/change-password")
def change_password(data: ChangePasswordIn,
                    user: models.User = Depends(get_current_user),
                    db: Session = Depends(get_db)):
    """First-login reset (and any later change): verify the current
    password, store the NEW password only as a PBKDF2 hash, clear the
    must-change flag, and rotate the session token."""
    current_ok = verify_password(data.current_password, user.password_hash)
    if not current_ok and user.usn and (data.current_password or "").upper() == user.usn.upper():
        current_ok = verify_password(user.usn, user.password_hash)
    if not current_ok:
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    new = data.new_password or ""
    validate_new_password(new, user)
    if new == data.current_password:
        raise HTTPException(status_code=400, detail="New password must be different from the current password")
    if user.usn and new.upper() == user.usn.upper():
        raise HTTPException(status_code=400, detail="New password cannot be your USN")
    user.password_hash = hash_password(new)
    user.must_change_password = False
    user.auth_token = new_token()
    db.commit()
    return user_out(user, user.auth_token)


@app.get("/api/my-classes")
def my_classes(user: models.User = Depends(get_current_user)):
    """Classes/subjects the logged-in teacher teaches (faculty only)."""
    if user.role != "faculty":
        return {"teaching": []}
    return {"teaching": FACULTY_TEACHING.get((user.email or "").lower(), [])}


# ------------------------- locations / search -------------------------
@app.get("/api/locations")
def list_locations(q: Optional[str] = None, type: Optional[str] = None,
                   db: Session = Depends(get_db)):
    query = db.query(models.Location)
    if q:
        query = query.filter(models.Location.name.ilike(f"%{q}%"))
    if type:
        query = query.filter(models.Location.type == type)
    return [location_out(loc) for loc in query.order_by(models.Location.name).all()]


@app.get("/api/locations/{location_id}")
def get_location(location_id: int, db: Session = Depends(get_db)):
    loc = db.query(models.Location).filter(models.Location.id == location_id).first()
    if not loc:
        raise HTTPException(status_code=404, detail="Location not found")
    return location_out(loc)


@app.get("/api/edges")
def list_edges(db: Session = Depends(get_db)):
    """All walking paths (the route graph) — the map page draws these as
    the campus path network under the location pins."""
    return [
        {
            "from_location_id": e.from_location_id,
            "to_location_id": e.to_location_id,
            "distance_m": e.distance_m,
        }
        for e in db.query(models.MapEdge).all()
    ]


# ------------------------- route finding (Dijkstra) -------------------------
@app.get("/api/route")
def route(from_id: int, to_id: int, db: Session = Depends(get_db)):
    locations = {loc.id: loc for loc in db.query(models.Location).all()}
    if from_id not in locations or to_id not in locations:
        raise HTTPException(status_code=404, detail="Start or destination not found")

    graph = {loc_id: [] for loc_id in locations}
    for edge in db.query(models.MapEdge).all():
        graph[edge.from_location_id].append((edge.to_location_id, edge.distance_m))
        graph[edge.to_location_id].append((edge.from_location_id, edge.distance_m))

    # Dijkstra
    dist = {from_id: 0.0}
    prev = {}
    pq = [(0.0, from_id)]
    visited = set()
    while pq:
        d, node = heapq.heappop(pq)
        if node in visited:
            continue
        visited.add(node)
        if node == to_id:
            break
        for nxt, w in graph[node]:
            nd = d + w
            if nxt not in dist or nd < dist[nxt]:
                dist[nxt] = nd
                prev[nxt] = node
                heapq.heappush(pq, (nd, nxt))

    if to_id not in dist:
        raise HTTPException(status_code=404, detail="No path found between these locations")

    path_ids = [to_id]
    while path_ids[-1] != from_id:
        path_ids.append(prev[path_ids[-1]])
    path_ids.reverse()
    return {
        "from": location_out(locations[from_id]),
        "to": location_out(locations[to_id]),
        "total_distance_m": round(dist[to_id], 1),
        "path": [location_out(locations[i]) for i in path_ids],
    }


# ------------------------- lab timetable -------------------------
@app.get("/api/timetable")
def timetable(semester: Optional[int] = None, section: Optional[str] = None,
              day: Optional[str] = None, branch: Optional[str] = None,
              db: Session = Depends(get_db)):
    query = db.query(models.LabTimetable)
    if semester is not None:
        query = query.filter(models.LabTimetable.semester == semester)
    if section:
        query = query.filter(models.LabTimetable.section == section.upper())
    if day:
        query = query.filter(models.LabTimetable.day_of_week == day)
    if branch:
        query = query.filter(models.LabTimetable.branch == normalize_branch(branch))
    rows = query.order_by(models.LabTimetable.day_of_week, models.LabTimetable.start_time).all()
    return [{
        "id": r.id, "semester": r.semester, "section": r.section, "branch": r.branch,
        "day_of_week": r.day_of_week, "subject": r.subject, "lab_name": r.lab_name,
        "location_id": r.location_id,
        "location_name": r.location.name if r.location else r.lab_name,
        "start_time": r.start_time, "end_time": r.end_time,
    } for r in rows]


# ------------------------- announcements -------------------------
def announcement_out(a: models.Announcement):
    return {
        "id": a.id, "title": a.title, "message": a.message, "type": a.type,
        "semester": a.semester, "section": a.section, "branch": a.branch,
        "location_id": a.location_id,
        "location_name": a.location.name if a.location else None,
        "faculty_name": a.faculty.name if a.faculty else None,
        "created_at": a.created_at.isoformat() if a.created_at else None,
    }


@app.post("/api/announcements")
def create_announcement(data: AnnouncementIn, db: Session = Depends(get_db),
                        user: models.User = Depends(get_current_user)):
    if user.role != "faculty":
        raise HTTPException(status_code=403, detail="Only faculty can post announcements")
    if data.type not in ("extra_class", "cancellation", "room_change", "general"):
        raise HTTPException(status_code=400, detail="Invalid announcement type")
    if data.location_id is not None and not db.query(models.Location).filter(
            models.Location.id == data.location_id).first():
        raise HTTPException(status_code=400, detail="location_id does not exist")
    # Branch is AI/ML only in this app.
    branch = "AI/ML"
    # A teacher can post only to a class they actually teach.
    teaching = FACULTY_TEACHING.get((user.email or "").lower())
    if teaching is not None:
        allowed = {(t["semester"], t["section"]) for t in teaching}
        if (data.semester, (data.section or "").upper()) not in allowed:
            raise HTTPException(status_code=403,
                detail="You can post only to classes you teach")
    a = models.Announcement(
        faculty_id=user.id, title=data.title, message=data.message, type=data.type,
        semester=data.semester, section=data.section.upper(), branch=branch,
        location_id=data.location_id,
    )
    db.add(a)
    db.commit()
    db.refresh(a)
    # Email the class representative (CR) of this exact class. Student
    # mailboxes are admission-order based and not collected, so the mail
    # goes to the CR, who forwards it to the class; every student still
    # gets the in-app notification. Mail never blocks posting: if it is
    # not set up or fails, the announcement is already saved and shown.
    try:
        query = db.query(models.User).filter(
            models.User.role == "student",
            models.User.semester == data.semester,
            models.User.is_cr.is_(True),
        )
        # Compare section and branch normalised in Python, so a CR row
        # seeded with section "b" or branch "AI&ML" still matches.
        recipients = [u.email for u in query.all()
                      if str(u.section or "").upper() == data.section.upper()
                      and (not branch
                           or normalize_branch(u.branch) == branch)]
        # CR mailboxes registered by class (admission-order emails that
        # cannot be derived from USNs) — the main CR source.
        cr_rows = db.query(models.ClassCR).filter(
            models.ClassCR.semester == data.semester).all()
        recipients += [r.email for r in cr_rows
                       if str(r.section or "").upper() == data.section.upper()
                       and (not branch
                            or normalize_branch(r.branch) == branch)]
        recipients = sorted({r.strip().lower() for r in recipients if r and r.strip()})
        # BCIXX504 teachers: mail their group CRs instead of section CRs.
        group_crs = BCIXX504_GROUP_CRS.get((user.email or "").lower())
        if group_crs:
            recipients = sorted(group_crs)
        loc = db.query(models.Location).filter(
            models.Location.id == data.location_id).first() if data.location_id else None
        email_result = send_announcement_emails(
            recipients, title=data.title, message=data.message, type_=data.type,
            semester=data.semester, section=data.section.upper(),
            branch=branch, faculty_name=user.name,
            location_name=loc.name if loc else None)
        email_result["cr_count"] = len(recipients)
    except Exception as exc:  # pragma: no cover - safety net only
        print(f"[mail] unexpected error: {exc}")
        email_result = {"sent": 0, "failed": 0, "configured": False, "cr_count": 0}
    out = announcement_out(a)
    out["email"] = email_result
    return out


@app.get("/api/announcements")
def list_announcements(semester: Optional[int] = None, section: Optional[str] = None,
                       branch: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Announcement)
    if semester is not None:
        query = query.filter(models.Announcement.semester == semester)
    if section:
        query = query.filter(models.Announcement.section == section.upper())
    if branch:
        query = query.filter(models.Announcement.branch == normalize_branch(branch))
    rows = query.order_by(models.Announcement.created_at.desc()).all()
    return [announcement_out(a) for a in rows]


# ------------------------- notifications (computed) -------------------------
@app.get("/api/notifications")
def notifications(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Reminders for a student: announcements targeted at their sem/section/branch,
    with extra classes flagged as reminders. Faculty see their own posts."""
    if user.role == "faculty":
        rows = db.query(models.Announcement).filter(
            models.Announcement.faculty_id == user.id
        ).order_by(models.Announcement.created_at.desc()).all()
    else:
        query = db.query(models.Announcement)
        if user.semester is not None:
            query = query.filter(models.Announcement.semester == user.semester)
        if user.section:
            query = query.filter(models.Announcement.section == user.section.upper())
        if user.branch:
            query = query.filter(
                models.Announcement.branch == normalize_branch(user.branch))
        rows = query.order_by(models.Announcement.created_at.desc()).all()
    return [{
        "id": a.id,
        "kind": "reminder" if a.type == "extra_class" else "announcement",
        "type": a.type, "title": a.title, "message": a.message,
        "location_id": a.location_id,
        "location_name": a.location.name if a.location else None,
        "created_at": a.created_at.isoformat() if a.created_at else None,
    } for a in rows]


# ------------------------- campus spaces / library -------------------------
@app.get("/api/spaces")
def spaces(db: Session = Depends(get_db)):
    rows = db.query(models.Location).filter(models.Location.type.in_(
        ["library", "seminar_hall", "interactive_classroom", "laboratory", "facility"]
    )).order_by(models.Location.name).all()
    return [location_out(loc) for loc in rows]


# ------------------------- hackathon venue -------------------------
def hackathon_out(db: Session):
    row = db.query(models.HackathonVenue).filter(models.HackathonVenue.id == 1).first()
    if not row or not row.location:
        return {"location_id": None, "location_name": None, "note": None,
                "status": None, "opening_hours": None, "description": None}
    loc = row.location
    # Event window: start + duration. After the end time the visitor
    # page shows "ended" instead of the venue, so a finished hackathon
    # does not stay on display forever.
    start_at = row.start_at
    end_at = row.end_at
    if start_at and not end_at and row.duration_hours:
        end_at = start_at + timedelta(hours=row.duration_hours)
    duration_hours = row.duration_hours
    if start_at and end_at:
        duration_hours = round((end_at - start_at).total_seconds() / 3600)
    event_status = None
    if start_at and end_at:
        now = datetime.now()
        event_status = "upcoming" if now < start_at else ("live" if now <= end_at else "ended")
    return {"location_id": loc.id, "location_name": loc.name, "note": row.note,
            "event_name": row.event_name, "duration_hours": duration_hours,
            "start_at": start_at.isoformat() if start_at else None,
            "end_at": end_at.isoformat() if end_at else None,
            "event_status": event_status,
            "status": loc.status, "opening_hours": loc.opening_hours,
            "description": loc.description}


@app.get("/api/hackathon")
def get_hackathon(db: Session = Depends(get_db)):
    """Public: where the hackathon takes place (set by a professor)."""
    return hackathon_out(db)


class HackathonVenueIn(BaseModel):
    location_id: int
    event_name: str | None = None
    duration_hours: int | None = None
    start_at: str | None = None
    end_at: str | None = None
    note: str | None = None


@app.post("/api/hackathon/venue")
def set_hackathon_venue(data: HackathonVenueIn,
                        user: models.User = Depends(get_current_user),
                        db: Session = Depends(get_db)):
    if user.role != "faculty":
        raise HTTPException(status_code=403, detail="Only faculty can set the hackathon venue")
    loc = db.query(models.Location).filter(models.Location.id == data.location_id).first()
    if not loc:
        raise HTTPException(status_code=400, detail="location_id does not exist")
    row = db.query(models.HackathonVenue).filter(models.HackathonVenue.id == 1).first()
    if row:
        row.location_id = loc.id
        row.event_name = (data.event_name or "").strip() or None
        row.duration_hours = data.duration_hours
        row.start_at = datetime.fromisoformat(data.start_at) if data.start_at else None
        row.end_at = datetime.fromisoformat(data.end_at) if data.end_at else None
        if row.start_at and row.end_at:
            if row.end_at <= row.start_at:
                raise HTTPException(status_code=400, detail="End date & time must be after start")
            row.duration_hours = round((row.end_at - row.start_at).total_seconds() / 3600)
        row.note = (data.note or "").strip() or None
        row.updated_by = user.id
    else:
        db.add(models.HackathonVenue(id=1, location_id=loc.id,
                                     event_name=(data.event_name or "").strip() or None,
                                     duration_hours=data.duration_hours,
                                     start_at=datetime.fromisoformat(data.start_at) if data.start_at else None,
                                     end_at=datetime.fromisoformat(data.end_at) if data.end_at else None,
                                     note=(data.note or "").strip() or None,
                                     updated_by=user.id))
    db.commit()
    return hackathon_out(db)
