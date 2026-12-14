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
