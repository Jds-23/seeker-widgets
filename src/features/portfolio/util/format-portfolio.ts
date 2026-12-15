export function formatUsd(value: number) {
  const abs = Math.abs(value)
  const digits = abs >= 1000 ? 0 : 2
  return `${value < 0 ? '-' : ''}$${abs.toLocaleString('en-US', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  })}`
}

export function formatSignedUsd(value: number) {
  return `${value >= 0 ? '+' : ''}${formatUsd(value)}`
}

export function formatPct(value: number | null) {
  if (value === null) {
    return '—'
  }
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`
}

export function formatChangeToday(value: number) {
  return `${value <= -0.05 ? '−' : '+'}${Math.abs(value).toFixed(1)}% today`
}

export function formatTime(timestamp: number) {
  const date = new Date(timestamp)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

/** Data older than this at render time is shown dimmed, as "As of 14:05". */
export const STALE_AFTER_MS = 45 * 60_000

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function dayStart(timestamp: number) {
  const date = new Date(timestamp)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

/** Whole local calendar days between `timestamp` and `now` (0 = same day, 1 = yesterday). */
function daysAgo(timestamp: number, now: number) {
  return Math.round((dayStart(now) - dayStart(timestamp)) / 86_400_000)
}

/** Local 24h time with a day prefix: "14:32", "Yesterday 14:32", "12 Dec 14:32", "12 Dec 2025 14:32". */
export function formatDayTime(timestamp: number, now: number) {
  const time = formatTime(timestamp)
  const days = daysAgo(timestamp, now)
  if (days <= 0) {
    return time
  }
  if (days === 1) {
    return `Yesterday ${time}`
  }
  const date = new Date(timestamp)
  const year = date.getFullYear() === new Date(now).getFullYear() ? '' : ` ${date.getFullYear()}`
  return `${date.getDate()} ${MONTHS[date.getMonth()]}${year} ${time}`
}

/** "Just now", "12m ago", "Today 14:32", "Yesterday 14:32", "12 Dec 14:32". */
export function formatAge(timestamp: number, now: number) {
  const minutes = Math.floor((now - timestamp) / 60_000)
  if (minutes < 1) {
    return 'Just now'
  }
  if (minutes < 60) {
    return `${minutes}m ago`
  }
  const dayTime = formatDayTime(timestamp, now)
  return daysAgo(timestamp, now) <= 0 ? `Today ${dayTime}` : dayTime
}

export function isStaleAt(timestamp: number, now: number) {
  return now - timestamp > STALE_AFTER_MS
}

/** Fresh data reads relative ("12m ago"); stale data reads absolute ("As of 14:05", "As of Yesterday 14:05"). */
export function formatFreshness(timestamp: number, now: number) {
  return isStaleAt(timestamp, now) ? `As of ${formatDayTime(timestamp, now)}` : formatAge(timestamp, now)
}

export function formatQuantity(value: number) {
  if (value >= 1e12) {
    return `${(value / 1e12).toFixed(2)}T`
  }
  if (value >= 1e9) {
    return `${(value / 1e9).toFixed(2)}B`
  }
  if (value >= 1e6) {
    return `${(value / 1e6).toFixed(2)}M`
  }
  if (value >= 1e4) {
    return `${(value / 1e3).toFixed(1)}K`
  }
  if (value >= 100) {
    return value.toFixed(0)
  }
  if (value > 0 && value < 0.0001) {
    return '<0.0001'
  }
  return String(Number(value.toFixed(value >= 1 ? 2 : 4)))
}
