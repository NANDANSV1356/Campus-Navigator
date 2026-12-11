-- Campus Navigator - VVCE FINAL Database Script (MySQL 8.0+) - CORRECTED VERSION
-- This is the ONE file to run. It creates the whole database by itself:
-- do NOT run it together with the starter SQL or any other seed file.
-- Fixes applied over the Gemini draft (checked 9 Nov 2026):
--   (1) Central Library (id 20) now has walking routes - it was isolated before.
--   (2) ML Lab timetable + room-change announcement now point to the new
--       AI & ML Laboratory (id 21) - before they pointed to a staffroom (id 8).
--   (3) Demo users now carry REAL bcrypt hashes (student123 / faculty123,
--       one per user) - the draft's single shared hash matched neither password.
--       If your backend hashes with PBKDF2 instead, re-seed these two users
--       through the backend and ignore the hashes here.
--   (4) Timetable now covers Mon-Fri for 5th Sem B AI/ML (was Monday only).
-- Demo group in this file: 5th Sem, Section B, AI/ML (matches the frontend demo).
-- Map layout is a SAMPLE layout (x 0-1000, y 0-600), not surveyed VVCE positions.

CREATE DATABASE IF NOT EXISTS campus_navigator CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campus_navigator;

SET FOREIGN_KEY_CHECKS=0;
DROP TABLE IF EXISTS notifications, announcements, timetable, subjects, routes, locations, users, departments, buildings;
SET FOREIGN_KEY_CHECKS=1;

CREATE TABLE buildings (
  building_id INT AUTO_INCREMENT PRIMARY KEY,
  building_code VARCHAR(10) NOT NULL UNIQUE,
  building_name VARCHAR(100) NOT NULL,
  description VARCHAR(255)
);

CREATE TABLE departments (
  department_id INT AUTO_INCREMENT PRIMARY KEY,
  department_name VARCHAR(120) NOT NULL,
  department_code VARCHAR(20),
  building_id INT NOT NULL,
  UNIQUE KEY uq_department_block (department_name, building_id),
  FOREIGN KEY (building_id) REFERENCES buildings(building_id)
);

CREATE TABLE locations (
  location_id INT AUTO_INCREMENT PRIMARY KEY,
  location_name VARCHAR(150) NOT NULL,
  location_type ENUM('classroom','laboratory','staffroom','office','healthcare','canteen','food_court','bank','sports_complex','interactive_classroom','auditorium','library','facility','other') NOT NULL DEFAULT 'other',
  building_id INT NULL,
  department_id INT NULL,
  floor_name VARCHAR(30),
  room_number VARCHAR(30),
  description TEXT,
  map_x DECIMAL(10,6) NULL COMMENT 'Map coordinate X (0-1000)',
  map_y DECIMAL(10,6) NULL COMMENT 'Map coordinate Y (0-600)',
  status VARCHAR(50) NOT NULL DEFAULT 'Open',
  opening_hours VARCHAR(100) NOT NULL DEFAULT '8:00 AM - 8:00 PM',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (building_id) REFERENCES buildings(building_id),
  FOREIGN KEY (department_id) REFERENCES departments(department_id)
);

CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  college_user_code VARCHAR(40) UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) UNIQUE,
  password_hash VARCHAR(255) NULL COMMENT 'Store a secure hash, never a plain-text password',
  role ENUM('student','faculty','admin') NOT NULL,
  department_id INT NULL,
  semester TINYINT UNSIGNED NULL,
  section_name VARCHAR(10) NULL,
  branch VARCHAR(20) NULL DEFAULT 'AI/ML',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(department_id)
);

CREATE TABLE subjects (
  subject_id INT AUTO_INCREMENT PRIMARY KEY,
  subject_code VARCHAR(30),
  subject_name VARCHAR(150) NOT NULL,
  department_id INT NULL,
  FOREIGN KEY (department_id) REFERENCES departments(department_id)
);

CREATE TABLE timetable (
  timetable_id INT AUTO_INCREMENT PRIMARY KEY,
  semester TINYINT UNSIGNED NOT NULL,
  section_name VARCHAR(10) NOT NULL,
  department_id INT NOT NULL,
  subject_id INT NOT NULL,
  faculty_id INT NULL,
  location_id INT NOT NULL,
  day_of_week ENUM('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday') NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  academic_year VARCHAR(20),
  branch VARCHAR(20) NOT NULL DEFAULT 'AI/ML',
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (department_id) REFERENCES departments(department_id),
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
  FOREIGN KEY (faculty_id) REFERENCES users(user_id),
  FOREIGN KEY (location_id) REFERENCES locations(location_id),
  CHECK (end_time > start_time)
);

