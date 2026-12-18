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
  const isFaculty = user.role === 'faculty'
  const [teaching, setTeaching] = useState(null) // faculty: classes they teach
  const [semester, setSemester] = useState(user.semester || 5)
  const [section, setSection] = useState(user.section || 'B')
  const [day, setDay] = useState('Monday')
  const [tab, setTab] = useState('all') // 'all' | 'class' | 'lab'
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Teacher: load the classes they teach; timetable shows only those.
  useEffect(() => {
    if (!isFaculty) return
    api.myClasses().then((r) => {
      const t = r.teaching || []
      setTeaching(t)
      if (t.length) { setSemester(t[0].semester); setSection(t[0].section) }
    }).catch(() => setTeaching([]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    setLoading(true)
    api.timetable({ semester, section, day: day === 'All' ? undefined : day, branch: user.branch || undefined })
      .then((r) => { setRows(r); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [semester, section, day, user.branch])

  const myCodes = isFaculty && teaching
    ? teaching.filter((t) => t.semester === Number(semester) && t.section === section).map((t) => t.code)
    : null
  const shown = rows
    .filter((r) => !myCodes || myCodes.some((c) => (r.subject || '').includes(`(${c})`)))
    .filter((r) => tab === 'all' || (tab === 'lab' ? isLabRow(r) : !isLabRow(r)))
    .sort((a, b) => (DAYS.indexOf(a.day_of_week) - DAYS.indexOf(b.day_of_week))
      || (timeToMinutes(a.start_time) - timeToMinutes(b.start_time)))

  return (
    <div className="card">
      <h2>{isFaculty ? 'My Timetable' : 'Timetable'}</h2>
      {isFaculty && teaching && teaching.length > 0 && (
        <p className="muted">Showing only your classes: {teaching.map((t) => `${t.subject} (${t.semester} Sem ${t.section})`).join(' · ')}</p>
      )}
      {isFaculty && teaching && teaching.length === 0 && (
        <p className="muted">No classes are mapped to your account yet.</p>
      )}
      <div className="tt-tabs">
        <button type="button" className={tab === 'all' ? 'tt-tab active' : 'tt-tab'} onClick={() => setTab('all')}>All</button>
        <button type="button" className={tab === 'class' ? 'tt-tab active' : 'tt-tab'} onClick={() => setTab('class')}>Classes</button>
        <button type="button" className={tab === 'lab' ? 'tt-tab active' : 'tt-tab'} onClick={() => setTab('lab')}>Labs</button>
      </div>
      <div className="search-row">
        {isFaculty ? (
          <label>My class
            <select value={`${semester}-${section}`} onChange={(e) => {
              const [sem, sec] = e.target.value.split('-')
              setSemester(Number(sem)); setSection(sec)
            }}>
              {[...new Map((teaching || []).map((t) => [`${t.semester}-${t.section}`, t])).values()]
                .map((t) => (
                  <option key={`${t.semester}-${t.section}`} value={`${t.semester}-${t.section}`}>
                    {t.semester} Sem · Section {t.section}
                  </option>
                ))}
            </select>
          </label>
        ) : (
          <>
            <label>Semester
              <input type="number" min="1" max="8" value={semester} onChange={(e) => setSemester(e.target.value)} />
            </label>
            <label>Section
              <input value={section} onChange={(e) => setSection(e.target.value.toUpperCase())} />
            </label>
          </>
        )}
        <label>Day
          <select value={day} onChange={(e) => setDay(e.target.value)}>
            <option value="All">All days</option>
            {DAYS.filter(Boolean).map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading timetable…</p>}
      {!loading && (
        <>
          <p className="tt-summary">{day === 'All' ? 'All days' : day} · {shown.length} {tab === 'lab' ? 'lab session' : tab === 'class' ? 'class' : 'session'}{shown.length === 1 ? '' : 'es'}</p>
          <div className="table-wrap">
            <table className="table">
              <thead><tr>{day === 'All' && <th>Day</th>}<th>Time</th><th>Subject</th><th>Room / Lab</th><th></th></tr></thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id}>
                    {day === 'All' && <td>{r.day_of_week}</td>}
                    <td className="tt-time">{r.start_time} – {r.end_time}</td>
                    <td className="tt-subject">{r.subject}{isLabRow(r) && <span className="badge" style={{ marginLeft: 8 }}>Lab</span>}</td>
                    <td><span className="room-pill">{r.lab_name || r.location_name}</span></td>
                    <td className="tt-action"><button className="primary btn-small" onClick={() => navigateToMap(r.location_id)}>Directions</button></td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan={day === 'All' ? 5 : 4} className="muted">No {tab === 'lab' ? 'lab sessions' : tab === 'class' ? 'classes' : 'sessions'} on {day}.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
