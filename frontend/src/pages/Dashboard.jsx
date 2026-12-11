import { useEffect, useState } from 'react'
import { api } from '../api.js'

const TYPE_FILTERS = ['', 'classroom', 'laboratory', 'department', 'office', 'seminar_hall', 'library', 'facility', 'interactive_classroom']

// Shared location search + result grid (used by both dashboards).
function LocationSearch({ navigateToMap }) {
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    api.locations(q, type)
      .then((locs) => { setLocations(locs); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [q, type])

  return (
    <div className="card">
      <h3>🔍 Search campus locations</h3>
      <div className="search-row">
        <input placeholder="Search classrooms, labs, departments, library…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {TYPE_FILTERS.map((t) => (
            <option key={t} value={t}>{t === '' ? 'All types' : t.replaceAll('_', ' ')}</option>
          ))}
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading locations…</p>}
      <div className="grid">
        {locations.map((loc) => (
          <div className="loc-card" key={loc.id}>
            <h4>{loc.name}</h4>
            <p className="muted small">{loc.type.replaceAll('_', ' ')} • {loc.building || ''}{loc.floor ? ` • ${loc.floor}` : ''}</p>
            <p className="small">{loc.description}</p>
            <p className="small"><span className={`badge status-${(loc.status || '').replaceAll(' ', '-')}`}>{loc.status}</span>
              {loc.opening_hours ? ` · ${loc.opening_hours}` : ''}</p>
            <button className="primary" onClick={() => navigateToMap(loc.id)}>Navigate →</button>
          </div>
        ))}
        {!loading && locations.length === 0 && !error && <p className="muted">No locations match your search.</p>}
      </div>
    </div>
  )
}

export default function Dashboard({ user, go, navigateToMap }) {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    api.notifications().then(setNotifications).catch(() => {})
  }, [])

  const quickLinks = (
    <div className="quick-links">
      <button onClick={() => go('map')}>🗺️ Campus Map &amp; Route</button>
      <button onClick={() => go('timetable')}>🧪 Lab Timetable</button>
      <button onClick={() => go('announcements')}>📢 Announcements</button>
      <button onClick={() => go('spaces')}>🏛️ Spaces &amp; Library</button>
    </div>
  )

  // ------------------------- Teacher dashboard -------------------------
  if (user.role === 'faculty') {
    return (
      <div>
        <h2>Welcome, {user.name} 👋</h2>
        <p className="muted">Teacher account{user.branch ? ` • ${user.branch}` : ''}</p>

        <div className="card post-cta">
          <h3>📢 Post an Announcement</h3>
          <p>Send an extra-class notice, a cancellation or a room change directly to a class group — no WhatsApp needed.</p>
          <button className="primary" onClick={() => go('announcements')}>Post an announcement →</button>
        </div>

        {quickLinks}

        <div className="card notice">
          <h3>📋 My recent announcements</h3>
          {notifications.length === 0 && <p className="muted">You have not posted any announcements yet.</p>}
          {notifications.slice(0, 3).map((n) => (
            <p key={n.id}><strong>{n.title}</strong> — {n.message}</p>
          ))}
          {notifications.length > 0 && (
            <button className="linkbtn" onClick={() => go('notifications')}>See all my announcements →</button>
          )}
        </div>

        <LocationSearch navigateToMap={navigateToMap} />
      </div>
    )
  }

  // ------------------------- Student dashboard -------------------------
  return (
    <div>
      <h2>Welcome, {user.name} 👋</h2>
      <p className="muted">
        {`${user.semester ? `Semester ${user.semester}` : ''} ${user.section ? `• Section ${user.section}` : ''} ${user.branch ? `• ${user.branch}` : ''}`}
      </p>

      {quickLinks}

      {notifications.length > 0 && (
        <div className="card notice">
          <h3>🔔 Latest for you</h3>
          {notifications.slice(0, 3).map((n) => (
            <p key={n.id}><strong>{n.kind === 'reminder' ? '⏰ Reminder: ' : ''}{n.title}</strong> — {n.message}</p>
          ))}
          <button className="linkbtn" onClick={() => go('notifications')}>See all notifications →</button>
        </div>
      )}

      <LocationSearch navigateToMap={navigateToMap} />
    </div>
  )
}
