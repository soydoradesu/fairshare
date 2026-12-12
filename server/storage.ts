import { gzipSync, gunzipSync } from 'node:zlib'
import { randomUUID } from 'node:crypto'

type Row = { pk: string; body: string; version: string; expiresAt: number }
interface Driver {
  read(key: string): Promise<Row | undefined>
  save(row: Row, previous?: string): Promise<boolean>
}

async function sqlite(path: string): Promise<Driver> {
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(path)
  db.exec(`PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS records (
      pk TEXT PRIMARY KEY, body TEXT NOT NULL, version TEXT NOT NULL, expiresAt INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS expiry ON records(expiresAt);`)
  const find = db.prepare('SELECT * FROM records WHERE pk = ?')
  const purge = db.prepare('DELETE FROM records WHERE expiresAt <= ?')
  const write = db.prepare(`INSERT INTO records VALUES (?, ?, ?, ?)
    ON CONFLICT(pk) DO UPDATE SET body=excluded.body, version=excluded.version, expiresAt=excluded.expiresAt
    WHERE records.version = ?`)
  return {
    async read(key) {
      return find.get(key) as Row | undefined
    },
    async save({ pk, body, version, expiresAt }, previous) {
      purge.run(epoch())
      return write.run(pk, body, version, expiresAt, previous ?? null).changes === 1
    },
  }
}

// SDK v3 disediakan runtime Lambda. Mode SQLite tidak memerlukan klien AWS.
async function dynamo(TableName: string): Promise<Driver> {
  const sdk = '@aws-sdk/client-dynamodb'
  const { DynamoDBClient, GetItemCommand, PutItemCommand } = await import(sdk)
  const client = new DynamoDBClient({ region: 'us-east-1', maxAttempts: 2 })
  return {
    async read(pk) {
      const { Item } = await client.send(
        new GetItemCommand({
          TableName,
          Key: { pk: { S: pk } },
          ConsistentRead: true,
        }),
      )
      if (!Item) return
      return { pk, body: Item.body.S, version: Item.version.S, expiresAt: Number(Item.expiresAt.N) }
    },
    async save({ pk, body, version, expiresAt }, previous) {
      try {
        await client.send(
          new PutItemCommand({
            TableName,
            Item: {
              pk: { S: pk },
              body: { S: body },
              version: { S: version },
              expiresAt: { N: String(expiresAt) },
            },
            ConditionExpression: previous ? '#v = :v' : 'attribute_not_exists(pk)',
            ...(previous && {
              ExpressionAttributeNames: { '#v': 'version' },
              ExpressionAttributeValues: { ':v': { S: previous } },
            }),
          }),
        )
        return true
      } catch (error) {
        if (error instanceof Error && error.name === 'ConditionalCheckFailedException') return false
        throw error
      }
    },
  }
}

export const epoch = () => Math.floor(Date.now() / 1000)
export const pack = (value: unknown) => gzipSync(JSON.stringify(value)).toString('base64')
function unpack<T>(row?: Row): T | undefined {
  if (row && row.expiresAt > epoch())
    return JSON.parse(gunzipSync(Buffer.from(row.body, 'base64')).toString())
}

let connection: Promise<Driver> | undefined
function driver() {
  return (connection ??= process.env.TABLE_NAME
    ? dynamo(process.env.TABLE_NAME)
    : sqlite(process.env.DB_PATH || 'fairshare.sqlite'))
}

export async function get<T>(pk: string): Promise<T | undefined> {
  return unpack<T>(await (await driver()).read(pk))
}

// Cek versi agar analisis yang lama tidak menimpa perubahan bersamaan.
export async function change<T>(pk: string, ttl: number, update: (current?: T) => T): Promise<T> {
  const db = await driver()
  for (let i = 0; i < 5; i++) {
    const row = await db.read(pk)
    const next = update(unpack<T>(row))
    const body = pack(next)
    if (body.length > 395000) throw new Error('Ukuran data melampaui batas penyimpanan.')
    if (await db.save({ pk, body, version: randomUUID(), expiresAt: epoch() + ttl }, row?.version))
      return next
  }
  throw new Error('Konflik penyimpanan.')
}
