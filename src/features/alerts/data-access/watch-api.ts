import { withTimeout } from '@/lib/with-timeout'

import { ALERTS_URL } from './alerts-api'

const REQUEST_TIMEOUT_MS = 15 * 1000
const UNAVAILABLE_MESSAGE = 'Alerts for your coins are not available right now. Try again later.'

async function readMessage(response: Response) {
  try {
    const { error } = await response.json()
    return typeof error === 'string' ? error : UNAVAILABLE_MESSAGE
  } catch {
    return UNAVAILABLE_MESSAGE
  }
}

async function watchRequest(method: 'DELETE' | 'POST', body: object) {
  if (!ALERTS_URL) {
    throw new Error('Missing EXPO_PUBLIC_ALERTS_URL in .env')
  }

  await withTimeout(REQUEST_TIMEOUT_MS, async (signal) => {
    let response: Response
    try {
      response = await fetch(`${ALERTS_URL}/watch`, {
        body: JSON.stringify(body),
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        method,
        signal,
      })
    } catch {
      throw new Error(
        signal.aborted
          ? 'The network is too slow right now. Try again.'
          : 'No connection. Check your internet and try again.',
      )
    }

    if (response.status === 409) {
      throw new Error(await readMessage(response))
    }
    if (response.status === 429) {
      throw new Error('Too many requests, try again in a minute.')
    }
    if (!response.ok) {
      throw new Error(UNAVAILABLE_MESSAGE)
    }
  })
}

export async function postWatch({ mints, token }: { mints: string[]; token: string }) {
  await watchRequest('POST', { mints, token })
}

export async function deleteWatch({ token }: { token: string }) {
  await watchRequest('DELETE', { token })
}
