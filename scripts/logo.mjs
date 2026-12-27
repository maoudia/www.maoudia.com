// Puts a product logo in public/images/logos, on the white tile of the radar and the diagrams. Look at the SVG before you add it.
// curl -sf https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/kafka.svg | node scripts/logo.mjs kafka
import { readFileSync, writeFileSync } from 'node:fs'

// A product with only a picture works too (PNG or WebP, 192 px): add "tile" when the picture already is a whole app icon, and its margin if it has one.
// node scripts/logo.mjs bruno tile 10 < bruno.webp
const name = process.argv[2]
const file = readFileSync(0)
const type = file.toString('latin1', 1, 4) === 'PNG' ? 'png' : file.toString('latin1', 8, 12) === 'WEBP' ? 'webp' : ''
if (type) {
  if (!/^[a-z0-9-]+$/.test(name ?? '')) throw new Error('Usage: node scripts/logo.mjs <name> [tile] [margin] < picture')
  const full = process.argv[3] === 'tile'
  const out = Number(process.argv[4] ?? 0)
  const [at, size] = full ? [-out, 96 + out * 2] : [15, 66]
  writeFileSync(
    `public/images/logos/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><clipPath id="t"><rect x="1" y="1" width="94" height="94" rx="21"/></clipPath><rect x="1" y="1" width="94" height="94" rx="21" fill="#fff" stroke="#0f172a" stroke-opacity=".12" stroke-width="1.5"/><image clip-path="url(#t)" x="${at}" y="${at}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet" href="data:image/${type};base64,${file.toString('base64')}"/></svg>\n`,
  )
  process.exit()
}
const raw = file.toString('utf8')
const svg = raw.slice(raw.indexOf('<svg')).trim()
if (!/^[a-z0-9-]+$/.test(name ?? '') || !svg.startsWith('<svg'))
  throw new Error('Usage: curl -sf <address of an SVG> | node scripts/logo.mjs <name>')
const [open] = svg.match(/<svg[^>]*>/)
const get = (key) => open.match(new RegExp(`\\s${key}=["']([^"']*)["']`))?.[1]
const box = get('viewBox') ?? `0 0 ${parseFloat(get('width'))} ${parseFloat(get('height'))}`
const inner = open
  .replace(/\s(width|height|viewBox|x|y)=(["'])[^"']*\2/g, '')
  .replace('<svg', `<svg x="17" y="17" width="62" height="62" viewBox="${box}"`)
writeFileSync(
  `public/images/logos/${name}.svg`,
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 96 96"><rect x="1" y="1" width="94" height="94" rx="21" fill="#fff" stroke="#0f172a" stroke-opacity=".12" stroke-width="1.5"/>${svg.replace(open, inner)}</svg>\n`,
)
