import type { Stats } from '../contract.ts'

export class Problem extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function demand(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Problem(400, message)
}

export const examples = ['PBP-F-F01/BaKet', 'PBP-F-F01/baket-mobile']
export const iso = (time: number) => new Date(time).toISOString().slice(0, 10)
export const day = 86_400_000

export function date(value: unknown) {
  demand(
    typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      iso(Date.parse(value)) === value,
    'Tanggal tidak valid. Gunakan YYYY-MM-DD.',
  )
  return value
}

function repoName(raw: unknown) {
  demand(typeof raw === 'string', 'Masukkan URL GitHub.')
  const match =
    /^https:\/\/github\.com\/([a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?)\/([a-z0-9_.-]{1,104})\/?$/i.exec(
      raw.trim(),
    )
  const name = match?.[2].replace(/\.git$/i, '')
  demand(
    match && name && name.length <= 100 && !/^\.+$/.test(name),
    'Gunakan https://github.com/pemilik/repositori.',
  )
  const full = match[1] + '/' + name
  return examples.find((ex) => ex.toLowerCase() === full.toLowerCase()) || full
}

export function parseInput(body: Record<string, unknown>) {
  demand(
    Array.isArray(body.urls) && body.urls.length >= 1 && body.urls.length <= 2,
    'Pilih satu atau dua repositori.',
  )
  const names = body.urls.map(repoName)
  demand(
    new Set(names.map((name) => name.toLowerCase())).size === names.length,
    'Repositori harus berbeda.',
  )
  const demo = names.every((name) => examples.includes(name))
  const fixture = body.fixture === true
  demand(!fixture || demo, 'Simulasi hanya tersedia untuk contoh BaKet.')
  let manual
  if (body.start != null || body.end != null) {
    const start = date(body.start)
    const end = date(body.end)
    demand(start <= end && Date.parse(end) - Date.parse(start) < 366 * day, 'Rentang harus 1–366 hari.')
    manual = { start, end }
  }
  return { names, manual, fixture, historical: !manual && (demo || body.historical === true) }
}

export type Commit = {
  sha: string
  date: string
  merge: boolean
  login?: string
  id?: number
  bot?: boolean
}

export function aggregate(commits: Commit[], start: string, end: string): Stats {
  const daily: Stats['daily'] = {}
  for (let d = Date.parse(start); d <= Date.parse(end); d += day) daily[iso(d)] = 0
  const unique = new Set<string>()
  const members = new Map<string, Stats['members'][number]>()
  let merges = 0
  for (const c of commits) {
    if (unique.has(c.sha) || !Object.hasOwn(daily, c.date)) continue
    unique.add(c.sha)
    daily[c.date]++
    if (c.merge) merges++
    const linked = c.id != null && !!c.login
    const id = linked ? String(c.id) : 'unknown-' + c.sha
    const member = members.get(id) ?? {
      id,
      count: 0,
      login: linked ? c.login! : 'Tidak terhubung',
      kind: !linked ? 'unknown' : c.bot ? 'bot' : 'user',
    }
    member.count++
    members.set(id, member)
  }
  return {
    total: unique.size,
    merges,
    daily,
    members: [...members.values()].sort((a, b) => b.count - a.count),
  }
}
