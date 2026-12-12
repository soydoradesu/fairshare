import test from 'node:test'
import assert from 'node:assert/strict'
import { handler } from '../runtime/lambda.ts'
import { readFile, readdir } from 'node:fs/promises'
process.env.DB_PATH = ':memory:'
const get = (rawPath: string, cookies?: string[]) =>
  handler({
    rawPath,
    rawQueryString: '',
    headers: {},
    cookies,
    isBase64Encoded: false,
    requestContext: { domainName: 'example.test', http: { method: 'GET' } },
  })
test('HTTP API v2 meneruskan cookie aman dan sesi SQLite', async () => {
  const first = await get('/api/state')
  assert.equal(first.statusCode, 200)
  assert.match(first.cookies[0], /HttpOnly; SameSite=Strict; .*Secure/)
  assert.ok(!first.headers['set-cookie'])
  const second = await get('/api/state', [first.cookies[0].split(';')[0]])
  assert.equal(second.cookies.length, 0)
  assert.equal(second.body, first.body)
})
test('SPA, MIME, font biner, berkas hilang dan pembatasan path', async () => {
  const spa = await get('/histori')
  assert.equal(spa.statusCode, 200)
  assert.match(Buffer.from(spa.body, 'base64').toString(), /FairShare/)
  for (const f of await readdir('dist/assets')) {
    const r = await get('/assets/' + f)
    assert.equal(r.statusCode, 200)
    assert.equal(r.isBase64Encoded, true)
    assert.ok(r.headers['content-type'])
    assert.deepEqual(Buffer.from(r.body, 'base64'), await readFile('dist/assets/' + f))
  }
  for (const path of ['/.env', '/assets/fake.css', '/assets/%2e%2e/.env'])
    assert.equal((await get(path)).statusCode, 404)
})
