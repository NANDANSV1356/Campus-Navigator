// Student notification "seen" tracking — pure helpers, no browser or
// React imports, so they are testable from Node and used identically by
// App.jsx (badge + polling) in mock mode and API mode.
//
// Rule: each notification has a created_at timestamp. A per-user
// localStorage key stores the ISO time the student last opened the
// Notifications page. Items newer than that are "new" (badge count).
// If the key is missing (first login), everything current counts as new.

export function seenStorageKey(user) {
  return user && user.id != null ? `cn_seen_notif_${user.id}` : null
}

export function countNewNotifications(items, seenRaw) {
  if (!Array.isArray(items)) return 0
  if (!seenRaw) return items.length
  const seen = Date.parse(seenRaw)
  if (Number.isNaN(seen)) return items.length
  return items.filter((n) => Date.parse(n.created_at) > seen).length
}
