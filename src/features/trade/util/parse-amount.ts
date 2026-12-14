import type { TradeSide } from './trade-plan'

const DECIMAL_TEXT = /^(\d*)(?:[.,](\d*))?$/
const PERCENT_DECIMALS = 2
const ALL_HUNDREDTHS = 10_000n

export interface TypedAmount {
  amount: bigint | null
  isEmpty: boolean
  problem: string | null
}

function withProblem(problem: string): TypedAmount {
  return { amount: null, isEmpty: false, problem }
}

export function parseTypedAmount(
  text: string,
  { decimals, side, spendable }: { decimals: number; side: TradeSide; spendable: bigint | null },
): TypedAmount {
  const match = DECIMAL_TEXT.exec(text.trim())
  if (!match) {
    return withProblem('Type a plain number, like 0.2.')
  }

  const [, whole, fraction = ''] = match
  const maxDecimals = side === 'buy' ? decimals : PERCENT_DECIMALS
  if (fraction.length > maxDecimals) {
    return withProblem(`Use up to ${maxDecimals} digits after the dot.`)
  }

  const units = BigInt(whole + fraction.padEnd(maxDecimals, '0'))
  if (units === 0n) {
    return { amount: null, isEmpty: true, problem: null }
  }
  if (side === 'buy') {
    return { amount: units, isEmpty: false, problem: null }
  }
  if (units > ALL_HUNDREDTHS) {
    return withProblem('You can sell up to 100%.')
  }
  if (spendable === null) {
    return { amount: null, isEmpty: false, problem: null }
  }

  const amount = (spendable * units) / ALL_HUNDREDTHS
  return amount === 0n && spendable > 0n
    ? withProblem('That’s too little to sell. Type a bigger percent.')
    : { amount, isEmpty: false, problem: null }
}
