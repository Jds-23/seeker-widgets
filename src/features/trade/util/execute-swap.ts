import { type Address, getBase64EncodedWireTransaction, getBase64Encoder, getTransactionDecoder } from '@solana/kit'
import type { useMobileWallet } from '@wallet-ui/react-native-kit'
import { AppState } from 'react-native'

import {
  executeOrder,
  type ExecuteResponse,
  JupiterError,
  type JupiterOrder,
  parseRawAmount,
} from '@/features/trade/data-access/jupiter'
import { getErrorCode, isWalletConnectionCanceled, isWalletRequestDeclined } from '@/features/wallet/util/wallet-error'

const EXPIRED_CODES = [-1, -1004, -1005, -2003]
const REFUSED_CODES = [-2, -3, -1002, -1003, -2002, -2004]

export type SwapResult =
  | { paid: bigint | null; received: bigint | null; signature: string | null; status: 'success' }
  | { reason: string; status: 'failed' }
  | { status: 'rejected' }
  | { status: 'unclear' }

export async function executeSwap({
  address,
  onSigned,
  order,
  signTransactions,
}: {
  address: Address
  onSigned: () => void
  order: JupiterOrder
  signTransactions: ReturnType<typeof useMobileWallet>['signTransactions']
}): Promise<SwapResult> {
  let signedTransaction: string
  try {
    const transaction = getTransactionDecoder().decode(getBase64Encoder().encode(order.transaction ?? ''))
    const signed = await signTransactions(transaction)
    if (!signed.signatures[address]) {
      return { status: 'rejected' }
    }
    signedTransaction = getBase64EncodedWireTransaction(signed)
  } catch (error) {
    return isWalletConnectionCanceled(error) || isWalletRequestDeclined(error)
      ? { status: 'rejected' }
      : { reason: describeSigningError(error), status: 'failed' }
  }

  onSigned()
  await waitUntilActive()

  try {
    return readResponse(await executeOrder(order.requestId, signedTransaction))
  } catch (error) {
    if (!(error instanceof JupiterError)) {
      return { status: 'unclear' }
    }
    if (error.code !== null) {
      return describeCode(error.code)
    }
    if (error.status >= 500) {
      return { status: 'unclear' }
    }
    return {
      reason:
        error.status === 429
          ? 'Too many requests, try again in a minute. Nothing was swapped.'
          : 'Jupiter did not accept this trade. Nothing was swapped.',
      status: 'failed',
    }
  }
}

function waitUntilActive() {
  return new Promise<void>((resolve) => {
    if (AppState.currentState === 'active') {
      resolve()
      return
    }
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        subscription.remove()
        resolve()
      }
    })
  })
}

function readResponse(response: ExecuteResponse): SwapResult {
  const { code, status } = response
  if (status === 'Success' && code === 0) {
    return {
      paid: parseRawAmount(response.totalInputAmount ?? response.inputAmountResult),
      received: parseRawAmount(response.totalOutputAmount ?? response.outputAmountResult),
      signature: response.signature ?? null,
      status: 'success',
    }
  }
  return status === 'Failed' ? describeCode(code) : { status: 'unclear' }
}

function describeCode(code: number): SwapResult {
  if (code > 0) {
    return {
      reason:
        'The price moved too much or the coin blocked the trade, so Solana reversed it. Only the network fee was spent.',
      status: 'failed',
    }
  }
  if (EXPIRED_CODES.includes(code)) {
    return { reason: 'The price expired before it was sent. Nothing was swapped.', status: 'failed' }
  }
  if (REFUSED_CODES.includes(code)) {
    return { reason: 'This trade was refused. Nothing was swapped.', status: 'failed' }
  }
  return { status: 'unclear' }
}

function describeSigningError(error: unknown) {
  return getErrorCode(error) === 'ERROR_WALLET_NOT_FOUND'
    ? 'No wallet app found. Install a Solana wallet and try again. Nothing was sent.'
    : 'Your wallet could not sign this. Nothing was sent.'
}
