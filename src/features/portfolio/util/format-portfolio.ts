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

export function formatTime(timestamp: number) {
  const date = new Date(timestamp)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}
