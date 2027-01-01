// The drawings of the studio that are vectors from the start: MAIDAF, and the two rings. The SVG file and the picture come from the same shapes.
import { isThemed, themeOf, type Dress } from './dress'
import {
  COBALT,
  CORAL,
  drawArt,
  inksOf,
  mark,
  signature,
  signatureWide,
  type Art,
  type Inks,
  type Place,
  type Tint,
} from './flat/art'
import { short } from './flat/letters'
import { setWords, type FlatWord } from './flat/words'
import { groundShapes } from './ground'
import type { Part as Spot, Sides } from './layers'
import type { Icon, Size } from './model'

export interface FlatBanner {
  art: Art
  tint: Tint
  title: string
  line: string
  call: string
}
export interface FlatIcon {
  tint: Tint | 'none'
  shape: Icon['shape']
}
interface Part extends Spot {
  shapes: string
}
export interface Drawing extends Sides {
  /** What stays behind everything. */
  ground: string
  art?: Part
  words?: Part & { list: FlatWord[] }
  /** An icon is cut in its shape: the radius of its corners, in pixels. */
  round?: number
}

const isWide = (size: Size) => size.w / size.h > 1.25

/** Without words: a wallpaper. On a phone, the clock keeps the top. */
function wallArt(art: Art, inks: Inks, size: Size): Part {
  const { w, h } = size
  const wide = isWide(size)
  const place = { x: w / 2, y: wide ? h / 2 : h * 0.58 }
  if (art !== 'plain') return artPart(art, inks, { ...place, high: Math.min(w, h) * (wide ? 0.6 : 0.74) })
  const high = Math.min(h * 0.2, w * 0.13)
  const long = signatureWide(high)
  return { ...place, w: long, h: high, shapes: signature({ x: (w - long) / 2, y: place.y, high }, inks) }
}
const artPart = (art: Art, inks: Inks, place: Place): Part => ({
  x: place.x,
  y: place.y,
  w: place.high,
  h: place.high,
  shapes: drawArt(art, inks, place),
})

/** The words on the left, the art on the right. */
function wideArt(piece: FlatBanner, { w, h, safe, photo }: Size) {
  const [safeWidth, high] = [w * (safe?.[0] ?? 0.9), h * (safe?.[1] ?? 0.8)]
  const left = photo ? w * (photo[0] + photo[2] + 0.03) : (w - safeWidth) / 2
  const room = w - (w - safeWidth) / 2 - left
  const side = Math.min(high * 1.02, room * 0.38)
  const box = { x: left, y: (h - high) / 2, w: piece.art === 'plain' ? room : room - side - room * 0.05, h: high }
  return { box, place: { x: left + room - side / 2, y: h / 2, high: side } }
}
/** The words at the top, the art under them. */
function tallArt(piece: FlatBanner, { w, h, safe }: Size) {
  const [wide, high] = [w * (safe?.[0] ?? 0.9), h * (safe?.[1] ?? 0.88)]
  const y = (h - high) / 2
  const box = { x: (w - wide) / 2, y, w: wide, h: piece.art === 'plain' ? high : high * 0.48 }
  return { box, place: { x: w / 2, y: y + high * 0.77, high: Math.min(high * 0.46, wide) } }
}

export function flatBanner(piece: FlatBanner, size: Size, dress?: Dress): Drawing {
  const { w, h } = size
  const inks = inksOf(piece.tint, dress)
  const ground = isThemed(dress)
    ? groundShapes(themeOf(dress), dress.pattern, size)
    : `<rect width="${w}" height="${h}" fill="${inks.ground}"/>`
  if (!piece.title && !piece.line && !piece.call) return { w, h, ground, art: wallArt(piece.art, inks, size) }
  const { box, place } = isWide(size) ? wideArt(piece, size) : tallArt(piece, size)
  const { shapes, words, sides } = setWords(piece, box, inks)
  return {
    w,
    h,
    ground,
    ...(piece.art !== 'plain' && { art: artPart(piece.art, inks, place) }),
    words: { ...sides, x: box.x + sides.w / 2, y: box.y + box.h / 2, shapes, list: words },
  }
}

const RADIUS = { square: 0, round: 14.4, circle: 32 }
const frame = (shape: Icon['shape'], fill: string) =>
  `<rect width="64" height="64" rx="${RADIUS[shape]}" fill="${fill}"/>`
