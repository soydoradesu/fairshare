import { app } from './app.ts'
type EventV2 = {
  rawPath: string
  rawQueryString: string
  headers: Record<string, string>
  cookies?: string[]
  body?: string
  isBase64Encoded: boolean
  requestContext: { domainName: string; http: { method: string } }
}
export async function handler(e: EventV2) {
  const headers = new Headers(e.headers)
  if (e.cookies) headers.set('cookie', e.cookies.join('; '))
  const url =
    'https://' +
    e.requestContext.domainName +
    e.rawPath +
    (e.rawQueryString ? '?' + e.rawQueryString : '')
  const r = await app(
    new Request(url, {
      headers,
      method: e.requestContext.http.method,
      body: e.body ? Buffer.from(e.body, e.isBase64Encoded ? 'base64' : 'utf8') : undefined,
    }),
  )
  const cookies = r.headers.getSetCookie()
  const output = Object.fromEntries(r.headers)
  delete output['set-cookie']
  return {
    statusCode: r.status,
    headers: output,
    cookies,
    body: Buffer.from(await r.arrayBuffer()).toString('base64'),
    isBase64Encoded: true,
  }
}
