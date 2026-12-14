const DAY_MS = 24 * 60 * 60 * 1000
const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉'

/** Token price. Long runs of zeros are shortened: 0.00000139 → $0.0₅139. */
export function formatPrice(value: number) {
  if (!Number.isFinite(value) || value <= 0) {
    return '—'
  }
  if (value >= 1) {
    return `$${value.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`
  }
  // toExponential rounds first, so 0.0000999999 carries over correctly.
  const [mantissa, exponent] = value.toExponential(2).split('e')
  const zeros = -Number(exponent) - 1
  const digits = mantissa.replace('.', '')
  if (zeros < 0) {
    return '$1.00'
  }
  if (zeros < 4) {
    return `$0.${'0'.repeat(zeros)}${digits}`
  }
  const subscript = [...String(zeros)].map((digit) => SUBSCRIPT_DIGITS[Number(digit)]).join('')
  return `$0.0${subscript}${digits}`
}

export function formatCompactUsd(value: number) {
  for (const [size, suffix] of [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ] as const) {
    if (value >= size) {
      const scaled = value / size
      return `$${scaled.toFixed(scaled >= 100 ? 0 : 1)}${suffix}`
    }
  }
  return `$${value.toFixed(0)}`
}

export function formatChange(value: number | null) {
  if (value === null) {
    return '—'
  }
  const size = Math.abs(value)
  const digits = size >= 999.95 ? Math.round(size).toLocaleString('en-US') : size.toFixed(1)
  return `${value <= -0.05 ? '−' : '+'}${digits}%`
}

/** "8 min", "2 hr", "3 days". */
export function formatAgeLong(timestamp: number, now: number) {
  const minutes = Math.max(0, Math.floor((now - timestamp) / 60_000))
  if (minutes < 60) {
    return `${minutes} min`
  }
  const hours = Math.floor(minutes / 60)
  return hours < 48 ? `${hours} hr` : `${Math.floor(hours / 24)} days`
}

export function isYoungCoin(graduationPct: number | null, poolCreatedAt: number | null, now: number): boolean {
  return (graduationPct !== null && graduationPct < 100) || (poolCreatedAt !== null && now - poolCreatedAt < DAY_MS)
}
