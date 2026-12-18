// In-memory mock backend for DEMO mode. Implements the exact endpoint
// semantics of backend/main.py against the seed data in mockData.js:
// same filters, same response fields, same error messages
// ("Invalid email or password" -> HTTP 401, "Only faculty..." -> HTTP 403).
// State lives only for the browser session: faculty posts are visible
// immediately in the feed / notifications, and reset on reload.
// There is no registration here either — the UI is login-only on both
// portals, matching API_CONTRACT.md.
// This module has no browser imports, so it can be tested from Node.

import { MOCK_ANNOUNCEMENTS, MOCK_CR_EMAILS, BCIXX504_GROUP_CRS, FACULTY_TEACHING, MOCK_EDGES, MOCK_HACKATHON, MOCK_LOCATIONS, MOCK_TIMETABLE, MOCK_USERS, SPACE_TYPES } from './mockData.js'
import { findRoute } from './route.js'

const clone = (x) => JSON.parse(JSON.stringify(x))

// Mirror of backend normalize_branch(): the class filter matches branch
// exactly and the stored value is "AI/ML", so aliases typed anywhere
// ("AI&ML", "CSE (AI&ML)") are folded to "AI/ML" before matching.
const BRANCH_ALIASES = {
  'AI&ML': 'AI/ML', AIML: 'AI/ML', 'AI ML': 'AI/ML',
  'CSE (AI&ML)': 'AI/ML', 'CSE(AI&ML)': 'AI/ML',
  'CSE AI&ML': 'AI/ML', 'CSE (AI/ML)': 'AI/ML',
  'ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING': 'AI/ML',
}
function normalizeBranch(value) {
  if (value === null || value === undefined) return null
  const cleaned = String(value).trim()
  if (!cleaned) return null
  return BRANCH_ALIASES[cleaned.toUpperCase()] || cleaned
}

function userOut(u, token) {
  const out = {
    id: u.id, name: u.name, email: u.email, role: u.role,
    semester: u.semester ?? null, section: u.section ?? null, branch: u.branch ?? null,
    usn: u.usn ?? null, is_cr: Boolean(u.is_cr),
    must_change_password: Boolean(u.must_change_password),
  }
  if (token) out.token = token
  return out
}

