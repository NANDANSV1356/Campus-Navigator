"""SQLAlchemy models — these MUST match database/schema.sql exactly (see DB_CONTRACT.md)."""
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)  # salt$pbkdf2_hash, never plain text
    role = Column(String(20), nullable=False, default="student")  # student | faculty
    semester = Column(Integer, nullable=True)  # students only, e.g. 5
    section = Column(String(10), nullable=True)  # e.g. B
    branch = Column(String(50), nullable=True)  # e.g. AI/ML
    usn = Column(String(20), unique=True, nullable=True, index=True)  # students: login by USN too
    is_cr = Column(Boolean, nullable=False, default=False)  # class representative: receives announcement mail
    must_change_password = Column(Boolean, nullable=False, default=True)  # seeded temp password: force reset on first login
    auth_token = Column(String(128), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Location(Base):
    __tablename__ = "locations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    type = Column(String(50), nullable=False)  # classroom, laboratory, department, office, seminar_hall, library, facility
    description = Column(Text, nullable=True)
    building = Column(String(100), nullable=True)
    floor = Column(String(20), nullable=True)
    x_coord = Column(Float, nullable=False)  # SVG map coordinate, viewBox 0 0 1000 600
    y_coord = Column(Float, nullable=False)
    status = Column(String(30), nullable=False, default="Open")  # Open | Closed | In Use | Available
    opening_hours = Column(String(100), nullable=True)  # e.g. 8:00 AM - 8:00 PM
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class MapEdge(Base):
    """Undirected walking path between two locations (stored once, used both ways)."""
    __tablename__ = "map_edges"

    id = Column(Integer, primary_key=True, index=True)
    from_location_id = Column(Integer, ForeignKey("locations.id"), nullable=False)
    to_location_id = Column(Integer, ForeignKey("locations.id"), nullable=False)
    distance_m = Column(Float, nullable=False)

    from_location = relationship("Location", foreign_keys=[from_location_id])
    to_location = relationship("Location", foreign_keys=[to_location_id])


class LabTimetable(Base):
    __tablename__ = "lab_timetable"

    id = Column(Integer, primary_key=True, index=True)
    semester = Column(Integer, nullable=False)
    section = Column(String(10), nullable=False)
    branch = Column(String(50), nullable=True)
    day_of_week = Column(String(20), nullable=False)  # Monday ... Saturday
    subject = Column(String(150), nullable=False)
    lab_name = Column(String(150), nullable=False)
    location_id = Column(Integer, ForeignKey("locations.id"), nullable=False)
    start_time = Column(String(20), nullable=False)  # e.g. 10:00 AM
    end_time = Column(String(20), nullable=False)

    location = relationship("Location")


class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(Integer, primary_key=True, index=True)
    faculty_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(30), nullable=False, default="general")  # extra_class | cancellation | room_change | general
    semester = Column(Integer, nullable=False)
    section = Column(String(10), nullable=False)
    branch = Column(String(50), nullable=True)
    location_id = Column(Integer, ForeignKey("locations.id"), nullable=True)  # e.g. NEW room for a room_change
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    faculty = relationship("User")
    location = relationship("Location")


class ClassCR(Base):
    """Class representative mailboxes, per class (semester/section/branch).

    Student mailboxes are admission-order based (vvce24cseaiml####@...)
    and cannot be derived from USNs, so CR emails live here by class,
    independent of student login accounts. Announcement mail goes to
    these addresses (plus any user flagged is_cr for the class).
    """
    __tablename__ = "class_crs"

    id = Column(Integer, primary_key=True, index=True)
    semester = Column(Integer, nullable=False)
    section = Column(String(10), nullable=False)
    branch = Column(String(50), nullable=False, default="AI/ML")
    email = Column(String(150), nullable=False)
    name = Column(String(120), nullable=True)


class HackathonVenue(Base):
    """Where the hackathon takes place (single row, id=1).

    A professor sets the venue location (+ optional note) from the
    teacher site; the public Hackathon Visitors page reads it and
    routes visitors there — they only choose their starting point.
    """
    __tablename__ = "hackathon_venue"

    id = Column(Integer, primary_key=True)
    location_id = Column(Integer, ForeignKey("locations.id"), nullable=False)
    event_name = Column(String(120), nullable=True)
    duration_hours = Column(Integer, nullable=True)
    start_at = Column(DateTime, nullable=True)
    end_at = Column(DateTime, nullable=True)
    note = Column(String(300), nullable=True)
    updated_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    location = relationship("Location")
