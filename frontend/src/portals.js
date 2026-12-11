// Portal configuration — Campus Navigator has THREE separate sites:
// a public Student Site and a HIDDEN Teacher Site, each with its own
// login page, plus an OPEN Hackathon Visitors site with no login at all.
// There is NO registration in the UI: accounts are pre-created (seeded
// by the teammate's backend/DB) and users just log in.
//
// Like the real world, the Teacher Site is NOT shown to students: the
// normal URL (http://localhost:5173) shows only the Student Login.
// Teachers reach their login only through a secret link known to them:
// http://localhost:5173/#/teacher — nothing on the student side links
// to it or mentions it. See portalFromHash() below.
//
// The Hackathon Visitors site (#/hackathon) is different: it has no
// login and no role, so it is NOT an entry in PORTALS below — it is
// only a hash value portalFromHash() can return. That is deliberate:
// roleMatchesPortal(user, 'hackathon') is false for every account, so
// the "URL always decides the site" rule in App.jsx logs a user out
// when they open the visitor link, instead of showing them a site
// that needs no account while logged in.
//
// Portal id -> the backend role it accepts. The label shown to users is
// "Teacher" (Nandan's word); the role value stays 'faculty' because that
// is what the API contract / seed data use.

export const PORTALS = {
  student: {
    id: 'student',
    role: 'student',
    emoji: '🎓',
    siteName: 'Student Site',
    portalName: 'Student Portal',
    loginTitle: 'Student Login',
    tagline: 'Search places, find routes, check your lab timetable, announcements and notifications.',
    loginButton: 'Student Login',
    demoHint: 'First login: your USN as both login and password — you will set your own password next.',
  },
  teacher: {
    id: 'teacher',
    role: 'faculty',
    emoji: '👩‍🏫',
    siteName: 'Teacher Site',
    portalName: 'Teacher Portal',
    loginTitle: 'Teacher Login',
    tagline: 'Post announcements for your classes, and view timetables, campus spaces and the map.',
    loginButton: 'Teacher Login',
    demoHint: 'First login: your email + Vvce@prof — you will set your own password next.',
  },
}

export function getPortal(portalId) {
  return PORTALS[portalId] || null
}

// Which portal a URL hash selects. The teacher login is hidden behind
// the secret hash link '#/teacher' (also accepts '#/teacher-login');
// the open Hackathon Visitors site lives at '#/hackathon' (no login).
// EVERY other hash — empty, '#/anything', typos — falls back to the
// public student portal, so the teacher side is never exposed by
// accident. Pure function: testable from Node.
export function portalFromHash(hash) {
  const h = String(hash || '').trim().toLowerCase()
  if (h === '#/teacher' || h === '#/teacher-login') return 'teacher'
  if (h === '#/hackathon') return 'hackathon'
  return 'student'
}

// The portal/role enforcement rule, kept pure so it is testable from Node
// and used identically for mock mode and API mode (the check runs on the
// user object returned by api.login, whatever the mode).
export function roleMatchesPortal(user, portalId) {
  const portal = PORTALS[portalId]
  if (!portal || !user) return false
  return user.role === portal.role
}

export function portalMismatchMessage(user, portalId) {
  if (user && user.role === 'faculty' && portalId === 'student') {
    return 'This is a teacher account — please use the Teacher Site login.'
  }
  if (user && user.role === 'student' && portalId === 'teacher') {
    return 'This is a student account — please use the Student Site login.'
  }
  return 'This account cannot be used on this site — please use the other site login.'
}

export function portalForRole(role) {
  return Object.values(PORTALS).find((p) => p.role === role) || null
}
