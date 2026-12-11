import { useEffect, useState } from 'react'
import { api } from '../api.js'

const TYPE_LABEL = {
  extra_class: '⏰ Extra class',
  cancellation: '❌ Cancellation',
  room_change: '🔀 Room change',
  general: '📢 General',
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
    title: '', message: '', type: 'general',
    semester: 5, section: 'B', branch: 'AI/ML', location_id: '',
  })

  function load() {
    const filter = user.role === 'student'
      ? { semester: user.semester, section: user.section, branch: user.branch }
      : {}
    api.announcements(filter)
      .then((i) => { setItems(i); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])
  useEffect(() => { api.locations().then(setLocations).catch(() => {}) }, [])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function post(e) {
    e.preventDefault()
    setFormError('')
    setPosted('')
    setPosting(true)
    try {
      const result = await api.postAnnouncement({
        ...form,
        semester: Number(form.semester),
        location_id: form.location_id ? Number(form.location_id) : null,
      })
      setForm({ ...form, title: '', message: '' })
      const email = result?.email
      setPosted(email?.configured === false
        ? '✅ Published — students of that group can see it below and in Notifications. (Email is not set up yet, so no mail was sent.)'
        : email?.sent > 0
          ? `✅ Published — emailed to the class CR${email.failed ? ` (${email.failed} mail(s) failed)` : ''}. Students can also see it below and in Notifications.`
          : email?.cr_count === 0
            ? '✅ Published — students of that group can see it below and in Notifications. (No CR email is set for this class yet, so no mail was sent.)'
            : '✅ Published — students of that group can see it below and in Notifications.')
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
          <h2>📢 Post an announcement</h2>
          <p className="muted">Students of the selected semester / section / branch will see this in their feed and notifications — no WhatsApp needed.</p>
          <form onSubmit={post}>
            <label>Title<input required value={form.title} onChange={set('title')} /></label>
            <label>Message<textarea required rows="3" value={form.message} onChange={set('message')} /></label>
            <div className="row3">
              <label>Type
                <select value={form.type} onChange={set('type')}>
                  <option value="extra_class">Extra class</option>
                  <option value="cancellation">Cancellation</option>
                  <option value="room_change">Room change</option>
                  <option value="general">General</option>
                </select>
              </label>
              <label>Semester<input type="number" min="1" max="8" value={form.semester} onChange={set('semester')} /></label>
              <label>Section<input maxLength="1" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase().slice(0, 1) })} /></label>
            </div>
            <div className="row3">
              <label>Branch
                <select value={form.branch} onChange={set('branch')}>
                  <option value="AI/ML">AI/ML</option>
                  <option value="CSE">CSE</option>
                </select>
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
        <h2>📢 Announcements {user.role === 'student' ? `for ${user.semester} Sem • ${user.section} • ${user.branch}` : ''}</h2>
        {error && <p className="error">{error}</p>}
        {loading && <p className="muted">Loading announcements…</p>}
        {items.map((a) => (
          <div className="ann-card" key={a.id}>
            <p><span className="badge">{TYPE_LABEL[a.type] || a.type}</span> <strong>{a.title}</strong></p>
            <p>{a.message}</p>
            <p className="muted small">
              For {a.semester} Sem • {a.section}{a.branch ? ` • ${a.branch}` : ''}
              {a.faculty_name ? ` • by ${a.faculty_name}` : ''}
              {a.created_at ? ` • ${new Date(a.created_at).toLocaleString()}` : ''}
            </p>
            {a.location_id && (
              <button className="primary" onClick={() => navigateToMap(a.location_id)}>
                Navigate to {a.location_name} →
              </button>
            )}
          </div>
        ))}
        {!loading && items.length === 0 && <p className="muted">No announcements yet for your group.</p>}
      </div>
    </div>
  )
}
