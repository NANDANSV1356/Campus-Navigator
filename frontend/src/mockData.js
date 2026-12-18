// DEMO (mock) mode data — wave 1 real data (2026-12-08): mirrors
// backend/seed_full.py (57 real VVCE locations, 87 routes, real 5th + 3rd
// sem timetables, 360 student accounts + 28 faculty). Mock faculty password
// is 'Vvce@prof' for every faculty (same temp password as live; first login forces a reset)
// the real temp passwords). Student mock login: USN / USN, or the login-ID
// email (lowercase USN @vvce.ac.in) with the USN as password.

export const MOCK_LOCATIONS = [
  { id: 1, name: "ISE Faculty Staffroom", type: "office", description: "Staffroom in ISE block", building: "A Block", floor: "Ground Floor", x_coord: 409, y_coord: 158, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 2, name: "Civil Faculty Staffroom", type: "office", description: "Staffroom in Civil block", building: "Civil Block", floor: null, x_coord: 422, y_coord: 301, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 3, name: "EC Faculty Staffroom", type: "office", description: "Staffroom in EC block", building: "EC Block", floor: null, x_coord: 424, y_coord: 411, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 4, name: "Mechanical Faculty Staffroom", type: "office", description: "Staffroom in Mechanical block", building: "Mechanical Block", floor: null, x_coord: 598, y_coord: 555, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 5, name: "Basic Science Faculty Staffroom", type: "office", description: "Staffroom in Basic Science block", building: "Basic Science Block", floor: null, x_coord: 725, y_coord: 434, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 6, name: "CAED / NCC / NSS Staff Area", type: "office", description: "Exact room to be confirmed", building: "CAED, NCC and NSS Block", floor: null, x_coord: 648, y_coord: 450, status: "To be confirmed", opening_hours: "To be confirmed", updated_at: null },
  { id: 7, name: "CSE Faculty Staffroom", type: "office", description: "Staffroom in M block", building: "CSE and AI & ML Block", floor: null, x_coord: 512, y_coord: 165, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 8, name: "AI & ML Faculty Staffroom", type: "office", description: "Staffroom in M block", building: "CSE and AI & ML Block", floor: null, x_coord: 535, y_coord: 165, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 9, name: "Healthcare Centre", type: "facility", description: "Campus healthcare centre", building: null, floor: "Ground Floor", x_coord: 536, y_coord: 45, status: "Open", opening_hours: "9:00 AM - 4:00 PM", updated_at: null },
  { id: 10, name: "Food Court", type: "facility", description: "Campus food court", building: null, floor: null, x_coord: 490, y_coord: 349, status: "Open", opening_hours: "9:00 AM - 8:00 PM", updated_at: null },
  { id: 11, name: "New Mangalore Canteen", type: "facility", description: "Campus canteen", building: null, floor: null, x_coord: 401, y_coord: 75, status: "Open", opening_hours: "8:30 AM - 6:30 PM", updated_at: null },
  { id: 12, name: "Sports Complex", type: "facility", description: "Sports and hackathon venue", building: null, floor: null, x_coord: 614, y_coord: 397, status: "Available", opening_hours: "6:00 AM - 9:00 PM", updated_at: null },
  { id: 13, name: "Interactive Classroom", type: "interactive_classroom", description: "Exact block and room to be confirmed", building: "CSE and AI & ML Block", floor: "Second Floor", x_coord: 557, y_coord: 165, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 14, name: "Bank of Baroda", type: "facility", description: "Exact map position to be confirmed", building: null, floor: null, x_coord: 303, y_coord: 95, status: "Open", opening_hours: "10:00 AM - 4:00 PM", updated_at: null },
  { id: 15, name: "Sahukar Chennaiah Auditorium", type: "facility", description: "VVCE auditorium", building: null, floor: null, x_coord: 513, y_coord: 585, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 16, name: "DEMO - CSE Laboratory", type: "laboratory", description: "Placeholder; replace with actual lab", building: "CSE and AI & ML Block", floor: null, x_coord: 580, y_coord: 165, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 17, name: "DEMO - CSE Classroom", type: "classroom", description: "Placeholder; replace with actual classroom", building: "CSE and AI & ML Block", floor: null, x_coord: 602, y_coord: 165, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 18, name: "DEMO - Mathematics Classroom", type: "classroom", description: "Placeholder; replace with actual classroom", building: "Basic Science Block", floor: null, x_coord: 751, y_coord: 434, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 19, name: "DEMO - Interactive Classroom", type: "interactive_classroom", description: "Placeholder; verify actual block and room", building: null, floor: null, x_coord: 497, y_coord: 427, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 20, name: "Central Library", type: "library", description: "Central library - books, journals and digital library", building: "CSE and AI & ML Block", floor: "Seventh Floor", x_coord: 625, y_coord: 165, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 21, name: "AI & ML Laboratory", type: "laboratory", description: "AI & ML laboratory in M Block - the lab the class shifted to from Room 201", building: "CSE and AI & ML Block", floor: "First Floor", x_coord: 648, y_coord: 165, status: "Available", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 22, name: "ISE Laboratory - Ground Floor", type: "laboratory", description: "ISE laboratory, ground floor", building: "A Block", floor: "Ground Floor", x_coord: 436, y_coord: 158, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 23, name: "ISE Classroom - Ground Floor", type: "classroom", description: "ISE classroom, ground floor", building: "A Block", floor: "Ground Floor", x_coord: 462, y_coord: 158, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 24, name: "ISE Staffroom - First Floor", type: "office", description: "ISE staffroom, first floor", building: "A Block", floor: "First Floor", x_coord: 409, y_coord: 185, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 25, name: "ISE Classroom - First Floor", type: "classroom", description: "ISE classroom, first floor", building: "A Block", floor: "First Floor", x_coord: 436, y_coord: 185, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 26, name: "ISE Laboratory - Second Floor", type: "laboratory", description: "ISE laboratory, second floor", building: "A Block", floor: "Second Floor", x_coord: 462, y_coord: 185, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 27, name: "ISE Staffroom - Second Floor", type: "office", description: "ISE staffroom, second floor", building: "A Block", floor: "Second Floor", x_coord: 409, y_coord: 211, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 28, name: "ISE Classroom - Second Floor", type: "classroom", description: "ISE classroom, second floor", building: "A Block", floor: "Second Floor", x_coord: 436, y_coord: 211, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 29, name: "CAED Classroom", type: "classroom", description: "CAED classroom in H Block", building: "CAED, NCC and NSS Block", floor: null, x_coord: 694, y_coord: 450, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 30, name: "NCC Classroom", type: "classroom", description: "NCC classroom in H Block", building: "CAED, NCC and NSS Block", floor: null, x_coord: 648, y_coord: 473, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 31, name: "NSS Classroom", type: "classroom", description: "NSS classroom in H Block", building: "CAED, NCC and NSS Block", floor: null, x_coord: 694, y_coord: 473, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 32, name: "Physics Laboratories - Ground Floor", type: "laboratory", description: "Physics laboratory, G Block ground floor", building: "Basic Science Block", floor: "Ground Floor", x_coord: 777, y_coord: 434, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 33, name: "Physics Department", type: "office", description: "Physics department, G Block first floor", building: "Basic Science Block", floor: "First Floor", x_coord: 725, y_coord: 458, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 34, name: "Physics Laboratories - First Floor", type: "laboratory", description: "Physics laboratories, G Block first floor", building: "Basic Science Block", floor: "First Floor", x_coord: 751, y_coord: 458, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 35, name: "Chemistry Department", type: "office", description: "Chemistry department, G Block second floor", building: "Basic Science Block", floor: "Second Floor", x_coord: 777, y_coord: 458, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 36, name: "Chemistry Laboratory", type: "laboratory", description: "Chemistry laboratory, G Block second floor", building: "Basic Science Block", floor: "Second Floor", x_coord: 725, y_coord: 482, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 37, name: "Chemistry Staff Room", type: "office", description: "Staff room, G Block second floor", building: "Basic Science Block", floor: "Second Floor", x_coord: 751, y_coord: 482, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 38, name: "Mathematics Department", type: "office", description: "Mathematics department, G Block third floor", building: "Basic Science Block", floor: "Third Floor", x_coord: 777, y_coord: 482, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 39, name: "Mathematics Staff Rooms", type: "office", description: "Staff rooms, G Block third floor", building: "Basic Science Block", floor: "Third Floor", x_coord: 725, y_coord: 506, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 40, name: "Principal's Cabin", type: "office", description: "Principal's cabin, M Block ground floor", building: "CSE and AI & ML Block", floor: "Ground Floor", x_coord: 670, y_coord: 165, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 41, name: "Admin Office", type: "office", description: "Admin office, M Block ground floor", building: "CSE and AI & ML Block", floor: "Ground Floor", x_coord: 512, y_coord: 191, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 42, name: "Board Room - Ground Floor", type: "office", description: "Board room, M Block ground floor", building: "CSE and AI & ML Block", floor: "Ground Floor", x_coord: 535, y_coord: 191, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 43, name: "Classrooms - First Floor (M Block)", type: "classroom", description: "Classrooms, M Block first floor", building: "CSE and AI & ML Block", floor: "First Floor", x_coord: 557, y_coord: 191, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 44, name: "HOD Office (CS & AIML)", type: "office", description: "HOD office, M Block second floor", building: "CSE and AI & ML Block", floor: "Second Floor", x_coord: 580, y_coord: 191, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 45, name: "Classrooms - Second Floor (M Block)", type: "classroom", description: "Classrooms, M Block second floor", building: "CSE and AI & ML Block", floor: "Second Floor", x_coord: 602, y_coord: 191, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 46, name: "Laboratories - Third Floor (M Block)", type: "laboratory", description: "Laboratories, M Block third floor", building: "CSE and AI & ML Block", floor: "Third Floor", x_coord: 625, y_coord: 191, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 47, name: "CSE Classrooms - Fourth Floor", type: "classroom", description: "CSE classrooms, M Block fourth floor", building: "CSE and AI & ML Block", floor: "Fourth Floor", x_coord: 648, y_coord: 191, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 48, name: "CSE Interactive Classroom - Fourth Floor", type: "interactive_classroom", description: "CSE interactive classroom, M Block fourth floor", building: "CSE and AI & ML Block", floor: "Fourth Floor", x_coord: 670, y_coord: 191, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 49, name: "AIML Classrooms - Fifth Floor", type: "classroom", description: "AIML classrooms, M Block fifth floor", building: "CSE and AI & ML Block", floor: "Fifth Floor", x_coord: 512, y_coord: 218, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 50, name: "Design Thinking & Tinkering Lab", type: "laboratory", description: "Design Thinking & Tinkering Lab, M Block fifth floor", building: "CSE and AI & ML Block", floor: "Fifth Floor", x_coord: 535, y_coord: 218, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 51, name: "Common Room (Boys & Girls)", type: "facility", description: "Common room, M Block fifth floor", building: "CSE and AI & ML Block", floor: "Fifth Floor", x_coord: 557, y_coord: 218, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
  { id: 52, name: "Training & Placement Office", type: "office", description: "Training & Placement office, M Block sixth floor", building: "CSE and AI & ML Block", floor: "Sixth Floor", x_coord: 580, y_coord: 218, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 53, name: "Dean's Office", type: "office", description: "Dean's office, M Block sixth floor", building: "CSE and AI & ML Block", floor: "Sixth Floor", x_coord: 602, y_coord: 218, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 54, name: "Seminar Hall (M Block)", type: "facility", description: "Seminar hall, M Block sixth floor", building: "CSE and AI & ML Block", floor: "Sixth Floor", x_coord: 625, y_coord: 218, status: "Available", opening_hours: "8:30 AM - 4:30 PM", updated_at: null },
  { id: 55, name: "Interview Rooms", type: "office", description: "Interview rooms, M Block sixth floor", building: "CSE and AI & ML Block", floor: "Sixth Floor", x_coord: 648, y_coord: 218, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 56, name: "Board Rooms - Sixth Floor", type: "office", description: "Board rooms, M Block sixth floor", building: "CSE and AI & ML Block", floor: "Sixth Floor", x_coord: 670, y_coord: 218, status: "Open", opening_hours: "9:00 AM - 5:00 PM", updated_at: null },
  { id: 57, name: "EEE Faculty Staffroom", type: "office", description: "Staffroom in C block", building: "EC Block", floor: null, x_coord: 440, y_coord: 398, status: "Open", opening_hours: "8:00 AM - 8:00 PM", updated_at: null },
]

// Undirected walking paths, stored once — same pairs/distances as seed_full.py.
export const MOCK_EDGES = [
  { from_location_id: 1, to_location_id: 23, distance_m: 23.2 },
  { from_location_id: 2, to_location_id: 3, distance_m: 48.1 },
  { from_location_id: 2, to_location_id: 10, distance_m: 36.4 },
  { from_location_id: 2, to_location_id: 12, distance_m: 93.9 },
  { from_location_id: 2, to_location_id: 14, distance_m: 104.0 },
  { from_location_id: 2, to_location_id: 23, distance_m: 64.9 },
  { from_location_id: 2, to_location_id: 41, distance_m: 62.1 },
  { from_location_id: 2, to_location_id: 57, distance_m: 43.1 },
  { from_location_id: 3, to_location_id: 4, distance_m: 98.8 },
  { from_location_id: 3, to_location_id: 10, distance_m: 39.6 },
  { from_location_id: 3, to_location_id: 15, distance_m: 85.5 },
  { from_location_id: 3, to_location_id: 19, distance_m: 32.7 },
  { from_location_id: 3, to_location_id: 57, distance_m: 9.0 },
  { from_location_id: 4, to_location_id: 12, distance_m: 69.4 },
  { from_location_id: 4, to_location_id: 15, distance_m: 39.4 },
  { from_location_id: 4, to_location_id: 19, distance_m: 71.3 },
  { from_location_id: 4, to_location_id: 29, distance_m: 62.2 },
  { from_location_id: 4, to_location_id: 32, distance_m: 94.5 },
  { from_location_id: 5, to_location_id: 32, distance_m: 22.7 },
  { from_location_id: 6, to_location_id: 29, distance_m: 20.1 },
  { from_location_id: 7, to_location_id: 41, distance_m: 11.4 },
  { from_location_id: 8, to_location_id: 41, distance_m: 15.2 },
  { from_location_id: 9, to_location_id: 11, distance_m: 60.5 },
  { from_location_id: 9, to_location_id: 14, distance_m: 104.2 },
  { from_location_id: 9, to_location_id: 19, distance_m: 167.9 },
  { from_location_id: 9, to_location_id: 23, distance_m: 59.1 },
  { from_location_id: 9, to_location_id: 41, distance_m: 64.7 },
  { from_location_id: 10, to_location_id: 12, distance_m: 58.1 },
  { from_location_id: 10, to_location_id: 19, distance_m: 34.2 },
  { from_location_id: 10, to_location_id: 41, distance_m: 69.8 },
  { from_location_id: 10, to_location_id: 57, distance_m: 30.6 },
  { from_location_id: 11, to_location_id: 14, distance_m: 43.7 },
  { from_location_id: 11, to_location_id: 19, distance_m: 159.5 },
  { from_location_id: 11, to_location_id: 23, distance_m: 45.0 },
  { from_location_id: 11, to_location_id: 41, distance_m: 70.2 },
  { from_location_id: 12, to_location_id: 19, distance_m: 52.8 },
  { from_location_id: 12, to_location_id: 29, distance_m: 42.0 },
  { from_location_id: 12, to_location_id: 32, distance_m: 73.1 },
  { from_location_id: 13, to_location_id: 41, distance_m: 22.7 },
  { from_location_id: 14, to_location_id: 23, distance_m: 74.8 },
  { from_location_id: 14, to_location_id: 41, distance_m: 100.6 },
  { from_location_id: 15, to_location_id: 19, distance_m: 69.4 },
  { from_location_id: 15, to_location_id: 41, distance_m: 172.3 },
  { from_location_id: 15, to_location_id: 57, distance_m: 87.8 },
  { from_location_id: 16, to_location_id: 41, distance_m: 31.8 },
  { from_location_id: 17, to_location_id: 41, distance_m: 41.0 },
  { from_location_id: 18, to_location_id: 32, distance_m: 11.4 },
  { from_location_id: 19, to_location_id: 23, distance_m: 118.6 },
  { from_location_id: 19, to_location_id: 29, distance_m: 86.7 },
  { from_location_id: 19, to_location_id: 32, distance_m: 122.5 },
  { from_location_id: 19, to_location_id: 41, distance_m: 103.4 },
  { from_location_id: 19, to_location_id: 57, distance_m: 28.0 },
  { from_location_id: 20, to_location_id: 41, distance_m: 50.7 },
  { from_location_id: 21, to_location_id: 41, distance_m: 60.5 },
  { from_location_id: 22, to_location_id: 23, distance_m: 11.4 },
  { from_location_id: 23, to_location_id: 24, distance_m: 26.0 },
  { from_location_id: 23, to_location_id: 25, distance_m: 16.4 },
  { from_location_id: 23, to_location_id: 26, distance_m: 11.8 },
  { from_location_id: 23, to_location_id: 27, distance_m: 32.8 },
  { from_location_id: 23, to_location_id: 28, distance_m: 25.8 },
  { from_location_id: 23, to_location_id: 41, distance_m: 26.2 },
  { from_location_id: 29, to_location_id: 30, distance_m: 22.5 },
  { from_location_id: 29, to_location_id: 31, distance_m: 10.1 },
  { from_location_id: 29, to_location_id: 32, distance_m: 37.0 },
  { from_location_id: 32, to_location_id: 33, distance_m: 25.0 },
  { from_location_id: 32, to_location_id: 34, distance_m: 15.5 },
  { from_location_id: 32, to_location_id: 35, distance_m: 10.5 },
  { from_location_id: 32, to_location_id: 36, distance_m: 30.9 },
  { from_location_id: 32, to_location_id: 37, distance_m: 23.9 },
  { from_location_id: 32, to_location_id: 38, distance_m: 21.0 },
  { from_location_id: 32, to_location_id: 39, distance_m: 38.8 },
  { from_location_id: 40, to_location_id: 41, distance_m: 70.0 },
  { from_location_id: 41, to_location_id: 42, distance_m: 10.1 },
  { from_location_id: 41, to_location_id: 43, distance_m: 19.7 },
  { from_location_id: 41, to_location_id: 44, distance_m: 29.7 },
  { from_location_id: 41, to_location_id: 45, distance_m: 39.4 },
  { from_location_id: 41, to_location_id: 46, distance_m: 49.4 },
  { from_location_id: 41, to_location_id: 47, distance_m: 59.5 },
  { from_location_id: 41, to_location_id: 48, distance_m: 69.1 },
  { from_location_id: 41, to_location_id: 49, distance_m: 11.8 },
  { from_location_id: 41, to_location_id: 50, distance_m: 15.5 },
  { from_location_id: 41, to_location_id: 51, distance_m: 22.9 },
  { from_location_id: 41, to_location_id: 52, distance_m: 32.0 },
  { from_location_id: 41, to_location_id: 53, distance_m: 41.1 },
  { from_location_id: 41, to_location_id: 54, distance_m: 50.8 },
  { from_location_id: 41, to_location_id: 55, distance_m: 60.6 },
  { from_location_id: 41, to_location_id: 56, distance_m: 70.1 },
]

const locName = (id) => MOCK_LOCATIONS.find((l) => l.id === id)?.name ?? null

// Real timetable (official Odd Sem 2026-27, dated 04-09-2026 v1.0):
// 5th + 3rd sem, sections A/B/C. Response field is `day_of_week`;
// the API query parameter is `day` — see API_CONTRACT.md.
export const MOCK_TIMETABLE = [
  { id: 1, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Monday", subject: "Computer Networks (BCICN502)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 2, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Monday", subject: "Management and Engineering Economics (BMEEK501)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 3, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Monday", subject: "Cloud Computing (BCIXX504)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 4, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Monday", subject: "Indian Knowledge System (BIKSK501)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 5, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Monday", subject: "Machine Learning Laboratory (BCIML505)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 6, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Cloud Computing (BCIXX504)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 7, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Cloud Computing (BCIXX504)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 8, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Computer Networks (BCICN502)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 9, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Machine Learning (BCIML503)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 10, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Tuesday", subject: "DevOps Laboratory (BCIDL506)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 11, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Management and Engineering Economics (BMEEK501)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 12, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Computer Networks (BCICN502)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 13, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Cloud Computing (BCIXX504)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 14, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Cloud Computing (BCIXX504)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 15, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Wednesday", subject: "DevOps Laboratory (BCIDL506)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 16, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Thursday", subject: "Machine Learning Laboratory (BCIML505)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "09:00 AM", end_time: "11:00 AM" },
  { id: 17, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Thursday", subject: "Management and Engineering Economics (BMEEK501)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 18, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Thursday", subject: "Machine Learning (BCIML503)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 19, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Thursday", subject: "Cloud Computing (BCIXX504)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 20, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Thursday", subject: "Computer Networks (BCICN502)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 21, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "Research Methodology and IPR (BRIPK509)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 22, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "Machine Learning (BCIML503)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 23, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "DevOps Laboratory (BCIDL506)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "11:30 AM", end_time: "01:30 PM" },
  { id: 24, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "Mini Project (BCIMP507)", lab_name: "M510", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 25, semester: 5, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "NSS/PE/YOGA", lab_name: "Sports Complex", location_id: 12, location_name: locName(12), start_time: "04:30 PM", end_time: "06:30 PM" },
  { id: 26, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Monday", subject: "Management and Engineering Economics (BMEEK501)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 27, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Monday", subject: "Machine Learning (BCIML503)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 28, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Monday", subject: "Cloud Computing (BCIXX504)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 29, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Monday", subject: "Computer Networks (BCICN502)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 30, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Monday", subject: "DevOps Laboratory (BCIDL506)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 31, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Cloud Computing (BCIXX504)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 32, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Cloud Computing (BCIXX504)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 33, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Computer Networks (BCICN502)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 34, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Research Methodology and IPR (BRIPK509)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 35, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Tuesday", subject: "DevOps Laboratory (BCIDL506)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 36, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Machine Learning Laboratory (BCIML505)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "09:00 AM", end_time: "11:00 AM" },
  { id: 37, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Cloud Computing (BCIXX504)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 38, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Cloud Computing (BCIXX504)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 39, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Machine Learning (BCIML503)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 40, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Computer Networks (BCICN502)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 41, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Thursday", subject: "DevOps Laboratory (BCIDL506)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "09:00 AM", end_time: "11:00 AM" },
  { id: 42, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Thursday", subject: "Computer Networks (BCICN502)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 43, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Thursday", subject: "Indian Knowledge System (BIKSK501)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 44, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Thursday", subject: "Cloud Computing (BCIXX504)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 45, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Thursday", subject: "Management and Engineering Economics (BMEEK501)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 46, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "Machine Learning Laboratory (BCIML505)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "09:00 AM", end_time: "11:00 AM" },
  { id: 47, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "Management and Engineering Economics (BMEEK501)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 48, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "Machine Learning (BCIML503)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 49, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "Cloud Computing (BCIXX504)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 50, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "Mini Project (BCIMP507)", lab_name: "M511", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 51, semester: 5, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "NSS/PE/YOGA", lab_name: "Sports Complex", location_id: 12, location_name: locName(12), start_time: "04:30 PM", end_time: "06:30 PM" },
  { id: 52, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Monday", subject: "DevOps Laboratory (BCIDL506)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "09:00 AM", end_time: "11:00 AM" },
  { id: 53, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Monday", subject: "Cryptography & Network Security (BCIXX504)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 54, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Monday", subject: "Management and Engineering Economics (BMEEK501)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 55, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Monday", subject: "Computer Networks (BCICN502)", lab_name: "M515", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 56, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Monday", subject: "Research Methodology and IPR (BRIPK509)", lab_name: "M515", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 57, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Cryptography & Network Security (BCIXX504)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 58, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Cryptography & Network Security (BCIXX504)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 59, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Management and Engineering Economics (BMEEK501)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 60, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Machine Learning (BCIML503)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 61, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Indian Knowledge System (BIKSK501)", lab_name: "M515", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 62, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Computer Networks (BCICN502)", lab_name: "M515", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 63, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Machine Learning Laboratory (BCIML505)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "09:00 AM", end_time: "11:00 AM" },
  { id: 64, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Cryptography & Network Security (BCIXX504)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 65, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Cryptography & Network Security (BCIXX504)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 66, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Cryptography & Network Security (BCIXX504)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 67, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Management and Engineering Economics (BMEEK501)", lab_name: "M515", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 68, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Thursday", subject: "Machine Learning (BCIML503)", lab_name: "M515", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 69, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Thursday", subject: "Computer Networks (BCICN502)", lab_name: "M515", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 70, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Thursday", subject: "DevOps Laboratory (BCIDL506)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "11:30 AM", end_time: "01:30 PM" },
  { id: 71, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Thursday", subject: "Cryptography & Network Security (BCIXX504)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 72, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Friday", subject: "Computer Networks (BCICN502)", lab_name: "M515", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 73, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Friday", subject: "Machine Learning (BCIML503)", lab_name: "M515", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 74, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Friday", subject: "Machine Learning Laboratory (BCIML505)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "11:30 AM", end_time: "01:30 PM" },
  { id: 75, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Friday", subject: "Mini Project (BCIMP507)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 76, semester: 5, section: "C", branch: 'AI/ML', day_of_week: "Friday", subject: "NSS/PE/YOGA", lab_name: "Sports Complex", location_id: 12, location_name: locName(12), start_time: "04:30 PM", end_time: "06:30 PM" },
  { id: 77, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Monday", subject: "Data Structures Laboratory (1BCIDL305)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "09:00 AM", end_time: "11:00 AM" },
  { id: 78, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Monday", subject: "Operating System (1BCIOS303)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 79, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Monday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 80, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Monday", subject: "Web App Development (1BCIWP307)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 81, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Monday", subject: "OOPs with Java (1BCIOJ304)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 82, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Operating System (1BCIOS303)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 83, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Data Structures (1BCIDS302)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 84, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Web App Development (1BCIWP307)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "11:30 AM", end_time: "01:30 PM" },
  { id: 85, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Skill Lab", lab_name: "AB007", location_id: 22, location_name: locName(22), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 86, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Wednesday", subject: "OOPs with Java (1BCIOJ304)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 87, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 88, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 89, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Universal Human Values (1BUHVK308)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 90, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Thursday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 91, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Thursday", subject: "Data Structures (1BCIDS302)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 92, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Thursday", subject: "Data Structures Laboratory (1BCIDL305)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "11:30 AM", end_time: "01:30 PM" },
  { id: 93, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Thursday", subject: "Java Laboratory (1BCIJL306)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 94, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "Java Laboratory (1BCIJL306)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "09:00 AM", end_time: "11:00 AM" },
  { id: 95, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "OOPs with Java (1BCIOJ304)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 96, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 97, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "Data Structures (1BCIDS302)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 98, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "Operating System (1BCIOS303)", lab_name: "M507", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 99, semester: 3, section: "A", branch: 'AI/ML', day_of_week: "Friday", subject: "NCC/NSS/PE/YOGA/MUSIC", lab_name: "Sports Complex", location_id: 12, location_name: locName(12), start_time: "04:30 PM", end_time: "06:30 PM" },
  { id: 100, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Monday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 101, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Monday", subject: "Operating System (1BCIOS303)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 102, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Monday", subject: "Data Structures Laboratory (1BCIDL305)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "11:30 AM", end_time: "01:30 PM" },
  { id: 103, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Data Structures Laboratory (1BCIDL305)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "09:00 AM", end_time: "11:00 AM" },
  { id: 104, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 105, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Data Structures (1BCIDS302)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 106, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Web App Development (1BCIWP307)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 107, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Wednesday", subject: "OOPs with Java (1BCIOJ304)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 108, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Operating System (1BCIOS303)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 109, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Java Laboratory (1BCIJL306)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "11:30 AM", end_time: "01:30 PM" },
  { id: 110, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 111, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Universal Human Values (1BUHVK308)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 112, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Thursday", subject: "OOPs with Java (1BCIOJ304)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 113, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Thursday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 114, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Thursday", subject: "Web App Development (1BCIWP307)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 115, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Thursday", subject: "Data Structures (1BCIDS302)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 116, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Thursday", subject: "Skill Lab", lab_name: "AB007", location_id: 22, location_name: locName(22), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 117, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 118, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "OOPs with Java (1BCIOJ304)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 119, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "Data Structures (1BCIDS302)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 120, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "Operating System (1BCIOS303)", lab_name: "M508", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 121, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "Java Laboratory (1BCIJL306)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 122, semester: 3, section: "B", branch: 'AI/ML', day_of_week: "Friday", subject: "NCC/NSS/PE/YOGA/MUSIC", lab_name: "Sports Complex", location_id: 12, location_name: locName(12), start_time: "04:30 PM", end_time: "06:30 PM" },
  { id: 123, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Monday", subject: "Web App Development (1BCIWP307)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 124, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Monday", subject: "Data Structures (1BCIDS302)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 125, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Monday", subject: "Web App Development (1BCIWP307)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "11:30 AM", end_time: "01:30 PM" },
  { id: 126, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Monday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "02:30 PM", end_time: "03:30 PM" },
  { id: 127, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Monday", subject: "OOPs with Java (1BCIOJ304)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "03:30 PM", end_time: "04:30 PM" },
  { id: 128, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 129, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Tuesday", subject: "OOPs with Java (1BCIOJ304)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 130, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Java Laboratory (1BCIJL306)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "11:30 AM", end_time: "01:30 PM" },
  { id: 131, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Tuesday", subject: "Skill Lab", lab_name: "AB007", location_id: 22, location_name: locName(22), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 132, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Data Structures (1BCIDS302)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 133, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Operating System (1BCIOS303)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 134, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Data Structures Laboratory (1BCIDL305)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "11:30 AM", end_time: "01:30 PM" },
  { id: 135, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Wednesday", subject: "Java Laboratory (1BCIJL306)", lab_name: "M309", location_id: 46, location_name: locName(46), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 136, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Thursday", subject: "Data Structures (1BCIDS302)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 137, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Thursday", subject: "Operating System (1BCIOS303)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 138, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Thursday", subject: "Universal Human Values (1BUHVK308)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 139, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Thursday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 140, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Thursday", subject: "Data Structures Laboratory (1BCIDL305)", lab_name: "M308", location_id: 46, location_name: locName(46), start_time: "02:30 PM", end_time: "04:30 PM" },
  { id: 141, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Friday", subject: "Operating System (1BCIOS303)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "09:00 AM", end_time: "10:00 AM" },
  { id: 142, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Friday", subject: "Probabilities and Statistics (1BITMA301)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "10:00 AM", end_time: "11:00 AM" },
  { id: 143, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Friday", subject: "Data Structures (1BCIDS302)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "11:30 AM", end_time: "12:30 PM" },
  { id: 144, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Friday", subject: "OOPs with Java (1BCIOJ304)", lab_name: "M509", location_id: 49, location_name: locName(49), start_time: "12:30 PM", end_time: "01:30 PM" },
  { id: 145, semester: 3, section: "C", branch: 'AI/ML', day_of_week: "Friday", subject: "NCC/NSS/PE/YOGA/MUSIC", lab_name: "Sports Complex", location_id: 12, location_name: locName(12), start_time: "04:30 PM", end_time: "06:30 PM" },
]

// Sample announcements (confirm/replace with real ones) — all target
// 5 / B / AI-ML, posted by Dr. Pramila R M. created_at staggered so
// newest-first ordering matches the backend (created_at DESC).
export const MOCK_HACKATHON = { location_id: 12, event_name: null, duration_hours: null, start_at: null, end_at: null, note: null }

export const MOCK_CR_EMAILS = [
  { semester: 3, section: 'A', branch: 'AI/ML', email: 'vvce24cseaiml0142@vvce.ac.in' },
  { semester: 3, section: 'A', branch: 'AI/ML', email: 'vvce24cseaiml0132@vvce.ac.in' },
  { semester: 3, section: 'B', branch: 'AI/ML', email: 'vvce24cseaiml0166@vvce.ac.in' },
  { semester: 3, section: 'B', branch: 'AI/ML', email: 'vvce24cseaiml0101@vvce.ac.in' },
  { semester: 3, section: 'C', branch: 'AI/ML', email: 'vvce24cseaiml0193@vvce.ac.in' },
  { semester: 3, section: 'C', branch: 'AI/ML', email: 'vvce24cseaiml0090@vvce.ac.in' },
  { semester: 5, section: 'A', branch: 'AI/ML', email: 'vvce24cseaiml0115@vvce.ac.in' },
  { semester: 5, section: 'A', branch: 'AI/ML', email: 'vvce24cseaiml0083@vvce.ac.in' },
  { semester: 5, section: 'B', branch: 'AI/ML', email: 'vvce24cseaiml0160@vvce.ac.in' },
  { semester: 5, section: 'B', branch: 'AI/ML', email: 'vvce24cseaiml0049@vvce.ac.in' },
  { semester: 5, section: 'C', branch: 'AI/ML', email: 'vvce24cseaiml0002@vvce.ac.in' },
  { semester: 5, section: 'C', branch: 'AI/ML', email: 'vvce24cseaiml0088@vvce.ac.in' },
]

export const MOCK_ANNOUNCEMENTS = [
  { id: 1, title: 'Room change - ML class shifted', message: "Today's Machine Learning class has been shifted from Room 201 to the AI & ML Laboratory in M Block. Open this announcement and tap Navigate to see the route.", type: 'room_change', semester: 5, section: 'B', branch: 'AI/ML', location_id: 21, location_name: locName(21), faculty_name: 'Dr. Pramila R M', created_at: '2026-12-08T10:00:00' },
  { id: 2, title: 'Extra class - Artificial Intelligence', message: 'An extra AI class is scheduled on Saturday at 11:00 AM in the AI & ML Laboratory. Attendance is compulsory.', type: 'extra_class', semester: 5, section: 'B', branch: 'AI/ML', location_id: 21, location_name: locName(21), faculty_name: 'Dr. Pramila R M', created_at: '2026-12-08T09:00:00' },
  { id: 3, title: 'Library hours', message: 'The Central Library is open 8:00 AM - 8:00 PM. Use the Spaces page to check open/closed status any time.', type: 'general', semester: 5, section: 'B', branch: 'AI/ML', location_id: 20, location_name: locName(20), faculty_name: 'Dr. Pramila R M', created_at: '2026-12-08T08:00:00' },
]

// Users: 360 students generated by USN (password = USN, mock-checked in the
// browser only) + 28 faculty (password 'Vvce@prof', first login forces reset).
// `password` exists ONLY in this mock module; it is never sent anywhere and
// never included in the user objects returned to the UI.
function studentUsers() {
  const out = []
  let id = 1
  for (const [semester, prefix] of [[5, '4VV24CI'], [3, '4VV25CI']]) {
    for (let n = 1; n <= 180; n++) {
      const usn = prefix + String(n).padStart(3, '0')
      out.push({ id: id++, name: usn, email: usn.toLowerCase() + '@vvce.ac.in', password: usn, role: 'student', semester, section: n <= 60 ? 'A' : n <= 120 ? 'B' : 'C', branch: 'AI/ML', usn, is_cr: false, must_change_password: true })
    }
  }
  return out
}

export const MOCK_USERS = [
  ...studentUsers(),
  { id: 361, name: "Dr. C Balarengadurai", email: "balarengadurai@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 362, name: "Dr. Prashanth M V", email: "prashanthmv@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 363, name: "Dr. Vijay C P", email: "vijay.cp@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 364, name: "Dr. Varshitha D N", email: "varshithadn@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 365, name: "Dr. C Manjunath", email: "c.manjunath@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 366, name: "Dr Pramila R M", email: "pramilarm@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 367, name: "Latha D U", email: "lathadu@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 368, name: "Dr. Sonali Nandish Manoli", email: "sonalinm@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 369, name: "Prashanth N", email: "prashanth.n@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 370, name: "Harshith C", email: "harshithc@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 371, name: "Revathy B D", email: "revathy@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 372, name: "Nidhishree G", email: "nidhishree@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 373, name: "Harshith V", email: "harshithv@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 374, name: "Rashmi K", email: "rashmi.k@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 375, name: "Vignesh T V", email: "vignesh.tv@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 376, name: "Gaurav P R", email: "gaurav.pr@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 377, name: "Rachana S", email: "rachana.s@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 378, name: "Mohan Kumar G", email: "mohankumarg@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 379, name: "Veena M S", email: "veena.ms@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 380, name: "Shruthi B S", email: "shruthi.bs@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 381, name: "K B Manasa", email: "manasa.kb@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 382, name: "Pooja N S", email: "pooja.ns@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 383, name: "Sumathi S K", email: "sumathi.sk@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 384, name: "Seema H R", email: "seemahr@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 385, name: "Soumya G V", email: "gvsoumya9@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 386, name: "Anjali R", email: "anjali.r@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 387, name: "Indu J", email: "indu@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
  { id: 388, name: "Shalini M S", email: "shalini.ms@vvce.ac.in", password: 'Vvce@prof', role: 'faculty', semester: null, section: null, branch: 'AI/ML', usn: null, is_cr: false, must_change_password: true },
]

// Types included by GET /api/spaces in main.py.
export const SPACE_TYPES = ['library', 'seminar_hall', 'interactive_classroom', 'laboratory', 'facility']

// Which classes each faculty member teaches (mirror of backend/faculty_teaching.py)
export const FACULTY_TEACHING = {
  "veena.ms@vvce.ac.in": [
    {
      "semester": 5,
      "section": "A",
      "code": "BMEEK501",
      "subject": "Management and Engineering Economics"
    }
  ],
  "gaurav.pr@vvce.ac.in": [
    {
      "semester": 5,
      "section": "B",
      "code": "BMEEK501",
      "subject": "Management and Engineering Economics"
    },
    {
      "semester": 5,
      "section": "A",
      "code": "BIKSK501",
      "subject": "Indian Knowledge System"
    },
    {
      "semester": 5,
      "section": "C",
      "code": "BIKSK501",
      "subject": "Indian Knowledge System"
    }
  ],
  "rachana.s@vvce.ac.in": [
    {
      "semester": 5,
      "section": "C",
      "code": "BMEEK501",
      "subject": "Management and Engineering Economics"
    },
    {
      "semester": 3,
      "section": "C",
      "code": "1BCIOS303",
      "subject": "Operating System"
    }
  ],
  "vijay.cp@vvce.ac.in": [
    {
      "semester": 5,
      "section": "A",
      "code": "BCICN502",
      "subject": "Computer Networks"
    },
    {
      "semester": 5,
      "section": "B",
      "code": "BCIDL506",
      "subject": "DevOps Laboratory"
    }
  ],
  "balarengadurai@vvce.ac.in": [
    {
      "semester": 5,
      "section": "B",
      "code": "BCICN502",
      "subject": "Computer Networks"
    },
    {
      "semester": 5,
      "section": "A",
      "code": "BRIPK509",
      "subject": "Research Methodology and IPR"
    }
  ],
  "sumathi.sk@vvce.ac.in": [
    {
      "semester": 5,
      "section": "C",
      "code": "BCICN502",
      "subject": "Computer Networks"
    },
    {
      "semester": 3,
      "section": "C",
      "code": "1BCIWP307",
      "subject": "Web App Development"
    }
  ],
  "varshithadn@vvce.ac.in": [
    {
      "semester": 5,
      "section": "A",
      "code": "BCIML503",
      "subject": "Machine Learning"
    },
    {
      "semester": 5,
      "section": "A",
      "code": "BCIML505",
      "subject": "Machine Learning Laboratory"
    }
  ],
  "pramilarm@vvce.ac.in": [
    {
      "semester": 5,
      "section": "B",
      "code": "BCIML503",
      "subject": "Machine Learning"
    },
    {
      "semester": 5,
      "section": "B",
      "code": "BCIML505",
      "subject": "Machine Learning Laboratory"
    },
    {
      "semester": 3,
      "section": "B",
      "code": "1BCIWP307",
      "subject": "Web App Development"
    }
  ],
  "lathadu@vvce.ac.in": [
    {
      "semester": 5,
      "section": "C",
      "code": "BCIML503",
      "subject": "Machine Learning"
    },
    {
      "semester": 5,
      "section": "C",
      "code": "BCIML505",
      "subject": "Machine Learning Laboratory"
    }
  ],
  "shalini.ms@vvce.ac.in": [
    {
      "semester": 5,
      "section": "A",
      "code": "BCIXX504",
      "subject": "Cloud Computing"
    }
  ],
  "harshithv@vvce.ac.in": [
    {
      "semester": 5,
      "section": "B",
      "code": "BCIXX504",
      "subject": "Cloud Computing"
    }
  ],
  "rashmi.k@vvce.ac.in": [
    {
      "semester": 5,
      "section": "C",
      "code": "BCIDL506",
      "subject": "DevOps Laboratory"
    },
    {
      "semester": 3,
      "section": "C",
      "code": "1BCIOJ304",
      "subject": "OOPs with Java"
    },
    {
      "semester": 3,
      "section": "C",
      "code": "1BCIJL306",
      "subject": "Java Laboratory"
    }
  ],
  "prashanthmv@vvce.ac.in": [
    {
      "semester": 5,
      "section": "B",
      "code": "BRIPK509",
      "subject": "Research Methodology and IPR"
    },
    {
      "semester": 3,
      "section": "A",
      "code": "1BCIDS302",
      "subject": "Data Structures"
    },
    {
      "semester": 3,
      "section": "A",
      "code": "1BCIDL305",
      "subject": "Data Structures Laboratory"
    }
  ],
  "c.manjunath@vvce.ac.in": [
    {
      "semester": 5,
      "section": "C",
      "code": "BRIPK509",
      "subject": "Research Methodology and IPR"
    }
  ],
  "sonalinm@vvce.ac.in": [
    {
      "semester": 5,
      "section": "B",
      "code": "BIKSK501",
      "subject": "Indian Knowledge System"
    }
  ],
  "harshithc@vvce.ac.in": [
    {
      "semester": 5,
      "section": "C",
      "code": "BCIXX504",
      "subject": "Cryptography & Network Security"
    }
  ],
  "indu@vvce.ac.in": [
    {
      "semester": 3,
      "section": "B",
      "code": "1BCIDS302",
      "subject": "Data Structures"
    },
    {
      "semester": 3,
      "section": "B",
      "code": "1BCIDL305",
      "subject": "Data Structures Laboratory"
    }
  ],
  "vignesh.tv@vvce.ac.in": [
    {
      "semester": 3,
      "section": "C",
      "code": "1BCIDS302",
      "subject": "Data Structures"
    },
    {
      "semester": 3,
      "section": "C",
      "code": "1BCIDL305",
      "subject": "Data Structures Laboratory"
    }
  ],
  "prashanth.n@vvce.ac.in": [
    {
      "semester": 3,
      "section": "A",
      "code": "1BCIOS303",
      "subject": "Operating System"
    }
  ],
  "nidhishree@vvce.ac.in": [
    {
      "semester": 3,
      "section": "B",
      "code": "1BCIOS303",
      "subject": "Operating System"
    }
  ],
  "seemahr@vvce.ac.in": [
    {
      "semester": 3,
      "section": "A",
      "code": "1BCIOJ304",
      "subject": "OOPs with Java"
    },
    {
      "semester": 3,
      "section": "A",
      "code": "1BCIJL306",
      "subject": "Java Laboratory"
    }
  ],
  "revathy@vvce.ac.in": [
    {
      "semester": 3,
      "section": "B",
      "code": "1BCIOJ304",
      "subject": "OOPs with Java"
    },
    {
      "semester": 3,
      "section": "B",
      "code": "1BCIJL306",
      "subject": "Java Laboratory"
    }
  ],
  "shruthi.bs@vvce.ac.in": [
    {
      "semester": 3,
      "section": "A",
      "code": "1BCIWP307",
      "subject": "Web App Development"
    }
  ],
  "pooja.ns@vvce.ac.in": [
    {
      "semester": 3,
      "section": "A",
      "code": "1BUHVK308",
      "subject": "Universal Human Values"
    }
  ],
  "gvsoumya9@vvce.ac.in": [
    {
      "semester": 3,
      "section": "B",
      "code": "1BUHVK308",
      "subject": "Universal Human Values"
    }
  ],
  "mohankumarg@vvce.ac.in": [
    {
      "semester": 3,
      "section": "C",
      "code": "1BUHVK308",
      "subject": "Universal Human Values"
    }
  ]
}

export const BCIXX504_GROUP_CRS = {
  'shalini.ms@vvce.ac.in': ['vvce24cseaiml0083@vvce.ac.in', 'vvce24cseaiml0049@vvce.ac.in'],
  'harshithv@vvce.ac.in': ['vvce24cseaiml0160@vvce.ac.in', 'vvce24cseaiml0002@vvce.ac.in'],
  'harshithc@vvce.ac.in': ['vvce24cseaiml0115@vvce.ac.in', 'vvce24cseaiml0088@vvce.ac.in'],
}
