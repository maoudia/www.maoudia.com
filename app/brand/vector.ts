// The drawings of the studio that are vectors from the start: MAIDAF, and the two rings. The SVG file and the picture come from the same shapes.
import { COBALT, drawArt, mark, MARK_INK, signature, signatureWide, tints, type Art, type Tint } from './flat/art'
import { short } from './flat/letters'
import { setWords, type FlatWord } from './flat/words'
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
export interface Drawing {
  w: number
  h: number
  shapes: string
  words: FlatWord[]
}

const isWide = (size: Size) => size.w / size.h > 1.25

/** Without words: a wallpaper. On a phone, the clock keeps the top. */
function wallArt({ art, tint }: FlatBanner, size: Size) {
  const { w, h } = size
  const wide = isWide(size)
  const y = wide ? h / 2 : h * 0.58
  if (art !== 'plain') return drawArt(art, tint, { x: w / 2, y, high: Math.min(w, h) * (wide ? 0.6 : 0.74) })
  const high = Math.min(h * 0.2, w * 0.13)
  return signature({ x: (w - signatureWide(high)) / 2, y, high }, tints[tint].ink)
}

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

export function flatBanner(piece: FlatBanner, size: Size): Drawing {
  const { w, h } = size
  const ground = `<rect width="${w}" height="${h}" fill="${tints[piece.tint].ground}"/>`
  if (!piece.title && !piece.line && !piece.call) return { w, h, words: [], shapes: ground + wallArt(piece, size) }
  const { box, place } = isWide(size) ? wideArt(piece, size) : tallArt(piece, size)
  const { shapes, words } = setWords(piece, box)
  return { w, h, shapes: ground + drawArt(piece.art, piece.tint, place) + shapes, words }
}

const frame = (shape: Icon['shape'], fill: string) =>
  `<rect width="64" height="64" rx="${{ square: 0, round: 14.4, circle: 32 }[shape]}" fill="${fill}"/>`
/** An icon of 64 units, whatever its size in pixels. */
const scaled = (size: Size, inside: string): Drawing => ({
  w: size.w,
  h: size.w,
  words: [],
  shapes: `<g transform="scale(${short((size.w / 64) * 1e4) / 1e4})">${inside}</g>`,
})

function tileOf({ tint, shape }: FlatIcon, size: Size) {
  if (tint === 'none') return size.solid ? frame('square', '#ffffff') : ''
  if (size.layer) return ''
  return frame(size.solid ? 'square' : (size.as ?? shape), tints[tint].ground)
}
function iconInk(tint: FlatIcon['tint'], layer = false) {
  if (tint === 'none' || (layer && tint === 'mint')) return COBALT
  return MARK_INK[tint]
}
export function flatIcon(piece: FlatIcon, size: Size): Drawing {
  if (size.bare) return scaled(size, tileOf(piece, size))
  // Without a ground, the mark takes more of the square.
  const high = (piece.tint === 'none' && !size.layer ? 50 : 40) * (size.pad ?? 1)
  return scaled(size, tileOf(piece, size) + mark({ x: 32, y: 32, high }, iconInk(piece.tint, size.layer)))
}

const duoGround = (shape: Icon['shape']) =>
  `<defs><clipPath id="c">${frame(shape, '#fff')}</clipPath><linearGradient id="a" x2=".25" y2="1"><stop stop-color="#ffb067"/><stop offset="1" stop-color="#ff6a13"/></linearGradient><linearGradient id="b" x2=".25" y2="1"><stop stop-color="#60a5fa"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient></defs><g clip-path="url(#c)"><rect width="64" height="64" fill="url(#a)"/><rect x="-30.4" y="-30.4" width="60.8" height="60.8" rx="13.4" transform="translate(12.8 39.7) rotate(-14.3)" fill="#fff" fill-opacity=".19" stroke="#fff" stroke-opacity=".5" stroke-width=".4"/><rect x="-32.6" y="-32.6" width="65.3" height="65.3" rx="14.4" transform="translate(64 42.2) rotate(12.6)" fill="url(#b)" stroke="#fff" stroke-opacity=".56" stroke-width=".4"/></g>`
function rings(warm: string, cold: string, pad = 1) {
  const scale = (46 / 44) * pad
  return `<g transform="translate(${short(32 - 22 * scale)} ${short(32 - 14 * scale)}) scale(${short(scale * 1000) / 1000})" fill="none" stroke-width="5.5"><circle cx="29.5" cy="14" r="10.5" stroke="${warm}"/><circle cx="14.5" cy="14" r="10.5" stroke="${cold}"/><path d="M22 6.65a10.5 10.5 0 0 0-2.95 6.2" stroke="${warm}"/></g>`
}
/** The two rings: flat colours, so that it stays a real vector. */
export function ringsIcon(ground: 'duo' | 'none', shape: Icon['shape'], size: Size): Drawing {
  const duo = ground === 'duo'
  const back = duo ? duoGround(size.solid ? 'square' : (size.as ?? shape)) : ''
  if (size.bare) return scaled(size, back)
  return scaled(size, back + (duo ? rings('#ffffff', '#dbeafe', size.pad) : rings('#ff6900', '#2b7fff', size.pad)))
}
