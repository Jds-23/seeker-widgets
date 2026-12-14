const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉'

export function formatPrice(value: number) {
  if (!Number.isFinite(value) || value <= 0) {
    return '—'
  }
  if (value >= 1) {
    return `$${value.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`
  }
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
