import { useEffect, useState } from 'react'
import { api } from '../api.js'

const DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function TimetablePage({ user, navigateToMap }) {
  const [semester, setSemester] = useState(user.semester || 5)
  const [section, setSection] = useState(user.section || 'B')
  const [day, setDay] = useState('')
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

  return (
    <div className="card">
      <h2>🧪 Laboratory Timetable</h2>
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
        <thead><tr><th>Day</th><th>Subject</th><th>Lab</th><th>Time</th><th></th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.day_of_week}</td>
              <td>{r.subject}</td>
              <td>{r.location_name}</td>
              <td>{r.start_time} – {r.end_time}</td>
              <td><button className="primary" onClick={() => navigateToMap(r.location_id)}>Navigate →</button></td>
            </tr>
          ))}
          {!loading && rows.length === 0 && <tr><td colSpan="5" className="muted">No lab sessions found for this selection.</td></tr>}
        </tbody>
      </table>
      </div>
      <p className="muted small">Showing labs for Semester {semester} · Section {section}{user.branch ? ` · ${user.branch}` : ''}. Tap Navigate on a row to see the route to that lab.</p>
    </div>
  )
}