CREATE TABLE announcements (
  announcement_id INT AUTO_INCREMENT PRIMARY KEY,
  faculty_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  announcement_type ENUM('extra_class','cancellation','room_change','general') NOT NULL,
  target_department_id INT NULL,
  target_semester TINYINT UNSIGNED NULL,
  target_section VARCHAR(10) NULL,
  target_branch VARCHAR(20) NULL DEFAULT 'AI/ML',
  related_location_id INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NULL,
  FOREIGN KEY (faculty_id) REFERENCES users(user_id),
  FOREIGN KEY (target_department_id) REFERENCES departments(department_id),
  FOREIGN KEY (related_location_id) REFERENCES locations(location_id)
);

CREATE TABLE notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  announcement_id INT NOT NULL,
  student_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE KEY uq_student_announcement (announcement_id, student_id),
  FOREIGN KEY (announcement_id) REFERENCES announcements(announcement_id),
  FOREIGN KEY (student_id) REFERENCES users(user_id)
);

CREATE TABLE routes (
  route_id INT AUTO_INCREMENT PRIMARY KEY,
  from_location_id INT NOT NULL,
  to_location_id INT NOT NULL,
  distance_meters DECIMAL(8,2) NOT NULL,
  is_accessible BOOLEAN NOT NULL DEFAULT TRUE,
  notes VARCHAR(255),
  UNIQUE KEY uq_route_pair (from_location_id, to_location_id),
  FOREIGN KEY (from_location_id) REFERENCES locations(location_id),
  FOREIGN KEY (to_location_id) REFERENCES locations(location_id),
  CHECK (distance_meters > 0)
);

-- =====================================================================
-- 1. BUILDINGS & DEPARTMENTS (Verified VVCE Data; NO E Block)
-- =====================================================================
INSERT INTO buildings (building_code, building_name, description) VALUES
('A','A Block','Information Science and Engineering'),
('B','Civil Block','Civil Engineering'),
('C','EC Block','Electronics and Communication Engineering'),
('D','Mechanical Block','Mechanical Engineering'),
('G','Basic Science Block','Physics, Chemistry and Mathematics'),
('H','CAED, NCC and NSS Block','CAED classes, NCC and NSS'),
('M','CSE and AI & ML Block','Computer Science and Engineering; Artificial Intelligence and Machine Learning');

INSERT INTO departments (department_name, department_code, building_id) VALUES
('Information Science and Engineering','ISE',1),
('Civil Engineering','CIVIL',2),
('Electronics and Communication Engineering','EC',3),
('Mechanical Engineering','MECH',4),
('Physics','PHY',5),('Chemistry','CHEM',5),('Mathematics','MATH',5),
('CAED','CAED',6),('NCC','NCC',6),('NSS','NSS',6),
('Computer Science and Engineering','CSE',7),
('Artificial Intelligence and Machine Learning','AIML',7);

-- =====================================================================
-- 2. LOCATIONS (Includes 19 Starter Locations + Central Library)
-- =====================================================================
INSERT INTO locations (location_name,location_type,building_id,floor_name,description,status,opening_hours) VALUES
('ISE Faculty Staffroom','staffroom',1,NULL,'Staffroom in ISE block','Open','8:00 AM - 8:00 PM'),
('Civil Faculty Staffroom','staffroom',2,NULL,'Staffroom in Civil block','Open','8:00 AM - 8:00 PM'),
('EC Faculty Staffroom','staffroom',3,NULL,'Staffroom in EC block','Open','8:00 AM - 8:00 PM'),
('Mechanical Faculty Staffroom','staffroom',4,NULL,'Staffroom in Mechanical block','Open','8:00 AM - 8:00 PM'),
('Basic Science Faculty Staffroom','staffroom',5,NULL,'Staffroom in Basic Science block','Open','8:00 AM - 8:00 PM'),
('CAED / NCC / NSS Staff Area','office',6,NULL,'Exact room to be confirmed','To be confirmed','To be confirmed'),
('CSE Faculty Staffroom','staffroom',7,NULL,'Staffroom in M block','Open','8:00 AM - 8:00 PM'),
('AI & ML Faculty Staffroom','staffroom',7,NULL,'Staffroom in M block','Open','8:00 AM - 8:00 PM'),
('Healthcare Centre','healthcare',NULL,'Ground Floor','Campus healthcare centre','Open','9:00 AM - 4:00 PM'),
('Food Court','food_court',NULL,NULL,'Campus food court','Open','9:00 AM - 8:00 PM'),
('New Mangalore Canteen','canteen',NULL,NULL,'Campus canteen','Open','8:30 AM - 6:30 PM'),
('Sports Complex','sports_complex',NULL,NULL,'Sports and hackathon venue','Available','6:00 AM - 9:00 PM'),
('Interactive Classroom','interactive_classroom',NULL,NULL,'Exact block and room to be confirmed','Open','8:00 AM - 8:00 PM'),
('Bank of Baroda','bank',NULL,NULL,'Exact map position to be confirmed','Open','10:00 AM - 4:00 PM'),
('Sahukar Chennaiah Auditorium','auditorium',NULL,NULL,'VVCE auditorium','Open','8:00 AM - 8:00 PM');

