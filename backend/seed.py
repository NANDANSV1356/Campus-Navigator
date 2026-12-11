"""Seed sample data (VVCE-style, clearly sample data).

Run once before starting the server:
    python seed.py
Safe to re-run: it clears and re-creates all tables.
Works on SQLite (default) and on MySQL — whichever DATABASE_URL points to.
"""
import models
from auth_utils import hash_password
from database import Base, SessionLocal, engine

Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# ---------------------------------------------------------------- locations
# name, type, building, floor, x, y, status, opening_hours, description
LOCATION_DATA = [
    ("Main Gate", "facility", "Campus Entrance", "Ground", 90, 500, "Open", "6:00 AM - 9:00 PM", "Main entrance of VVCE campus"),
    ("Administrative Block", "office", "Admin Block", "Ground", 250, 450, "Open", "9:00 AM - 5:00 PM", "Principal office, accounts and administrative offices"),
    ("CSE Department", "department", "CS Block", "2nd Floor", 400, 350, "Open", "8:30 AM - 4:30 PM", "Department of Computer Science and Engineering"),
    ("ISE Department", "department", "CS Block", "3rd Floor", 450, 315, "Open", "8:30 AM - 4:30 PM", "Department of Information Science and Engineering"),
    ("AI/ML Laboratory", "laboratory", "CS Block", "3rd Floor", 540, 290, "Available", "8:30 AM - 4:30 PM", "Artificial Intelligence and Machine Learning laboratory"),
    ("Computer Networks Lab", "laboratory", "CS Block", "2nd Floor", 580, 330, "In Use", "8:30 AM - 4:30 PM", "Computer Networks laboratory"),
    ("Room 201", "classroom", "CS Block", "2nd Floor", 470, 385, "Available", "8:30 AM - 4:30 PM", "Lecture classroom 201"),
    ("Room 305", "classroom", "CS Block", "3rd Floor", 505, 350, "Available", "8:30 AM - 4:30 PM", "Lecture classroom 305"),
    ("Central Library", "library", "Library Block", "Ground", 680, 250, "Open", "8:00 AM - 8:00 PM", "Central library - books, journals and digital library"),
    ("Seminar Hall A", "seminar_hall", "Main Block", "1st Floor", 730, 180, "In Use", "9:00 AM - 5:00 PM", "Seminar hall - currently hosting a guest lecture (sample status)"),
    ("Interactive Classroom", "interactive_classroom", "CS Block", "1st Floor", 610, 390, "Available", "8:30 AM - 4:30 PM", "Smart interactive classroom with event bookings"),
    ("Canteen", "facility", "Near Main Gate", "Ground", 280, 190, "Open", "8:00 AM - 6:00 PM", "College canteen"),
    ("Sports Ground", "facility", "Campus East", "Ground", 870, 460, "Open", "6:00 AM - 7:00 PM", "Cricket / football sports ground"),
    ("Placement Cell", "office", "Admin Block", "1st Floor", 340, 410, "Open", "9:00 AM - 5:00 PM", "Training and Placement cell"),
]

locations = {}
for name, typ, building, floor, x, y, status, hours, desc in LOCATION_DATA:
    loc = models.Location(
        name=name, type=typ, building=building, floor=floor,
        x_coord=x, y_coord=y, status=status, opening_hours=hours, description=desc,
    )
    db.add(loc)
    locations[name] = loc
db.commit()
for loc in locations.values():
    db.refresh(loc)

# ---------------------------------------------------------------- map edges
# (place A, place B, distance in metres) — undirected, stored once.
EDGE_DATA = [
    ("Main Gate", "Administrative Block", 170),
    ("Main Gate", "Canteen", 340),
    ("Administrative Block", "Placement Cell", 100),
    ("Administrative Block", "CSE Department", 180),
    ("Placement Cell", "CSE Department", 85),
    ("CSE Department", "ISE Department", 65),
    ("CSE Department", "Room 201", 80),
    ("ISE Department", "Room 305", 65),
    ("ISE Department", "AI/ML Laboratory", 95),
    ("Room 201", "Room 305", 50),
    ("Room 305", "AI/ML Laboratory", 70),
    ("Room 305", "Computer Networks Lab", 80),
    ("AI/ML Laboratory", "Computer Networks Lab", 60),
    ("Computer Networks Lab", "Interactive Classroom", 70),
    ("AI/ML Laboratory", "Central Library", 150),
    ("Computer Networks Lab", "Central Library", 135),
    ("Interactive Classroom", "Central Library", 160),
    ("Central Library", "Seminar Hall A", 90),
    ("Canteen", "Seminar Hall A", 450),
    ("Canteen", "Interactive Classroom", 390),
    ("Central Library", "Sports Ground", 290),
    ("Interactive Classroom", "Sports Ground", 275),
    ("Administrative Block", "Canteen", 265),
]
for a, b, dist in EDGE_DATA:
    db.add(models.MapEdge(from_location_id=locations[a].id,
                          to_location_id=locations[b].id, distance_m=dist))
