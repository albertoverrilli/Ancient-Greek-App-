/**
 * Local stand-in for the website's /api/phone-greek, with accounts kept in memory.
 * `npm run dev` points the app here automatically. Run:  node server/dev-server.mjs
 */
import { createServer } from 'node:http'
import { makeHandler } from './account-api.mjs'
import { memoryStore } from './memory-store.mjs'

const PORT = Number(process.env.PORT ?? 8787)
const store = memoryStore()
const handler = makeHandler(() => store)

createServer(async (req, res) => {
  let raw = ''
  for await (const chunk of req) raw += chunk
  req.body = raw
  // the few Vercel response helpers the handler uses
  res.status = (code) => ((res.statusCode = code), res)
  res.json = (data) => (res.setHeader('Content-Type', 'application/json'), res.end(JSON.stringify(data)))
  await handler(req, res)
}).listen(PORT, () => console.log(`account dev server on http://localhost:${PORT}`))
