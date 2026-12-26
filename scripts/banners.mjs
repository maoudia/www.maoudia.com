// Draws the banners for the social networks: node scripts/banners.mjs <folder> [art]
import { createServer } from 'node:http'
import { mkdirSync, readFileSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { chromium } from '@playwright/test'

const FORMATS = { linkedin: [1584, 396], x: [1500, 500], youtube: [2560, 1440], facebook: [1640, 624], github: [1280, 640], instagram: [1080, 1080] }
const [out = 'banners', only] = process.argv.slice(2), root = process.cwd(), types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' }
const server = createServer((request, answer) => {
  const file = join(root, normalize(new URL(request.url, 'http://x').pathname))
  try { if (!file.startsWith(root)) throw new Error('outside'); answer.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream').end(readFileSync(file)) }
  catch { answer.writeHead(404).end() }
}).listen(0, '127.0.0.1')
await new Promise((done) => server.once('listening', done))
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const art of only ? [only] : ['loop', 'city', 'door']) for (const lang of ['fr', 'en']) for (const [name, [width, height]] of Object.entries(FORMATS)) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: name === 'youtube' ? 1 : 2 })
  page.on('pageerror', (error) => console.error(art, name, error.message))
  await page.goto(`http://127.0.0.1:${server.address().port}/brand/banner.html?art=${art}&lang=${lang}`); await page.waitForFunction(() => document.title === 'ready')
  mkdirSync(join(out, art, lang), { recursive: true }); await page.screenshot({ path: join(out, art, lang, `${name}-${width}x${height}.png`) }); await page.close()
}
await browser.close(); server.close()
