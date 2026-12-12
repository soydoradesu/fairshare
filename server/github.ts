import { randomUUID } from 'node:crypto'
import type { Analysis } from '../contract.ts'
import { aggregate, day, examples, iso, parseInput, Problem, type Commit } from './analytics.ts'
import { change, epoch, get } from './storage.ts'

type Meta = { branch: string; latest?: string }
type Page = { commits: Commit[]; truncated: boolean; syncedAt: string }
type Source = {
  meta(name: string, historical: boolean): Promise<Meta>
  page(name: string, branch: string, start: string, end: string): Promise<Page>
}

const pending = new Map<string, Promise<unknown>>()
async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = await get<T>(key)
  if (hit !== undefined) return hit
  const task = pending.get(key)
  if (task) return task as Promise<T>
  const result = load().then((data) => change<T>(key, 900, (current) => current ?? data))
  pending.set(key, result)
  try {
    return await result
  } finally {
    pending.delete(key)
  }
}

type RawCommit = {
  sha: string
  parents: { sha: string }[]
  author: null | { id: number; login: string; type: string }
  commit: { committer: { date: string } }
}

export function sanitize(row: RawCommit): Commit {
  const author = row.author
  return {
    sha: row.sha,
    date: iso(Date.parse(row.commit.committer.date)),
    merge: row.parents.length > 1,
    ...(author && { id: author.id, login: author.login, bot: author.type === 'Bot' }),
  }
}

const limited = () => new Problem(429, 'GitHub membatasi permintaan. Coba lagi setelah kuota pulih.')
export function github(fetcher: typeof fetch = fetch, budget = 21_000): Source {
  const deadline = Date.now() + budget
  async function request(name: string, params?: Record<string, string>) {
    const url = new URL('https://api.github.com/repos/' + name)
    if (params) {
      url.pathname += '/commits'
      url.search = new URLSearchParams(params).toString()
    }
    if (((await get<number>('github:pause')) ?? 0) > epoch()) throw limited()
    const left = deadline - Date.now()
    if (left <= 0) throw new Problem(504, 'Waktu tunggu GitHub habis. Coba lagi.')
    try {
      const response = await fetcher(url, {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'FairShare' },
        signal: AbortSignal.timeout(Math.min(7000, left)),
        redirect: 'manual',
      })
      const { status, headers } = response
      if (status === 429 || status === 403 || headers.get('x-ratelimit-remaining') === '0') {
        const wait = Math.max(
          60,
          Number(headers.get('retry-after')) || 0,
          Number(headers.get('x-ratelimit-reset')) - epoch() || 0,
        )
        await change<number>('github:pause', wait, (old) => Math.max(old ?? 0, epoch() + wait))
        if (status === 403 || status === 429) throw limited()
      }
      if (status === 409 && params) return { data: [], next: false }
      if (status === 404 || status === 401)
        throw new Problem(404, 'Repositori tidak ditemukan atau privat.')
      if (!response.ok)
        throw new Problem(502, 'GitHub tidak dapat membaca repositori. Periksa URL dan coba lagi.')
      return { data: await response.json(), next: /rel="next"/.test(headers.get('link') || '') }
    } catch (err) {
      if (err instanceof Problem) throw err
      if (err instanceof Error && ['AbortError', 'TimeoutError'].includes(err.name)) {
        throw new Problem(504, 'Waktu tunggu GitHub habis. Coba lagi.')
      }
      throw new Problem(502, 'Gagal menghubungi GitHub. Periksa koneksi dan coba lagi.')
    }
  }
  return {
    async meta(name, historical) {
      const key = name.toLowerCase()
      const branch = await cached('meta:' + key, async () => {
        const { data } = await request(name)
        if (data.private !== false || !data.default_branch)
          throw new Problem(404, 'Repositori tidak ditemukan atau privat.')
        return examples.includes(name) ? 'main' : String(data.default_branch)
      })
      if (!historical) return { branch }
      return cached('head:' + key + ':' + branch, async () => {
        const { data } = await request(name, { sha: branch, per_page: '1' })
        return data.length ? { branch, latest: sanitize(data[0]).date } : { branch }
      })
    },
    async page(name, branch, start, end) {
      const limit = Math.min(3, Math.max(1, Math.trunc(Number(process.env.MAX_PAGES)) || 3))
      return cached(
        JSON.stringify(['commits', name.toLowerCase(), branch, start, end, limit]),
        async () => {
          const commits: Commit[] = []
          let truncated = false
          for (let page = 1; page <= limit; page++) {
            const { data, next } = await request(name, {
              sha: branch,
              since: start + 'T00:00:00Z',
              until: end + 'T23:59:59Z',
              per_page: '100',
              page: String(page),
            })
            commits.push(...data.map(sanitize))
            truncated = next
            if (!next) break
          }
          return { commits, truncated, syncedAt: new Date().toISOString() }
        },
      )
    },
  }
}

// Data buatan yang tetap, tanpa meniru identitas kontributor GitHub.
const fixtureSource: Source = {
  async meta() {
    return { branch: 'main', latest: '2024-12-22' }
  },
  async page(name) {
    const repo = examples.indexOf(name)
    const authors = ['langit', 'rimba', 'senja', 'ombak', 'awan', 'pagi', 'contoh[bot]']
    const commits = Array.from({ length: repo ? 103 : 164 }, (_, i) => {
      const j = (i * 7 + i * i + repo) % 13
      const author = j % 7
      const delta = i === 0 ? 0 : ((i * i + 3 * i + repo * 11) % 127) % 90
      return {
        sha: i ? 'contoh-' + repo + '-' + i : 'contoh-bersama',
        date: iso(Date.parse('2024-12-22') - delta * day),
        merge: i % 11 === 0,
        ...(i % 29 && { id: author + 1, login: authors[author], bot: author === 6 }),
      }
    })
    return { commits, truncated: false, syncedAt: new Date().toISOString() }
  },
}

export async function analyze(body: Record<string, unknown>, source = github()): Promise<Analysis> {
  const { names, historical, manual, fixture } = parseInput(body)
  const data = fixture ? fixtureSource : source
  const jobs: { name: string; meta?: Meta; error?: Problem; page?: Page }[] = names.map((name) => ({
    name,
  }))
  for (const job of jobs) {
    try {
      job.meta = await data.meta(job.name, historical)
    } catch (e) {
      if (!(e instanceof Problem)) throw e
      job.error = e
    }
  }
  const latest = jobs
    .map((j) => j.meta?.latest || '')
    .sort()
    .at(-1)
  const end = manual?.end ?? ((historical && latest) || iso(Date.now()))
  const start = manual?.start ?? iso(Date.parse(end) - (historical ? 89 : 29) * day)
  for (const job of jobs) {
    if (!job.meta) continue
    try {
      job.page = await data.page(job.name, job.meta.branch, start, end)
    } catch (e) {
      if (!(e instanceof Problem)) throw e
      job.error = e
    }
  }
  const pages = jobs.flatMap((job) => job.page ?? [])
  if (!pages.length) throw jobs[0].error
  return {
    id: randomUUID(),
    start,
    end,
    fixture,
    historical,
    syncedAt: pages.map((p) => p.syncedAt).sort()[0],
    combined: aggregate(
      pages.flatMap((p) => p.commits),
      start,
      end,
    ),
    repos: jobs.map((job) => ({
      name: job.name,
      branch: job.meta?.branch || '—',
      truncated: job.page?.truncated || false,
      stats: aggregate(job.page?.commits || [], start, end),
      ...(job.error && { error: job.error.message }),
    })),
  }
}
