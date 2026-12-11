import { useEffect, useState } from 'react'
import { api } from '../api.js'

// Same data call, two faces: for a student this is "Notifications &
// Reminders" (announcements for their group); for a teacher the API
// returns their own posts, so the page is "My Announcements".
// Students: opening this page marks notifications as seen (App clears
// the nav badge via onSeen), the nav badge also refreshes on a 30 s
// poll in App.jsx, and this page has its own Refresh button + a
// "Last updated" line so fresh updates are one tap away.
export default function NotificationsPage({ user, navigateToMap, onSeen }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  const isTeacher = user && user.role === 'faculty'

  function load() {
    setLoading(true)
    return api.notifications()
      .then((i) => {
        setItems(i)
        setError('')
        setLastUpdated(new Date())
        if (!isTeacher && onSeen) onSeen() // opening the page = seen
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="card">
      <div className="notif-head">
        <div>
          {isTeacher ? (
            <>
              <h2>📋 My Announcements</h2>
              <p className="muted">Announcements you have posted — students of the target group see these in their announcements feed and notifications.</p>
            </>
          ) : (
            <>
              <h2>🔔 Notifications &amp; Reminders</h2>
              <p className="muted">Announcements for your group, with extra classes shown as reminders.</p>
            </>
          )}
        </div>
        <div>
          <button className="primary" onClick={load} disabled={loading}>↻ Refresh</button>
          {lastUpdated && <p className="muted small">Last updated {lastUpdated.toLocaleTimeString()}</p>}
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">{isTeacher ? 'Loading your announcements…' : 'Loading notifications…'}</p>}
      {items.map((n) => (
        <div className="ann-card" key={n.id}>
          <p><span className="badge">{n.kind === 'reminder' ? '⏰ Reminder' : '📢 Announcement'}</span> <strong>{n.title}</strong></p>
          <p>{n.message}</p>
          {n.created_at && <p className="muted small">{new Date(n.created_at).toLocaleString()}</p>}
          {n.location_id && (
            <button className="primary" onClick={() => navigateToMap(n.location_id)}>
              Navigate to {n.location_name} →
            </button>
          )}
        </div>
      ))}
      {!loading && items.length === 0 && !error && (
        <p className="muted">{isTeacher ? 'You have not posted any announcements yet.' : 'No notifications yet.'}</p>
      )}
    </div>
  )
}
