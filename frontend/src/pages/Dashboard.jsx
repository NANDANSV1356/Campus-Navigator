import { useEffect, useState } from 'react'
import { api } from '../api.js'
import {
  cleanAnnouncementMessage,
  formatEventTime,
  formatStartsIn,
  isWithinReminderWindow,
  parseEventDateTime,
} from '../liveUpdates.js'

const TYPE_FILTERS = ['', 'classroom', 'laboratory', 'department', 'office', 'seminar_hall', 'library', 'facility', 'interactive_classroom']

// Shared location search + result grid (used by both dashboards).
function LocationSearch({ navigateToMap }) {
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const hasSearch = q.trim() !== '' || type !== ''
  const visibleLocations = hasSearch ? locations.slice(0, 9) : []

  useEffect(() => {
    setLoading(true)
    api.locations(q, type)
      .then((locs) => { setLocations(locs); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [q, type])

  return (
    <div className="card">
      <h3>Find a place</h3>
      <div className="search-row">
        <input placeholder="Search by place name" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {TYPE_FILTERS.map((t) => (
            <option key={t} value={t}>{t === '' ? 'All types' : t.replaceAll('_', ' ')}</option>
          ))}
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && hasSearch && <p className="muted">Searching…</p>}
      {!hasSearch && <p className="muted small">Enter a place name or choose a type.</p>}
      <div className="grid">
        {visibleLocations.map((loc) => (
          <div className="loc-card" key={loc.id}>
            <h4>{loc.name}</h4>
            <p className="muted small">{loc.type.replaceAll('_', ' ')} • {loc.building || ''}{loc.floor ? ` • ${loc.floor}` : ''}</p>
            <p className="small"><span className={`badge status-${(loc.status || '').replaceAll(' ', '-')}`}>{loc.status}</span>
              {loc.opening_hours ? ` · ${loc.opening_hours}` : ''}</p>
            <button className="linkbtn" onClick={() => navigateToMap(loc.id)}>Get directions</button>
          </div>
        ))}
        {!loading && hasSearch && locations.length === 0 && !error && <p className="muted">No places found.</p>}
        {locations.length > visibleLocations.length && hasSearch && (
          <p className="muted small">Showing the first 9 matches. Refine your search to see fewer results.</p>
        )}
      </div>
    </div>
  )
}

// Teacher-only: set where the hackathon takes place. The public
// Hackathon Visitors page reads this and routes visitors to the venue;
// they only pick their starting point.
function HackathonVenueCard() {
  const [locations, setLocations] = useState([])
  const [venue, setVenue] = useState(null)
  const [locId, setLocId] = useState('')
  const [eventName, setEventName] = useState('')
  const [startAt, setStartAt] = useState('')
  const [endAt, setEndAt] = useState('')
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.locations().then(setLocations).catch(() => {})
    api.getHackathon().then((v) => {
      setVenue(v)
      if (v?.location_id) {
        setLocId(String(v.location_id)); setNote(v.note || '')
        setEventName(v.event_name || '')
        setStartAt(v.start_at ? v.start_at.slice(0, 16) : '')
        setEndAt(v.end_at ? v.end_at.slice(0, 16) : '')
      }
    }).catch(() => {})
  }, [])

  async function save(e) {
    e.preventDefault()
    setMsg('')
    setBusy(true)
    try {
      const v = await api.setHackathonVenue(Number(locId), note, eventName, null, startAt || null, endAt || null)
      setVenue(v)
      setMsg(`Hackathon venue updated: ${v.location_name}.`)
    } catch (err) {
      setMsg(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card">
      <h3>Hackathon Venue</h3>
      <p className="muted">Set the hackathon name, start and end date &amp; time and venue shown on the public visitor page. Duration is calculated automatically.</p>
      {venue?.location_name && <p>Current: <strong>{venue.event_name || 'Hackathon'}</strong> at <strong>{venue.location_name}</strong>{venue.duration_hours ? ` · ${venue.duration_hours} hours${venue.duration_hours === 24 ? ' (1 day)' : venue.duration_hours === 48 ? ' (2 days)' : ''}` : ''}{venue.note ? ` — ${venue.note}` : ''}</p>}
      <form onSubmit={save}>
        <div className="hack-form">
          <label>Hackathon name
            <input value={eventName} onChange={(e) => setEventName(e.target.value)} placeholder="e.g. HackVVCE 2026" />
          </label>
          <label>Start date &amp; time
            <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} />
          </label>
          <label>End date &amp; time
            <input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} />
          </label>
          {startAt && endAt && new Date(endAt) > new Date(startAt) && (
            <p className="muted small hack-wide">Duration: {Math.round((new Date(endAt) - new Date(startAt)) / 3600000)} hours</p>
          )}
          <label>Venue place
            <select required value={locId} onChange={(e) => setLocId(e.target.value)}>
              <option value="">Select a place</option>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </label>
          <label className="hack-wide">Note for visitors (optional)
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note for visitors" />
          </label>
          <button className="primary hack-wide" type="submit" disabled={busy || !locId}>{busy ? 'Saving…' : 'Set venue'}</button>
        </div>
      </form>
      {msg && <p className="small">{msg}</p>}
    </div>
  )
}


