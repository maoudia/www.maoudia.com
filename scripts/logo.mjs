// Puts a product logo in public/images/logos, on the white tile of the radar and the diagrams. Look at the SVG before you add it.
// curl -sf https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/kafka.svg | node scripts/logo.mjs kafka
// A product with only a picture works too (PNG or WebP, 192 px): add "tile" when the picture already is a whole app icon, and its margin if it has one.
// node scripts/logo.mjs bruno tile 10 < bruno.webp
import { readFileSync, writeFileSync } from 'node:fs'

const TILE =
  '<rect x="1" y="1" width="94" height="94" rx="21" fill="#fff" stroke="#0f172a" stroke-opacity=".12" stroke-width="1.5"/>'

function pictureType(file) {
  if (file.toString('latin1', 1, 4) === 'PNG') return 'png'
  return file.toString('latin1', 8, 12) === 'WEBP' ? 'webp' : ''
}

/** A picture inside the tile, or over all of it when it already is an app icon. */
function pictureLogo(picture, type, { whole, margin }) {
  const [at, size] = whole ? [-margin, 96 + margin * 2] : [15, 66]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><clipPath id="t"><rect x="1" y="1" width="94" height="94" rx="21"/></clipPath>${TILE}<image clip-path="url(#t)" x="${at}" y="${at}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet" href="data:image/${type};base64,${picture.toString('base64')}"/></svg>\n`
}

function svgLogo(svg) {
  const [open] = svg.match(/<svg[^>]*>/)
  const get = (key) => open.match(new RegExp(`\\s${key}=["']([^"']*)["']`))?.[1]
  const box = get('viewBox') ?? `0 0 ${parseFloat(get('width'))} ${parseFloat(get('height'))}`
  const inner = open
    .replace(/\s(width|height|viewBox|x|y)=(["'])[^"']*\2/g, '')
    .replace('<svg', `<svg x="17" y="17" width="62" height="62" viewBox="${box}"`)
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 96 96">${TILE}${svg.replace(open, inner)}</svg>\n`
}

function logoOf(file, options) {
  const type = pictureType(file)
  if (type) return pictureLogo(file, type, options)
  const raw = file.toString('utf8')
  const svg = raw.slice(raw.indexOf('<svg')).trim()
  if (!svg.startsWith('<svg')) throw new Error('The input is not an SVG, a PNG or a WebP')
  return svgLogo(svg)
}

const [name, tile, margin = 0] = process.argv.slice(2)
if (!/^[a-z0-9-]+$/.test(name ?? ''))
  throw new Error('Usage: node scripts/logo.mjs <name> [tile] [margin] < SVG, PNG or WebP')
const logo = logoOf(readFileSync(0), { whole: tile === 'tile', margin: Number(margin) })
writeFileSync(`public/images/logos/${name}.svg`, logo)
