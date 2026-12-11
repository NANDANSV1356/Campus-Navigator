// Dijkstra shortest path — client-side version used in DEMO (mock) mode.
// Mirrors GET /api/route in backend/main.py exactly: undirected graph built
// from map_edges, and the response shape is
//   { from, to, total_distance_m, path: [location, ...] }
// In API mode the backend computes the route; this module is only the
// fallback (and is unit-testable from Node — see the verification script).

export function findRoute(locations, edges, fromId, toId) {
  const byId = new Map(locations.map((l) => [Number(l.id), l]))
  const from = byId.get(Number(fromId))
  const to = byId.get(Number(toId))
  if (!from || !to) return { error: 'Start or destination not found' }

  const graph = new Map([...byId.keys()].map((id) => [id, []]))
  for (const e of edges) {
    const a = Number(e.from_location_id)
    const b = Number(e.to_location_id)
    if (!graph.has(a) || !graph.has(b)) continue
    graph.get(a).push([b, Number(e.distance_m)])
    graph.get(b).push([a, Number(e.distance_m)])
  }

  const dist = new Map([[from.id, 0]])
  const prev = new Map()
  const visited = new Set()
  // Simple array-based priority queue (graph is tiny: 14 nodes).
  const pq = [[0, from.id]]
  while (pq.length) {
    let mi = 0
    for (let i = 1; i < pq.length; i++) if (pq[i][0] < pq[mi][0]) mi = i
    const [d, node] = pq.splice(mi, 1)[0]
    if (visited.has(node)) continue
    visited.add(node)
    if (node === to.id) break
    for (const [nxt, w] of graph.get(node)) {
      const nd = d + w
      if (!dist.has(nxt) || nd < dist.get(nxt)) {
        dist.set(nxt, nd)
        prev.set(nxt, node)
        pq.push([nd, nxt])
      }
    }
  }

  if (!dist.has(to.id)) return { error: 'No path found between these locations' }

  const pathIds = [to.id]
  while (pathIds[pathIds.length - 1] !== from.id) {
    pathIds.push(prev.get(pathIds[pathIds.length - 1]))
  }
  pathIds.reverse()

  return {
    from,
    to,
    total_distance_m: Math.round(dist.get(to.id) * 10) / 10,
    path: pathIds.map((id) => byId.get(id)),
  }
}
