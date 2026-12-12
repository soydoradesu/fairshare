import { test } from 'node:test'
import assert from 'node:assert/strict'
import { aggregate, examples, parseInput, Problem, iso, day } from './analytics.ts'
import { analyze, github, sanitize } from './github.ts'
import { change } from './storage.ts'

process.env.DB_PATH = ':memory:'
delete process.env.TABLE_NAME
process.env.MAX_PAGES = '3'
const urls = examples.map((e) => 'https://github.com/' + e)
const raw = (sha: string, when = '2024-12-22T00:00:00Z') => ({
  sha,
  commit: { committer: { date: when, email: 'ignore' }, message: 'ignore' },
  parents: [{ sha: 'a' }, { sha: 'b' }],
  author: { id: 1, login: 'A', type: 'User' },
})

test('SHA unik, akun menurut ID, bot, merge, author anonim terpisah dan tanggal UTC', () => {
  const item = sanitize(raw('a', '2024-12-23T06:59:59+07:00'))
  assert.ok(!JSON.stringify(item).includes('ignore'))
  const stats = aggregate(
    [
      item,
      item,
      { ...item, sha: 'b', login: 'renamed' },
      { ...item, sha: 'c', id: 2, bot: true },
      { ...item, sha: 'd', id: undefined },
      { ...item, sha: 'e', id: undefined },
      { ...item, sha: 'f', date: '2024-12-23' },
    ],
    '2024-12-21',
    '2024-12-22',
  )
  assert.equal(stats.total, 5)
  assert.equal(stats.merges, 5)
  assert.deepEqual(
    stats.members.map((m) => [m.kind, m.count]),
    [
      ['user', 2],
      ['bot', 1],
      ['unknown', 1],
      ['unknown', 1],
    ],
  )
  assert.deepEqual(stats.daily, { '2024-12-21': 0, '2024-12-22': 5 })
})

test('URL, tanggal dan mode simulasi dibatasi', () => {
  for (const url of [
    'https://github.com/x/..',
    'https://github.com/a/b?c',
    'https://github.com@x.y/a/b',
    'https://github.com/a/%2E',
  ]) {
    assert.throws(() => parseInput({ urls: [url] }), Problem)
  }
  assert.throws(() => parseInput({ urls, start: '2024-02-30', end: '2024-03-01' }), Problem)
  assert.throws(() => parseInput({ urls: ['https://github.com/a/b'], fixture: true }), Problem)
})

test('dua repo diproses berurutan, periode bersama 90 hari, pagination tetap, deduplikasi dan cache 15 menit', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const calls: string[] = []
  const source = github(async (input, init) => {
    const url = new URL(String(input))
    assert.equal(url.origin, 'https://api.github.com')
    assert.equal(init?.redirect, 'manual')
    calls.push(url.pathname)
    const web = url.pathname.includes('BaKet')
    if (!url.search) return Response.json({ private: false, default_branch: 'other' })
    assert.equal(url.searchParams.get('sha'), 'main')
    if (!url.searchParams.has('page'))
      return Response.json([raw('head', web ? '2024-12-21' : '2024-12-22')])
    assert.equal(url.searchParams.get('since'), '2024-09-24T00:00:00Z')
    assert.equal(url.searchParams.get('until'), '2024-12-22T23:59:59Z')
    return Response.json([raw('shared'), raw(String(web) + url.searchParams.get('page'))], {
      headers: { link: '<https://invalid.example>; rel="next"' },
    })
  }, 1_000_000)
  const report = await analyze({ urls }, source)
  assert.equal(report.combined.total, 7)
  assert.equal(Object.keys(report.combined.daily).length, 90)
  assert.ok(report.repos.every((r) => r.truncated && r.stats.total === 4))
  assert.equal(calls.length, 10)
  t.mock.timers.tick(899000)
  await analyze({ urls }, source)
  assert.equal(calls.length, 10)
  t.mock.timers.tick(2000)
  await analyze({ urls }, source)
  assert.equal(calls.length, 20)
})

test('default branch umum 30 hari, repositori kosong 409, gagal parsial privat', async () => {
  const source = github(async (input) => {
    const url = new URL(String(input))
    if (url.pathname.endsWith('private')) return Response.json({ private: true })
    if (!url.search) return Response.json({ private: false, default_branch: 'develop' })
    assert.equal(url.searchParams.get('sha'), 'develop')
    return new Response(null, { status: 409 })
  })
  const result = await analyze(
    { urls: ['https://github.com/a/empty', 'https://github.com/a/private'] },
    source,
  )
  assert.equal(result.start, iso(Date.now() - 29 * day))
  assert.equal(result.combined.total, 0)
  assert.match(result.repos[1].error!, /privat/)
})

test('simulasi dan tanggal manual kosong', async () => {
  const a = await analyze({ urls, fixture: true })
  assert.deepEqual(
    a.repos.map((r) => r.stats.total),
    [164, 103],
  )
  assert.equal(a.combined.total, 266)
  const b = await analyze({ urls, start: '2000-01-01', end: '2000-01-01', fixture: true })
  assert.equal(b.combined.total, 0)
  assert.equal(b.historical, false)
})

test('timeout, 404, 403, 429 dan jeda kuota lintas sesi', async () => {
  const input = { urls: ['https://github.com/a/test'] }
  await assert.rejects(
    analyze(
      input,
      github(async () => {
        throw new DOMException('', 'TimeoutError')
      }),
    ),
    { status: 504 },
  )
  for (const status of [404, 403, 429]) {
    let calls = 0
    const source = github(async () => {
      calls++
      return new Response(null, { status, headers: { 'Retry-After': '120' } })
    })
    await assert.rejects(analyze(input, source), { status: status === 404 ? 404 : 429 })
    if (status !== 404) {
      await assert.rejects(analyze(input, source), { status: 429 })
      assert.equal(calls, 1)
      await change('github:pause', 1, () => 0)
    }
  }
})
