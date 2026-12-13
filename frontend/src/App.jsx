import { useEffect, useRef, useState } from 'react'
import { api, clearSession, getStoredUser } from './api.js'
import { portalForRole, portalFromHash, roleMatchesPortal } from './portals.js'
import { countNewNotifications, seenStorageKey } from './notifications.js'
import {
  cleanAnnouncementMessage,
  formatEventTime,
  formatStartsIn,
  parseEventDateTime,
  reminderStage,
} from './liveUpdates.js'
import DemoBadge from './components/DemoBadge.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ChangePasswordPage from './pages/ChangePasswordPage.jsx'
import HackathonPage from './pages/HackathonPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import MapPage from './pages/MapPage.jsx'
import TimetablePage from './pages/TimetablePage.jsx'
import AnnouncementsPage from './pages/AnnouncementsPage.jsx'
import SpacesPage from './pages/SpacesPage.jsx'
import NotificationsPage from './pages/NotificationsPage.jsx'

// Three sites. Students and teachers see the side they logged into;
// the portal chip in the topbar always says which portal this is.
// The public entry shows only the Student Login — the Teacher Site is
// hidden behind the secret #/teacher link (see portals.js / LoginPage).
// The third site, Hackathon Visitors (#/hackathon), needs no login at
// all: App renders it directly, before the login gate, whenever the
// URL hash selects it — logged in or not, the URL decides the site.
//
// Student live updates: while a student is logged in, the app polls
// api.notifications() every 15 seconds. The nav badge counts NEW items,
// a popup appears when a fresh announcement arrives, and timed updates
// (for example an extra class) pop up again 2 hours, 1 hour, 30 minutes and
// 10 minutes before they start. Opening Notifications marks items seen.
// Teachers get no badge/popup — their nav item is "My Announcements".
// Students see announcements directly on Dashboard + Notifications,
// so there is no separate duplicate Announcements tab for them.
const STUDENT_NAV = [
  ['dashboard', 'Dashboard'],
  ['map', 'Campus Map'],
  ['timetable', 'Timetable'],
  ['notifications', 'Notifications'],
  ['spaces', 'Spaces'],
]

const TEACHER_NAV = [
  ['dashboard', 'Dashboard'],
  ['map', 'Campus Map'],
  ['timetable', 'Timetable'],
  ['announcements', 'Post Announcement'],
  ['notifications', 'My Announcements'],
  ['spaces', 'Spaces'],
]

// The URL decides the site, ALWAYS — including on refresh. A remembered
// session is restored only when it belongs to the portal the current
// URL selects: opening the plain public URL with a teacher session
// stored clears that session and shows the Student Login, and opening
// the secret #/teacher link with a student session stored shows the
// Teacher Login. A session never drags the wrong site open with it.
function initialUser() {
  const stored = getStoredUser()
  if (!stored) return null
  const portal = typeof window !== 'undefined' ? portalFromHash(window.location.hash) : 'student'
  if (roleMatchesPortal(stored, portal)) return stored
  clearSession()
  return null
}

