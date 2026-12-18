// Central API client — every page talks to the backend through this file.
//
// TWO MODES (see README "Demo mode" and API_CONTRACT.md):
//  1. API mode  — calls the teammate's FastAPI backend at VITE_API_URL
//                 (default http://localhost:8000).
//  2. DEMO (mock) mode — runs fully in the browser on the sample seed data
//                 (src/mockData.js + src/mockEngine.js). No backend needed.
//
// Mode rule:
//  - VITE_USE_MOCK=true  -> mock mode is FORCED, the backend is never called.
//  - Otherwise the client probes GET {VITE_API_URL}/api/health once.
//    Backend answers -> API mode. Network failure / no answer -> the client
//    switches to mock mode for the rest of the session and the UI shows an
//    honest "Demo mode" badge (App.jsx / LoginPage listen via onModeChange).
//  - If an API call itself fails with a network error mid-session, the
//    client also falls back to mock for that call and switches mode.
//
// To use the real backend: frontend/.env with
//   VITE_API_URL=   (empty = same-origin /api via the Vite proxy;
//                    works on localhost and through ngrok - never
//                    http://localhost:8000, that breaks phone/ngrok use)
//   VITE_USE_MOCK=false
// then restart `npm run dev`.

import { createMockStore } from './mockEngine.js'

// ?? (not ||) on purpose: VITE_API_URL set to EMPTY in .env means
// "same origin" — requests go to /api/... on whatever host served the
// page, and the Vite dev server proxies them to the backend (see
// vite.config.js). That is the ngrok-sharing setup: ONE public link
// serves both the website and its API. Unset -> local backend default.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
const FORCE_MOCK = String(import.meta.env.VITE_USE_MOCK || '').toLowerCase() === 'true'

const mock = createMockStore()

// ------------------------- mode handling -------------------------
let activeMode = FORCE_MOCK ? 'mock' : null // 'api' | 'mock' | null (undecided)
let modePromise = null
const modeListeners = new Set()

export function getActiveMode() {
  return activeMode
}

export function onModeChange(cb) {
  modeListeners.add(cb)
  if (activeMode) cb(activeMode)
  return () => modeListeners.delete(cb)
}

function setMode(mode) {
  if (activeMode === mode) return
  activeMode = mode
  modeListeners.forEach((cb) => cb(mode))
}

async function resolveMode() {
  if (FORCE_MOCK) {
    setMode('mock')
    return 'mock'
  }
  if (activeMode) return activeMode
  if (!modePromise) {
    modePromise = (async () => {
      try {
        const ctrl = new AbortController()
        const t = setTimeout(() => ctrl.abort(), 1500)
        const res = await fetch(`${API_URL}/api/health`, { signal: ctrl.signal })
        clearTimeout(t)
        setMode(res.ok ? 'api' : 'mock')
      } catch {
        setMode('mock')
      }
      return activeMode
    })()
  }
  return modePromise
}

// Resolves to true when this call should be served by the mock engine.
async function useMock() {
  return (await resolveMode()) === 'mock'
}

// ------------------------- session (localStorage) -------------------------
export function getToken() {
  return localStorage.getItem('cn_token')
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('cn_user'))
  } catch {
    return null
  }
}

export function storeSession(user) {
  localStorage.setItem('cn_token', user.token)
  localStorage.setItem('cn_user', JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem('cn_token')
  localStorage.removeItem('cn_user')
}

// ------------------------- HTTP (API mode) -------------------------
async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  let res
  try {
    res = await fetch(`${API_URL}${path}`, { ...options, headers })
  } catch (e) {
    // Network failure (backend down) — signal the caller to fall back to mock.
    const err = new Error('Network error — backend not reachable')
    err.network = true
    throw err
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.detail || `Request failed (${res.status})`)
  return data
}

// Run `apiCall` in API mode, or `mockCall` in mock mode. If the API call
// fails on the network (not an HTTP error like 401/403), fall back to mock
// and switch mode so the badge tells the truth.
async function dispatch(apiCall, mockCall) {
  if (await useMock()) return mockCall()
  try {
    return await apiCall()
  } catch (e) {
    if (e.network) {
      setMode('mock')
      return mockCall()
    }
    throw e
  }
}

function qs(params) {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') p.set(k, v)
  }
  const s = p.toString()
  return s ? `?${s}` : ''
}

// ------------------------- endpoints (shapes: API_CONTRACT.md) -------------------------
export const api = {
  mode: resolveMode,

  login: (email, password) =>
    dispatch(
      () => request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
      () => mock.login(email, password),
    ),

  // Hackathon venue: public read; professors set it from the teacher site.
  getHackathon: () =>
    dispatch(
      () => request('/api/hackathon'),
      () => mock.getHackathon(),
    ),

  setHackathonVenue: (locationId, note, eventName, durationHours, startAt, endAt) =>
    dispatch(
      () => request('/api/hackathon/venue', { method: 'POST', body: JSON.stringify({ location_id: locationId, note, event_name: eventName, duration_hours: durationHours, start_at: startAt, end_at: endAt }) }),
      () => mock.setHackathonVenue(getToken(), locationId, note, eventName, durationHours, startAt, endAt),
    ),

  // First-login reset: the backend stores only a PBKDF2 hash of the new
  // password and returns the user with a fresh token.
  changePassword: (currentPassword, newPassword) =>
    dispatch(
      () => request('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }) }),
      () => mock.changePassword(getToken(), currentPassword, newPassword),
    ),

  // NOTE: there is deliberately NO register method. The UI has no
  // registration — accounts are pre-created (teammate's backend/DB) and
  // the two portals (Student Site / Teacher Site) are login-only.
  // See src/portals.js and API_CONTRACT.md.

  me: () =>
    dispatch(
      () => request('/api/auth/me'),
      () => mock.me(getToken()),
    ),

  locations: (q = '', type = '') =>
    dispatch(
      () => request(`/api/locations${qs({ q, type })}`),
      () => mock.locations(q, type),
    ),

  location: (id) =>
    dispatch(
      () => request(`/api/locations/${id}`),
      () => mock.location(id),
    ),

  // All walking paths — the map page draws them as the path network.
  edges: () =>
    dispatch(
      () => request('/api/edges'),
      () => mock.edges(),
    ),

  route: (fromId, toId) =>
    dispatch(
      () => request(`/api/route${qs({ from_id: fromId, to_id: toId })}`),
      () => mock.route(fromId, toId),
    ),

  // Query param is `day` (the response field is `day_of_week`).
  timetable: ({ semester, section, day, branch } = {}) =>
    dispatch(
      () => request(`/api/timetable${qs({ semester, section, day, branch })}`),
      () => mock.timetable({ semester, section, day, branch }),
    ),

  myClasses: () =>
    dispatch(
      () => request('/api/my-classes'),
      () => mock.myClasses(getToken()),
    ),

  announcements: ({ semester, section, branch } = {}) =>
    dispatch(
      () => request(`/api/announcements${qs({ semester, section, branch })}`),
      () => mock.announcements({ semester, section, branch }),
    ),

  postAnnouncement: (payload) =>
    dispatch(
      () => request('/api/announcements', { method: 'POST', body: JSON.stringify(payload) }),
      () => mock.postAnnouncement(payload, getToken()),
    ),

  notifications: () =>
    dispatch(
      () => request('/api/notifications'),
      () => mock.notifications(getToken()),
    ),

  spaces: () =>
    dispatch(
      () => request('/api/spaces'),
      () => mock.spaces(),
    ),
}