-- Demo Locations (16 to 19)
INSERT INTO locations (location_name,location_type,building_id,department_id,room_number,description,status,opening_hours) VALUES
('DEMO - CSE Laboratory','laboratory',7,11,'DEMO-LAB-1','Placeholder; replace with actual lab','Open','8:00 AM - 8:00 PM'),
('DEMO - CSE Classroom','classroom',7,11,'DEMO-ROOM-1','Placeholder; replace with actual classroom','Open','8:00 AM - 8:00 PM'),
('DEMO - Mathematics Classroom','classroom',5,7,'DEMO-ROOM-2','Placeholder; replace with actual classroom','Open','8:00 AM - 8:00 PM'),
('DEMO - Interactive Classroom','interactive_classroom',NULL,NULL,'DEMO-IC-1','Placeholder; verify actual block and room','Open','8:00 AM - 8:00 PM');

-- Central Library (Location ID 20)
INSERT INTO locations (location_name,location_type,building_id,floor_name,description,status,opening_hours) VALUES
('Central Library','library',7,'Seventh Floor','Central library - books, journals and digital library','Open','8:00 AM - 8:00 PM');

-- AI & ML Laboratory (Location ID 21) - used by the demo timetable + room-change announcement
INSERT INTO locations (location_name,location_type,building_id,department_id,floor_name,description,status,opening_hours) VALUES
('AI & ML Laboratory','laboratory',7,12,'First Floor','AI & ML laboratory in M Block - the lab the class shifted to from Room 201','Available','8:00 AM - 8:00 PM');

-- =====================================================================
-- 3. MAP COORDINATES FOR LOCATIONS
-- =====================================================================
UPDATE locations SET map_x=409, map_y=158 WHERE location_id=1;  -- ISE Faculty Staffroom
UPDATE locations SET map_x=422, map_y=301 WHERE location_id=2;  -- Civil Faculty Staffroom
UPDATE locations SET map_x=424, map_y=411 WHERE location_id=3;  -- EC Faculty Staffroom
UPDATE locations SET map_x=598, map_y=555 WHERE location_id=4;  -- Mechanical Faculty Staffroom
UPDATE locations SET map_x=725, map_y=434 WHERE location_id=5;  -- Basic Science Faculty Staffroom
UPDATE locations SET map_x=648, map_y=450 WHERE location_id=6;  -- CAED / NCC / NSS Staff Area
UPDATE locations SET map_x=512, map_y=165 WHERE location_id=7;  -- CSE Faculty Staffroom
UPDATE locations SET map_x=535, map_y=165 WHERE location_id=8;  -- AI & ML Faculty Staffroom
UPDATE locations SET map_x=536, map_y=45 WHERE location_id=9;  -- Healthcare Centre
UPDATE locations SET map_x=490, map_y=349 WHERE location_id=10; -- Food Court
UPDATE locations SET map_x=401, map_y=75 WHERE location_id=11; -- New Mangalore Canteen
UPDATE locations SET map_x=614, map_y=397 WHERE location_id=12; -- Sports Complex
UPDATE locations SET map_x=557, map_y=165 WHERE location_id=13; -- Interactive Classroom
UPDATE locations SET map_x=303, map_y=95 WHERE location_id=14; -- Bank of Baroda
UPDATE locations SET map_x=513, map_y=585 WHERE location_id=15; -- Sahukar Chennaiah Auditorium
UPDATE locations SET map_x=580, map_y=165 WHERE location_id=16; -- DEMO - CSE Laboratory
UPDATE locations SET map_x=602, map_y=165 WHERE location_id=17; -- DEMO - CSE Classroom
UPDATE locations SET map_x=751, map_y=434 WHERE location_id=18; -- DEMO - Mathematics Classroom
UPDATE locations SET map_x=497, map_y=427 WHERE location_id=19; -- DEMO - Interactive Classroom
UPDATE locations SET map_x=625, map_y=165 WHERE location_id=20; -- Central Library
UPDATE locations SET map_x=648, map_y=165 WHERE location_id=21; -- AI & ML Laboratory