/** An icon of 64 units, whatever its size in pixels. */
function scaled(
  size: Size,
  shape: Icon['shape'],
  { ground, art, high = 46 }: { ground: string; art: string; high?: number },
): Drawing {
  const unit = size.w / 64
  const zoom = (inside: string) => inside && `<g transform="scale(${short(unit * 1e4) / 1e4})">${inside}</g>`
  const side = { x: size.w / 2, y: size.w / 2, w: high * unit, h: high * unit }
  return {
    w: size.w,
    h: size.w,
    ground: zoom(ground),
    art: { ...side, shapes: zoom(art) },
    round: size.layer ? 0 : RADIUS[shapeIn(size, shape)] * unit,
  }
}
const shapeIn = (size: Size, shape: Icon['shape']) => (size.solid ? 'square' : (size.as ?? shape))
/** The theme on a tile. It is drawn whole: the clip of the icon cuts its corners. */
const themedTile = (dress: Dress) => groundShapes(themeOf(dress), dress.pattern, { w: 64, h: 64 })

function tileOf({ tint, shape }: FlatIcon, size: Size, dress?: Dress) {
  if (size.layer) return ''
  if (tint === 'none') return size.solid ? frame('square', '#ffffff') : ''
  return isThemed(dress) ? themedTile(dress) : frame(shapeIn(size, shape), inksOf(tint).ground)
}
function iconInks(tint: FlatIcon['tint'], layer: boolean, dress?: Dress) {
  if (tint === 'none' || (layer && tint === 'mint' && !isThemed(dress))) return { mark: COBALT, dot: CORAL }
  return inksOf(tint, dress)
}
export function flatIcon(piece: FlatIcon, size: Size, dress?: Dress): Drawing {
  // Without a ground, the mark takes more of the square.
  const high = piece.tint === 'none' && !size.layer ? 50 : 40
  const inks = iconInks(piece.tint, Boolean(size.layer), dress)
  const art = mark({ x: 32, y: 32, high }, inks.mark, inks.dot)
  return scaled(size, piece.shape, { ground: tileOf(piece, size, dress), art, high: high * 1.1 })
}

const duoGround = (shape: Icon['shape']) =>
  `<defs><clipPath id="c">${frame(shape, '#fff')}</clipPath><linearGradient id="a" x2=".25" y2="1"><stop stop-color="#ffb067"/><stop offset="1" stop-color="#ff6a13"/></linearGradient><linearGradient id="b" x2=".25" y2="1"><stop stop-color="#60a5fa"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient></defs><g clip-path="url(#c)"><rect width="64" height="64" fill="url(#a)"/><rect x="-30.4" y="-30.4" width="60.8" height="60.8" rx="13.4" transform="translate(12.8 39.7) rotate(-14.3)" fill="#fff" fill-opacity=".19" stroke="#fff" stroke-opacity=".5" stroke-width=".4"/><rect x="-32.6" y="-32.6" width="65.3" height="65.3" rx="14.4" transform="translate(64 42.2) rotate(12.6)" fill="url(#b)" stroke="#fff" stroke-opacity=".56" stroke-width=".4"/></g>`
function rings(warm: string, cold: string) {
  const scale = 46 / 44
  return `<g transform="translate(${short(32 - 22 * scale)} ${short(32 - 14 * scale)}) scale(${short(scale * 1000) / 1000})" fill="none" stroke-width="5.5"><circle cx="29.5" cy="14" r="10.5" stroke="${warm}"/><circle cx="14.5" cy="14" r="10.5" stroke="${cold}"/><path d="M22 6.65a10.5 10.5 0 0 0-2.95 6.2" stroke="${warm}"/></g>`
}
/** The two rings: flat colours, so that it stays a real vector. */
export function ringsIcon(ground: 'duo' | 'none', shape: Icon['shape'], size: Size, dress?: Dress): Drawing {
  const duo = ground === 'duo'
  const themed = duo && isThemed(dress)
  const back = themed ? themedTile(dress) : duo && duoGround(shapeIn(size, shape))
  const [warm, cold] = ringInks(duo, dress)
  return scaled(size, shape, { ground: back || '', art: rings(warm, cold) })
}
/** The two colours of the rings: theirs on nothing, two light ones on the duo, the ones of the theme on a theme. */
export function ringInks(grounded: boolean, dress?: Dress): readonly [string, string] {
  if (!grounded) return ['#ff6900', '#2b7fff']
  if (!isThemed(dress)) return ['#ffffff', '#dbeafe']
  const { ink, accent } = themeOf(dress)
  return [accent, ink]
}
