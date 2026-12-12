import { createHash, randomBytes, randomUUID } from 'node:crypto'
import type { Entry, State } from '../contract.ts'
import { Problem, demand, date } from './analytics.ts'
import { analyze } from './github.ts'
import { change, get, pack } from './storage.ts'

const ttl = 30 * 86400
const digest = (id: string) => createHash('sha256').update(id).digest('hex')
const unauthorized = () => new Problem(401, 'Sesi berakhir. Muat ulang halaman untuk memulai sesi baru.')

function text(value: unknown, max: number) {
  demand(
    typeof value === 'string' && value.trim() && value.trim().length <= max,
    'Isi semua kolom sesuai batas panjang.',
  )
  return value.trim()
}

function entry(body: Record<string, unknown>, id = String(randomUUID())): Entry {
  const { hours } = body
  demand(
    typeof hours === 'number' && hours > 0 && hours <= 24,
    'Durasi harus lebih dari 0 dan maksimal 24 jam.',
  )
  return {
    id,
    name: text(body.name, 60),
    category: text(body.category, 40),
    hours,
    date: date(body.date),
    title: text(body.title, 120),
  }
}

async function json(request: Request): Promise<Record<string, unknown>> {
  const raw = await request.text()
  demand(raw.length <= 4096, 'Permintaan terlalu panjang.')
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    throw new Problem(400, 'Format JSON tidak valid.')
  }
  demand(data && typeof data === 'object' && !Array.isArray(data), 'Data tidak valid.')
  return data
}

function respond(body: State | { error: string }, status = 200, cookie?: string) {
  const headers = new Headers({
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  if (cookie) headers.set('Set-Cookie', cookie)
  return Response.json(body, { status, headers })
}

async function route(request: Request) {
  const { headers, method } = request
  const { pathname, origin, protocol } = new URL(request.url)
  const secure = protocol === 'https:'
  const cookie = secure ? '__Host-fairshare' : 'fairshare'
  const sid = headers
    .get('cookie')
    ?.match(new RegExp('(?:^|; *)' + cookie + '=([0-9a-f]{64})(?:;|$)'))?.[1]
  const key = sid ? 'session:' + digest(sid) : ''
  if (method === 'GET' && pathname === '/api/state') {
    const state = key && (await get<State>(key))
    if (state) return respond(state)
    const id = randomBytes(32).toString('hex')
    const initial: State = { name: 'Ruang tamu', history: [], entries: [] }
    await change<State>('session:' + digest(id), ttl, () => initial)
    return respond(
      initial,
      200,
      cookie +
        '=' +
        id +
        '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' +
        ttl +
        (secure ? '; Secure' : ''),
    )
  }

  if (
    headers.get('x-fairshare') !== '1' ||
    (headers.has('origin') && headers.get('origin') !== origin) ||
    headers.get('sec-fetch-site') === 'cross-site'
  )
    throw new Problem(403, 'Permintaan ditolak.')
  if (!key || !(await get<State>(key))) throw unauthorized()
  const mutate = async (update: (state: State) => void) =>
    respond(
      await change<State>(key, ttl, (current) => {
        if (!current) throw unauthorized()
        update(current)
        while (current.history.length > 1 && pack(current).length > 370000) current.history.pop()
        return current
      }),
    )

  if (method === 'POST' && pathname === '/api/workspace') {
    const name = text((await json(request)).name, 60)
    return mutate((state) => {
      state.name = name
    })
  }
  if (method === 'POST' && pathname === '/api/analyze') {
    const body = await json(request)
    await change<number[]>('rate:' + key, 60, (timestamps) => {
      const now = Date.now()
      const recent = (timestamps || []).filter((t) => t > now - 60000)
      if (recent.length >= 10)
        throw new Problem(429, 'Maksimal 10 analisis per menit. Tunggu sebentar dan coba lagi.')
      return [...recent, now]
    })
    const report = await analyze(body)
    return mutate((state) => {
      const signature = (item: typeof report) =>
        JSON.stringify([
          item.fixture,
          item.historical,
          item.start,
          item.end,
          item.repos.map((r) => r.name.toLowerCase()),
        ])
      state.history = [report, ...state.history.filter((h) => signature(h) !== signature(report))].slice(
        0,
        20,
      )
    })
  }
  if (method === 'POST' && pathname === '/api/entries') {
    const record = entry(await json(request))
    return mutate((state) => {
      demand(state.entries.length < 200, 'Workspace memuat maksimal 200 aktivitas.')
      state.entries.unshift(record)
    })
  }
  const id = /^\/api\/entries\/([\da-f-]{36})$/.exec(pathname)?.[1]
  if (id && (method === 'PUT' || method === 'DELETE')) {
    const record = method === 'PUT' ? entry(await json(request), id) : null
    return mutate((state) => {
      const index = state.entries.findIndex((e) => e.id === id)
      if (index === -1) throw new Problem(404, 'Aktivitas tidak ditemukan.')
      if (record) state.entries[index] = record
      else state.entries.splice(index, 1)
    })
  }
  throw new Problem(404, 'Operasi tidak tersedia.')
}

export async function handle(request: Request): Promise<Response> {
  try {
    return await route(request)
  } catch (error) {
    if (error instanceof Problem) return respond({ error: error.message }, error.status)
    return respond({ error: 'Proses terhenti. Coba lagi beberapa saat kemudian.' }, 500)
  }
}
