import { useEffect, useRef, useState } from 'react'
import { api } from '../api.js'

export default function MapPage({ presetDestination, lockDestination }) {
  const [locations, setLocations] = useState([])
  const [fromId, setFromId] = useState('')
  const [toId, setToId] = useState('')
  const [route, setRoute] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const autoRanFor = useRef(null)

  useEffect(() => {
    api.locations().then((locs) => {
      setLocations(locs)
      const gate = locs.find((l) => l.name === 'Main Gate')
      const startId = gate ? String(gate.id) : String(locs[0]?.id ?? '')
      // Locked destination (hackathon visitors): the visitor picks only
      // the starting point, so From starts empty on purpose.
      if (!lockDestination) setFromId((prev) => prev || startId)
      if (lockDestination) setToId(String(lockDestination))
      else if (presetDestination) setToId(String(presetDestination))
      else setToId((prev) => {
        if (prev && prev !== startId) return prev
        // Default destination must differ from the start: prefer the AI & ML
        // Laboratory, else the first location that is not the start.
        const lab = locs.find((l) => l.name === 'AI & ML Laboratory')
        const alt = lab && String(lab.id) !== startId ? lab : locs.find((l) => String(l.id) !== startId)
        return alt ? String(alt.id) : prev
      })
    }).catch((e) => setError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (lockDestination) setToId(String(lockDestination))
    else if (presetDestination) setToId(String(presetDestination))
  }, [presetDestination, lockDestination])

  async function findRoute(f = fromId, t = toId) {
    if (!f || !t) return
    if (String(f) === String(t)) {
      setRoute(null)
      setError('Starting point and destination are the same — pick two different places.')
      return
    }
    setError('')
    setBusy(true)
    try {
      setRoute(await api.route(f, t))
    } catch (e) {
      setRoute(null)
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  // Arriving from an announcement / timetable "Navigate" button: set the
  // destination and draw the route automatically (Main Gate as the start).
  useEffect(() => {
    if (!presetDestination || locations.length === 0 || !fromId) return
    if (String(fromId) === String(presetDestination)) return
    if (autoRanFor.current === presetDestination) return
    autoRanFor.current = presetDestination
    findRoute(fromId, String(presetDestination))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetDestination, locations, fromId])

  function swap() {
    setFromId(toId)
    setToId(fromId)
    setRoute(null)
  }

  const samePlace = !!fromId && !!toId && String(fromId) === String(toId)

  const points = route ? route.path.map((p) => `${p.x_coord},${p.y_coord}`).join(' ') : ''

  // Faithful to the official VVCE Direction Map board (Nandan's photos,
  // 2026-11-14): A/B/C are red diamonds, M/H/D are solid bars, G is a
  // vertical bar, labels are white and centred, hyphenated like the board.
  // Zone rects are still derived from the data + de-collided; only the
  // drawn shape differs. Diamonds were verified to contain every pin of
  // their building.
  const BLOCK_STYLE = {
    'A Block': { fill: '#315a7d', label: 'A-BLOCK', shape: 'diamond' },
    'EC Block': { fill: '#315a7d', label: 'C-BLOCK', shape: 'diamond' },
    'CSE and AI & ML Block': { fill: '#173f63', label: 'M-BLOCK', label2: 'M-ANNEX', shape: 'bar', splitAfterFirstRow: true },
    'Basic Science Block': { fill: '#4f7a67', label: 'G-BLOCK', shape: 'vbar' },
    'CAED, NCC and NSS Block': { fill: '#7a6a4f', label: 'H-BLOCK', shape: 'bar' },
    'Civil Block': { fill: '#315a7d', label: 'B-BLOCK', shape: 'diamond' },
    'Mechanical Block': { fill: '#496f8f', label: 'D-BLOCK', shape: 'bar' },
  }
  // Landmark bars, placed like the board: Sports is a purple bar above its
  // pin, Auditorium a vertical maroon bar left of D, Food Court a small
  // vertical green bar. dx/dy move the bar centre away from the pin.
  const LANDMARKS = {
    'Sports Complex': { fill: '#5c6f82', label: 'SPORTS COMPLEX', lines: ['SPORTS', 'COMPLEX'], w: 158, h: 36, dx: -17, dy: -37, shape: 'bar' },
    'Sahukar Chennaiah Auditorium': { fill: '#6b4a4a', label: 'AUDITORIUM', w: 30, h: 122, dx: -82, dy: -55, shape: 'vbar' },
    'Food Court': { fill: '#5f7f63', label: 'FOOD COURT', w: 26, h: 90, dx: 10, dy: 0, shape: 'vbar' },
  }
  const zones = (() => {
    const byBuilding = new Map()
    for (const l of locations) {
      if (!l.building) continue
      if (!byBuilding.has(l.building)) byBuilding.set(l.building, [])
      byBuilding.get(l.building).push(l)
    }
    const out = []
    for (const [building, locs] of byBuilding) {
      const style = BLOCK_STYLE[building] || { fill: '#54687e', label: building.toUpperCase(), shape: 'bar' }
      if (locs.length < 2) {
        // Single-pin block (B / D staffrooms): a badge block behind the pin.
        const pin = locs[0]
        out.push({
          building, ...style, badge: true,
          x1: pin.x_coord - 52, y1: pin.y_coord - 30,
          x2: pin.x_coord + 52, y2: pin.y_coord + 30,
          minX: pin.x_coord, maxX: pin.x_coord, minY: pin.y_coord, maxY: pin.y_coord,
          pinYs: [pin.y_coord],
        })
        continue
      }
      const pad = 34
      const xs = locs.map((l) => l.x_coord), ys = locs.map((l) => l.y_coord)
      out.push({
        building, ...style,
        x1: Math.max(2, Math.min(...xs) - pad),
        y1: Math.max(2, Math.min(...ys) - pad - 18),
        x2: Math.min(998, Math.max(...xs) + pad),
        y2: Math.min(598, Math.max(...ys) + pad),
        minX: Math.min(...xs), maxX: Math.max(...xs),
        minY: Math.min(...ys), maxY: Math.max(...ys),
        pinYs: [...new Set(ys)].sort((a, b) => a - b),
      })
    }
    // De-collide: neighbouring blocks' padded rects can overlap (A/M, G/H).
    // Trim the shared edge on both sides until an 8-unit gap remains, never
    // cutting closer than 6 units past a zone's own pins.
    for (let pass = 0; pass < 5; pass++) {
      let changed = false
      for (let i = 0; i < out.length; i++) {
        for (let j = i + 1; j < out.length; j++) {
          const A = out[i], B = out[j]
          const ox = Math.min(A.x2, B.x2) - Math.max(A.x1, B.x1)
          const oy = Math.min(A.y2, B.y2) - Math.max(A.y1, B.y1)
          if (ox <= 0 || oy <= 0) continue
          changed = true
          if (ox < oy) {
            const push = ox / 2 + 4
            const L = A.x1 < B.x1 ? A : B, R = L === A ? B : A
            L.x2 = Math.max(L.x2 - push, L.maxX + 6)
            R.x1 = Math.min(R.x1 + push, R.minX - 6)
          } else {
            const push = oy / 2 + 4
            const T = A.y1 < B.y1 ? A : B, Bo = T === A ? B : A
            T.y2 = Math.max(T.y2 - push, T.maxY + 6)
            Bo.y1 = Math.min(Bo.y1 + push, Bo.minY - 6)
          }
        }
      }
      if (!changed) break
    }
    // H-BLOCK bar matches the M stack width, like the board's stack of
    // equal-width bars. Widened after de-collision; verified collision-free
    // against every other zone and bar.
    const mZone = out.find((z) => z.building === 'CSE and AI & ML Block')
    const hZone = out.find((z) => z.building === 'CAED, NCC and NSS Block')
    if (mZone && hZone) { hZone.x1 = mZone.x1; hZone.x2 = mZone.x2 }
    return out
  })()
  const badges = locations
    .filter((l) => LANDMARKS[l.name])
    .map((l) => ({ ...l, ...LANDMARKS[l.name] }))

  return (
    <div className="card map-card">
      <p className="panel-eyebrow">VVCE Campus</p>
      <h2>Campus Map &amp; Route Finder</h2>
      <p className="muted">{lockDestination
        ? 'Just pick your starting point — the route to the destination is calculated with Dijkstra\'s algorithm.'
        : 'Pick a starting point and destination — the shortest route is calculated with Dijkstra\'s algorithm.'}</p>
      <div className="search-row">
        <label>{lockDestination ? 'Your starting point' : 'From'}
          <select value={fromId} onChange={(e) => { setFromId(e.target.value); setRoute(null) }}>
            {lockDestination && <option value="">Select your starting point</option>}
            {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
        {lockDestination ? (
          <label>Destination
            <input value={locations.find((l) => String(l.id) === String(lockDestination))?.name || ''} disabled />
          </label>
        ) : (
          <label>To
            <select value={toId} onChange={(e) => { setToId(e.target.value); setRoute(null) }}>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </label>
        )}
        <button className="primary" onClick={() => findRoute()} disabled={!fromId || !toId || samePlace || busy}>
          {busy ? 'Finding…' : 'Find route'}
        </button>
        {!lockDestination && <button className="navbtn" onClick={swap} disabled={!fromId || !toId} title="Swap start and destination">⇄ Swap</button>}
      </div>
      {samePlace && <p className="error">Starting point and destination can&apos;t be the same — please pick two different places.</p>}
      {error && <p className="error">{error}</p>}
      {locations.length === 0 && !error && <p className="muted">Loading map…</p>}
      {route && (
        <div className="route-summary">
          <p><strong>{route.from.name} → {route.to.name}</strong> · Total distance: <strong>{route.total_distance_m} m</strong></p>
          <ol className="steps">
            {route.path.map((p, i) => (
              <li key={p.id}>
                {i === 0 ? 'Start at ' : i === route.path.length - 1 ? 'Arrive at ' : 'Walk to '}
                <strong>{p.name}</strong>
                {p.building ? <span className="muted small"> ({p.building}{p.floor ? `, ${p.floor}` : ''})</span> : null}
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="map-legend" aria-label="Map legend">
        <span><i className="legend-building" /> Academic block</span>
        <span><i className="legend-road" /> Road</span>
        <span><i className="legend-route" /> Walking route</span>
        <span><i className="legend-start" /> Start</span>
        <span><i className="legend-destination" /> Destination</span>
      </div>
      <svg viewBox="0 0 1000 600" className="campus-map" role="img" aria-label="VVCE campus map">
        <rect x="0" y="0" width="1000" height="600" rx="16" className="map-bg" />
        {/* Direction Map board replica, matched to the board photo: the
            campus ground is the board's irregular shape (west E-Block lobe,
            east play-ground lobe, south Auditorium/D lobe), NOT a rectangle.
            Decorative only — routing uses the data. All positions verified
            pin- and zone-clear. */}
        <polygon points="250,40 900,40 900,100 990,100 990,560 700,560 700,592 380,592 380,560 278,560 278,520 10,520 10,280 250,280"
          fill="#f4f1e8" stroke="#c8c0ae" strokeWidth="2.5" strokeLinejoin="round" opacity="0.9" />
        {/* Lighter inner panel behind the M / Sports / H stack, like the
            board's raised panel inside the loop road. */}
        <rect x="475" y="108" width="270" height="407" rx="18" fill="#ece8dc" />
        {/* Roads: Hebbal Road along the top edge (on the green, like the
            board), west and east roads joining it, the road south of the
            parking bar, and the bottom road below H-BLOCK. No road between
            the A and B diamonds (Nandan, 2026-11-14). */}
        <rect x="10" y="16" width="980" height="14" fill="#7b8794" />
        <line x1="14" y1="23" x2="986" y2="23" stroke="#f4d35e" strokeWidth="2" strokeDasharray="14 10" />
        <text x="180" y="27" textAnchor="middle" fontSize="11" fontWeight="800" letterSpacing="3" fill="#ffffff">HEBBAL ROAD</text>
        <rect x="250" y="28" width="28" height="542" fill="#7b8794" />
        <line x1="264" y1="32" x2="264" y2="566" stroke="#f4d35e" strokeWidth="2" strokeDasharray="14 10" />
        <rect x="850" y="28" width="28" height="542" fill="#7b8794" />
        <line x1="864" y1="32" x2="864" y2="566" stroke="#f4d35e" strokeWidth="2" strokeDasharray="14 10" />
        {/* Road south of the parking bar, north of A-BLOCK, joining the west
            road to the east road (passes behind the parking bar, like the
            board). The Bank of Baroda pin sits on it; its dot draws on top. */}
        <rect x="278" y="94" width="572" height="12" fill="#7b8794" />
        <line x1="282" y1="100" x2="846" y2="100" stroke="#f4d35e" strokeWidth="2" strokeDasharray="14 10" />
        {/* Loop road between the A/B/C slabs and the M stack, like the board:
            a narrow road in the gap east of the diamonds, joining the top
            road to the bottom road (Nandan, 2026-11-14). Drawn before the
            zones, so the Food Court strip covers it where they meet. This
            is NOT a road between A and B — the diamonds still sit together
            with no path between them. */}
        <rect x="483" y="106" width="8" height="404" fill="#7b8794" />
        <line x1="487" y1="110" x2="487" y2="506" stroke="#f4d35e" strokeWidth="1.5" strokeDasharray="8 6" />
        <rect x="278" y="510" width="422" height="12" fill="#7b8794" />
        <line x1="282" y1="516" x2="696" y2="516" stroke="#f4d35e" strokeWidth="2" strokeDasharray="14 10" />
        <rect x="472" y="512" width="4" height="8" fill="#ffffff" />
        <rect x="482" y="512" width="4" height="8" fill="#ffffff" />
        <rect x="492" y="512" width="4" height="8" fill="#ffffff" />
        <rect x="502" y="512" width="4" height="8" fill="#ffffff" />
        {/* West road stub towards the water tank, on the green like the board. */}
        <rect x="110" y="190" width="140" height="14" fill="#7b8794" />
        <line x1="114" y1="197" x2="246" y2="197" stroke="#f4d35e" strokeWidth="2" strokeDasharray="14 10" />
        <text x="180" y="184" textAnchor="middle" fontSize="11" fontWeight="800" fill="#333333">ROAD</text>
        <text x="40" y="182" fontSize="10" fontWeight="800" fill="#333333">TOWARDS</text>
        <text x="40" y="196" fontSize="10" fontWeight="800" fill="#333333">WATER TANK</text>
        <text x="235" y="420" textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="1" fill="#6b5a43" transform="rotate(-90 235 420)">KANNADA SAHITHYA PARISHATH ROAD</text>
        {/* Hostels across Hebbal Road, like the board. */}
        <rect x="370" y="3" width="110" height="14" rx="3" fill="#496f8f" />
        <text x="425" y="13" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ffffff">VVCE BOYS HOSTEL</text>
        <rect x="610" y="3" width="120" height="14" rx="3" fill="#9a6572" />
        <text x="670" y="13" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ffffff">VVCE GIRLS HOSTEL</text>
        <rect x="828" y="40" width="72" height="14" rx="7" fill="#ffffff" stroke="#9db3c8" strokeWidth="1" />
        <text x="864" y="50" textAnchor="middle" fontSize="9" fontWeight="800" fill="#333333">MAIN GATE - 2</text>
        <rect x="205" y="287" width="118" height="26" rx="13" fill="#ffffff" stroke="#9db3c8" strokeWidth="1.5" />
        <text x="264" y="305" textAnchor="middle" fontSize="12" fontWeight="800" fill="#333333">MAIN GATE - 1</text>
        {/* No "YOU ARE HERE" marker: it was fixed at one spot and never
            moved, so it told visitors nothing true (removed 19 Nov). */}
        <polygon points="140,300 195,340 140,380 85,340" fill="#263f5c" stroke="rgba(15,42,67,0.28)" strokeWidth="2" strokeLinejoin="round" />
        <text x="140" y="345" textAnchor="middle" fontSize="12" fontWeight="800" letterSpacing="1" fill="#ffffff">E-BLOCK</text>
        <rect x="55" y="396" width="170" height="14" rx="2" fill="#6b7280" />
        <text x="140" y="406" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">FOUR WHEELER VEHICLE PARKING</text>
        <rect x="55" y="414" width="170" height="14" rx="2" fill="#6b7280" />
        <text x="140" y="424" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">TWO WHEELER VEHICLE PARKING</text>
        <rect x="150" y="450" width="70" height="14" rx="7" fill="#ffffff" stroke="#9db3c8" strokeWidth="1" />
        <text x="185" y="460" textAnchor="middle" fontSize="8" fontWeight="800" fill="#333333">UNDERPASS</text>
        <text x="820" y="132" textAnchor="middle" fontSize="18" fontWeight="800" letterSpacing="2" fill="#526273">PLAY GROUND</text>
        {/* Bleacher stripes beside PLAY GROUND, like the board. */}
        <line x1="908" y1="136" x2="940" y2="114" stroke="#495057" strokeWidth="3" />
        <line x1="916" y1="136" x2="948" y2="114" stroke="#495057" strokeWidth="3" />
        <line x1="924" y1="136" x2="956" y2="114" stroke="#495057" strokeWidth="3" />
        <line x1="932" y1="136" x2="964" y2="114" stroke="#495057" strokeWidth="3" />
        <line x1="940" y1="136" x2="972" y2="114" stroke="#495057" strokeWidth="3" />
        <rect x="520" y="62" width="200" height="46" rx="6" fill="#6b7280" stroke="rgba(15,42,67,0.28)" strokeWidth="2" />
        <text x="620" y="82" textAnchor="middle" fontSize="12" fontWeight="800" letterSpacing="1" fill="#ffffff">TWO WHEELER VEHICLE</text>
        <text x="620" y="98" textAnchor="middle" fontSize="12" fontWeight="800" letterSpacing="1" fill="#ffffff">PARKING</text>
        {/* Basket Ball Court east of the west road, like the board. */}
        <rect x="295" y="44" width="80" height="46" rx="8" fill="#b7aa91" stroke="#968a72" strokeWidth="2" />
        <text x="335" y="64" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4a3b28">BASKET BALL</text>
        <text x="335" y="78" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4a3b28">COURT</text>
        {/* VVCE Cafe strip beside the road, like the board. */}
        <rect x="488" y="60" width="28" height="46" rx="4" fill="#5f7f63" stroke="rgba(15,42,67,0.28)" strokeWidth="1.5" />
        <text x="502" y="83" textAnchor="middle" dominantBaseline="central" fontSize="8" fontWeight="800" fill="#ffffff" transform="rotate(-90 502 83)">VVCE CAFE</text>
        <clipPath id="polyClip"><rect x="720" y="150" width="110" height="60" rx="6" /></clipPath>
        <g clipPath="url(#polyClip)">
          <rect x="720" y="150" width="55" height="60" fill="#496f8f" />
          <rect x="775" y="150" width="55" height="60" fill="#6f93ad" />
        </g>
        <rect x="720" y="150" width="110" height="60" rx="6" fill="none" stroke="rgba(15,42,67,0.28)" strokeWidth="2" />
        <text x="775" y="186" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">POLYTECHNIC</text>
        {/* East column of the board's other institutions. Decorative only —
            they hold no app locations; G-BLOCK keeps its own big bar west of
            the east road because its rooms' pins span that area. */}
        <rect x="893" y="262" width="84" height="24" rx="4" fill="#8a5a68" stroke="rgba(15,42,67,0.28)" strokeWidth="1.5" />
        <text x="935" y="278" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">KP CONVENT</text>
        <rect x="893" y="292" width="84" height="64" rx="4" fill="#315a7d" stroke="rgba(15,42,67,0.28)" strokeWidth="1.5" />
        <text x="935" y="324" textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="800" fill="#ffffff" transform="rotate(-90 935 324)">PU COLLEGE</text>
        <rect x="893" y="362" width="84" height="110" rx="4" fill="#8a4a4a" stroke="rgba(15,42,67,0.28)" strokeWidth="1.5" />
        <text x="914" y="417" textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="800" fill="#ffffff" transform="rotate(-90 914 417)">INDUSTRIAL</text>
        <text x="946" y="417" textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="800" fill="#ffffff" transform="rotate(-90 946 417)">TRAINING INSTITUTE</text>
        <rect x="893" y="478" width="84" height="70" rx="4" fill="#4f7a7d" stroke="rgba(15,42,67,0.28)" strokeWidth="1.5" />
        <text x="914" y="513" textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="800" fill="#ffffff" transform="rotate(-90 914 513)">FIRST GRADE</text>
        <text x="946" y="513" textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="800" fill="#ffffff" transform="rotate(-90 946 513)">COLLEGE</text>
        {/* Fab Shop label below C-BLOCK, like the board. */}
        <rect x="370" y="458" width="16" height="48" rx="4" fill="#ffffff" stroke="#9db3c8" strokeWidth="1" />
        <text x="378" y="482" textAnchor="middle" dominantBaseline="central" fontSize="8" fontWeight="800" fill="#333333" transform="rotate(-90 378 482)">FAB SHOP</text>
        {/* No dots or paths in the normal view: the board replica with block
            shapes and labels only. Dots + route appear only after the user
            picks a start and destination and a route is found. */}
        {zones.map((z) => {
          if (z.shape === 'diamond') {
            // Slanted slabs like the board's A/B/C cascade: top vertex
            // shifted right, bottom vertex left. Same bounding box, so no
            // new collisions; verified to still contain every pin.
            const cx = (z.x1 + z.x2) / 2, cy = (z.y1 + z.y2) / 2, inset = 4, slant = 18
            const pts = `${cx + slant},${z.y1 + inset} ${z.x2 - inset},${cy} ${cx - slant},${z.y2 - inset} ${z.x1 + inset},${cy}`
            return <polygon key={z.building} points={pts} fill={z.fill} stroke="rgba(15,42,67,0.28)" strokeWidth="2" strokeLinejoin="round" />
          }
          if (z.splitAfterFirstRow && z.pinYs && z.pinYs.length > 1) {
            // M-BLOCK over M-ANNEX: two equal bars split in the empty gap
            // between the first and second pin rows, like the board.
            const splitY = (z.pinYs[0] + z.pinYs[1]) / 2
            return (
              <g key={z.building}>
                <rect x={z.x1} y={z.y1} width={z.x2 - z.x1} height={splitY - z.y1} rx="6"
                  fill={z.fill} stroke="rgba(15,42,67,0.28)" strokeWidth="2" />
                <rect x={z.x1} y={splitY + 8} width={z.x2 - z.x1} height={z.y2 - splitY - 8} rx="6"
                  fill={z.fill} stroke="rgba(15,42,67,0.28)" strokeWidth="2" />
              </g>
            )
          }
          return (
            <rect key={z.building} x={z.x1} y={z.y1} width={z.x2 - z.x1} height={z.y2 - z.y1} rx="6"
              fill={z.fill} stroke="rgba(15,42,67,0.28)" strokeWidth="2" />
          )
        })}
        {badges.map((b) => (
          <rect key={b.id} x={b.x_coord + b.dx - b.w / 2} y={b.y_coord + b.dy - b.h / 2} width={b.w} height={b.h} rx="6"
            fill={b.fill} stroke="rgba(15,42,67,0.28)" strokeWidth="2" />
        ))}
        {route && (
          <>
            <polyline points={points} fill="none" stroke="#ffffff" strokeWidth="11" strokeLinejoin="round" strokeLinecap="round" />
            <polyline points={points} fill="none" stroke="#c2410c" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
          </>
        )}
        {route && route.path.map((p, i) => {
          const isFrom = i === 0
          const isTo = i === route.path.length - 1
          return (
            <g key={p.id} onClick={() => { if (!lockDestination && String(p.id) !== String(fromId)) { setToId(String(p.id)); setRoute(null) } }} style={{ cursor: lockDestination ? 'default' : 'pointer' }}>
              <title>{p.name}{p.building ? ` — ${p.building}` : ''}{p.floor ? `, ${p.floor}` : ''}</title>
              <circle cx={p.x_coord} cy={p.y_coord} r={10}
                fill={isTo ? '#b42318' : isFrom ? '#287a4b' : '#173f63'}
                stroke="#fff" strokeWidth={3} />
            </g>
          )
        })}
        {route && route.path.map((p) => (
          // Bottom-edge stops (Auditorium, D staffroom): lift the label
          // higher so it clears the D-BLOCK / AUDITORIUM bar labels.
          <text key={`label-${p.id}`} x={p.x_coord} y={p.y_coord > 550 ? p.y_coord - 44 : p.y_coord - 22} textAnchor="middle" className="map-label">{p.name}</text>
        ))}
        {zones.map((z) => {
          // Board labels are white and centred; narrow blocks get a smaller
          // size so the text stays inside the shape. G-BLOCK reads bottom
          // to top like the board's vertical bars.
          const cx = (z.x1 + z.x2) / 2, cy = (z.y1 + z.y2) / 2
          const narrow = (z.x2 - z.x1) < 110
          if (z.splitAfterFirstRow && z.pinYs && z.pinYs.length > 1) {
            const splitY = (z.pinYs[0] + z.pinYs[1]) / 2
            return (
              <g key={z.building}>
                <text x={cx} y={(z.y1 + splitY) / 2 + 5} textAnchor="middle"
                  className="zone-label" fill="#ffffff" style={{ fontSize: 16 }}>{z.label}</text>
                <text x={cx} y={(splitY + 8 + z.y2) / 2 + 5} textAnchor="middle"
                  className="zone-label" fill="#ffffff" style={{ fontSize: 16 }}>{z.label2}</text>
              </g>
            )
          }
          if (z.shape === 'vbar') {
            return (
              <text key={z.building} x={cx} y={cy} textAnchor="middle" dominantBaseline="central"
                className="zone-label" fill="#ffffff"
                transform={`rotate(-90 ${cx} ${cy})`} style={{ fontSize: 15 }}>{z.label}</text>
            )
          }
          return (
            <text key={z.building} x={cx} y={cy + 5} textAnchor="middle"
              className="zone-label" fill="#ffffff"
              style={narrow ? { fontSize: 13 } : { fontSize: 16 }}>{z.label}</text>
          )
        })}
        {badges.map((b) => {
          const cx = b.x_coord + b.dx, cy = b.y_coord + b.dy
          if (b.shape === 'vbar') {
            return (
              <text key={`badge-${b.id}`} x={cx} y={cy} textAnchor="middle" dominantBaseline="central"
                className="badge-label" transform={`rotate(-90 ${cx} ${cy})`}>{b.label}</text>
            )
          }
          if (b.lines) {
            return (
              <g key={`badge-${b.id}`}>
                <text x={cx} y={cy - 1} textAnchor="middle" className="badge-label">{b.lines[0]}</text>
                <text x={cx} y={cy + 13} textAnchor="middle" className="badge-label">{b.lines[1]}</text>
              </g>
            )
          }
          return (
            <text key={`badge-${b.id}`} x={cx} y={cy + 4} textAnchor="middle" className="badge-label">{b.label}</text>
          )
        })}
        <g transform="translate(950,66)">
          <circle r="26" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
          <polygon points="0,-24 5,-4 0,0 -5,-4" fill="#9a6572" />
          <polygon points="0,24 5,4 0,0 -5,4" fill="#9a6572" opacity="0.75" />
          <polygon points="24,0 4,5 0,0 4,-5" fill="#9a6572" opacity="0.75" />
          <polygon points="-24,0 -4,5 0,0 -4,-5" fill="#9a6572" opacity="0.75" />
          <circle r="4" fill="#334155" />
          <text y="-32" textAnchor="middle" fontSize="14" fontWeight="800" fill="#334155">N</text>
        </g>
      </svg>

    </div>
  )
}
