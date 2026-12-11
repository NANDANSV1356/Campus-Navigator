import { useState } from 'react'
import { api, storeSession } from '../api.js'

// First-login gate: seeded accounts start with a temporary password
// (students: their USN; faculty: a temp password from the admin). The
// app shows this screen after login and lets the user through only
// after they set their own password. The backend stores just a
// PBKDF2 hash of the new password — never the password itself.
export default function ChangePasswordPage({ user, onDone, onLogout }) {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (form.next !== form.confirm) {
      setError('New password and confirmation do not match')
      return
    }
    setBusy(true)
    try {
      const updated = await api.changePassword(form.current, form.next)
      storeSession(updated)
      onDone(updated)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-wrap">
      <div className="card login-card">
        <h1>🔐 Set your password</h1>
        <p className="muted">
          Welcome, {user.name}. This is your first login with a temporary
          password — please set your own password to continue. It is saved
          only as a secure hash.
        </p>
        <form onSubmit={submit}>
          <label>Current (temporary) password<input required type="password" value={form.current} onChange={set('current')} /></label>
          <label>New password (8+ characters)<input required type="password" value={form.next} onChange={set('next')} /></label>
          <label>Confirm new password<input required type="password" value={form.confirm} onChange={set('confirm')} /></label>
          {error && <p className="error">{error}</p>}
          <button className="primary w100" type="submit" disabled={busy}>{busy ? 'Please wait…' : 'Set password and continue'}</button>
        </form>
        <button className="linkbtn" onClick={onLogout}>Logout</button>
      </div>
    </div>
  )
}
