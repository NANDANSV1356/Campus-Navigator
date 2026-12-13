import { useEffect, useState } from 'react'
import { api } from '../api.js'

const DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// A row is a lab session when the subject is a laboratory subject or
// the room is a lab room; everything else is a theory class.
const LAB_ROOMS = ['M308', 'M309', 'AB007']
function isLabRow(r) {
  return /laborator|\blab\b/i.test(r.subject || '') || LAB_ROOMS.includes(r.lab_name)
}

// Convert "11:30 AM" / "02:30 PM" to minutes so rows sort chronologically,
// not alphabetically (which wrongly puts 02:30 PM before 11:30 AM).
function timeToMinutes(value) {
  const match = String(value || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i)
  if (!match) return Number.MAX_SAFE_INTEGER
  let hours = Number(match[1])
  const minutes = Number(match[2])
  const period = (match[3] || '').toUpperCase()
  if (period === 'PM' && hours !== 12) hours += 12
  if (period === 'AM' && hours === 12) hours = 0
  return hours * 60 + minutes
}

export default function TimetablePage({ user, navigateToMap }) {
  const [semester, setSemester] = useState(user.semester || 5)
  const [section, setSection] = useState(user.section || 'B')
  const [day, setDay] = useState('')
  const [tab, setTab] = useState('all') // 'all' | 'class' | 'lab'
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!day) { setRows([]); setLoading(false); setError(''); return }
    setLoading(true)
    api.timetable({ semester, section, day, branch: user.branch || undefined })
      .then((r) => { setRows(r); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [semester, section, day, user.branch])

  const shown = rows
    .filter((r) => tab === 'all' || (tab === 'lab' ? isLabRow(r) : !isLabRow(r)))
    .sort((a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time))

  return (
    <div className="card">
      <h2>Timetable</h2>
      <div className="tt-tabs">
        <button type="button" className={tab === 'all' ? 'tt-tab active' : 'tt-tab'} onClick={() => setTab('all')}>All</button>
        <button type="button" className={tab === 'class' ? 'tt-tab active' : 'tt-tab'} onClick={() => setTab('class')}>Classes</button>
        <button type="button" className={tab === 'lab' ? 'tt-tab active' : 'tt-tab'} onClick={() => setTab('lab')}>Labs</button>
      </div>
      <div className="search-row">
        <label>Semester
          <input type="number" min="1" max="8" value={semester} onChange={(e) => setSemester(e.target.value)} />
        </label>
        <label>Section
          <input value={section} onChange={(e) => setSection(e.target.value.toUpperCase())} />
        </label>
        <label>Day
          <select value={day} onChange={(e) => setDay(e.target.value)}>
            {DAYS.map((d) => <option key={d} value={d}>{d === '' ? 'Choose a day' : d}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      {!day && <div className="empty-state">Select a day to view the timetable.</div>}
      {day && loading && <p className="muted">Loading timetable…</p>}
      {day && !loading && (
        <>
          <p className="tt-summary">{day} · {shown.length} {tab === 'lab' ? 'lab session' : tab === 'class' ? 'class' : 'session'}{shown.length === 1 ? '' : 'es'}</p>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Time</th><th>Subject</th><th>Room / Lab</th><th></th></tr></thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td className="tt-time">{r.start_time} – {r.end_time}</td>
                    <td className="tt-subject">{r.subject}{isLabRow(r) && <span className="badge" style={{ marginLeft: 8 }}>Lab</span>}</td>
                    <td><span className="room-pill">{r.lab_name || r.location_name}</span></td>
                    <td className="tt-action"><button className="primary btn-small" onClick={() => navigateToMap(r.location_id)}>Directions</button></td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan="4" className="muted">No {tab === 'lab' ? 'lab sessions' : tab === 'class' ? 'classes' : 'sessions'} on {day}.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
