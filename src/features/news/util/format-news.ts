const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** Moves smaller than this, in %, are everyday noise for SOL. */
const SHRUG_PCT = 0.5

export function formatMove(pct: number) {
  return `${pct < 0 ? '−' : '+'}${Math.abs(pct).toFixed(2)}%`
}

export function formatDate(time: number) {
  const date = new Date(time)
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`
}

/** "Today, 2:15 pm" or "Sunday, 2:15 pm". */
export function formatStoryTime(time: number, now: number) {
  const date = new Date(time)
  const hours = date.getHours()
  const clock = `${hours % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`
  const isToday = date.toDateString() === new Date(now).toDateString()
  return `${isToday ? 'Today' : DAYS[date.getDay()]}, ${clock}`
}

export function verdict(pct: number) {
  if (Math.abs(pct) < SHRUG_PCT) {
    return 'SOL shrugged'
  }
  return pct > 0 ? 'SOL jumped' : 'SOL dropped'
}

/** Cuts at a word, and never leaves a dangling "with…" or "on…". */
export function shortenHeadline(headline: string, maxLength: number) {
  if (headline.length <= maxLength) {
    return headline
  }
  const cut = headline.slice(0, maxLength + 1)
  const whole = cut.slice(0, Math.max(cut.lastIndexOf(' '), 0)) || headline.slice(0, maxLength)
  return `${whole.replace(/(\s+(a|an|and|as|at|by|for|from|in|into|of|on|or|the|to|with))+$/i, '').replace(/[\s,;:–-]+$/, '')}…`
}
