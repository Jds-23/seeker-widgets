import { getGoogleAuth } from './google-auth'
import { errorResponse, jsonResponse, readBody } from './http'
import { sendPush } from './push'
import type { Env } from './types'
import { parseAlert, parseKey } from './validate'
import { parseUnwatch, parseWatch } from './watch'

export { Alerts } from './alerts'

async function addAlert(body: Record<string, unknown>, env: Env, ctx: ExecutionContext) {
  const alert = parseAlert(body)
  if (typeof alert === 'string') {
    return errorResponse(400, alert)
  }

  const auth = await getGoogleAuth(env.FCM_SERVICE_ACCOUNT)
  if (!auth) {
    return errorResponse(503, 'Price alerts are not available right now. Try again later.')
  }
  const result = await sendPush(auth, alert, alert.target, true)
  if (result === 'failed') {
    return errorResponse(502, 'Could not check this device with Firebase. Try again later.')
  }
  if (result !== 'sent') {
    return errorResponse(400, 'Invalid token')
  }

  const limitMessage = await ctx.exports.Alerts.getByName('main').add(alert)
  return limitMessage ? errorResponse(409, limitMessage) : jsonResponse(200, { ok: true })
}

async function removeAlert(body: Record<string, unknown>, ctx: ExecutionContext) {
  const key = parseKey(body)
  if (typeof key === 'string') {
    return errorResponse(400, key)
  }
  await ctx.exports.Alerts.getByName('main').remove(key)
  return jsonResponse(200, { ok: true })
}

async function addWatch(body: Record<string, unknown>, ctx: ExecutionContext) {
  const watch = parseWatch(body)
  if (typeof watch === 'string') {
    return errorResponse(400, watch)
  }
  await ctx.exports.Alerts.getByName('main').watch(watch)
  return jsonResponse(200, { ok: true })
}

async function removeWatch(body: Record<string, unknown>, ctx: ExecutionContext) {
  const key = parseUnwatch(body)
  if (typeof key === 'string') {
    return errorResponse(400, key)
  }
  await ctx.exports.Alerts.getByName('main').unwatch(key)
  return jsonResponse(200, { ok: true })
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url)
    if (pathname !== '/alerts' && pathname !== '/watch') {
      return errorResponse(404, 'Not found')
    }
    if (request.method !== 'POST' && request.method !== 'DELETE') {
      return errorResponse(405, 'Method not allowed', { allow: 'POST, DELETE' })
    }

    const { success } = await env.RATE_LIMITER.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' })
    if (!success) {
      return errorResponse(429, 'Too many requests', { 'retry-after': '60' })
    }

    let body: Record<string, unknown> | null
    try {
      const text = await readBody(request)
      if (text === null) {
        return errorResponse(413, 'Request body too large')
      }
      body = JSON.parse(text)
    } catch {
      return errorResponse(400, 'Invalid JSON')
    }

    try {
      if (pathname === '/watch') {
        return request.method === 'POST' ? await addWatch(body ?? {}, ctx) : await removeWatch(body ?? {}, ctx)
      }
      return request.method === 'POST' ? await addAlert(body ?? {}, env, ctx) : await removeAlert(body ?? {}, ctx)
    } catch {
      console.error('Alert request failed')
      return errorResponse(503, 'Price alerts are not available right now. Try again later.')
    }
  },
} satisfies ExportedHandler<Env>
