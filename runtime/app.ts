import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { handle } from '../server/api.ts'

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}
export async function app(req: Request) {
  const path = new URL(req.url).pathname
  try {
    if (path.startsWith('/api/')) return await handle(req)
    if (!['GET', 'HEAD'].includes(req.method)) return new Response(null, { status: 405 })
    if (path.split('/').some((part) => part.startsWith('.'))) return new Response(null, { status: 404 })
    const file = path.startsWith('/assets/') || extname(path) ? path : '/index.html'
    const type = types[extname(file)]
    if (!type || !/^\/(assets\/)?[\w.-]+$/.test(file)) return new Response(null, { status: 404 })
    const data = await readFile(join('dist', file)).catch(() => null)
    if (!data) return new Response(null, { status: 404 })
    return new Response(req.method === 'HEAD' ? null : data, {
      headers: {
        'Content-Type': type,
        'Cache-Control': file.startsWith('/assets/') ? 'public,max-age=31536000,immutable' : 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy':
          "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
      },
    })
  } catch {
    return Response.json({ error: 'Layanan tidak tersedia. Coba lagi.' }, { status: 500 })
  }
}
