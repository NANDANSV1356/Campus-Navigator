import { useEffect, useState } from 'react'
import { api, clearSession, storeSession } from '../api.js'
import { PORTALS, portalFromHash, portalMismatchMessage, roleMatchesPortal } from '../portals.js'
import DemoBadge from '../components/DemoBadge.jsx'
import PasswordInput from '../components/PasswordInput.jsx'

// Entry flow (no registration anywhere — accounts are pre-created):
//  1. The PUBLIC entry (http://localhost:5173) shows ONLY the Student
//     Login. Nothing on this page mentions or links to a teacher login.
//  2. The Teacher Login is HIDDEN — teachers open it only through the
//     secret link http://localhost:5173/#/teacher (shared with faculty
//     only). LoginPage derives its portal from the URL hash via
//     portalFromHash() and follows hash changes live.
//  3. After login the returned user.role is enforced: the Student Site
//     accepts only students, the Teacher Site only teachers. A mismatch
//     clears the session and shows a clear error.
export default function LoginPage({ onLogin }) {
  const [portal, setPortal] = useState(() =>
    typeof window !== 'undefined' ? portalFromHash(window.location.hash) : 'student')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ email: '', password: '' })

  // Follow the hash live: pasting the secret teacher link while this
  // page is already open switches to the Teacher Login (and back).
  useEffect(() => {
    function onHashChange() {
      setPortal(portalFromHash(window.location.hash))
      setError('')
      setForm({ email: '', password: '' })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  // USNs are uppercase: while typing a USN (no '@'), show it in caps so
  // lowercase entry still logs in. Emails stay exactly as typed.
  const setIdent = (e) => {
    const v = e.target.value
    setForm({ ...form, email: v.includes('@') ? v : v.toUpperCase() })
  }

  // Teacher login card only: go back to the public Student Site.
  // Clears the hash WITHOUT reloading; no element anywhere else in the
  // app navigates to the teacher hash.
  function backToStudentSite() {
    window.history.pushState(null, '', window.location.pathname + window.location.search)
    setPortal('student')
    setError('')
    setForm({ email: '', password: '' })
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const user = await api.login(form.email, form.password)
      if (!roleMatchesPortal(user, portal)) {
        clearSession()
        setError(portalMismatchMessage(user, portal))
        return
      }
      storeSession(user)
      onLogin(user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  // Defensive: 'hackathon' is a valid hash but has no login page (App
  // renders the visitor site instead). If this page ever sees it in the
  // transient moment of a hash change, fall back to the student login
  // rather than crashing on an undefined portal.
  const p = PORTALS[portal] || PORTALS.student
  return (
    <div className="login-wrap">
      <div className="card login-card">
        <img className="login-logo" src="/vvce-logo.png" alt="Vidya Vardhaka College of Engineering logo" />
        <p className="login-eyebrow">Vidya Vardhaka College of Engineering</p>
        <h1>{p.loginTitle}</h1>
        <p className="muted login-subtitle">{p.tagline}</p>
        <DemoBadge />
        <form onSubmit={submit}>
          <label>
            {portal === 'teacher' ? 'Email address' : 'USN'}
            <input
              required
              type="text"
              value={form.email}
              onChange={setIdent}
              placeholder={portal === 'teacher' ? 'name@vvce.ac.in' : 'Enter your USN'}
              autoCapitalize="characters"
              autoComplete="username"
            />
          </label>
          <label>Password<PasswordInput required value={form.password} onChange={set('password')} /></label>
          {error && <p className="error">{error}</p>}
          <button className="primary w100" type="submit" disabled={busy}>{busy ? 'Signing in…' : p.loginButton}</button>
        </form>
        <p className="muted small">{p.demoHint}</p>
        {portal === 'teacher' && (
          <button className="linkbtn login-back" onClick={backToStudentSite}>Back to Student Login</button>
        )}
      </div>
    </div>
  )
}
