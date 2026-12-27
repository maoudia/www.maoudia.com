import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'

const out = '.output/public'
const errors = []
const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : join(d, e.name)))
for (const f of [
  'llms.txt',
  'index.json',
  'index.xml',
  'fr/index.xml',
  'feed.json',
  'fr/feed.json',
  'tags/java/index.xml',
  'fr/tags/java/index.xml',
  'offline.html',
  'sitemap.xml',
  'robots.txt',
  '_headers',
  '_redirects',
  'resume.json',
  'sw.js',
  'favicon.ico',
  'og/home.png',
  '404.html',
  'raw/fr/about.md',
  'tags/java/index.html',
])
  if (!existsSync(join(out, f))) errors.push(`missing ${f}`)

const paths = [
  ...readFileSync(join(out, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/www\.maoudia\.com([^<]*)<\/loc>/g),
].map((m) => m[1])
if (paths.length < 20) errors.push(`only ${paths.length} pages in the sitemap`)
const titles = new Map()
for (const path of paths) {
  const file = join(out, path, 'index.html')
  if (!existsSync(file)) {
    errors.push(`missing page ${path}`)
    continue
  }
  const html = readFileSync(file, 'utf8').replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, ' ')
  const need = (ok, what) => ok || errors.push(`${path}: ${what}`)
  need(
    html.includes(`<html  lang="${path.startsWith('/fr/') ? 'fr' : 'en'}"`) ||
      html.includes(`lang="${path.startsWith('/fr/') ? 'fr' : 'en'}"`),
    'wrong lang',
  )
  need((html.match(/<h1[\s>]/g) ?? []).length === 1, 'needs exactly one h1')
  need(/name="description" content="[^"]+/.test(html), 'no description')
  need(html.includes('rel="canonical"'), 'no canonical')
  const image = html.match(/og:image" content="https:\/\/www\.maoudia\.com([^"]+)/)?.[1]
  need(image && existsSync(join(out, image)), `missing image ${image}`)
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  const key = `${path.startsWith('/fr/')} ${title}`
  need(title && !titles.has(key), `title missing or repeated: ${title}`)
  titles.set(key, path)
  for (const m of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1])
    } catch {
      need(false, 'bad JSON-LD')
    }
  }
  for (const [, url] of html.matchAll(/\s(?:href|src)="(\/(?!\/)[^"#?]*)/g)) {
    const target = join(out, url)
    need(
      existsSync(target) && (!statSync(target).isDirectory() || existsSync(join(target, 'index.html'))),
      `broken link ${url}`,
    )
  }
}
// The Markdown for agents must not leak the site's own component syntax.
for (const file of walk(join(out, 'raw')))
  if (/^:::?|^title: /m.test(readFileSync(file, 'utf8').replace(/^```[\s\S]*?^```/gm, '')))
    errors.push(`${file}: component syntax left in`)
for (const [, target] of readFileSync(join(out, '_redirects'), 'utf8').matchAll(/^\/\S+ (\/\S*) 301$/gm))
  if (
    !target.includes(':') &&
    !existsSync(join(out, target.split('#')[0], /\/(#.*)?$/.test(target) ? 'index.html' : ''))
  )
    errors.push(`redirect to a missing page ${target}`)
// What the first visit of the home page downloads. The 3D scenes and the diagrams load later and are not in this list.
const home = readFileSync(join(out, 'index.html'), 'utf8').replace(/<link rel="prefetch"[^>]*>/g, '')
const files = [...new Set([...home.matchAll(/(?:src|href)="(\/_nuxt\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]))]
const kb = Math.round(files.reduce((sum, file) => sum + gzipSync(readFileSync(join(out, file))).length, 0) / 1024)
if (kb > 360) errors.push(`the home page loads ${kb} kB of scripts and styles, the budget is 360 kB`)
console.log(
  errors.length
    ? errors.join('\n')
    : `OK: ${paths.length} pages, ${kb} kB on the home page, ${walk(out).map((f) => relative(out, f)).length} files`,
)
process.exit(errors.length ? 1 : 0)