export default function App() {
  const [user, setUser] = useState(initialUser)
  const [page, setPage] = useState('dashboard')
  const [mapDestination, setMapDestination] = useState(null)
  const [newCount, setNewCount] = useState(0)
  const [liveToasts, setLiveToasts] = useState([])
  const knownNotificationIds = useRef(null)
  const shownLiveKeys = useRef(new Set())
  const toastTimers = useRef(new Map())
  // Which site the URL selects, followed live: pasting the #/hackathon
  // link while the login page is open must swap to the visitor site
  // without a reload (App would otherwise not re-render when logged out).
  const [portalId, setPortalId] = useState(() =>
    typeof window !== 'undefined' ? portalFromHash(window.location.hash) : 'student')

  useEffect(() => {
    function onHashChange() {
      setPortalId(portalFromHash(window.location.hash))
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const isStudent = !!user && user.role === 'student'
  const seenKey = isStudent ? seenStorageKey(user) : null

  function dismissToast(id) {
    setLiveToasts((toasts) => toasts.filter((toast) => toast.id !== id))
    const timer = toastTimers.current.get(id)
    if (timer) clearTimeout(timer)
    toastTimers.current.delete(id)
  }

  function showLiveToast(item, heading, eventAt) {
    const id = `${item.id}-${heading}-${Date.now()}`
    const toast = { id, item, heading, eventAt }
    setLiveToasts((toasts) => [toast, ...toasts].slice(0, 3))
    const timer = setTimeout(() => dismissToast(id), eventAt ? 30000 : 15000)
    toastTimers.current.set(id, timer)

    // If the student has allowed browser popups, mirror the in-app
    // popup as a system notification too. This is optional; the
    // in-app popup above always works while Campus Navigator is open.
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(heading, {
          body: `${item.title}${eventAt ? ` — ${formatStartsIn(eventAt)}` : ''}`,
          tag: `campus-navigator-${item.id}-${heading}`,
        })
      }
    } catch {
      // Browser notifications are a bonus, never a blocker.
    }
  }

  // Poll for live student updates every 15 s (cleanup on logout /
  // unmount / role change). Teachers: no polling.
  useEffect(() => {
    if (!isStudent || user.must_change_password) {
      setNewCount(0)
      setLiveToasts([])
      knownNotificationIds.current = null
      return undefined
    }

    const shownKey = `cn_live_shown_${user.id}`
    try {
      shownLiveKeys.current = new Set(JSON.parse(localStorage.getItem(shownKey) || '[]'))
    } catch {
      shownLiveKeys.current = new Set()
    }

    function rememberShown(key) {
      shownLiveKeys.current.add(key)
      const recent = [...shownLiveKeys.current].slice(-200)
      shownLiveKeys.current = new Set(recent)
      try { localStorage.setItem(shownKey, JSON.stringify(recent)) } catch {}
    }

    function checkLiveUpdates() {
      api.notifications()
        .then((items) => {
          setNewCount(countNewNotifications(items, localStorage.getItem(seenKey)))
          const now = new Date()
          const firstLoad = knownNotificationIds.current === null
          const known = knownNotificationIds.current || new Set()

          items.forEach((item) => {
            const eventAt = parseEventDateTime(item, now)
            const stage = reminderStage(eventAt, now)
            const isFresh = !firstLoad && !known.has(item.id)

            if (stage) {
              const key = `${item.id}:reminder:${stage}:${eventAt.toISOString()}`
              if (!shownLiveKeys.current.has(key)) {
                rememberShown(key)
                showLiveToast(
                  item,
                  stage === 'now' ? 'Class starting now' : formatStartsIn(eventAt, now),
                  eventAt,
                )
                return
              }
            }

            if (isFresh) {
              showLiveToast(item, 'New live update', eventAt)
            }
          })

          knownNotificationIds.current = new Set(items.map((item) => item.id))
        })
        .catch(() => {})
    }

    checkLiveUpdates()
    const t = setInterval(checkLiveUpdates, 15000)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  // Live version of the same rule: if the URL is switched to the other
  // site's link while logged in (e.g. the #/teacher hash is removed),
  // log out to that site's login instead of staying in the wrong site.
  useEffect(() => {
    function onHashChange() {
      if (user && !roleMatchesPortal(user, portalFromHash(window.location.hash))) {
        clearSession()
        setMapDestination(null)
        setNewCount(0)
        setPage('dashboard')
        setUser(null)
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [user])

  function markNotificationsSeen() {
    if (!seenKey) return
    localStorage.setItem(seenKey, new Date().toISOString())
    setNewCount(0)
  }

  // Hackathon Visitors site: open to everyone, no login. The hashchange
  // listener above logs a signed-in user out when they open this link
  // (roleMatchesPortal is false for 'hackathon'), so this branch never
  // shows a logged-in state — the visitor site stands on its own.
  if (portalId === 'hackathon') return <HackathonPage />

  if (!user) return <LoginPage onLogin={setUser} />

  const portal = portalForRole(user.role)
  const NAV = user.role === 'faculty' ? TEACHER_NAV : STUDENT_NAV

  function go(key) {
    if (key === 'map') setMapDestination(null) // plain nav: no preset destination
    setPage(key)
  }

  function navigateToMap(locationId) {
    setMapDestination(locationId)
    setPage('map')
  }

  function logout() {
    clearSession()
    setMapDestination(null)
    setNewCount(0)
    setLiveToasts([])
    knownNotificationIds.current = null
    setPage('dashboard')
    setUser(null)
  }

  // First-login gate: a seeded temp password must be replaced before
  // the app opens (the backend stores only a hash of the new password).
  if (user.must_change_password) {
    return <ChangePasswordPage user={user} onDone={setUser} onLogout={logout} />
  }

  const group = user.role === 'student'
    ? [user.semester ? `Sem ${user.semester}` : null, user.section, user.branch].filter(Boolean).join(' • ')
    : user.branch || ''

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img className="college-logo" src="/vvce-logo.png" alt="VVCE logo" />
          <span className="brand-text">
            <strong>Vidyavardhaka College of Engineering</strong>
            <small>Campus Navigator · CSE (AI &amp; ML) · Mysuru</small>
          </span>
        </div>
        <div className="userbox">
          <DemoBadge />
          {portal && <span className="portal-chip">{portal.portalName}</span>}
          <span className="user-name">{user.name}{group ? ` · ${group}` : ''}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>
      <nav className="navbar">
        {NAV.map(([key, label]) => (
          <button key={key} className={page === key ? 'navbtn active' : 'navbtn'} onClick={() => go(key)}>
            {label}
            {isStudent && key === 'notifications' && newCount > 0 && (
              <span className="notif-badge">{newCount}</span>
            )}
          </button>
        ))}
      </nav>
      {liveToasts.length > 0 && (
        <div className="live-toast-stack" aria-live="polite">
          {liveToasts.map((toast) => (
            <section className="live-toast" key={toast.id}>
              <div className="live-toast-head">
                <span className="live-dot" aria-hidden="true" />
                <strong>{toast.heading}</strong>
                <button
                  className="live-toast-close"
                  aria-label="Dismiss live update"
                  onClick={() => dismissToast(toast.id)}
                >
                  ×
                </button>
              </div>
              <p className="live-toast-title">{toast.item.title}</p>
              <p className="live-toast-message">{cleanAnnouncementMessage(toast.item.message)}</p>
              {toast.eventAt && (
                <p className="live-toast-time">
                  {formatEventTime(toast.eventAt)}
                  {toast.item.location_name ? ` · ${toast.item.location_name}` : ''}
                </p>
              )}
              <div className="live-toast-actions">
                <button
                  className="primary btn-small"
                  onClick={() => { dismissToast(toast.id); go('notifications') }}
                >
                  View notification
                </button>
                {toast.item.location_id && (
                  <button
                    className="live-toast-secondary"
                    onClick={() => { dismissToast(toast.id); navigateToMap(toast.item.location_id) }}
                  >
                    Get directions
                  </button>
                )}
              </div>
            </section>
          ))}
        </div>
      )}
      <main className="container">
        {page === 'dashboard' && <Dashboard user={user} go={go} navigateToMap={navigateToMap} />}
        {page === 'map' && <MapPage presetDestination={mapDestination} />}
        {page === 'timetable' && <TimetablePage user={user} navigateToMap={navigateToMap} />}
        {page === 'announcements' && <AnnouncementsPage user={user} navigateToMap={navigateToMap} />}
        {page === 'notifications' && <NotificationsPage user={user} navigateToMap={navigateToMap} onSeen={markNotificationsSeen} />}
        {page === 'spaces' && <SpacesPage navigateToMap={navigateToMap} />}
      </main>
      <footer className="site-footer">
        Vidyavardhaka College of Engineering, Mysuru · Campus Navigator
      </footer>
    </div>
  )
}
