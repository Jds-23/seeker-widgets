const MAX_BODY_BYTES = 8 * 1024

export function jsonResponse(status: number, body: object, headers: Record<string, string> = {}) {
  return Response.json(body, { headers: { 'cache-control': 'no-store', ...headers }, status })
}

export function errorResponse(status: number, message: string, headers?: Record<string, string>) {
  return jsonResponse(status, { error: message }, headers)
}

export async function readBody(request: Request) {
  const decoder = new TextDecoder()
  let size = 0
  let text = ''
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) {
      return null
    }
    text += decoder.decode(chunk, { stream: true })
  }
  return text + decoder.decode()
}
