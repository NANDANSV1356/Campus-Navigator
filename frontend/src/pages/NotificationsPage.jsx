import { useEffect, useState } from 'react'
import { api } from '../api.js'
import {
  cleanAnnouncementMessage,
  formatEventTime,
  formatStartsIn,
  parseEventDateTime,
} from '../liveUpdates.js'

// Same data call, two faces: for a student this is "Notifications &
// Reminders" (announcements for their group); for a teacher the API
// returns their own posts, so the page is "My Announcements".
// Students: opening this page marks notifications as seen (App clears
// the nav badge via onSeen). App polls every 15 seconds for live popups,
// and this page also auto-refreshes every 15 seconds.
export default function NotificationsPage({ user, navigateToMap, onSeen }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [popupPermission, setPopupPermission] = useState(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported',
  )

  const isTeacher = user && user.role === 'faculty'

  function load(showSpinner = true) {
    if (showSpinner) setLoading(true)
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

  useEffect(() => {
    load()
    const timer = setInterval(() => load(false), 15000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function enableBrowserPopups() {
    if (!('Notification' in window)) return
    const permission = await Notification.requestPermission()
    setPopupPermission(permission)
  }

  return (
    <div className="card">
      <div className="notif-head">
        <div>
          {isTeacher ? (
            <>
              <h2>My Announcements</h2>
              <p className="muted">Announcements posted by you.</p>
            </>
          ) : (
            <>
              <h2>Notifications</h2>
              <p className="muted">Live updates for your class · auto-refreshes every 15 seconds.</p>
            </>
          )}
        </div>
        <div className="notif-actions">
          {!isTeacher && popupPermission === 'default' && (
            <button className="live-toast-secondary" onClick={enableBrowserPopups}>
              Enable browser popups
            </button>
          )}
          {!isTeacher && popupPermission === 'granted' && (
            <span className="live-chip">Browser popups on</span>
          )}
          <button className="primary" onClick={() => load()} disabled={loading}>Refresh</button>
          {lastUpdated && <p className="muted small">Last updated {lastUpdated.toLocaleTimeString()}</p>}
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">{isTeacher ? 'Loading your announcements…' : 'Loading notifications…'}</p>}
      {items.map((n) => {
        const eventAt = parseEventDateTime(n)
        return (
        <div className="ann-card" key={n.id}>
          <p>
            <span className="badge">{n.kind === 'reminder' ? 'Reminder' : 'Announcement'}</span>{' '}
            {eventAt && <span className={formatStartsIn(eventAt) ? 'live-chip' : 'badge'}>{formatStartsIn(eventAt) ? `${formatStartsIn(eventAt)} · ` : ''}{formatEventTime(eventAt)}</span>}{' '}
            <strong>{n.title}</strong>
          </p>
          <p className="clamp-2 ann-message">{cleanAnnouncementMessage(n.message)}</p>
          {n.created_at && <p className="muted small">{new Date(n.created_at).toLocaleString()}</p>}
          {n.location_id && (
            <button className="primary btn-small" onClick={() => navigateToMap(n.location_id)}>
              Get directions
            </button>
          )}
        </div>
        )
      })}
      {!loading && items.length === 0 && !error && (
        <p className="muted">{isTeacher ? 'You have not posted any announcements yet.' : 'No notifications yet.'}</p>
      )}
    </div>
  )
}