export function createMockStore() {
  const users = clone(MOCK_USERS) // includes `password` (mock-only, never returned)
  const announcements = clone(MOCK_ANNOUNCEMENTS)
  const hackathon = { ...MOCK_HACKATHON }
  const locations = clone(MOCK_LOCATIONS)
  let nextAnnouncementId = Math.max(...announcements.map((a) => a.id)) + 1

  function userByToken(token) {
    if (!token || !token.startsWith('mock-token-')) return null
    const id = Number(token.replace('mock-token-', ''))
    return users.find((u) => u.id === id) || null
  }

  return {
    login(email, password) {
      const ident = String(email || '').trim()
      const u = users.find((x) => x.email.toLowerCase() === ident.toLowerCase()
        || (x.usn && x.usn.toUpperCase() === ident.toUpperCase()))
      // Temp password is still the USN: accept it in any letter case.
      const usnTempOk = u && u.usn && u.password === u.usn
        && String(password || '').toUpperCase() === u.usn.toUpperCase()
      if (!u || (u.password !== password && !usnTempOk)) throw new Error('Invalid email/USN or password')
      return userOut(u, `mock-token-${u.id}`)
    },

    me(token) {
      const u = userByToken(token)
      if (!u) throw new Error('Login required')
      return userOut(u)
    },

    getHackathon() {
      const loc = locations.find((l) => l.id === hackathon.location_id)
      if (!loc) return { location_id: null, location_name: null, event_name: null, duration_hours: null, start_at: null, end_at: null, event_status: null, note: null, status: null, opening_hours: null, description: null }
      let endAt = hackathon.end_at || null, eventStatus = null, durationHours = hackathon.duration_hours
      if (hackathon.start_at && !endAt && hackathon.duration_hours) {
        endAt = new Date(new Date(hackathon.start_at).getTime() + hackathon.duration_hours * 3600000).toISOString()
      }
      if (hackathon.start_at && endAt) {
        const start = new Date(hackathon.start_at), end = new Date(endAt), now = new Date()
        durationHours = Math.round((end - start) / 3600000)
        eventStatus = now < start ? 'upcoming' : (now <= end ? 'live' : 'ended')
      }
      return { location_id: loc.id, location_name: loc.name, event_name: hackathon.event_name, duration_hours: durationHours, start_at: hackathon.start_at, end_at: endAt, event_status: eventStatus, note: hackathon.note,
        status: loc.status, opening_hours: loc.opening_hours, description: loc.description }
    },

    setHackathonVenue(token, locationId, note, eventName, durationHours, startAt, endAt) {
      const u = userByToken(token)
      if (!u) throw new Error('Login required')
      if (u.role !== 'faculty') throw new Error('Only faculty can set the hackathon venue')
      const loc = locations.find((l) => l.id === Number(locationId))
      if (!loc) throw new Error('location_id does not exist')
      hackathon.location_id = loc.id
      hackathon.event_name = String(eventName || '').trim() || null
      hackathon.duration_hours = durationHours ? Number(durationHours) : null
      hackathon.start_at = startAt || null
      hackathon.end_at = endAt || null
      if (hackathon.start_at && hackathon.end_at) {
        if (new Date(hackathon.end_at) <= new Date(hackathon.start_at)) throw new Error('End date & time must be after start')
        hackathon.duration_hours = Math.round((new Date(hackathon.end_at) - new Date(hackathon.start_at)) / 3600000)
      }
      hackathon.note = String(note || '').trim() || null
      return this.getHackathon()
    },

    changePassword(token, currentPassword, newPassword) {
      const u = userByToken(token)
      if (!u) throw new Error('Login required')
      const usnTempOk = u.usn && u.password === u.usn
        && String(currentPassword || '').toUpperCase() === u.usn.toUpperCase()
      if (u.password !== currentPassword && !usnTempOk) throw new Error('Current password is incorrect')
      const next = String(newPassword || '')
      if (next.length < 10) throw new Error('New password must be at least 10 characters')
      if (!/[A-Z]/.test(next)) throw new Error('New password needs an uppercase letter')
      if (!/[a-z]/.test(next)) throw new Error('New password needs a lowercase letter')
      if (!/[0-9]/.test(next)) throw new Error('New password needs a number')
      if (!/[^A-Za-z0-9]/.test(next)) throw new Error('New password needs a special character (e.g. @ # $)')
      if (next.includes(' ')) throw new Error('New password cannot contain spaces')
      if (next.toLowerCase().includes('vvce')) throw new Error("New password cannot contain 'VVCE'")
      if (next.toLowerCase().includes('password')) throw new Error("New password cannot contain the word 'password'")
      if (next === currentPassword) throw new Error('New password must be different from the current password')
      if (u.usn && next.toUpperCase() === u.usn.toUpperCase()) throw new Error('New password cannot be your USN')
      u.password = next
      u.must_change_password = false
      return userOut(u, `mock-token-${u.id}`)
    },

    locations(q = '', type = '') {
      let rows = locations
      if (q) rows = rows.filter((l) => l.name.toLowerCase().includes(String(q).toLowerCase()))
      if (type) rows = rows.filter((l) => l.type === type)
      return clone([...rows].sort((a, b) => a.name.localeCompare(b.name)))
    },

    location(id) {
      const loc = locations.find((l) => l.id === Number(id))
      if (!loc) throw new Error('Location not found')
      return clone(loc)
    },

    edges() {
      return clone(MOCK_EDGES)
    },

    route(fromId, toId) {
      const r = findRoute(locations, MOCK_EDGES, fromId, toId)
      if (r.error) throw new Error(r.error)
      return clone(r)
    },

    // NOTE: the query filter is `day`, matched against the row's
    // `day_of_week` — exactly like main.py (param `day`, column day_of_week).
    myClasses(token) {
      const u = userByToken(token)
      if (!u || u.role !== 'faculty') return { teaching: [] }
      return { teaching: FACULTY_TEACHING[(u.email || '').toLowerCase()] || [] }
    },

    timetable({ semester, section, day, branch } = {}) {
      let rows = clone(MOCK_TIMETABLE)
      if (semester !== undefined && semester !== null && semester !== '') {
        rows = rows.filter((r) => r.semester === Number(semester))
      }
      if (section) rows = rows.filter((r) => r.section === String(section).toUpperCase())
      if (day) rows = rows.filter((r) => r.day_of_week === day)
      if (branch) rows = rows.filter((r) => r.branch === normalizeBranch(branch))
      return rows
    },

    announcements({ semester, section, branch } = {}) {
      let rows = clone(announcements)
      if (semester !== undefined && semester !== null && semester !== '') {
        rows = rows.filter((a) => a.semester === Number(semester))
      }
      if (section) rows = rows.filter((a) => a.section === String(section).toUpperCase())
      if (branch) rows = rows.filter((a) => a.branch === normalizeBranch(branch))
      return rows.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
    },

    postAnnouncement(payload, token) {
      const u = userByToken(token)
      if (!u) throw new Error('Login required')
      if (u.role !== 'faculty') throw new Error('Only faculty can post announcements')
      if (!['extra_class', 'cancellation', 'room_change', 'general'].includes(payload.type)) {
        throw new Error('Invalid announcement type')
      }
      let loc = null
      if (payload.location_id !== undefined && payload.location_id !== null) {
        loc = locations.find((l) => l.id === Number(payload.location_id))
        if (!loc) throw new Error('location_id does not exist')
      }
      const a = {
        id: nextAnnouncementId++,
        title: payload.title, message: payload.message, type: payload.type,
        semester: Number(payload.semester),
        section: String(payload.section).toUpperCase(),
        branch: normalizeBranch(payload.branch),
        location_id: loc ? loc.id : null,
        location_name: loc ? loc.name : null,
        faculty_name: u.name,
        created_at: new Date().toISOString(),
      }
      announcements.push(a)
      // Demo mode sends no mail; report the class CR count like the API.
      const crCount = MOCK_CR_EMAILS.filter((r) =>
        r.semester === a.semester && r.section === a.section &&
        (!a.branch || normalizeBranch(r.branch) === a.branch)).length
      return { ...clone(a), email: { sent: 0, failed: 0, configured: false, cr_count: crCount } }
    },

    notifications(token) {
      const u = userByToken(token)
      if (!u) throw new Error('Login required')
      let rows
      if (u.role === 'faculty') {
        rows = announcements.filter((a) => a.faculty_name === u.name)
      } else {
        rows = announcements.filter((a) =>
          (u.semester == null || a.semester === u.semester) &&
          (!u.section || a.section === String(u.section).toUpperCase()) &&
          (!u.branch || a.branch === normalizeBranch(u.branch)))
      }
      return clone([...rows]
        .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
        .map((a) => ({
          id: a.id,
          kind: a.type === 'extra_class' ? 'reminder' : 'announcement',
          type: a.type, title: a.title, message: a.message,
          location_id: a.location_id, location_name: a.location_name,
          created_at: a.created_at,
        })))
    },

    spaces() {
      return clone(locations
        .filter((l) => SPACE_TYPES.includes(l.type))
        .sort((a, b) => a.name.localeCompare(b.name)))
    },
  }
}
