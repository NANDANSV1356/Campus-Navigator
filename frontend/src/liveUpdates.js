// Live announcement reminders.
// Teachers can set an exact event date/time in the announcement form. It is
// saved in the message as "Event time: YYYY-MM-DD HH:mm" so this feature
// works with the existing backend/database without a migration. For older
// announcements, common written forms such as "today at 12:30 PM",
// "tomorrow at 9:00 AM", "Saturday at 11:00 AM" and "13 Dec at 12:30 PM"
// are also recognised.

const MONTHS = {
  jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2,
  apr: 3, april: 3, may: 4, jun: 5, june: 5, jul: 6, july: 6,
  aug: 7, august: 7, sep: 8, sept: 8, september: 8, oct: 9,
  october: 9, nov: 10, november: 10, dec: 11, december: 11,
}

const WEEKDAYS = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
  thursday: 4, friday: 5, saturday: 6,
}

function validDate(year, month, day, hour, minute) {
  const date = new Date(year, month, day, hour, minute, 0, 0)
  if (
    date.getFullYear() !== year || date.getMonth() !== month ||
    date.getDate() !== day || date.getHours() !== hour ||
    date.getMinutes() !== minute
  ) return null
  return date
}

function parseTime(text) {
  const match = String(text || '').match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i)
  if (!match) return null
  let hour = Number(match[1])
  const minute = match[2] ? Number(match[2]) : 0
  const period = match[3]?.toLowerCase()
  if (minute > 59 || hour > 23) return null
  if (period) {
    if (hour < 1 || hour > 12) return null
    if (period === 'pm' && hour !== 12) hour += 12
    if (period === 'am' && hour === 12) hour = 0
  } else if (!match[2]) {
    // A bare number such as "5" in "5th semester" is not a time.
    return null
  }
  return { hour, minute }
}

function atTime(base, time) {
  return validDate(base.getFullYear(), base.getMonth(), base.getDate(), time.hour, time.minute)
}

export function cleanAnnouncementMessage(message) {
  return String(message || '')
    .replace(/\s*Event time:\s*\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}\.?/gi, '')
    .trim()
}

export function parseEventDateTime(item, now = new Date()) {
  if (!item) return null
  const type = item.type || (item.kind === 'reminder' ? 'extra_class' : 'general')
  const text = `${item.title || ''}. ${item.message || ''}`

  // Exact structured time added by the teacher form. This counts even if
  // the teacher left Type as General, because setting a date/time is the
  // clear signal that a live reminder is wanted.
  const exact = text.match(/Event time:\s*(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/i)
  if (exact) {
    return validDate(
      Number(exact[1]), Number(exact[2]) - 1, Number(exact[3]),
      Number(exact[4]), Number(exact[5]),
    )
  }

  if (!['extra_class', 'room_change', 'cancellation'].includes(type)) return null
  const time = parseTime(text)
  if (!time) return null
  const lower = text.toLowerCase()

  // 13/12/2026 or 13-12-2026 (day/month/year, as used in India).
  let match = lower.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/)
  if (match) {
    return validDate(Number(match[3]), Number(match[2]) - 1, Number(match[1]), time.hour, time.minute)
  }

  // 13 Dec 2026 / 13 December.
  match = lower.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+(\d{4}))?\b/)
  if (match) {
    const year = match[3] ? Number(match[3]) : now.getFullYear()
    let date = validDate(year, MONTHS[match[2]], Number(match[1]), time.hour, time.minute)
    if (date && !match[3] && date.getTime() < now.getTime() - 24 * 60 * 60 * 1000) {
      date = validDate(year + 1, MONTHS[match[2]], Number(match[1]), time.hour, time.minute)
    }
    return date
  }

  // Dec 13, 2026 / December 13.
  match = lower.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/)
  if (match) {
    const year = match[3] ? Number(match[3]) : now.getFullYear()
    let date = validDate(year, MONTHS[match[1]], Number(match[2]), time.hour, time.minute)
    if (date && !match[3] && date.getTime() < now.getTime() - 24 * 60 * 60 * 1000) {
      date = validDate(year + 1, MONTHS[match[1]], Number(match[2]), time.hour, time.minute)
    }
    return date
  }

  if (/\btomorrow\b/.test(lower)) {
    const base = new Date(now)
    base.setDate(base.getDate() + 1)
    return atTime(base, time)
  }

  const weekday = Object.keys(WEEKDAYS).find((day) => new RegExp(`\\b${day}\\b`).test(lower))
  if (weekday && !/\btoday\b/.test(lower)) {
    const base = new Date(now)
    let add = (WEEKDAYS[weekday] - now.getDay() + 7) % 7
    let date = atTime(base, time)
    if (add === 0 && date && date.getTime() < now.getTime() - 30 * 60 * 1000) add = 7
    base.setDate(base.getDate() + add)
    return atTime(base, time)
  }

  // "today at 12:30 PM" or just "extra class at 12:30 PM".
  let date = atTime(now, time)
  const created = item.created_at ? new Date(item.created_at) : null
  if (
    date && created && !Number.isNaN(created.getTime()) &&
    date.getTime() < created.getTime() - 5 * 60 * 1000 &&
    now.getTime() - created.getTime() < 24 * 60 * 60 * 1000
  ) {
    // Announced after today's stated time, so it almost certainly means
    // the same time tomorrow (for example, posted at 4 PM for 9 AM).
    const base = new Date(now)
    base.setDate(base.getDate() + 1)
    date = atTime(base, time)
  }
  return date
}

export function isWithinReminderWindow(eventAt, now = new Date()) {
  if (!eventAt) return false
  const minutes = (eventAt.getTime() - now.getTime()) / 60000
  return minutes <= 120 && minutes >= -15
}

export function reminderStage(eventAt, now = new Date()) {
  if (!eventAt) return null
  const minutes = (eventAt.getTime() - now.getTime()) / 60000
  if (minutes > 120) return null
  if (minutes > 60) return '120'
  if (minutes > 30) return '60'
  if (minutes > 10) return '30'
  if (minutes > 0) return '10'
  if (minutes >= -15) return 'now'
  return null
}

export function formatStartsIn(eventAt, now = new Date()) {
  if (!eventAt) return ''
  const minutes = Math.round((eventAt.getTime() - now.getTime()) / 60000)
  // Countdowns are shown only inside the useful 2-hour reminder window.
  if (minutes > 120) return ''
  if (minutes > 60) {
    const hours = Math.floor(minutes / 60)
    const rest = minutes % 60
    return `Starts in ${hours} hr${rest ? ` ${rest} min` : ''}`
  }
  if (minutes === 60) return 'Starts in 1 hr'
  if (minutes > 1) return `Starts in ${minutes} min`
  if (minutes === 1) return 'Starts in 1 min'
  if (minutes >= -1) return 'Starting now'
  return `Started ${Math.abs(minutes)} min ago`
}

export function formatEventTime(eventAt) {
  if (!eventAt) return ''
  return eventAt.toLocaleString([], {
    weekday: 'short', day: 'numeric', month: 'short',
    hour: 'numeric', minute: '2-digit',
  })
}
