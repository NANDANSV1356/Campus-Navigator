import { useEffect, useState } from 'react'
import { api, getActiveMode, onModeChange } from '../api.js'

// Honest on-screen badge: shown only while the app is running in DEMO
// (mock) mode — i.e. the teammate's backend is not connected and all data
// is the built-in sample seed data. Hidden in API mode.
export default function DemoBadge() {
  const [mode, setMode] = useState(getActiveMode())

  useEffect(() => {
    const off = onModeChange(setMode)
    api.mode() // trigger the one-time backend health probe
    return off
  }, [])

  if (mode !== 'mock') return null
  return (
    <span
      className="demo-badge"
      title="The backend is not connected, so the app is running standalone on built-in sample (seed) data in your browser."
    >
      Demo mode — sample data
    </span>
  )
}
