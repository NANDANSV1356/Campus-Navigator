import { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function SpacesPage({ navigateToMap }) {
  const [spaces, setSpaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.spaces()
      .then((s) => { setSpaces(s); setError('') })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const library = spaces.find((s) => s.type === 'library')
  const rest = spaces.filter((s) => s.type !== 'library')

  return (
    <div>
      {library && (
        <div className="card library-card">
          <h2>Central Library</h2>
          <p><span className={`badge status-${(library.status || '').replaceAll(' ', '-')}`}>{library.status}</span> · Hours: <strong>{library.opening_hours}</strong></p>
          <p className="library-meta">{library.building}</p>
          <button className="primary" onClick={() => navigateToMap(library.id)}>Get directions</button>
        </div>
      )}
      <div className="card">
        <h2>Campus Spaces</h2>
        {error && <p className="error">{error}</p>}
        {loading && <p className="muted">Loading spaces…</p>}
        {!loading && spaces.length === 0 && !error && <p className="muted">No spaces found.</p>}
        <div className="grid">
          {rest.map((s) => (
            <div className="loc-card" key={s.id}>
              <h4>{s.name}</h4>
              <p className="muted small">{s.type.replaceAll('_', ' ')} • {s.building || ''}</p>
              <p className="small"><span className={`badge status-${(s.status || '').replaceAll(' ', '-')}`}>{s.status}</span>
                {s.opening_hours ? ` · ${s.opening_hours}` : ''}</p>
              <p className="small clamp-2">{s.description}</p>
              <button className="primary btn-small" onClick={() => navigateToMap(s.id)}>Get directions</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
