import { useEffect, useState } from 'react'
import { api } from '../api.js'
import {
  cleanAnnouncementMessage,
  formatEventTime,
  formatStartsIn,
  parseEventDateTime,
} from '../liveUpdates.js'

const TYPE_LABEL = {
  extra_class: 'Extra class',
  cancellation: 'Cancellation',
  room_change: 'Room change',
  general: 'General',
}

export default function AnnouncementsPage({ user, navigateToMap }) {
  const [items, setItems] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)
  const [posted, setPosted] = useState('')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({
    title: '', message: '', type: 'general', event_at: '', event_end_at: '',
    semester: 5, section: 'B', branch: 'AI/ML', location_id: '',
  })
  const [teaching, setTeaching] = useState(null) // faculty: classes they teach

  function load() {
    const filter = user.role === 'student'
      ? { semester: user.semester, section: user.section, branch: user.branch }
      : {}
    api.announcements(filter)
      .then((i) => { setItems(i); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { api.locations().then(setLocations).catch(() => {}) }, [])
  useEffect(() => {
    if (user.role !== 'faculty') return
    api.myClasses().then((r) => {
      const t = r.teaching || []
      setTeaching(t)
      if (t.length) setForm((f) => ({ ...f, semester: t[0].semester, section: t[0].section }))
    }).catch(() => setTeaching([]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function post(e) {
    e.preventDefault()
    setFormError('')
    setPosted('')
    setPosting(true)
    try {
      const { event_at, event_end_at, ...announcement } = form
      if (event_at && event_end_at && event_end_at <= event_at) {
        setFormError('Class end time must be after the start time')
        setPosting(false)
        return
      }
      let message = form.message.trim()
      if (event_at) message += `\nEvent time: ${event_at.replace('T', ' ')}.`
      if (event_end_at) message += `\nEvent end time: ${event_end_at.replace('T', ' ')}.`
      const result = await api.postAnnouncement({
        ...announcement,
        // Setting a class time means this is a timed class update, even
        // if Type was left on its General default.
        type: event_at && announcement.type === 'general' ? 'extra_class' : announcement.type,
        message,
        semester: Number(form.semester),
        location_id: form.location_id ? Number(form.location_id) : null,
      })
      setForm({ ...form, title: '', message: '', event_at: '', event_end_at: '' })
      const email = result?.email
      setPosted(email?.configured === false
        ? 'Published. Students in the selected class can now see this announcement. Email is not configured, so no mail was sent.'
        : email?.sent > 0
          ? `Published and emailed to the class CRs${email.failed ? ` (${email.failed} mail(s) failed)` : ''}.`
          : email?.cr_count === 0
            ? 'Published. No CR email is configured for this class, so no mail was sent.'
            : 'Published. Students in the selected class can now see this announcement.')
      load()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setPosting(false)
    }
  }

  return (
    <div>
      {user.role === 'faculty' && (
        <div className="card">
          <h2>Post an announcement</h2>
          <p className="muted">Select the class that should receive this update.</p>
          <form onSubmit={post}>
            <label>Title<input required value={form.title} onChange={set('title')} /></label>
            <label>Message<textarea required rows="3" value={form.message} onChange={set('message')} /></label>
            <label>Class / event date &amp; time (for live reminder)
              <input type="datetime-local" value={form.event_at} onChange={set('event_at')} />
            </label>
            <label>Class end date &amp; time
              <input type="datetime-local" value={form.event_end_at} onChange={set('event_end_at')} />
            </label>
            <p className="muted small live-form-hint">
              Set this for an extra class and students will get reminders only within 2 hours of the class: at 2 hours, 1 hour, 30 minutes and 10 minutes before it starts.
            </p>
            <div className="row3">
              <label>Type
                <select value={form.type} onChange={set('type')}>
                  <option value="extra_class">Extra class</option>
                  <option value="cancellation">Cancellation</option>
                  <option value="room_change">Room change</option>
                  <option value="general">General</option>
                </select>
              </label>
              <label>Class (only classes you teach)
                <select value={`${form.semester}-${form.section}`} onChange={(e) => {
                  const [sem, sec] = e.target.value.split('-')
                  setForm({ ...form, semester: Number(sem), section: sec })
                }}>
                  {[...new Map((teaching || []).map((t) => [`${t.semester}-${t.section}`, t])).values()]
                    .map((t) => (
                      <option key={`${t.semester}-${t.section}`} value={`${t.semester}-${t.section}`}>
                        {t.semester} Sem · Section {t.section}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <div className="row3">
              <label>Branch
                <input value="AI/ML" readOnly />
              </label>
              <label>Linked location (for Navigate button)
                <select value={form.location_id} onChange={set('location_id')}>
                  <option value="">— none —</option>
                  {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </label>
            </div>
            {formError && <p className="error">{formError}</p>}
            {posted && <p className="success">{posted}</p>}
            <button className="primary" type="submit" disabled={posting}>{posting ? 'Publishing…' : 'Publish announcement'}</button>
          </form>
        </div>
      )}

      <div className="card">
        <h2>Announcements</h2>
        {user.role === 'student' && (
          <p className="muted">Semester {user.semester} · Section {user.section} · {user.branch}</p>
        )}
        {error && <p className="error">{error}</p>}
        {loading && <p className="muted">Loading announcements…</p>}
        {items.map((a) => {
          const eventAt = parseEventDateTime(a)
          return (
          <div className="ann-card" key={a.id}>
            <p>
              <span className="badge">{TYPE_LABEL[a.type] || a.type}</span>{' '}
              {eventAt && <span className={formatStartsIn(eventAt) ? 'live-chip' : 'badge'}>{formatStartsIn(eventAt) ? `${formatStartsIn(eventAt)} · ` : ''}{formatEventTime(eventAt)}</span>}{' '}
              <strong>{a.title}</strong>
            </p>
            <p>{cleanAnnouncementMessage(a.message)}</p>
            <p className="muted small">
              For {a.semester} Sem • {a.section}{a.branch ? ` • ${a.branch}` : ''}
              {a.faculty_name ? ` • by ${a.faculty_name}` : ''}
              {a.created_at ? ` • ${new Date(a.created_at).toLocaleString()}` : ''}
            </p>
            {a.location_id && (
              <button className="primary" onClick={() => navigateToMap(a.location_id)}>
                Get directions
              </button>
            )}
          </div>
          )
        })}
        {!loading && items.length === 0 && <p className="muted">No announcements yet for your group.</p>}
      </div>
    </div>
  )
}