const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function timeToMinutes(value) {
  const match = String(value || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
  if (!match) return 0
  let hour = Number(match[1]) % 12
  if (match[3].toUpperCase() === 'PM') hour += 12
  return hour * 60 + Number(match[2])
}

function isLab(session) {
  return /laboratory|\blab\b/i.test(session.subject || '')
}

function TodaySchedule({ sessions, dayLabel, isToday, now, go, navigateToMap }) {
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const sorted = [...sessions].sort((a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time))
  const next = isToday ? sorted.find((session) => timeToMinutes(session.end_time) > nowMinutes) : sorted[0]

  return (
    <section className="card dashboard-panel">
      <div className="panel-head">
        <div>
          <p className="panel-eyebrow">{isToday ? 'Today' : 'Next college day'}</p>
          <h3>{dayLabel} schedule</h3>
        </div>
        <button className="linkbtn" onClick={() => go('timetable')}>Full timetable</button>
      </div>

      {sorted.length === 0 && <p className="muted">No sessions found for this day.</p>}
      <div className="schedule-list">
        {sorted.map((session) => {
          const start = timeToMinutes(session.start_time)
          const end = timeToMinutes(session.end_time)
          const current = isToday && nowMinutes >= start && nowMinutes < end
          const upcoming = next && session.id === next.id && !current
          return (
            <article className={`schedule-item${current ? ' is-current' : ''}${upcoming ? ' is-next' : ''}`} key={session.id}>
              <div className="schedule-time">
                <strong>{session.start_time}</strong>
                <span>{session.end_time}</span>
              </div>
              <div className="schedule-main">
                <p>
                  <strong>{session.subject}</strong>
                  {isLab(session) && <span className="lab-chip">Lab</span>}
                  {current && <span className="live-chip">Now</span>}
                  {upcoming && <span className="next-chip">Next</span>}
                </p>
                <span>{session.lab_name || session.location_name}</span>
              </div>
              {session.location_id && (
                <button className="linkbtn schedule-directions" onClick={() => navigateToMap(session.location_id)}>
                  Directions
                </button>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

function LiveAnnouncements({ notifications, now, go, navigateToMap }) {
  const upcoming = notifications
    .map((item) => ({ item, eventAt: parseEventDateTime(item, now) }))
    .filter(({ eventAt }) => isWithinReminderWindow(eventAt, now))
    .sort((a, b) => a.eventAt - b.eventAt)[0]

  return (
    <section className="card dashboard-panel live-panel">
      <div className="panel-head">
        <div>
          <p className="panel-eyebrow">Official updates</p>
          <h3>Announcements</h3>
        </div>
        <button className="linkbtn" onClick={() => go('notifications')}>All notifications</button>
      </div>

      {upcoming && (
        <div className="upcoming-live">
          <span>{formatStartsIn(upcoming.eventAt, now)}</span>
          <strong>{upcoming.item.title}</strong>
          <small>
            {formatEventTime(upcoming.eventAt)}
            {upcoming.item.location_name ? ` · ${upcoming.item.location_name}` : ''}
          </small>
        </div>
      )}

      {notifications.length === 0 && (
        <div className="empty-state">No announcements for your class yet. New updates will appear here live.</div>
      )}
      <div className="dashboard-updates">
        {notifications.slice(0, 3).map((item) => {
          const eventAt = parseEventDateTime(item, now)
          return (
            <article className="dashboard-update" key={item.id}>
              <div>
                <p>
                  <span className="badge">{item.kind === 'reminder' ? 'Reminder' : 'Announcement'}</span>
                  {isWithinReminderWindow(eventAt, now) && <span className="live-chip">{formatStartsIn(eventAt, now)}</span>}
                </p>
                <strong>{item.title}</strong>
                <span className="clamp-2">{cleanAnnouncementMessage(item.message)}</span>
                {eventAt && <small>{formatEventTime(eventAt)}{item.location_name ? ` · ${item.location_name}` : ''}</small>}
              </div>
              {item.location_id && (
                <button className="linkbtn" onClick={() => navigateToMap(item.location_id)}>Directions</button>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}


export default function Dashboard({ user, go, navigateToMap }) {
  const [notifications, setNotifications] = useState([])
  const [sessions, setSessions] = useState([])
  const [now, setNow] = useState(() => new Date())

  const todayName = DAY_NAMES[now.getDay()]
  const scheduleDay = ['Saturday', 'Sunday'].includes(todayName) ? 'Monday' : todayName
  const isToday = scheduleDay === todayName

  useEffect(() => {
    const loadNotifications = () => api.notifications().then(setNotifications).catch(() => {})
    loadNotifications()
    const timer = setInterval(() => {
      setNow(new Date())
      loadNotifications()
    }, 15000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (user.role !== 'student') return
    api.timetable({
      semester: user.semester,
      section: user.section,
      branch: user.branch,
      day: scheduleDay,
    }).then(setSessions).catch(() => setSessions([]))
    // scheduleDay is derived from the current date; load once per login/day.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, scheduleDay])

  const sortedSessions = [...sessions].sort(
    (a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time),
  )
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const nextSession = isToday
    ? sortedSessions.find((session) => timeToMinutes(session.end_time) > nowMinutes)
    : sortedSessions[0]
  const nextAnnouncement = notifications
    .map((item) => ({ item, eventAt: parseEventDateTime(item, now) }))
    .filter(({ eventAt }) => isWithinReminderWindow(eventAt, now))
    .sort((a, b) => a.eventAt - b.eventAt)[0]


  const teacherQuickLinks = (
    <div className="quick-links dashboard-quick-links">
      <button onClick={() => go('map')}>Campus Map</button>
      <button onClick={() => go('timetable')}>Timetable</button>
      <button onClick={() => go('announcements')}>Post Announcement</button>
      <button onClick={() => go('spaces')}>Spaces</button>
    </div>
  )

  // ------------------------- Teacher dashboard -------------------------
  if (user.role === 'faculty') {
    return (
      <div>
        <h2 className="page-title">Welcome, {user.name}</h2>
        <p className="muted">Teacher account{user.branch ? ` • ${user.branch}` : ''}</p>

        <div className="card post-cta">
          <h3>Post an announcement</h3>
          <p className="muted">Send an update to a selected class. Add the class date/time for live student reminders.</p>
          <button className="primary" onClick={() => go('announcements')}>Create announcement</button>
        </div>

        <HackathonVenueCard />
        {teacherQuickLinks}

        <div className="card notice">
          <h3>Recent announcements</h3>
          {notifications.length === 0 && <p className="muted">You have not posted any announcements yet.</p>}
          {notifications.slice(0, 3).map((n) => {
            const eventAt = parseEventDateTime(n, now)
            return (
              <div className="update-item" key={n.id}>
                <strong>{n.title}</strong>
                <span>{cleanAnnouncementMessage(n.message)}</span>
                {eventAt && <small className={isWithinReminderWindow(eventAt, now) ? 'live-chip' : 'badge'}>{isWithinReminderWindow(eventAt, now) ? `${formatStartsIn(eventAt, now)} · ` : ''}{formatEventTime(eventAt)}</small>}
              </div>
            )
          })}
          {notifications.length > 0 && (
            <button className="linkbtn" onClick={() => go('notifications')}>View all</button>
          )}
        </div>

        <LocationSearch navigateToMap={navigateToMap} />
      </div>
    )
  }

  // ------------------------- Student dashboard -------------------------
  const classLabel = [
    user.semester ? `Semester ${user.semester}` : null,
    user.section ? `Section ${user.section}` : null,
    user.branch,
  ].filter(Boolean).join(' • ')

  return (
    <div className="student-dashboard">
      <section className="dashboard-hero">
        <div>
          <p className="hero-eyebrow">
            {now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}
            {' · '}
            {now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </p>
          <h2>Student Dashboard</h2>
          <p>Welcome, {user.name} · {classLabel}</p>
        </div>
        <div className="hero-next">
          <span>{nextAnnouncement ? 'Upcoming announcement' : nextSession ? (isToday ? 'Next session' : 'First session Monday') : 'Today'}</span>
          <strong>
            {nextAnnouncement
              ? `${formatStartsIn(nextAnnouncement.eventAt, now)} — ${nextAnnouncement.item.title}`
              : nextSession
                ? `${nextSession.start_time} — ${nextSession.subject}`
                : 'No more sessions today'}
          </strong>
          <small>
            {nextAnnouncement
              ? formatEventTime(nextAnnouncement.eventAt)
              : nextSession
                ? `${nextSession.lab_name || nextSession.location_name} · ends ${nextSession.end_time}`
                : 'Check announcements below.'}
          </small>
        </div>
      </section>


      <div className="dashboard-grid">
        <TodaySchedule
          sessions={sortedSessions}
          dayLabel={scheduleDay}
          isToday={isToday}
          now={now}
          go={go}
          navigateToMap={navigateToMap}
        />
        <LiveAnnouncements
          notifications={notifications}
          now={now}
          go={go}
          navigateToMap={navigateToMap}
        />
      </div>

      <LocationSearch navigateToMap={navigateToMap} />
    </div>
  )
}
