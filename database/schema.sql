-- ============================================================
-- Campus Navigator — MySQL schema
-- Smart Campus Assistance and Navigation System, VVCE Mysuru
--
-- This DDL matches the SQLAlchemy models in backend/models.py EXACTLY.
-- The teammate building the database should create the DB with this file
-- (or let the backend create the same tables automatically via SQLAlchemy).
--
-- In MySQL Workbench / MySQL command line:
--   source schema.sql;
-- ============================================================

CREATE DATABASE IF NOT EXISTS campus_navigator;
USE campus_navigator;

-- ------------------------------------------------------------
-- users: students and faculty
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            INT NOT NULL AUTO_INCREMENT,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,   -- stored as salt$pbkdf2_hash, never plain text
    role          VARCHAR(20)  NOT NULL DEFAULT 'student',  -- student | faculty
    semester      INT NULL,                -- students: e.g. 5
    section       VARCHAR(10) NULL,        -- e.g. 'B'
    branch        VARCHAR(50) NULL,        -- e.g. 'AI/ML'
    usn           VARCHAR(20) NULL,        -- students: login by USN too
    is_cr         TINYINT(1) NOT NULL DEFAULT 0,  -- class representative: receives announcement mail
    must_change_password TINYINT(1) NOT NULL DEFAULT 1,  -- seeded temp password: force reset on first login
    auth_token    VARCHAR(128) NULL,
    created_at    TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    UNIQUE KEY uq_users_usn (usn)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- locations: every searchable place on campus.
-- x_coord / y_coord position the marker on the SVG map (viewBox 0 0 1000 600).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS locations (
    id            INT NOT NULL AUTO_INCREMENT,
    name          VARCHAR(150) NOT NULL,
    type          VARCHAR(50)  NOT NULL,   -- classroom | laboratory | department | office | seminar_hall | interactive_classroom | library | facility
    description   TEXT NULL,
    building      VARCHAR(100) NULL,
    floor         VARCHAR(20)  NULL,
    x_coord       FLOAT NOT NULL,
    y_coord       FLOAT NOT NULL,
    status        VARCHAR(30)  NOT NULL DEFAULT 'Open',  -- Open | Closed | In Use | Available
    opening_hours VARCHAR(100) NULL,       -- e.g. '8:00 AM - 8:00 PM'
    updated_at    TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- map_edges: walking paths between locations (UNDIRECTED graph).
-- Store each path ONCE — the route API treats it as usable in both
-- directions. Dijkstra runs over this table. The graph MUST stay
-- connected, otherwise some routes will return "No path found".
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS map_edges (
    id               INT NOT NULL AUTO_INCREMENT,
    from_location_id INT NOT NULL,
    to_location_id   INT NOT NULL,
    distance_m       FLOAT NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_edge_from FOREIGN KEY (from_location_id) REFERENCES locations (id),
    CONSTRAINT fk_edge_to   FOREIGN KEY (to_location_id)   REFERENCES locations (id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- lab_timetable: lab sessions filterable by semester + section + day
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lab_timetable (
    id          INT NOT NULL AUTO_INCREMENT,
    semester    INT NOT NULL,
    section     VARCHAR(10) NOT NULL,
    branch      VARCHAR(50) NULL,
    day_of_week VARCHAR(20) NOT NULL,      -- Monday | Tuesday | Wednesday | Thursday | Friday | Saturday
    subject     VARCHAR(150) NOT NULL,
    lab_name    VARCHAR(150) NOT NULL,
    location_id INT NOT NULL,
    start_time  VARCHAR(20) NOT NULL,      -- e.g. '10:00 AM'
    end_time    VARCHAR(20) NOT NULL,      -- e.g. '12:00 PM'
    PRIMARY KEY (id),
    CONSTRAINT fk_timetable_location FOREIGN KEY (location_id) REFERENCES locations (id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- announcements: faculty posts targeted at one student group.
-- location_id is the place to navigate to (e.g. the NEW room in a
-- room_change announcement) — it powers the student's Navigate button.
-- ------------------------------------------------------------
-- Class representative mailboxes per class (announcement mail targets).
-- Student mailboxes are admission-order based, so CR emails are stored
-- by semester/section/branch, independent of login accounts.
CREATE TABLE IF NOT EXISTS class_crs (
    id       INT NOT NULL AUTO_INCREMENT,
    semester INT NOT NULL,
    section  VARCHAR(10) NOT NULL,
    branch   VARCHAR(50) NOT NULL DEFAULT 'AI/ML',
    email    VARCHAR(150) NOT NULL,
    name     VARCHAR(120) NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

-- Where the hackathon takes place (single row, id=1; set by a professor
-- from the teacher site; the public visitors page reads it).
CREATE TABLE IF NOT EXISTS hackathon_venue (
    id          INT NOT NULL,
    location_id INT NOT NULL,
    event_name  VARCHAR(120) NULL,
    duration_hours INT NULL,
    start_at    DATETIME NULL,
    end_at      DATETIME NULL,
    note        VARCHAR(300) NULL,
    updated_by  INT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_hack_loc  FOREIGN KEY (location_id) REFERENCES locations (id),
    CONSTRAINT fk_hack_user FOREIGN KEY (updated_by)  REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS announcements (
    id          INT NOT NULL AUTO_INCREMENT,
    faculty_id  INT NOT NULL,
    title       VARCHAR(200) NOT NULL,
    message     TEXT NOT NULL,
    type        VARCHAR(30) NOT NULL DEFAULT 'general',  -- extra_class | cancellation | room_change | general
    semester    INT NOT NULL,
    section     VARCHAR(10) NOT NULL,
    branch      VARCHAR(50) NULL,
    location_id INT NULL,
    created_at  TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_announcement_faculty  FOREIGN KEY (faculty_id)  REFERENCES users (id),
    CONSTRAINT fk_announcement_location FOREIGN KEY (location_id) REFERENCES locations (id)
) ENGINE=InnoDB;
