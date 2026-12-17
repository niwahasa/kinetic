type WebApp = {
  fetch: (req: Request) => Response | Promise<Response>
}

type NodeRequest = {
  url: string
  method?: string
  headers: Record<string, string | string[] | undefined>
  body?: unknown
  on?: (event: string, listener: (chunk?: unknown) => void) => void
}

type NodeResponse = {
  statusCode: number
  setHeader: (name: string, value: string) => void
  end: (body?: Uint8Array | string) => void
}

function isWebRequest(value: unknown): value is Request {
  return (
    typeof value === 'object' &&
    value !== null &&
    'url' in value &&
    'headers' in value &&
    typeof (value as Request).headers?.get === 'function'
  )
}

function normalizeHeaders(headers: NodeRequest['headers']): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(headers)) {
    if (typeof value === 'string') result[key] = value
    else if (Array.isArray(value)) result[key] = value.join(', ')
  }
  return result
}

async function readBody(req: NodeRequest, method: string): Promise<string | undefined> {
  if (method === 'GET' || method === 'HEAD') return undefined
  if (typeof req.body === 'string') return req.body
  if (req.body && typeof req.body === 'object') return JSON.stringify(req.body)
  if (!req.on) return undefined
  return new Promise<string>((resolve, reject) => {
    let data = ''
    req.on!('data', (chunk) => { data += String(chunk) })
    req.on!('end', () => resolve(data))
    req.on!('error', (err) => reject(err))
  })
}

export function createVercelHandler(loadApp: () => Promise<WebApp>) {
  let cachedApp: WebApp | null = null

  const getApp = async () => {
    if (!cachedApp) cachedApp = await loadApp()
    return cachedApp
  }

  return async (requestOrWebReq: unknown, nodeResponse?: unknown): Promise<Response | void> => {
    try {
      const app = await getApp()

      if (isWebRequest(requestOrWebReq)) {
        return await app.fetch(requestOrWebReq)
      }

      const req = requestOrWebReq as NodeRequest
      const res = nodeResponse as NodeResponse
      const method = req.method || 'GET'
      const host = String(req.headers.host || 'localhost')
      const webRequest = new Request(`https://${host}${req.url}`, {
        method,
        headers: normalizeHeaders(req.headers),
        body: await readBody(req, method),
      })

      const response = await app.fetch(webRequest)
      res.statusCode = response.status
      response.headers.forEach((value, key) => res.setHeader(key, value))
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (error) {
      const e = error as Error
      const payload = JSON.stringify({ error: e.message, stack: e.stack?.slice(0, 1000) })
      if (nodeResponse) {
        const res = nodeResponse as NodeResponse
        res.statusCode = 500
        res.setHeader('content-type', 'application/json')
        res.end(payload)
        return
      }
      return Response.json(JSON.parse(payload), { status: 500 })
    }
  }
}
