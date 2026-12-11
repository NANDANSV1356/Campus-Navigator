import { useEffect, useState } from 'react'
import { api } from '../api.js'

const DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// A row is a lab session when the subject is a laboratory subject or
// the room is a lab room; everything else is a theory class.
const LAB_ROOMS = ['M308', 'M309', 'AB007']
function isLabRow(r) {
  return /laborator|\blab\b/i.test(r.subject || '') || LAB_ROOMS.includes(r.lab_name)
}

export default function TimetablePage({ user, navigateToMap }) {
  const [semester, setSemester] = useState(user.semester || 5)
  const [section, setSection] = useState(user.section || 'B')
  const [day, setDay] = useState('')
  const [tab, setTab] = useState('class') // 'class' | 'lab'
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    api.timetable({ semester, section, day, branch: user.branch || undefined })
      .then((r) => { setRows(r); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [semester, section, day, user.branch])

  const shown = rows.filter((r) => (tab === 'lab' ? isLabRow(r) : !isLabRow(r)))

  return (
    <div className="card">
      <h2>🗓️ Timetable</h2>
      <div className="tt-tabs">
        <button type="button" className={tab === 'class' ? 'tt-tab active' : 'tt-tab'} onClick={() => setTab('class')}>📚 Class Timetable</button>
        <button type="button" className={tab === 'lab' ? 'tt-tab active' : 'tt-tab'} onClick={() => setTab('lab')}>🧪 Lab Timetable</button>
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
            {DAYS.map((d) => <option key={d} value={d}>{d === '' ? 'All days' : d}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading timetable…</p>}
      <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Day</th><th>Subject</th><th>{tab === 'lab' ? 'Lab' : 'Room'}</th><th>Time</th><th></th></tr></thead>
        <tbody>
          {shown.map((r) => (
            <tr key={r.id}>
              <td>{r.day_of_week}</td>
              <td>{r.subject}</td>
              <td>{r.lab_name || r.location_name}</td>
              <td>{r.start_time} – {r.end_time}</td>
              <td><button className="primary" onClick={() => navigateToMap(r.location_id)}>Navigate →</button></td>
            </tr>
          ))}
          {!loading && shown.length === 0 && <tr><td colSpan="5" className="muted">No {tab === 'lab' ? 'lab sessions' : 'classes'} found for this selection.</td></tr>}
        </tbody>
      </table>
      </div>
      <p className="muted small">Showing {tab === 'lab' ? 'labs' : 'classes'} for Semester {semester} · Section {section}{user.branch ? ` · ${user.branch}` : ''}. Tap Navigate on a row to see the route.</p>
    </div>
  )
}
