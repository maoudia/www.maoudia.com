// Checks the built site: the files that must be there, the pages, the links, and the weight of the home page.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const out = '.output/public'
const HOME_BUDGET = 360
const FILES = [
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
]
const errors = []
const report = (ok, what) => ok || errors.push(what)
const read = (path) => readFileSync(join(out, path), 'utf8')
const filesIn = (folder) =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name)
    return entry.isDirectory() ? filesIn(path) : path
  })

function isJson(value) {
  try {
    JSON.parse(value)
    return true
  } catch {
    return false
  }
}
function leadsSomewhere(url) {
  const target = join(out, url)
  return existsSync(target) && (!statSync(target).isDirectory() || existsSync(join(target, 'index.html')))
}

const titles = new Set()
function checkTitle(path, html) {
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  const key = `${path.startsWith('/fr/')} ${title}`
  report(title && !titles.has(key), `${path}: title missing or repeated: ${title}`)
  titles.add(key)
}
function checkPage(path) {
  if (!existsSync(join(out, path, 'index.html'))) return errors.push(`missing page ${path}`)
  const html = read(join(path, 'index.html')).replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, ' ')
  const need = (ok, what) => report(ok, `${path}: ${what}`)
  need(html.includes(`lang="${path.startsWith('/fr/') ? 'fr' : 'en'}"`), 'wrong lang')
  need((html.match(/<h1[\s>]/g) ?? []).length === 1, 'needs exactly one h1')
  need(/name="description" content="[^"]+/.test(html), 'no description')
  need(html.includes('rel="canonical"'), 'no canonical')
  const image = html.match(/og:image" content="https:\/\/www\.maoudia\.com([^"]+)/)?.[1]
  need(image && existsSync(join(out, image)), `missing image ${image}`)
  checkTitle(path, html)
  for (const [, data] of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g))
    need(isJson(data), 'bad JSON-LD')
  for (const [, url] of html.matchAll(/\s(?:href|src)="(\/(?!\/)[^"#?]*)/g))
    need(leadsSomewhere(url), `broken link ${url}`)
}
function checkPages() {
  const paths = [...read('sitemap.xml').matchAll(/<loc>https:\/\/www\.maoudia\.com([^<]*)<\/loc>/g)].map(
    ([, path]) => path,
  )
  report(paths.length >= 20, `only ${paths.length} pages in the sitemap`)
  paths.forEach(checkPage)
  return paths.length
}

/** The Markdown for agents must not leak the site's own component syntax. */
function checkMarkdown() {
  for (const file of filesIn(join(out, 'raw'))) {
    const prose = readFileSync(file, 'utf8').replace(/^```[\s\S]*?^```/gm, '')
    report(!/^:::?|^title: /m.test(prose), `${file}: component syntax left in`)
  }
}

function checkRedirects() {
  for (const [, target] of read('_redirects').matchAll(/^\/\S+ (\/\S*) 301$/gm)) {
    if (target.includes(':')) continue
    const file = join(out, target.split('#')[0], /\/(#.*)?$/.test(target) ? 'index.html' : '')
    report(existsSync(file), `redirect to a missing page ${target}`)
  }
}

/** What the first visit of the home page downloads. The 3D scenes and the diagrams load later and are not in this list. */
function checkHomeWeight() {
  const home = read('index.html').replace(/<link rel="prefetch"[^>]*>/g, '')
  const files = new Set([...home.matchAll(/(?:src|href)="(\/_nuxt\/[^"]+\.(?:js|css))"/g)].map(([, file]) => file))
  const bytes = [...files].reduce((sum, file) => sum + gzipSync(readFileSync(join(out, file))).length, 0)
  const size = Math.round(bytes / 1024)
  report(size <= HOME_BUDGET, `the home page loads ${size} kB of scripts and styles, the budget is ${HOME_BUDGET} kB`)
  return size
}

for (const file of FILES) report(existsSync(join(out, file)), `missing ${file}`)
const pages = checkPages()
checkMarkdown()
checkRedirects()
const size = checkHomeWeight()
console.log(
  errors.length ? errors.join('\n') : `OK: ${pages} pages, ${size} kB on the home page, ${filesIn(out).length} files`,
)
process.exit(errors.length ? 1 : 0)
