import { useEffect, useState } from 'react'
import { api, clearSession, getStoredUser } from './api.js'
import { portalForRole, portalFromHash, roleMatchesPortal } from './portals.js'
import { countNewNotifications, seenStorageKey } from './notifications.js'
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
// Student notifications: while a student is logged in, the app polls
// api.notifications() every 30 seconds and the nav button shows a badge
// with the number of NEW items (created_at newer than the per-user
// "seen" timestamp in localStorage). Opening the Notifications page
// marks everything seen and the badge clears. Teachers get no badge
// and no polling — their nav item is "My Announcements".
const STUDENT_NAV = [
  ['dashboard', '🏠 Dashboard'],
  ['map', '🗺️ Map & Route'],
  ['timetable', '🧪 Lab Timetable'],
  ['announcements', '📢 Announcements'],
  ['notifications', '🔔 Notifications'],
  ['spaces', '🏛️ Spaces & Library'],
]

const TEACHER_NAV = [
  ['dashboard', '🏠 Dashboard'],
  ['map', '🗺️ Map & Route'],
  ['timetable', '🧪 Lab Timetable'],
  ['announcements', '📢 Announcements'],
  ['spaces', '🏛️ Spaces & Library'],
  ['notifications', '📋 My Announcements'],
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

  function refreshBadge() {
    if (!isStudent || !seenKey) return
    api.notifications()
      .then((items) => setNewCount(countNewNotifications(items, localStorage.getItem(seenKey))))
      .catch(() => {})
  }

  // Poll for fresh student notifications every 30 s (cleanup on
  // logout / unmount / role change). Teachers: no polling.
  useEffect(() => {
    if (!isStudent || user.must_change_password) { setNewCount(0); return undefined }
    refreshBadge()
    const t = setInterval(refreshBadge, 30000)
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
        <div className="brand">🧭 Campus Navigator <span>VVCE, Mysuru</span></div>
        <div className="userbox">
          <DemoBadge />
          {portal && <span className="portal-chip">{portal.emoji} {portal.portalName}</span>}
          <span>{user.name} ({user.role}){group ? ` · ${group}` : ''}</span>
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
      <main className="container">
        {page === 'dashboard' && <Dashboard user={user} go={go} navigateToMap={navigateToMap} />}
        {page === 'map' && <MapPage presetDestination={mapDestination} />}
        {page === 'timetable' && <TimetablePage user={user} navigateToMap={navigateToMap} />}
        {page === 'announcements' && <AnnouncementsPage user={user} navigateToMap={navigateToMap} />}
        {page === 'notifications' && <NotificationsPage user={user} navigateToMap={navigateToMap} onSeen={markNotificationsSeen} />}
        {page === 'spaces' && <SpacesPage navigateToMap={navigateToMap} />}
      </main>
    </div>
  )
}
