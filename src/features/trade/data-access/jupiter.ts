import { withTimeout } from '@/lib/with-timeout'

const ORDER_TIMEOUT_MS = 15 * 1000
const EXECUTE_TIMEOUT_MS = 60 * 1000
const RAW_AMOUNT = /^\d+$/

export interface OrderRequest {
  amount: bigint
  inputMint: string
  outputMint: string
  taker: string
}

export interface JupiterOrder {
  errorCode?: number | null
  errorMessage?: string | null
  feeBps: number | null
  gasless: boolean | null
  inAmount: string
  otherAmountThreshold: string
  outAmount: string
  prioritizationFeeLamports: number | null
  priceImpact: number | null
  rentFeeLamports: number | null
  requestId: string
  router: string | null
  signatureFeeLamports: number | null
  transaction: string | null
}

export interface ExecuteResponse {
  code: number
  error?: string | null
  inputAmountResult?: string | null
  outputAmountResult?: string | null
  signature?: string | null
  status: 'Failed' | 'Success'
  totalInputAmount?: string | null
  totalOutputAmount?: string | null
}

export class JupiterError extends Error {
  readonly code: number | null
  readonly status: number

  constructor(status: number, code: number | null = null) {
    super(`Jupiter request failed (${status})`)
    this.name = 'JupiterError'
    this.code = code
    this.status = status
  }
}

export function parseRawAmount(value: string | null | undefined) {
  return value && RAW_AMOUNT.test(value) ? BigInt(value) : null
}

function parseErrorCode(body: string) {
  try {
    const { code } = JSON.parse(body)
    return typeof code === 'number' ? code : null
  } catch {
    return null
  }
}

async function jupiterRequest<T>(path: string, timeoutMs: number, init?: { body: string; method: 'POST' }): Promise<T> {
  const proxyUrl = process.env.EXPO_PUBLIC_COINGECKO_PROXY_URL
  if (!proxyUrl) {
    throw new Error('Missing EXPO_PUBLIC_COINGECKO_PROXY_URL in .env')
  }

  return await withTimeout(timeoutMs, async (signal) => {
    const response = await fetch(`${proxyUrl}/jup${path}`, {
      ...init,
      headers: { accept: 'application/json', ...(init && { 'content-type': 'application/json' }) },
      signal,
    })
    if (!response.ok) {
      throw new JupiterError(response.status, parseErrorCode(await response.text()))
    }
    return (await response.json()) as T
  })
}

export async function fetchOrder({ amount, inputMint, outputMint, taker }: OrderRequest): Promise<JupiterOrder> {
  const order = await jupiterRequest<JupiterOrder>(
    `/order?inputMint=${inputMint}&outputMint=${outputMint}&amount=${amount}&taker=${taker}`,
    ORDER_TIMEOUT_MS,
  )
  const isUsable =
    parseRawAmount(order.inAmount) !== null &&
    parseRawAmount(order.outAmount) !== null &&
    (!order.transaction ||
      (order.requestId &&
        parseRawAmount(order.inAmount) === amount &&
        parseRawAmount(order.otherAmountThreshold) !== null))
  if (!isUsable) {
    throw new JupiterError(502)
  }
  return order
}

export async function executeOrder(requestId: string, signedTransaction: string) {
  return await jupiterRequest<ExecuteResponse>('/execute', EXECUTE_TIMEOUT_MS, {
    body: JSON.stringify({ requestId, signedTransaction }),
    method: 'POST',
  })
}
