import { useState } from 'react'
import { api, storeSession } from '../api.js'
import PasswordInput from '../components/PasswordInput.jsx'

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

  // Strong password rules — same checks the backend enforces.
  const rules = [
    ['At least 10 characters', form.next.length >= 10],
    ['One uppercase letter (A-Z)', /[A-Z]/.test(form.next)],
    ['One lowercase letter (a-z)', /[a-z]/.test(form.next)],
    ['One number (0-9)', /[0-9]/.test(form.next)],
    ['One special character (@ # $ etc.)', /[^A-Za-z0-9]/.test(form.next)],
    ['No spaces, no "VVCE", no your USN', !form.next.includes(' ')
      && !form.next.toLowerCase().includes('vvce')
      && !(user.usn && form.next.toLowerCase().includes(user.usn.toLowerCase()))],
  ]
  const strong = rules.every(([, ok]) => ok)
  const pwField = (key, label) => (
    <label>{label}<PasswordInput required value={form[key]} onChange={set(key)} /></label>
  )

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
        <p className="login-eyebrow">Campus Navigator</p>
        <h1>Set your password</h1>
        <p className="muted">Welcome, {user.name}. Set a new password to continue.</p>
        <form onSubmit={submit}>
          {pwField('current', 'Current (temporary) password')}
          {pwField('next', 'New password')}
          <ul className="small" style={{ margin: '4px 0 10px', paddingLeft: 18 }}>
            {rules.map(([label, ok]) => (
              <li key={label} style={{ color: ok ? 'green' : '#888' }}>{ok ? '✓' : '○'} {label}</li>
            ))}
          </ul>
          {pwField('confirm', 'Confirm new password')}
          {error && <p className="error">{error}</p>}
          <button className="primary w100" type="submit" disabled={busy || !strong}>{busy ? 'Please wait…' : 'Set password and continue'}</button>
        </form>
        <button className="linkbtn" onClick={onLogout}>Logout</button>
      </div>
    </div>
  )
}
