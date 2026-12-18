import { useEffect, useRef, useState } from 'react'
import { api } from '../api.js'
import MapPage from './MapPage.jsx'
import DemoBadge from '../components/DemoBadge.jsx'

// Third site: Hackathon Visitors (#/hackathon). No login — people who
// visit the college for a hackathon open the direct link and get the
// venue, the campus map with routes, and useful places. No Student Site
// link and no Campus updates section (removed 19 Nov, Nandan's call).
// Everything here comes from the backend's PUBLIC read endpoints
// (locations, route), which need no token, with the same mock fallback
// as the other sites when the backend is unreachable.
// Places are found by name (like MapPage finds Main Gate); a place that
// is missing from the data simply does not get a chip — nothing crashes.
const PLACES = [
  { name: 'Food Court', note: 'Food' },
  { name: 'New Mangalore Canteen', note: 'Canteen' },
  { name: 'Healthcare Centre', note: 'First aid' },
  { name: 'Bank of Baroda', note: 'Bank' },
  { name: 'Central Library', note: 'Library' },
  // NOTE: there is no 'Main Gate' location in the data (the gate is drawn
  // on the map but has no pin), so no gate chip — the map's From dropdown
  // is the starting point, and visitors can change it to any place.
]

// Good-to-know cards: opening hours come from the live location data,
// never hard-coded, so they stay true when the data changes.
const INFO_PLACES = ['Food Court', 'New Mangalore Canteen', 'Healthcare Centre', 'Bank of Baroda']

export default function HackathonPage() {
  const [locations, setLocations] = useState([])
  const [venueInfo, setVenueInfo] = useState(null)
  const [destination, setDestination] = useState(null)
  const [navKey, setNavKey] = useState(0)
  const mapRef = useRef(null)

  useEffect(() => {
    api.locations().then(setLocations).catch(() => {})
    // The venue is set by a professor from the teacher site.
    api.getHackathon().then((v) => {
      setVenueInfo(v)
      if (v?.location_id) setDestination(String(v.location_id))
    }).catch(() => {})
  }, [])

  function byName(name) {
    return locations.find((l) => l.name === name)
  }

  // Fresh map on every tap (remount via key): the route is always drawn
  // to the tapped place, like the Navigate buttons in the other sites.
  // Then scroll the map into view.
  function goTo(locationId) {
    setDestination(String(locationId))
    setNavKey((k) => k + 1)
    mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const venue = venueInfo?.location_id
    ? locations.find((l) => l.id === venueInfo.location_id) || byName('Sports Complex')
    : byName('Sports Complex')
  const chips = [
    ...(venue ? [{ name: venue.name, note: 'Hackathon venue', loc: venue }] : []),
    ...PLACES.map((p) => ({ ...p, loc: byName(p.name) })).filter((p) => p.loc && p.loc.id !== venue?.id),
  ]
  const infoCards = INFO_PLACES.map(byName).filter(Boolean)

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">Campus Navigator <span>VVCE, Mysuru</span></div>
        <div className="userbox">
          <DemoBadge />
          <span className="portal-chip">Hackathon Visitors</span>
        </div>
      </header>
      <main className="container">
        <div className="card visitor-hero">
          <h1>{venueInfo?.event_name || 'Hackathon at VVCE'}</h1>
          <p className="muted">Find the venue and essential places on campus.</p>
          {venueInfo?.duration_hours && venueInfo?.event_status !== 'ended' && (
            <p><span className="badge">Duration: {venueInfo.duration_hours} hours{venueInfo.duration_hours === 24 ? ' (1 day)' : venueInfo.duration_hours === 48 ? ' (2 days)' : ''}</span></p>
          )}
          {venueInfo?.event_status === 'upcoming' && venueInfo?.start_at && (
            <p className="muted">Starts: {new Date(venueInfo.start_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
          )}
          {venueInfo?.event_status === 'live' && venueInfo?.end_at && (
            <p><span className="badge">Live now</span> <span className="muted small">Ends: {new Date(venueInfo.end_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span></p>
          )}
          {venueInfo?.event_status === 'ended' && (
            <div className="venue-card">
              <h3>This hackathon has ended</h3>
              <p className="muted">Thank you for visiting VVCE. The next hackathon will be announced here.</p>
            </div>
          )}
          {venue && venueInfo?.event_status !== 'ended' && (
            <div className="venue-card">
              <h3>Venue: {venue.name}</h3>
              {venueInfo?.note && <p>{venueInfo.note}</p>}
              {venue.description && <p className="muted">{venue.description}</p>}
              <p>
                {venue.status && <span className={`badge status-${venue.status}`}>{venue.status}</span>}
                {venue.opening_hours && <span className="muted small"> · {venue.opening_hours}</span>}
              </p>
              <button className="primary" onClick={() => goTo(venue.id)}>
                Get directions
              </button>
            </div>
          )}
          {chips.length > 0 && (
            <>
              <h3>Find a place</h3>
              <div className="chip-row">
                {chips.map((p) => (
                  <button key={p.loc.id} className="place-chip" onClick={() => goTo(p.loc.id)}>
                    {p.name}<span>{p.note}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div ref={mapRef}>
          <MapPage key={navKey} lockDestination={destination} />
        </div>

        {infoCards.length > 0 && (
          <div className="card">
            <h2>Good to know</h2>
            <div className="grid">
              {infoCards.map((l) => (
                <div key={l.id} className="loc-card">
                  <h4>{l.name}</h4>
                  {l.status && <span className={`badge status-${l.status}`}>{l.status}</span>}
                  {l.opening_hours && <p className="muted small">{l.opening_hours}</p>}
                  <p><button className="linkbtn" onClick={() => goTo(l.id)}>Get directions</button></p>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  )
}
