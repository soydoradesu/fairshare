import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handle } from './api.ts'
import { examples } from './analytics.ts'

delete process.env.TABLE_NAME
process.env.DB_PATH = ':memory:'
const origin = 'https://app.example'
const call = (cookie = '', path = '/state', method = 'GET', data?: unknown, extra = {}) =>
  handle(
    new Request(origin + '/api' + path, {
      method,
      headers: { cookie, origin, 'x-fairshare': '1', ...extra },
      body: JSON.stringify(data),
    }),
  )
async function session() {
  const res = await call()
  assert.equal(res.status, 200)
  const cookie = res.headers.get('set-cookie')!
  assert.match(cookie, /HttpOnly; SameSite=Strict; Max-Age=\d+; Secure/)
  return cookie.split(';')[0]
}
const entry = { name: 'A', category: 'Riset', title: 'Survei', date: '2024-04-01', hours: 1.5 }
const input = { urls: examples.map((name) => 'https://github.com/' + name), fixture: true }

test('isolasi dua sesi, CRUD, histori dan muat ulang', async () => {
  const a = await session(),
    b = await session()
  assert.notEqual(a, b)
  await call(a, '/workspace', 'POST', { name: 'Tim A' })
  const created = await call(a, '/entries', 'POST', entry)
  const path = '/entries/' + (await created.json()).entries[0].id
  assert.equal((await call(b, path, 'PUT', entry)).status, 404)
  assert.equal((await call(b, path, 'DELETE')).status, 404)
  const updated = await call(a, path, 'PUT', { ...entry, hours: 2 })
  assert.equal((await updated.json()).entries[0].hours, 2)
  await call(a, '/analyze', 'POST', input)
  const saved = await (await call(a)).json()
  assert.equal(saved.history[0].combined.total, 266)
  assert.equal(saved.entries[0].hours, 2)
  assert.equal(saved.name, 'Tim A')
  assert.deepEqual(await (await call(b)).json(), { name: 'Ruang tamu', history: [], entries: [] })
  assert.deepEqual((await (await call(a, path, 'DELETE')).json()).entries, [])
})

test('validasi, sesi tidak sah dan permintaan lintas situs ditolak', async () => {
  const a = await session()
  assert.equal((await call('', '/entries', 'POST', entry)).status, 401)
  assert.equal((await call(a, '/entries', 'POST', { ...entry, hours: 25 })).status, 400)
  assert.equal(
    (await call(a, '/entries', 'POST', entry, { origin: 'https://foreign.example' })).status,
    403,
  )
  assert.equal((await call(a, '/entries', 'POST', entry, { 'x-fairshare': '' })).status, 403)
})

test('penulisan serentak dan batas permintaan satu sesi', async () => {
  const a = await session()
  await Promise.all([call(a, '/entries', 'POST', entry), call(a, '/entries', 'POST', entry)])
  assert.equal((await (await call(a)).json()).entries.length, 2)
  for (let i = 0; i < 10; i++) assert.equal((await call(a, '/analyze', 'POST', input)).status, 200)
  assert.equal((await call(a, '/analyze', 'POST', input)).status, 429)
  assert.equal((await (await call(a)).json()).history.length, 1)
})
