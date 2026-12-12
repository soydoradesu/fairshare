import { createServer } from 'node:http'
import { app } from './app.ts'
const port = Number(process.env.PORT || 4173)
const origin = 'http://127.0.0.1:' + port
createServer(async (req, res) => {
  try {
    if (req.headers.host !== '127.0.0.1:' + port) {
      res.writeHead(403).end()
      return
    }
    const chunks: Buffer[] = []
    let size = 0
    for await (const chunk of req) {
      if ((size += chunk.length) > 16384) {
        res.writeHead(413).end()
        return
      }
      chunks.push(chunk)
    }
    const response = await app(
      new Request(origin + req.url, {
        method: req.method,
        headers: req.headers as Record<string, string>,
        body: size ? Buffer.concat(chunks) : undefined,
      }),
    )
    res.writeHead(response.status, Object.fromEntries(response.headers))
    res.end(Buffer.from(await response.arrayBuffer()))
  } catch {
    res.writeHead(400).end()
  }
}).listen(port, '127.0.0.1', () => console.log('FairShare · ' + origin))