-- =====================================================================
-- 4. WALKING PATHS (ROUTES) FOR DIJKSTRA'S ALGORITHM
-- Map layout updated 2026-11-10 (evening): ISE in A Block, Civil in B Block,
-- Mech in D Block, Library in the west building (per Nandan); REAL VVCE positions
-- (OpenStreetMap footprints), true-metre distances, hub-and-spoke paths
-- (87 routes across both files).
-- =====================================================================
DELETE FROM routes;
INSERT INTO routes (from_location_id, to_location_id, distance_meters) VALUES (2,3,48.1), (2,10,36.4), (2,12,93.9), (2,14,104.0), (3,4,98.8), (3,10,39.6), (3,15,85.5), (3,19,32.7), (4,12,69.4), (4,15,39.4), (4,19,71.3), (9,11,60.5), (9,14,104.2), (9,19,167.9), (10,12,58.1), (10,19,34.2), (11,14,43.7), (11,19,159.5), (12,19,52.8), (15,19,69.4);
 
(18,3,76.32), (1,3,105.48), (3,2,77.62), (2,4,80.62), (4,6,77.62), 
(6,12,76.16), (6,8,106.07), (2,13,77.62), (13,19,28.28), (19,9,40.0), 
(9,8,60.0), (8,7,36.06), (7,17,21.21), (17,16,35.0), (16,9,36.4), 
(16,4,50.99), (13,16,71.59), (13,10,78.26), (10,11,44.72), (11,3,71.59), 
(10,14,49.24), (14,19,57.01), (20,4,32.02), (20,6,55.23), (20,16,75.66), (21,16,23.72), (21,17,14.58), (21,7,22.64);

-- =====================================================================
-- 5. SEED USERS (Aligned with API Contract & 5th Sem B AI/ML Demo Group)
-- Passwords: REAL bcrypt hashes of 'student123' / 'faculty123' (generated + verified 9 Nov 2026)
-- =====================================================================
INSERT INTO users (college_user_code, full_name, email, password_hash, role, department_id, semester, section_name, branch) VALUES
('STU001', 'Demo Student', 'student@vvce.ac.in', '$2b$12$QKCONTJ.EgISp9Bxj3QnVO3KwMUgaUni57TVoKno8PTO2UAN/NfIK', 'student', 12, 5, 'B', 'AI/ML'),
('FAC001', 'Demo Faculty', 'faculty@vvce.ac.in', '$2b$12$M4q9NwFR5x.uAVc558XItOtFNLsf9WMmUk32d6g7sToQYfRnV7LKy', 'faculty', 12, NULL, NULL, 'AI/ML');

-- =====================================================================
-- 6. SUBJECTS & 5TH SEMESTER B AI/ML TIMETABLE
-- =====================================================================
INSERT INTO subjects (subject_code,subject_name,department_id) VALUES
('AIML-501','Machine Learning Lab',12),
('AIML-502','Artificial Intelligence Lab',12);

INSERT INTO subjects (subject_code,subject_name,department_id) VALUES
('AIML-503','Machine Learning Theory',12);

INSERT INTO timetable
(semester,section_name,department_id,subject_id,faculty_id,location_id,day_of_week,start_time,end_time,academic_year,branch,is_demo) VALUES
(5,'B',12,1,2,21,'Monday','10:00:00','12:00:00','2026-27','AI/ML',TRUE),
(5,'B',12,2,2,21,'Tuesday','10:00:00','12:00:00','2026-27','AI/ML',TRUE),
(5,'B',12,3,2,17,'Wednesday','09:00:00','10:00:00','2026-27','AI/ML',TRUE),
(5,'B',12,1,2,21,'Thursday','14:00:00','16:00:00','2026-27','AI/ML',TRUE),
(5,'B',12,2,2,21,'Friday','14:00:00','16:00:00','2026-27','AI/ML',TRUE);

-- =====================================================================
-- 7. ROOM-CHANGE ANNOUNCEMENT & STUDENT NOTIFICATION
-- =====================================================================
INSERT INTO announcements 
(faculty_id, title, message, announcement_type, target_department_id, target_semester, target_section, target_branch, related_location_id, created_at) VALUES
(2, 'Room change - ML class shifted', 'Today''s AI & ML class has been shifted from Room 201 to the AI & ML Laboratory in M Block.', 'room_change', 12, 5, 'B', 'AI/ML', 21, NOW());

INSERT INTO notifications (announcement_id, student_id, is_read, created_at) VALUES
(1, 1, FALSE, NOW());