db.commit()

# ---------------------------------------------------------------- users
student = models.User(
    name="Demo Student", email="student@vvce.ac.in",
    password_hash=hash_password("student123"), role="student",
    semester=5, section="B", branch="AI/ML",
)
faculty = models.User(
    name="Demo Faculty", email="faculty@vvce.ac.in",
    password_hash=hash_password("faculty123"), role="faculty",
    semester=None, section=None, branch="AI/ML",
)
db.add_all([student, faculty])
db.commit()
db.refresh(student)
db.refresh(faculty)

# ---------------------------------------------------------------- lab timetable
# semester, section, branch, day, subject, lab, location, start, end
TIMETABLE_DATA = [
    (5, "B", "AI/ML", "Monday", "Machine Learning Lab", "AI/ML Laboratory", "AI/ML Laboratory", "10:00 AM", "12:00 PM"),
    (5, "B", "AI/ML", "Tuesday", "Computer Networks Lab", "Computer Networks Lab", "Computer Networks Lab", "02:00 PM", "04:00 PM"),
    (5, "B", "AI/ML", "Wednesday", "Machine Learning Lab", "AI/ML Laboratory", "AI/ML Laboratory", "09:00 AM", "11:00 AM"),
    (5, "B", "AI/ML", "Thursday", "Data Science Lab", "AI/ML Laboratory", "AI/ML Laboratory", "11:00 AM", "01:00 PM"),
    (5, "B", "AI/ML", "Friday", "Computer Networks Lab", "Computer Networks Lab", "Computer Networks Lab", "10:00 AM", "12:00 PM"),
    (5, "B", "AI/ML", "Saturday", "Mini Project Work", "Interactive Classroom", "Interactive Classroom", "09:00 AM", "11:00 AM"),
    (3, "A", "CSE", "Monday", "Data Structures Lab", "Computer Networks Lab", "Computer Networks Lab", "10:00 AM", "12:00 PM"),
    (3, "A", "CSE", "Wednesday", "Programming Lab", "AI/ML Laboratory", "AI/ML Laboratory", "02:00 PM", "04:00 PM"),
]
for sem, sec, branch, day, subject, lab, loc_name, start, end in TIMETABLE_DATA:
    db.add(models.LabTimetable(
        semester=sem, section=sec, branch=branch, day_of_week=day, subject=subject,
        lab_name=lab, location_id=locations[loc_name].id, start_time=start, end_time=end,
    ))
db.commit()

# ---------------------------------------------------------------- announcements
ANNOUNCEMENT_DATA = [
    ("Room change - ML class shifted", "Machine Learning class is shifted from Room 201 to the AI/ML Laboratory for today. Open this announcement and tap Navigate to see the route.", "room_change", locations["AI/ML Laboratory"].id),
    ("Extra class - Computer Networks", "An extra Computer Networks class is scheduled on Saturday at 11:00 AM in the Computer Networks Lab. Attendance is compulsory.", "extra_class", locations["Computer Networks Lab"].id),
    ("Lab cancelled - Friday", "Friday's Computer Networks Lab (10 AM - 12 PM) is cancelled due to a faculty meeting. It will be rescheduled next week.", "cancellation", None),
    ("Library extended hours", "The Central Library will remain open till 8:00 PM during the mini-project review week.", "general", locations["Central Library"].id),
]
for title, msg, typ, loc_id in ANNOUNCEMENT_DATA:
    db.add(models.Announcement(
        faculty_id=faculty.id, title=title, message=msg, type=typ,
        semester=5, section="B", branch="AI/ML", location_id=loc_id,
    ))
db.commit()
db.close()

print(f"Seed complete: {len(LOCATION_DATA)} locations, {len(EDGE_DATA)} edges, "
      f"{len(TIMETABLE_DATA)} timetable rows, {len(ANNOUNCEMENT_DATA)} announcements, 2 demo users.")
print("Demo logins: student@vvce.ac.in / student123 | faculty@vvce.ac.in / faculty123")
